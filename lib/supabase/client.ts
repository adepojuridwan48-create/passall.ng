import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/config/env";

export function createClient() {
  const { url, key } = getSupabaseEnv();
  return createBrowserClient(url, key);
}
