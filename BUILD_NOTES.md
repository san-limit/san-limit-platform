# BUILD NOTES — San Limit platform, first scaffold

Built: Dec 24, 2026. Status: `npm run build` passes; the full account flow
was smoke-tested end to end against the production build (register → login →
verify → email update → password reset → progress), then test data was
removed. The dev database ships with only the seeded ADMIN account and 12
sample lessons.

## What was built

- **Owner's control first (the build order).** `/admin` is complete and
  solid before anything else:
  - Full student registry — name, student number, email, phone, town,
    birthdate, joined date, status badge, progress summary — visible ONLY
    to the ADMIN account (privacy law: students never see any list of other
    students; no public endpoint exposes user data).
  - **Verify action** per student (PENDING ⇄ VERIFIED) with a confirm step,
    plus a status filter (Tout / An atant / Verifye).
  - **Owner recovery tools** (so a student who lost access to their email
    never has to create a new account): "Chanje modpas" sets a new temporary
    password (bcryptjs-hashed, zod-validated, closes the student's existing
    sessions; number, record and progress unchanged) and "Chanje imèl"
    corrects the email address (uniqueness enforced, 409 if taken). Both are
    ADMIN-only, enforced server-side in `app/api/admin/users/[id]/route.ts`
    and re-checked in the page; a student calling the same route gets 403
    (verified in testing).
