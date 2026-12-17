# TSS Website — Final Report (through Phase 5)

**Date:** 2026-12-17  
**Status:** Phase 5 implemented and verified on branch `phase-5`; awaiting owner gate approval to merge to `main` and continue to Phase 6. Phases 0–4 are approved and merged on `main` (`de7d6fb`).  
**Operative plan:** `docs/IMPLEMENTATION.md` supersedes `docs/PLAN.md` where they conflict.  
**Acceptance audit:** every §10 checkbox is mapped to its proof or manual item in `docs/checkpoint.md` (Phase 5 section).

---

## 1. Summary of changes

Delivered Phase 5 (testing and production readiness) on top of the approved Phase 4 admin system:

- Added unit tests for every admin server action (`tests/unit/admin-actions.test.ts`) and admin/auth route handler (`tests/unit/admin-routes.test.ts`): auth guards reject before body parsing or DB access, Zod validation returns 400, and booking/inquiry/service mutations persist the expected payloads.
- Added email failure-handling tests (`tests/unit/email.test.ts`) and save-first action tests (`tests/unit/form-actions.test.ts`): missing key, non-200 Resend response and thrown network error are logged and never throw; contact/booking/admin writes still succeed when email fails.
- Corrected the stale `(Phase 4)` wording in the booking admin-notification email.
- Added a signed-in admin workflow E2E (`tests/e2e/admin-authenticated.spec.ts`): sign in → approve → reschedule → reject a seeded booking → mark an inquiry `read` → create/edit/unpublish a temporary service → sign out. It is gated on `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`, skips by default, and was validated locally with inline credentials; cleanup was extended to delete temporary services.
- Added a responsive sweep (`tests/e2e/responsive.spec.ts`) over six pages at 375 px and 768 px: no horizontal overflow and visible controls ≥44×44 px. Fixed the two real findings — `Logo` link `min-h-11` and mobile menu toggle `size-11` — and verified the mobile menu opens, its links meet the target size, and navigation works.
- Re-ran security checks against the live Supabase project: 16/16 anonymous RLS probes passed; no service-role key imports in `"use client"` files, no secret value in `.next/static`, and all six existing security headers are served in production.
- Ran the full quality gates: 108 unit tests passed, 52 Playwright tests passed, production build succeeded, production smoke passed 38/38 checks, `pnpm audit --audit-level=high` found no known vulnerabilities.
- Recorded the Phase 5 plan status, why-decisions, checkpoint/audit table and this final report. Registered the one owner manual item that requires a Resend key.

No new npm packages and no schema changes were introduced in Phase 5.

---

## 2. Updated project plan

`docs/IMPLEMENTATION.md` remains the operative implementation plan. Phase 5 finished the testing and production-readiness work defined in its §9–§10; the acceptance-criteria audit is in `docs/checkpoint.md`.

- Phases 0–4 are complete and merged on `main`.
- Phase 5 is implemented and verified on branch `phase-5`, awaiting owner approval to merge.
- Remaining scope — content pages, SEO/OG assets, final hardening/deployment — remains scheduled for later phases as recorded in `docs/checkpoint.md`; no planning changes were made to `docs/IMPLEMENTATION.md` in this phase.
- Owner decision on item 6 recorded 2026-12-17: public pages stay on the static catalogue in Phase 5 (trade-off in `docs/decisions.md`).

---

## 3. List of new and modified files

### Phase 5 — new files

