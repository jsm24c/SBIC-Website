import "server-only";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { Profile } from "@prisma/client";

// Defense in depth: middleware redirects unauthenticated visitors away from
// /admin/*, but middleware can be bypassed (misconfigured matchers, direct
// server-action calls). Every admin server action and route handler calls
// this too, so data access is gated even if the middleware layer fails.
//
// Return type `Profile | null` (Prisma's generated model type) instead of a
// hand-written interface — if the schema changes, this type updates itself.
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) return null;

  // First login bootstrap: create the Profile row keyed by auth.users.id.
  // `upsert` makes this idempotent — a no-op update on every later call.
  const profile = await prisma.profile.upsert({
    where: { id: user.id },
    update: {},
    create: { id: user.id, email: user.email, role: "ADMIN" },
  });

  return profile;
}

// Throwing (instead of returning null) lets callers write straight-line
// code: `const admin = await requireStaff()` — anything past that line is
// guaranteed authenticated.
export async function requireStaff(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "ADMIN" && profile.role !== "REVIEWER")) {
    throw new Error("Unauthorized");
  }
  return profile;
}