- **Admission verification gate (owner's Haitian-identity check).** Every
  registration starts as `status = PENDING`. Registration collects identity
  as information only: name, phone, town, **birthdate**, email. The owner
  personally verifies each student in `/admin`. Students can log in while
  PENDING and see a Creole notice on their dashboard that their identity is
  awaiting the owner's verification; no other gating in this pass.
  **No document uploads exist anywhere** — no passport, no identity card,
  no file or photo upload fields in registration or admin, not even as
  placeholders.
- **Accounts.** Register (zod-validated, bcryptjs hashes, honeypot field
  that silently rejects bots), login by student number OR email, logout,
  `GET /api/auth/me`. Student numbers are sequential: SL-000001, SL-000002…
  Sessions are database-backed rows with an HttpOnly, SameSite=Lax cookie
  (Secure in production).
- **Student side.** `/dashboard` (own courses, progress bar, continue-where-
  you-stopped, status badge + pending notice), `/lessons` and
  `/lessons/[id]` (lesson content + mark complete through `/api/progress`,
  which only ever reads/writes the caller's own progress).
- **Video at the specced minimum only.** Subjects grid on the landing page,
  the `VideoLessonModal` component (16:9; play/pause; seek bar; time
  display; volume; fullscreen; playback speed; ±15s skip with center overlay
  flash; closes on backdrop/Esc), and one sample lesson (Lekti ak Ekriti,
  with a public CC0 sample video). Lesson/video functionality was NOT
  expanded — course design is a later phase the owner will direct.
- **Design per spec.** Blue announcement banner ("Enskripsyon gratis louvri
  — San Limit, lekòl Ayisyen an."), sticky nav (SAN LIMIT logo text,
  hamburger on mobile, ht/fr/en switcher, pill Log In, "Enskri gratis" CTA),
  hero with Creole headline + outline pill "Gade kijan li mache",
  dismissible bottom toast.
- **Provider adapters.** `lib/providers/adapter.ts` defines a
  `ProviderAdapter` interface with a not-configured stub, wired server-side
  at `/api/tutor` (Interactive Instructor) and `/api/translate`; both return
  a graceful `503 { error: "not_configured" }` JSON. No keys in code.
- **Security.** Security headers in `next.config.ts` (CSP with
  `frame-ancestors 'none'`, HSTS `max-age=63072000; includeSubDomains;
  preload`, nosniff, Referrer-Policy, Permissions-Policy camera/microphone/
  geolocation off). `proxy.ts` (Next.js 16's renamed middleware) does
  in-memory rate limits (auth 5/min/IP, general API 100/min/IP), blocks
  obvious bot user-agents on API routes, and gates protected pages on the
  session cookie (full session + role checks happen server-side where the
  database lives). No `dangerouslySetInnerHTML` anywhere. All data access is
  Prisma parameterized queries.

## Substitutions (owner's locks over the original spec)

- **Brand is SAN LIMIT everywhere.** The product is never named with the
  three-letter exam acronym from the reference site, and no third-party tool
  or assistant name appears anywhere in UI or copy — the labels used are
  "Interactive Instructor", "Guided Lesson Player", "Curriculum Portal".
- **Free enrollment instead of discount claims.** The school is free for
  students; there are no payment or discount endpoints. The banner announces
  free enrollment, in Creole.
- **SQLite locally instead of PostgreSQL.** This machine has no PostgreSQL
  server, so the Prisma datasource is `sqlite` with
  `DATABASE_URL="file:./dev.db"`. Production switch is a one-line provider
  change plus the URL (see README.md).
- **Default UI language is Haitian Creole**, with the fr/en switcher in the
  nav as specced.

## Local environment notes

- Toolchain pinned to Prisma 6.19.3 (CLI + client): the newest Prisma majors
  in the registry target a different workflow, and this machine's proxy
  resets the engine CDN downloads for them. The 6.19.3 engines were fetched
  manually into `node_modules/@prisma/engines/`, and `.env` carries
  `PRISMA_QUERY_ENGINE_LIBRARY` / `PRISMA_SCHEMA_ENGINE_BINARY` pointing at
  them. On a normal machine, delete those two lines — a plain
  `npm install` postinstall fetches the engines itself.
- Next.js 16 notes: middleware is `proxy.ts` exporting `proxy`; the layout
  wraps session-reading chrome in `<Suspense>` (Cache Components model).

## How to run

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run db:seed   # LEGACY local-dev only: ADMIN from ADMIN_EMAIL/ADMIN_PASSWORD
                  # in .env. Production does NOT seed an owner — the owner is
                  # created at /setup (see "Production switch" below).
npm run dev       # development
npm run build && npm run start   # production build (verified)
```

## What remains

- A real host for the production deployment (the PostgreSQL provider
  switch itself is DONE — see "Production switch" below).
- The production owner account — created by the owner himself at `/setup`
  on first run, with his own password (see "Production switch" below). The
  `ADMIN_EMAIL`/`ADMIN_PASSWORD` seed path is legacy local-dev only.
- Real lesson content and course design (owner-directed phase), real video
  hosting for lessons.
- Configuring a real provider behind the tutor/translate adapters.
- Email delivery (password recovery today is owner-assisted by design:
  the owner resets it in `/admin`).

## Production switch (Dec 24, 2026)

The platform now targets PostgreSQL for production. This supersedes the
"SQLite locally instead of PostgreSQL" substitution above, which described
the first scaffold only.

- **Provider.** `prisma/schema.prisma` datasource provider is now
  `postgresql` (the URL still comes from `env("DATABASE_URL")`).
  `npx prisma generate` and `npm run build` both pass with the new
  provider; all queries run at request time, so no live database is
  needed to build.
- **Offline init migration.** No PostgreSQL server exists on this machine,
  so the production init migration was generated OFFLINE:
  `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`
  written to `prisma/migrations/20261224072000_init/migration.sql`
  (native PostgreSQL enums for Role/Status, TIMESTAMP(3), unique indexes,
  cascade foreign keys). The old SQLite migration folder
  `prisma/migrations/20261224061745_init/` was DELETED, and
  `prisma/migrations/migration_lock.toml` now says
  `provider = "postgresql"`.
- **Local dev after the switch.** Local development now ALSO expects a
  PostgreSQL `DATABASE_URL`. The local `.env` still carries the old
  `file:./dev.db` value, which no longer matches the provider — that
  mismatch is expected and deliberate (the file was left untouched). The
  SQLite `prisma/dev.db` is RETIRED: nothing reads or writes it anymore.
- **Owner creation — the `/setup` first-run flow (no seed in production).**
  Production does NOT use `ADMIN_EMAIL`/`ADMIN_PASSWORD` and does NOT run
  the seed to create the owner. Instead:
  - `app/setup/page.tsx` + `components/SetupForm.tsx` show a one-time
    Creole form (owner name, email, password — minimum 10 characters,
    zod-validated in `lib/validation.ts` as `setupSchema`).
  - `POST /api/setup` (`app/api/setup/route.ts`) bcryptjs-hashes the
    password, creates the ADMIN user (status VERIFIED, next sequential
    student number), creates a session, sets the normal
    `sanlimit_session` cookie, and the browser lands on `/admin`.
  - **Self-locking:** the page and the POST both check for ANY existing
    ADMIN first. If one exists, the page shows only a Creole "Lekòl la
    deja konfigire" message and the POST returns 403. The endpoint also
    sits in the strict auth rate-limit bucket (5/min/IP) in `proxy.ts`.
  - No other page links to `/setup`. The point of the design: the owner
    creates his own account with his own password in his own browser —
    no password ever passes through anyone else.
  - Student numbering is now a single global sequence (owner included):
    `nextStudentNumber` in both `/api/setup` and `/api/auth/register`
    counts all users, so the owner's number can never be handed to a
    student by mistake. On a fresh production database the owner takes
    SL-000001 and students continue from SL-000002. (The legacy seed's
    SL-000000 owner number remains compatible — it sorts before the
    sequence.)
- **Deploying.** Set `DATABASE_URL` to the PostgreSQL connection string,
  run `npx prisma migrate deploy` (applies
  `20261224072000_init/migration.sql`), then `npm run build && npm run start`.
  No seed env vars are needed or used for the owner anymore; the seed
  script itself is legacy local-dev only (it also loads the 12 sample
  lessons, which a production content phase will replace).
