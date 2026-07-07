# SBIC Website — Society of Blacks in Computing (FSU)

Club website with two core features:

1. **Events** — public list of upcoming events, managed from an admin dashboard (with add-to-calendar links).
2. **Resume reviewer** — students upload a PDF resume + context; e-board reviews it in a protected dashboard and replies **manually by email** (no AI review). Students get a tracking code and can check their queue position on `/status`.

**Stack:** Next.js (App Router, TypeScript strict) · Tailwind CSS v4 · Prisma 6 · Supabase (Postgres + Auth + Storage) · Zod · react-hook-form · Vercel.

---

## One-time setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com) (free tier).
2. Collect from **Project Settings → API**: project URL, `anon` key, `service_role` key.
3. Collect from **Project Settings → Database → Connection string**: the **pooled** URI (port 6543) and **direct** URI (port 5432).

### 2. Storage bucket

In **Storage**, create a bucket named `resumes`. Leave it **private** (do not enable public access). No storage policies are needed — the app accesses it only with the service-role key on the server.

### 3. Admin account

In **Authentication → Users**, click **Add user** and create the admin's email + password. (Signups from the site are not possible — there's no register page by design.) A `Profile` row with `role = ADMIN` is created automatically on first login.

### 4. Environment variables

```bash
cp .env.example .env
```

Fill in every value (see comments in the file). For deployment, add the same variables in Vercel → Project → Settings → Environment Variables.

### 5. Database

```bash
npm install
npm run db:migrate   # creates tables in Supabase (uses DIRECT_URL)
npm run db:seed      # optional: seed a few example events
```

---

## Development

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server at http://localhost:3000 |
| `npm run build` | Production build (runs `prisma generate` first) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Create/apply a migration locally |
| `npm run db:deploy` | Apply committed migrations (CI/production) |
| `npm run db:seed` | Seed example events |
| `npm run db:studio` | Browse the DB in Prisma Studio |

## How the resume upload works

The PDF never passes through our API (Vercel's free tier caps request bodies at ~4.5MB):

1. Browser asks `POST /api/upload-url` for a signed upload URL.
2. Browser uploads the PDF **directly to Supabase Storage** with it.
3. Browser sends the form fields + storage path to `POST /api/submissions`, which re-validates everything server-side, verifies the stored object really is a ≤5MB PDF, and inserts the row.

Admins view PDFs through `/admin/submissions/[id]/pdf`, which 302s to a signed URL that expires in 120 seconds. The bucket is never public.

## Auth model

- `/admin/*` is guarded twice: `src/proxy.ts` redirects visitors without a session, and every server action / route handler re-checks the session + role via `requireStaff()` (defense in depth).
- Single admin today, but the schema is role-ready: `Profile.role` (`ADMIN` / `REVIEWER`) and `Submission.reviewer` already exist, so adding more reviewers later is purely additive.

## Optional: email notifications

Set `RESEND_API_KEY` and `ADMIN_NOTIFY_EMAIL` to get a "new submission" ping. Leaving them unset simply skips the email — nothing breaks.
