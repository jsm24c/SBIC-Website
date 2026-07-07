import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS, TARGET_ROLE_LABELS } from "@/lib/constants";
import { formatFullDateTime } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SubmissionReviewForm } from "@/components/submission-review-form";
import { DeleteSubmissionButton } from "@/components/delete-submission-button";

export const metadata: Metadata = { title: "Admin · Submission" };
export const dynamic = "force-dynamic";

const STATUS_BADGE = {
  PENDING: "pending",
  REVIEWED: "reviewed",
  RESPONDED: "responded",
} as const;

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: { reviewer: true },
  });
  if (!submission) notFound();

  return (
    <>
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to submissions
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">{submission.name}</h1>
          <p className="mt-1 text-sm text-muted">
            Submitted {formatFullDateTime(submission.createdAt)} · Ticket{" "}
            <span className="font-mono font-semibold text-foreground">
              {submission.ticketCode}
            </span>
          </p>
        </div>
        <Badge variant={STATUS_BADGE[submission.status]}>
          {STATUS_LABELS[submission.status]}
        </Badge>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-lg font-bold">Details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-muted">Email</dt>
                <dd>
                  <a
                    href={`mailto:${submission.email}?subject=Your%20SBIC%20resume%20review%20(${submission.ticketCode})`}
                    className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline dark:text-brand-300"
                  >
                    <Mail aria-hidden className="size-4" />
                    {submission.email}
                  </a>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-muted">Target role</dt>
                <dd className="font-medium">
                  {TARGET_ROLE_LABELS[submission.targetRole]}
                </dd>
              </div>
              {submission.focusNotes && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted">Asked about</dt>
                  <dd className="leading-relaxed">{submission.focusNotes}</dd>
                </div>
              )}
              {submission.reviewer && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-muted">Last reviewer</dt>
                  <dd>{submission.reviewer.displayName ?? submission.reviewer.email}</dd>
                </div>
              )}
            </dl>

            <a
              href={`/admin/submissions/${submission.id}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary", className: "mt-6" })}
            >
              <FileText aria-hidden className="size-4" />
              Open resume PDF
            </a>
            <p className="mt-2 text-xs text-muted">
              Opens a private link that expires after 2 minutes.
            </p>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-bold">Review</h2>
            <p className="mt-1 text-sm text-muted">
              Reply to the student from your own email, then mark this as
              Responded.
            </p>
            <div className="mt-5">
              <SubmissionReviewForm
                submissionId={submission.id}
                currentStatus={submission.status}
                currentNotes={submission.reviewNotes}
              />
            </div>
          </Card>
        </div>

        <aside>
          <Card className="border-red-200 dark:border-red-900">
            <h2 className="font-display text-base font-bold">Danger zone</h2>
            <p className="mt-1 text-sm text-muted">
              Deletes the record and the PDF from storage. Can&apos;t be undone.
            </p>
            <div className="mt-4">
              <DeleteSubmissionButton submissionId={submission.id} />
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
