import { createBrowserClient } from "@supabase/ssr";

// Browser-side Supabase client. Only ever sees the anon key (client-safe by
// design — Row Level Security is what actually protects data).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
