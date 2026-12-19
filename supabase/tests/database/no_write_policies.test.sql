begin;
select plan(1);

select is_empty(
  $$ select tablename, policyname, cmd from pg_policies where schemaname = 'public' and cmd <> 'SELECT' $$,
  'no table in public has an insert, update, delete or all policy'
);

select * from finish();
rollback;
