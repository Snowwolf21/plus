begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'ceo@test.local'),
  ('00000000-0000-0000-0000-000000000002', 'manager@test.local'),
  ('00000000-0000-0000-0000-000000000003', 'designer@test.local'),
  ('00000000-0000-0000-0000-000000000004', 'other-designer@test.local'),
  ('00000000-0000-0000-0000-000000000005', 'operator@test.local'),
  ('00000000-0000-0000-0000-000000000006', 'other-operator@test.local'),
  ('00000000-0000-0000-0000-000000000007', 'new@test.local');

-- Approved accounts 1 to 6, and account 7 which has been turned off.
insert into public.profiles (id, name, email, role, active)
select id, email, email,
  case right(id::text, 1)
    when '1' then 'ceo' when '2' then 'manager' when '3' then 'designer'
    when '4' then 'designer' else 'operator' end::public.app_role,
  right(id::text, 1) <> '7'
from auth.users where email like '%@test.local';

-- Two sign-ups: 8 has confirmed their email and asks to be CEO, 9 has not confirmed.
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000008', 'applicant@signup.local', now(),
    '{"name": "Ada Applicant", "role": "ceo"}'),
  ('00000000-0000-0000-0000-000000000009', 'unconfirmed@signup.local', null, '{}');

create function pg_temp.sign_in(n int) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-00000000000' || n, 'role', 'authenticated')::text,
    true)
$$;

create function pg_temp.new_job() returns text language sql as $$
  select public.create_job('Acme', 'a@acme.test', '5550100100', 'Flyers', 5, 7, 'in',
    'Matte', 10, 25, date '2027-01-05', '00000000-0000-0000-0000-000000000003')
$$;

set local role anon;
select throws_ok('select * from public.jobs', '42501', null, 'visitors cannot read jobs');

set local role authenticated;
select pg_temp.sign_in(2);
select lives_ok('select pg_temp.new_job()', 'a manager can create a job');
select throws_ok(
  $$ update public.jobs set unit_price_cents = 1 $$, '42501', null,
  'staff cannot write to tables directly');
select throws_ok(
  $$ select public.apply_team_change('00000000-0000-0000-0000-000000000002', 'role', 'ceo') $$,
  '42501', null, 'staff cannot call internal functions');

select pg_temp.sign_in(7);
select is((select count(*)::int from public.jobs), 0, 'an inactive account sees no jobs');
select throws_ok('select pg_temp.new_job()', 'P0001', null, 'an inactive account cannot write');

select pg_temp.sign_in(4);
select is((select count(*)::int from public.jobs), 0, 'designers see only their own jobs');

select pg_temp.sign_in(5);
select is((select count(*)::int from public.jobs), 0, 'operators do not see design work');
select is(public.design_queue_size(), 1, 'operators get the design queue size');

select pg_temp.sign_in(3);
select throws_ok(
  $$ select public.move_job((select task_id from public.jobs), 'complete') $$,
  'P0001', 'This role cannot make that change.', 'a designer cannot skip stages');
select public.move_job((select task_id from public.jobs), 'in_design');
select public.move_job((select task_id from public.jobs), 'ready_for_print');

select pg_temp.sign_in(5);
select public.move_job((select task_id from public.jobs), 'printing');
select is(
  (select operator_id from public.jobs), '00000000-0000-0000-0000-000000000005'::uuid,
  'starting a print run claims the job');
select pg_temp.sign_in(6);
select is((select count(*)::int from public.jobs), 0, 'other operators no longer see it');

select pg_temp.sign_in(1);
select public.assign_job(
  (select task_id from public.jobs), 'designer', '00000000-0000-0000-0000-000000000004');
select pg_temp.sign_in(2);
select throws_ok(
  $$ select public.assign_job((select task_id from public.jobs), 'designer',
       '00000000-0000-0000-0000-000000000003') $$,
  'P0001', 'Only the CEO can change this assignment.', 'a manager cannot undo a CEO assignment');

reset role;
insert into public.job_events
  (job_id, kind, previous_status, new_status, actor_id, actor_name, actor_role)
select task_id, 'status', 'printing', 'printing',
  '00000000-0000-0000-0000-000000000005'::uuid, 'Operator', 'operator'
from public.jobs cross join generate_series(1, 501);
set local role authenticated;
select results_eq(
  $$ select assignment from public.assignment_locks() $$,
  array['designer'], 'CEO assignment stays locked after 500 newer events');
select pg_temp.sign_in(4);
select is((select count(*)::int from public.assignment_locks()), 0,
  'assignment locks are only shown to managers');
select pg_temp.sign_in(2);

select throws_ok(
  $$ select public.change_member('00000000-0000-0000-0000-000000000007', 'active', 'true') $$,
  'P0001', 'Your account cannot make this change.', 'a manager cannot change the team');
select is(
  (select count(role)::int from public.profiles), 7,
  'a manager sees every team member and role');

select pg_temp.sign_in(1);
select public.change_member('00000000-0000-0000-0000-000000000007', 'active', 'true');
select is(
  (select active from public.profiles where email = 'new@test.local'), true,
  'a CEO change applies at once');
select throws_ok(
  $$ select public.change_member('00000000-0000-0000-0000-000000000001', 'active', 'false') $$,
  'P0001', 'The last active CEO account cannot be removed.', 'the last CEO stays active');
select throws_ok(
  $$ select public.change_member('00000000-0000-0000-0000-000000000004', 'role', 'operator') $$,
  'P0001', 'Reassign this member’s open jobs before changing roles.',
  'open jobs block a role change');

-- Sign-up approval
select pg_temp.sign_in(8);
select is(
  (select count(*)::int from public.profiles) + (select count(*)::int from public.jobs), 0,
  'signing up adds no profile and shows no data');

select pg_temp.sign_in(2);
select is((select count(*)::int from public.pending_signups()), 0, 'managers do not see sign-ups');
select throws_ok(
  $$ select public.approve_signup('00000000-0000-0000-0000-000000000008', 'designer') $$,
  'P0001', 'Your account cannot make this change.', 'managers cannot approve sign-ups');

select pg_temp.sign_in(1);
select results_eq(
  'select name from public.pending_signups()', array['Ada Applicant'],
  'the CEO sees confirmed sign-ups only');
select throws_ok(
  $$ select public.approve_signup('00000000-0000-0000-0000-000000000008', 'ceo') $$,
  '23505', null, 'a sign-up cannot be approved as a second CEO');
select throws_ok(
  $$ select public.change_member('00000000-0000-0000-0000-000000000002', 'role', 'ceo') $$,
  '23505', null, 'a team member cannot be made a second CEO');
select public.approve_signup('00000000-0000-0000-0000-000000000008', 'operator');
select results_eq(
  $$ select role::text, active from public.profiles where email = 'applicant@signup.local' $$,
  $$ values ('operator', true) $$,
  'the CEO sets the role, whatever the sign-up asked for');
select throws_ok(
  $$ select public.reject_signup('00000000-0000-0000-0000-000000000008') $$,
  'P0001', 'This sign-up is no longer waiting.', 'an approved account cannot be deleted this way');
select public.reject_signup('00000000-0000-0000-0000-000000000009');

reset role;
select is(
  (select count(*)::int from auth.users where email = 'unconfirmed@signup.local'), 0,
  'rejecting deletes the sign-up');

select * from finish();
rollback;
