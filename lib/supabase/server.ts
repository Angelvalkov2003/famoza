import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Two server-side clients without a user session (the customer session client is in ./session.ts):
//  * public: publishable/anon key, obeys RLS and the column grants (no wholesale prices)
//  * admin:  service role, bypasses RLS. Only for the admin panel and company pricing.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export { url as supabaseUrl, publicKey as supabasePublicKey };
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** False until the Supabase keys are filled in; the catalog then falls back to demo data. */
export const isSupabaseConfigured = Boolean(url && publicKey && serviceKey);

const options = { auth: { persistSession: false, autoRefreshToken: false } } as const;

let publicClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;

export function getPublicClient(): SupabaseClient {
  if (!url || !publicKey) throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / key missing)");
  publicClient ??= createClient(url, publicKey, options);
  return publicClient;
}

export function getAdminClient(): SupabaseClient {
  if (!url || !serviceKey) throw new Error("Supabase is not configured (SUPABASE_SERVICE_ROLE_KEY missing)");
  adminClient ??= createClient(url, serviceKey, options);
  return adminClient;
}
