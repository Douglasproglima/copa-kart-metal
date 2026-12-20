insert into public.championships (name, is_current)
values ('Copa Exemplo 2026', false), ('Copa Exemplo 2027', true);

insert into public.drivers (championship_id, nickname)
select championships.id, 'Piloto ' || lpad(driver_number::text, 2, '0')
from public.championships
cross join lateral generate_series(1, case when championships.is_current then 30 else 12 end) as driver_number;

insert into public.stages (championship_id, stage_number, title, location, starts_at, status, weight, is_final)
select championships.id, stages.stage_number, stages.title, 'Kartódromo Exemplo', stages.starts_at, stages.status, stages.weight, stages.is_final
from public.championships
join (
  values
    ('Copa Exemplo 2026', 1, 'Etapa 1', timestamptz '2026-03-14 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2026', 2, 'Etapa 2', timestamptz '2026-04-11 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2026', 3, 'Etapa 3', timestamptz '2026-05-09 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2026', 4, 'Etapa 4', timestamptz '2026-06-13 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2027', 1, 'Etapa 1', timestamptz '2027-01-16 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2027', 2, 'Etapa 2', timestamptz '2027-01-30 18:00-03', 'finished', 1.0, false),
    ('Copa Exemplo 2027', 3, 'Etapa 3', timestamptz '2027-02-13 18:00-03', 'finished', 1.2, false),
    ('Copa Exemplo 2027', 4, 'Etapa 4', timestamptz '2027-02-27 18:00-03', 'cancelled', 1.2, false),
    ('Copa Exemplo 2027', 5, 'Etapa 5', timestamptz '2027-03-13 18:00-03', 'upcoming', 1.5, false),
    ('Copa Exemplo 2027', 6, 'Etapa 6', null, 'upcoming', 1.8, false),
    ('Copa Exemplo 2027', 7, 'Final', timestamptz '2027-04-24 18:00-03', 'upcoming', 2.0, true)
) as stages (championship_name, stage_number, title, starts_at, status, weight, is_final)
  on stages.championship_name = championships.name;

insert into public.race_results (championship_id, stage_id, driver_id, completed, finish_position, pole, fastest_lap, kart_number)
with entries as (
  select
    championships.id as championship_id,
    stages.id as stage_id,
    stages.stage_number,
    drivers.id as driver_id,
    substring(drivers.nickname from '\d+')::integer as driver_number,
    championships.is_current,
    count(*) over (partition by stages.id) as field_size
  from public.stages
  join public.championships on championships.id = stages.championship_id
  join public.drivers on drivers.championship_id = stages.championship_id
  where stages.status = 'finished'
),
attendance as (
  select
    entries.*,
    not (
      (is_current and driver_number = 29 and stage_number = 3)
      or (not is_current and driver_number in (11, 12) and stage_number = 1)
    ) as completed,
    (driver_number * 7 + stage_number * 11) % field_size as arrival_key
  from entries
  where not (
    (is_current and driver_number = 30 and stage_number = 2)
    or (not is_current and driver_number in (11, 12) and stage_number > 1)
  )
),
ranked as (
  select
    attendance.*,
    case when completed then row_number() over (partition by stage_id, completed order by arrival_key) end as finish_position
  from attendance
)
select
  championship_id,
  stage_id,
  driver_id,
  completed,
  finish_position,
  driver_number = case
    when is_current then case stage_number when 1 then 4 when 2 then 9 else 29 end
    else stage_number + 1
  end as pole,
  completed and finish_position = stage_number as fastest_lap,
  case when driver_number = 5 then null else driver_number end as kart_number
from ranked;

insert into public.stage_entries (championship_id, stage_id, driver_id, confirmed)
select stages.championship_id, stages.id, drivers.id, substring(drivers.nickname from '\d+')::integer <> 18
from public.stages
join public.championships on championships.id = stages.championship_id and championships.is_current
join public.drivers on drivers.championship_id = stages.championship_id
where stages.stage_number = 5
  and substring(drivers.nickname from '\d+')::integer <= 22;

update public.drivers
set first_name = 'Carlos'
from public.championships
where drivers.championship_id = championships.id and championships.is_current and drivers.nickname = 'Piloto 05';

update public.drivers
set nickname = null, first_name = 'Ana Paula'
from public.championships
where drivers.championship_id = championships.id and championships.is_current and drivers.nickname = 'Piloto 09';

update public.drivers
set nickname = 'Trovão Cabeludo', first_name = 'Wellington'
from public.championships
where drivers.championship_id = championships.id and championships.is_current and drivers.nickname = 'Piloto 12';
