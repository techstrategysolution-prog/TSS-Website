# Phase 6 Plan — Launch readiness: technical SEO, consent-gated analytics and hardening

**Status:** DRAFT — awaiting owner approval
**Branch:** `phase-6` (from `main` at `b9721e0`, which includes approved Phase 5)
**Prerequisites:** Phase 5 gate approved 2026-12-17 and merged to `main`

---

## Context

Phases 0–5 built the full visitor and admin conversion path (`/`, `/services`, ten `/services/[slug]` pages, `/contact`, `/book`, `/admin/*`) and verified it. Phase 5's final report lists what remains before launch:

- **Owner content inputs still missing:** nine-section home copy, confirmed package prices (old plan §1.1 has PROPOSED prices only), About/team details, two clearly-labelled sample case studies, FAQ copy, and legal copy for `/privacy`, `/terms`, `/cookies`. `/how-we-work`, `/packages`, `/case-studies` and the legal routes are currently `noindex` placeholder stubs. Rule 12 forbids inventing any of this.
- **Technical SEO gaps:** no `sitemap.xml` or `robots.txt`; no root Organization/LocalBusiness JSON-LD (only service pages carry `Service` JSON-LD); no canonical URLs, Open Graph/Twitter metadata or social image; no custom 404/error pages.
- **No analytics or monitoring:** GA4, Microsoft Clarity and Sentry are not wired; `.env.example` already reserves their variable names; no cookie-consent handling exists.
- **Hardening:** CSP deferred until third-party origins are known; Next dev logs a `/admin` `Date.now()` prerender warning and `ERR_STREAM_DESTROYED` noise; public pages still read the static `src/data/services.ts` catalogue (owner-approved in Phase 5).
- **Deployment is separate:** Vercel/Supabase production configuration, domain/DNS, production Resend sender/key and post-deploy checks need owner accounts and credentials; they are not part of this phase.

---

## Proposed scope (technical launch readiness — no invented content)

### 1. Technical SEO for indexable pages

Indexable today: `/`, `/services`, ten `/services/[slug]` pages, `/contact`, `/book`.

- Audit and complete per-page title, description, canonical URL and exactly one H1.
- Add dynamic `src/app/sitemap.ts` and `src/app/robots.ts` driven by `NEXT_PUBLIC_SITE_URL`; include only indexable routes; exclude `/admin`, `/api`, `/styleguide` and all `noindex` placeholder pages.
- Structured data:
  - `Organization` (or `LocalBusiness` with only supplied facts from `siteConfig`: name, email, WhatsApp, Kitengela/Kajiado/Kenya) in the root layout;
  - keep the existing `Service` JSON-LD on service detail pages and add `BreadcrumbList` matching their visible breadcrumb;
  - no `FAQPage` or `Article` schema until real FAQ/article content exists.
- Open Graph/Twitter metadata and a generated branded OG image using Next's built-in `next/og` (no new dependency); verify image rendering and metadata output.
- Leave all placeholder stubs `noindex` and out of the sitemap until their real content is approved.

### 2. Consent-gated analytics and monitoring (env-gated)

- Add an accessible cookie-consent notice and preference storage:
  - analytics scripts load **only** after explicit consent; rejecting or ignoring leaves the site script-free;
  - the notice appears only when at least one analytics ID is configured (`NEXT_PUBLIC_GA4_MEASUREMENT_ID` or `NEXT_PUBLIC_CLARITY_ID`), so an unconfigured environment sends no third-party requests;
  - links to `/cookies` and lets the visitor change the choice later.
- GA4 and Microsoft Clarity loaders via `next/script` after consent; when IDs are unset they no-op and log once in development. No PII in event parameters. Minimal funnel events for the current native path (CTA click, booking/contact form success), covered by tests.
- `/api/health` is already implemented; document the external uptime-check setup in the runbook/checkpoint for the owner (actual monitor creation needs an external account).
- **Sentry:** see decision item B. Default proposal is to defer installing `@sentry/nextjs` until a Sentry project/DSN exists (rule 7); still add the app-level error/not-found boundaries in item 3.

### 3. Error handling and hardening

- Add a branded `not-found.tsx` (404) and app error boundary (`error.tsx`, plus `global-error.tsx` if needed), using existing components and no invented claims.
- Investigate and fix the `/admin` dev-only warning (`unstable value Date.now()` while prerendering) and `ERR_STREAM_DESTROYED` log noise; verify admin routes stay dynamic and E2E passes.
- Keep the six existing security headers; CSP follows decision item C.
- No schema changes and no new npm packages in the proposed scope.

### 4. Tests, verification and docs

