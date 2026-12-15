# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Operative plan: `docs/IMPLEMENTATION.md`. Reference plan: `docs/PLAN.md`.

**Current phase:** Phase 1 (repository audit) complete — deliverable `docs/audit.md`. Phase 2 (brand + shared configuration + design system/shell) plan presented, awaiting approval.
**Last updated:** 2026-12-15

## Adopted phase sequence (approved by owner)

1. **P1 — Repository audit** ✅ done (`docs/audit.md`).
2. **P2 — Brand and shared configuration** + design system and layout shell (old plan Phase 1 merged in): `src/` move, `src/config/site.ts`, `Logo` (owner-supplied SVG), favicon, tokens/fonts, nav/footer/mobile bar, component set, `/styleguide`.
3. **P3 — Contact and booking modules**: `/contact`, `/book`, `services` + `booking_requests` + `contact_inquiries` migrations with RLS, Zod server actions, optional Resend (save-first/send-second).
4. **P4 — Administration**: Supabase Auth, booking/inquiry management (approve/reschedule/reject, notes, confirmed date/time), server-side authorization.
5. **P5 — Testing and production readiness**: acceptance criteria from `docs/IMPLEMENTATION.md` §10.
6. Content pages, SEO, security audit, deploy (old plan) — scope to be confirmed at the P5 gate.

## Key decisions (details in `docs/decisions.md`)

- `docs/IMPLEMENTATION.md` supersedes the old plan on: Cal.com (dropped → native booking), `leads` tables (dropped → `booking_requests` + `contact_inquiries`), `/contact` (required, never redirected to `/book`), phase numbering.
- Brand: **Tech Strategy Solution (TSS)** — exactly as written in the owner's config and logo title.
- Contact facts (supplied, real): WhatsApp +254714965716, techstrategysolution@gmail.com, Kitengela, Kajiado, Kenya.
- `src/` layout move (Option A) adopted so `src/config/site.ts` matches the instructions; `@/*` imports preserved via tsconfig.

## What exists

- Next.js 16.5.1 App Router scaffold, TypeScript strict, Tailwind 4.3.5, pnpm 12.23.0, Node 22, all deps pinned exact.
- shadcn/ui initialized (base-nova, `Button`); security headers; `/api/health` + unit test; Playwright config (browsers not yet installed); CI green on GitHub (`origin` = techstrategysolution-prog/TSS-Website, public).
- Docs: `PLAN.md` (supersession banner), `IMPLEMENTATION.md`, `AGENTS.md`, `audit.md`, `decisions.md`, this file, `README.md`.
- **Owner-supplied, uncommitted:** `public/TSS-Tech-Strategy-Solution-Logo.svg`, `public/TSS-Favicon.svg`, `app/TSS-Favicon.svg` (inert copy), scaffold `favicon.ico` + `public/*.svg` deleted by owner. Adopt in P2 (see audit §2).

## Git

- `main` = `phase-0` history (Phase 0 approved and merged). Branch `phase-1` is checked out; commits: `phase-1: …`.
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (public, authenticated as `techstrategysolution-prog`). CI green on every push.

## Open items

1. **Supabase project EXISTS** — `aihrxvlhvopzbkjmrfkc` (owner-created 2026-12-15). Done: MCP config updated to this project (read-only), `@supabase/supabase-js@2.120.0` + `@supabase/ssr@0.12.7` installed, `.env.local` filled (gitignored, verified no secret in tracked files), `.env.example` updated to publishable/secret key names. **Pending:** MCP OAuth login (`opencode mcp auth supabase` — owner must complete in browser), and Phase 3 schema work (MCP is read-only; schema changes will use the dashboard/CLI or a write-enabled MCP session).
2. **Resend account** still not created (P3 optional — system must work unconfigured; required before launch).
3. Logo colour note: owner logo uses navy `#082B52` and teal `#00C6BE/#078B9B`; plan palette uses Ink `#0E1B2C` and Teal `#1F8A70` — decide in P2 whether to align UI tokens to the logo.
4. Prices remain PROPOSED (old plan §1.1); any pricing copy stays placeholder until confirmed.
5. Old-plan items not yet scheduled: services/case-studies content, SEO, GA4/Sentry, deploy — confirm scope at the P5 gate.

## Next steps (Phase 2, after approval)

1. Move `app/`, `components/`, `lib/` → `src/`; update tsconfig paths; full verify.
2. `src/config/site.ts` with the owner's exact config.
3. `Logo` component using the supplied SVG (swap-friendly), wire `app/icon.svg` favicon, real metadata title/description.
4. Design tokens (plan §3.6 palette + contrast rules), self-hosted Fraunces/Inter, layout shell (nav/footer/mobile CTA bar), component set, `/styleguide` (dev-only, noindex).
5. Verify: lint, format, typecheck, test, build, Playwright smoke at 375/1280 (install chromium), contrast table. Commit `phase-2: …`, gate review on owner's phone.
