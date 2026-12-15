# TSS Website

Marketing site and admin dashboard for **Tech Strategy and Solutions (TSS)** — a Kenyan consultancy and digital agency. The one action of the site: **a visitor books a free discovery call.**

Built with Next.js (App Router), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui, Supabase, Vitest and Playwright.

## Prerequisites

- **Node 22** (`.nvmrc`; minimum 22.12 — required by Vitest 5)
- **pnpm 12** (`packageManager` field pins it; corepack: `corepack enable`)

## Getting started

```bash
pnpm install            # install dependencies
cp .env.example .env.local   # then fill in values (never commit .env.local)
pnpm dev                # http://localhost:3000
```

## Commands

| Command                             | What it does                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Dev server with hot reload                                                                  |
| `pnpm lint`                         | ESLint (flat config, next/core-web-vitals + TS)                                             |
| `pnpm format` / `pnpm format:check` | Prettier write / check                                                                      |
| `pnpm typecheck`                    | `tsc --noEmit` (TypeScript strict)                                                          |
| `pnpm test`                         | Vitest unit tests (once)                                                                    |
| `pnpm test:watch`                   | Vitest in watch mode                                                                        |
| `pnpm e2e`                          | Playwright end-to-end tests (browsers: `pnpm exec playwright install --with-deps chromium`) |
| `pnpm build`                        | Production build                                                                            |
| `pnpm start`                        | Serve the production build                                                                  |

## Project docs

| File                 | Purpose                                                                   |
| -------------------- | ------------------------------------------------------------------------- |
| `docs/PLAN.md`       | Full strategic plan, architecture and phase prompts — the source of truth |
| `AGENTS.md`          | Engineering rulebook (plan section 2) — read this first in any session    |
| `docs/decisions.md`  | Why decisions were made (versions, pins, trade-offs)                      |
| `docs/checkpoint.md` | Current project state so a new session can resume                         |

## Working agreement

The project runs in phases (0–11). Each phase ends at an **approval gate**: work stops, evidence is shown, and nothing continues until the human says "approved". Never write code before the phase plan is approved, never invent business facts (prices, results, testimonials), and keep secrets in environment variables only.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on pushes and PRs to `main` and `phase-*`:
install → lint → format check → typecheck → unit tests → build → dependency audit.
