import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import type { Prisma, SubmissionStatus, TargetRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS, TARGET_ROLE_LABELS } from "@/lib/constants";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatFullDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Submissions" };
export const dynamic = "force-dynamic";

const STATUS_BADGE = {
  PENDING: "pending",
  REVIEWED: "reviewed",
  RESPONDED: "responded",
} as const;

// Narrowing helpers: searchParams values are plain strings from the URL —
// these type guards turn "PENDING" (a string) into SubmissionStatus (the
// Prisma enum) only when it's actually a valid member.
function isStatus(v: string | undefined): v is SubmissionStatus {
  return v !== undefined && v in STATUS_LABELS;
}
function isTargetRole(v: string | undefined): v is TargetRole {
  return v !== undefined && v in TARGET_ROLE_LABELS;
}

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; role?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = isStatus(params.status) ? params.status : undefined;
  const roleFilter = isTargetRole(params.role) ? params.role : undefined;

  // Prisma.SubmissionWhereInput is the generated type for this model's
  // `where` clauses — using it keeps the filter object honest.
  const where: Prisma.SubmissionWhereInput = {
    ...(statusFilter && { status: statusFilter }),
    ...(roleFilter && { targetRole: roleFilter }),
  };

  const [submissions, statusCounts] = await Promise.all([
    prisma.submission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { reviewer: true },
    }),
    // groupBy gives per-status totals in one query for the stat tiles.
    prisma.submission.groupBy({ by: ["status"], _count: true }),
  ]);

  const countFor = (s: SubmissionStatus) =>
    statusCounts.find((c) => c.status === s)?._count ?? 0;
  const total = statusCounts.reduce((sum, c) => sum + c._count, 0);

  const filterHref = (status?: SubmissionStatus) => {
    const qs = new URLSearchParams();
    if (status) qs.set("status", status);
    if (roleFilter) qs.set("role", roleFilter);
    const s = qs.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Resume submissions</h1>

      {/* ── Stat tiles (double as status filters) ───────────────────── */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(
          [
            { label: "Total", count: total, status: undefined },
            { label: STATUS_LABELS.PENDING, count: countFor("PENDING"), status: "PENDING" as const },
            { label: STATUS_LABELS.REVIEWED, count: countFor("REVIEWED"), status: "REVIEWED" as const },
            { label: STATUS_LABELS.RESPONDED, count: countFor("RESPONDED"), status: "RESPONDED" as const },
          ]
        ).map(({ label, count, status }) => (
          <Link
            key={label}
            href={filterHref(status)}
            aria-current={statusFilter === status ? "true" : undefined}
            className={cn(
              "rounded-2xl border p-4 transition-colors",
              statusFilter === status
                ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40"
                : "border-border bg-card hover:border-brand-300",
            )}
          >
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums">
              {count}
            </p>
          </Link>
        ))}
      </div>

      {/* ── Role filter ─────────────────────────────────────────────── */}
      <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Target role:</span>
        <Link
          href={statusFilter ? `/admin?status=${statusFilter}` : "/admin"}
          className={cn(
            "rounded-full px-3 py-1 font-medium",
            !roleFilter
              ? "bg-brand-600 text-white"
              : "border border-border text-muted hover:border-brand-400",
          )}
        >
          All
        </Link>
        {Object.entries(TARGET_ROLE_LABELS).map(([value, label]) => {
          const qs = new URLSearchParams({ role: value });
          if (statusFilter) qs.set("status", statusFilter);
          return (
            <Link
              key={value}
              href={`/admin?${qs}`}
              className={cn(
                "rounded-full px-3 py-1 font-medium",
                roleFilter === value
                  ? "bg-brand-600 text-white"
                  : "border border-border text-muted hover:border-brand-400",
              )}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* ── List ────────────────────────────────────────────────────── */}
      {submissions.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-border py-16 text-center">
          <Inbox aria-hidden className="size-8 text-muted" />
          <p className="mt-3 text-sm text-muted">
            No submissions match this filter.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {submissions.map((s) => (
            <li key={s.id}>
              <Link href={`/admin/submissions/${s.id}`} className="block">
                <Card className="flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:border-brand-400">
                  <div className="min-w-0">
                    <p className="font-semibold">{s.name}</p>
                    <p className="truncate text-sm text-muted">
                      {s.email} · {TARGET_ROLE_LABELS[s.targetRole]} ·{" "}
                      {formatFullDateTime(s.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_BADGE[s.status]}>
                      {STATUS_LABELS[s.status]}
                    </Badge>
                    <ArrowRight aria-hidden className="size-4 text-muted" />
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
