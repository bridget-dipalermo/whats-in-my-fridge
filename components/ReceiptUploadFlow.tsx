"use client";

import { useRef } from "react";
import PhotoScanFlow from "@/components/PhotoScanFlow";
import { uploadAndParseReceipt, confirmReceipt } from "@/lib/actions/receipts";
import type { ParsedReceiptItem } from "@/lib/anthropic";

type ExistingItem = { name: string; detail: string };

export default function ReceiptUploadFlow({ existingItems }: { existingItems: ExistingItem[] }) {
  const receiptIdRef = useRef<string | null>(null);

  async function handleUpload(formData: FormData): Promise<ParsedReceiptItem[]> {
    const result = await uploadAndParseReceipt(formData);
    receiptIdRef.current = result.receiptId;
    return result.items;
  }

  async function handleConfirm(items: ParsedReceiptItem[]) {
    if (!receiptIdRef.current) return;
    await confirmReceipt(receiptIdRef.current, items);
  }

  return (
    <PhotoScanFlow
      existingItems={existingItems}
      fieldName="receipt"
      emoji="🧾"
      pickTitle="Take or choose a photo"
      pickSubtitle="We'll pull out the items automatically"
      reviewHelperText="Double-check these before adding them to the fridge - receipt reads aren't perfect."
      confirmLabel="Add to Fridge"
      redirectTo="/fridge"
      onUpload={handleUpload}
      onConfirm={handleConfirm}
    />
  );
}
