begin;
select plan(1);

select is_empty(
  $$
    select tables.tablename
    from pg_tables as tables
    where tables.schemaname = 'public'
      and not exists (
        select 1
        from pg_policies as policies
        where policies.schemaname = tables.schemaname
          and policies.tablename = tables.tablename
          and policies.cmd = 'SELECT'
          and policies.roles @> array['anon', 'authenticated']::name[]
      )
  $$,
  'every table in public has a read policy for anon and authenticated'
);

select * from finish();
rollback;
