# Repository and architecture audit — Phase 1

Date: 2026-12-15 · Branch: `phase-1` · Read-only inspection, no code changed.

## 1. What exists (completed features)

| Area                                                                                                        | State               | Evidence                                            |
| ----------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------- |
| Next.js 16.5.1 App Router, TypeScript strict, Tailwind 4.3.5, Turbopack                                     | ✅ complete         | `package.json`, `tsconfig.json` (`strict: true`)    |
| pnpm 12.23.0 + Node 22 pinned, all deps at exact versions                                                   | ✅ complete         | `pnpm-lock.yaml`, `.nvmrc`, `engines`               |
| CI (install → lint → format → typecheck → test → build → audit)                                             | ✅ green on GitHub  | runs 49542469937, 49542736618                       |
| Security headers (HSTS, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options, COOP)                | ✅ complete         | `next.config.ts`, verified by curl                  |
| `/api/health`                                                                                               | ✅ complete, tested | `app/api/health/route.ts` + unit test               |
| shadcn/ui (base-nova, `Button`)                                                                             | ✅ init only        | `components.json`, `components/ui/button.tsx`       |
| Docs discipline (`PLAN.md`, `IMPLEMENTATION.md`, `AGENTS.md`, `decisions.md`, `checkpoint.md`, `README.md`) | ✅ complete         | `docs/`                                             |
| Unit test (1) + Playwright config (no tests yet)                                                            | ⚠️ partial          | `tests/unit/health.test.ts`, `playwright.config.ts` |

## 2. User-supplied assets (uncommitted at audit time — adopt in Phase 2)

- `public/TSS-Tech-Strategy-Solution-Logo.svg` — full logo, 1200×360, teal/navy gradient mark + wordmark; `<title>` reads "TSS — Tech Strategy Solution".
- `public/TSS-Favicon.svg` — 512×512 favicon (navy `#082B52`, light hexagon mark).
- `app/TSS-Favicon.svg` — byte-identical copy of the favicon; **inert** (Next only auto-serves `app/icon.svg`, not arbitrary names).
- Deleted by the owner: scaffold `app/favicon.ico` and `public/*.svg` placeholders (unused, no loss).

## 3. Missing functionality (vs `docs/IMPLEMENTATION.md`)

Everything except the foundation:

- No `src/config/site.ts` / centralized business info (contact details currently nowhere).
- No `Logo` component, no favicon wired into metadata (page still says "Create Next App").
- No design system: palette/type tokens, self-hosted fonts, layout shell (nav/footer/mobile bar), no `/styleguide`.
- No `/contact`, no `/book`, no forms, no Zod server validation, no rate limiting.
- No Supabase integration of any kind: no packages, no client, no migrations, no schema, no auth, no admin dashboard, no RLS.
- No Resend, no GA4/Sentry (deferred to a later phase, not in the 5-phase scope yet).
- No E2E tests; coverage is one unit test.

## 4. Security gaps (current, expected at this stage)

| Gap                                                                          | Risk                                      | Planned in                                   |
| ---------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------- |
| No auth (no admin exists yet)                                                | none yet — nothing private exists         | Phase 4                                      |
| No DB ⇒ no RLS yet                                                           | n/a                                       | Phase 3 (schema + RLS)                       |
| No server-side rate limiting / honeypot on forms                             | spam once forms ship                      | Phase 3                                      |
| No CSP (deliberately deferred; needs nonce middleware + third-party origins) | XSS surface                               | Phase 3/5 once Resend/Supabase origins known |
| Public repo + `.env.example` only                                            | none — verified no real secrets committed | ongoing                                      |
| `pnpm audit --audit-level=high` in CI                                        | transitive vulns will fail CI loudly      | already active                               |

## 5. Database gaps

No Supabase project exists (owner action required before Phase 3). Required schema at Phase 3:
`services` (needed for `/book` selection), `booking_requests`, `contact_inquiries` — per
`docs/IMPLEMENTATION.md` §5, with RLS: anon INSERT-only through server operations, no anon SELECT,
admin SELECT/UPDATE. `leads`/`lead_events` from the old plan are **not** created (superseded).

## 6. Preservation checklist (what must not regress)

Health endpoint, security headers, CI pipeline, pinned toolchain, docs set, unit test — all covered
by the existing CI gate on every future push.

## 7. Blockers

1. **Supabase project** (Phase 3 hard blocker) — owner must create it and provide URL/anon key/service-role key.
2. **Resend account** (Phase 3 optional — system must work with it unconfigured; owner provides key before launch).
