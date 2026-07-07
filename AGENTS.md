<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# SBIC Website — agent guide

Club website for the Society of Blacks in Computing at FSU. Full spec: `docs-build-brief.md`. Setup steps: `README.md`.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build (runs `prisma generate` first)
- `npm run lint` — ESLint (must stay clean; React Compiler rules are enforced)
- `npm run db:migrate` / `db:seed` / `db:studio` — Prisma against Supabase (needs `.env`)

There are no tests yet (deferred to phase 2 in the brief).

## Architecture

- **Next.js 16 App Router, TS strict, Tailwind v4** (CSS-config in `src/app/globals.css` via `@theme`; no tailwind.config file). **Prisma 6** (do NOT upgrade to Prisma 7 — its config model is different on purpose here). Supabase = Postgres + Auth + Storage.
- `src/proxy.ts` is Next 16's rename of middleware. It guards `/admin/*`, but every admin server action/route handler ALSO calls `requireStaff()` (`src/lib/auth.ts`) — keep that defense-in-depth pattern for any new admin surface.
- **Resume upload never passes through our API** (Vercel body-size cap): browser gets a signed URL from `POST /api/upload-url`, uploads directly to the private `resumes` bucket, then posts fields + path to `POST /api/submissions`, which re-verifies the stored object (PDF, ≤5MB) server-side.
- Zod schemas in `src/lib/validation.ts` are shared client + server; server-side validation is the real gate. Enum labels live in `src/lib/constants.ts` typed as `Record<PrismaEnum, string>` so they can't drift from the schema.
- `src/lib/supabase/admin.ts` (service-role key) imports `"server-only"` — never import it from client code. Browser client is `src/lib/supabase/client.ts`; cookie-session server client is `src/lib/supabase/server.ts`.
- Students track submissions via `ticketCode` (`SBIC-XXXXXX`, generated in `src/lib/ticket.ts`) on `/status` — no login, the code is the capability.
- All dates render pinned to `America/New_York` (`src/lib/dates.ts`) to avoid server/client hydration mismatches.
- Theme: purple brand tokens + semantic tokens in `globals.css`; dark mode is class-based (`html.dark`), initialized by an inline script in `layout.tsx`. Keep WCAG-AA contrast — white text needs brand-600 or darker.

## Conventions

- The maintainer is learning TypeScript: when introducing a non-obvious type (Zod inference, Prisma generated types, server-action signatures), add a one-line explanatory comment. Existing files follow this style.
- Server components / server actions by default; client components only where interactivity requires it.
- DB pages that must not prerender export `dynamic = "force-dynamic"` and wrap first-load queries in try/catch so a fresh clone without `.env` still renders.
