import "server-only";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
  );
}

// Service-role client: full DB/Storage access, bypasses RLS. Only ever
// imported from Server Components / Server Actions / Route Handlers -
// the "server-only" import above makes accidentally bundling it into a
// client component a build-time error instead of a leaked key.
export const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

export type FamilyMember = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

export type FridgeItem = {
  id: string;
  name: string;
  quantity: string | null;
  added_by: string | null;
  added_at: string;
  source: "manual" | "receipt" | "scan";
  receipt_id: string | null;
};

export type ShoppingListItem = {
  id: string;
  name: string;
  quantity: string | null;
  requested_by: string | null;
  status: "pending" | "bought";
  created_at: string;
  fulfilled_at: string | null;
};

export type Receipt = {
  id: string;
  image_path: string;
  uploaded_by: string | null;
  uploaded_at: string;
  status: "processing" | "done" | "error";
  raw_response: unknown;
};
