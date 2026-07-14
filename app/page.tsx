import { supabase } from "@/lib/supabase/server";
import NavCard from "@/components/NavCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ count: fridgeCount }, { count: pendingCount }] = await Promise.all([
    supabase.from("fridge_items").select("id", { count: "exact", head: true }),
    supabase
      .from("shopping_list_items")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);

  return (
    <div className="flex flex-col gap-3 pt-2">
      <NavCard
        href="/shopping"
        emoji="🛒"
        title="I'm Shopping"
        subtitle={`Check off the ${pendingCount ?? 0} item${pendingCount === 1 ? "" : "s"} you need`}
      />
      <NavCard href="/shopping-list" emoji="📝" title="What We Need to Get" subtitle="Add something to the list" />
      <NavCard
        href="/fridge"
        emoji="🧊"
        title="What's in My Fridge"
        subtitle={`${fridgeCount ?? 0} item${fridgeCount === 1 ? "" : "s"} on hand`}
      />
    </div>
  );
}
