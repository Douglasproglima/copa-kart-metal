create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.championships (
  id bigint generated always as identity primary key,
  name text not null constraint championships_name_not_blank_check check (btrim(name) <> ''),
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.drivers (
  id bigint generated always as identity primary key,
  championship_id bigint not null,
  nickname text not null constraint drivers_nickname_not_blank_check check (btrim(nickname) <> ''),
  photo_path text,
  draw_order integer constraint drivers_draw_order_positive_check check (draw_order >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint drivers_championship_id_fkey foreign key (championship_id) references public.championships (id) on delete restrict,
  constraint drivers_championship_nickname_key unique (championship_id, nickname),
  constraint drivers_championship_draw_order_key unique (championship_id, draw_order),
  constraint drivers_id_championship_key unique (id, championship_id)
);

create table public.stages (
  id bigint generated always as identity primary key,
  championship_id bigint not null,
  stage_number integer not null constraint stages_stage_number_positive_check check (stage_number >= 1),
  title text not null constraint stages_title_not_blank_check check (btrim(title) <> ''),
  location text,
  starts_at timestamptz,
  status text not null default 'upcoming' constraint stages_status_check check (status in ('upcoming', 'finished', 'cancelled')),
  weight numeric(2, 1) not null default 1.0 constraint stages_weight_range_check check (weight between 0.1 and 5.0),
  is_final boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stages_championship_id_fkey foreign key (championship_id) references public.championships (id) on delete restrict,
  constraint stages_championship_stage_number_key unique (championship_id, stage_number),
  constraint stages_id_championship_key unique (id, championship_id)
);

create table public.race_results (
  id bigint generated always as identity primary key,
  championship_id bigint not null,
  stage_id bigint not null,
  driver_id bigint not null,
  completed boolean not null,
  finish_position integer constraint race_results_finish_position_positive_check check (finish_position >= 1),
  pole boolean not null default false,
  fastest_lap boolean not null default false,
  kart_number integer constraint race_results_kart_number_range_check check (kart_number between 1 and 999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint race_results_driver_same_championship_fkey foreign key (driver_id, championship_id) references public.drivers (id, championship_id) on delete restrict,
  constraint race_results_stage_same_championship_fkey foreign key (stage_id, championship_id) references public.stages (id, championship_id) on delete restrict,
  constraint race_results_stage_driver_key unique (stage_id, driver_id),
  constraint race_results_stage_finish_position_key unique (stage_id, finish_position),
  constraint race_results_stage_kart_number_key unique (stage_id, kart_number),
  constraint race_results_position_iff_completed_check check (completed = (finish_position is not null)),
  constraint race_results_fastest_lap_requires_completion_check check (not fastest_lap or completed)
);

create unique index championships_single_current_idx on public.championships (is_current) where is_current;
create unique index stages_single_final_per_championship_idx on public.stages (championship_id) where is_final;
create unique index race_results_single_pole_per_stage_idx on public.race_results (stage_id) where pole;
create unique index race_results_single_fastest_lap_per_stage_idx on public.race_results (stage_id) where fastest_lap;

create trigger championships_set_updated_at before update on public.championships
  for each row execute function public.set_updated_at();
create trigger drivers_set_updated_at before update on public.drivers
  for each row execute function public.set_updated_at();
create trigger stages_set_updated_at before update on public.stages
  for each row execute function public.set_updated_at();
create trigger race_results_set_updated_at before update on public.race_results
  for each row execute function public.set_updated_at();

alter table public.championships enable row level security;
alter table public.drivers enable row level security;
alter table public.stages enable row level security;
alter table public.race_results enable row level security;

create policy championships_public_read on public.championships
  for select to anon, authenticated using (true);
create policy drivers_public_read on public.drivers
  for select to anon, authenticated using (true);
create policy stages_public_read on public.stages
  for select to anon, authenticated using (true);
create policy race_results_public_read on public.race_results
  for select to anon, authenticated using (true);

revoke all on public.championships, public.drivers, public.stages, public.race_results from anon, authenticated;
grant select on public.championships, public.drivers, public.stages, public.race_results to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('driver-photos', 'driver-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);
