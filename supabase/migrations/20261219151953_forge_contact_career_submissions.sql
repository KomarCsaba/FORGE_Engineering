create table public.forge_submissions (
  id uuid primary key,
  reference text not null unique,
  kind text not null check (kind in ('contact', 'career')),
  locale text not null check (locale in ('hu', 'en')),
  state text not null default 'draft' check (state in ('draft', 'submitted')),
  status text not null default 'new' check (status in ('new', 'reviewing', 'replied', 'closed')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  documents jsonb not null default '[]'::jsonb check (jsonb_typeof(documents) = 'array'),
  token_hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  acknowledged_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  staff_notes text not null default ''
);
create index forge_submissions_queue_idx on public.forge_submissions (kind, state, status, submitted_at desc);
create index forge_submissions_expiry_idx on public.forge_submissions (expires_at) where state = 'draft';
alter table public.forge_submissions enable row level security;
revoke all on public.forge_submissions from public, anon, authenticated;
grant select, insert, update, delete on public.forge_submissions to service_role;
