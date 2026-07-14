"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";

export async function addShoppingListItem(name: string, quantity: string) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error("Item name is required");
  const member = await getCurrentMember();

  const { error } = await supabase.from("shopping_list_items").insert({
    name: trimmedName,
    quantity: quantity.trim() || null,
    requested_by: member?.id ?? null,
    status: "pending",
  });
  if (error) throw new Error(error.message);

  revalidatePath("/shopping-list");
  revalidatePath("/");
}

export async function markItemBought(id: string) {
  const { data: item, error: fetchError } = await supabase
    .from("shopping_list_items")
    .select("name, quantity")
    .eq("id", id)
    .single();
  if (fetchError || !item) throw new Error(fetchError?.message ?? "Item not found");

  const { error } = await supabase
    .from("shopping_list_items")
    .update({ status: "bought", fulfilled_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  // Checking an item off means you now have it - log it into the fridge with
  // today's date, same as a scanned receipt would.
  const member = await getCurrentMember();
  await supabase.from("fridge_items").insert({
    name: item.name,
    quantity: item.quantity,
    added_by: member?.id ?? null,
    source: "manual",
  });

  revalidatePath("/shopping-list");
  revalidatePath("/shopping");
  revalidatePath("/fridge");
  revalidatePath("/");
}

export async function removeShoppingListItem(id: string) {
  const { error } = await supabase.from("shopping_list_items").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/shopping-list");
  revalidatePath("/");
}
