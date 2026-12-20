begin;
select plan(21);

delete from public.stage_entries;
delete from public.race_results;
delete from public.stages;
delete from public.drivers;
delete from public.championships;

insert into public.championships (id, name, is_current)
overriding system value
values (1, 'Season A', true), (2, 'Season B', false);

select has_column('public', 'drivers', 'first_name', 'drivers has the first_name column');
select col_is_null('public', 'drivers', 'first_name', 'first_name is optional');
select col_is_null('public', 'drivers', 'nickname', 'nickname is optional');

select lives_ok(
  $$ insert into public.drivers (championship_id, nickname) values (1, 'only nickname') $$,
  'a driver with only the nickname is accepted'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, first_name) values (1, 'Carlos') $$,
  'a driver with only the first name is accepted'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'Trovao', 'Carlos') $$,
  'a driver with both is accepted, even with the same first name as a driver with no nickname'
);
select throws_matching(
  $$ insert into public.drivers (championship_id) values (1) $$,
  '"drivers_nickname_or_first_name_check"',
  'a driver with neither nickname nor first name is rejected'
);

select lives_ok(
  $$ insert into public.drivers (championship_id, first_name) values (1, 'Ana Paula') $$,
  'a compound first name is accepted'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'twenty', repeat('a', 20)) $$,
  'a first name of 20 characters is accepted'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'twentyone', repeat('a', 21)) $$,
  '"drivers_first_name_check"',
  'a first name of 21 characters is rejected'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'empty', '') $$,
  '"drivers_first_name_check"',
  'an empty first name is rejected'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'blank', '   ') $$,
  '"drivers_first_name_check"',
  'a first name with only spaces is rejected'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'leading', ' Carlos') $$,
  '"drivers_first_name_check"',
  'a first name with a space at the start is rejected'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'trailing', 'Carlos ') $$,
  '"drivers_first_name_check"',
  'a first name with a space at the end is rejected'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname) values (1, '  ') $$,
  '"drivers_nickname_not_blank_check"',
  'a blank nickname is still rejected'
);

select throws_matching(
  $$ insert into public.drivers (championship_id, first_name) values (1, 'Carlos') $$,
  '"drivers_championship_first_name_without_nickname_key"',
  'two drivers with no nickname and the same first name in a championship are rejected'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, first_name) values (2, 'Carlos') $$,
  'another championship accepts the same first name with no nickname'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, nickname, first_name) values (1, 'Gordinho', 'Carlos') $$,
  'a driver with a nickname can share the first name with the others'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname) values (1, 'only nickname') $$,
  '"drivers_championship_nickname_key"',
  'the nickname is still unique in the championship'
);

set local role anon;
select is(
  (select first_name from public.drivers where nickname = 'Gordinho'),
  'Carlos',
  'anon reads the first name'
);
select throws_ok(
  $$ update public.drivers set first_name = 'x' $$,
  '42501',
  null,
  'anon cannot update the first name'
);

select * from finish();
rollback;
