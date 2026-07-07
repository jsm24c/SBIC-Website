"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import { updateSubmission } from "@/app/admin/actions";
import { STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Client component wrapping the updateSubmission server action.
// Server actions with extra arguments use `.bind()`-style closures — here we
// just close over `submissionId` in the handler instead.
export function SubmissionReviewForm({
  submissionId,
  currentStatus,
  currentNotes,
}: {
  submissionId: string;
  currentStatus: SubmissionStatus;
  currentNotes: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(formData: FormData) {
    setSaved(false);
    setError(null);
    startTransition(async () => {
      const result = await updateSubmission(submissionId, formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    });
  }

  return (
    <form action={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="status">Status</Label>
        <div className="mt-1.5 max-w-56">
          <Select id="status" name="status" defaultValue={currentStatus}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="reviewNotes">
          Private review notes{" "}
          <span className="font-normal text-muted">(only e-board sees these)</span>
        </Label>
        <Textarea
          id="reviewNotes"
          name="reviewNotes"
          defaultValue={currentNotes ?? ""}
          className="mt-1.5 min-h-36"
          placeholder="Notes to yourself or other reviewers…"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Save
        </Button>
        {saved && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400"
          >
            <CheckCircle2 aria-hidden className="size-4" />
            Saved
          </span>
        )}
      </div>
    </form>
  );
}
