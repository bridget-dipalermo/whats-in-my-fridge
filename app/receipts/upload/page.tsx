import { supabase } from "@/lib/supabase/server";
import { getCurrentMember } from "@/lib/current-member";
import { relativeDate } from "@/lib/format";
import ReceiptUploadFlow from "@/components/ReceiptUploadFlow";
import IdentityGate from "@/components/IdentityGate";

export const dynamic = "force-dynamic";

export default async function ReceiptUploadPage() {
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
        <h1 className="text-xl font-semibold text-slate-900">Log a Receipt</h1>
        <p className="text-sm text-slate-500">Snap a photo and we&apos;ll sort out what you bought</p>
      </div>
      <IdentityGate currentMember={currentMember} members={members ?? []}>
        <ReceiptUploadFlow existingItems={existingItems} />
      </IdentityGate>
    </div>
  );
}
