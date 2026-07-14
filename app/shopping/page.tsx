import Link from "next/link";
import { supabase } from "@/lib/supabase/server";
import { markItemBought } from "@/lib/actions/shopping-list";
import ItemRow from "@/components/ItemRow";

export const dynamic = "force-dynamic";

export default async function ShoppingModePage() {
  const { data } = await supabase
    .from("shopping_list_items")
    .select("id, name, quantity, member:family_members(name)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  const items = (data ?? []) as unknown as Array<{
    id: string;
    name: string;
    quantity: string | null;
    member: { name: string } | null;
  }>;

  return (
    <div className="flex flex-col gap-6 pt-2">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">I&apos;m Shopping</h1>
        <p className="text-sm text-slate-500">Tap an item once it&apos;s in the cart</p>
      </div>

      <div className="flex flex-col gap-2">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 py-8 text-center">
            Nothing on the list. <Link href="/shopping-list" className="underline">Add something?</Link>
          </p>
        )}
        {items.map((item) => (
          <ItemRow
            key={item.id}
            name={item.name}
            quantity={item.quantity}
            meta={`Requested by ${item.member?.name ?? "someone"}`}
            action={markItemBought.bind(null, item.id)}
            actionLabel="Got it"
          />
        ))}
      </div>

      <Link
        href="/receipts/upload"
        className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-sm font-medium text-white shadow-sm active:scale-[0.98] transition"
      >
        📸 Log My Receipt
      </Link>
    </div>
  );
}
