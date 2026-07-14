"use client";

import { useState, useTransition } from "react";
import { setCurrentMember } from "@/lib/current-member";
import { addFamilyMember } from "@/lib/actions/family-members";

type Member = { id: string; name: string; color: string };

export default function InlineNamePicker({
  members,
  onChosen,
}: {
  members: Member[];
  onChosen: (member: Member) => void;
}) {
  const [newName, setNewName] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function choose(member: Member) {
    startTransition(async () => {
      await setCurrentMember(member);
      onChosen(member);
    });
  }

  function addAndChoose() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setError(null);
    startTransition(async () => {
      try {
        const member = await addFamilyMember(trimmed);
        await setCurrentMember(member);
        onChosen(member);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-700">Who&apos;s this?</p>
      <div className="flex flex-wrap gap-2">
        {members.map((m) => (
          <button
            key={m.id}
            onClick={() => choose(m)}
            disabled={isPending}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 disabled:opacity-50"
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
            {m.name}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Someone new? Type your name"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          onClick={addAndChoose}
          disabled={isPending || !newName.trim()}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Go
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
