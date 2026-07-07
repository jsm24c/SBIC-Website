import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase/admin";
import { submissionApiSchema } from "@/lib/validation";
import { generateTicketCode } from "@/lib/ticket";
import { MAX_RESUME_BYTES, RESUME_BUCKET } from "@/lib/constants";

// Step 2 of the upload flow: the PDF is already in Supabase Storage; the
// browser now sends the form fields + the storage path. We re-validate
// everything server-side (never trust the client), verify the file really
// exists in the expected bucket with the expected type/size, then insert.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = submissionApiSchema.safeParse(body);
  if (!parsed.success) {
    // Honeypot trips land here too (the hidden `website` field must be
    // empty). Return a generic message — don't teach bots what happened.
    return NextResponse.json(
      { error: "Please check the form and try again." },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // Verify the uploaded object: exists, in OUR bucket, is a PDF, ≤ 5MB.
  // `list` on the folder prefix returns the object's real stored metadata.
  const [folder, fileName] = splitPath(input.filePath);
  if (!folder || !fileName) {
    return NextResponse.json({ error: "Invalid file path." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: objects, error: listError } = await supabase.storage
    .from(RESUME_BUCKET)
    .list(folder);

  const object = objects?.find((o) => o.name === fileName);
  if (listError || !object) {
    return NextResponse.json(
      { error: "We couldn't find your uploaded file. Please try again." },
      { status: 400 },
    );
  }

  const meta = object.metadata as { size?: number; mimetype?: string } | null;
  if (
    !meta ||
    meta.mimetype !== "application/pdf" ||
    (meta.size ?? Infinity) > MAX_RESUME_BYTES
  ) {
    // Bad upload — remove it so junk doesn't accumulate in the bucket.
    await supabase.storage.from(RESUME_BUCKET).remove([input.filePath]);
    return NextResponse.json(
      { error: "Only PDF files up to 5MB are accepted." },
      { status: 400 },
    );
  }

  const submission = await prisma.submission.create({
    data: {
      name: input.name,
      email: input.email,
      targetRole: input.targetRole,
      focusNotes: input.focusNotes || null,
      filePath: input.filePath,
      ticketCode: generateTicketCode(),
    },
  });

  // Optional internal ping so the admin hears about new submissions without
  // checking the dashboard. Fire-and-forget: a mail failure must never make
  // the student's submission look failed.
  notifyAdmin(submission.name, submission.ticketCode).catch((e) =>
    console.error("Admin notification failed:", e),
  );

  return NextResponse.json(
    { ticketCode: submission.ticketCode },
    { status: 201 },
  );
}

function splitPath(path: string): [string | null, string | null] {
  const parts = path.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return [null, null];
  return [parts[0], parts[1]];
}

async function notifyAdmin(studentName: string, ticketCode: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!apiKey || !to) return; // not configured — silently skip

  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: "SBIC Website <onboarding@resend.dev>",
    to,
    subject: `New resume submission (${ticketCode})`,
    text: `${studentName} just submitted a resume for review.\n\nOpen the dashboard: /admin`,
  });
}
