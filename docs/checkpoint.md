# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Operative plan: `docs/IMPLEMENTATION.md`. Reference plan: `docs/PLAN.md`.

**Current phase:** Phase 5 (testing and production readiness) **approved by owner 2026-12-17** and merged to `main`. Next: Phase 6 — scope to be planned and approved before implementation. Phases 0–4 are approved and merged on `main`.
**Last updated:** 2026-12-17

## Adopted phase sequence (approved by owner)

1. **P1 — Repository audit** ✅ done (`docs/audit.md`).
2. **P2 — Brand and shared configuration** + design system and layout shell ✅ **approved & merged to `main`** (2026-12-16): `src/` move, `src/config/site.ts`, `Logo` (owner SVG), `icon.svg` favicon, tokens/fonts, nav/footer/mobile bar, component set, 9 stub routes, `/styleguide`, home hero.
3. **P3 — Contact and booking modules**: `/contact`, `/book`, `services` + `booking_requests` + `contact_inquiries` migrations with RLS, Zod server actions, optional Resend (save-first/send-second) ✅ approved & merged.
4. **P4 — Administration**: Supabase Auth, booking/inquiry management (approve/reschedule/reject, notes, confirmed date/time), service CRUD, server-side authorization ✅ approved 2026-12-16 and merged.
5. **P5 — Testing and production readiness**: acceptance criteria from `docs/IMPLEMENTATION.md` §10 ✅ approved 2026-12-17 and merged to `main` (deliverables in `docs/final-report.md`; audit 32/33 verified, live Resend delivery is the single manual item).
6. **P6 — Content pages, SEO, security hardening, deploy** (old plan) — scope to be planned and approved at the Phase 5 gate before implementation.

## Key decisions (details in `docs/decisions.md`)

- `docs/IMPLEMENTATION.md` supersedes the old plan on: Cal.com (dropped → native booking), `leads` tables (dropped → `booking_requests` + `contact_inquiries`), `/contact` (required, never redirected to `/book`), phase numbering.
- Brand: **Tech Strategy Solution (TSS)** — exactly as written in the owner's config and logo title.
- Contact facts (supplied, real): WhatsApp +254714965716, techstrategysolution@gmail.com, Kitengela, Kajiado, Kenya.
- `src/` layout move (Option A); `@/*` → `./src/*` (vitest has its own alias in `vitest.config.ts`).
- **Ink token = owner's logo navy `#082B52`** (not plan `#0E1B2C`) — one brand source; all contrast pairs recomputed and pass (see `/styleguide` matrix).
- Real SVG logo in `Logo` component (not the temporary text mark); component contract stays swap-friendly.
- One favicon source: `src/app/icon.svg`; `public/TSS-Favicon.svg` deleted (duplicate, recoverable from git history `5137b9b`).
- Nav targets exist as `noindex` placeholder stubs (zero broken links); home = plan-sanctioned hero + marked placeholder band (nine-section home waits for the content phase).
- **Phase 5 (owner-approved 2026-12-17):** public pages and form pickers stay on static `src/data/services.ts` catalogue; admin service edits remain DB-only for now (revisit in content phase). No new npm packages. Mobile tap targets fixed to ≥44 px. Playwright expect timeout 15 s + exact-response wait for signed-in admin E2E; signed-in spec opt-in via `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`.

## What exists

