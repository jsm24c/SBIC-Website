import "server-only";
import { createClient } from "@supabase/supabase-js";

// Service-role client — bypasses Row Level Security. Used only for Storage
// operations (signed upload/download URLs on the private bucket).
//
// The `import "server-only"` line makes the BUILD fail if this file is ever
// imported from client code, guaranteeing the service key can't leak into
// the browser bundle.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
