-- Phase 3 lead operations: ownership, priority, follow-up dates, contact history,
-- separate contact/recruitment pipelines, staff notification opt-in, a transactional
-- email outbox and dashboard summaries. Server-only, like every other FORGE table.

-- 1. Ownership, priority and follow-up on every inbox record.
alter table public.forge_inquiries
  add column priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  add column assignee_id uuid references auth.users(id) on delete set null,
  add column follow_up_at timestamptz;
alter table public.forge_submissions
  add column priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  add column assignee_id uuid references auth.users(id) on delete set null,
  add column follow_up_at timestamptz;
create index forge_inquiries_assignee_idx on public.forge_inquiries (assignee_id) where state = 'submitted';
create index forge_inquiries_follow_up_idx on public.forge_inquiries (follow_up_at) where state = 'submitted';
create index forge_submissions_assignee_idx on public.forge_submissions (kind, assignee_id) where state = 'submitted';
create index forge_submissions_follow_up_idx on public.forge_submissions (kind, follow_up_at) where state = 'submitted';

-- 2. Separate recruitment pipeline. Hiring outcomes are only ever set by staff.
-- Existing (synthetic) applications are mapped onto the nearest new stage.
alter table public.forge_submissions drop constraint if exists forge_submissions_status_check;
update public.forge_submissions set status = case status
  when 'reviewing' then 'screening' when 'replied' then 'screening' when 'closed' then 'not_selected' else status end
where kind = 'career';
alter table public.forge_submissions add constraint forge_submissions_status_check check (
  (kind = 'contact' and status in ('new','reviewing','replied','closed'))
  or (kind = 'career' and status in ('new','screening','interview','offer','hired','not_selected','withdrawn'))
);

-- 3. Append-only contact history. Staff cannot edit or delete entries.
create table public.forge_record_activity (
  id uuid primary key default gen_random_uuid(),
  record_type text not null check (record_type in ('inquiry','contact','career')),
  record_id uuid not null,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('note','call','email','meeting')),
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index forge_record_activity_record_idx on public.forge_record_activity (record_type, record_id, created_at desc);
alter table public.forge_record_activity enable row level security;
revoke all on public.forge_record_activity from public, anon, authenticated, service_role;
grant select, insert on public.forge_record_activity to service_role;
create index forge_staff_audit_target_idx on public.forge_staff_audit (target_id, created_at desc);

-- 4. Audit ownership/priority/follow-up changes together with status and notes.
create or replace function forge_private.audit_inbox_change()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
 if new.updated_by is not null and (new.status is distinct from old.status or new.staff_notes is distinct from old.staff_notes
   or new.priority is distinct from old.priority or new.assignee_id is distinct from old.assignee_id or new.follow_up_at is distinct from old.follow_up_at) then
   insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
   values(new.updated_by,'record_updated',tg_table_name,new.id,jsonb_build_object(
     'previous_status',old.status,'status',new.status,'notes_changed',new.staff_notes is distinct from old.staff_notes,
     'previous_priority',old.priority,'priority',new.priority,'assignee_changed',new.assignee_id is distinct from old.assignee_id,
     'follow_up_changed',new.follow_up_at is distinct from old.follow_up_at));
 end if;
 return new;
end;
$$;

-- 5. Staff notification opt-in, managed by administrators and shown in the directory.
alter table public.forge_staff add column notify boolean not null default false;
drop function if exists public.forge_staff_directory();
drop function if exists forge_private.staff_directory();
create function forge_private.staff_directory()
returns table(user_id uuid,email text,role text,active boolean,created_at timestamptz,confirmed boolean,notify boolean)
language sql stable security definer set search_path = '' as $$
  select s.user_id,u.email::text,s.role,s.active,s.created_at,u.email_confirmed_at is not null,s.notify
  from public.forge_staff s join auth.users u on u.id=s.user_id order by s.created_at,s.user_id;
$$;
revoke all on function forge_private.staff_directory() from public, anon, authenticated;
grant execute on function forge_private.staff_directory() to service_role;
create function public.forge_staff_directory()
returns table(user_id uuid,email text,role text,active boolean,created_at timestamptz,confirmed boolean,notify boolean)
language sql stable security invoker set search_path = '' as $$ select * from forge_private.staff_directory(); $$;
revoke all on function public.forge_staff_directory() from public, anon, authenticated;
grant execute on function public.forge_staff_directory() to service_role;

