-- Return the current CEO assignment decisions, independent of recent activity limits.
create function public.assignment_locks()
returns table (job_id text, assignment text)
language sql stable security invoker set search_path = '' as $$
  select latest.job_id, latest.assignment
  from (
    select distinct on (e.job_id, e.assignment)
      e.job_id, e.assignment, e.actor_role
    from public.job_events e
    where e.kind = 'assignment' and public.my_role() = 'manager'
    order by e.job_id, e.assignment, e.created_at desc
  ) latest
  where latest.actor_role = 'ceo'
$$;

revoke execute on function public.assignment_locks() from public, anon;
grant execute on function public.assignment_locks() to authenticated;