| File                                    | Purpose                                                                                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/admin-actions.test.ts`      | 17 tests for admin authorization guard, booking list/update/save-first email, inquiry status, service create/update/delete/unpublish rules      |
| `tests/unit/admin-routes.test.ts`       | 19 tests for `/api/admin/*` and `/api/auth/login` handlers: 401/403 before parsing, 400 validation, 200 mapping, error mapping                  |
| `tests/unit/email.test.ts`              | 5 tests for `sendEmail`: no key, payload/HTML, non-200 response, network error — never throws, always logs                                      |
| `tests/unit/form-actions.test.ts`       | 14 tests for contact/booking actions: save-first order, email failure still succeeds, rate cap, honeypot/time-trap, DB failure, invalid service |
| `tests/e2e/admin-authenticated.spec.ts` | Opt-in signed-in admin workflow E2E (seeds `[E2E TEST]` rows, cleans up)                                                                        |
| `tests/e2e/responsive.spec.ts`          | 14 viewport/tap-target/mobile-navigation tests at 375 px and 768 px                                                                             |
| `docs/final-report.md`                  | This §11 final deliverable report                                                                                                               |

### Phase 5 — modified files

| File                                   | Change                                                                                             |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `.env.example`                         | Documented local-only `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` placeholders                      |
| `playwright.config.ts`                 | Set `expect: { timeout: 15_000 }` for cold dev compilation                                         |
| `scripts/cleanup-e2e.mjs`              | Also deletes temporary services matching `[E2E TEST]%` names and `e2e-test-%` slugs                |
| `src/components/Logo.tsx`              | Logo link `min-h-11` so the hit area is at least 44 px high                                        |
| `src/components/layout/MobileMenu.tsx` | Toggle button adds `size-11` for a 44×44 px tap target                                             |
| `src/lib/actions/booking.ts`           | Removed stale `(Phase 4)` from the admin notification wording                                      |
| `docs/phase5-plan.md`                  | Status set to APPROVED, owner decision recorded, verification checklist ticked                     |
| `docs/decisions.md`                    | Added Phase 5 decisions (static catalogue, no new deps, tap targets, Playwright waits, opt-in E2E) |
| `docs/checkpoint.md`                   | Updated project state, Phase 5 verification, §10 audit table, open items and next steps            |

### Earlier phases — complete inventory by area (124 tracked files at this gate)

Phases 0–4 are merged on `main`; full history is available with `git log --stat`.

- **Project/config/tooling:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `components.json`, `.nvmrc`, `.env.example`, `.gitignore`, `.prettierrc`, `.prettierignore`, `.github/workflows/ci.yml`, `AGENTS.md`, `README.md`.
- **App routes/layouts/API:** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/icon.svg`, `src/app/page.tsx`, `src/app/services/**`, `src/app/contact/page.tsx`, `src/app/book/page.tsx`, route stubs (`how-we-work`, `packages`, `case-studies`, `privacy`, `terms`, `cookies`), dev-only `styleguide`, `src/app/api/health/route.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/admin/**`, `src/app/admin/login/**`, `src/app/admin/(dashboard)/**`, `src/middleware.ts`, self-hosted font files in `src/app/fonts/`.
- **Components:** `src/components/**` — layout shell (`SiteHeader`, `SiteFooter`, `MobileMenu`, `MobileCTABar`, `nav`, `Logo`), UI primitives (`Container`, `Section`, `SectionHeading`, `Card`, `Badge`, `Accordion`, `FadeIn`, `Placeholder`, `button`), services (`ServiceCard`, `ServiceIcon`), forms (`ContactForm`, `BookingForm`, `FormField`, `ServiceLink`, `useServiceSlugParam`), admin tables (`BookingTable`, `InquiryTable`, `ServiceTable`).
- **Data/lib/config/types:** `src/data/services.ts`; `src/config/site.ts`; `src/lib/actions/{contact,booking,admin-bookings,admin-inquiries,admin-services}.ts`; `src/lib/auth/{middleware,route-errors,server,types}.ts`; `src/lib/email/{resend,templates}.ts`; `src/lib/security/limits.ts`; `src/lib/supabase/{client,server}.ts`; `src/lib/validation/{forms,admin}.ts`; `src/lib/{dates,format,fonts,utils}.ts`; `src/types/admin.ts`.
- **Database:** `supabase/migrations/20261216120000_init_contact_booking.sql`, `20261216150000_seed_services_catalogue.sql`, `20261216160000_admin_and_settings.sql`, `20261216160100_admin_rls_is_admin.sql`; `supabase/config.jsonc`, `supabase/README.md`.
- **Tests/scripts:** `tests/unit/**` (8 files, 108 tests), `tests/e2e/**` (6 files, 52 tests), `scripts/cleanup-e2e.mjs`.
- **Docs/assets:** `docs/IMPLEMENTATION.md`, `docs/PLAN.md`, `docs/audit.md`, `docs/decisions.md`, `docs/checkpoint.md`, `docs/phase4-plan.md`, `docs/phase5-plan.md`, `docs/final-report.md`, `public/TSS-Tech-Strategy-Solution-Logo.svg`, source plan document.

---

## 4. Database migrations created

All four migrations are applied to the remote Supabase project (`supabase migration list --remote` shows local and remote IDs matching for all four):

| Migration                                    | What it creates / changes                                                                                                                                                                                                                                                              |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20261216120000_init_contact_booking.sql`    | `services`, `booking_requests`, `contact_inquiries` tables; `updated_at` trigger function/triggers; indexes for listing, FKs, rate cap and published services; RLS enabled on all three; published-services SELECT policy; explicit Data API grants; initial placeholder service seed. |
| `20261216150000_seed_services_catalogue.sql` | Removes the three placeholder service rows and inserts the ten official TSS services with the stable UUIDs from `src/data/services.ts`, slugs, names, summaries, sort order and published flag.                                                                                        |
| `20261216160000_admin_and_settings.sql`      | `site_settings` table and trigger; `public.is_admin()` helper; settings RLS policies; defense-in-depth admin SELECT policies for bookings/inquiries; Data API grants; seeded `site_name` and `contact_email` settings; manual SQL note for creating the first admin.                   |
| `20261216160100_admin_rls_is_admin.sql`      | Follow-up replacing the admin policies so authenticated admins use the `SECURITY DEFINER` `public.is_admin()` helper with an empty `search_path` (fixes signed-in public-client reads).                                                                                                |

No new migration was needed in Phase 5.

---

## 5. RLS policies implemented

Every table has RLS enabled and defaults to deny:

| Table                      | Policies                                                                                                                                                                                        | Grants / effective access                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.services`          | `services_published_select` — SELECT to `anon`, `authenticated` using `is_published`. No insert/update/delete policies.                                                                         | SELECT grant to `anon`/`authenticated`; writes only via `service_role` (admin server code). Admin service CRUD runs server-side through the service-role client. |
| `public.booking_requests`  | `booking_requests_admin_select` — SELECT to `authenticated` using `public.is_admin()`. No anon policy; no client write policies.                                                                | `service_role` only for writes and all normal server-action inserts; anon probes return `[]` / rejected.                                                         |
| `public.contact_inquiries` | `contact_inquiries_admin_select` — SELECT to `authenticated` using `public.is_admin()`. No anon policy; no client write policies.                                                               | `service_role` for writes; anon probes return `[]` / rejected.                                                                                                   |
| `public.site_settings`     | `site_settings_admin_select`, `site_settings_admin_insert`, `site_settings_admin_update`, `site_settings_admin_delete` to `authenticated` using/with check `public.is_admin()`. No anon policy. | Anon denied; authenticated has SELECT grant; writes granted to `service_role` (admin server code).                                                               |

`public.is_admin()` is `SECURITY DEFINER`, `set search_path = ''`, checks `auth.users.raw_app_meta_data ->> 'role' = 'admin'`, and execute is granted to `anon`, `authenticated`, `service_role`; all other function privileges are revoked.

Live anonymous probes (publishable key, 16 checks, all passed):

- `services` SELECT → 200, 10 published rows; direct anon POST/PATCH/DELETE rejected (`42501`) or affects 0 rows.
- `booking_requests`, `contact_inquiries`, `site_settings` SELECT → `[]`; direct anon POST rejected (`401`/`42501`); PATCH/DELETE affect 0 rows.

---

## 6. Environment variables required

| Variable                                | Required now?                         | Used by / purpose                                                                                                                                                   |
| --------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                  | Yes for production                    | `src/app/layout.tsx` metadata/canonical base; default fallback `http://localhost:3000`. Set to the final HTTPS origin in production.                                |
| `NEXT_PUBLIC_SUPABASE_URL`              | Yes                                   | Browser and server Supabase endpoint (`src/lib/supabase/*`, auth middleware/SSR, tests/e2e).                                                                        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | Yes                                   | Client-safe publishable key for Supabase Auth SSR and browser queries.                                                                                              |
| `SUPABASE_SECRET_KEY`                   | Yes                                   | Server-only service-role key for admin operations, form inserts/rate-cap queries and IP-hash salt. Never prefix with `NEXT_PUBLIC_`, never import into client code. |
| `RESEND_API_KEY`                        | Optional now; required for live email | `src/lib/email/resend.ts`. Missing key logs `[email] RESEND_API_KEY not configured — skipping send` and returns `false`; submissions are still saved.               |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` | Local-only, optional                  | Enables the signed-in admin Playwright spec; leave unset to skip. Never commit real values.                                                                         |

Present in `.env.example` but not yet read by application code (reserved for later phases): `BOOKING_LEAD_TOKEN_SECRET`, `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `NEXT_PUBLIC_CLARITY_ID`, `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`.

Secrets are environment-only: `.env*` is gitignored with an exception for `.env.example`; `.env.local` is not tracked and no secret was written to docs or commits.

---

## 7. Testing results

All commands were run on `phase-5` after the Phase 5 changes (fresh results):

| Command / check                                                                                      | Result                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                                                                  | ✅ pass — all files formatted                                                                                                                                                                                                                                                                                               |
| `pnpm lint`                                                                                          | ✅ pass — 0 errors, 0 warnings                                                                                                                                                                                                                                                                                              |
| `pnpm typecheck`                                                                                     | ✅ pass — `next typegen` + `tsc --noEmit` exit 0                                                                                                                                                                                                                                                                            |
| `pnpm test`                                                                                          | ✅ **108/108 tests across 8 files** (`admin-actions` 17, `admin-routes` 19, `admin` 14, `catalogue` 11, `email` 5, `form-actions` 14, `forms` 27, `health` 1), 1.65 s                                                                                                                                                       |
| `pnpm build`                                                                                         | ✅ exit 0 — 35/35 static pages generated; admin/API routes dynamic `ƒ`; `/admin/login` static `○`                                                                                                                                                                                                                           |
| `pnpm audit --audit-level=high`                                                                      | ✅ no known vulnerabilities                                                                                                                                                                                                                                                                                                 |
| `pnpm exec playwright test --reporter=list` (with `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` set inline) | ✅ **52/52 passed (1.5 min) across 6 files** — `shell` 3, `forms` 6, `services` 21, `admin` 7, `responsive` 14, `admin-authenticated` 1 (the signed-in admin flow passed in 1.3 min)                                                                                                                                        |
| Cleanup after E2E (`node --env-file=.env.local scripts/cleanup-e2e.mjs`)                             | ✅ deleted 1 booking + 1 inquiry temp row; 0 E2E service leftovers; DB counts before/after: `booking_requests` 0, `contact_inquiries` 0, `services` 10; 0 `[E2E TEST]` rows remain                                                                                                                                          |
| Production smoke on `PORT=3100 pnpm start`                                                           | ✅ **38/38 checks** — all public routes 200; `/styleguide` 404 in production; unknown service slug returns not-found with `noindex`; `/admin/*` → 307 login redirect; `/api/admin/*` → 401; malformed login → 400; wrong credentials → 401; all six security headers present; contact email/WhatsApp/location facts present |
| Live anon RLS probes                                                                                 | ✅ **16/16 checks** — see §5                                                                                                                                                                                                                                                                                                |
| Secret scan                                                                                          | ✅ `SUPABASE_SECRET_KEY` mentions limited to `src/lib/security/limits.ts`, `src/lib/supabase/server.ts`, the E2E test harness and cleanup script; 0 `"use client"` files import server-only modules; 0 hits for the secret value in `.next/static`; no `NEXT_PUBLIC_*SECRET` names                                          |
| Mobile responsiveness (375 px, 768 px)                                                               | ✅ 14/14 responsive tests — no horizontal overflow on `/`, `/services`, `/services/web-design-development`, `/contact`, `/book`, `/admin/login`; all visible controls ≥44×44 px; mobile menu opens and navigates to `/contact`                                                                                              |
| `git diff --check`                                                                                   | ✅ clean                                                                                                                                                                                                                                                                                                                    |

### §10 acceptance criteria audit

| Area                        | Result                    | Notes                                                                                                                                                                                                                                                          |
| --------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contact (5 criteria)        | ✅ 5/5 verified           | Independent page load, validation, saved inquiry, contact facts and email-failure resilience are covered by E2E + unit tests and production smoke. See audit rows C1–C5 in `docs/checkpoint.md`.                                                               |
| Booking (6 criteria)        | ✅ 6/6 verified           | Independent page load, service selection, date/time submission, persistence, anonymous access and confirmation are covered by E2E + unit tests and production smoke. See B1–B6.                                                                                |
| Administration (6 criteria) | ✅ 6/6 verified           | Auth, unauthorized access blocking, booking/inquiry viewing, approve/reschedule/reject, persistence, notes/confirmed details are covered by the signed-in admin E2E (run locally with inline credentials), route/action units and production smoke. See A1–A6. |
| Security (5 criteria)       | ✅ 5/5 verified           | Zod validation, RLS probes, server-side auth, secret isolation and private-record denial all have fresh evidence. See S1–S5.                                                                                                                                   |
| Notifications (3 criteria)  | ⚠️ 2/3 verified, 1 manual | Failure logging and save-first independence are fully verified. “Resend works when configured” has its request construction proven by unit test, but real delivery is unverified because no `RESEND_API_KEY` exists. See N1–N3.                                |
| Quality (8 criteria)        | ✅ 8/8 verified           | Full unit/E2E suites, build, lint, typecheck, format and route/navigation checks pass. See Q1–Q8.                                                                                                                                                              |

**Overall: 32 of 33 §10 criteria verified in this environment; 1 manual owner pass remains (live Resend delivery).** Full proof table with file/test references is in `docs/checkpoint.md`.

Known dev-only log noise observed while Playwright ran against `pnpm dev`: `Route "/admin": Next.js encountered the unstable value Date.now() while prerendering` and `ERR_STREAM_DESTROYED` messages on admin requests. The production build, production smoke, and all 52 E2E tests passed despite these dev-server logs; tracked as a residual hardening item, not a Phase 5 gate failure.

---

## 8. Manual Supabase / Resend setup still required

1. **Resend (required for live notifications):**
   - Create the Resend account and verify a sending domain/sender accepted by Resend. The code currently sets `from` to `siteConfig.fullName <techstrategysolution@gmail.com>` in `src/lib/email/resend.ts`; if Resend rejects that sender, update the sender configuration to a verified domain address (do not invent a business address without owner confirmation) and re-test.
   - Add `RESEND_API_KEY` to the local/production environment (never commit it).
   - Run one real contact submission, one booking request, and one admin status change; confirm inbox delivery and check that the log no longer says the key is missing.
2. **Supabase (already done for the current project; needed for a fresh environment):**
   - Link the project and apply all four migrations (`supabase db push --remote --yes`).
   - Create the admin user in Supabase Auth (email confirmed) and set `raw_app_meta_data.role = 'admin'` using the SQL in the migration comment. The current project already has this admin user and the four migrations are applied on the linked remote project.
   - Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` in the hosting environment.
3. **Local E2E (optional):** set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` locally (not in git) to run the signed-in admin spec; run `node --env-file=.env.local scripts/cleanup-e2e.mjs` after E2E runs.

---

## 9. Outstanding issues preventing production deployment

### Blocking / required before public launch

1. **Email delivery is not live-configured.** `RESEND_API_KEY` is absent, and a Resend-verified sender/domain matching `src/lib/email/resend.ts` has not been set up. Submissions still save and fail safely, but visitor/admin status emails are skipped and logged. This is the single unchecked §10 acceptance criterion (N1).
2. **Launch content and deployment work remain outside Phase 5.** Content/legal/case-study pages are still marked placeholders (pricing remains PROPOSED per `docs/checkpoint.md`), and final hosting/domain environment setup, GA4/Sentry, SEO/OG and deployment have not been performed. These are scheduled for the next phase(s) and prevent treating the site as launch-ready even though the Phase 5 technical gates pass.

### Known limitations / non-blocking for the Phase 5 gate

- **Static public catalogue:** public pages and form pickers still read `src/data/services.ts`; admin edits in `/admin/services` update the DB only. Owner-approved Phase 5 trade-off, recorded in `docs/decisions.md`; revisit in the content phase if public DB reads are wanted.
- **CSP:** the six existing security headers are verified in production smoke; Content-Security-Policy remains deferred until the final third-party origin list (GA4, Sentry, optional Resend links, etc.) is confirmed.
- **Signed-in admin E2E is opt-in:** `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` are not persisted in `.env.local` or CI; the flow was validated locally with inline credentials and skips by default. CI remains lint/format/typecheck/unit/build/audit (E2E in CI was an optional P5 item not enabled by default).
- **Dev-only Next warning on `/admin`:** `Date.now()` prerender warning and `ERR_STREAM_DESTROYED` log noise under `pnpm dev`; production build, smoke and all E2E pass. Investigate during hardening.
- **Admin panel visual review:** functional flow is covered by the signed-in E2E; owner visual/manual check of the new admin UI on desktop and phone remains recommended.

---

**Gate question:** Approve to continue to Phase 6?
