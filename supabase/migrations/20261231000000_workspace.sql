-- Signed-in users can only read, and only what their role allows.
-- Every change goes through a function below that checks the rules itself.

create type public.app_role as enum ('ceo', 'manager', 'designer', 'operator');
create type public.job_status as enum (
  'awaiting_design', 'in_design', 'needs_clarification',
  'ready_for_print', 'printing', 'complete'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  role public.app_role not null default 'designer',
  active boolean not null default false
);

create sequence public.task_number start 1001;
create sequence public.order_number start 1001;

create table public.jobs (
  task_id text primary key default 'PLS-' || nextval('public.task_number'),
  order_id text not null unique default 'ORD-' || nextval('public.order_number'),
  customer text not null check (char_length(btrim(customer)) >= 2),
  customer_email text not null check (customer_email like '%_@_%'),
  customer_phone text not null check (char_length(customer_phone) between 7 and 30),
  product text not null check (product in ('Flyers', 'Stickers', 'Banners')),
  width numeric not null check (width > 0 and width < 1000000),
  height numeric not null check (height > 0 and height < 1000000),
  unit text not null check (unit in ('in', 'mm')),
  material text not null check (char_length(btrim(material)) >= 2),
  quantity integer not null check (quantity between 1 and 100000),
  unit_price_cents integer not null check (unit_price_cents > 0),
  due_date date not null,
  designer_id uuid not null references public.profiles (id),
  operator_id uuid references public.profiles (id),
  status public.job_status not null default 'awaiting_design',
  created_at timestamptz not null default clock_timestamp()
);

create table public.job_events (
  id uuid primary key default gen_random_uuid(),
  job_id text not null references public.jobs (task_id) on delete cascade,
  kind text not null check (kind in ('assignment', 'status')),
  assignment text check (assignment in ('designer', 'operator')),
  previous_member_id uuid,
  new_member_id uuid,
  supersedes_event_id uuid,
  previous_status public.job_status,
  new_status public.job_status,
  actor_id uuid not null,
  actor_name text not null,
  actor_role public.app_role not null,
  created_at timestamptz not null default clock_timestamp()
);
create index on public.job_events (job_id, created_at desc);

create table public.activity (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  created_at timestamptz not null default clock_timestamp()
);

create table public.team_change_requests (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('role', 'active')),
  previous_value text not null,
  proposed_value text not null,
  requested_by_id uuid not null,
  requested_by_name text not null,
  requested_at timestamptz not null default clock_timestamp(),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'superseded')),
  decided_by_id uuid,
  decided_by_name text,
  decided_at timestamptz,
  reason text
);
create unique index one_pending_request_per_change
  on public.team_change_requests (member_id, kind) where status = 'pending';

create table public.team_admin_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid,
  member_id uuid not null,
  member_name text not null,
  kind text not null check (kind in ('role', 'active')),
  previous_value text not null,
  new_value text not null,
  outcome text not null check (outcome in ('approved', 'rejected', 'direct', 'overridden')),
  requested_by_name text,
  decided_by_id uuid not null,
  decided_by_name text not null,
  decided_at timestamptz not null default clock_timestamp(),
  reason text
);

-- New sign-ins start inactive, so an account has no access until it is activated.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1), 'New member'),
    coalesce(new.email, '')
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Read access -----------------------------------------------------------------

create function public.my_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid() and active
$$;

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.job_events enable row level security;
alter table public.activity enable row level security;
alter table public.team_change_requests enable row level security;
alter table public.team_admin_events enable row level security;

create policy "Own profile, or all profiles for active staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.my_role()) is not null);

create policy "Jobs by role" on public.jobs
  for select to authenticated
  using (
    case (select public.my_role())
      when 'ceo' then true
      when 'manager' then true
      when 'designer' then designer_id = (select auth.uid())
      when 'operator' then
        (status in ('ready_for_print', 'printing')
          and (operator_id is null or operator_id = (select auth.uid())))
        or (status = 'complete' and operator_id = (select auth.uid()))
      else false
    end
  );

create policy "Events of visible jobs" on public.job_events
  for select to authenticated
  using (exists (select 1 from public.jobs where jobs.task_id = job_events.job_id));

create policy "Activity for CEO and managers" on public.activity
  for select to authenticated
  using ((select public.my_role()) in ('ceo', 'manager'));

create policy "Requests for CEO, or own requests for managers" on public.team_change_requests
  for select to authenticated
  using (
    (select public.my_role()) = 'ceo'
    or ((select public.my_role()) = 'manager' and requested_by_id = (select auth.uid()))
  );

create policy "Decisions for CEO" on public.team_admin_events
  for select to authenticated
  using ((select public.my_role()) = 'ceo');

-- Changes ----------------------------------------------------------------------

-- The lock runs changes one at a time, so a rule cannot be broken between
-- checking it and writing the result.
create function public.require_actor(variadic allowed public.app_role[]) returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles;
begin
  perform pg_advisory_xact_lock(hashtext('plus.workspace'));
  select * into actor from public.profiles where id = auth.uid() and active;
  if actor.id is null or not (actor.role = any (allowed)) then
    raise exception 'Your account cannot make this change.';
  end if;
  return actor;
