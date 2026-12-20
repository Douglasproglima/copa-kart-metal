begin;
select plan(22);

delete from public.stage_entries;
delete from public.race_results;
delete from public.stages;
delete from public.drivers;
delete from public.championships;

insert into public.championships (id, name, is_current)
overriding system value
values (1, 'Season A', true);

insert into public.drivers (id, championship_id, nickname)
overriding system value
values (10, 1, 'alpha');

insert into public.stages (id, championship_id, stage_number, title)
overriding system value
values (100, 1, 1, 'Stage 1');

insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
values (1, 100, 10, true, 1);

insert into public.stage_entries (championship_id, stage_id, driver_id) values (1, 100, 10);

set local role anon;

select is((select count(*) from public.championships), 1::bigint, 'anon reads championships');
select is((select count(*) from public.drivers), 1::bigint, 'anon reads drivers');
select is((select count(*) from public.stages), 1::bigint, 'anon reads stages');
select is((select count(*) from public.race_results), 1::bigint, 'anon reads race_results');

select throws_ok($$ insert into public.championships (name) values ('x') $$, '42501', null, 'anon cannot insert championships');
select throws_ok($$ update public.championships set name = 'x' $$, '42501', null, 'anon cannot update championships');
select throws_ok($$ delete from public.championships $$, '42501', null, 'anon cannot delete championships');

select throws_ok($$ insert into public.drivers (championship_id, nickname) values (1, 'x') $$, '42501', null, 'anon cannot insert drivers');
select throws_ok($$ update public.drivers set nickname = 'x' $$, '42501', null, 'anon cannot update drivers');
select throws_ok($$ delete from public.drivers $$, '42501', null, 'anon cannot delete drivers');

select throws_ok($$ insert into public.stages (championship_id, stage_number, title) values (1, 2, 'x') $$, '42501', null, 'anon cannot insert stages');
select throws_ok($$ update public.stages set title = 'x' $$, '42501', null, 'anon cannot update stages');
select throws_ok($$ delete from public.stages $$, '42501', null, 'anon cannot delete stages');

select throws_ok(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed) values (1, 100, 10, false) $$,
  '42501', null, 'anon cannot insert race_results'
);
select throws_ok($$ update public.race_results set pole = true $$, '42501', null, 'anon cannot update race_results');
select throws_ok($$ delete from public.race_results $$, '42501', null, 'anon cannot delete race_results');

select is((select count(*) from public.stage_entries), 1::bigint, 'anon reads stage_entries');
select throws_ok(
  $$ insert into public.stage_entries (championship_id, stage_id, driver_id) values (1, 100, 10) $$,
  '42501', null, 'anon cannot insert stage_entries'
);
select throws_ok($$ update public.stage_entries set confirmed = false $$, '42501', null, 'anon cannot update stage_entries');
select throws_ok($$ delete from public.stage_entries $$, '42501', null, 'anon cannot delete stage_entries');

select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('driver-photos', 'intruder.png') $$,
  '42501', null, 'anon cannot upload to the driver-photos bucket'
);

reset role;

select results_eq(
  $$ select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'driver-photos' $$,
  $$ values (true, 2097152::bigint, array['image/jpeg', 'image/png', 'image/webp']) $$,
  'driver-photos is a public bucket limited to 2 MiB and to jpeg, png and webp'
);

select * from finish();
rollback;
