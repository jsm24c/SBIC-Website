import type { Event } from "@prisma/client";
import { CalendarPlus, ExternalLink, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  formatEventDate,
  formatEventTime,
  googleCalendarUrl,
} from "@/lib/dates";

// Server component — no interactivity beyond plain links, so no "use client".
// Prisma's generated `Event` type keeps this in lockstep with the schema.
export function EventCard({ event }: { event: Event }) {
  return (
    <Card className="group flex flex-col gap-4 transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-600/10 sm:flex-row sm:items-start">
      {/* Date block */}
      <div
        className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-600/25"
        aria-hidden
      >
        <span className="text-xs font-semibold uppercase">
          {new Intl.DateTimeFormat("en-US", {
            month: "short",
            timeZone: "America/New_York",
          }).format(event.startsAt)}
        </span>
        <span className="font-display text-2xl font-bold leading-none">
          {new Intl.DateTimeFormat("en-US", {
            day: "numeric",
            timeZone: "America/New_York",
          }).format(event.startsAt)}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-lg font-bold">{event.title}</h3>
        <p className="mt-0.5 text-sm font-medium text-brand-700 dark:text-brand-300">
          {formatEventDate(event.startsAt)} · {formatEventTime(event.startsAt)}
        </p>
        {event.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            {event.location}
          </p>
        )}
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {event.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium">
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-brand-700 hover:underline dark:text-brand-300"
          >
            <CalendarPlus aria-hidden className="size-4" />
            Google Calendar
          </a>
          <a
            href={`/api/events/${event.id}/ics`}
            className="inline-flex items-center gap-1.5 text-brand-700 hover:underline dark:text-brand-300"
          >
            <CalendarPlus aria-hidden className="size-4" />
            Apple / Outlook (.ics)
          </a>
          {event.link && (
            <a
              href={event.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-brand-700 hover:underline dark:text-brand-300"
            >
              <ExternalLink aria-hidden className="size-4" />
              Event page
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
