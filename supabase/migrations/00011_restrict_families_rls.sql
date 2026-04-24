-- Restrict families SELECT to members only; use an RPC for the invite-join flow.
-- Previous policy "families_select_by_invite" used `using (true)` which let any
-- authenticated user read every families row (name, invite_code, created_at).
-- That enabled enumeration and lets an attacker grab any invite code.

drop policy if exists "families_select_by_invite" on public.families;

-- SECURITY DEFINER RPC: returns at most one family, only on exact invite-code match.
-- Callers never see rows for codes they don't already know.
create or replace function public.find_family_by_invite(code text)
returns setof public.families
language sql
security definer
set search_path = public
stable
as $$
  select *
  from public.families
  where invite_code = upper(trim(code))
  limit 1;
$$;

revoke all on function public.find_family_by_invite(text) from public;
grant execute on function public.find_family_by_invite(text) to authenticated;
