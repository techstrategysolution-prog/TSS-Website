# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Operative plan: `docs/IMPLEMENTATION.md`. Reference plan: `docs/PLAN.md`.

**Current phase:** Phase 4 (administration) **approved by owner 2026-12-16** and merged to `main`. Next: Phase 5 (testing and production readiness) — plan awaiting owner approval.
**Last updated:** 2026-12-16

## Adopted phase sequence (approved by owner)

1. **P1 — Repository audit** ✅ done (`docs/audit.md`).
2. **P2 — Brand and shared configuration** + design system and layout shell ✅ **approved & merged to `main`** (2026-12-16): `src/` move, `src/config/site.ts`, `Logo` (owner SVG), `icon.svg` favicon, tokens/fonts, nav/footer/mobile bar, component set, 9 stub routes, `/styleguide`, home hero.
3. **P3 — Contact and booking modules**: `/contact`, `/book`, `services` + `booking_requests` + `contact_inquiries` migrations with RLS, Zod server actions, optional Resend (save-first/send-second).
4. **P4 — Administration**: Supabase Auth, booking/inquiry management (approve/reschedule/reject, notes, confirmed date/time), server-side authorization.
5. **P5 — Testing and production readiness**: acceptance criteria from `docs/IMPLEMENTATION.md` §10.
6. Content pages, SEO, security audit, deploy (old plan) — scope to be confirmed at the P5 gate.

## Key decisions (details in `docs/decisions.md`)

- `docs/IMPLEMENTATION.md` supersedes the old plan on: Cal.com (dropped → native booking), `leads` tables (dropped → `booking_requests` + `contact_inquiries`), `/contact` (required, never redirected to `/book`), phase numbering.
- Brand: **Tech Strategy Solution (TSS)** — exactly as written in the owner's config and logo title.
- Contact facts (supplied, real): WhatsApp +254714965716, techstrategysolution@gmail.com, Kitengela, Kajiado, Kenya.
- `src/` layout move (Option A); `@/*` → `./src/*` (vitest has its own alias in `vitest.config.ts`).
- **Ink token = owner's logo navy `#082B52`** (not plan `#0E1B2C`) — one brand source; all contrast pairs recomputed and pass (see `/styleguide` matrix).
- Real SVG logo in `Logo` component (not the temporary text mark); component contract stays swap-friendly.
- One favicon source: `src/app/icon.svg`; `public/TSS-Favicon.svg` deleted (duplicate, recoverable from git history `5137b9b`).
- Nav targets exist as `noindex` placeholder stubs (zero broken links); home = plan-sanctioned hero + marked placeholder band (nine-section home waits for the content phase).

## What exists

