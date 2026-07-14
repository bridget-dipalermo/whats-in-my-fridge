import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { relativeDate } from "@/lib/format";
import { addShoppingListItem, markItemBought, removeShoppingListItem } from "@/lib/actions/shopping-list";
import AddItemForm, { ExistingItem } from "@/components/AddItemForm";
import ItemRow from "@/components/ItemRow";
import IdentityGate from "@/components/IdentityGate";

export const dynamic = "force-dynamic";

export default async function ShoppingListPage() {
  const [{ data: pendingData }, { data: fridgeData }, currentMember, { data: members }] = await Promise.all([
    supabase
      .from("shopping_list_items")
      .select("id, name, quantity, created_at, member:family_members(name)")
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    supabase.from("fridge_items").select("name, added_at"),
    getCurrentMember(),
    supabase.from("family_members").select("id, name, color").order("name"),
  ]);

  const pending = (pendingData ?? []) as unknown as Array<{
    id: string;
    name: string;
    quantity: string | null;
    created_at: string;
    member: { name: string } | null;
  }>;
  const fridgeItems = (fridgeData ?? []) as Array<{ name: string; added_at: string }>;

  const existingItems: ExistingItem[] = [
    ...fridgeItems.map((item) => ({ name: item.name, detail: `in the fridge, added ${relativeDate(item.added_at)}` })),
    ...pending.map((item) => ({ name: item.name, detail: `already on the list (${item.member?.name ?? "someone"})` })),
  ];

  return (
    <div className="flex flex-col gap-6 pt-2">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Shopping List</h1>
        <p className="text-sm text-slate-500">
          {pending.length} item{pending.length === 1 ? "" : "s"} needed
        </p>
      </div>

      <IdentityGate currentMember={currentMember} members={members ?? []}>
        <AddItemForm onAdd={addShoppingListItem} existingItems={existingItems} placeholder="e.g. Eggs" buttonLabel="Request" />
      </IdentityGate>

      <section className="flex flex-col gap-2">
        {pending.length === 0 && (
          <p className="text-sm text-slate-400 py-8 text-center">Nothing needed right now.</p>
        )}
        {pending.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <div className="flex-1">
              <ItemRow
                name={item.name}
                quantity={item.quantity}
                meta={`Requested by ${item.member?.name ?? "someone"} · ${relativeDate(item.created_at)}`}
                action={markItemBought.bind(null, item.id)}
                actionLabel="Got it"
              />
            </div>
            <form action={removeShoppingListItem.bind(null, item.id)}>
              <button
                type="submit"
                aria-label={`Remove ${item.name}`}
                className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
