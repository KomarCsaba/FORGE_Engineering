-- Phase 7 content management: bilingual site content with drafts, publication, revision
-- history, slug redirects and a media library. Server-only, like every other FORGE table.
-- Every change goes through one of the functions below (security definer, callable only by
-- the server role, which cannot write these tables directly), which check the actor's role, write
-- the change, its revision and (for publication changes) a staff audit entry in one transaction.

-- 1. Publisher role: may edit and publish content. Editors may only edit drafts.
alter table public.forge_staff drop constraint forge_staff_role_check;
alter table public.forge_staff add constraint forge_staff_role_check
  check (role in ('admin','sales','engineering','hr','editor','publisher','viewer'));

create or replace function public.forge_change_staff(p_actor uuid,p_target uuid,p_role text,p_active boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare previous public.forge_staff%rowtype;
begin
  perform pg_advisory_xact_lock(208419822);
  if p_actor=p_target or not exists(select 1 from public.forge_staff where user_id=p_actor and active and role='admin') then return false; end if;
  select * into previous from public.forge_staff where user_id=p_target for update;
  if not found or p_role not in ('admin','sales','engineering','hr','editor','publisher','viewer') then return false; end if;
  if previous.role=p_role and previous.active=p_active then return true; end if;
  update public.forge_staff set role=p_role,active=p_active where user_id=p_target;
  update public.forge_staff_sessions set revoked_at=now() where user_id=p_target and revoked_at is null;
  insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
  values(p_actor,'staff_changed','staff',p_target,jsonb_build_object('previous_role',previous.role,'role',p_role,'previous_active',previous.active,'active',p_active));
  return true;
end;
$$;

create or replace function public.forge_add_staff(p_actor uuid,p_target uuid,p_role text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(208419822);
  if not exists(select 1 from public.forge_staff where user_id=p_actor and active and role='admin')
    or exists(select 1 from public.forge_staff where user_id=p_target)
    or p_role not in ('admin','sales','engineering','hr','editor','publisher','viewer') then return false; end if;
  insert into public.forge_staff(user_id,role,active) values(p_target,p_role,true);
  insert into public.forge_staff_audit(actor_id,action,target_type,target_id,detail)
    values(p_actor,'staff_invited','staff',p_target,jsonb_build_object('role',p_role));
  return true;
end;
$$;

-- 2. Content items: the draft being edited and the published copy visitors see.
create table public.forge_content (
  collection text not null check (collection in ('services','industries','projects','team','careers','articles','settings')),
  id text not null check (id ~ '^[a-z0-9][a-z0-9_-]{0,79}$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  position integer not null default 0,
  version integer not null default 1 check (version > 0),
  published_version integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  primary key (collection, id)
);
create unique index forge_content_draft_slug_idx on public.forge_content (collection, (draft->>'slug')) where draft ? 'slug';
create unique index forge_content_published_slug_idx on public.forge_content (collection, (published->>'slug')) where published ? 'slug';
create index forge_content_published_idx on public.forge_content (collection, position, id) where published is not null;

-- Append-only history: every saved, published, restored or deleted version.
create table public.forge_content_revisions (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  item_id text not null,
  version integer not null,
  action text not null check (action in ('created','saved','published','unpublished','restored','deleted','imported')),
  data jsonb not null,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index forge_content_revisions_item_idx on public.forge_content_revisions (collection, item_id, created_at desc);

-- Old addresses of renamed pages (paths without the /hu or /en prefix).
create table public.forge_content_redirects (
  from_path text primary key check (from_path ~ '^/[a-z0-9/_-]{1,200}$'),
  to_path text not null check (to_path ~ '^/[a-z0-9/_-]{1,200}$'),
  created_at timestamptz not null default now()
);

-- Media library. Files are public once used on the site; uploads need a server-signed URL.
create table public.forge_media (
  id uuid primary key,
  path text not null unique check (path ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'),
  content_type text not null check (content_type in ('image/jpeg','image/png','image/webp')),
  bytes integer not null check (bytes between 1 and 5242880),
  width integer check (width between 1 and 10000),
  height integer check (height between 1 and 10000),
  alt jsonb not null check (length(trim(alt->>'hu')) between 1 and 300 and length(trim(alt->>'en')) between 1 and 300),
  credit text not null check (length(trim(credit)) between 1 and 200),
  state text not null default 'pending' check (state in ('pending','ready')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index forge_media_created_idx on public.forge_media (created_at desc) where state = 'ready';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('forge-media', 'forge-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

alter table public.forge_content enable row level security;
alter table public.forge_content_revisions enable row level security;
alter table public.forge_content_redirects enable row level security;
alter table public.forge_media enable row level security;
revoke all on public.forge_content, public.forge_content_revisions, public.forge_content_redirects, public.forge_media from public, anon, authenticated, service_role;
-- Content and history change only through the functions below.
grant select on public.forge_content, public.forge_content_revisions, public.forge_content_redirects to service_role;
grant select, insert, update, delete on public.forge_media to service_role;

-- 3. Role checks shared by the content functions.
create or replace function public.forge_content_role(p_actor uuid)
returns text language sql stable security invoker set search_path = '' as $$
  select role from public.forge_staff where user_id = p_actor and active and role in ('admin','publisher','editor');
$$;

create or replace function public.forge_content_base(p_collection text)
returns text language sql immutable security invoker set search_path = '' as $$
  select case p_collection when 'projects' then '/projects/' when 'services' then '/services/' when 'articles' then '/insights/' end;
$$;

-- Save a draft. p_expected is the version the editor started from (null for a new item);
-- a mismatch means someone else saved in between, and nothing is overwritten.
create or replace function public.forge_content_save(p_actor uuid, p_collection text, p_id text, p_data jsonb, p_position integer, p_expected integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare cur public.forge_content%rowtype; next_version integer; act text;
begin
  if public.forge_content_role(p_actor) is null then raise exception 'content editor required' using errcode = '42501'; end if;
  select * into cur from public.forge_content where collection = p_collection and id = p_id for update;
  if not found then
    if p_expected is not null then raise exception 'content changed' using errcode = '40001'; end if;
    insert into public.forge_content (collection, id, draft, position, updated_by)
    values (p_collection, p_id, p_data, coalesce(p_position, 0), p_actor);
    next_version := 1; act := 'created';
  else
    if p_expected is distinct from cur.version then raise exception 'content changed' using errcode = '40001'; end if;
    update public.forge_content set draft = p_data, position = coalesce(p_position, cur.position),
      version = cur.version + 1, updated_at = now(), updated_by = p_actor
    where collection = p_collection and id = p_id returning version into next_version;
    act := 'saved';
  end if;
  insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
  values (p_collection, p_id, next_version, act, p_data, p_actor);
  return next_version;
end;
$$;

-- Publish the current draft. A changed slug leaves a permanent redirect from the old address.
create or replace function public.forge_content_publish(p_actor uuid, p_collection text, p_id text, p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cur public.forge_content%rowtype; base text := public.forge_content_base(p_collection); old_slug text; new_slug text;
begin
  if coalesce(public.forge_content_role(p_actor), '') not in ('admin','publisher') then
    raise exception 'publisher required' using errcode = '42501';
  end if;
  select * into cur from public.forge_content where collection = p_collection and id = p_id for update;
  if not found or p_expected is distinct from cur.version then raise exception 'content changed' using errcode = '40001'; end if;
  old_slug := cur.published->>'slug';
  new_slug := cur.draft->>'slug';
  update public.forge_content set published = draft, published_version = version, published_at = now(), published_by = p_actor
  where collection = p_collection and id = p_id;
  if base is not null and new_slug is not null then
    -- The new address is live, so it can no longer redirect elsewhere.
    delete from public.forge_content_redirects where from_path = base || new_slug;
    if old_slug is not null and old_slug <> new_slug then
      update public.forge_content_redirects set to_path = base || new_slug where to_path = base || old_slug;
      insert into public.forge_content_redirects (from_path, to_path) values (base || old_slug, base || new_slug)
      on conflict (from_path) do update set to_path = excluded.to_path, created_at = now();
    end if;
  end if;
  insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
  values (p_collection, p_id, cur.version, 'published', cur.draft, p_actor);
  insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
  values (p_actor, 'content_published', 'content', null, jsonb_build_object('collection', p_collection, 'id', p_id, 'version', cur.version));
  return jsonb_build_object('version', cur.version, 'slug', new_slug, 'previousSlug', old_slug);
end;
$$;

create or replace function public.forge_content_unpublish(p_actor uuid, p_collection text, p_id text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare cur public.forge_content%rowtype;
begin
  if coalesce(public.forge_content_role(p_actor), '') not in ('admin','publisher') then
    raise exception 'publisher required' using errcode = '42501';
  end if;
  select * into cur from public.forge_content where collection = p_collection and id = p_id for update;
  if not found or cur.published is null then return false; end if;
  update public.forge_content set published = null, published_version = null, published_at = null, published_by = null
  where collection = p_collection and id = p_id;
  insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
  values (p_collection, p_id, cur.version, 'unpublished', cur.published, p_actor);
  insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
  values (p_actor, 'content_unpublished', 'content', null, jsonb_build_object('collection', p_collection, 'id', p_id));
  return true;
end;
$$;

-- Copy an earlier revision into the draft (or recreate a deleted item as a draft).
create or replace function public.forge_content_restore(p_actor uuid, p_revision uuid, p_expected integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare rev public.forge_content_revisions%rowtype; cur public.forge_content%rowtype; next_version integer;
begin
  if public.forge_content_role(p_actor) is null then raise exception 'content editor required' using errcode = '42501'; end if;
  select * into rev from public.forge_content_revisions where id = p_revision;
  if not found then return null; end if;
  select * into cur from public.forge_content where collection = rev.collection and id = rev.item_id for update;
  if not found then
    if p_expected is not null then raise exception 'content changed' using errcode = '40001'; end if;
    insert into public.forge_content (collection, id, draft, updated_by) values (rev.collection, rev.item_id, rev.data, p_actor);
    next_version := 1;
  else
    if p_expected is distinct from cur.version then raise exception 'content changed' using errcode = '40001'; end if;
    update public.forge_content set draft = rev.data, version = cur.version + 1, updated_at = now(), updated_by = p_actor
    where collection = rev.collection and id = rev.item_id returning version into next_version;
  end if;
  insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
  values (rev.collection, rev.item_id, next_version, 'restored', rev.data, p_actor);
  insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
  values (p_actor, 'content_restored', 'content', null, jsonb_build_object('collection', rev.collection, 'id', rev.item_id, 'fromVersion', rev.version));
  return next_version;
end;
$$;

-- Delete an unpublished item. Its history stays, so it can be restored later.
create or replace function public.forge_content_delete(p_actor uuid, p_collection text, p_id text, p_expected integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare cur public.forge_content%rowtype;
begin
  if coalesce(public.forge_content_role(p_actor), '') not in ('admin','publisher') then
    raise exception 'publisher required' using errcode = '42501';
  end if;
  select * into cur from public.forge_content where collection = p_collection and id = p_id for update;
  if not found or p_expected is distinct from cur.version then raise exception 'content changed' using errcode = '40001'; end if;
  if cur.published is not null then raise exception 'unpublish first' using errcode = '55000'; end if;
  delete from public.forge_content where collection = p_collection and id = p_id;
  insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
  values (p_collection, p_id, cur.version, 'deleted', cur.draft, p_actor);
  insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
  values (p_actor, 'content_deleted', 'content', null, jsonb_build_object('collection', p_collection, 'id', p_id));
  return true;
end;
$$;

-- One-time import of the built-in content: adds missing items as published, never overwrites.
create or replace function public.forge_content_import(p_actor uuid, p_items jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare item jsonb; added integer := 0;
begin
  if public.forge_content_role(p_actor) is distinct from 'admin' then raise exception 'administrator required' using errcode = '42501'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 500 then return 0; end if;
  for item in select * from jsonb_array_elements(p_items) loop
    insert into public.forge_content (collection, id, draft, published, position, published_version, updated_by, published_at, published_by)
    values (item->>'collection', item->>'id', item->'data', item->'data', (item->>'position')::integer, 1, p_actor, now(), p_actor)
    on conflict (collection, id) do nothing;
    if found then
      added := added + 1;
      insert into public.forge_content_revisions (collection, item_id, version, action, data, actor_id)
      values (item->>'collection', item->>'id', 1, 'imported', item->'data', p_actor);
    end if;
  end loop;
  if added > 0 then
    insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
    values (p_actor, 'content_imported', 'content', null, jsonb_build_object('items', added));
  end if;
  return added;
end;
$$;

-- A media file may be deleted only when no draft or published content uses it.
create or replace function public.forge_media_delete(p_actor uuid, p_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare media public.forge_media%rowtype;
begin
  if coalesce(public.forge_content_role(p_actor), '') not in ('admin','publisher') then
    raise exception 'publisher required' using errcode = '42501';
  end if;
  select * into media from public.forge_media where id = p_id for update;
  if not found then return null; end if;
  if exists (select 1 from public.forge_content where strpos(draft::text, '/media/' || media.path) > 0 or strpos(coalesce(published::text, ''), '/media/' || media.path) > 0) then
    raise exception 'media in use' using errcode = '55000';
  end if;
  delete from public.forge_media where id = p_id;
  insert into public.forge_staff_audit (actor_id, action, target_type, target_id, detail)
  values (p_actor, 'media_deleted', 'media', p_id, '{}'::jsonb);
  return media.path;
end;
$$;

revoke all on function public.forge_content_role(uuid), public.forge_content_base(text),
  public.forge_content_save(uuid, text, text, jsonb, integer, integer), public.forge_content_publish(uuid, text, text, integer),
  public.forge_content_unpublish(uuid, text, text), public.forge_content_restore(uuid, uuid, integer),
  public.forge_content_delete(uuid, text, text, integer), public.forge_content_import(uuid, jsonb), public.forge_media_delete(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.forge_content_role(uuid), public.forge_content_base(text),
  public.forge_content_save(uuid, text, text, jsonb, integer, integer), public.forge_content_publish(uuid, text, text, integer),
  public.forge_content_unpublish(uuid, text, text), public.forge_content_restore(uuid, uuid, integer),
  public.forge_content_delete(uuid, text, text, integer), public.forge_content_import(uuid, jsonb), public.forge_media_delete(uuid, uuid)
  to service_role;
