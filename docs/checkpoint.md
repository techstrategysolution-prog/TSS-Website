# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Operative plan: `docs/IMPLEMENTATION.md`. Reference plan: `docs/PLAN.md`.

**Current phase:** Phase 2 ✅ **approved and merged to `main`** (2026-12-16). Phase 3 (contact + booking modules) plan presented, awaiting approval.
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
- Routes: `/` (hero + placeholder band), 9 stubs (services, how-we-work, packages, case-studies, privacy, terms, cookies — plus **real `/contact` and `/book` modules since Phase 3**), `/styleguide` (dev-only, 404s in production), `/api/health`.
- **Phase 3 data layer:** Supabase migration `20261216120000_init_contact_booking.sql` applied to project `aihrxvlhvopzbkjmrfkc` — tables `services` (3 `[PLACEHOLDER]` published rows), `booking_requests`, `contact_inquiries`; RLS enabled everywhere, anon can only SELECT published services (live probes verified, direct inserts → `42501`).
- **Phase 3 code:** `src/lib/supabase/{client,server}.ts` (server.ts behind `server-only`), `src/lib/validation/forms.ts` (Zod + honeypot + 2 s time-trap + `FormState`), `src/lib/security/limits.ts` (salted IP hash, 5/hour cap, fails open), `src/lib/email/resend.ts` (raw fetch, never throws, no-ops without key), `src/lib/actions/{contact,booking}.ts` (honeypot → Zod → time-trap → rate-cap → save → email), `src/lib/services.ts` (`"use cache"`, `cacheLife('hours')`, tag `services`), `src/lib/dates.ts` (Nairobi time), forms (`ContactForm`, `BookingForm`, `FormField`), `scripts/cleanup-e2e.mjs`.
- Tests: 2 unit files (23 tests: schemas, traps, fieldErrors, Nairobi dates) + 9 E2E (3 shell + 6 forms).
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

## Git

- `main` = phase-0 → phase-1 → phase-2 history (all gates approved; Phase 2 merged 2026-12-16 as `c9af504`). Branch `phase-3` holds the contact/booking work, awaiting its gate.
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (PUBLIC — never commit secrets). CI green on every push to `main` and `phase-*`.
- Supabase CLI 3.6.0 is linked (`supabase link --project-ref aihrxvlhvopzbkjmrfkc`, already authenticated); migrations apply with `supabase db push --remote --yes` (agent-mode consent flag).

## Open items

1. **Resend account** still not created — P3 email path is designed to no-op without `RESEND_API_KEY` (verified: submissions succeed anyway); required before launch, plus domain verification for the `from` address.
2. Prices remain PROPOSED (old plan §1.1); pricing copy stays placeholder until confirmed.
3. Old-plan items not yet scheduled: nine-section home content, services/case-studies copy, legal pages, SEO/OG images, GA4/Sentry, deploy — confirm scope at the P5 gate.
4. Playwright browsers are installed locally only; CI runs unit tests only (E2E in CI = optional P5 item, needs browser install step).
5. **Rate cap gotcha:** E2E writes count against the 5/hour per-IP cap — run `node --env-file=.env.local scripts/cleanup-e2e.mjs` after every suite run (cleanup also zeroes the cap).
6. Service rows are `[PLACEHOLDER]` — owner replaces them in the Supabase dashboard before launch (Phase 4 admin UI makes this easier).

## Next steps (Phase 4, pending gate approval)

1. ~~P3 build~~ ✅ done 2026-12-16, awaiting owner gate.
2. Phase 4 per IMPLEMENTATION.md: auth (admin login), admin dashboard to review/approve/reschedule/reject bookings and triage inquiries, status emails to visitors (Resend), service CRUD replacing the placeholder rows, `site_settings`.
3. Content phases (home nine sections, services, case studies, legal) still blocked on receiving the "TSS website plan" content.
