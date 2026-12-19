-- Add least-privilege staff permissions without changing public data access.
alter table public.forge_staff add column role text not null default 'viewer'
  check (role in ('admin','sales','engineering','hr','editor','viewer'));
-- Bootstrap the earliest active staff member as administrator. Fresh installs
-- with no staff must provision their first administrator explicitly.
update public.forge_staff set role = 'admin' where user_id = (
  select user_id from public.forge_staff where active order by created_at, user_id limit 1
);

create table public.forge_staff_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index forge_staff_sessions_user_idx on public.forge_staff_sessions(user_id, expires_at);
alter table public.forge_staff_sessions enable row level security;
revoke all on public.forge_staff_sessions from public, anon, authenticated;
grant select,insert,update on public.forge_staff_sessions to service_role;

create table public.forge_staff_audit (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check(length(action) between 1 and 80),
  target_type text not null check(length(target_type) between 1 and 80),
  target_id uuid,
  detail jsonb not null default '{}'::jsonb check(jsonb_typeof(detail) = 'object'),
  created_at timestamptz not null default now()
);
create index forge_staff_audit_time_idx on public.forge_staff_audit(created_at desc, id desc);
alter table public.forge_staff_audit enable row level security;
revoke all on public.forge_staff_audit from public, anon, authenticated, service_role;
grant select,insert on public.forge_staff_audit to service_role;

-- Narrow private definer functions avoid granting direct read access to Auth
-- tables. Public Data API wrappers are invoker functions with service-only grants.
create schema if not exists forge_private;
revoke all on schema forge_private from public, anon, authenticated;
grant usage on schema forge_private to service_role;
create or replace function forge_private.auth_session_exists(p_user uuid,p_session uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from auth.sessions s where s.id=p_session and s.user_id=p_user and (s.not_after is null or s.not_after>now()));
$$;
revoke all on function forge_private.auth_session_exists(uuid,uuid) from public, anon, authenticated;
grant execute on function forge_private.auth_session_exists(uuid,uuid) to service_role;

create or replace function public.forge_check_staff_session(p_user uuid,p_session uuid,p_register boolean,p_expires timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if not exists(select 1 from public.forge_staff where user_id=p_user and active)
     or not forge_private.auth_session_exists(p_user,p_session) then return false; end if;
  if p_register then
    insert into public.forge_staff_sessions(session_id,user_id,expires_at)
      values(p_session,p_user,least(p_expires,now()+interval '1 hour'))
      on conflict(session_id) do nothing;
  end if;
  return exists(select 1 from public.forge_staff_sessions where session_id=p_session and user_id=p_user and revoked_at is null and expires_at>now());
end;
$$;
revoke all on function public.forge_check_staff_session(uuid,uuid,boolean,timestamptz) from public, anon, authenticated;
grant execute on function public.forge_check_staff_session(uuid,uuid,boolean,timestamptz) to service_role;

create or replace function forge_private.staff_directory()
returns table(user_id uuid,email text,role text,active boolean,created_at timestamptz,confirmed boolean)
language sql stable security definer set search_path = '' as $$
  select s.user_id,u.email::text,s.role,s.active,s.created_at,u.email_confirmed_at is not null
  from public.forge_staff s join auth.users u on u.id=s.user_id order by s.created_at,s.user_id;
$$;
revoke all on function forge_private.staff_directory() from public, anon, authenticated;
grant execute on function forge_private.staff_directory() to service_role;
create or replace function public.forge_staff_directory()
returns table(user_id uuid,email text,role text,active boolean,created_at timestamptz,confirmed boolean)
language sql stable security invoker set search_path = '' as $$ select * from forge_private.staff_directory(); $$;
revoke all on function public.forge_staff_directory() from public, anon, authenticated;
grant execute on function public.forge_staff_directory() to service_role;

-- Serialize changes, require another administrator to change an account,
-- and revoke every prior app session on privilege/deactivation changes.
create or replace function public.forge_change_staff(p_actor uuid,p_target uuid,p_role text,p_active boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare previous public.forge_staff%rowtype;
begin
  perform pg_advisory_xact_lock(208419822);
  if p_actor=p_target or not exists(select 1 from public.forge_staff where user_id=p_actor and active and role='admin') then return false; end if;
  select * into previous from public.forge_staff where user_id=p_target for update;
  if not found or p_role not in ('admin','sales','engineering','hr','editor','viewer') then return false; end if;
  if previous.role=p_role and previous.active=p_active then return true; end if;
  update public.forge_staff set role=p_role,active=p_active where user_id=p_target;
  update public.forge_staff_sessions set revoked_at=now() where user_id=p_target and revoked_at is null;
  insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
  values(p_actor,'staff_changed','staff',p_target,jsonb_build_object('previous_role',previous.role,'role',p_role,'previous_active',previous.active,'active',p_active));
  return true;
end;
$$;
revoke all on function public.forge_change_staff(uuid,uuid,text,boolean) from public, anon, authenticated;
grant execute on function public.forge_change_staff(uuid,uuid,text,boolean) to service_role;

-- Audit state/notes changes atomically with the record update. Never store notes,
-- submitted payloads, document URLs, authentication tokens or passwords in logs.
create or replace function forge_private.audit_inbox_change()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
 if new.updated_by is not null and (new.status is distinct from old.status or new.staff_notes is distinct from old.staff_notes) then
   insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
   values(new.updated_by,'record_updated',tg_table_name,new.id,jsonb_build_object('previous_status',old.status,'status',new.status,'notes_changed',new.staff_notes is distinct from old.staff_notes));
 end if;
 return new;
end;
$$;
revoke all on function forge_private.audit_inbox_change() from public, anon, authenticated;
grant execute on function forge_private.audit_inbox_change() to service_role;
create trigger forge_inquiry_audit after update on public.forge_inquiries for each row execute function forge_private.audit_inbox_change();
create trigger forge_submission_audit after update on public.forge_submissions for each row execute function forge_private.audit_inbox_change();

create or replace function public.forge_add_staff(p_actor uuid,p_target uuid,p_role text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(208419822);
  if not exists(select 1 from public.forge_staff where user_id=p_actor and active and role='admin')
    or exists(select 1 from public.forge_staff where user_id=p_target)
    or p_role not in ('admin','sales','engineering','hr','editor','viewer') then return false; end if;
  insert into public.forge_staff(user_id,role,active) values(p_target,p_role,true);
  insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
    values(p_actor,'staff_invited','staff',p_target,jsonb_build_object('role',p_role));
  return true;
end;
$$;
revoke all on function public.forge_add_staff(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.forge_add_staff(uuid,uuid,text) to service_role;

create table public.forge_staff_recoveries (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now()
);
alter table public.forge_staff_recoveries enable row level security;
revoke all on public.forge_staff_recoveries from public,anon,authenticated;
grant select,insert on public.forge_staff_recoveries to service_role;
create or replace function public.forge_claim_staff_recovery(p_user uuid,p_session uuid)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if not exists(select 1 from public.forge_staff where user_id=p_user and active)
    or not forge_private.auth_session_exists(p_user,p_session) then return false; end if;
  insert into public.forge_staff_recoveries(session_id,user_id) values(p_session,p_user) on conflict do nothing;
  return found;
end;
$$;
revoke all on function public.forge_claim_staff_recovery(uuid,uuid) from public,anon,authenticated;
grant execute on function public.forge_claim_staff_recovery(uuid,uuid) to service_role;