- Next.js 16.5.1 App Router, TypeScript strict, Tailwind 4.3.5, pnpm 12.23.0, Node 22, all deps pinned exact (incl. `@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7`). No new packages added in Phase 5.
- Layout shell: sticky header (Logo, 5 nav links, Amber CTA), focus-trapped mobile menu (Escape/Tab-wrap verified), footer (contact facts from `siteConfig`), mobile bottom CTA bar (≥44 px), skip link. Phase 5 raised Logo link to `min-h-11` and menu toggle to `size-11` (44×44 px).
- Design system: palette tokens (Ink=logo navy), type scale (H1 34→56, H2 26→38, body 17→18/1.6), self-hosted Fraunces 600 + Inter 400/600 (`src/app/fonts/`, 66 KB), `on-dark` focus/muted flips, reduced-motion rules.
- Components: Container, Section (light/stone/dark), SectionHeading, Card, Badge (+Sample), Accordion (native details), FadeIn (motion, reduced-motion safe), Placeholder, Logo, MobileMenu, extended Button (`cta` size ≥44 px), admin tables (`BookingTable`, `InquiryTable`, `ServiceTable`).
- Routes: `/` (hero + **real services section: 3 pillars / 10 cards** + placeholder band), 8 stubs (how-we-work, packages, case-studies, privacy, terms, cookies — plus **real `/services` pillar page, 10 `/services/[slug]` detail pages, `/contact`, `/book`**), `/styleguide` (dev-only, 404s in production), `/api/health`.
- **Service catalogue (pre-Phase-4):** `src/data/services.ts` — single source of truth (3 pillars, 10 services, stable UUID ids, verbatim approved descriptions) feeding the homepage section, `/services`, all detail pages, and both form pickers. Seed migration `20261216150000_seed_services_catalogue.sql` applied: 10 official services published, 3 `[PLACEHOLDER]` rows deleted (anon REST probe confirmed 10 rows / 0 placeholders).
- **Phase 3 data layer:** Supabase migration `20261216120000_init_contact_booking.sql` applied to project `aihrxvlhvopzbkjmrfkc` — tables `services`, `booking_requests`, `contact_inquiries`; RLS enabled everywhere, anon can only SELECT published services (live probes verified, direct inserts → `42501`).
- **Phase 3 code:** `src/lib/supabase/{client,server}.ts` (server.ts behind `server-only`), `src/lib/validation/forms.ts` (Zod + honeypot + 2 s time-trap + `FormState` + **catalogue `serviceId`/`service` refines**), `src/lib/security/limits.ts` (salted IP hash, 5/hour cap, fails open), `src/lib/email/resend.ts` (raw fetch, never throws, no-ops without key), `src/lib/actions/{contact,booking}.ts` (honeypot → Zod → time-trap → rate-cap → save → email; **server-side catalogue validation + canonical name mapping**), `src/lib/dates.ts` (Nairobi time), forms (`ContactForm`, `BookingForm`, `FormField`, **`useServiceSlugParam`, `ServiceLink`**), `ServiceIcon`/`ServiceCard`, `scripts/cleanup-e2e.mjs`. (`src/lib/services.ts` deleted — pickers use the catalogue.)
- **Phase 4 admin code:** `/admin/login` + `/admin/(dashboard)/{bookings,inquiries,services}` pages, `/api/auth/login`, `/api/admin/{bookings,inquiries,services}` + `[id]` route handlers, server actions in `src/lib/actions/admin-*.ts`, Zod schemas in `src/lib/validation/admin.ts`, admin auth/middleware in `src/lib/auth/*` and `src/middleware.ts`. All four migrations applied remotely (`supabase migration list --remote` matches local/remote).
- **Phase 5 tests:** 8 unit files / **108 tests** (`health`, `catalogue`, `forms`, `admin`, `admin-actions`, `admin-routes`, `email`, `form-actions`); 6 E2E files / **52 tests** (`shell`, `forms`, `services`, `admin`, `responsive`, `admin-authenticated`). `responsive.spec.ts` covers six pages at 375/768 px; `admin-authenticated.spec.ts` is opt-in and validated locally.
- **Docs:** `PLAN.md`, `IMPLEMENTATION.md`, `AGENTS.md`, `audit.md`, `decisions.md`, `checkpoint.md`, `phase4-plan.md`, `phase5-plan.md` (approved/implemented), `final-report.md` (Phase 5 §11 deliverables), `README.md`.

## Verification (Phase 2, 2026-12-16)

