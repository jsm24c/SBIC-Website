import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import type { Event } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Countdown } from "@/components/countdown";
import { formatFullDateTime } from "@/lib/dates";
import { SITE_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

// The DB is queried per-request (next event changes over time), so opt out
// of static prerendering. This also keeps `next build` from needing a live DB.
export const dynamic = "force-dynamic";

async function getNextEvent(): Promise<Event | null> {
  try {
    return await prisma.event.findFirst({
      where: { isPublished: true, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
    });
  } catch {
    // DB not configured yet (fresh clone) — render the page without the
    // event block rather than crashing the whole homepage.
    return null;
  }
}

const PILLARS = [
  {
    icon: Users,
    title: "Community",
    body: "A home for Black students in tech at FSU — study partners, mentors, and friends who get it.",
  },
  {
    icon: GraduationCap,
    title: "Career prep",
    body: "Resume reviews, mock interviews, and internship pipelines that turn coursework into offers.",
  },
  {
    icon: Sparkles,
    title: "Hands-on tech",
    body: "Workshops, hack nights, and projects across software, data, security, and product.",
  },
] as const;

export default async function HomePage() {
  const nextEvent = await getNextEvent();

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="bg-dot-grid absolute inset-0" aria-hidden />
        {/* Radial glow accents */}
        <div
          aria-hidden
          className="absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl dark:bg-brand-600/20"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
          <Image
            src="/logo.jpg"
            alt=""
            width={88}
            height={88}
            priority
            className="animate-fade-up rounded-2xl shadow-xl shadow-brand-600/20"
          />
          <h1
            className="animate-fade-up mt-8 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-6xl"
            style={{ animationDelay: "0.1s" }}
          >
            {SITE_NAME}
            <span className="text-gradient-brand mt-2 block text-2xl sm:text-4xl">
              Code. Community. Career.
            </span>
          </h1>
          <p
            className="animate-fade-up mt-6 max-w-xl text-lg text-muted"
            style={{ animationDelay: "0.2s" }}
          >
            We&apos;re building the next generation of Black technologists at
            Florida State University — through community, mentorship, and
            hands-on experience.
          </p>
          <div
            className="animate-fade-up mt-10 flex flex-wrap justify-center gap-4"
            style={{ animationDelay: "0.3s" }}
          >
            <Link href="/resume" className={buttonVariants({ size: "lg" })}>
              <FileText aria-hidden className="size-5" />
              Get your resume reviewed
            </Link>
            <Link
              href="/events"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <CalendarDays aria-hidden className="size-5" />
              See upcoming events
            </Link>
          </div>
        </div>
      </section>

      {/* ── Next event ───────────────────────────────────────────────── */}
      {nextEvent && (
        <section aria-labelledby="next-event-heading" className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <Card className="flex flex-col items-start justify-between gap-6 border-brand-300 bg-gradient-to-br from-brand-50 to-card dark:border-brand-800 dark:from-brand-950/50 md:flex-row md:items-center">
            <div>
              <Badge>Next up</Badge>
              <h2 id="next-event-heading" className="mt-3 font-display text-2xl font-bold">
                {nextEvent.title}
              </h2>
              <p className="mt-1 text-sm font-medium text-brand-700 dark:text-brand-300">
                {formatFullDateTime(nextEvent.startsAt)}
                {nextEvent.location ? ` · ${nextEvent.location}` : ""}
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Countdown targetIso={nextEvent.startsAt.toISOString()} />
              <Link
                href="/events"
                className={cn(buttonVariants({ variant: "secondary" }))}
              >
                Details
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </Card>
        </section>
      )}

      {/* ── Pillars ──────────────────────────────────────────────────── */}
      <section aria-labelledby="pillars-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 id="pillars-heading" className="text-center font-display text-3xl font-bold">
          What we&apos;re about
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <Card
              key={title}
              className="transition-all hover:-translate-y-1 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-600/10"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300">
                <Icon aria-hidden className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Resume reviewer promo ────────────────────────────────────── */}
      <section aria-labelledby="resume-promo-heading" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-8 py-12 text-white shadow-xl shadow-brand-700/30 dark:bg-brand-800 sm:px-12">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-64 rounded-full bg-brand-500/40 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h2 id="resume-promo-heading" className="font-display text-3xl font-bold">
                Free resume reviews, by real people.
              </h2>
              <p className="mt-3 text-brand-100">
                Upload your resume and our e-board will review it personally —
                no AI, no generic tips — and email you actionable feedback
                within about a week.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/resume"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-white text-brand-800 shadow-none hover:bg-brand-50",
                )}
              >
                Submit your resume
              </Link>
              <Link
                href="/status"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-brand-400 text-white hover:bg-brand-600/40 hover:text-white",
                )}
              >
                <Search aria-hidden className="size-4" />
                Check status
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
