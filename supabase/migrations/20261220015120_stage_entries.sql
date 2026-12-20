create table public.stage_entries (
  id bigint generated always as identity primary key,
  championship_id bigint not null,
  stage_id bigint not null,
  driver_id bigint not null,
  confirmed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stage_entries_stage_same_championship_fkey foreign key (stage_id, championship_id) references public.stages (id, championship_id) on delete restrict,
  constraint stage_entries_driver_same_championship_fkey foreign key (driver_id, championship_id) references public.drivers (id, championship_id) on delete restrict,
  constraint stage_entries_stage_driver_key unique (stage_id, driver_id)
);

create index stage_entries_driver_id_idx on public.stage_entries (driver_id);

create trigger stage_entries_set_updated_at before update on public.stage_entries
  for each row execute function public.set_updated_at();

alter table public.stage_entries enable row level security;

create policy stage_entries_public_read on public.stage_entries
  for select to anon, authenticated using (true);

revoke all on public.stage_entries from anon, authenticated;
grant select on public.stage_entries to anon, authenticated;
