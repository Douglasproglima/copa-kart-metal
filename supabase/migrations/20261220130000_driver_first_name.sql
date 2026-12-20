alter table public.drivers add column first_name text;

alter table public.drivers
  add constraint drivers_first_name_check
  check (char_length(first_name) between 1 and 20 and first_name = btrim(first_name));

alter table public.drivers alter column nickname drop not null;

alter table public.drivers
  add constraint drivers_nickname_or_first_name_check
  check (nickname is not null or first_name is not null);

create unique index drivers_championship_first_name_without_nickname_key
  on public.drivers (championship_id, first_name)
  where nickname is null;
