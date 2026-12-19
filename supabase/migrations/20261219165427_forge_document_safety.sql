-- Phase 4 document safety: find stored uploads that no record references, so the scheduled
-- maintenance job can delete them through the Storage API (never by SQL).
-- Only objects older than a day are returned, and an object listed in any inquiry's or
-- submission's documents (draft or submitted) is never returned.
create or replace function forge_private.orphan_objects(p_limit integer)
returns setof text language sql stable security definer set search_path = '' as $$
  select o.name from storage.objects o
  where o.bucket_id = 'forge-inquiry-documents'
    and o.created_at < now() - interval '1 day'
    and not exists (select 1 from public.forge_inquiries i where i.documents @> jsonb_build_array(jsonb_build_object('path', o.name)))
    and not exists (select 1 from public.forge_submissions s where s.documents @> jsonb_build_array(jsonb_build_object('path', o.name)))
  order by o.created_at
  limit greatest(1, least(p_limit, 100));
$$;
revoke all on function forge_private.orphan_objects(integer) from public, anon, authenticated;
grant execute on function forge_private.orphan_objects(integer) to service_role;
create or replace function public.forge_orphan_objects(p_limit integer)
returns setof text language sql stable security invoker set search_path = '' as $$ select * from forge_private.orphan_objects(p_limit); $$;
revoke all on function public.forge_orphan_objects(integer) from public, anon, authenticated;
grant execute on function public.forge_orphan_objects(integer) to service_role;
