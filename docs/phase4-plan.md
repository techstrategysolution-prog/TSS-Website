# Phase 4 Plan — Administration

**Status:** DRAFT — awaiting owner approval  
**Branch:** `phase-4` (to be created from `phase-3` at `3a44452`)  
**Prerequisites:** Phase 3 + catalogue task complete, CI green on `phase-3`

---

## Scope (from IMPLEMENTATION.md §9, §10, checkpoint)

1. **Supabase Auth — admin login**
   - `/admin/login` page (email/password)
   - Protect `/admin/*` routes via middleware + server-side checks
   - Session handling (SSR-friendly with `@supabase/ssr`)
   - Logout action

2. **Admin Dashboard** (`/admin`)
   - **Bookings tab**: list with status filter, pagination, detail drawer
     - Actions: Approve, Reschedule (pick confirmed date/time), Reject, Add internal notes
     - Persist `status`, `confirmed_date`, `confirmed_time`, `admin_notes`, `reviewed_at`, `reviewed_by`
   - **Inquiries tab**: list with status filter, detail drawer
     - Actions: Update status (`new` → `read` → `replied` / `archived`)
   - **Services tab**: CRUD over the 10 seeded catalogue rows
     - Columns: `slug`, `name`, `summary`, `sort_order`, `is_published`
     - No schema change — edit existing rows

3. **Server Actions (admin-only, service-role)**
   - `getBookings(filters)` — paginated, filtered, with service join
   - `updateBookingStatus(id, status, confirmedDate?, confirmedTime?, notes?)`
   - `getInquiries(filters)`
   - `updateInquiryStatus(id, status)`
   - `createService / updateService / deleteService` (service CRUD)
   - All behind `requireAdmin()` guard (session + role check)

4. **Email Notifications (Resend)**
   - Visitor status emails: approved, rescheduled, rejected
   - Admin new-booking / new-inquiry emails (already in booking/contact actions; verify)
   - Save-first, send-second (never lose DB write)

5. **Database**
   - Migration: `site_settings` table (key/value, for future config)
   - RLS: add policies so authenticated admins can read `booking_requests` / `contact_inquiries` via public client (optional — current pattern uses service-role in server actions; keep for defense in depth)
   - No change to `services` schema (already has all needed columns)

6. **Tests & Verification**
   - Unit: admin actions, auth guards, Zod schemas
   - E2E: login flow, booking approve/reschedule/reject, inquiry status change, service CRUD
   - RLS probes: anon cannot read bookings/inquiries; authenticated admin can (if policies added)

---

## Technical Decisions (to be recorded in `docs/decisions.md`)

| Decision                                                                   | Rationale                                                                                                       |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Auth: Supabase Auth (email/password)**                                   | Already in stack; no extra deps; MFA can be added later via Supabase dashboard                                  |
| **Admin role: `app_metadata.role === 'admin'`**                            | Standard Supabase pattern; set via SQL or dashboard; checked in middleware + server actions                     |
| **Session: `@supabase/ssr` with cookie-based session**                     | SSR-compatible; works in Server Components, middleware, and server actions                                      |
| **Middleware: protect `/admin/*`**                                         | Single place to redirect unauthenticated users to `/admin/login`                                                |
| **Admin actions: service-role client (existing pattern)**                  | Consistent with Phase 3; bypasses RLS safely; no policy proliferation                                           |
| **RLS for admin reads: add `authenticated` policies for defense in depth** | Allows future dashboard components to use public client if desired; current server actions stay on service-role |
| **Service CRUD: edit the 10 seeded rows, no new slugs/ids**                | UUIDs are FK targets in `booking_requests`; stability required                                                  |
| **`site_settings` table: simple key/value**                                | Single source for future runtime config (email from, site name, etc.)                                           |

---

## New Files (planned)