create or replace function public.forge_set_staff_notify(p_actor uuid,p_target uuid,p_notify boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if not exists(select 1 from public.forge_staff where user_id=p_actor and active and role='admin')
    or not exists(select 1 from public.forge_staff where user_id=p_target) then return false; end if;
  update public.forge_staff set notify=p_notify where user_id=p_target and notify is distinct from p_notify;
  if found then
    insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
    values(p_actor,'staff_notifications_changed','staff',p_target,jsonb_build_object('notify',p_notify));
  end if;
  return true;
end;
$$;
revoke all on function public.forge_set_staff_notify(uuid,uuid,boolean) from public, anon, authenticated;
grant execute on function public.forge_set_staff_notify(uuid,uuid,boolean) to service_role;

-- 6. Transactional email outbox. Messages carry only a reference number; the
-- recipient address is erased once delivered or abandoned.
create table public.forge_email_outbox (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique check (length(dedupe_key) between 1 and 200),
  template text not null check (template in ('submitter_confirmation','staff_notification')),
  locale text not null check (locale in ('hu','en')),
  recipient text check (recipient is null or length(recipient) between 3 and 254),
  record_type text not null check (record_type in ('inquiry','contact','career')),
  record_id uuid not null,
  reference text not null,
  status text not null default 'pending' check (status in ('pending','sending','sent','dead')),
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  locked_until timestamptz,
  last_error text check (last_error is null or length(last_error) <= 80),
  provider_message_id text check (provider_message_id is null or length(provider_message_id) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz,
  check (status in ('sent','dead') or recipient is not null)
);
create index forge_email_outbox_due_idx on public.forge_email_outbox (next_attempt_at) where status in ('pending','sending');
alter table public.forge_email_outbox enable row level security;
revoke all on public.forge_email_outbox from public, anon, authenticated, service_role;
grant select on public.forge_email_outbox to service_role;

-- Reads staff email addresses from Auth, so it is a narrow private definer function.
create or replace function forge_private.enqueue_record_emails(p_record_type text,p_record_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare r record; staff_roles text[]; n integer := 0; added integer;
begin
  if p_record_type = 'inquiry' then
    select i.reference,i.locale,i.payload->'contact'->>'email' as email into r
      from public.forge_inquiries i where i.id=p_record_id and i.state='submitted';
    staff_roles := array['admin','sales','engineering','viewer'];
  elsif p_record_type in ('contact','career') then
    select s.reference,s.locale,s.payload->>'email' as email into r
      from public.forge_submissions s where s.id=p_record_id and s.kind=p_record_type and s.state='submitted';
    staff_roles := case p_record_type when 'contact' then array['admin','sales','viewer'] else array['admin','hr'] end;
  else return 0; end if;
  if not found then return 0; end if;
  if r.email is not null and length(r.email) between 3 and 254 then
    insert into public.forge_email_outbox(dedupe_key,template,locale,recipient,record_type,record_id,reference)
    values('confirm:'||p_record_id,'submitter_confirmation',r.locale,r.email,p_record_type,p_record_id,r.reference)
    on conflict (dedupe_key) do nothing;
    get diagnostics added = row_count; n := n + added;
  end if;
  insert into public.forge_email_outbox(dedupe_key,template,locale,recipient,record_type,record_id,reference)
  select 'notify:'||p_record_id||':'||s.user_id,'staff_notification',r.locale,u.email,p_record_type,p_record_id,r.reference
  from public.forge_staff s join auth.users u on u.id=s.user_id
  where s.active and s.notify and s.role = any(staff_roles) and u.email_confirmed_at is not null and u.email is not null
  on conflict (dedupe_key) do nothing;
  get diagnostics added = row_count;
  return n + added;
end;
$$;
revoke all on function forge_private.enqueue_record_emails(text,uuid) from public, anon, authenticated;
grant execute on function forge_private.enqueue_record_emails(text,uuid) to service_role;
create or replace function public.forge_enqueue_record_emails(p_record_type text,p_record_id uuid)
returns integer language sql security invoker set search_path = '' as $$ select forge_private.enqueue_record_emails(p_record_type,p_record_id); $$;
revoke all on function public.forge_enqueue_record_emails(text,uuid) from public, anon, authenticated;
grant execute on function public.forge_enqueue_record_emails(text,uuid) to service_role;

-- Lease due messages atomically; a crashed worker's lease expires and the message is retried.
create or replace function forge_private.claim_outbox(p_limit integer,p_lease_seconds integer)
returns setof public.forge_email_outbox language plpgsql security definer set search_path = '' as $$
begin
  return query
  update public.forge_email_outbox o set status='sending', attempts=o.attempts+1,
    locked_until=now()+make_interval(secs => greatest(30,least(p_lease_seconds,600))), updated_at=now()
  where o.id in (
    select id from public.forge_email_outbox
    where (status='pending' and next_attempt_at<=now()) or (status='sending' and locked_until<now())
    order by next_attempt_at, id limit greatest(1,least(p_limit,50)) for update skip locked
  ) returning o.*;
end;
$$;
revoke all on function forge_private.claim_outbox(integer,integer) from public, anon, authenticated;
grant execute on function forge_private.claim_outbox(integer,integer) to service_role;
create or replace function public.forge_claim_outbox(p_limit integer,p_lease_seconds integer)
returns setof public.forge_email_outbox language sql security invoker set search_path = '' as $$ select * from forge_private.claim_outbox(p_limit,p_lease_seconds); $$;
revoke all on function public.forge_claim_outbox(integer,integer) from public, anon, authenticated;
grant execute on function public.forge_claim_outbox(integer,integer) to service_role;

create or replace function forge_private.complete_outbox(p_id uuid,p_attempt integer,p_ok boolean,p_error text,p_message_id text,p_retry_seconds integer,p_max_attempts integer)
returns text language plpgsql security definer set search_path = '' as $$
declare result text;
begin
  update public.forge_email_outbox o set
    status = case when p_ok then 'sent' when o.attempts >= p_max_attempts then 'dead' else 'pending' end,
    recipient = case when p_ok or o.attempts >= p_max_attempts then null else o.recipient end,
    sent_at = case when p_ok then now() else o.sent_at end,
    provider_message_id = case when p_ok then left(p_message_id,300) else o.provider_message_id end,
    last_error = case when p_ok then null else left(coalesce(p_error,'send_failed'),80) end,
    next_attempt_at = case when p_ok then o.next_attempt_at else now()+make_interval(secs => greatest(30,least(p_retry_seconds,86400))) end,
    locked_until = null, updated_at = now()
  -- Only the lease holder (same attempt number) may complete the message.
  where o.id=p_id and o.status='sending' and o.attempts=p_attempt
  returning o.status into result;
  return result;
end;
$$;
revoke all on function forge_private.complete_outbox(uuid,integer,boolean,text,text,integer,integer) from public, anon, authenticated;
grant execute on function forge_private.complete_outbox(uuid,integer,boolean,text,text,integer,integer) to service_role;
create or replace function public.forge_complete_outbox(p_id uuid,p_attempt integer,p_ok boolean,p_error text,p_message_id text,p_retry_seconds integer,p_max_attempts integer)
returns text language sql security invoker set search_path = '' as $$ select forge_private.complete_outbox(p_id,p_attempt,p_ok,p_error,p_message_id,p_retry_seconds,p_max_attempts); $$;
revoke all on function public.forge_complete_outbox(uuid,integer,boolean,text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.forge_complete_outbox(uuid,integer,boolean,text,text,integer,integer) to service_role;

-- 7. Dashboard summaries: aggregate counts only, never personal data.
create or replace function public.forge_inbox_summary(p_area text)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare result jsonb; terminal text[];
begin
  if p_area = 'quotes' then
    terminal := array['won','lost'];
    select jsonb_build_object(
      'open', count(*) filter (where status <> all(terminal)),
      'new', count(*) filter (where status='new'),
      'overdue', count(*) filter (where status <> all(terminal) and follow_up_at < now()),
      'unassigned', count(*) filter (where status <> all(terminal) and assignee_id is null),
      'last7Days', count(*) filter (where submitted_at >= now()-interval '7 days'),
      'won', count(*) filter (where status='won'),
      'lost', count(*) filter (where status='lost'))
    into result from public.forge_inquiries where state='submitted';
  elsif p_area in ('contact','career') then
    terminal := case p_area when 'contact' then array['closed'] else array['hired','not_selected','withdrawn'] end;
    select jsonb_build_object(
      'open', count(*) filter (where status <> all(terminal)),
      'new', count(*) filter (where status='new'),
      'overdue', count(*) filter (where status <> all(terminal) and follow_up_at < now()),
      'unassigned', count(*) filter (where status <> all(terminal) and assignee_id is null),
      'last7Days', count(*) filter (where submitted_at >= now()-interval '7 days'))
    into result from public.forge_submissions where state='submitted' and kind=p_area;
  elsif p_area = 'email' then
    select jsonb_build_object(
      'pending', count(*) filter (where status in ('pending','sending')),
      'retrying', count(*) filter (where status='pending' and attempts>0),
      'dead', count(*) filter (where status='dead'),
      'sent7Days', count(*) filter (where status='sent' and sent_at >= now()-interval '7 days'))
    into result from public.forge_email_outbox;
  else return null; end if;
  return result;
end;
$$;
revoke all on function public.forge_inbox_summary(text) from public, anon, authenticated;
grant execute on function public.forge_inbox_summary(text) to service_role;
