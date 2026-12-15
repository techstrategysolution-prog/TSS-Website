# Checkpoint

State of the project so a new session can resume. Rulebook: `AGENTS.md`. Plan: `docs/PLAN.md`.

**Current phase:** Phase 0 (foundation) — commit `phase-0: foundation` on branch `phase-0`, awaiting gate approval.
**Last updated:** 2026-12-15

## What exists

- Next.js 16.5.1 App Router scaffold (TypeScript strict, Tailwind 4.3.5, ESLint 10, Turbopack), created with `create-next-app` and moved into this folder (the folder name has spaces, which `create-next-app` rejects, so it was scaffolded in a temp dir).
- pnpm 12.23.0 lockfile; all dependency versions pinned exact (rulebook rule 8, versions in `docs/decisions.md`).
- shadcn/ui initialized (`components.json`, base-nova preset, `components/ui/button.tsx`, `lib/utils.ts`).
- Libraries: lucide-react, motion, react-hook-form, zod, @hookform/resolvers; dev: vitest + coverage, @playwright/test, prettier + tailwind plugin.
- Docs: `docs/PLAN.md` (copy of the plan), `AGENTS.md` (rulebook), `docs/decisions.md`, this file, `README.md`.
- `.env.example` (names only), `.github/workflows/ci.yml`, security headers in `next.config.ts`, `app/api/health/route.ts`, `vitest.config.ts` + one unit test, `playwright.config.ts`.

## Verification status

- Local: lint, format check, typecheck, unit tests and build all pass from a clean state (`rm -rf .next` then the full CI sequence).
- **GitHub CI: GREEN** — run [49542469937](https://github.com/techstrategysolution-prog/TSS-Website/actions/runs/49542469937) on branch `phase-0`: install → lint → format check → typecheck → unit tests → build → dependency audit, all ✓ (25s).
- `/api/health` verified against the production build: 200 `{"status":"ok"}` with all security headers; `/` returns 200.

## Git

- Repo initialised with `git init -b main`; the Phase 0 work sits on branch `phase-0`, commit `phase-0: foundation`.
- `main` has no commits yet — it is created by merging `phase-0` after the Phase 0 gate is approved (rulebook rule 2).
- Remote `origin` → `https://github.com/techstrategysolution-prog/TSS-Website.git` (public, authenticated as `techstrategysolution-prog`).

## Open questions for the human (blockers noted)

1. **[blocks Phase 3]** The source "TSS website plan" copy (nine home sections, three pillars, ten services, section 14) is not in the repo. Where is it?
2. ~~**[blocks Phase 0 gate evidence]** No GitHub remote~~ — **resolved**: remote `origin` = `https://github.com/techstrategysolution-prog/TSS-Website.git` (public), authenticated as `techstrategysolution-prog`, CI green.
3. Prices are PROPOSED — seeds in Phase 2 must stay marked TODO until confirmed.
4. VAT: included or excluded? (Must be identical everywhere.)
5. About-page people and real photos — not decided.
6. WhatsApp number, Cal.com account/booking URL, Resend/Sentry/GA4/Clarity accounts — none exist yet (block Phases 4 and 6).
7. Two sample case studies — content not supplied (placeholders used until then).
8. `/contact` route conflict: Phase 1 nav lists "Contact" but plan section 3.2 has no `/contact` route.
9. Admin MFA (plan 3.7) — undecided, affects Phase 5.

## Next steps (Phase 1: design system and layout shell)

1. Read `AGENTS.md` + `docs/PLAN.md` section 3.6.
2. PLAN: design tokens, components, accessibility rules → wait for approval.
3. BUILD: Tailwind theme (Ink/Paper/Stone/Slate/Amber/Teal), self-hosted Fraunces + Inter via `next/font/local` (replacing the scaffold's Geist Google fonts in `app/layout.tsx`), layout shell, reusable components, `/styleguide` route.
4. Install Playwright browsers (`pnpm exec playwright install --with-deps chromium`) — not yet done.
