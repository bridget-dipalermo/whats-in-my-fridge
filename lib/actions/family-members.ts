"use server";

import { supabase } from "@/lib/supabase/server";

const PALETTE = ["#ec4899", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6"];

export async function addFamilyMember(name: string) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Name is required");

  const { count } = await supabase
    .from("family_members")
    .select("id", { count: "exact", head: true });
  const color = PALETTE[(count ?? 0) % PALETTE.length];

  const { data, error } = await supabase
    .from("family_members")
    .insert({ name: trimmed, color })
    .select("id, name, color")
    .single();

  if (error) {
    // Someone else already has this name - just use the existing row.
    if (error.code === "23505") {
      const { data: existing } = await supabase
        .from("family_members")
        .select("id, name, color")
        .eq("name", trimmed)
        .single();
      if (existing) return existing;
    }
    throw new Error(error.message);
  }

  return data;
}
