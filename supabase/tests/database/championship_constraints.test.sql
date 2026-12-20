begin;
select plan(42);

delete from public.stage_entries;
delete from public.race_results;
delete from public.stages;
delete from public.drivers;
delete from public.championships;

insert into public.championships (id, name, is_current)
overriding system value
values (1, 'Season A', true), (2, 'Season B', false), (3, 'Season D', false);

insert into public.drivers (id, championship_id, nickname, draw_order)
overriding system value
values (10, 1, 'alpha', 1), (11, 1, 'bravo', null), (12, 1, 'charlie', null), (20, 2, 'delta', null);

insert into public.stages (id, championship_id, stage_number, title, weight, is_final)
overriding system value
values (100, 1, 1, 'Stage 1', 1.0, false), (101, 1, 2, 'Stage 2', 1.2, false), (200, 2, 1, 'Stage 1', 1.0, false), (300, 3, 1, 'Stage 1', 1.0, false);

insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, pole, fastest_lap, kart_number)
values
  (1, 100, 10, true, 1, true, true, 5),
  (1, 100, 11, true, 2, false, false, null);

select setval(pg_get_serial_sequence('public.championships', 'id'), 1000);
select setval(pg_get_serial_sequence('public.drivers', 'id'), 1000);
select setval(pg_get_serial_sequence('public.stages', 'id'), 1000);
select setval(pg_get_serial_sequence('public.race_results', 'id'), 1000);

select throws_matching(
  $$ insert into public.championships (name, is_current) values ('Season C', true) $$,
  '"championships_single_current_idx"',
  'a second current championship is rejected'
);
select lives_ok(
  $$ insert into public.championships (name, is_current) values ('Season C', false) $$,
  'a second championship that is not current is accepted'
);

select lives_ok(
  $$ update public.stages set is_final = true where id = 100 $$,
  'a championship accepts one final'
);
select throws_matching(
  $$ update public.stages set is_final = true where id = 101 $$,
  '"stages_single_final_per_championship_idx"',
  'a second final in the same championship is rejected'
);
select lives_ok(
  $$ update public.stages set is_final = true where id = 200 $$,
  'another championship accepts its own final'
);

select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 100, 20, true, 3) $$,
  '"race_results_driver_same_championship_fkey"',
  'a result with a driver from another championship is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (2, 100, 20, true, 3) $$,
  '"race_results_stage_same_championship_fkey"',
  'a result with a stage from another championship is rejected'
);

select throws_matching(
  $$ insert into public.stages (championship_id, stage_number, title, weight) values (1, 3, 'Stage 3', 0.0) $$,
  '"stages_weight_range_check"',
  'weight 0.0 is rejected'
);
select throws_matching(
  $$ insert into public.stages (championship_id, stage_number, title, weight) values (1, 3, 'Stage 3', 5.1) $$,
  '"stages_weight_range_check"',
  'weight 5.1 is rejected'
);
select lives_ok(
  $$ insert into public.stages (championship_id, stage_number, title, weight) values (1, 3, 'Stage 3', 2.3) $$,
  'weight 2.3 is accepted'
);
select lives_ok(
  $$ insert into public.stages (championship_id, stage_number, title, weight) values (1, 4, 'Stage 4', 0.1), (1, 5, 'Stage 5', 5.0) $$,
  'weights 0.1 and 5.0 are accepted'
);
select is(
  (select weight from public.stages where championship_id = 2 and stage_number = 1),
  1.0,
  'weight defaults to 1.0'
);

select throws_matching(
  $$ insert into public.stages (championship_id, stage_number, title) values (1, 0, 'Stage 0') $$,
  '"stages_stage_number_positive_check"',
  'stage number 0 is rejected'
);
select throws_matching(
  $$ insert into public.stages (championship_id, stage_number, title) values (1, 1, 'Repeated') $$,
  '"stages_championship_stage_number_key"',
  'a repeated stage number in the same championship is rejected'
);
select throws_matching(
  $$ insert into public.stages (championship_id, stage_number, title, status) values (1, 6, 'Stage 6', 'postponed') $$,
  '"stages_status_check"',
  'an unknown stage status is rejected'
);
select lives_ok(
  $$ insert into public.stages (championship_id, stage_number, title, starts_at, status)
     values (1, 7, 'Stage 7', null, 'cancelled') $$,
  'a stage without date is accepted'
);

