import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "@/components/event-form";

export const metadata: Metadata = { title: "Admin · New event" };

export default function NewEventPage() {
  return (
    <>
      <Link
        href="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to events
      </Link>
      <h1 className="mt-6 font-display text-3xl font-bold">New event</h1>
      <div className="mt-8">
        <EventForm />
      </div>
    </>
  );
}