- `lint` ✅ `format:check` ✅ `typecheck` ✅ `test` 1/1 ✅ `build` ✅ (15 routes, exit 0) `playwright test` 3/3 ✅.
- Production smoke: all stubs 200, `/styleguide` 404 in prod, `/icon.svg` 200, skip link/CTA/mobile bar present, stubs `noindex`.
- **Lighthouse mobile (prod build, real numbers): performance 90 · accessibility 100 · best-practices 100 · seo 100** — FCP 1.9 s, LCP 1.9 s, CLS 0, TBT 340 ms, 0 console errors. (An earlier run's SEO 63 was a stale-server artifact — re-verified clean.)

## Verification (Phase 3, 2026-12-16)

- `lint` ✅ `format:check` ✅ `typecheck` ✅ `test` 23/23 ✅ `build` ✅ (15 routes, exit 0; `/contact` + `/book` prerender static with 1 h cache) `playwright test` 9/9 ✅.
- **RLS probes (anon publishable key):** `services` SELECT → 200 + 3 published rows; `booking_requests` SELECT → `[]`; direct INSERT into `contact_inquiries` and `booking_requests` → `42501` RLS violation (401). ✅
- **E2E persistence proof:** 5 booking + 4 contact `[E2E TEST]` rows observed in the live project (statuses `pending`/`new`), then `scripts/cleanup-e2e.mjs` deleted all 9 → count 0. ✅
- Production smoke: `/`, `/contact`, `/book`, `/icon.svg`, `/api/health` → 200; `/styleguide` → 404; `/book` HTML contains the 3 placeholder services (baked at build).
- **Lighthouse mobile (prod):** `/book` perf **94** · a11y 100 · BP 100 · SEO 100 (FCP/LCP 2.0 s, CLS 0, TBT 210 ms); `/contact` perf **93** (re-run of an 87 — variance, see decisions) · a11y 100 · BP 100 · SEO 100; 0 console errors on both.

## Verification (service catalogue, 2026-12-16)

- `lint` ✅ `format:check` ✅ `typecheck` ✅ `test` 39/39 ✅ `build` ✅ (24 routes: `/services` + all 10 detail slugs prerendered `○`, unknown slug = PPR `◐`) `playwright test` **30/30 ✅** (E2E rows deleted after every run).
- **DB seed verified via anon REST:** 10 rows, 0 placeholders, all published.
- **Prod smoke:** `/`, `/services`, 3 sampled detail routes, `/book`, `/contact` → 200; `/services/marketing-strategies` title = `Marketing Strategies | TSS`; unknown slug → not-found content with `noindex` (documented Cache Components streaming behavior, see decisions).
- **Lighthouse mobile (prod):** `/services` perf **93** · a11y 100 · BP 100 · SEO 100 (LCP 2.5 s, CLS 0); detail page **96** on re-run (an 82 was single-run variance, TBT 580→180 ms); home perf **98** · a11y 100; 0 console errors on all.

## Verification (Phase 4, 2026-12-16)

- `format:check` ✅ `lint` ✅ `typecheck` ✅ `test` **53/53 ✅** (new `tests/unit/admin.test.ts`: 14 tests for admin Zod schemas, date formatting, status email templates + HTML escaping) `build` ✅ (all `/admin/*` and `/api/admin/*` routes `ƒ` dynamic; `/admin/login` static) `playwright admin.spec.ts` **7/7 ✅**.
- **Migrations applied to remote:** `20261216160000_admin_and_settings.sql` (already applied by the earlier session) + new `20261216160100_admin_rls_is_admin.sql` (replaces broken `auth.users` policies with `public.is_admin()` SECURITY DEFINER helper).
- **RLS probes (anon publishable key):** `booking_requests`, `contact_inquiries`, `site_settings` SELECT → `[]`; `site_settings` INSERT → 400 (no policy). `services` SELECT → 10 rows.
- **Prod smoke:** `/` 200, `/admin/login` 200, `/admin/bookings` → 307 to `/admin/login?redirect=…`, `/api/admin/bookings` & `/api/admin/services` → 401, bad login body → 400, wrong credentials → 401.
- Admin auth user exists in Supabase Auth: `techstrategysolution@gmail.com`, `app_metadata.role = admin`.
- **Not verified at Phase 4 gate (now covered in Phase 5):** signed-in admin UI flows and visitor status emails. Signed-in admin flows passed Phase 5 E2E; email delivery still lacks Resend key (manual).

## Verification (Phase 5, 2026-12-17)

- **Gates:** `pnpm format:check` ✅ · `pnpm lint` ✅ (0 errors/warnings) · `pnpm typecheck` ✅ · `pnpm test` **108/108 ✅** (8 files, 1.65 s) · `pnpm build` ✅ (35/35 static pages; admin/API dynamic `ƒ`; `/admin/login` static `○`) · `pnpm audit --audit-level=high` ✅ no known vulnerabilities · `git diff --check` ✅.
- **Playwright:** `E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… pnpm exec playwright test --reporter=list` → **52/52 passed (1.5 min)** across 6 files: `shell` 3, `forms` 6, `services` 21, `admin` 7, `responsive` 14, `admin-authenticated` 1 (signed-in admin flow passed in 1.3 min). Without `E2E_ADMIN_*`, the signed-in spec skips cleanly. Inline credentials only; never written to `.env.local` or git.
- **Cleanup proof:** `node --env-file=.env.local scripts/cleanup-e2e.mjs` after the run deleted 1 booking + 1 inquiry E2E row and 0 services; DB counts after: `booking_requests` 0, `contact_inquiries` 0, `services` 10; 0 `[E2E TEST]` leftovers.
- **Production smoke (`PORT=3100 pnpm start`):** **38/38 checks passed** — all public routes 200; `/styleguide` 404; unknown service slug returns not-found with `noindex`; `/admin/*` → 307 to login; all `/api/admin/*` → 401; malformed login 400, wrong credentials 401; all six security headers present; contact email/WhatsApp/Kitengela/Kajiado present.
- **Security headers observed in production:** `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`, `X-Frame-Options: SAMEORIGIN`, `Cross-Origin-Opener-Policy: same-origin`. CSP remains deferred.
- **RLS live probes:** **16/16 passed** — `services` SELECT 200/10 published rows; `booking_requests`, `contact_inquiries`, `site_settings` SELECT `[]`; anon POST to all four rejected (401/`42501`); anon PATCH/DELETE affect 0 rows for every table.
- **Secret scan:** `SUPABASE_SECRET_KEY` referenced only in `src/lib/security/limits.ts` (salt fallback), `src/lib/supabase/server.ts`, `tests/e2e/admin-authenticated.spec.ts`, `scripts/cleanup-e2e.mjs`; 0 `"use client"` files import server-only modules; 0 hits for the secret value in `.next/static`; no `NEXT_PUBLIC_*SECRET` names.
- **Responsive:** 14/14 tests at 375/768 px; no horizontal overflow on `/`, `/services`, `/services/web-design-development`, `/contact`, `/book`, `/admin/login`; visible controls ≥44×44 px; mobile menu opens, links ≥44×44 px, navigates to `/contact`.
- **Not verified (manual owner item):** live Resend delivery (`RESEND_API_KEY` absent). Request construction is unit-tested; no real email sent.
- **Known dev-only log noise:** Next dev logged `Route "/admin": encountered unstable value Date.now() while prerendering` and `ERR_STREAM_DESTROYED` during admin requests; production build, prod smoke and all 52 E2E tests pass. Track for hardening.

### §10 acceptance-criteria audit

Legend: ✅ verified with fresh evidence; ⚠️ manual owner pass still required.

| ID  | Criterion (`docs/IMPLEMENTATION.md` §10)                      | Result    | Evidence                                                                                                                                                                                             |
| --- | ------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | `/contact` loads independently.                               | ✅        | `tests/e2e/forms.spec.ts` contact page load/URL heading; prod smoke `GET /contact` 200.                                                                                                              |
| C2  | Contact form validates correctly.                             | ✅        | `forms.spec.ts` empty-submit server errors; `tests/unit/forms.test.ts` contact schema; `tests/unit/form-actions.test.ts` invalid input no DB write.                                                  |
| C3  | Inquiries are saved in Supabase.                              | ✅        | `forms.spec.ts` submits valid inquiry + confirmation; cleanup deleted 1 live `[E2E TEST]` inquiry row; `form-actions.test.ts` save-first tests.                                                      |
| C4  | WhatsApp, email and location display correctly.               | ✅        | `forms.spec.ts` email/WhatsApp links; prod smoke `/contact` HTML contains `techstrategysolution@gmail.com`, `wa.me/254714965716`, Kitengela, Kajiado.                                                |
| C5  | Email notification failures do not lose inquiries.            | ✅        | `form-actions.test.ts` saves and succeeds when email fails; `tests/unit/email.test.ts` never throws; `admin-actions.test.ts` save-first email failure.                                               |
| B1  | `/book` loads independently.                                  | ✅        | `forms.spec.ts` booking page load with published services + future-date constraint; prod smoke `GET /book` 200.                                                                                      |
| B2  | Visitors can select a service.                                | ✅        | `tests/e2e/services.spec.ts` booking picker offers all ten services; `?service=` preselects; `forms.spec.ts` no-service validation.                                                                  |
| B3  | Visitors can submit preferred dates and times.                | ✅        | `forms.spec.ts` filled booking submission; `forms.test.ts` booking date/time schema; `form-actions.test.ts` booking action.                                                                          |
| B4  | Booking requests persist in Supabase.                         | ✅        | `forms.spec.ts` valid booking submission; cleanup deleted 1 live `[E2E TEST]` booking row; `form-actions.test.ts` save tests.                                                                        |
| B5  | Visitors do not need administrator accounts.                  | ✅        | `forms.spec.ts` anonymous booking submission/confirmation; booking route/action requires no auth.                                                                                                    |
| B6  | Booking confirmation appears after successful submission.     | ✅        | `forms.spec.ts` asserts `form-success` confirmation after booking submit.                                                                                                                            |
| A1  | Admin authentication works.                                   | ✅        | `tests/e2e/admin-authenticated.spec.ts` signs in; `admin-routes.test.ts` login 400/401/403/200; prod smoke bad login 400, wrong credentials 401; `/admin` 307.                                       |
| A2  | Unauthorized visitors cannot access booking records.          | ✅        | `tests/e2e/admin.spec.ts` `/admin*` redirect + admin API 401; prod smoke all admin APIs 401; RLS probe anon `booking_requests` SELECT `[]`.                                                          |
| A3  | Admins can view booking requests.                             | ✅        | `admin-authenticated.spec.ts` searches/lists seeded booking; `admin-actions.test.ts` lists bookings; `admin-routes.test.ts` GET bookings.                                                            |
| A4  | Admins can approve, reschedule and reject requests.           | ✅        | `admin-authenticated.spec.ts` approve → reschedule → reject flow; `admin-actions.test.ts` approve/reschedule/reject payload tests.                                                                   |
| A5  | Booking status changes persist correctly.                     | ✅        | `admin-authenticated.spec.ts` asserts live DB `status` after each change; `admin-actions.test.ts` payload assertions; `admin-routes.test.ts` PATCH 200.                                              |
| A6  | Admin notes and confirmed appointment details are saved.      | ✅        | `admin-authenticated.spec.ts` asserts `admin_notes`, `confirmed_date`, `confirmed_time`, `reviewed_at` from DB; unit action payload tests.                                                           |
| S1  | Zod validation is applied.                                    | ✅        | `forms.test.ts` + `admin.test.ts` schema suites; `admin-routes.test.ts` 400 validation before actions; `form-actions.test.ts` invalid input no DB.                                                   |
| S2  | RLS policies are tested.                                      | ✅        | Live anon probe 16/16; all four migrations applied remotely; RLS enabled on `services`, `booking_requests`, `contact_inquiries`, `site_settings`.                                                    |
| S3  | Server-side authorization is enforced.                        | ✅        | `admin-routes.test.ts` auth matrix rejects anon 401/non-admin 403 before body parse; `admin-actions.test.ts` guard before DB; middleware + layout; prod smoke 401/307.                               |
| S4  | Service-role keys remain private.                             | ✅        | `SUPABASE_SECRET_KEY` only in server modules/test harness/cleanup; `server-only` guard on `src/lib/supabase/server.ts`; 0 client imports; 0 secret hits in `.next/static`; no `NEXT_PUBLIC_*SECRET`. |
| S5  | Public users cannot read private records.                     | ✅        | Live anon RLS probes: bookings/inquiries/settings SELECT `[]`, all writes rejected/0 rows; anon admin APIs 401; middleware admin redirects 307.                                                      |
| N1  | Resend works when configured.                                 | ⚠️ Manual | `email.test.ts` proves POST with key/sender/text/optional HTML; no `RESEND_API_KEY` exists here, so live delivery is unverified — owner must set key/verified sender and send one real test.         |
| N2  | Email delivery failures are logged.                           | ✅        | `email.test.ts` missing key logs info, non-200 logs status/body, network error logs and returns false; no throw.                                                                                     |
| N3  | Database submissions succeed independently of email delivery. | ✅        | `form-actions.test.ts` contact + booking save-first email-failure tests; `admin-actions.test.ts` status update succeeds when email fails.                                                            |
| Q1  | Existing functionality remains intact.                        | ✅        | Full gates: 108/108 unit, 52/52 Playwright, build exit 0, prod smoke 38/38, `pnpm audit` clean.                                                                                                      |
| Q2  | No broken routes or navigation.                               | ✅        | `shell.spec.ts` nav destinations 200; `services.spec.ts` all ten detail slugs + unknown slug; prod smoke public routes 200, admin redirects 307, `/api/health` 200.                                  |
| Q3  | No TypeScript errors.                                         | ✅        | `pnpm typecheck` (`next typegen && tsc --noEmit`) exit 0.                                                                                                                                            |
| Q4  | Linting passes.                                               | ✅        | `pnpm lint` exit 0, 0 errors/warnings.                                                                                                                                                               |
| Q5  | Formatting checks pass.                                       | ✅        | `pnpm format:check` exit 0.                                                                                                                                                                          |
| Q6  | Production build succeeds.                                    | ✅        | `pnpm build` exit 0; 35/35 static pages generated; admin/API routes dynamic `ƒ`; `/admin/login` static.                                                                                              |
| Q7  | Existing tests pass.                                          | ✅        | 108/108 unit tests across 8 files (includes pre-Phase-5 suites) + 52/52 E2E across 6 files.                                                                                                          |
| Q8  | New booking and inquiry tests pass.                           | ✅        | New Phase 5 suites pass: `admin-actions` 17, `admin-routes` 19, `email` 5, `form-actions` 14, `responsive` 14, `admin-authenticated` 1; full booking/inquiry E2E forms + admin pass.                 |

**Audit result: 32/33 criteria verified; 1 manual owner pass (N1 live Resend delivery).**

## Git

- `main` holds all approved work: phase-0 → phase-1 → phase-2 → phase-3 → phase-4 → phase-5. Phase 2 merged as `c9af504`; Phase 3 merged as `e91529d`; Phase 4 merged at `de7d6fb`; Phase 5 gate approved by owner 2026-12-17 ("approve"), merged to `main`.
- Phase 5 commits use `phase-5: ...`; branch `phase-5` is merged and its remote CI run `50000090422` passed lint/format/typecheck/unit/build/audit.
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (PUBLIC — never commit secrets). CI green on every push to `main` and `phase-*`.
- Supabase CLI 3.6.0 is linked (`supabase link --project-ref aihrxvlhvopzbkjmrfkc`, already authenticated); migrations apply with `supabase db push --remote --yes` (agent-mode consent flag). `supabase migration list --remote` confirmed all four migrations match locally and remotely.

## Open items

1. **Resend account/key still absent** — `RESEND_API_KEY` is not set; visitor/admin emails are skipped and logged. Must create Resend account, verify a sender/domain accepted by Resend (and update `src/lib/email/resend.ts` if the Gmail `from` address is rejected), set the key, and send one real contact/booking/status email test. This is the only manual §10 criterion (N1).
2. Prices remain PROPOSED (old plan §1.1); pricing copy stays placeholder until confirmed.
3. Old-plan items not yet scheduled: nine-section home content, services/case-studies copy, legal pages, SEO/OG images, GA4/Sentry, deploy — confirm scope after the P5 gate.
4. Playwright browsers are installed locally only; CI runs lint/format/typecheck/unit/build/audit (E2E in CI was an optional P5 item; default left unit-only).
5. **Rate cap gotcha:** E2E writes count against the 5/hour per-IP cap — run `node --env-file=.env.local scripts/cleanup-e2e.mjs` after every suite run (cleanup deletes test rows and clears the cap). Current DB is clean (0 bookings, 0 inquiries, 10 services).
6. ~~Service rows are `[PLACEHOLDER]`~~ ✅ replaced by the 10 official services via seed migration 2026-12-16.
7. **Public pages still read the static catalogue `src/data/services.ts`, not the `services` table** — Phase 5 owner decision (2026-12-17): keep static catalogue in P5; admin edits persist in the DB (and are reflected in booking/inquiry records) but do not change public `/services` pages or form pickers yet. Trade-off recorded in `docs/decisions.md`; revisit in a later content phase if public DB reads are wanted.
8. **Admin panel visual/manual review** — functional workflows passed signed-in E2E; owner visual check of `/admin/login`, `/admin/bookings`, `/admin/inquiries`, `/admin/services` on desktop and phone remains recommended.
9. **Status-change emails** include plain text + minimal escaped HTML; delivery not tested (no Resend key). Request construction unit-tested.
10. **Known Next dev-only log noise on `/admin`:** `unstable value Date.now()` prerender warning and `ERR_STREAM_DESTROYED` under `pnpm dev`; production build/smoke and all E2E pass. Track for hardening.
11. **No CSP yet:** the six existing security headers are verified in production; CSP awaits final third-party origin list.

## Next steps (Phase 6)

1. ~~Owner approves Phase 5 gate; merge `phase-5` to `main`.~~ ✅ 2026-12-17.
2. Owner manual passes before launch: Resend setup + real delivery test; visual check of admin panel on desktop/phone.
3. Confirm Phase 6 scope: deferred content pages (nine-section home, case-studies, legal pages, pricing confirmation), SEO/OG/analytics, hardening (CSP, admin dev warning) and deployment. Owner approval of the Phase 6 plan is required before any implementation.