```
src/
├── app/
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx                 # Login form (email/password)
│   │   ├── layout.tsx                   # Admin shell (sidebar, header, logout)
│   │   ├── page.tsx                     # Dashboard home → redirects to /admin/bookings
│   │   ├── bookings/
│   │   │   ├── page.tsx                 # List + filters + pagination
│   │   │   └── [id]/
│   │   │       └── page.tsx             # Detail + actions (approve/reschedule/reject/notes)
│   │   ├── inquiries/
│   │   │   ├── page.tsx                 # List + filters
│   │   │   └── [id]/
│   │   │       └── page.tsx             # Detail + status update
│   │   └── services/
│   │       ├── page.tsx                 # List + create/edit/delete
│   │       └── [id]/
│   │           └── page.tsx             # Edit form (or modal in list)
│   └── api/
│       └── auth/
│           └── callback/
│               └── route.ts             # Supabase Auth email confirmation callback (if needed)
├── components/
│   ├── admin/
│   │   ├── AdminSidebar.tsx
│   │   ├── BookingTable.tsx
│   │   ├── BookingDetailDrawer.tsx
│   │   ├── InquiryTable.tsx
│   │   ├── InquiryDetailDrawer.tsx
│   │   ├── ServiceTable.tsx
│   │   ├── ServiceForm.tsx
│   │   └── StatusBadge.tsx
│   └── auth/
│       └── LoginForm.tsx
├── lib/
│   ├── auth/
│   │   ├── server.ts                    # createServerClient (SSR), requireAdmin(), getUser()
│   │   ├── middleware.ts                # updateSession, protect /admin/*
│   │   └── types.ts                     # UserWithRole, AdminSession
│   ├── actions/
│   │   ├── admin-bookings.ts            # getBookings, updateBookingStatus
│   │   ├── admin-inquiries.ts           # getInquiries, updateInquiryStatus
│   │   └── admin-services.ts            # create/update/deleteService
│   └── email/
│       └── templates.ts                 # Visitor status emails (approved, rescheduled, rejected)
├── middleware.ts                        # Entry point → auth/middleware.ts
└── types/
    └── admin.ts                         # BookingWithService, Inquiry, ServiceRow types
```

---

## Database Migration (planned)

`supabase/migrations/20261216160000_admin_and_settings.sql`:

- `site_settings` table (key/value + description)
- RLS policies: `authenticated` role can SELECT/UPDATE `booking_requests` and `contact_inquiries` (defense in depth)
- Grant Data API exposure for new table

---

## Verification Checklist (from IMPLEMENTATION.md §10)

- [ ] Admin authentication works (login, session, logout)
- [ ] Unauthorized visitors cannot access `/admin/*` (redirect to login)
- [ ] Admins can view booking requests with filters
- [ ] Admins can approve, reschedule, reject bookings
- [ ] Booking status changes persist with timestamps and reviewer
- [ ] Admin notes and confirmed appointment details saved
- [ ] Admins can view and update inquiry statuses
- [ ] Service CRUD works over the 10 seeded rows
- [ ] Visitor status emails send (approved/rescheduled/rejected)
- [ ] Zod validation on all admin actions
- [ ] RLS tested: anon blocked, authenticated admin allowed (if policies added)
- [ ] Service-role keys remain server-only
- [ ] Lint, typecheck, format, unit tests, build, E2E all pass
- [ ] Production smoke: `/admin/login`, `/admin`, `/admin/bookings`, `/admin/inquiries`, `/admin/services` → 200 for admin, 302/401 for anon

---

## Risks & Mitigations

| Risk                                                   | Mitigation                                                                                                                                            |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase Auth SSR cookie handling breaks in middleware | Use `@supabase/ssr` exactly per docs; test login flow in dev + prod build                                                                             |
| Admin role not set on first user                       | Document: run SQL `update auth.users set raw_app_meta_data = jsonb_set(raw_app_meta_data, '{role}', '"admin"') where email = '...';` or use dashboard |
| Email delivery fails silently                          | Keep save-first pattern; log failures to console; add `email_log` table in Phase 5 if needed                                                          |
| Service CRUD breaks FK on `booking_requests`           | Disallow deleting services with existing bookings; soft-delete via `is_published = false` instead                                                     |
| Rate cap on admin actions                              | Admin actions use service-role (bypasses IP cap); only visitor-facing forms are capped                                                                |

---

## Dependencies

- No new npm packages (Supabase Auth via `@supabase/supabase-js` + `@supabase/ssr` already in `package.json`)
- Resend already integrated (optional, no-ops without key)

---

## Estimated Effort

- Auth + middleware: ~2h
- Admin shell + dashboard layout: ~2h
- Bookings management (list, detail, actions): ~3h
- Inquiries management: ~1.5h
- Service CRUD: ~1.5h
- Email templates + integration: ~1h
- Migration + RLS + verification: ~1h
- Tests (unit + E2E): ~2h
- **Total: ~14h**

---

## Next Steps After Approval

1. Create `phase-4` branch from `phase-3` (`3a44452`)
2. Implement in order: auth → middleware → admin shell → bookings → inquiries → services → emails → migration → tests
3. Run verification checklist after each major piece
4. Update `docs/decisions.md` and `docs/checkpoint.md`
5. Push, CI green, request Phase 5 gate approval

---

**Approve this plan to proceed?**
