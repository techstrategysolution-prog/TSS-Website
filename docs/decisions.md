# Decisions

Why, not what. Newest first. Rulebook: `AGENTS.md`.

## 2026-12-16 — Phase 2: brand, config, design system, shell

| Decision                                                                                                                                 | Why                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Ink token = logo navy `#082B52`**, not plan `#0E1B2C`                                                                                  | Owner approved the Phase 2 plan with this as question 1 (recommended option); one brand source — the logo is the anchor. Contrast recomputed: Ink/Paper 13.04:1, Ink/Amber 6.77:1 — all pass.    |
| **Real SVG logo in `Logo`**, not the temporary Inter-600 text mark                                                                       | The owner-supplied asset arrived after their instruction document was written; plan approved this deviation (question 3). Component contract (alt, className sizing) unchanged if swapped later. |
| **Single favicon source `src/app/icon.svg`**; `public/TSS-Favicon.svg` deleted (recoverable at `5137b9b`)                                | Two byte-identical copies drift; Next only auto-serves `app/icon.svg` (plan question 4, approved).                                                                                               |
| **Nine `noindex` placeholder stubs for nav/legal targets**                                                                               | Approved question 2: zero broken links from day one; real content arrives in later phases; stubs are honest `[PLACEHOLDER]` pages with no invented copy.                                         |
| **Home = plan-sanctioned hero ("Know your market, then build for it.") + marked placeholder band**                                       | The nine-section home belongs to the deferred content phase; the hero copy is verbatim from `docs/PLAN.md` line 273, so nothing is invented.                                                     |
| **`new Date()` hoisted to module scope in the footer**                                                                                   | Next 16 `cacheComponents` fails prerender on render-time `new Date()` — build error caught during Phase 2, fixed at the source.                                                                  |
| **Vitest `resolve.alias` `@ → src` added**                                                                                               | tsconfig `paths` is not read by Vite; the unit test broke after the `src/` move — alias mirrors tsconfig in one place.                                                                           |
| **Fonts: official Google Fonts woff2 via `next/font/local`** (Fraunces 600, Inter variable 400–600, 66 KB total)                         | Plan §3.6 mandates self-hosting; latin subset keeps inside the 2-family/4-weight budget; OFL licence permits redistribution.                                                                     |
| **Amber = fill only, Slate = light backgrounds only, small teal text = `#166B57`** (documented as FAIL rows in the `/styleguide` matrix) | WCAG maths: Amber/Paper 1.93:1, Slate/Ink 1.48:1 — forbidden pairs are shown as red FAIL rows so nobody "fixes" them into use.                                                                   |

## 2026-12-15 — Phase 1: adopted instructions and reconciliation

| Decision                                                                                                                                                                                        | Why                                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`docs/IMPLEMENTATION.md` is operative**; `docs/PLAN.md` keeps a supersession banner and stays as reference for §1.1 pricing, §2 rulebook, §3.6 design system, §3.7 security, §3.8 performance | Owner supplied a new instruction document and approved the merge proposal.                                                                                                 |
| **Cal.com and the §3.5 conversion path dropped**; native booking-request system instead                                                                                                         | Owner instruction §4: "Do not use Cal.com or another external booking platform as a dependency."                                                                           |
| **`leads`/`lead_events` dropped**; `booking_requests` + `contact_inquiries` adopted, plus `services` pulled forward to P3 (`/book` needs a service list)                                        | Owner instruction §5; avoids two parallel lead models.                                                                                                                     |
| **Brand name: "Tech Strategy Solution (TSS)"**                                                                                                                                                  | Owner's `siteConfig.fullName` and their logo `<title>` both say this; the old plan's "Tech Strategy and Solutions" is superseded.                                          |
| **Contact details are real, supplied facts** (WhatsApp +254714965716, techstrategysolution@gmail.com, Kitengela, Kajiado)                                                                       | Owner supplied them in `src/config/site.ts` config — no longer placeholders.                                                                                               |
| **`/contact` is a real page, never redirected to `/book`**                                                                                                                                      | Owner instruction §3: general inquiries and appointments are separate workflows.                                                                                           |
| **`src/` layout move (Option A)**                                                                                                                                                               | Owner instruction mandates `src/config/site.ts`; a mechanical move keeps `@/*` imports working (tsconfig path change only) and matches Next convention. Approved by owner. |
| **Phase sequence = owner's 5 phases**, with old plan's design-system work folded into P2 and remaining old-plan work deferred to a scope decision at the P5 gate                                | Owner approved the proposed merge.                                                                                                                                         |
| **Logo: use the owner-supplied `public/TSS-Tech-Strategy-Solution-Logo.svg`** rather than the temporary text wordmark                                                                           | The asset arrived from the owner after their document was written; component stays swap-friendly either way. Deviation flagged for approval in the P2 plan.                |
| **Favicon: wire supplied SVG as `app/icon.svg`**; delete the inert `app/TSS-Favicon.svg` duplicate                                                                                              | Next.js only auto-serves `app/icon.svg`; two identical copies would drift.                                                                                                 |

