-- Managers can see the team and their roles, but only the CEO can change them.
-- Requests managers made before this can still be decided by the CEO.
create or replace function public.change_member(p_member_id uuid, p_kind text, p_value text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo');
  member public.profiles;
  previous text;
  problem text;
  superseded uuid;
begin
  if p_kind is null or p_value is null
    or not (
      (p_kind = 'role' and p_value in ('ceo', 'manager', 'designer', 'operator'))
      or (p_kind = 'active' and p_value in ('true', 'false'))
    )
  then
    raise exception 'That team change is not valid.';
  end if;

  select * into member from public.profiles where id = p_member_id;
  if member.id is null then
    raise exception 'This team member is no longer available.';
  end if;
  previous := case when p_kind = 'role' then member.role::text else member.active::text end;
  if previous = p_value then
    return 'No change was needed.';
  end if;
  problem := public.team_change_problem(member, p_kind, p_value);
  if problem is not null then
    raise exception '%', problem;
  end if;

  update public.team_change_requests
  set status = 'superseded', decided_by_id = actor.id, decided_by_name = actor.name,
      decided_at = clock_timestamp(), reason = 'Superseded by a direct CEO decision.'
  where member_id = p_member_id and kind = p_kind and status = 'pending'
  returning id into superseded;

  perform public.apply_team_change(p_member_id, p_kind, p_value);

  insert into public.team_admin_events (
    request_id, member_id, member_name, kind, previous_value, new_value, outcome,
    decided_by_id, decided_by_name, reason
  ) values (
    superseded, member.id, member.name, p_kind,
    public.team_value_label(p_kind, previous), public.team_value_label(p_kind, p_value),
    case when superseded is null then 'direct' else 'overridden' end,
    actor.id, actor.name,
    case when superseded is not null
      then 'The CEO made a direct change instead of applying the pending request.' end
  );
  return case when superseded is null
    then 'Team member updated.' else 'Team member updated by CEO override.' end;
end $$;
