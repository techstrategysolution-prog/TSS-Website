# TSS Website — Implementation Instructions and Project Plan

**Project:** Tech Strategy Solution (TSS)  
**Objective:** Improve and complete the existing TSS website while preserving its current design, working features, architecture and functionality.

> **Status (2026-12-15):** Adopted as the operative implementation document by the project owner.
> It supersedes `docs/PLAN.md` where they conflict (Cal.com, `leads` table, phase numbering,
> `/contact`). `docs/PLAN.md` remains the reference for the design system (§3.6), security
> architecture (§3.7), performance budget (§3.8) and the content/SEO phases not yet scheduled.
> Reconciled decisions: see `docs/decisions.md`; current state: `docs/checkpoint.md`.

Act as a senior full-stack Next.js engineer, Supabase architect and UI/UX engineer. First inspect the existing repository, understand its architecture and identify completed features before making changes.

## 1. Critical implementation rule

**Preserve the existing working application.**

- Do not redesign the entire website.
- Do not remove existing features or working components.
- Do not replace working implementations unnecessarily.
- Maintain existing typography, spacing, colors, responsiveness and visual identity.
- Make targeted improvements that fit the current design system.
- Reuse existing components and utilities wherever possible.
- Do not introduce unnecessary dependencies.
- Fix existing issues only when they affect the requested implementation.

Before coding, inspect the project structure, package configuration, routes, Supabase schema, authentication, existing components and project documentation.

## 2. Brand identity and site configuration

Business name: **Tech Strategy Solution (TSS)**

Use a temporary text-based logo:

- Text: `TSS`
- Font: Inter
- Font weight: 600
- Preserve the existing logo dimensions and navbar alignment.
- Build a reusable `Logo` component that can later accept an SVG without changing the surrounding layout.

Use the following brand configuration in:

`src/config/site.ts`

```ts
export const siteConfig = {
  name: "TSS",
  fullName: "Tech Strategy Solution",
  contact: {
    whatsapp: "+254714965716",
    whatsappUrl: "https://wa.me/254714965716",
    email: "techstrategysolution@gmail.com",
    location: "Kitengela, Kajiado, Kenya",
  },
};
```

Centralize contact details and other reusable business information. Avoid duplicating contact details across components.

## 3. Contact page — Phase 3

Create a dedicated `/contact` page.

It must include:
- Professional contact introduction.
- Contact inquiry form.
- Name, email, phone number, service of interest and message fields.
- WhatsApp contact link.
- Business email.
- Business location.
- Clear success, validation and error states.
- Responsive mobile-first layout.

The Contact page must work independently.

**Important:** Do not redirect `/contact` to `/book`. General inquiries and appointment requests are separate workflows.

Store inquiries in Supabase and notify the administrator using Resend when configured.

## 4. Native booking-request system

Do not use Cal.com or another external booking platform as a dependency.

Build a native booking-request system using:

- Next.js App Router.
- TypeScript.
- Supabase PostgreSQL.
- Supabase Auth for administration.
- Zod for validation.
- Resend for optional email notifications.

Create a dedicated `/book` page.

### Visitor booking workflow

Visitors should be able to:

1. Browse available services.
2. Select their preferred service.
3. Choose a preferred appointment date.
4. Select a preferred time.
5. Enter their full name.
6. Enter their email address.
7. Enter their phone number.
8. Add project details or additional notes.
9. Submit the booking request.
10. Receive a clear submission confirmation.

The form must validate all required fields and provide helpful error messages.

A visitor submitting a booking request must not need an administrator account.

### Booking status

Use the following statuses:

- `pending`
- `approved`
- `rescheduled`
- `rejected`

### Administrator workflow

Create or extend the existing admin dashboard to allow authorized administrators to:

- View all booking requests.
- Filter requests by status.
- View complete booking details.
- Approve requests.
- Reschedule appointments.
- Reject requests.
- Add internal administrative notes.
- View the original preferred date and time.
- Record the confirmed appointment date and time.

Record status changes and timestamps appropriately.

## 5. Supabase database design

Create database migrations for the booking and inquiry modules.

Suggested tables:

### `booking_requests`

Include:

- `id`
- `service_id` or service identifier
- `full_name`
- `email`
- `phone`
- `preferred_date`
- `preferred_time`
- `confirmed_date`
- `confirmed_time`
- `message`
- `status`
- `admin_notes`
- `created_at`
- `updated_at`
- `reviewed_at`
- `reviewed_by`

### `contact_inquiries`

Include:

- `id`
- `full_name`
- `email`
- `phone`
- `service`
- `message`
- `status`
- `created_at`
- `updated_at`

Adapt the schema to the existing database where appropriate. Avoid creating duplicate tables or incompatible relationships.

## 6. Security requirements

Security is mandatory.

