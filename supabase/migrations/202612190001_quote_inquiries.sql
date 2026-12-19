-- Server-only inquiry data. Never grant the browser direct table access.
create table if not exists public.forge_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.forge_inquiries (
  id uuid primary key,
  reference text not null unique,
  locale text not null check (locale in ('hu', 'en')),
  state text not null default 'draft' check (state in ('draft', 'submitted')),
  status text not null default 'new' check (status in ('new', 'reviewing', 'consultation', 'proposal_sent', 'won', 'lost')),
  payload jsonb not null,
  documents jsonb not null default '[]'::jsonb,
  token_hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  acknowledged_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  staff_notes text not null default ''
);
create index if not exists forge_inquiries_queue_idx on public.forge_inquiries (state, status, submitted_at desc);
create index if not exists forge_inquiries_expiry_idx on public.forge_inquiries (expires_at) where state = 'draft';

create table if not exists public.forge_rate_limits (
  client_key text not null,
  bucket timestamptz not null,
  count integer not null check (count > 0),
  primary key (client_key, bucket)
);

-- A single atomic upsert keeps limits correct across serverless instances.
create or replace function public.forge_take_rate_limit(p_key text, p_limit integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  insert into public.forge_rate_limits (client_key, bucket, count)
  values (p_key, date_trunc('hour', now()), 1)
  on conflict (client_key, bucket) do update
  set count = public.forge_rate_limits.count + 1
  returning count into n;
  delete from public.forge_rate_limits where bucket < now() - interval '24 hours';
  return n <= p_limit;
end;
$$;

alter table public.forge_staff enable row level security;
alter table public.forge_inquiries enable row level security;
alter table public.forge_rate_limits enable row level security;
revoke all on public.forge_staff, public.forge_inquiries, public.forge_rate_limits from public, anon, authenticated;
revoke all on function public.forge_take_rate_limit(text, integer) from public, anon, authenticated;
grant select, insert, update, delete on public.forge_staff, public.forge_inquiries, public.forge_rate_limits to service_role;
grant execute on function public.forge_take_rate_limit(text, integer) to service_role;

-- Server-generated, non-overwriting signed upload URLs are the only public
-- upload capability. Staff downloads use short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit)
values ('forge-inquiry-documents', 'forge-inquiry-documents', false, 10485760)
on conflict (id) do update set public = false, file_size_limit = 10485760;

-- No storage.objects policies granting anonymous or authenticated access
-- are installed. Review other existing policies before using a shared project.
