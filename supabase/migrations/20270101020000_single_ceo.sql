-- The workspace has exactly one CEO seat. Sign-up approval and role changes
-- cannot fill it a second time, whoever calls them.
do $$
begin
  if (select count(*) from public.profiles where role = 'ceo') > 1 then
    raise exception 'There is more than one CEO. Give all but one another role, then run this migration again.';
  end if;
end $$;

create unique index only_one_ceo on public.profiles (role) where role = 'ceo';
