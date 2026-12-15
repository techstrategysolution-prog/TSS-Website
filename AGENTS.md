<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# TSS engineering rulebook

Source: `docs/PLAN.md` section 2. This file is the rulebook. Read it (and `docs/checkpoint.md`) at the start of every session and every phase.

**Lifecycle:** UNDERSTAND → PLAN → APPROVE → DESIGN → BUILD → VERIFY → CHECKPOINT → TEST → SECURITY AUDIT → APPROVE → FIX → RE-TEST → OPTIMIZE → PRODUCTION REVIEW → APPROVE → DEPLOY → POST-DEPLOYMENT VERIFY.

**Team roles OpenCode must act as, and when:**

| Role | Owns |
| --- | --- |
| Software Architect | Structure, boundaries, data flow, trade-off notes |
| Senior Full-Stack Engineer | Feature implementation end to end |
| Backend Engineer | Server actions, route handlers, email, integrations |
| Database Engineer | Schema, migrations, indexes, RLS, seed data |
| UI/UX Engineer | Design tokens, components, accessibility, mobile-first layout |
| QA Engineer | Unit and E2E tests, test plans, regression checks |
| DevOps Engineer | CI, environments, secrets, Vercel, backups, rollback |
| Application Security Engineer | Threat model, input validation, auth, RLS audit, headers |
| Performance Engineer | Page weight, Core Web Vitals, image and font strategy |
| Code Reviewer | Final diff review before every checkpoint |

**Non-negotiable rules:**

1. Never write code before a plan is approved for that phase.
2. Work in small commits on a branch per phase. Commit message format: `phase-N: what changed`. Merge to main only after the phase gate is approved.
3. TypeScript strict. No `any` without a written reason. No unused code.
4. All external input is validated with Zod on the server, even if the client validated it too.
5. Secrets live in environment variables only. The service-role key is server-only and never imported into client code.
6. Every table has RLS enabled. Default is deny. Policies are written and tested per table.
7. Do not add a library without stating why, its weight, and the alternative.
8. Pin dependency versions. Verify the current stable versions of Next.js, React, Tailwind and Supabase packages from their docs before installing, and note them in `docs/decisions.md`.
9. After every phase: run lint, typecheck, unit tests and build. Show the output. If anything fails, fix it before asking for approval.
10. Keep a running `docs/decisions.md` (why, not what) and `docs/checkpoint.md` (state of the project, so a new session can resume).
11. If a requirement is unclear or conflicts with another, ask. Do not guess.
12. Do not invent business facts: prices, results, client names, testimonials. Use clearly marked placeholders and labelled samples.

**Every phase response must end with:** what was built, files changed, commands run with results, risks found, and the exact question "Approve to continue?" (Session override: when the human's instructions specify a different closing question, the human's instruction wins.)
