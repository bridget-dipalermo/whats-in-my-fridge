"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { parseFridgePhoto, type ParsedReceiptItem } from "@/lib/anthropic";
import { markMatchingShoppingItemsBought } from "@/lib/actions/reconcile";

export async function uploadAndParseFridgePhoto(formData: FormData): Promise<{
  items: ParsedReceiptItem[];
}> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose a photo");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Photo is too large (max 10MB)");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const items = await parseFridgePhoto(bytes, file.type || "image/jpeg");
  return { items };
}

export async function confirmFridgeScan(items: ParsedReceiptItem[]) {
  const member = await getCurrentMember();
  const keep = items.filter((item) => item.name.trim().length > 0);
  if (keep.length === 0) return;

  const { error } = await supabase.from("fridge_items").insert(
    keep.map((item) => ({
      name: item.name.trim(),
      quantity: item.quantity?.trim() || null,
      added_by: member?.id ?? null,
      source: "scan" as const,
    }))
  );
  if (error) throw new Error(error.message);

  await markMatchingShoppingItemsBought(keep.map((item) => item.name));

  revalidatePath("/fridge");
  revalidatePath("/shopping-list");
  revalidatePath("/");
}
