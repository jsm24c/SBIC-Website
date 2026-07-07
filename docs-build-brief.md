# Build Brief — Society of Blacks in Computing (FSU) Website

**For:** Claude Code
**Author role:** Senior software engineer handing off a scoped v1
**How to use this:** Build in the phases at the bottom, in order. Don't scaffold everything at once. As you write TypeScript, briefly explain *why* types are shaped the way they are — the maintainer is learning TS and wants to understand it, not just run it.

---

## 1. What we're building

A website for a university student club. Two user-facing features in v1:

1. **Events** — a public page listing upcoming club events, managed by an admin.
2. **Resume reviewer** — students submit a resume (PDF) plus some context. Submissions persist in a database and a PDF goes to private storage. An admin reviews them in a protected dashboard and replies **manually by email**. This is explicitly **not** AI review — no automated feedback is generated. The student's email is captured so the admin can reply.

Single admin for now (the club founder), but the auth/schema must be **role-ready** so additional e-board reviewers can be added later without a rewrite.

Branding: club color is purple — theme accordingly. Keep contrast WCAG-AA compliant on purple surfaces.

---

## 2. Tech stack (decided)

| Concern | Choice | Why / swap option |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript**, `strict: true` | In-demand, TS-first. |
| Hosting | **Vercel** (free tier) | First-class Next.js support. |
| Backend platform | **Supabase** — Postgres + Auth + Storage | One platform = fewer moving parts. Swap option: Neon + Auth.js + Vercel Blob (more wiring). |
| ORM | **Prisma** | Best docs for a beginner; clean migrations. Swap option: Drizzle (lighter, trendier, steeper curve). |
| UI components | **Tailwind CSS + shadcn/ui** | shadcn/ui is built on Radix → accessible by default. |
| Forms | **react-hook-form** | |
| Validation | **Zod** (client **and** server) | Type-safe; never trust client-only validation. |
| Email (optional v1) | **Resend** | Only for an internal "new submission" ping to the admin. Student replies are manual. |

---

## 3. Architecture

**Submission flow:** Student fills the form on `/resume` → browser uploads the PDF **directly to Supabase Storage** via a short-lived signed upload URL (see §7) → browser POSTs the form fields + the returned storage path to `POST /api/submissions` → server validates with Zod, inserts a `Submission` row, optionally fires a Resend notification to the admin → student sees a confirmation state.

**Review flow:** Admin logs in → `/admin` lists submissions (filter by status/role) → opens a submission → server generates a short-lived **signed download URL** to view the PDF → admin marks status and adds private notes → replies to the student from their own email.

**Auth flow:** `/admin/*` is gated by middleware (redirect to `/login` if no session) **and** re-checked inside every server action / route handler (defense in depth — middleware alone is not sufficient).

---

## 4. Data model (Prisma schema)

`Profile` is your own table in the public schema, keyed by the same UUID as Supabase's `auth.users`. **Do not** let Prisma manage the `auth` schema — Supabase owns it.

```prisma
enum TargetRole {
  SOFTWARE_ENGINEERING
  DATA
  PRODUCT_MANAGEMENT
  CYBERSECURITY
  IT_SUPPORT
  OTHER
}

enum SubmissionStatus {
  PENDING
  REVIEWED
  RESPONDED
}

enum UserRole {
  ADMIN
  REVIEWER
}

model Profile {
  id          String       @id @db.Uuid        // == auth.users.id
  email       String       @unique
  displayName String?
  role        UserRole     @default(ADMIN)
  createdAt   DateTime     @default(now())
  reviews     Submission[] @relation("ReviewedBy")
}

model Submission {
  id          String           @id @default(uuid()) @db.Uuid
  createdAt   DateTime         @default(now())
  name        String
  email       String                              // school email preferred, any accepted
  targetRole  TargetRole
  focusNotes  String?                             // "anything specific you want feedback on?"
  filePath    String                              // storage key in the `resumes` bucket
  status      SubmissionStatus @default(PENDING)
  reviewNotes String?                             // admin-only
  reviewerId  String?          @db.Uuid
  reviewer    Profile?         @relation("ReviewedBy", fields: [reviewerId], references: [id])
}

model Event {
  id          String   @id @default(uuid()) @db.Uuid
  createdAt   DateTime @default(now())
  title       String
  description String
  startsAt    DateTime
  location    String?
  link        String?
  isPublished Boolean  @default(false)   // public page shows only published, future events
}
```

---

## 5. Pages & routes

**Public**
- `/` — club intro, branding, links to events and resume reviewer.
- `/events` — lists published, upcoming events (`isPublished = true`, `startsAt >= now`), soonest first.
- `/resume` — submission form: `name`, `email` (label: "School email preferred — any works"), `targetRole` (dropdown), `focusNotes` (optional textarea), PDF upload. On success, show a clear confirmation: "Got it — we'll review and email you back within ~1 week." Don't promise an automated email.

**Protected (`/admin/*`)**
- `/login` — Supabase Auth (email + password, or magic link).
- `/admin` — submissions list with filters (status, targetRole) and simple counts.
- `/admin/submissions/[id]` — metadata, a button that opens a signed PDF URL, status control, review-notes field.
- `/admin/events` — event CRUD (create / edit / publish / delete).

> Scope dial: if you want a smaller v1, `/admin/events` can be deferred and events seeded directly in the DB. The dashboard + submission flow is the core; event CRUD is the easiest piece to cut or add.

---

## 6. Server logic