end $$;

create function public.design_queue_size() returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.jobs
  where public.my_role() is not null
    and status in ('awaiting_design', 'in_design', 'needs_clarification')
$$;

create function public.create_job(
  p_customer text,
  p_customer_email text,
  p_customer_phone text,
  p_product text,
  p_width numeric,
  p_height numeric,
  p_unit text,
  p_material text,
  p_quantity integer,
  p_unit_price_cents integer,
  p_due_date date,
  p_designer_id uuid
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo', 'manager');
  new_task_id text;
begin
  if not exists (
    select 1 from public.profiles where id = p_designer_id and role = 'designer' and active
  ) then
    raise exception 'Choose an active designer.';
  end if;

  insert into public.jobs (
    customer, customer_email, customer_phone, product, width, height, unit,
    material, quantity, unit_price_cents, due_date, designer_id
  ) values (
    p_customer, p_customer_email, p_customer_phone, p_product, p_width, p_height, p_unit,
    p_material, p_quantity, p_unit_price_cents, p_due_date, p_designer_id
  ) returning task_id into new_task_id;

  insert into public.activity (name, message)
  values (actor.name, 'created an order for ' || p_customer);
  return new_task_id;
end $$;

create function public.move_job(p_task_id text, p_next public.job_status) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('designer', 'operator');
  job public.jobs;
  allowed boolean;
  claims boolean;
begin
  select * into job from public.jobs where task_id = p_task_id;
  if job.task_id is null then
    raise exception 'This job is no longer available.';
  end if;

  if actor.role = 'designer' then
    if job.designer_id <> actor.id then
      raise exception 'This job is assigned to another designer.';
    end if;
    allowed := (job.status = 'awaiting_design' and p_next = 'in_design')
      or (job.status = 'in_design' and p_next in ('ready_for_print', 'needs_clarification'))
      or (job.status = 'needs_clarification' and p_next = 'in_design');
  else
    if job.operator_id <> actor.id then
      raise exception 'This job is assigned to another operator.';
    end if;
    allowed := (job.status = 'ready_for_print' and p_next = 'printing')
      or (job.status = 'printing' and p_next = 'complete');
  end if;

  if not coalesce(allowed, false) then
    raise exception 'This role cannot make that change.';
  end if;

  claims := actor.role = 'operator' and p_next = 'printing' and job.operator_id is null;

  update public.jobs
  set status = p_next,
      operator_id = case when claims then actor.id else operator_id end
  where task_id = p_task_id;

  insert into public.job_events
    (job_id, kind, previous_status, new_status, actor_id, actor_name, actor_role)
  values (p_task_id, 'status', job.status, p_next, actor.id, actor.name, actor.role);

  if claims then
    insert into public.job_events
      (job_id, kind, assignment, new_member_id, actor_id, actor_name, actor_role)
    values (p_task_id, 'assignment', 'operator', actor.id, actor.id, actor.name, actor.role);
  end if;

  insert into public.activity (name, message)
  values (
    actor.name,
    case
      when p_next = 'complete' then 'completed printing for ' || job.customer
      else 'moved ' || p_task_id || ' to ' || replace(p_next::text, '_', ' ')
        || ' for ' || job.customer
    end
  );
end $$;

create function public.assign_job(p_task_id text, p_kind text, p_member_id uuid default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo', 'manager');
  job public.jobs;
  member public.profiles;
  last_assignment public.job_events;
  previous_id uuid;
begin
  if p_kind is null or p_kind not in ('designer', 'operator') then
    raise exception 'Choose a designer or operator assignment.';
  end if;
  select * into job from public.jobs where task_id = p_task_id;
  if job.task_id is null then
    raise exception 'This job is no longer available.';
  end if;
  if p_member_id is not null then
    select * into member from public.profiles
    where id = p_member_id and active and role::text = p_kind;
    if member.id is null then
      raise exception 'Choose an active %.', p_kind;
    end if;
  elsif p_kind = 'designer' then
    raise exception 'A job must remain assigned to a designer.';
  end if;

  previous_id := case when p_kind = 'designer' then job.designer_id else job.operator_id end;
  if previous_id is not distinct from p_member_id then
    return;
  end if;

  select * into last_assignment from public.job_events
  where job_id = p_task_id and kind = 'assignment' and assignment = p_kind
  order by created_at desc limit 1;
  if actor.role = 'manager' and last_assignment.actor_role = 'ceo' then
    raise exception 'Only the CEO can change this assignment.';
  end if;

  if p_kind = 'designer' then
    update public.jobs set designer_id = p_member_id where task_id = p_task_id;
  else
    update public.jobs set operator_id = p_member_id where task_id = p_task_id;
  end if;

  insert into public.job_events (
    job_id, kind, assignment, previous_member_id, new_member_id, supersedes_event_id,
    actor_id, actor_name, actor_role
  ) values (
    p_task_id, 'assignment', p_kind, previous_id, p_member_id,
    case when actor.role = 'ceo' and last_assignment.actor_role = 'manager'
      then last_assignment.id end,
    actor.id, actor.name, actor.role
  );

  insert into public.activity (name, message)
  values (
    actor.name,
    case
      when p_member_id is null then 'removed the operator assignment from ' || p_task_id
      else 'assigned ' || p_task_id || ' to ' || member.name
    end
  );
end $$;

create function public.team_value_label(p_kind text, p_value text) returns text
language sql immutable set search_path = '' as $$
  select case
    when p_kind = 'active' then case when p_value = 'true' then 'Active' else 'Inactive' end
    when p_value = 'ceo' then 'CEO'
    else initcap(p_value)
  end
$$;

-- Why a team change is not allowed, or null when it is.
create function public.team_change_problem(member public.profiles, p_kind text, p_value text)
returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if member.role = 'ceo' and member.active
    and ((p_kind = 'role' and p_value <> 'ceo') or (p_kind = 'active' and p_value = 'false'))
    and not exists (
      select 1 from public.profiles where role = 'ceo' and active and id <> member.id
    )
  then
    return 'The last active CEO account cannot be removed.';
  end if;

  if p_kind = 'role' and exists (
    select 1 from public.jobs
    where status <> 'complete'
      and ((designer_id = member.id and p_value <> 'designer')
        or (operator_id = member.id and p_value <> 'operator'))
  ) then
    return 'Reassign this member’s open jobs before changing roles.';
  end if;
  return null;
end $$;

create function public.apply_team_change(p_member_id uuid, p_kind text, p_value text) returns void
language sql security definer set search_path = '' as $$
  update public.profiles
  set role = case when p_kind = 'role' then p_value::public.app_role else role end,
      active = case when p_kind = 'active' then p_value::boolean else active end
  where id = p_member_id
$$;

create function public.change_member(p_member_id uuid, p_kind text, p_value text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo', 'manager');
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

  if actor.role = 'manager' then
    if exists (
      select 1 from public.team_change_requests
      where member_id = p_member_id and kind = p_kind and status = 'pending'
    ) then
      raise exception 'A change for this member is already awaiting CEO approval.';
    end if;
    insert into public.team_change_requests
      (member_id, kind, previous_value, proposed_value, requested_by_id, requested_by_name)
    values (p_member_id, p_kind, previous, p_value, actor.id, actor.name);
    return 'Change submitted. The CEO must approve it before it takes effect.';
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

create function public.decide_team_request(
  p_request_id uuid,
  p_approve boolean,
  p_reason text default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor public.profiles := public.require_actor('ceo');
  request public.team_change_requests;
  member public.profiles;
  current_value text;
  problem text;
  approved boolean;
  note text := nullif(btrim(p_reason), '');
begin
  select * into request from public.team_change_requests
  where id = p_request_id and status = 'pending';
  if request.id is null or p_approve is null then
    raise exception 'This request is no longer pending.';
  end if;
  select * into member from public.profiles where id = request.member_id;
  current_value := case when request.kind = 'role'
    then member.role::text else member.active::text end;

  if p_approve then
    problem := case
      when current_value <> request.previous_value
        then 'The team member changed before approval. Submit a new request.'
      else public.team_change_problem(member, request.kind, request.proposed_value)
    end;
  end if;
  approved := p_approve and problem is null;

  if approved then
    perform public.apply_team_change(member.id, request.kind, request.proposed_value);
  end if;

  update public.team_change_requests
  set status = case when approved then 'approved' else 'rejected' end,
      decided_by_id = actor.id, decided_by_name = actor.name,
      decided_at = clock_timestamp(), reason = coalesce(problem, note)
  where id = request.id;

  insert into public.team_admin_events (
    request_id, member_id, member_name, kind, previous_value, new_value, outcome,
    requested_by_name, decided_by_id, decided_by_name, reason
  ) values (
    request.id, member.id, member.name, request.kind,
    public.team_value_label(request.kind, current_value),
    public.team_value_label(request.kind, request.proposed_value),
    case when approved then 'approved' else 'rejected' end,
    request.requested_by_name, actor.id, actor.name, coalesce(problem, note)
  );

  return coalesce(
    problem,
    case when approved then 'Approved ' else 'Rejected ' end
      || member.name || '’s ' || request.kind || ' change.'
  );
end $$;

-- Privileges -------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on
  public.profiles, public.jobs, public.job_events, public.activity,
  public.team_change_requests, public.team_admin_events
to authenticated;

grant execute on function
  public.my_role(),
  public.design_queue_size(),
  public.create_job(text, text, text, text, numeric, numeric, text, text, integer, integer, date, uuid),
  public.move_job(text, public.job_status),
  public.assign_job(text, text, uuid),
  public.change_member(uuid, text, text),
  public.decide_team_request(uuid, boolean, text)
to authenticated;
