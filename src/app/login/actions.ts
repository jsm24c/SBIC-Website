"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Server actions: these run ONLY on the server (the "use server" directive
// enforces it), so the password never touches client-side JS beyond the
// form post itself.
//
// Return type note: on failure we RETURN an error object for the form to
// display; on success we REDIRECT (which throws internally — code after
// redirect() never runs). That's why the return type is the union
// `{ error: string } | never`, which TS collapses to `{ error: string }`.

export async function login(formData: FormData): Promise<{ error: string }> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Invalid email or password." };
  }

  // Only allow internal redirect targets — never a full URL from the query
  // string (open-redirect protection).
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/admin");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
