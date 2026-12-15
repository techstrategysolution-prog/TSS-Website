# TSS Website: Strategic Plan, Architecture and OpenCode Build Prompts

> **SUPERSESSION NOTICE (2026-12-15):** `docs/IMPLEMENTATION.md` is the operative document
> where the two conflict. Superseded items: Cal.com and the §3.5 conversion path (replaced by
> a native booking-request system), the `leads`/`lead_events` tables (replaced by
> `booking_requests` and `contact_inquiries`), phase numbering (see `docs/checkpoint.md`),
> and the missing `/contact` route (now required). Still authoritative here: §1.1 pricing,
> §2 rulebook, §3.6 design system, §3.7 security, §3.8 performance budget, §3.9 environments,
> and the content/SEO/deploy phases not yet scheduled.

Tech Strategy and Solutions (TSS) · Built from your landing page blueprint and your website plan.

## 1. Read this first

**The one action:** a visitor books a free discovery call. Every page, section and feature either pushes toward that call or removes a reason not to book. Anything else is cut or moved to a later phase.

**How to use this document:** Section 2 is the rulebook you give OpenCode once. Section 3 is the architecture. Section 4 holds one prompt per phase. Run the phases in order. Each phase ends at an **approval gate**: OpenCode stops, shows evidence, and waits for you to say "approved". Do not skip gates. They are what makes this production software and not generated code.

**Decisions you must make before Phase 1** (the website plan lists them too):

1. Starting prices for the four packages, in KES (proposed in 1.1, to confirm).
2. Who appears on the About page (recommendation in 1.1).
3. Domain and email: you already chose techstrategysolutions.com. Set up a matching email address before launch.
4. Booking tool: Cal.com (reasons in 1.1).
5. WhatsApp business number for the click-to-chat button.
6. Two sample case studies, clearly labelled as samples until real ones exist.

### 1.1 Business decisions: pricing, team page and booking tool

TSS prices in the middle of the Kenyan market: above freelancer rates, well below agency rates, because it has no case studies yet. The prices below are proposals to confirm. They seed the `packages` table in Phase 2 and appear on the Packages page in Phase 3.

| Package | From (KES, excl. VAT) | Billing | Market anchor (approximate) |
| --- | --- | --- | --- |
| Digital Launchpad | 85,000 | One-off | Simple sites about 40,000 to 90,000; content-managed sites about 90,000 to 200,000 |
| Data & Operations Retainer | 18,000 | Monthly | Website maintenance about 5,000 to 20,000 a month. No direct benchmark found, so this is an estimate |
| Growth Accelerator | 60,000 | Monthly, 3-month minimum | Small-business SEO plus social media about 50,000 to 100,000 a month |
| Funding Ready | 40,000 | Flat fee per proposal | No reliable benchmark found, so this is an estimate |

**Pricing rules**

- Quote grant and proposal work as a flat fee. Many funders do not allow paying a consultant a percentage of the grant.
- State on the Packages page whether prices include or exclude VAT, and keep it identical everywhere.
- Offer the first two or three clients about 25 to 30 percent off in exchange for a written testimonial and permission to publish results.
- Keep the discovery call free. Offer a paid mini-audit of about KES 10,000, credited toward any package, instead of a fully free audit.
- Before launch, confirm the two estimated prices with two or three people in your network.

**About page**

- Show every person who will be on discovery calls or doing the work: photo, full name, honest role, one line on what they do, and a LinkedIn link.
- Add a short founder story on why research and technology sit in one team, plus the Kenya location.
- Use real photos, not stock images, and no inflated titles.
- If a partner prefers not to appear, show first name and role with a team photo.

**Booking tool**

Cal.com. The free tier covers several event types, it prefills name and contact from the Step 1 form, it sends a webhook when a booking is created or changed so the lead status can update automatically, it embeds cleanly on mobile, and it can be self-hosted later. Keep the WhatsApp button beside it as the second route. At the start of Phase 4, have OpenCode check the current Cal.com prefill and webhook documentation before building.

