# San Limit — Platform

The San Limit school platform: a free online school for Haitians, in Haitian
Creole. Next.js (App Router) + TypeScript + Tailwind CSS + Prisma, with
database-backed accounts, student numbers, progress tracking, and the owner's
private admin registry.

## Run it locally

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run db:seed     # creates the ADMIN account from .env + sample lessons
npm run dev         # or: npm run build && npm run start
```

Environment (`.env`):

- `DATABASE_URL` — local development uses SQLite: `file:./dev.db`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used once by the seed to create the
  owner's ADMIN account. No credentials are hardcoded anywhere.

## Production database switch (one-line change)

Local development uses SQLite because this machine has no PostgreSQL server.
For production:

1. In `prisma/schema.prisma`, change the datasource provider:
   `provider = "sqlite"` → `provider = "postgresql"`
2. Set `DATABASE_URL` to the PostgreSQL connection string.
3. Run `npx prisma migrate deploy`.

Nothing else changes — all queries are Prisma parameterized queries.

## Privacy law of this project

The student registry exists only in `/admin`, behind the ADMIN role.
Students can never see a list of other students, and no public endpoint
exposes user data. Identity in this system means information only — name,
phone, town, birthdate, email. There are no document or file uploads
anywhere in the app.

See `BUILD_NOTES.md` for what is built, what was substituted, and what
remains.