- Unit tests for sitemap/robots outputs, metadata/JSON-LD builders, and consent/analytics no-op behaviour when IDs are absent.
- Playwright coverage for: consent banner does not load third-party requests before acceptance; accepting loads the configured tag (test ID); rejecting sends nothing; sitemap/robots contents; canonical/OG metadata; custom 404; all existing tests stay green.
- Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, full Playwright, production smoke (extended for `sitemap.xml`, `robots.txt`, canonical/JSON-LD, 404, OG image) and Lighthouse mobile on the indexable public pages.
- Update `docs/decisions.md`, `docs/checkpoint.md`, this plan status, and note any manual owner items.

---

## Decision items

| #   | Decision                                                                                                         | Recommended default                                                                                                                                                                                                              | Alternative                                                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | **Missing launch content** (nine-section home, pricing confirmation, About/team, case studies, FAQs, legal copy) | Do not write or invent content. Phase 6 does technical SEO/analytics/hardening; content stubs stay `noindex`; schedule a separate content phase when you supply the facts/copy.                                                  | Supply the content now (or authorise clearly-labelled sample drafts) and expand Phase 6 to build those pages; that is a larger scope and needs pricing/team/legal decisions first. |
| B   | **Analytics/monitoring accounts**                                                                                | Implement consent + env-gated GA4/Clarity with no-op when IDs are unset; defer Sentry SDK until you provide a Sentry project/DSN and auth token. Send production GA4/Clarity IDs when available so live loading can be verified. | Approve adding `@sentry/nextjs` now with a DSN (adds a dependency and build/config time; cannot be verified without a project).                                                    |
| C   | **CSP**                                                                                                          | Defer CSP to the security-audit phase once the final third-party origin list (GA4/Clarity/Sentry, if approved) is fixed; keep the verified six headers meanwhile.                                                                | Implement a nonce-based CSP in Phase 6; must be tested against Next's inline scripts and every enabled script origin.                                                              |
| D   | **Public service catalogue**                                                                                     | Keep the static `src/data/services.ts` catalogue in Phase 6 (Phase 5 decision); no caching/revalidation work now.                                                                                                                | Switch public `/services` pages and form pickers to DB reads in Phase 6 (adds cache/revalidation work).                                                                            |

---

## Out of scope

- Writing or inventing business content, prices, team members, testimonials or case-study results (rule 12).
- Deployment, domain/DNS, Vercel configuration, production Supabase migration run, Resend account/domain verification and live email test — separate gate requiring owner credentials.
- New database migrations (none planned for the technical scope).
- New npm packages unless decision item B opts into Sentry.

---

## New / changed files (planned)

- `src/app/sitemap.ts`, `src/app/robots.ts`
- `src/app/opengraph-image.tsx` (or equivalent metadata asset)
- `src/app/not-found.tsx`, `src/app/error.tsx` (and `global-error.tsx` if needed)
- `src/components/consent/ConsentManager.tsx` (or similar), analytics loader(s)
- `src/lib/analytics/...` (env-gated helpers + consent storage)
- metadata/structured-data helpers under `src/lib/seo/...` as needed
- `src/app/layout.tsx`, relevant page metadata files, `next.config.ts` only if hardening requires it
- admin layout/page fix for the dev warning if traced to our code
- tests: new unit + E2E specs; updates to production smoke expectations
- docs: `docs/phase6-plan.md`, `docs/decisions.md`, `docs/checkpoint.md`

---

## Risks

| Risk                                                    | Mitigation                                                                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Content pages remain placeholders and cannot launch     | Keep them `noindex`/out of sitemap; list them as launch blockers in checkpoint; separate content phase when owner supplies copy            |
| No GA4/Clarity/Sentry credentials to verify live        | Env-gated no-op behaviour unit-tested and E2E-checked; record live verification as manual owner setup                                      |
| Consent UI without final legal copy                     | Banner only appears when an analytics ID is configured; `/cookies` must receive approved legal copy before production analytics is enabled |
| Next 16 metadata/OG/CSP APIs differ from older versions | Read the relevant guides in `node_modules/next/dist/docs/` before writing code (AGENTS.md rule)                                            |
| Dev-only admin warning is caused by Next internals      | Time-box investigation; fix if ours, otherwise document precisely and keep production build/E2E green                                      |

---

## Verification checklist

- [ ] Metadata audit: unique title/description/canonical + one H1 on every indexable page
- [ ] `sitemap.xml` and `robots.txt` live, correct exclusions, production smoke checks
- [ ] Organization/LocalBusiness + Service + BreadcrumbList JSON-LD validated
- [ ] OG/Twitter metadata and image render correctly
- [ ] Consent gate blocks all analytics scripts before acceptance; accept/reject paths tested
- [ ] Analytics loaders no-op safely when env IDs are unset
- [ ] Custom 404 and error boundary work without exposing internals
- [ ] `/admin` dev warning investigated/fixed or documented
- [ ] `format:check`, `lint`, `typecheck`, `test`, `build`, full Playwright all pass
- [ ] Lighthouse mobile run on indexable public pages; production smoke updated and passing
- [ ] `docs/decisions.md` and `docs/checkpoint.md` updated

---

**Approve this plan to proceed?** (State your choices on decision items A–D.)
