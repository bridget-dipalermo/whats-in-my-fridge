"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { findSimilarItems } from "@/lib/matching";
import type { ParsedReceiptItem } from "@/lib/anthropic";

type ExistingItem = { name: string; detail: string };

export default function PhotoScanFlow({
  existingItems,
  fieldName,
  emoji,
  pickTitle,
  pickSubtitle,
  reviewHelperText,
  confirmLabel,
  redirectTo,
  onUpload,
  onConfirm,
}: {
  existingItems: ExistingItem[];
  fieldName: string;
  emoji: string;
  pickTitle: string;
  pickSubtitle: string;
  reviewHelperText: string;
  confirmLabel: string;
  redirectTo: string;
  onUpload: (formData: FormData) => Promise<ParsedReceiptItem[]>;
  onConfirm: (items: ParsedReceiptItem[]) => Promise<void>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<"pick" | "review">("pick");
  const [items, setItems] = useState<ParsedReceiptItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const formData = new FormData();
    formData.set(fieldName, file);
    startTransition(async () => {
      try {
        const result = await onUpload(formData);
        setItems(result);
        setStage("review");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read that photo");
      }
    });
  }

  function updateItem(index: number, patch: Partial<ParsedReceiptItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function handleConfirm() {
    startTransition(async () => {
      try {
        await onConfirm(items);
        router.push(redirectTo);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save these items");
      }
    });
  }

  if (stage === "pick") {
    return (
      <div className="flex flex-col gap-4">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-12 text-center cursor-pointer active:scale-[0.99]"
        >
          <span className="text-3xl">{emoji}</span>
          <p className="font-medium text-slate-900">{isPending ? "Reading photo…" : pickTitle}</p>
          <p className="text-sm text-slate-500">{pickSubtitle}</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
          disabled={isPending}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate-500">{reviewHelperText}</p>
      <div className="flex flex-col gap-2">
        {items.map((item, i) => {
          const matches = item.name.trim().length > 1 ? findSimilarItems(item.name, existingItems) : [];
          return (
            <div key={i} className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex gap-2">
                <input
                  value={item.name}
                  onChange={(e) => updateItem(i, { name: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                />
                <input
                  value={item.quantity ?? ""}
                  onChange={(e) => updateItem(i, { quantity: e.target.value })}
                  placeholder="Qty"
                  className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                />
                <button
                  onClick={() => removeItem(i)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg px-2 text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>
              {matches.length > 0 && (
                <p className="text-xs text-amber-700">
                  Might already have this: {matches.map((m) => m.name).join(", ")}
                </p>
              )}
            </div>
          );
        })}
        {items.length === 0 && <p className="text-sm text-slate-400 py-6 text-center">No items left.</p>}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={() => setStage("pick")}
          disabled={isPending}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
        >
          Retake
        </button>
        <button
          onClick={handleConfirm}
          disabled={isPending || items.length === 0}
          className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
        >
          {isPending ? "Saving…" : confirmLabel}
        </button>
      </div>
    </div>
  );
}
