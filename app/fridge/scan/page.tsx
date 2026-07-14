import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { relativeDate } from "@/lib/format";
import FridgeScanFlow from "@/components/FridgeScanFlow";
import IdentityGate from "@/components/IdentityGate";

export const dynamic = "force-dynamic";

export default async function FridgeScanPage() {
  const [{ data }, currentMember, { data: members }] = await Promise.all([
    supabase.from("fridge_items").select("name, added_at"),
    getCurrentMember(),
    supabase.from("family_members").select("id, name, color").order("name"),
  ]);
  const existingItems = (data ?? []).map((item) => ({
    name: item.name,
    detail: `added ${relativeDate(item.added_at)}`,
  }));

  return (
    <div className="flex flex-col gap-6 pt-2">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Scan the Fridge</h1>
        <p className="text-sm text-slate-500">
          Photograph what&apos;s already there - handy for the first time you set this up
        </p>
      </div>
      <IdentityGate currentMember={currentMember} members={members ?? []}>
        <FridgeScanFlow existingItems={existingItems} />
      </IdentityGate>
    </div>
  );
}
