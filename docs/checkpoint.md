# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Operative plan: `docs/IMPLEMENTATION.md`. Reference plan: `docs/PLAN.md`.

**Current phase:** Phase 2 (brand + shared configuration + design system/shell) BUILT — awaiting owner gate review (`/styleguide` on phone) before merge to `main`.
**Last updated:** 2026-12-16

## Adopted phase sequence (approved by owner)

1. **P1 — Repository audit** ✅ done (`docs/audit.md`).
2. **P2 — Brand and shared configuration** + design system and layout shell ✅ built (branch `phase-2`, gate pending): `src/` move, `src/config/site.ts`, `Logo` (owner SVG), `icon.svg` favicon, tokens/fonts, nav/footer/mobile bar, component set, 9 stub routes, `/styleguide`, home hero.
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
- Routes: `/` (hero + placeholder band), 9 stubs (services, how-we-work, packages, case-studies, contact, book, privacy, terms, cookies — all `noindex`), `/styleguide` (dev-only, 404s in production), `/api/health`.
- Tests: 1 unit + 3 Playwright E2E (desktop shell 1280, nav destinations 200, mobile menu focus-trap/Escape/44px at 375). Chromium installed locally (not in CI).
- Docs: `PLAN.md` (supersession banner), `IMPLEMENTATION.md`, `AGENTS.md`, `audit.md`, `decisions.md`, this file, `README.md`.

## Verification (Phase 2, 2026-12-16)

- `lint` ✅ `format:check` ✅ `typecheck` ✅ `test` 1/1 ✅ `build` ✅ (15 routes, exit 0) `playwright test` 3/3 ✅.
- Production smoke: all stubs 200, `/styleguide` 404 in prod, `/icon.svg` 200, skip link/CTA/mobile bar present, stubs `noindex`.
- **Lighthouse mobile (prod build, real numbers): performance 90 · accessibility 100 · best-practices 100 · seo 100** — FCP 1.9 s, LCP 1.9 s, CLS 0, TBT 340 ms, 0 console errors. (An earlier run's SEO 63 was a stale-server artifact — re-verified clean.)

## Git

- `main` = phase-0 history (approved). Branch `phase-1` pushed (audit + Supabase wiring, CI green). Branch `phase-2` checked out, commits `phase-2: …`, push pending for the final Phase 2 commit.
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (PUBLIC — never commit secrets). CI green on every push to `main` and `phase-*`.

## Open items

1. **Supabase project EXISTS** — `aihrxvlhvopzbkjmrfkc`; MCP **authenticated and connected** (verified 2026-12-16: `get_project_url` → `https://aihrxvlhvopzbkjmrfkc.supabase.co`). `.env.local` filled (gitignored; no secret in tracked files). MCP session is **read-only** — P3 schema changes go through dashboard/SQL editor or a write-enabled MCP session.
2. **Resend account** still not created (P3 optional — system must work unconfigured; required before launch).
3. Prices remain PROPOSED (old plan §1.1); pricing copy stays placeholder until confirmed.
4. Old-plan items not yet scheduled: nine-section home content, services/case-studies copy, legal pages, SEO/OG images, GA4/Sentry, deploy — confirm scope at the P5 gate.
5. Playwright browsers are installed locally only; CI runs unit tests only (E2E in CI = optional P5 item, needs browser install step).

## Next steps (Phase 3, after gate approval)

1. Owner reviews `/styleguide` + home + mobile menu on phone (375 px), then approve → merge `phase-2` to `main`.
2. P3 plan (to be written and approved before any code): Zod schemas, `services`/`booking_requests`/`contact_inquiries` migrations + RLS, server actions (anon INSERT via server op, no anon SELECT), `/contact` + `/book` forms, optional Resend save-first/send-second, rate limiting/honeypot.
3. Decide how migrations land: Supabase CLI local dev vs dashboard SQL (MCP is read-only).
