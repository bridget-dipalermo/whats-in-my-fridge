"use client";

import PhotoScanFlow from "@/components/PhotoScanFlow";
import { uploadAndParseFridgePhoto, confirmFridgeScan } from "@/lib/actions/fridge-scan";
import type { ParsedReceiptItem } from "@/lib/anthropic";

type ExistingItem = { name: string; detail: string };

export default function FridgeScanFlow({ existingItems }: { existingItems: ExistingItem[] }) {
  async function handleUpload(formData: FormData): Promise<ParsedReceiptItem[]> {
    const result = await uploadAndParseFridgePhoto(formData);
    return result.items;
  }

  return (
    <PhotoScanFlow
      existingItems={existingItems}
      fieldName="photo"
      emoji="📷"
      pickTitle="Take or choose a photo"
      pickSubtitle="Snap a shelf at a time - we'll guess what's in it"
      reviewHelperText="Double-check these before saving - it's easy to miss things at the back or in containers."
      confirmLabel="Add to Fridge"
      redirectTo="/fridge"
      onUpload={handleUpload}
      onConfirm={confirmFridgeScan}
    />
  );
}
