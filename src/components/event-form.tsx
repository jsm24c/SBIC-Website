"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { Event } from "@prisma/client";
import { createEvent, updateEvent } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CLUB_TIMEZONE } from "@/lib/dates";

type FieldErrors = Partial<
  Record<"title" | "description" | "startsAt" | "link", string>
>;

// One form for both create and edit: pass `event` to edit, omit to create.
// `event?: Event` (Prisma's type) means all initial values are typed for free.
export function EventForm({ event }: { event?: Event }) {
  const [pending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);

  function onSubmit(formData: FormData) {
    setFieldErrors({});
    setError(null);
    startTransition(async () => {
      const result = event
        ? await updateEvent(event.id, formData)
        : await createEvent(formData);
      // Success redirects away, so any return value means failure.
      if (result?.fieldErrors) setFieldErrors(result.fieldErrors);
      if (result?.error) setError(result.error);
    });
  }

  // <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time.
  // Format the stored UTC date in the club's timezone for editing.
  const defaultStartsAt = event
    ? new Intl.DateTimeFormat("sv-SE", {
        // Swedish locale formats as "YYYY-MM-DD HH:mm" — the easy ISO trick
        timeZone: CLUB_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
        .format(event.startsAt)
        .replace(" ", "T")
    : "";

  return (
    <form action={onSubmit} className="max-w-xl space-y-5">
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          defaultValue={event?.title ?? ""}
          className="mt-1.5"
          aria-invalid={!!fieldErrors.title}
          aria-describedby={fieldErrors.title ? "title-error" : undefined}
        />
        {fieldErrors.title && (
          <p id="title-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={event?.description ?? ""}
          className="mt-1.5"
          aria-invalid={!!fieldErrors.description}
          aria-describedby={fieldErrors.description ? "description-error" : undefined}
        />
        {fieldErrors.description && (
          <p id="description-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="startsAt">
          Date &amp; time{" "}
          <span className="font-normal text-muted">(Tallahassee time)</span>
        </Label>
        <Input
          id="startsAt"
          name="startsAt"
          type="datetime-local"
          defaultValue={defaultStartsAt}
          className="mt-1.5"
          aria-invalid={!!fieldErrors.startsAt}
          aria-describedby={fieldErrors.startsAt ? "startsAt-error" : undefined}
        />
        {fieldErrors.startsAt && (
          <p id="startsAt-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            Please pick a valid date and time.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="location">
          Location <span className="font-normal text-muted">(optional)</span>
        </Label>
        <Input
          id="location"
          name="location"
          defaultValue={event?.location ?? ""}
          className="mt-1.5"
          placeholder="Love Building, Room 103"
        />
      </div>

      <div>
        <Label htmlFor="link">
          Link <span className="font-normal text-muted">(optional — RSVP page, etc.)</span>
        </Label>
        <Input
          id="link"
          name="link"
          type="url"
          defaultValue={event?.link ?? ""}
          className="mt-1.5"
          placeholder="https://…"
          aria-invalid={!!fieldErrors.link}
          aria-describedby={fieldErrors.link ? "link-error" : undefined}
        />
        {fieldErrors.link && (
          <p id="link-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {fieldErrors.link}
          </p>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={event?.isPublished ?? false}
          className="size-4 accent-brand-600"
        />
        Published (visible on the public events page)
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {event ? "Save changes" : "Create event"}
      </Button>
    </form>
  );
}
