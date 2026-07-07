"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { submissionSchema, type SubmissionInput } from "@/lib/validation";
import {
  MAX_RESUME_BYTES,
  RESUME_BUCKET,
  TARGET_ROLE_LABELS,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// The three-step submit (signed URL → direct upload → save record) lives
// here. `SubmissionInput` is inferred from the same Zod schema the server
// validates with, so client and server can never disagree on the shape.

type Phase = "idle" | "uploading" | "saving" | "done";

export function ResumeForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubmissionInput>({
    resolver: zodResolver(submissionSchema),
  });

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function validateFile(f: File): string | null {
    if (f.type !== "application/pdf" || !f.name.toLowerCase().endsWith(".pdf"))
      return "Please upload a PDF file.";
    if (f.size > MAX_RESUME_BYTES) return "File is too large — max 5MB.";
    return null;
  }

  function acceptFile(f: File | undefined) {
    if (!f) return;
    const err = validateFile(f);
    setFileError(err);
    setFile(err ? null : f);
  }

  // RHF's handleSubmit passes the original submit event as the 2nd argument —
  // we use it to read the honeypot straight off the form, keeping that field
  // out of both React state and the validated schema.
  async function onSubmit(
    values: SubmissionInput,
    event?: React.BaseSyntheticEvent,
  ) {
    const form = event?.target as HTMLFormElement | undefined;
    const honeypot = form ? String(new FormData(form).get("website") ?? "") : "";
    setServerError(null);
    if (!file) {
      setFileError("Please attach your resume as a PDF.");
      return;
    }

    try {
      // 1) Ask the server for a signed upload URL.
      setPhase("uploading");
      const urlRes = await fetch("/api/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
        }),
      });
      if (!urlRes.ok) throw new Error((await urlRes.json()).error);
      const { path, token } = (await urlRes.json()) as {
        path: string;
        token: string;
      };

      // 2) Upload the PDF straight to Supabase Storage (bypasses our API,
      //    so Vercel's request-body size cap never applies).
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(RESUME_BUCKET)
        .uploadToSignedUrl(path, token, file, {
          contentType: "application/pdf",
        });
      if (uploadError) throw new Error("Upload failed. Please try again.");

      // 3) Save the submission record (fields + storage path).
      setPhase("saving");
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          filePath: path,
          website: honeypot,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      const { ticketCode } = (await res.json()) as { ticketCode: string };

      setTicketCode(ticketCode);
      setPhase("done");
    } catch (e) {
      setPhase("idle");
      setServerError(
        e instanceof Error ? e.message : "Something went wrong. Please try again.",
      );
    }
  }

  async function copyTicket() {
    if (!ticketCode) return;
    await navigator.clipboard.writeText(ticketCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // ── Success state ─────────────────────────────────────────────────────
  if (phase === "done" && ticketCode) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-300 bg-emerald-50 p-8 text-center dark:border-emerald-800 dark:bg-emerald-950/40"
      >
        <CheckCircle2
          aria-hidden
          className="mx-auto size-12 text-emerald-600 dark:text-emerald-400"
        />
        <h2 className="mt-4 font-display text-2xl font-bold">
          Got it — you&apos;re in the queue!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          We&apos;ll review your resume and email you back within about a week.
          Save your tracking code — you can use it any time on the{" "}
          <a href="/status" className="font-medium text-brand-700 underline dark:text-brand-300">
            status page
          </a>
          .
        </p>
        <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-card px-4 py-3 dark:border-emerald-800">
          <span className="font-mono text-lg font-bold tracking-wider">
            {ticketCode}
          </span>
          <button
            type="button"
            onClick={copyTicket}
            aria-label="Copy tracking code"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
          >
            {copied ? (
              <CheckCircle2 aria-hidden className="size-4 text-emerald-600" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
          </button>
        </div>
        {copied && <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">Copied!</p>}
      </div>
    );
  }

  const busy = phase === "uploading" || phase === "saving";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Honeypot: invisible to humans (aria-hidden + off-screen), bots fill
          it and get rejected server-side. Not registered with RHF on purpose —
          it must stay outside the validated schema. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          className="mt-1.5"
          placeholder="Your full name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        {errors.name && (
          <p id="name-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="email">
          Email{" "}
          <span className="font-normal text-muted">
            (school email preferred — any works)
          </span>
        </Label>
        <Input
          id="email"
          type="email"
          className="mt-1.5"
          placeholder="you@fsu.edu"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id="email-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="targetRole">What role are you targeting?</Label>
        <div className="mt-1.5">
          <Select
            id="targetRole"
            defaultValue=""
            aria-invalid={!!errors.targetRole}
            aria-describedby={errors.targetRole ? "targetRole-error" : undefined}
            {...register("targetRole")}
          >
            <option value="" disabled>
              Select a role…
            </option>
            {Object.entries(TARGET_ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        {errors.targetRole && (
          <p id="targetRole-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            Please pick the role you&apos;re aiming for.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="focusNotes">
          Anything specific you want feedback on?{" "}
          <span className="font-normal text-muted">(optional)</span>
        </Label>
        <Textarea
          id="focusNotes"
          className="mt-1.5"
          placeholder="e.g. Is my projects section strong enough for SWE internships?"
          {...register("focusNotes")}
        />
      </div>

      {/* ── File drop zone ─────────────────────────────────────────── */}
      <div>
        <Label htmlFor="resume-file">Resume (PDF, max 5MB)</Label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            acceptFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            "mt-1.5 rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
            dragOver
              ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40"
              : "border-border hover:border-brand-400",
            fileError && "border-red-400",
          )}
        >
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <FileText aria-hidden className="size-6 text-brand-600 dark:text-brand-400" />
              <div className="text-left">
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove file"
                className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-foreground cursor-pointer"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>
          ) : (
            <>
              <UploadCloud aria-hidden className="mx-auto size-8 text-muted" />
              <p className="mt-2 text-sm text-muted">
                Drag &amp; drop your PDF here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-medium text-brand-700 underline dark:text-brand-300 cursor-pointer"
                >
                  browse files
                </button>
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            id="resume-file"
            type="file"
            accept="application/pdf"
            className="sr-only"
            aria-describedby={fileError ? "file-error" : undefined}
            onChange={(e) => acceptFile(e.target.files?.[0])}
          />
        </div>
        {fileError && (
          <p id="file-error" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {fileError}
          </p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      <Button type="submit" size="lg" disabled={busy} className="w-full">
        {busy ? (
          <>
            <Loader2 aria-hidden className="size-5 animate-spin" />
            {phase === "uploading" ? "Uploading resume…" : "Saving…"}
          </>
        ) : (
          "Submit for review"
        )}
      </Button>
      <p className="text-center text-xs text-muted">
        Reviews are done personally by our e-board — no AI involved. Expect an
        email back within about a week.
      </p>
    </form>
  );
}
