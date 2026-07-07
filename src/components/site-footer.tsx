import Link from "next/link";
import Image from "next/image";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo.jpg"
              alt=""
              width={32}
              height={32}
              className="rounded-lg"
            />
            <p className="font-display font-bold">{SITE_NAME}</p>
          </div>
          <p className="mt-3 text-sm text-muted">{SITE_TAGLINE}</p>
        </div>

        <nav aria-label="Footer" className="flex gap-12 text-sm">
          <div>
            <p className="mb-3 font-semibold">Get involved</p>
            <ul className="space-y-2 text-muted">
              <li>
                <Link href="/events" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Upcoming events
                </Link>
              </li>
              <li>
                <Link href="/resume" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Resume review
                </Link>
              </li>
              <li>
                <Link href="/status" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Check submission status
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-semibold">Club</p>
            <ul className="space-y-2 text-muted">
              <li>
                <Link href="/login" className="hover:text-brand-600 dark:hover:text-brand-400">
                  E-board login
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {SITE_NAME} at Florida State University
      </div>
    </footer>
  );
}
