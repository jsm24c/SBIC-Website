"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteSubmission } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

// Two-step confirm without a modal: first click arms the button, second
// click (within 4s) actually deletes. Simple and keyboard-accessible.
export function DeleteSubmissionButton({ submissionId }: { submissionId: string }) {
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 4000);
      return;
    }
    startTransition(async () => {
      await deleteSubmission(submissionId);
    });
  }

  return (
    <Button
      type="button"
      variant={armed ? "danger" : "ghost"}
      size="sm"
      onClick={onClick}
      disabled={pending}
    >
      {pending ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        <Trash2 aria-hidden className="size-4" />
      )}
      {armed ? "Click again to confirm" : "Delete submission"}
    </Button>
  );
}
