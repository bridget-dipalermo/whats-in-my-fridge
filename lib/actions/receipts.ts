"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { parseReceiptImage, type ParsedReceiptItem } from "@/lib/anthropic";
import { markMatchingShoppingItemsBought } from "@/lib/actions/reconcile";

export async function uploadAndParseReceipt(formData: FormData): Promise<{
  receiptId: string;
  items: ParsedReceiptItem[];
}> {
  const file = formData.get("receipt");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose a receipt photo");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Photo is too large (max 10MB)");
  }

  const member = await getCurrentMember();
  const bytes = Buffer.from(await file.arrayBuffer());
  const imagePath = `${Date.now()}-${crypto.randomUUID()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("receipts")
    .upload(imagePath, bytes, { contentType: file.type || "image/jpeg" });
  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  const { data: receipt, error: insertError } = await supabase
    .from("receipts")
    .insert({
      image_path: imagePath,
      uploaded_by: member?.id ?? null,
      status: "processing",
    })
    .select("id")
    .single();
  if (insertError || !receipt) {
    throw new Error(insertError?.message ?? "Could not save the receipt");
  }

  try {
    const items = await parseReceiptImage(bytes, file.type || "image/jpeg");
    await supabase
      .from("receipts")
      .update({ status: "done", raw_response: items })
      .eq("id", receipt.id);
    return { receiptId: receipt.id, items };
  } catch (err) {
    await supabase.from("receipts").update({ status: "error" }).eq("id", receipt.id);
    throw new Error(err instanceof Error ? err.message : "Could not read the receipt");
  }
}

export async function confirmReceipt(receiptId: string, items: ParsedReceiptItem[]) {
  const member = await getCurrentMember();
  const keep = items.filter((item) => item.name.trim().length > 0);
  if (keep.length === 0) return;

  const { error } = await supabase.from("fridge_items").insert(
    keep.map((item) => ({
      name: item.name.trim(),
      quantity: item.quantity?.trim() || null,
      added_by: member?.id ?? null,
      source: "receipt" as const,
      receipt_id: receiptId,
    }))
  );
  if (error) throw new Error(error.message);

  await markMatchingShoppingItemsBought(keep.map((item) => item.name));

  revalidatePath("/fridge");
  revalidatePath("/shopping-list");
  revalidatePath("/");
}
