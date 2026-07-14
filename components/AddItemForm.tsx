"use client";

import { useMemo, useState, useTransition } from "react";
import { findSimilarItems } from "@/lib/matching";

export type ExistingItem = { name: string; detail: string };

export default function AddItemForm({
  onAdd,
  existingItems,
  placeholder = "Item name",
  buttonLabel = "Add",
}: {
  onAdd: (name: string, quantity: string) => Promise<void>;
  existingItems: ExistingItem[];
  placeholder?: string;
  buttonLabel?: string;
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const matches = useMemo(() => {
    if (name.trim().length < 2) return [];
    return findSimilarItems(name, existingItems);
  }, [name, existingItems]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setError(null);
    startTransition(async () => {
      try {
        await onAdd(trimmed, quantity);
        setName("");
        setQuantity("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          className="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={isPending || !name.trim()}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {buttonLabel}
        </button>
      </div>
      {matches.length > 0 && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">
          Might already have this: {" "}
          {matches.map((m, i) => (
            <span key={i}>
              <strong>{m.name}</strong> ({m.detail})
              {i < matches.length - 1 ? ", " : ""}
            </span>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
