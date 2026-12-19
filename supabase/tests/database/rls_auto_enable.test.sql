begin;
select plan(6);

select has_function('public', 'rls_auto_enable', array[]::text[], 'the function that enables RLS exists');

select is(
  (select count(*)::int from pg_event_trigger where evtname = 'ensure_rls' and evtevent = 'ddl_command_end'),
  1,
  'the ensure_rls event trigger runs when a command ends'
);

select is(
  (select evtenabled from pg_event_trigger where evtname = 'ensure_rls'),
  'O'::"char",
  'the ensure_rls event trigger is enabled'
);

create table public.rls_probe (id int);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.rls_probe'::regclass),
  'a new table in public gets RLS without anyone asking'
);

create table public.rls_probe_as_select as select 1 as id;
select ok(
  (select relrowsecurity from pg_class where oid = 'public.rls_probe_as_select'::regclass),
  'a table created from a select in public gets RLS too'
);

create temp table rls_probe_temp (id int);
select ok(
  not (select relrowsecurity from pg_class where relname = 'rls_probe_temp'),
  'a table outside public is left alone'
);

select * from finish();
rollback;
