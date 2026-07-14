"use server";

import { supabase } from "@/lib/supabase/server";
import { findSimilarItems } from "@/lib/matching";

/** Marks any pending shopping-list items bought if they match one of the given item names. */
export async function markMatchingShoppingItemsBought(names: string[]) {
  const { data: pending } = await supabase
    .from("shopping_list_items")
    .select("id, name")
    .eq("status", "pending");

  if (!pending || pending.length === 0) return;

  const fulfilledIds = new Set<string>();
  for (const name of names) {
    findSimilarItems(name, pending).forEach((match) => fulfilledIds.add(match.id));
  }
  if (fulfilledIds.size === 0) return;

  await supabase
    .from("shopping_list_items")
    .update({ status: "bought", fulfilled_at: new Date().toISOString() })
    .in("id", Array.from(fulfilledIds));
}
