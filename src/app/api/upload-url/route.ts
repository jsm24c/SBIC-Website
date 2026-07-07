import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_RESUME_BYTES, RESUME_BUCKET } from "@/lib/constants";

// Step 1 of the upload flow: the browser asks for a signed upload URL, then
// uploads the PDF DIRECTLY to Supabase Storage. The file never passes through
// this function — Vercel's free tier caps request bodies at ~4.5MB, so
// proxying a 5MB PDF through an API route would fail.
const requestSchema = z.object({
  fileName: z.string().min(1).max(300),
  fileSize: z.number().int().positive().max(MAX_RESUME_BYTES),
  fileType: z.literal("application/pdf"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // These client-supplied values are a first filter only — the real
  // size/type enforcement happens in /api/submissions after upload, against
  // what Supabase actually stored.
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Only PDF files up to 5MB are accepted." },
      { status: 400 },
    );
  }

  if (!parsed.data.fileName.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { error: "File must have a .pdf extension." },
      { status: 400 },
    );
  }

  // Storage key is random UUIDs, never the user's filename — non-guessable
  // and immune to path tricks like "../../etc". Original name is discarded.
  const path = `${randomUUID()}/${randomUUID()}.pdf`;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    console.error("createSignedUploadUrl failed:", error);
    return NextResponse.json(
      { error: "Could not prepare the upload. Please try again." },
      { status: 500 },
    );
  }

  // The client needs `path` + `token` for supabase.storage.uploadToSignedUrl().
  return NextResponse.json({ path: data.path, token: data.token });
}
