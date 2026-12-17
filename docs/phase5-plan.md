# Phase 5 Plan — Testing and Production Readiness

**Status:** APPROVED 2026-12-17 — implemented and verified; awaiting owner gate approval to merge
**Branch:** `phase-5` (from `main` at `de7d6fb`, which includes approved Phase 4)
**Prerequisites:** Phase 4 gate approved 2026-12-16

---

## Scope (from IMPLEMENTATION.md §9, §10)

1. **Acceptance-criteria audit (§10)**
   - Walk every checkbox in §10 (Contact, Booking, Administration, Security, Notifications, Quality).
   - For each box: run a command or a test that proves it, or mark it "manual owner pass".
   - Write the result table into `docs/checkpoint.md` and the final deliverables list (§11) into `docs/final-report.md`.

2. **Admin workflow tests without a real password**
   - Unit tests for the admin actions (`admin-bookings.ts`, `admin-inquiries.ts`, `admin-services.ts`): mock `requireAdmin` and the Supabase admin client; cover
     - unauthorized → `AuthError` (401/403) and no DB write;
     - invalid input → Zod error, no DB write;
     - approve / reschedule / reject → correct row update (`status`, `confirmed_date`, `confirmed_time`, `admin_notes`, `reviewed_at`, `reviewed_by`);
     - inquiry status change;
     - service update; delete with bookings → unpublish instead of delete.
   - Route-handler unit tests for `/api/admin/*`: 401 before body parse, 400 on bad body, 200 on valid.
   - E2E signed-in admin flow (Playwright): runs **only when** `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set in `.env.local` (owner provides; nothing in git). Test skipped otherwise and reported as an open item.
     - Sign in → see bookings → approve → reschedule → reject a seeded `[E2E TEST]` booking → change inquiry status → edit a service → sign out.
     - Clean up test rows with `scripts/cleanup-e2e.mjs` (extend script if needed).

3. **Notification failure handling (reliability requirement §7)**
   - Unit test `sendEmail` with no key, with non-200 response, with thrown network error: returns `false`, logs via `console.error`, never throws.
   - Verify save-first order in `contact.ts`, `booking.ts`, and admin status actions by test: when email fails, the DB write still happened and the action returns success.
   - Optional: correct the admin-email wording that still says "(Phase 4)".

4. **Security checks (§10)**
   - Re-run anon RLS probes on `booking_requests`, `contact_inquiries`, `site_settings`, `services` (SELECT/INSERT/UPDATE/DELETE).
   - Grep check: service-role key never imported in client code (`"use client"` files).
   - Confirm unauthorized access: `/admin/*` redirect, `/api/admin/*` 401 (existing E2E).
   - Check security headers that already exist (from Next config) and record them; add only if missing and cheap (no new library).

5. **Mobile responsiveness checks**
   - Playwright viewport sweep on `/`, `/services`, `/services/[slug]`, `/contact`, `/book`, `/admin/login` at 375 px and 768 px: no horizontal overflow, controls ≥ 44 px, nav usable.
   - Record results; fix any overflow or tap-target issue found.

6. **Decision item — public pages vs DB service catalogue (open item 7)**
   - Current: public `/services`, detail pages, and form pickers read `src/data/services.ts`; admin edits change DB rows only.
   - Default proposal for this phase: **keep static catalogue in P5**, record the trade-off in `docs/decisions.md`; switch public reads to DB in a later content phase if the owner wants admin edits to appear on the public site.
   - Owner decision (2026-12-17): **keep static catalogue in Phase 5**; trade-off recorded in `docs/decisions.md`.
   - Owner may choose the other option; it would add ~0.5 day and DB-read caching work.

7. **Quality gates**
   - `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, full `playwright test`.
   - Production smoke on port 3100: all public routes 200, admin redirects, admin APIs 401.
   - Optional P5 item: add Playwright browser install + E2E job to CI (needs owner OK because it lengthens CI; default is to leave CI on unit tests).
   - Update `docs/decisions.md`, `docs/checkpoint.md`, `docs/final-report.md` (§11 deliverables).

---

## Out of scope (unchanged)

- Content pages (nine-section home, case studies, legal), SEO/OG images, GA4/Sentry, deploy — confirmed at a later gate.
- New npm packages: none planned (mocks use existing vitest).
- Resend account creation and key: owner setup; without a key the sender logs and no-ops (tested).

---

## New / changed files (planned)

- `tests/unit/admin-actions.test.ts` (guards, status updates, service CRUD logic)
- `tests/unit/email.test.ts` (failure handling, save-first behavior)
- `tests/e2e/admin-authenticated.spec.ts` (skipped without `E2E_ADMIN_*` env)
- `tests/e2e/responsive.spec.ts` (viewport overflow/tap targets)
- possibly `scripts/cleanup-e2e.mjs` (extra table/status cleanup)
- `docs/final-report.md` (§11 deliverables)
- updates: `docs/checkpoint.md`, `docs/decisions.md`, `docs/phase5-plan.md`

---

## Risks

| Risk                                              | Mitigation                                                                              |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| No admin password → signed-in E2E cannot run here | Unit-test action logic with mocks; owner provides `E2E_ADMIN_*` or does the manual pass |
| Unit mocks can drift from real Supabase queries   | Keep mocks thin; rely on existing DB checks and RLS probes                              |
| E2E writes hit the 5/hour rate cap                | Run cleanup after every suite (existing rule)                                           |
| Viewport sweep finds issues late                  | Run early in the phase; fix small issues only                                           |

---

## Verification checklist

- [x] §10 checkboxes all proven or marked manual
- [x] Admin action + route tests pass
- [x] Email failure handling proven by test
- [x] RLS probes re-run and recorded
- [x] No service-role import in client code
- [x] Mobile sweep passes (or issues fixed)
- [x] `format:check`, `lint`, `typecheck`, `test`, `build`, `playwright` all pass
- [x] `docs/final-report.md` written with §11 deliverables

---

**Approve this plan to proceed?** (Also state your choice on item 6: keep static catalogue in P5, or switch public pages to DB reads.)