- Validate all submitted data with Zod.
- Perform authorization on the server.
- Use Supabase Auth for administrator access.
- Apply Row Level Security to all relevant tables.
- Prevent anonymous visitors from reading booking or inquiry records.
- Allow public visitors to submit requests through a secure server-side operation.
- Only authorized administrators may read, update, approve, reschedule or reject requests.
- Never expose Supabase service-role keys in browser code.
- Keep sensitive environment variables server-side.
- Validate and sanitize user input.
- Protect server actions and route handlers.
- Do not trust client-side role checks as authorization.

Use secure server-side database operations consistent with the existing Supabase architecture.

## 7. Email notifications with Resend

Integrate Resend as an optional notification provider.

When configured:

- Notify the administrator when a new booking request arrives.
- Notify the administrator when a new contact inquiry arrives.
- Send a booking confirmation or status-update email when an administrator approves, reschedules or rejects a request.
- Use professional branded email templates.

Important reliability requirement:

**Email delivery failure must never prevent a valid booking or inquiry from being saved.**

Save the database record first. Handle email delivery separately, log failures safely and allow the user submission to succeed even when Resend is temporarily unavailable.

Use environment variables for Resend configuration. Do not hardcode API keys.

## 8. User interface and experience

Maintain the existing TSS visual identity.

Ensure:

- Consistent typography and spacing.
- Responsive desktop, tablet and mobile layouts.
- Accessible form labels.
- Clear validation feedback.
- Loading indicators during submission.
- Success and error notifications.
- Consistent buttons and form controls.
- Professional empty states in the admin dashboard.
- No broken navigation or dead buttons.

Reuse existing design components before creating new ones.

## 9. Project plan and phases

Update the existing project plan and implementation documentation.

### Phase 1 — Repository and architecture audit
- Inspect the existing application.
- Document completed features.
- Identify missing functionality.
- Identify security and database gaps.
- Preserve all working features.

### Phase 2 — Brand and shared configuration
- Implement reusable TSS text logo.
- Centralize business information in `src/config/site.ts`.
- Update shared footer and navbar where necessary.
- Preserve the existing design.

### Phase 3 — Contact and booking modules
- Build `/contact`.
- Build `/book`.
- Implement booking and inquiry forms.
- Add Supabase database migrations.
- Implement secure submission operations.
- Integrate optional Resend notifications.

### Phase 4 — Administration
- Integrate booking management into the existing dashboard.
- Implement approval, rescheduling and rejection.
- Add inquiry management.
- Enforce server-side authorization.

### Phase 5 — Testing and production readiness
- Test all forms.
- Test database persistence.
- Test RLS policies.
- Test unauthorized access.
- Test administrator workflows.
- Test notification failure handling.
- Test mobile responsiveness.
- Run all existing project quality checks.

## 10. Acceptance criteria

The implementation is complete only when all the following conditions are satisfied.

### Contact
- [ ] `/contact` loads independently.
- [ ] Contact form validates correctly.
- [ ] Inquiries are saved in Supabase.
- [ ] WhatsApp, email and location display correctly.
- [ ] Email notification failures do not lose inquiries.

### Booking
- [ ] `/book` loads independently.
- [ ] Visitors can select a service.
- [ ] Visitors can submit preferred dates and times.
- [ ] Booking requests persist in Supabase.
- [ ] Visitors do not need administrator accounts.
- [ ] Booking confirmation appears after successful submission.

### Administration
- [ ] Admin authentication works.
- [ ] Unauthorized visitors cannot access booking records.
- [ ] Admins can view booking requests.
- [ ] Admins can approve, reschedule and reject requests.
- [ ] Booking status changes persist correctly.
- [ ] Admin notes and confirmed appointment details are saved.

### Security
- [ ] Zod validation is applied.
- [ ] RLS policies are tested.
- [ ] Server-side authorization is enforced.
- [ ] Service-role keys remain private.
- [ ] Public users cannot read private records.

### Notifications
- [ ] Resend works when configured.
- [ ] Email delivery failures are logged.
- [ ] Database submissions succeed independently of email delivery.

### Quality
- [ ] Existing functionality remains intact.
- [ ] No broken routes or navigation.
- [ ] No TypeScript errors.
- [ ] Linting passes.
- [ ] Formatting checks pass.
- [ ] Production build succeeds.
- [ ] Existing tests pass.
- [ ] New booking and inquiry tests pass.

## 11. Required final deliverables

When implementation is complete, provide:

1. Summary of changes.
2. Updated project plan.
3. List of new and modified files.
4. Database migrations created.
5. RLS policies implemented.
6. Environment variables required.
7. Testing results.
8. Any manual Supabase or Resend setup still required.
9. Any outstanding issues preventing production deployment.

## Final instruction

Work incrementally. Audit first, implement in phases, test after each phase and preserve existing functionality.

Do not claim a feature is complete unless it has been implemented and verified. If a requirement conflicts with the existing architecture, explain the conflict and propose the safest compatible implementation before making destructive changes.
