"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { deleteEvent, togglePublish } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function EventAdminControls({
  eventId,
  isPublished,
}: {
  eventId: string;
  isPublished: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [armed, setArmed] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() => startTransition(() => togglePublish(eventId))}
      >
        {isPublished ? (
          <>
            <EyeOff aria-hidden className="size-4" />
            Unpublish
          </>
        ) : (
          <>
            <Eye aria-hidden className="size-4" />
            Publish
          </>
        )}
      </Button>
      <Button
        type="button"
        variant={armed ? "danger" : "ghost"}
        size="sm"
        disabled={pending}
        onClick={() => {
          if (!armed) {
            setArmed(true);
            setTimeout(() => setArmed(false), 4000);
            return;
          }
          startTransition(() => deleteEvent(eventId));
        }}
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Trash2 aria-hidden className="size-4" />
        )}
        {armed ? "Confirm delete" : "Delete"}
      </Button>
    </div>
  );
}
