# CodePrep

## Setup
Needs Node.js 22.12+ and PostgreSQL.

1. `npm install`
2. `cp .env.example .env`, then set `DATABASE_URL` and `AUTH_SECRET` (`npx auth secret` or `openssl rand -base64 32`)
3. Create the `codeprep` database, then `npm run db:push`
4. `npm run dev` and open http://localhost:3000

Production: `npm run build && npm start`

## Structure
- `prisma/schema.prisma` – database models
- `src/app` – pages (home, login, register, dashboard) and auth API route
- `src/components` – UI components
- `src/lib` – database client and Zod schemas
- `src/services` – database queries
- `src/hooks`, `src/types` – shared hooks and types
- `public` – static files
- `src/auth.ts` – Auth.js configuration
- `src/actions.ts` – register, login, logout server actions

## Load data
`npm run db:seed` adds 36 subjects and 22 starter questions.
To make an admin: register first, then run `ADMIN_EMAIL=you@example.com npm run db:seed` and open /admin.

## Included
Auth, dashboard, subjects, practice, timed mock tests with negative marking, interview tracks, analytics, XP leaderboard, JSON import.

## Not included yet
1,000+ question bank; bookmarks, reports, profile, forgot password; topic practice, full-screen mode, subject-wise test results;
company categories, badges, challenges, certificates, daily/weekly/monthly analytics; CSV import and question editing;
rate limiting, pagination, Shadcn/UI, deployment setup.
