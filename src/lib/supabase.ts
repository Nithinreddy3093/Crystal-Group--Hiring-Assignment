import { createClient, SupabaseClient } from "@supabase/supabase-js";

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
  const isValid =
    url.startsWith("https://") &&
    !url.includes("your-project-id") &&
    anonKey.length > 20 &&
    !anonKey.includes("your-supabase");

  return { url, anonKey, isValid };
}

export function createSupabaseServerClient(): SupabaseClient | null {
  const { url, anonKey, isValid } = getSupabaseConfig();
  if (!isValid) return null;
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
