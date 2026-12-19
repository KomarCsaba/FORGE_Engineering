-- Phase 5 data-subject requests: administrators can find, export and erase everything held
-- about one person, identified by the email address they submitted with.

-- Every inquiry and submission (drafts included) whose submitted email matches, case-insensitively.
create or replace function forge_private.person_records(p_email text)
returns table(record_type text, id uuid, reference text, state text, status text, created_at timestamptz, submitted_at timestamptz, documents integer)
language sql stable security definer set search_path = '' as $$
  select 'inquiry', i.id, i.reference, i.state, i.status, i.created_at, i.submitted_at, jsonb_array_length(i.documents)
  from public.forge_inquiries i where lower(trim(i.payload->'contact'->>'email')) = lower(trim(p_email))
  union all
  select s.kind, s.id, s.reference, s.state, s.status, s.created_at, s.submitted_at, jsonb_array_length(s.documents)
  from public.forge_submissions s where lower(trim(s.payload->>'email')) = lower(trim(p_email))
  order by 6 desc
  limit 200;
$$;
revoke all on function forge_private.person_records(text) from public, anon, authenticated;
grant execute on function forge_private.person_records(text) to service_role;
create or replace function public.forge_person_records(p_email text)
returns table(record_type text, id uuid, reference text, state text, status text, created_at timestamptz, submitted_at timestamptz, documents integer)
language sql stable security invoker set search_path = '' as $$ select * from forge_private.person_records(p_email); $$;
revoke all on function public.forge_person_records(text) from public, anon, authenticated;
grant execute on function public.forge_person_records(text) to service_role;

-- Erases the confirmed records of one person in a single transaction: the records themselves,
-- their contact history and their queued emails. Only records that both appear in p_ids (what
-- the administrator reviewed) and still match the email are erased. Returns the references and
-- the stored document paths, which the server then deletes through the Storage API.
-- Audit entries keep only the action, record type, id and reference, never personal data.
create or replace function forge_private.erase_person(p_actor uuid, p_email text, p_ids uuid[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare targets record; refs text[] := '{}'; paths text[] := '{}';
begin
  if not exists(select 1 from public.forge_staff where user_id = p_actor and active and role = 'admin') then
    raise exception 'administrator required' using errcode = '42501';
  end if;
  if coalesce(array_length(p_ids, 1), 0) = 0 or array_length(p_ids, 1) > 200 then return null; end if;
  for targets in select * from forge_private.person_records(p_email) r where r.id = any(p_ids) loop
    refs := refs || targets.reference;
    if targets.record_type = 'inquiry' then
      select paths || coalesce(array_agg(d->>'path'), '{}') into paths
        from public.forge_inquiries i, jsonb_array_elements(i.documents) d where i.id = targets.id;
      delete from public.forge_inquiries where id = targets.id;
    else
      select paths || coalesce(array_agg(d->>'path'), '{}') into paths
        from public.forge_submissions s, jsonb_array_elements(s.documents) d where s.id = targets.id;
      delete from public.forge_submissions where id = targets.id;
    end if;
    delete from public.forge_record_activity where record_id = targets.id;
    delete from public.forge_email_outbox where record_id = targets.id;
    insert into public.forge_staff_audit(actor_id, action, target_type, target_id, detail)
    values (p_actor, 'personal_data_erased', targets.record_type, targets.id, jsonb_build_object('reference', targets.reference));
  end loop;
  return jsonb_build_object('references', to_jsonb(refs), 'paths', to_jsonb(paths));
end;
$$;
revoke all on function forge_private.erase_person(uuid, text, uuid[]) from public, anon, authenticated;
grant execute on function forge_private.erase_person(uuid, text, uuid[]) to service_role;
create or replace function public.forge_erase_person(p_actor uuid, p_email text, p_ids uuid[])
returns jsonb language sql security invoker set search_path = '' as $$ select forge_private.erase_person(p_actor, p_email, p_ids); $$;
revoke all on function public.forge_erase_person(uuid, text, uuid[]) from public, anon, authenticated;
grant execute on function public.forge_erase_person(uuid, text, uuid[]) to service_role;