## 2026-12-15 — Phase 0: foundation

### Toolchain

| Decision                                                               | Why                                                                                                                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **pnpm 12.23.0** as package manager (not npm)                          | Installed on the machine, strict `node_modules` catches phantom dependencies early, lockfile is `pnpm-lock.yaml`.                                                                    |
| **Node 22** (`.nvmrc`, `engines >=22.12`)                              | Installed: v22.23.1. Vitest 5 requires Node ≥22.12; Playwright officially supports 22.x. LTS line.                                                                                   |
| **TypeScript pinned 5.9.3, not 7.0.2**                                 | Latest TS is 7.0.2 (new native compiler), but `eslint-config-next@16.5.1` peer range is `>=4.8.4 <6.1.0`. Staying on the proven 5.9.x line. Revisit when Next supports TS 7.         |
| **ESLint pinned 10.17.0** (scaffold default), not 9.x as first planned | `create-next-app@16.5.1` ships ESLint 10 and `eslint-config-next` peers allow `>=9.0.0`. Followed the official template over the earlier conservative plan; recorded as a deviation. |
| **@types/node pinned 22.20.8**                                         | Matches the Node 22 runtime instead of the 26.x latest types.                                                                                                                        |
| **Tailwind 4.3.5 + @tailwindcss/turbopack 4.3.5**                      | Next 16 uses the Turbopack CSS loader (not `@tailwindcss/postcss`). Official docs show Tailwind v4.3; both packages pinned to the same patch.                                        |

### Versions verified (2026-12-15, npm registry + official docs)

next 16.5.1 · react/react-dom 19.3.1 · tailwindcss 4.3.5 · @supabase/supabase-js 2.120.0 · @supabase/ssr 0.12.7 (both Phase 2) · vitest 5.1.2 · @playwright/test 1.66.0 · typescript 5.9.3 · eslint 10.17.0 · eslint-config-next 16.5.1 · prettier 3.10.3 · lucide-react 1.92.0 · motion 15.0.2 · react-hook-form 7.93.0 · zod 4.6.7 · @hookform/resolvers 7.0.20 · shadcn CLI 4.24.1.

### Libraries added in Phase 0 — why, weight, alternative

| Library                                                  | Why                                                                                                                     | Approx. weight                                               | Alternative                                                                                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| motion 15.0.2                                            | Plan section 3.6 requires scroll fade that respects `prefers-reduced-motion`. Used only by a `FadeIn` wrapper.          | ~12–15 KB gz, tree-shaken; only the fade feature is imported | Plain CSS `animation-timeline: scroll()` (inconsistent browser support) or IntersectionObserver hand-rolled (~1 KB but maintenance cost) |
| react-hook-form 7.93.0 + zod 4.6.7 + @hookform/resolvers | Rulebook rule 4: Zod validation on the server; RHF gives uncontrolled forms with low re-render cost for the /book flow. | ~9 KB + ~13 KB gz                                            | Form libraries with built-in schemas (react-final-form: smaller but less maintained)                                                     |
| lucide-react 1.92.0                                      | Icon set for UI; tree-shakes to <1 KB per icon.                                                                         | ~0.6 KB/icon                                                 | Inline SVGs (zero dependency but manual maintenance)                                                                                     |
| shadcn/ui (base-nova preset, radix/base-ui primitives)   | Plan mandates shadcn/ui for admin; components are copied into the repo so they are editable.                            | Only the primitives actually imported are bundled            | Hand-rolled components (more code to own) or a packaged library like Mantine (heavier, harder to restyle)                                |

### Environment

