import type { Metadata } from "next";
import { CheckCircle2, Circle, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatEventDate } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SubmissionStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Check Submission Status",
  description: "Track where your resume is in the SBIC review queue.",
};

export const dynamic = "force-dynamic";

// The ticket code works like a claim ticket: knowing it is proof enough to
// see the (minimal) status info, so no login is needed. We only ever reveal
// first name + status — never the email or the resume itself.
const STEPS: { status: SubmissionStatus; title: string; body: string }[] = [
  {
    status: "PENDING",
    title: "In the queue",
    body: "Your resume is waiting for a reviewer.",
  },
  {
    status: "REVIEWED",
    title: "Reviewed",
    body: "An e-board member has read your resume and is writing feedback.",
  },
  {
    status: "RESPONDED",
    title: "Feedback sent",
    body: "Check your inbox (and spam folder) for our email.",
  },
];

const STEP_ORDER: Record<SubmissionStatus, number> = {
  PENDING: 0,
  REVIEWED: 1,
  RESPONDED: 2,
};

export default async function StatusPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const normalized = code?.trim().toUpperCase() ?? "";

  const submission = normalized
    ? await prisma.submission
        .findUnique({ where: { ticketCode: normalized } })
        .catch(() => null)
    : null;

  const firstName = submission?.name.split(" ")[0];

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Check your <span className="text-gradient-brand">status</span>
      </h1>
      <p className="mt-3 text-muted">
        Enter the tracking code you got when you submitted your resume (it
        looks like <span className="font-mono font-medium">SBIC-XXXXXX</span>).
      </p>

      {/* Plain GET form — the code lands in the URL, the server component
          re-renders with the result. No client JS needed at all. */}
      <form method="GET" className="mt-8 flex items-end gap-3">
        <div className="flex-1">
          <Label htmlFor="code">Tracking code</Label>
          <Input
            id="code"
            name="code"
            defaultValue={code ?? ""}
            placeholder="SBIC-XXXXXX"
            autoComplete="off"
            className="mt-1.5 font-mono uppercase"
          />
        </div>
        <Button type="submit">
          <Search aria-hidden className="size-4" />
          Look up
        </Button>
      </form>

      {normalized && !submission && (
        <div
          role="alert"
          className="mt-8 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
        >
          We couldn&apos;t find a submission with that code. Double-check for
          typos — codes never contain 0, 1, I, L, or O.
        </div>
      )}

      {submission && (
        <Card className="mt-8">
          <p className="text-sm text-muted">
            Hey {firstName} — submitted {formatEventDate(submission.createdAt)}
          </p>
          <ol className="mt-6 space-y-0">
            {STEPS.map((step, i) => {
              const currentIndex = STEP_ORDER[submission.status];
              const reached = i <= currentIndex;
              const isCurrent = i === currentIndex;
              return (
                <li key={step.status} className="relative flex gap-4 pb-8 last:pb-0">
                  {/* Connector line */}
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-0.5",
                        i < currentIndex ? "bg-brand-500" : "bg-border",
                      )}
                    />
                  )}
                  {reached ? (
                    <CheckCircle2
                      aria-hidden
                      className={cn(
                        "size-6 shrink-0",
                        isCurrent
                          ? "text-brand-600 dark:text-brand-400"
                          : "text-brand-500",
                      )}
                    />
                  ) : (
                    <Circle aria-hidden className="size-6 shrink-0 text-border" />
                  )}
                  <div>
                    <p
                      className={cn(
                        "font-semibold",
                        !reached && "text-muted",
                        isCurrent && "text-brand-700 dark:text-brand-300",
                      )}
                    >
                      {step.title}
                      {isCurrent && (
                        <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                          current
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">{step.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      )}
    </div>
  );
}
