import Link from "next/link";
import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { relativeDate, isStale } from "@/lib/format";
import { addFridgeItem, removeFridgeItem } from "@/lib/actions/fridge";
import AddItemForm from "@/components/AddItemForm";
import BulkAddForm from "@/components/BulkAddForm";
import ItemRow from "@/components/ItemRow";
import IdentityGate from "@/components/IdentityGate";

function sourceLabel(source: "manual" | "receipt" | "scan") {
  if (source === "receipt") return " · from receipt";
  if (source === "scan") return " · from photo scan";
  return "";
}

export const dynamic = "force-dynamic";

export default async function FridgePage() {
  const [{ data }, currentMember, { data: members }] = await Promise.all([
    supabase
      .from("fridge_items")
      .select("id, name, quantity, added_at, source, member:family_members(name)")
      .order("added_at", { ascending: false }),
    getCurrentMember(),
    supabase.from("family_members").select("id, name, color").order("name"),
  ]);

  const items = (data ?? []) as unknown as Array<{
    id: string;
    name: string;
    quantity: string | null;
    added_at: string;
    source: "manual" | "receipt" | "scan";
    member: { name: string } | null;
  }>;

  const stale = items.filter((item) => isStale(item.added_at));
  const fresh = items.filter((item) => !isStale(item.added_at));

  const existingItems = items.map((item) => ({
    name: item.name,
    detail: `added ${relativeDate(item.added_at)}`,
  }));

  return (
    <div className="flex flex-col gap-6 pt-2">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">In the Fridge</h1>
        <p className="text-sm text-slate-500">
          {items.length} item{items.length === 1 ? "" : "s"} on hand
        </p>
      </div>

      <IdentityGate currentMember={currentMember} members={members ?? []}>
        <AddItemForm onAdd={addFridgeItem} existingItems={existingItems} placeholder="e.g. Milk" buttonLabel="Add" />

        <div className="flex flex-col gap-2 mt-2">
          <BulkAddForm />
          <Link href="/fridge/scan" className="text-sm text-slate-500 underline underline-offset-2 self-start">
            Or scan a photo of the shelves 📷
          </Link>
        </div>
      </IdentityGate>

      {stale.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-orange-700">Been here a while - use it up</h2>
          {stale.map((item) => (
            <ItemRow
              key={item.id}
              name={item.name}
              quantity={item.quantity}
              stale
              meta={`Added by ${item.member?.name ?? "someone"} · ${relativeDate(item.added_at)}${sourceLabel(item.source)}`}
              action={removeFridgeItem.bind(null, item.id)}
              actionLabel="Used it up"
            />
          ))}
        </section>
      )}

      <section className="flex flex-col gap-2">
        {stale.length > 0 && <h2 className="text-sm font-semibold text-slate-500">Everything else</h2>}
        {fresh.length === 0 && stale.length === 0 && (
          <p className="text-sm text-slate-400 py-8 text-center">The fridge list is empty - add something above.</p>
        )}
        {fresh.map((item) => (
          <ItemRow
            key={item.id}
            name={item.name}
            quantity={item.quantity}
            meta={`Added by ${item.member?.name ?? "someone"} · ${relativeDate(item.added_at)}${sourceLabel(item.source)}`}
            action={removeFridgeItem.bind(null, item.id)}
            actionLabel="Used it up"
          />
        ))}
      </section>
    </div>
  );
}
