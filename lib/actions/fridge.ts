"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { markMatchingShoppingItemsBought } from "@/lib/actions/reconcile";

export async function addFridgeItem(name: string, quantity: string) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error("Item name is required");
  const member = await getCurrentMember();

  const { error } = await supabase.from("fridge_items").insert({
    name: trimmedName,
    quantity: quantity.trim() || null,
    added_by: member?.id ?? null,
    source: "manual",
  });
  if (error) throw new Error(error.message);

  await markMatchingShoppingItemsBought([trimmedName]);

  revalidatePath("/fridge");
  revalidatePath("/");
}

/** Splits pasted text on newlines/commas into individual fridge items - for bootstrapping the initial inventory. */
export async function addFridgeItemsBulk(rawText: string) {
  const names = Array.from(
    new Set(
      rawText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
  if (names.length === 0) return;

  const member = await getCurrentMember();

  const { error } = await supabase.from("fridge_items").insert(
    names.map((name) => ({
      name,
      added_by: member?.id ?? null,
      source: "manual" as const,
    }))
  );
  if (error) throw new Error(error.message);

  await markMatchingShoppingItemsBought(names);

  revalidatePath("/fridge");
  revalidatePath("/shopping-list");
  revalidatePath("/");
}

export async function removeFridgeItem(id: string) {
  const { error } = await supabase.from("fridge_items").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/fridge");
  revalidatePath("/");
}
