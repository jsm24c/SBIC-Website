import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/event-form";

export const metadata: Metadata = { title: "Admin · Edit event" };
export const dynamic = "force-dynamic";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) notFound();

  return (
    <>
      <Link
        href="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to events
      </Link>
      <h1 className="mt-6 font-display text-3xl font-bold">Edit event</h1>
      <div className="mt-8">
        <EventForm event={event} />
      </div>
    </>
  );
}