- Next.js 16.5.1 App Router, TypeScript strict, Tailwind 4.3.5, pnpm 12.23.0, Node 22, all deps pinned exact (now incl. `@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7`).
- Layout shell: sticky header (Logo, 5 nav links, Amber CTA), focus-trapped mobile menu (Escape/Tab-wrap verified), footer (contact facts from `siteConfig`), mobile bottom CTA bar (≥44px), skip link.
- Design system: palette tokens (Ink=logo navy), type scale (H1 34→56, H2 26→38, body 17→18/1.6), self-hosted Fraunces 600 + Inter 400/600 (`src/app/fonts/`, 66 KB), `on-dark` focus/muted flips, reduced-motion rules.
- Components: Container, Section (light/stone/dark), SectionHeading, Card, Badge (+Sample), Accordion (native details), FadeIn (motion, reduced-motion safe), Placeholder, Logo, MobileMenu, extended Button (`cta` size ≥44px).
- Routes: `/` (hero + **real services section: 3 pillars / 10 cards** + placeholder band), 8 stubs (how-we-work, packages, case-studies, privacy, terms, cookies — plus **real `/services` pillar page, 10 `/services/[slug]` detail pages, `/contact`, `/book`**), `/styleguide` (dev-only, 404s in production), `/api/health`.
- **Service catalogue (pre-Phase-4):** `src/data/services.ts` — single source of truth (3 pillars, 10 services, stable UUID ids, verbatim approved descriptions) feeding the homepage section, `/services`, all detail pages, and both form pickers. Seed migration `20261216150000_seed_services_catalogue.sql` applied: 10 official services published, 3 `[PLACEHOLDER]` rows deleted (anon REST probe confirmed 10 rows / 0 placeholders).
- **Phase 3 data layer:** Supabase migration `20261216120000_init_contact_booking.sql` applied to project `aihrxvlhvopzbkjmrfkc` — tables `services`, `booking_requests`, `contact_inquiries`; RLS enabled everywhere, anon can only SELECT published services (live probes verified, direct inserts → `42501`).
- **Phase 3 code:** `src/lib/supabase/{client,server}.ts` (server.ts behind `server-only`), `src/lib/validation/forms.ts` (Zod + honeypot + 2 s time-trap + `FormState` + **catalogue `serviceId`/`service` refines**), `src/lib/security/limits.ts` (salted IP hash, 5/hour cap, fails open), `src/lib/email/resend.ts` (raw fetch, never throws, no-ops without key), `src/lib/actions/{contact,booking}.ts` (honeypot → Zod → time-trap → rate-cap → save → email; **server-side catalogue validation + canonical name mapping**), `src/lib/dates.ts` (Nairobi time), forms (`ContactForm`, `BookingForm`, `FormField`, **`useServiceSlugParam`, `ServiceLink`**), `ServiceIcon`/`ServiceCard`, `scripts/cleanup-e2e.mjs`. (`src/lib/services.ts` deleted — pickers use the catalogue.)
- Tests: 3 unit files (39 tests: schemas, traps, dates, **catalogue integrity**) + 3 E2E files (30 tests: shell, forms, **services**).
- Docs: `PLAN.md` (supersession banner), `IMPLEMENTATION.md`, `AGENTS.md`, `audit.md`, `decisions.md`, this file, `README.md`.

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
- **Not verified:** signed-in admin UI flows (booking approve/reschedule/reject, inquiry status, service CRUD) and visitor status emails — no admin password available to the agent and `RESEND_API_KEY` is not set. Owner must run one manual pass.

## Git

- `main` holds all approved work: phase-0 → phase-1 → phase-2 → phase-3 → phase-4. Phase 2 merged as `c9af504`; Phase 3 merged as `e91529d`; Phase 4 gate approved by owner 2026-12-16, merged to `main`.
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (PUBLIC — never commit secrets). CI green on every push to `main` and `phase-*`.
- Supabase CLI 3.6.0 is linked (`supabase link --project-ref aihrxvlhvopzbkjmrfkc`, already authenticated); migrations apply with `supabase db push --remote --yes` (agent-mode consent flag).

## Open items

1. **Resend account** still not created — email path no-ops without `RESEND_API_KEY`; visitor status emails (approved/rescheduled/rejected) are wired to the same optional sender and will send once the key exists.
2. Prices remain PROPOSED (old plan §1.1); pricing copy stays placeholder until confirmed.
3. Old-plan items not yet scheduled: nine-section home content, services/case-studies copy, legal pages, SEO/OG images, GA4/Sentry, deploy — confirm scope at the P5 gate.
4. Playwright browsers are installed locally only; CI runs unit tests only (E2E in CI = optional P5 item, needs browser install step).
5. **Rate cap gotcha:** E2E writes count against the 5/hour per-IP cap — run `node --env-file=.env.local scripts/cleanup-e2e.mjs` after every suite run (cleanup also zeroes the cap).
6. ~~Service rows are `[PLACEHOLDER]`~~ ✅ replaced by the 10 official services via seed migration 2026-12-16.
7. **Public pages still read the static catalogue `src/data/services.ts`, not the `services` table** — Phase 4 admin service edits change the DB rows (and are reflected in booking/inquiry records) but do not change the public `/services` pages or form pickers yet. Decide at the P5 gate whether to switch public rendering to DB reads.
8. **Admin panel is new UI that the owner has not looked at** — check `/admin/login`, `/admin/bookings`, `/admin/inquiries`, `/admin/services` on desktop and phone after signing in.
9. **Status-change emails** include both plain text and minimal HTML; delivery not tested (no Resend key).

## Next steps (Phase 5)

1. Owner manual pass on the admin panel (still open): sign in at `/admin/login`, approve/reschedule/reject a test booking, change an inquiry status, edit a service row.
2. Phase 5 — Testing and production readiness: plan in `docs/phase5-plan.md`; acceptance criteria from `docs/IMPLEMENTATION.md` §10, including notification-failure handling and mobile checks.
3. Content phases (home nine sections, case studies, legal) still blocked on receiving the "TSS website plan" content — `/services` and its detail pages are now live content.
