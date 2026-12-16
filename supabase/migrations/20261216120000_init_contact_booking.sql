-- TSS Phase 3 — contact & booking modules (docs/IMPLEMENTATION.md §5)
-- Tables: services, booking_requests, contact_inquiries.
-- RLS: enabled on all three, default deny. services → anon SELECT (published only);
-- booking_requests / contact_inquiries have NO policies → only the service role
-- (used inside server actions) can read or write them.
-- Note: since 2026-10-30 new tables are not auto-exposed to the Data API;
-- exposure is granted explicitly at the end of this file.

-- ---------------------------------------------------------------------------
-- services — browsable by visitors on /book; managed via service role (P4+)
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- booking_requests — visitor requests; statuses per IMPLEMENTATION.md §4
-- ---------------------------------------------------------------------------
create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references public.services (id) on delete set null,
  full_name text not null check (length(full_name) between 2 and 100),
  email text not null check (length(email) <= 254),
  phone text not null check (length(phone) between 7 and 20),
  preferred_date date not null,
  preferred_time time not null,
  confirmed_date date,
  confirmed_time time,
  message text check (length(message) <= 2000),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rescheduled', 'rejected')),
  admin_notes text check (length(admin_notes) <= 2000),
  -- pseudonymous client identifier for server-side rate limiting (never the raw IP)
  ip_hash text,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- contact_inquiries — general /contact messages; status workflow owned by P4
-- ---------------------------------------------------------------------------
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(full_name) between 2 and 100),
  email text not null check (length(email) <= 254),
  phone text not null check (length(phone) between 7 and 20),
  service text,
  message text not null check (length(message) between 10 and 2000),
  status text not null default 'new',
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at ()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists booking_requests_set_updated_at on public.booking_requests;
create trigger booking_requests_set_updated_at
  before update on public.booking_requests
  for each row execute function public.set_updated_at ();

drop trigger if exists contact_inquiries_set_updated_at on public.contact_inquiries;
create trigger contact_inquiries_set_updated_at
  before update on public.contact_inquiries
  for each row execute function public.set_updated_at ();

-- ---------------------------------------------------------------------------
-- Indexes: listing/filters, FK join, and the per-IP rate-cap lookup
-- ---------------------------------------------------------------------------
create index if not exists booking_requests_created_at_idx
  on public.booking_requests (created_at desc);
create index if not exists booking_requests_status_idx
  on public.booking_requests (status);
create index if not exists booking_requests_service_id_idx
  on public.booking_requests (service_id);
create index if not exists booking_requests_rate_cap_idx
  on public.booking_requests (ip_hash, created_at desc);
create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);
create index if not exists contact_inquiries_rate_cap_idx
  on public.contact_inquiries (ip_hash, created_at desc);
create index if not exists services_published_idx
  on public.services (sort_order, name)
  where is_published;

-- ---------------------------------------------------------------------------
-- Row Level Security — default deny
-- ---------------------------------------------------------------------------
alter table public.services enable row level security;
alter table public.booking_requests enable row level security;
alter table public.contact_inquiries enable row level security;

-- Published services are public content (needed by /book). Writes have no
-- policy → denied for anon/authenticated; the service role bypasses RLS.
create policy "services_published_select"
  on public.services
  for select
  to anon, authenticated
  using (is_published);

-- booking_requests / contact_inquiries: intentionally NO policies.
-- Reads and writes happen only through server actions using the service role.

-- ---------------------------------------------------------------------------
-- Data API exposure (required since 2026-10-30 — new tables are not exposed
-- automatically). Exposure only makes the tables reachable through PostgREST;
-- RLS above still decides what each role may do.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.services to anon, authenticated, service_role;
grant all on public.booking_requests to service_role;
grant all on public.contact_inquiries to service_role;

-- ---------------------------------------------------------------------------
-- Seed: clearly-marked placeholder services (owner replaces via dashboard).
-- No invented business facts — names are literal placeholders (P3 plan Q2b).
-- ---------------------------------------------------------------------------
insert into public.services (slug, name, summary, sort_order, is_published)
values
  ('placeholder-1', '[PLACEHOLDER] Service 1', 'Replace this row with your real service in the Supabase dashboard.', 1, true),
  ('placeholder-2', '[PLACEHOLDER] Service 2', 'Replace this row with your real service in the Supabase dashboard.', 2, true),
  ('placeholder-3', '[PLACEHOLDER] Service 3', 'Replace this row with your real service in the Supabase dashboard.', 3, true)
on conflict (slug) do nothing;
