"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { eventSchema } from "@/lib/validation";
import { RESUME_BUCKET } from "@/lib/constants";

// Every action starts with requireStaff() — middleware already guards the
// /admin pages, but server actions are HTTP endpoints of their own and must
// enforce auth themselves (defense in depth).

const statusSchema = z.enum(["PENDING", "REVIEWED", "RESPONDED"]);

export async function updateSubmission(
  submissionId: string,
  formData: FormData,
): Promise<{ error?: string }> {
  const staff = await requireStaff();

  const status = statusSchema.safeParse(formData.get("status"));
  if (!status.success) return { error: "Invalid status." };
  const reviewNotes = String(formData.get("reviewNotes") ?? "").slice(0, 5000);

  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      status: status.data,
      reviewNotes: reviewNotes || null,
      // Stamp whoever touched it as the reviewer (role-ready for phase 2).
      reviewerId: staff.id,
    },
  });

  // Tell Next the cached admin pages are stale so they refetch on next view.
  revalidatePath("/admin");
  revalidatePath(`/admin/submissions/${submissionId}`);
  return {};
}

export async function deleteSubmission(submissionId: string): Promise<void> {
  await requireStaff();

  const submission = await prisma.submission.delete({
    where: { id: submissionId },
  });

  // Also remove the PDF so no orphaned files pile up in the bucket.
  const supabase = createAdminClient();
  await supabase.storage.from(RESUME_BUCKET).remove([submission.filePath]);

  revalidatePath("/admin");
  redirect("/admin");
}

// ── Events ──────────────────────────────────────────────────────────────

// Shared by create + edit. Returns field errors keyed by input name so the
// form can show them inline; `Partial<Record<...>>` = "some keys may exist".
type EventActionResult = {
  error?: string;
  fieldErrors?: Partial<Record<"title" | "description" | "startsAt" | "link", string>>;
};

function parseEventForm(formData: FormData) {
  return eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    startsAt: formData.get("startsAt"),
    location: formData.get("location") ?? "",
    link: formData.get("link") ?? "",
    isPublished: formData.get("isPublished") === "on",
  });
}

function toFieldErrors(error: z.ZodError): EventActionResult["fieldErrors"] {
  const out: EventActionResult["fieldErrors"] = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "title" || key === "description" || key === "startsAt" || key === "link") {
      out[key] = issue.message;
    }
  }
  return out;
}

export async function createEvent(formData: FormData): Promise<EventActionResult> {
  await requireStaff();

  const parsed = parseEventForm(formData);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  await prisma.event.create({
    data: {
      ...parsed.data,
      location: parsed.data.location || null,
      link: parsed.data.link || null,
    },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/events");
}

export async function updateEvent(
  eventId: string,
  formData: FormData,
): Promise<EventActionResult> {
  await requireStaff();

  const parsed = parseEventForm(formData);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  await prisma.event.update({
    where: { id: eventId },
    data: {
      ...parsed.data,
      location: parsed.data.location || null,
      link: parsed.data.link || null,
    },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/events");
}

export async function togglePublish(eventId: string): Promise<void> {
  await requireStaff();

  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  await prisma.event.update({
    where: { id: eventId },
    data: { isPublished: !event.isPublished },
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
}

export async function deleteEvent(eventId: string): Promise<void> {
  await requireStaff();

  await prisma.event.delete({ where: { id: eventId } });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
}
