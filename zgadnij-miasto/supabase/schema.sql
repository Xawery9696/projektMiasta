-- Uruchom w Supabase: SQL Editor -> New query -> wklej -> Run.
-- Dane: Poland Cities Database z Simplemaps (plik pl.csv, kolumny:
-- city, city_ascii, lat, lng, country, iso2, iso3, admin_name, capital, population, id).

-- 1) Tabela pod import pliku CSV (kolumny dokładnie jak w pl.csv).
create table if not exists public.pl_cities (
  city        text,
  city_ascii  text,
  lat         float8,
  lng         float8,
  country     text,
  iso2        text,
  iso3        text,
  admin_name  text,
  capital     text,
  population  float8,        -- w pliku bywa pusta
  id          bigint primary key
);
-- Po utworzeniu: Table Editor -> pl_cities -> Insert -> Import data from CSV -> wybierz pl.csv

-- 2) Widok "cities", z którego korzysta gra. Zostają tylko miasta od 40 000 mieszkańców.
create or replace view public.cities as
select
  id::bigint                   as id,
  city::text                   as name,
  admin_name::text             as voivodeship,
  round(population)::int       as population,
  lat::float8                  as lat,
  lng::float8                  as lng
from public.pl_cities
where population >= 40000;

-- Przeglądarka (klucz anon) nie może czytać współrzędnych.
revoke all on public.cities from anon, authenticated;
alter table public.pl_cities enable row level security;  -- bez polityk = anon nic nie widzi

create table if not exists public.games (
  id            uuid primary key default gen_random_uuid(),
  nick          text not null check (char_length(nick) between 2 and 20),
  status        text not null default 'in_progress' check (status in ('in_progress', 'finished')),
  total_score   int  not null default 0,
  created_at    timestamptz not null default now(),
  finished_at   timestamptz
);

create table if not exists public.rounds (
  id            bigint generated always as identity primary key,
  game_id       uuid   not null references public.games(id) on delete cascade,
  round_number int    not null check (round_number between 1 and 5),
  city_id       bigint not null,
  guess_lat     float8,
  guess_lng     float8,
  distance_km   float8,
  score         int,
  guessed_at    timestamptz,
  unique (game_id, round_number),
  unique (game_id, city_id)          -- miasta w jednej grze się nie powtarzają
);

create index if not exists games_ranking_idx on public.games (total_score desc) where status = 'finished';

-- Tabele są dostępne tylko przez serwer (klucz service_role omija RLS).
alter table public.games  enable row level security;
alter table public.rounds enable row level security;
revoke all on public.games, public.rounds from anon, authenticated;

-- Losowanie n różnych miast (REST nie umie order=random()).
create or replace function public.pick_random_cities(n int)
returns table (id bigint, name text)
language sql
security definer
set search_path = public
as $$
  select c.id, c.name from public.cities c order by random() limit n;
$$;
revoke all on function public.pick_random_cities(int) from public, anon, authenticated;
grant execute on function public.pick_random_cities(int) to service_role;
