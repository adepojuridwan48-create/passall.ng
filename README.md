# PassAll.ng — full application scaffold

A mobile-first Next.js application scaffold for PassAll.ng. This version builds the website shell, account experience, onboarding, profile and preferences, dashboard, learning/exam placeholders, privacy/help pages, PWA shell and Supabase foundations. **The question bank is intentionally empty.**

## Stack

- Next.js App Router (TypeScript)
- React 19 and Tailwind CSS 4 (custom CSS design system included)
- Supabase Auth, PostgreSQL, RLS and Storage
- Next.js Route Handlers for application-specific server operations
- IndexedDB/Dexie foundation for future offline packs and attempt queues
- Service worker + web app manifest (PWA)
- Vercel deployment target
- Capacitor can be added later for Android/iOS packaging

## Architecture decision

There is no separate Express/Nest server in this MVP. Next.js Route Handlers run as stateless functions on the deployment platform. Normal CRUD and user-scoped reads can use Supabase's generated Data API under RLS. Trusted operations such as answer grading, coin issuance, exam submission and content publishing must remain in PostgreSQL functions or authenticated server-side functions.

Do not place correct answer keys, reward rules or admin secrets in browser code. The client only receives the question fields it is allowed to see. The grading RPC in `001_init.sql` is protected and currently has no question content to grade.

Vercel Functions can scale concurrency automatically, but this is not a guarantee of unlimited traffic. Before a large campaign, use load tests, database/egress monitoring, rate limits, sensible caching, connection pooling for direct Postgres workloads and a matching function/database region. Avoid opening a direct PostgreSQL connection for every function invocation. The normal `supabase-js` Data API client is the default path in this scaffold.

Read `docs/ARCHITECTURE.md` for the request model and `docs/SCALING.md` for a realistic path from pilot to high traffic.

## Local setup

Requirements:

- Node.js 20.9+ (use the current supported LTS for your deployment target)
- npm
- A Supabase project

1. Copy `.env.example` to `.env.local`.
2. Add your Supabase project URL and publishable key.
3. In the Supabase SQL Editor, run these in order:
   - `supabase/migrations/001_init.sql`
   - `supabase/migrations/002_account_foundation.sql`
   - `supabase/seed.sql`
4. In Supabase Auth settings, configure the site URL and add the local and production callback URLs, including `/auth/callback`.
5. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Important routes

| Route | Purpose |
|---|---|
| `/` | Public marketing/landing page |
| `/signup` | Create account with email verification |
| `/login` | Sign in |
| `/forgot-password` | Request reset link |
| `/reset-password` | Set new password after verified callback |
| `/onboarding` | Exam, subjects, goal and daily study time |
| `/home` | Student dashboard |
| `/study` | Study experience placeholder (no questions seeded) |
| `/exam` | CBT configuration placeholder (no questions seeded) |
| `/progress` | Real empty states and account-scoped progress queries |
| `/squad` | Squad introduction; social features remain locked pending controls |
| `/panic` | Focused revision explanation and future flow |
| `/profile` | Account overview and sign-out |
| `/settings` | Theme, accessibility and optional communication preferences |
| `/privacy`, `/terms`, `/help` | Public policy/help drafts |
| `/admin` | Role-gated content operations dashboard |
| `/admin/questions` | Question CSV staging and content flag review |
| `/setup` | Setup instructions when Supabase env is absent |

## Question content remains empty

`supabase/seed.sql` creates only the exam/subject catalogue. It deliberately creates no question rows and no answer keys. `seed/questions.json` is an empty array. The CSV template contains headers only. Import content only after rights checks and academic review.

## Auth setup

The signup page uses Supabase email/password auth. On auth user creation, the trigger in `002_account_foundation.sql` creates a minimal profile from signup metadata. Email verification returns to `/auth/callback?next=/onboarding`.

For local testing, add this to Supabase Auth URL Configuration:

- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/auth/callback`

For production, add the corresponding HTTPS origin and callback URL. Do not use wildcard production redirect URLs unless there is a specific need.

## Roles and admin access

Content administrators/reviewers are assigned using Supabase `app_metadata.role` values (`admin` or `reviewer`) from a trusted server/admin process. Never let a browser update `app_metadata`. The CMS only stages content; it does not automatically publish it.

## Privacy and students under 18

The signup form stores a coarse age band, not a full date of birth. Squad functionality is not enabled in this scaffold. The policy pages are drafts and must be reviewed by Nigerian privacy/legal counsel before public use. Add and verify an age-appropriate guardian-consent workflow before enabling social or optional processing for under-18 users.

## PWA and offline

The manifest, icons, service-worker registration and offline fallback are included. The worker caches the app shell only; it does not yet download private question packs or cache authenticated account pages. IndexedDB/Dexie types are prepared in `lib/offline`, but pack download and safe answer-key handling remain future work.

## Scripts

```bash
npm run dev       # local development
npm run build     # production build
npm run start     # production server
npm run lint      # ESLint
npm run typecheck # TypeScript check
```

## Before production

- Configure and verify Supabase Auth URL settings and email templates.
- Run all SQL migrations and test RLS with two separate student accounts.
- Complete guardian-consent process and final privacy/terms review.
- Add account export/deletion handling and support contact details.
- Configure rate limits and abuse monitoring for all write routes.
- Add content-review/publishing workflow and content rights audit.
- Test build, lint and typecheck after installing packages.
- Test PWA install, offline fallback, update lifecycle and mobile accessibility.
- Load test key routes and DB operations; monitor Vercel Function metrics, Supabase compute, DB connections, egress and storage.
- Set backups, restore drills, error monitoring and incident response ownership.

## Status

This is a development scaffold, not a deployed production service. No Supabase credentials are included. The question bank is intentionally empty. `npm install`, `npm run build`, `npm run lint`, `npm run typecheck`, Supabase migration execution and real-device PWA tests must be run in the configured environment before launch.
