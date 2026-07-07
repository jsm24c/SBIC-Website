import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatFullDateTime } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EventAdminControls } from "@/components/event-admin-controls";

export const metadata: Metadata = { title: "Admin · Events" };
export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({ orderBy: { startsAt: "desc" } });
  const now = new Date();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Events</h1>
        <Link href="/admin/events/new" className={buttonVariants()}>
          <Plus aria-hidden className="size-4" />
          New event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-border py-16 text-center">
          <CalendarDays aria-hidden className="size-8 text-muted" />
          <p className="mt-3 text-sm text-muted">
            No events yet — create your first one.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {events.map((event) => (
            <li key={event.id}>
              <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{event.title}</p>
                    <Badge variant={event.isPublished ? "responded" : "muted"}>
                      {event.isPublished ? "Published" : "Draft"}
                    </Badge>
                    {event.startsAt < now && (
                      <Badge variant="muted">Past</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatFullDateTime(event.startsAt)}
                    {event.location ? ` · ${event.location}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/events/${event.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Pencil aria-hidden className="size-4" />
                    Edit
                  </Link>
                  <EventAdminControls
                    eventId={event.id}
                    isPublished={event.isPublished}
                  />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
