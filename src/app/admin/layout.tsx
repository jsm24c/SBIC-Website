import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Inbox, LogOut } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { logout } from "@/app/login/actions";

// Server component layout: runs on every /admin/* request and re-checks the
// session server-side — even if middleware were bypassed, this layout (and
// each server action) still blocks unauthenticated access.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Admin
          </p>
          <p className="mt-0.5 text-sm text-muted">
            Signed in as <span className="font-medium text-foreground">{profile.email}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <Inbox aria-hidden className="size-4" />
            Submissions
          </Link>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <CalendarDays aria-hidden className="size-4" />
            Events
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
            >
              <LogOut aria-hidden className="size-4" />
              Sign out
            </button>
          </form>
        </div>
      </div>
      {children}
    </div>
  );
}