Sources for the market anchors, read from search excerpts and not verified against the full pages: [Bitcrowd](https://bitcrowd-agency-website.vercel.app/blog/website-cost-kenya), [Eliud Waititu](https://eliudwaititu.vercel.app/blog/web-development-cost-kenya-2025), [Zamtex](https://zamtex.netlify.app/blog/website-cost-kenya-2025), [Nairobi agency cost guide](https://siit.co/guestposts/what-does-a-digital-marketing-agency-in-nairobi-actually-cost-in-2026/).

## 2. Engineering rulebook (put this in AGENTS.md)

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

**Every phase response must end with:** what was built, files changed, commands run with results, risks found, and the exact question "Approve to continue?"

## 3. Architecture plan

### 3.1 System overview

```text
Visitor (mostly mobile, often from WhatsApp)
   │
   ▼
Vercel Edge/CDN ──► Next.js App Router (React 19, TypeScript strict)
   │                  ├─ Public site (server components, ISR, minimal client JS)
   │                  ├─ /book flow: step 1 form ► Cal.com embed ► step 2 form
   │                  ├─ Server actions + route handlers (Zod, rate limit, honeypot)
   │                  └─ /admin (auth-gated dashboard, shadcn/ui)
   │
   ├──► Supabase Postgres (content, leads, audit log) with RLS
   ├──► Supabase Auth (admin and editor login)
   ├──► Supabase Storage (case study images, downloadable guides)
   ├──► Resend (lead notification to TSS, confirmation to visitor)
   ├──► Cal.com (booking) + WhatsApp click-to-chat
   ├──► GA4 (events) + Sentry (errors)
```

**Key principle:** the public site is mostly static content rendered on the server and cached. Only the forms, booking embed and WhatsApp button are interactive. This keeps page weight under about 1 MB and fast on mobile data.

### 3.2 Route map

| Route | Purpose | Rendering |
| --- | --- | --- |
| `/` | Home (nine sections from the plan) | Static + ISR |
| `/services`, `/services/[slug]` | Pillars overview, then ten service pages added in phases | ISR from DB |
| `/how-we-work` | Four-step process | Static |
| `/packages` | Four packages with starting prices | ISR from DB |
| `/case-studies`, `/case-studies/[slug]` | Proof, samples labelled | ISR from DB |
| `/resources`, `/resources/[slug]` | Guides for search traffic | ISR from DB (post-launch) |
| `/about` | Team and story | Static |
| `/book` | Step 1 form, then calendar, then step 2 | Dynamic |
| `/privacy`, `/terms`, `/cookies` | Legal | Static |
| `/admin/*` | Dashboard | Dynamic, auth required |
| `/sitemap.xml`, `/robots.txt`, `/api/health` | SEO and uptime | Generated |

Build order at launch: Home, Services overview, How we work, Packages, Case studies (2 samples), About, Book, Legal.

### 3.3 Data model (Supabase PostgreSQL)

| Table | Key columns | Notes |
| --- | --- | --- |
| `profiles` | id (= auth.users.id), full\_name, role (`admin` or `editor`) | Created by trigger on signup. Role changes admin-only. |
| `services` | id, slug, pillar, title, summary, body, starting\_from\_kes, sort\_order, published | Ten services in three pillars |
| `packages` | id, slug, name, best\_for, inclusions (jsonb), starting\_from\_kes, timeline\_text, sort\_order, published | Four packages |
| `case_studies` | id, slug, title, industry, challenge, approach, results (jsonb), is\_sample, cover\_image\_path, published | `is_sample` forces a visible "Sample project" badge |
| `testimonials` | id, quote, name, role\_company, permission\_confirmed, published | Cannot publish unless permission\_confirmed |
| `faqs` | id, question, answer, category, sort\_order, published |  |
| `posts` | id, slug, title, excerpt, body\_md, cover\_image\_path, published\_at, published | Resources, post-launch |
| `leads` | id, name, contact, challenge, industry, services (text\[\]), budget\_range, message, source (utm jsonb), status, created\_at | Never publicly readable |
| `lead_events` | id, lead\_id, type, note, created\_at | Status history |
| `rate_limits` | key (hashed IP + action), window\_start, count | For form abuse control |
| `audit_log` | id, actor\_id, action, table, row\_id, created\_at | Admin changes |
| `site_settings` | key, value (jsonb) | WhatsApp number, booking URL, contact details |

All tables: `created_at`, `updated_at` (trigger), UUID primary keys, indexes on slug, published and sort\_order.

### 3.4 Authorization model

- **Public (anon):** read rows where `published = true` on content tables. No access to `leads`, `lead_events`, `rate_limits`, `audit_log`, `profiles`.
- **Editor:** create and edit content tables, upload to storage. Read leads. Cannot delete leads or change roles.
- **Admin:** everything, including lead status, deletion, settings and roles.
- A `SECURITY DEFINER` function `is_admin()` and `is_editor_or_admin()` read the role from `profiles`. Policies call these functions.
- Lead creation happens only in a server action that validates input and writes with the server-side client. No anon insert policy exists on `leads`.
- Admin routes are protected twice: middleware redirects unauthenticated users, and every server action re-checks the session and role. Never rely on hiding UI.
- Storage: public bucket for published images only; private bucket for drafts and lead attachments, with signed URLs.

### 3.5 The conversion path as software

1. Visitor clicks any "Book a free discovery call" button, which goes to `/book`.
2. **Step 1 form (3 fields):** name, WhatsApp or email, biggest challenge (dropdown). Validated with Zod, protected by honeypot, minimum fill time and rate limit. Saved as a lead with status `new` and UTM data.
3. Server action returns a signed booking token and the page reveals the Cal.com embed, prefilled with name and contact.
4. After booking, the visitor lands on a confirmation view with the **optional Step 2** (industry, services, budget range, message), which updates the same lead.
5. Resend sends two emails: a notification to TSS with the lead summary, and a confirmation to the visitor with date, what to prepare and reschedule link.
6. A floating WhatsApp button (and mobile bottom bar) opens a prefilled chat as the second route to the same call.
7. GA4 events fire at each stage: `cta_click`, `form_start`, `form_complete`, `booking_opened`, `booking_confirmed`, `whatsapp_click`.

### 3.6 Design system

From your plan: Ink `#0E1B2C`, Paper `#F7F5F0`, Stone `#E7E3DA`, Slate `#3A4656`, Amber `#F2A23A` (used only for the booking button and one thin accent line), Teal `#1F8A70` (success and quick-win half of the roadmap). Headings Fraunces 600, body Inter 400/600, self-hosted through `next/font/local`, with Georgia and system sans fallbacks. Type scale: H1 34/56, H2 26/38, body 17/18, line height 1.6. Ink text on Amber buttons, never white. Corners 4 to 8 px, no heavy shadows. Motion: gentle fade on scroll only, and it must respect `prefers-reduced-motion`.

### 3.7 Security architecture

- Threats to model: spam and bot submissions, XSS through admin-entered content, privilege escalation, lead data leakage, broken RLS, secret exposure, and dependency vulnerabilities.
- Controls: Zod validation on all inputs, output escaping (render markdown through a sanitizer), CSP and security headers (HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors), RLS on every table, server-only secrets, honeypot plus rate limiting on forms, admin MFA if available, `npm audit` in CI, and Sentry scrubbing of personal data.
- Privacy: a privacy policy that matches what is actually collected, a cookie notice that blocks GA4 until consent, and a documented way to delete a lead on request. Review against Kenya's Data Protection Act requirements before launch. This is a checklist item for TSS, not legal advice from me.

### 3.8 Performance budget

First load under about 1 MB. Largest Contentful Paint under 2.5 s on a throttled mobile profile. Images in WebP or AVIF through `next/image`, each under about 150 KB. Only two font families and four weights. No auto-playing video. Client JavaScript limited to forms, the booking embed, the mobile CTA bar and scroll fades. Lighthouse mobile target: Performance 90+, Accessibility 100, Best Practices 95+, SEO 100.

### 3.9 Environments and operations

Three environments: local, Vercel preview (per pull request, connected to a separate Supabase staging project) and production. Migrations live in `supabase/migrations`, are reviewed, and run staging first. Environment variables are listed in `.env.example` with no real values. CI on GitHub Actions: install, lint, typecheck, unit tests, build, then Playwright on the preview. Rollback is a Vercel instant rollback; database changes must be backward compatible for one release. Backups: Supabase daily backups, plus a documented restore test.

## 4. Phase prompts for OpenCode

Paste each prompt as is. Phase 0 prompt also needs Sections 1 to 3 of this document available in the repo as `docs/PLAN.md`, so OpenCode can read them.

### Phase 0: Foundation and rulebook

```text
Act as a Software Architect, DevOps Engineer and Code Reviewer.

UNDERSTAND: Read docs/PLAN.md fully. Summarize back to me in under 200 words: the one action of the site, the audience, the stack, and the lifecycle you will follow. List any ambiguities or missing decisions.

PLAN: Propose the repo structure, branch strategy, CI pipeline, environment setup and the exact versions you will install (verify current stable versions from official docs first). Do not write code yet.

After I approve:
1. Create the Next.js App Router project with TypeScript strict, Tailwind 4, shadcn/ui, lucide-react, Motion, React Hook Form, Zod, Vitest, Playwright, ESLint and Prettier.
2. Create AGENTS.md from Section 2 of docs/PLAN.md, plus docs/decisions.md and docs/checkpoint.md.
3. Create .env.example, a GitHub Actions workflow (install, lint, typecheck, test, build) and a README with run instructions.
4. Add security headers in next.config and a /api/health route.

VERIFY: run lint, typecheck, test and build and show the output.
CHECKPOINT: update docs/checkpoint.md and commit as phase-0.
End with files changed, risks, and "Approve to continue?"
```

**Gate:** CI passes on GitHub, app runs locally, AGENTS.md is in the repo.

### Phase 1: Design system and layout shell

```text
Act as a UI/UX Engineer and Senior Full-Stack Engineer. Read AGENTS.md and docs/PLAN.md section 3.6.

PLAN first: list the design tokens, the components you will build, and the accessibility rules you will enforce. Wait for approval.

BUILD after approval:
1. Tailwind 4 theme tokens for the palette (Ink, Paper, Stone, Slate, Amber, Teal), spacing, radius and the type scale from the plan. Self-host Fraunces (600) and Inter (400, 600) with next/font/local and fallback stacks.
2. Layout shell: top nav (logo, Services, How We Work, Packages, Case Studies, Contact, and the Amber "Book a free discovery call" button), mobile menu, footer (WhatsApp, email, location, legal links), and a mobile bottom bar that always shows the booking button.
3. Reusable components: Button (primary Amber with Ink text, secondary, ghost), Container, Section (light and dark variants that alternate), Card, Badge (including "Sample project"), FadeIn (Motion, respects prefers-reduced-motion), Accordion for FAQs, and a SectionHeading.
4. A /styleguide route (noindex, dev only) showing every component.

Rules: mobile first, visible focus states, minimum 44px tap targets, contrast at least 4.5:1 for body text. Programmatically check the contrast of every colour pair used and report the ratios.

VERIFY: lint, typecheck, build, and a Playwright smoke test of nav and mobile menu at 375px and 1280px. Show a Lighthouse mobile result for the shell.
CHECKPOINT: update docs/checkpoint.md, commit as phase-1. Ask "Approve to continue?"
```

**Gate:** you review /styleguide on your Samsung S22 Plus and confirm it looks right.

### Phase 2: Database, auth and RLS

```text
Act as a Database Engineer and Application Security Engineer. Read AGENTS.md and docs/PLAN.md sections 3.3 and 3.4.

PLAN first: show the full SQL migration plan, the RLS policy for every table in a table (who can select, insert, update, delete), the profiles trigger, and the storage bucket policies. Wait for approval.

BUILD after approval:
1. Supabase migrations in supabase/migrations for all tables in the plan, with indexes, updated_at triggers and constraints (for example, testimonials cannot be published unless permission_confirmed is true).
2. is_admin() and is_editor_or_admin() SECURITY DEFINER functions with a fixed search_path.
3. RLS enabled on every table, default deny, policies exactly as in section 3.4. No anon insert on leads.
4. Storage buckets: public-media (published images) and private-files.
5. Supabase clients: a browser client, a server client using cookies, and a server-only admin client in a file that cannot be imported from client code (use the server-only package).
6. Seed script with the four packages, the three pillars and ten services, six FAQs, and two clearly labelled SAMPLE case studies. Use placeholder prices marked TODO. Do not invent results: sample results must say they are illustrative.
7. Generated TypeScript types from the schema.

TEST: write SQL or integration tests that prove: anon cannot read leads, anon sees only published rows, editor cannot delete leads or change roles, admin can. Show the results.

CHECKPOINT: commit as phase-2 and record the schema in docs/decisions.md. Ask "Approve to continue?"
```

**Gate:** RLS tests pass, and you confirm in the Supabase dashboard that RLS is on for every table.

### Phase 3: Public pages and content

```text
Act as a Senior Full-Stack Engineer and UI/UX Engineer. Read AGENTS.md, docs/PLAN.md and the TSS website plan copy.

PLAN first: map each route to its sections, data source and rendering mode, and list the copy you need from me. Wait for approval.

BUILD after approval, in this order:
1. Home with the nine sections in this order: hero (headline "Know your market, then build for it.", one Amber button, secondary link "See how it works", trust line about the method, no fake client numbers), the six-problem "does this sound like you?" strip, the research-and-build loop diagram (inline SVG), the two-horizon roadmap, four packages with starting prices, two case study cards, four-step process, FAQ, final call to action.
2. Services overview grouped into the three pillars, How we work, Packages, Case studies list and detail, About, Legal pages.
3. Content from the database through server components with ISR and revalidation tags. A visible "Sample project" badge on any case study where is_sample is true.
4. Per-page metadata with the Next.js Metadata API, Open Graph images, canonical URLs, and LocalBusiness plus Organization JSON-LD with the Kenya location.
5. Use next/image everywhere with explicit sizes and alt text. Keep images under about 150 KB.

Copy rules: plain language, outcome first, no jargon, no invented statistics, testimonials, logos or client names. Where copy is missing, insert a clearly marked [PLACEHOLDER] and list all placeholders at the end.

VERIFY: build, Lighthouse mobile on Home and Packages (report numbers), keyboard-only walk-through, and a check at 375, 768 and 1280px.
CHECKPOINT: commit as phase-3. Ask "Approve to continue?"
```

**Gate:** you read every page on your phone and fill the placeholders list.

### Phase 4: Conversion path (form, booking, WhatsApp, email)

```text
Act as a Backend Engineer, Application Security Engineer and QA Engineer. Read AGENTS.md and docs/PLAN.md section 3.5.

PLAN first: show the sequence diagram for /book, the Zod schemas, the rate-limit design, the email templates and the GA4 event list. Wait for approval.

BUILD after approval:
1. /book Step 1 form with React Hook Form and Zod (name, WhatsApp or email, biggest challenge). Server action re-validates, checks a honeypot field, a minimum fill time and a rate limit (hashed IP stored in rate_limits), then inserts the lead with the admin client and captures UTM parameters.
2. After Step 1, reveal the Cal.com embed prefilled with the visitor's name and contact. Booking URL comes from site_settings, not hard-coded.
3. Confirmation view with optional Step 2 (industry, services, budget range, message) that updates the same lead. Use a signed token so a visitor can only update their own lead.
4. Resend emails: notification to TSS and confirmation to the visitor with the date, what to prepare and the reschedule link. Plain, accessible HTML plus a text version. Failures must not lose the lead: save first, send second, log failures to Sentry.
5. Floating WhatsApp button and mobile bottom bar using a wa.me link with a prefilled message. Number from site_settings.
6. Cookie notice that blocks GA4 until consent. GA4 events: cta_click, form_start, form_complete, booking_opened, booking_confirmed, whatsapp_click.
7. Friendly error and empty states in plain language. Never show raw errors to visitors.

TEST: Vitest for schemas and rate limiting. Playwright E2E for the full path on a mobile viewport, including spam attempts (filled honeypot, too-fast submit, over-limit). Show results.

CHECKPOINT: commit as phase-4. Ask "Approve to continue?"
```

**Gate:** you complete a real test booking end to end and receive both emails.

### Phase 5: Admin dashboard

```text
Act as a Senior Full-Stack Engineer, Database Engineer and Application Security Engineer. Read AGENTS.md and docs/PLAN.md sections 3.3 and 3.4.

PLAN first: list admin screens, role permissions per screen and the audit log events. Wait for approval.

BUILD after approval, using shadcn/ui, React Hook Form and Zod:
1. Supabase Auth email and password login at /admin/login, middleware protection for /admin/*, and a session and role re-check inside every server action.
2. Dashboard home: leads this week, new leads awaiting contact, and the funnel numbers from lead data.
3. Leads: list with filters (status, challenge, date), detail view, status changes (new, contacted, call booked, call held, audit, won, lost), notes, and CSV export. Only admin can delete.
4. Content management for packages, services, case studies (with the sample toggle), testimonials (publish blocked without permission), FAQs and site settings. Image upload to Supabase Storage with type and size limits.
5. Every change written to audit_log. Revalidate the affected public pages after each save.
6. Role management for admins only.

Security checks to prove with tests: an editor cannot reach admin-only actions even by calling the server action directly, and an unauthenticated request to any admin action fails.

VERIFY: build, unit tests, Playwright admin flow. CHECKPOINT: commit as phase-5. Ask "Approve to continue?"
```

**Gate:** you create a case study from the dashboard and see it on the live preview.

### Phase 6: SEO, analytics and monitoring

```text
Act as a Search Optimization Specialist (acting as the Performance Engineer and DevOps Engineer). Read AGENTS.md and the TSS website plan.

PLAN first: show the title and description for each page, heading structure, ten target keywords with intent, and a plan for three launch articles that answer what customers search before buying (grants, automation and market research for Kenyan SMEs and NGOs). Wait for approval.

BUILD after approval:
1. Titles, descriptions, canonical URLs and one H1 per page. Dynamic sitemap.xml and robots.txt (admin and styleguide excluded).
2. Structured data: Organization, LocalBusiness, FAQPage, and Article for posts.
3. The Resources section (posts table, markdown rendered through a sanitizer) with the first article drafted for my review. Do not publish drafts.
4. Sentry for client and server with personal data scrubbing and source maps. GA4 with consent mode and the funnel events from Phase 4. Microsoft Clarity behind the same consent.
5. An uptime check on /api/health documented in the runbook.

VERIFY: Lighthouse SEO and accessibility on every public page, validate structured data, and trigger a test error to confirm it arrives in Sentry.
CHECKPOINT: commit as phase-6. Ask "Approve to continue?"
```

### Phase 7: Test and QA

```text
Act as a QA Engineer. Read AGENTS.md. Do not change features in this phase, only add tests and report defects.

1. Produce docs/test-plan.md covering every page, form, button, link, email and admin action, with expected results.
2. Vitest unit tests for schemas, utilities, rate limiter and permission helpers. Target at least 80 percent coverage on lib and server actions.
3. Playwright E2E: the booking path, WhatsApp link, cookie consent, mobile menu, admin login, content edit and lead status change, on Chromium plus mobile Chrome and WebKit viewports.
4. Accessibility checks with axe inside Playwright on every public page, plus keyboard-only and reduced-motion checks.
5. A broken-link crawl and a 404 and error page check.

Report a defect table (severity, steps to reproduce, expected, actual). Do not fix yet. Ask "Approve to move to security audit?"
```

### Phase 8: Security audit, fix and re-test

```text
Act as an Application Security Engineer. Read AGENTS.md and docs/PLAN.md section 3.7.

AUDIT (read only first):
1. Threat model table for this app (asset, threat, control, status).
2. RLS review: list every table and policy, then attempt cross-role access with test accounts and show results.
3. Review every server action and route handler for validation, authorization, rate limiting and error leakage.
4. Check that no secret or service-role key is reachable from client bundles (search the built output).
5. Review headers and CSP, cookie flags, markdown sanitization, file upload limits, dependency audit, and Sentry data scrubbing.

Output a findings table with severity (critical, high, medium, low), evidence and the proposed fix. Ask "Approve fixes?"

After approval: FIX all critical and high findings and agreed medium ones, add a regression test for each, RE-TEST, and show before and after. Commit as phase-8. Ask "Approve to continue?"
```

**Gate:** zero critical or high findings open.

### Phase 9: Performance and production review

```text
Act as a Performance Engineer and Code Reviewer. Read AGENTS.md and docs/PLAN.md section 3.8.

1. Measure first: Lighthouse mobile with throttling on Home, Packages, a case study, and Book. Analyze the bundle with the Next.js analyzer. Report page weight, LCP, CLS and INP against the budget.
2. Optimize only what misses the budget: image sizes and formats, font loading, third-party scripts (load GA4, Clarity and the booking embed late and only after consent or interaction), client component boundaries, caching and revalidation. Re-measure and show the improvement.
3. Production review checklist: all [PLACEHOLDER] items resolved, no TODO prices, no lorem ipsum, no fake claims, sample case studies still labelled, privacy policy matches the real data collected, 404 and error pages, favicon and social images, robots and sitemap correct, environment variables set in Vercel for production only, Sentry and GA4 using production IDs.
4. A full code review of the diff against main: dead code, naming, error handling, comments, and docs.

Output a go or no-go table. Ask "Approve for deployment?"
```

### Phase 10: Deploy and post-deployment verify

```text
Act as a DevOps Engineer. Read AGENTS.md.

PLAN first: list the deployment steps, the DNS records for techstrategysolutions.com, the production Supabase migration order, and the rollback plan. Wait for my approval.

After approval:
1. Apply migrations to the production Supabase project. Create the first admin user and confirm the role.
2. Configure Vercel production env vars, domain, HTTPS, and the www redirect. Set Resend domain verification (SPF, DKIM) so emails do not land in spam.
3. Deploy from main. Do not deploy anything not merged and approved.

POST-DEPLOYMENT VERIFY on the live URL:
- Real booking test end to end, both emails received, lead visible in admin.
- WhatsApp button opens the correct number.
- GA4 realtime shows the events, Sentry receives a test event, /api/health returns OK.
- Lighthouse mobile on the live site, and a check on a real phone over mobile data.
- Delete the test lead.

Write docs/runbook.md: how to deploy, roll back, restore the database, rotate keys, add an admin, and handle a deletion request. Commit as phase-10. Report the result in a table.
```

### Phase 11: Monthly upgrade plan (after launch)

```text
Act as a Growth Designer and Senior Full-Stack Engineer. Read AGENTS.md and the TSS website plan section 14.

Build a /admin/insights page showing, for a selectable month: visits, CTA clicks, form starts, form completions, calls booked, calls held, calls that became audits or paid work, and the biggest drop between stages. Lead-stage numbers come from the leads table; traffic numbers are entered manually or imported from GA4.

Then write docs/monthly-review.md containing: a 30-minute monthly review routine, three A/B tests to run first (hero headline, button wording, price visible or not on packages), the next page to add (the service most requested on discovery calls), a copy refresh schedule, and a one-page dashboard of what to track. Do not set numeric targets until one month of real data exists.
```

## 5. Quick reference

| Gate | Evidence you should see before saying "approved" |
| --- | --- |
| 0 | CI green, AGENTS.md committed |
| 1 | Styleguide looks right on your phone, contrast ratios reported |
| 2 | RLS tests pass, RLS on every table |
| 3 | Placeholder list filled, pages read on a phone |
| 4 | Real test booking works, both emails arrive |
| 5 | Role tests pass, content edits show on the site |
| 7 | Defect table reviewed |
| 8 | No critical or high findings open |
| 9 | Go or no-go table is all go |
| 10 | Live booking test passes, runbook written |

**Working tips for OpenCode:** keep one session per phase and start each with "Read AGENTS.md and docs/checkpoint.md". If the model starts coding before approval, stop it and repeat rule 1. Keep MiMo v2.5 on the build phases and consider a second model for the Phase 8 security review, since a different model catches different mistakes.