- `.env.example` created with names only; `.env*` is gitignored with an explicit `!.env.example` exception.
- WhatsApp number and Cal.com booking URL live in the `site_settings` table (plan 3.5), not in env vars.

### Security headers

- Added in `next.config.ts`: HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`.
- **CSP deferred to Phase 4/8** (deviation from plan 3.7, which lists CSP among Phase 0-era controls): a real CSP needs nonce middleware for Next.js inline bootstrap scripts, plus the exact origins for Cal.com, GA4, Sentry and Resend, which are only known from Phase 4/6. Shipping a guess now would either break the site or be theatre. `X-Frame-Options` covers clickjacking meanwhile.

### Process

- **CI typecheck failure fixed (run 49542056568):** `tsc` ran before `next build`, so the Next 16 generated global `LayoutProps` (emitted into `.next/types` by dev/build) did not exist on a fresh checkout. Fix: `typecheck` script is now `next typegen && tsc --noEmit`, so it is self-sufficient anywhere. Root cause only reproduced in CI because local `.next/` already existed — the clean-state re-run (`rm -rf .next`) is now part of verification.
- **GitHub Actions majors bumped:** checkout v4→v7, setup-node v4→v7, pnpm/action-setup v4→v6 — v4 actions run on the deprecated Node 20 runtime and emitted deprecation annotations.

- Branch model: `main` holds the scaffold baseline; `phase-N` branches hold phase work; merge to `main` only after that gate is approved (rulebook rule 2).
- The original plan document is left untouched at the repo root and **copied** to `docs/PLAN.md` (copy, not move).
- `AGENTS.md` keeps the two auto-generated Next.js blocks (re-added by `next dev`) and appends the rulebook from plan section 2.
- Plan doc and AGENTS.md are excluded from Prettier so the client's original file is never reformatted.

## Phase 3 — contact & booking (2026-12-16)

### Schema delivery

- **Versioned migrations via Supabase CLI** (`supabase/migrations/20261216120000_init_contact_booking.sql`, applied with `supabase db push --remote`), not dashboard SQL: schema history lives in git, is reviewable, and is replayable on a fresh project. The CLI's hosted-mutation consent was accepted under the Phase 3 plan approval (question 1). MCP stays read-only for queries/probes.
- **RLS: `services` → anon SELECT only where `is_published`; `booking_requests`/`contact_inquiries` → zero policies** (default deny; only the service role, used inside server actions, can read/write). Verified with live anon probes: services 200/3 rows, direct inserts rejected `42501`.
- **Data API exposure granted explicitly** in the migration — since 2026-10-30 new tables are not auto-exposed to PostgREST, so `grant usage/select/all` steps are part of the migration, and REST was probed after push.
- **Seed = 3 clearly-marked `[PLACEHOLDER]` service rows** (plan Q2b): the `/book` form must render before the content phase exists, and rule 12 forbids inventing service names. Owner edits them in the dashboard.

### Application architecture

- **`server-only` added (rule 7):** ~1 KB marker package; importing it in `src/lib/supabase/server.ts` makes any accidental client-bundle import of the service-role key a hard build error. Alternative (a comment convention or ESLint no-restricted-imports) is advisory only — this fails the build instead.
- **Email = raw `fetch` to Resend's REST API** (`src/lib/email/resend.ts`), not the `resend` SDK: one POST call needs no SDK (~50 KB+ for one request). The function never throws and returns `false` when `RESEND_API_KEY` is unset — save-first/send-second means an email failure can never lose a submission (IMPLEMENTATION.md §7).
- **Mandatory action order: honeypot → Zod → time-trap → rate cap → SAVE → email.** The honeypot runs first (silent fake success for bots); the 2 s min-fill-time trap runs _after_ Zod so a fast human still gets real field errors instead of a confusing "success".
- **Rate cap: 5 submissions/hour per `ip_hash`** (SHA-256 of client IP salted with the server-only secret — raw IPs are never stored). Fails _open_ on query error so a DB hiccup never blocks real visitors; logged instead.
- **All date logic uses `Africa/Nairobi`** (`src/lib/dates.ts`, `en-CA` formatting) — the business is in Kitengela; "today" for the booking min-date and past-date validation is Nairobi time, not UTC.

### Cache Components interactions (Next 16, `cacheComponents: true`)

- **`getPublishedServices` is wrapped in `"use cache"` + `cacheLife("hours")` + `cacheTag("services")`.** Without an explicit cache scope the `/contact` and `/book` prerenders fail (`uncached or runtime data during prerendering`) because the function fetches over the network at build time. `hours` matches how often the service list changes; the tag lets the Phase 4 admin dashboard invalidate on publish. Rejected alternative: `force-dynamic` — it would fix the build by making both pages dynamic (slower, and against the plan's static-first performance goals).
- **`new Date()` may not run during prerender in a client component** (`unstable value new Date()` build error). The booking form's `min` date and the honeypot timestamp are stamped imperatively via refs in `useEffect` — hydration-safe and correct at runtime; the server-side Zod past-date check remains the authority.
- **Lighthouse note:** `/contact` scored 87 then 93 on identical re-runs — treat single mobile runs as ±5 variance; both runs had 0 console errors, CLS 0, a11y/BP/SEO 100.

### Testing

- **E2E writes to the live project** (approved Q4): rows are tagged `[E2E TEST]` in `full_name` and removed by `node --env-file=.env.local scripts/cleanup-e2e.mjs` after every run. Cleanup also resets the per-IP rate cap — **always run cleanup before re-running the suite within the same hour**, or the 5/hour cap will fail the submit tests.

## Service catalogue (pre-Phase-4, 2026-12-16)

### Source of truth and data

- **One catalogue at `src/data/services.ts`** (3 pillars, 10 services, verbatim approved descriptions) feeding the homepage section, `/services`, all ten `/services/[slug]` detail pages, the booking picker and the contact picker. No component hardcodes a service list anymore.
- **UUID `id`s do double duty**: stable identifiers in code and foreign-key targets in the `services` table. Owner-approved (explicit question) — a versioned migration (`20261216150000_seed_services_catalogue.sql`) replaced the three `[PLACEHOLDER]` rows with the ten official services. **No schema change**; the rejected alternative was altering `booking_requests` to store slugs (migration + data loss of FK integrity for no gain).
- **`getPublishedServices` (the DB fetch that fed both pickers) was deleted** — the pickers must use the central catalogue, so the fetch had no remaining consumers (rule 3: no unused code). The booking action still checks the `services` row exists and is published before insert, keeping FK integrity and an owner "unpublish" escape hatch.
- **Contact stores a canonical name resolved server-side**: the form submits a catalogue id (or `general-inquiry`), Zod refuses raw names and unknown ids, and `contactServiceLabel()` maps the id to the display name before insert. The browser's string never reaches the database.

### Preselection (`?service=<slug>`)

- A hand-rolled `useServiceSlugParam()` built on `useSyncExternalStore` rather than `useSearchParams()`: Next requires `useSearchParams` behind `<Suspense>` on statically rendered pages, which would replace the whole form with a fallback for no-JS visitors. The hand-rolled hook keeps the form in the static HTML (prefill is pure progressive enhancement) and avoids `setState`-in-effect lint. Server snapshot is `""`, so there is no hydration mismatch.
- Selection travels between relevant pages via explicit links: detail → `/book?service=…` and `/contact?service=…`, form success links, and `ServiceLink` (contact aside) which appends the current param.

### Next 16 specifics hit during this work

- **`instant = false` exported from the detail page**: Next 16.3's instant-navigation validation flagged `await params` outside `<Suspense>` ("URL data outside of Suspense" insight). The entire detail page derives from `params` and is fully prerendered per slug, so there is no URL-independent App Shell to share — the docs' sanctioned fix for that case is `export const instant = false` (segment opt-out; production still serves prerendered HTML).
- **Soft-404 on unknown slugs in production**: with Cache Components, streamed responses start at 200 and `notFound()` streams afterwards, so `/services/<unknown>` can return **HTTP 200 with the not-found content**. This is documented framework behavior — Next injects `<meta name="robots" content="noindex">` into the streamed HTML (verified present), keeping the URL out of search results. Dev returns a true 404 (E2E asserts that). `dynamicParams = false` is _not available_ under Cache Components (docs), so the noindex mitigation is the intended path.
- **Dev indicator collides with `role="status"`**: Next 16's "Rendering…" indicator also carries `role="status"`, breaking strict-mode status assertions. Success blocks now expose `data-testid="form-success"` and the E2E asserts on that.
- **Parallel Playwright workers × dev compile contention**: the first client-side navigation to a detail route compiles it on demand; under load the RSC fetch outlasted the default 5 s `toHaveURL` timeout. Fixed with an explicit 15 s timeout on that one assertion (no config change).

### Copy

- Service titles/descriptions/offerings are verbatim from the approved catalogue (guarded by `tests/unit/catalogue.test.ts` against rewording).
- Pillar descriptions, page intros, CTA and detail-page supporting copy were written fresh for this task — plain, specific, no buzzwords, no invented facts, no results/claims.
- Icons: `lucide-react` (already a dependency, zero new libraries) — a `satisfies Record<ServiceIconName, LucideIcon>` map makes an unknown icon name a compile error.

## Phase 4 — administration (2026-12-16)

| Decision                                                                                                                                            | Why                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin role = `app_metadata.role === 'admin'`**, checked in middleware, the admin layout, every admin server action, and every admin route handler | Standard Supabase pattern; role lives server-side in the JWT/app metadata and cannot be changed by the user. No separate `profiles` table was added — the existing Auth user already carries the role.                             |
| **Removed the draft's hardcoded super-admin email gate** (`techstrategysolution@gmail.com` only) and the hardcoded password in a migration comment  | Any admin-role user should manage operations; hardcoding an email in source is brittle and the password comment was a leaked credential. All admin actions now require the `admin` role only.                                      |
| **Admin input validated with Zod in `src/lib/validation/admin.ts`** — route handlers and server actions both parse                                  | Rulebook rule 4: all external input is validated on the server. Filters sanitize the search string (strips `, ( ) * % \\`) before it is placed into a PostgREST `.or()` filter expression.                                         |
| **Auth errors are a typed `AuthError` (401/403)** mapped by `adminErrorResponse()`; mutating routes call `requireAdmin()` before parsing the body   | Correct HTTP status for anonymous vs non-admin callers, and no validation work before the auth check.                                                                                                                              |
| **Removed the draft's `date-fns` dependency; admin dates use `Intl.DateTimeFormat` in `src/lib/format.ts`**                                         | Rulebook rule 7: no library without a stated need. The admin tables only format dates; a 30-line helper removes a dependency and its client bundle weight.                                                                         |
| **`"use server"` removed from `src/lib/auth/server.ts`; file is `server-only`**                                                                     | A `"use server"` module may export only async server actions — the draft's sync exports made the Next build fail (`The module has no exports at all`).                                                                             |
| **`/admin/login` moved outside the protected layout via route group `admin/(dashboard)/`**                                                          | The draft's admin layout called `requireAdmin()` for every child, which blocked the login page itself. The root admin layout now only sets `noindex` metadata.                                                                     |
| **Follow-up migration `20261216160100_admin_rls_is_admin.sql` instead of editing the already-applied `20261216160000`**                             | The applied policies read `auth.users` directly; `authenticated` cannot select that table, so the policies failed for signed-in admins. A `SECURITY DEFINER` `public.is_admin()` helper (fixed empty `search_path`) fixes it.      |
| **Admin pages/layout export `instant = false`; admin GET handlers call `await connection()` before `try`**                                          | Next 16 Cache Components requires session/request data to opt out of prerendering; calling `connection()` outside the `try` stops the bail-out error from being caught and logged by the error handler.                            |
| **Booking email templates extracted to `src/lib/email/templates.ts` with plain text + minimal escaped HTML**                                        | IMPLEMENTATION.md §7 asks for branded, accessible emails and save-first/send-second. HTML is escaped to prevent injection via admin notes.                                                                                         |
| **Admin CRUD edits the existing `services` rows; the public site still reads `src/data/services.ts`**                                               | The catalogue is the approved single source of truth from Phase 3 and is validated in unit tests. Switching public pages to DB reads is a larger change — recorded as an open item for the P5 gate rather than done silently here. |

### Admin API surface

- `POST /api/auth/login` — Zod-validated email/password login; non-admins are signed out; generic error message.
- `GET /api/admin/bookings`, `PATCH /api/admin/bookings/[id]` — list/filter and status update.
- `GET /api/admin/inquiries`, `PATCH /api/admin/inquiries/[id]` — list/filter and status update.
- `GET|POST /api/admin/services`, `PATCH|DELETE /api/admin/services/[id]` — service catalogue CRUD (rows referenced by bookings are unpublished instead of deleted).
- Middleware redirects unauthenticated `/admin/*` visits to `/admin/login?redirect=…`; every route handler and server action re-checks the session and role.