- `POST /api/submissions`: Zod-validate fields; verify the referenced storage path exists and belongs to the expected bucket; insert `Submission`. Optionally send a Resend notification to the admin. Return JSON.
- All admin reads/writes go through server components / server actions that **verify the Supabase session and role** before touching data.
- Keep the Supabase **service role key** strictly server-side. It must never reach the browser bundle.

---

## 7. File upload spec (handle carefully)

This is the part most likely to break, so be explicit.

- Bucket: **`resumes`**, **private** (never public).
- Accept **only `application/pdf`**, **max 5MB**. Validate MIME type, extension, and size on the **server**, not just the client.
- **Do not route the file through the API function.** Vercel's free tier caps the request body at roughly 4.5MB, so a 5MB PDF passed through a route handler will fail. Instead use **signed upload URLs**: the browser requests a signed upload URL, uploads the PDF **directly to Supabase Storage**, then sends only the resulting storage path to `POST /api/submissions`.
  - Simpler fallback if you want to ship faster: cap files at ~4MB and pass them through the API route. Note this limitation in a code comment so it's revisited.
- Storage key should be non-guessable and not derived from the user's filename, e.g. `${submissionId}/${randomUuid}.pdf`. Discard/sanitize the original filename.
- Admin views the PDF via a **short-lived signed download URL** (e.g. 60–300s) generated server-side. The bucket stays private.
- Add a lightweight anti-spam measure on the public form (honeypot field or basic check). Real rate limiting can be a phase-2 item.

---

## 8. Auth spec

- Use **`@supabase/ssr`** for cookie-based sessions across server components, route handlers, and middleware (this is the current Next.js + Supabase pattern).
- On first admin login, ensure a `Profile` row exists for that `auth.users.id` with `role = ADMIN`.
- `middleware.ts` guards `/admin/*`. Re-verify session + role inside server actions/handlers too.
- Single admin now, but because `role` and the `Profile`/`Submission.reviewer` relation already exist, adding more reviewers later is additive — no schema rewrite.

---

## 9. Accessibility (build in from the first component, do not bolt on later)

- Semantic landmarks: `header` / `nav` / `main` / `footer`; correct heading hierarchy.
- Every input has an associated `<label>`; validation errors linked via `aria-describedby`.
- Full keyboard navigation with visible focus styles.
- WCAG-AA contrast everywhere — verify text on the brand purple specifically.
- Meaningful `alt` text on the logo and images.
- shadcn/ui (Radix) gives accessible primitives for dialogs, selects, etc. — prefer it over hand-rolled controls.

---

## 10. Security & environment variables

```
NEXT_PUBLIC_SUPABASE_URL=          # client-safe
NEXT_PUBLIC_SUPABASE_ANON_KEY=     # client-safe
SUPABASE_SERVICE_ROLE_KEY=         # SERVER ONLY — never expose
DATABASE_URL=                      # POOLED connection (pgbouncer) for app runtime
DIRECT_URL=                        # DIRECT connection for prisma migrate
RESEND_API_KEY=                    # optional
```

- **Prisma + Supabase connection gotcha:** use the **pooled** connection string (pgbouncer, typically port 6543, with `?pgbouncer=true&connection_limit=1`) as `DATABASE_URL` for serverless runtime, and the **direct** connection (port 5432) as `DIRECT_URL` for migrations. Serverless functions exhaust direct connections fast; the pooler prevents that.
- Validate all external input server-side with Zod even when the client already validated.
- Private storage + signed URLs only.

---

## 11. Build order (follow this sequence)

1. **Scaffold & deploy early.** `create-next-app` (TS, App Router, Tailwind). Add shadcn/ui. Push to GitHub. Deploy the empty app to Vercel now, so deployment works from day one.
2. **Supabase project.** Create it; collect URL, anon key, service role key, pooled + direct DB URLs. Set them locally and in Vercel.
3. **Prisma.** Init, write the schema from §4, run the first migration against Supabase, confirm tables exist.
4. **Public skeleton + text-only DB flow.** Build home, events (seed 1–2 events), and the resume form UI. Get the form writing its **text fields** to the DB **before touching file upload.** This is the milestone to confirm the database round-trip works.
5. **Auth.** Wire Supabase Auth + `@supabase/ssr`, build `/login`, add `middleware.ts` for `/admin/*`, create your `Profile`, and stand up a barebones `/admin` that lists submissions.
6. **File upload (now).** Create the private `resumes` bucket, implement the signed-upload-URL flow, wire it into the form to store `filePath`. Add the submission detail page with a signed download URL to view the PDF.
7. **Admin polish.** Status changes, filters, and event CRUD.
8. **Accessibility + responsive + theming pass.** Audit against §9; apply purple branding; check mobile.

---

## 12. Deferred to phase 2 (purely additive — safe to wait)

- Resend "new submission" notification (if not done in v1).
- A handful of tests (form validation, submission API) + a GitHub Actions CI workflow running lint + tests on every PR.
- Admin analytics (counts over time, breakdown by target role) — reads from the existing DB.
- Submission status lookup for students (they check where their resume is in the queue) — reads from the existing DB.
- Multiple reviewer accounts + assignment — the schema already supports it; only the UI/logic is new.

---

## 13. Working notes for Claude Code

- Build phase by phase as listed; confirm each milestone runs and deploys before moving on.
- Keep all secrets server-side; the service role key must never appear in client code.
- Where a non-obvious TypeScript type is introduced (Zod-inferred types, Prisma model types, server action signatures), add a one-line explanation so the maintainer learns from it.
- Prefer server components / server actions for data access; use client components only where interactivity requires it.
