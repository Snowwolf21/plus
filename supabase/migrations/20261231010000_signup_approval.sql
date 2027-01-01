-- Signing up creates a login only. Nothing is added to the workspace until the CEO
-- approves the person and chooses their role.

drop trigger on_auth_user_created on auth.users;
drop function public.handle_new_user();

-- The name is typed by the person signing up, so it is trimmed and capped.
-- Nothing else from the sign-up form is trusted, in particular not a role.
create function public.signup_name(metadata jsonb, email text) returns text
language sql immutable set search_path = '' as $$
  select coalesce(
    nullif(btrim(left(metadata ->> 'name', 80)), ''),
    nullif(split_part(email, '@', 1), ''),
    'New member'
  )
$$;

-- People with a confirmed email who are waiting for the CEO. Empty for everyone else.
create function public.pending_signups()
returns table (id uuid, name text, email text, requested_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.id, public.signup_name(u.raw_user_meta_data, u.email), u.email::text, u.created_at
  from auth.users u
  where public.my_role() = 'ceo'
    and u.email_confirmed_at is not null
    and not exists (select 1 from public.profiles p where p.id = u.id)
  order by u.created_at
$$;

create function public.approve_signup(p_user_id uuid, p_role public.app_role) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo');
  member public.profiles;
begin
  if p_role is null then
    raise exception 'Choose a role.';
  end if;

  insert into public.profiles (id, name, email, role, active)
  select u.id, public.signup_name(u.raw_user_meta_data, u.email), u.email, p_role, true
  from auth.users u
  where u.id = p_user_id
    and u.email_confirmed_at is not null
    and not exists (select 1 from public.profiles p where p.id = u.id)
  returning * into member;

  if member.id is null then
    raise exception 'This sign-up is no longer waiting.';
  end if;

  insert into public.team_admin_events (
    member_id, member_name, kind, previous_value, new_value, outcome,
    decided_by_id, decided_by_name
  ) values (
    member.id, member.name, 'role', 'No access',
    public.team_value_label('role', p_role::text), 'approved', actor.id, actor.name
  );
  return member.name || ' can now sign in as ' || public.team_value_label('role', p_role::text) || '.';
end $$;

-- Deletes the login. It never had a workspace profile, so nothing refers to it.
create function public.reject_signup(p_user_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo');
begin
  delete from auth.users u
  where u.id = p_user_id
    and not exists (select 1 from public.profiles p where p.id = u.id);
  if not found then
    raise exception 'This sign-up is no longer waiting.';
  end if;
  return 'Sign-up rejected and deleted.';
end $$;

revoke execute on function
  public.signup_name(jsonb, text),
  public.pending_signups(),
  public.approve_signup(uuid, public.app_role),
  public.reject_signup(uuid)
from public, anon, authenticated;

grant execute on function
  public.pending_signups(),
  public.approve_signup(uuid, public.app_role),
  public.reject_signup(uuid)
to authenticated;
