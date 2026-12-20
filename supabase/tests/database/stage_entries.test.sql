begin;
select plan(8);

delete from public.stage_entries;
delete from public.race_results;
delete from public.stages;
delete from public.drivers;
delete from public.championships;

insert into public.championships (id, name, is_current)
overriding system value
values (1, 'Season A', true), (2, 'Season B', false);

insert into public.drivers (id, championship_id, nickname)
overriding system value
values (10, 1, 'alpha'), (11, 1, 'bravo'), (20, 2, 'delta');

insert into public.stages (id, championship_id, stage_number, title)
overriding system value
values (100, 1, 1, 'Stage 1'), (200, 2, 1, 'Stage 1');

insert into public.stage_entries (championship_id, stage_id, driver_id) values (1, 100, 10);

select is(
  (select confirmed from public.stage_entries where driver_id = 10),
  true,
  'an entry is confirmed unless the admin unchecks it'
);

select throws_ok(
  $$ insert into public.stage_entries (championship_id, stage_id, driver_id) values (1, 100, 10) $$,
  '23505', null, 'a driver has one entry per stage'
);

select throws_ok(
  $$ insert into public.stage_entries (championship_id, stage_id, driver_id) values (1, 100, 20) $$,
  '23503', null, 'a driver of another championship cannot be entered in the stage'
);

select throws_ok(
  $$ insert into public.stage_entries (championship_id, stage_id, driver_id) values (2, 100, 20) $$,
  '23503', null, 'an entry cannot name a stage of another championship'
);

update public.stage_entries set updated_at = timestamptz '2020-01-01 00:00:00+00' where driver_id = 10;
update public.stage_entries set confirmed = false where driver_id = 10;

select is(
  (select confirmed from public.stage_entries where driver_id = 10),
  false,
  'the admin takes a driver off the list by unchecking confirmed'
);

select cmp_ok(
  (select updated_at from public.stage_entries where driver_id = 10),
  '>',
  timestamptz '2020-01-01 00:00:00+00',
  'unchecking a driver moves updated_at, so the list time covers who left'
);

select throws_ok(
  $$ delete from public.drivers where id = 10 $$,
  '23503', null, 'a driver with an entry cannot be deleted'
);

select throws_ok(
  $$ delete from public.stages where id = 100 $$,
  '23503', null, 'a stage with entries cannot be deleted'
);

select * from finish();
rollback;
