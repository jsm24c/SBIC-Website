import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import type { Event } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming Society of Blacks in Computing events at FSU.",
};

export const dynamic = "force-dynamic";

async function getUpcomingEvents(): Promise<Event[]> {
  try {
    return await prisma.event.findMany({
      where: { isPublished: true, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
    });
  } catch {
    return [];
  }
}

export default async function EventsPage() {
  const events = await getUpcomingEvents();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <header className="mb-10">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          Upcoming <span className="text-gradient-brand">events</span>
        </h1>
        <p className="mt-3 max-w-lg text-muted">
          GBMs, workshops, socials, and everything in between. Add them to your
          calendar so you don&apos;t miss out.
        </p>
      </header>

      {events.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border py-20 text-center">
          <CalendarDays aria-hidden className="size-10 text-muted" />
          <p className="mt-4 font-display text-lg font-semibold">
            Nothing scheduled right now
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            New events are added throughout the semester — check back soon or
            follow us on campus channels.
          </p>
        </div>
      ) : (
        <ul className="space-y-5">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
