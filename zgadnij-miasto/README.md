# Zgadnij, gdzie jest miasto

Gra webowa w Next.js i Supabase. Gra losuje polskie miasto, pokazuje tylko jego nazwę, a gracz klika na mapie Polski (Leaflet, kafelki bez nazw miast), gdzie według niego leży. Po zatwierdzeniu serwer liczy odległość (haversine) i punkty. Gra ma 5 rund, a wyniki trafiają do rankingu 20 najlepszych gier.

## Jak to działa

- Przeglądarka dostaje tylko `id` i nazwę miasta. Współrzędne zna wyłącznie serwer (route handlers w `src/app/api/game/*`).
- Odległość i punkty liczy serwer (`src/lib/geo.js`): `5000 * exp(-km / 150)`.
- Runda jest wyznaczana po stronie serwera (pierwsza bez strzału), a zapis strzału ma warunek `guessed_at IS NULL`, więc nie da się strzelić dwa razy w tę samą rundę ani pominąć rundy.
- Serwer waliduje nick (2–20 znaków) i współrzędne (tylko w granicach Polski).
- Klucz `service_role` jest używany tylko w kodzie serwerowym (`src/lib/supabaseAdmin.js` ma `import "server-only"`).

## Uruchomienie

1. `npm install`
2. W Supabase otwórz SQL Editor i uruchom `supabase/schema.sql` (tworzy tabelę `pl_cities`, widok `cities`, tabele gry i funkcję losującą). Potem zaimportuj `pl.csv` z Simplemaps: Table Editor → `pl_cities` → Insert → Import data from CSV.
3. Skopiuj `.env.example` do `.env.local` i uzupełnij `SUPABASE_URL` oraz `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API).
4. `npm run dev` i otwórz http://localhost:3000

## Tabele

| Tabela | Opis |
| --- | --- |
| `pl_cities` | Dane z Poland Cities Database (Simplemaps, licencja MIT). Gra czyta je przez widok `cities` (id, name, voivodeship, population, lat, lng), który zostawia miasta od 40 000 mieszkańców. |
| `games` | Jedna gra: `id`, `nick`, `status` (`in_progress` / `finished`), `total_score`, `created_at`, `finished_at`. |
| `rounds` | Rundy gry: `game_id`, `round_number` (1–5), `city_id`, `guess_lat`, `guess_lng`, `distance_km`, `score`, `guessed_at`. Unikalne `(game_id, round_number)` i `(game_id, city_id)`, więc miasta w grze się nie powtarzają. |

Funkcja SQL `pick_random_cities(n)` losuje `n` różnych miast (REST w Supabase nie obsługuje `order=random()`).