select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 100, 12, true, 2) $$,
  '"race_results_stage_finish_position_key"',
  'a repeated finish position in the same stage is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 100, 10, true, 3) $$,
  '"race_results_stage_driver_key"',
  'a second result for the same driver and stage is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, pole)
     values (1, 100, 12, true, 3, true) $$,
  '"race_results_single_pole_per_stage_idx"',
  'a second pole in the same stage is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, fastest_lap)
     values (1, 100, 12, true, 3, true) $$,
  '"race_results_single_fastest_lap_per_stage_idx"',
  'a second fastest lap in the same stage is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, fastest_lap)
     values (1, 101, 12, false, null, true) $$,
  '"race_results_fastest_lap_requires_completion_check"',
  'a fastest lap without completing is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 101, 12, false, 3) $$,
  '"race_results_position_iff_completed_check"',
  'a finish position without completing is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 101, 12, true, null) $$,
  '"race_results_position_iff_completed_check"',
  'completing without a finish position is rejected'
);
select throws_matching(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 101, 12, true, 0) $$,
  '"race_results_finish_position_positive_check"',
  'finish position 0 is rejected'
);
select lives_ok(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, pole)
     values (1, 101, 12, false, null, true) $$,
  'a pole without completing is accepted'
);
select lives_ok(
  $$ insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position)
     values (1, 100, 12, true, 3) $$,
  'a disqualified driver is stored as a finisher in last place (DD-035)'
);

select throws_matching(
  $$ update public.race_results set kart_number = 5 where stage_id = 100 and driver_id = 11 $$,
  '"race_results_stage_kart_number_key"',
  'a repeated kart number in the same stage is rejected'
);
select lives_ok(
  $$ update public.race_results set kart_number = null where stage_id = 100 and driver_id = 12 $$,
  'two results without kart number in the same stage are accepted'
);
select throws_matching(
  $$ update public.race_results set kart_number = 0 where stage_id = 100 and driver_id = 11 $$,
  '"race_results_kart_number_range_check"',
  'kart number 0 is rejected'
);
select throws_matching(
  $$ update public.race_results set kart_number = 1000 where stage_id = 100 and driver_id = 11 $$,
  '"race_results_kart_number_range_check"',
  'kart number 1000 is rejected'
);

select throws_matching(
  $$ update public.drivers set draw_order = 1 where id = 11 $$,
  '"drivers_championship_draw_order_key"',
  'a repeated draw order in the same championship is rejected'
);
select lives_ok(
  $$ update public.drivers set draw_order = 1 where id = 20 $$,
  'the same draw order in another championship is accepted'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, nickname) values (1, 'echo'), (1, 'foxtrot') $$,
  'two drivers without draw order in the same championship are accepted'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname) values (1, 'alpha') $$,
  '"drivers_championship_nickname_key"',
  'a repeated nickname in the same championship is rejected'
);
select lives_ok(
  $$ insert into public.drivers (championship_id, nickname) values (2, 'alpha') $$,
  'the same nickname in another championship is accepted'
);
select throws_matching(
  $$ insert into public.drivers (championship_id, nickname) values (1, '  ') $$,
  '"drivers_nickname_not_blank_check"',
  'a blank nickname is rejected'
);

select throws_matching(
  $$ delete from public.championships where id = 3 $$,
  '"stages_championship_id_fkey"',
  'deleting a championship that has stages is rejected'
);
select throws_matching(
  $$ delete from public.championships where id = 2 $$,
  '"drivers_championship_id_fkey"',
  'deleting a championship that has drivers is rejected'
);
select throws_matching(
  $$ delete from public.stages where id = 100 $$,
  '"race_results_stage_same_championship_fkey"',
  'deleting a stage that has results is rejected'
);
select throws_matching(
  $$ delete from public.drivers where id = 10 $$,
  '"race_results_driver_same_championship_fkey"',
  'deleting a driver that has results is rejected'
);

update public.championships set created_at = '2000-01-01 00:00:00+00', updated_at = '2000-01-01 00:00:00+00' where id = 1;
update public.championships set name = 'Season A renamed' where id = 1;
select ok(
  (select updated_at > created_at from public.championships where id = 1),
  'updating a row moves updated_at forward'
);
select is(
  (select pg_get_functiondef('public.set_updated_at'::regproc) like '%SET search_path TO ''''%'),
  true,
  'the updated_at trigger function pins an empty search_path'
);

select * from finish();
rollback;
