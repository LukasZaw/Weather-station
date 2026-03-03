# Weather Station Dashboard

Full‑stack aplikacja do zbierania i prezentacji danych z czujników pogodowych (m.in. BME280, BH1750, MQ135, YL83, anemometr). Backend (Express) zapisuje pomiary do PostgreSQL, a frontend (React + Vite) udostępnia dashboard, uptime urządzenia oraz widoki historyczne.

## Linki

- Firmware ESP8266: [github.com/LukasZaw/esp-weather-station](https://github.com/LukasZaw/esp-weather-station)

## Zrzuty ekranu

### Strona główna (Dashboard)

![Dashboard](docs/screenshots/dashboard.png)

### Dane historyczne

![Dane historyczne](docs/screenshots/historical.png)

### Status urządzeń

![Status urządzeń](docs/screenshots/device-status.png)

## Najważniejsze funkcje

- Bezpieczny zapis pomiarów przez API (`POST /api/*`) z nagłówkiem `x-api-key`
- Odczyt danych, agregacje i podsumowania (`GET /data/*`)
- Ochrona API: rate limiting + request slowdown
- Produkcja: Express serwuje SPA z `client/dist`

## Architektura (skrót)

```mermaid
flowchart LR
  ESP[ESP8266 firmware] -->|HTTP POST + x-api-key| API[Express API]
  API --> DB[(PostgreSQL)]
  UI[React SPA] -->|HTTP GET| API
  API -->|JSON| UI
```

## Tech stack

- Backend: Node.js, Express, Helmet
- Baza danych: PostgreSQL (`pg`), migracje SQL w `migrations/`
- Frontend: React, TypeScript, Vite, Tailwind, Chart.js

## Wymagania

- Node.js `22.x`
- PostgreSQL lokalnie **albo** zmienna `DATABASE_URL` (np. Heroku Postgres)

## Konfiguracja (ENV)

1. Skopiuj plik konfiguracyjny:

```bash
cp .env.example .env
```

1. Uzupełnij wartości:

- `ESP_API_KEY` — wymagany w `x-api-key` dla endpointów zapisujących dane
- `DATABASE_URL` **lub** `PG_HOST`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE`, `PG_PORT`
- (opcjonalnie) limity: `RL_WINDOW_MINUTES`, `RL_GLOBAL_MAX`, `RL_READ_MAX`

## Uruchomienie lokalne

### Backend

```bash
npm install
npm start
```

Backend startuje domyślnie na `http://localhost:3000`.

### Frontend (dev)

W osobnym terminalu:

```bash
npm --prefix client install
npm --prefix client run dev
```

Vite ma skonfigurowany proxy do backendu dla ścieżek `/api` i `/data`.

## Migracje bazy

Pliki migracji są w `migrations/`. Najprościej odpalić je po kolei przez `psql`:

```bash
psql "$DATABASE_URL" -f migrations/001_init.sql
psql "$DATABASE_URL" -f migrations/002_bh1750.sql
psql "$DATABASE_URL" -f migrations/003_bme280.sql
psql "$DATABASE_URL" -f migrations/004_mq135.sql
psql "$DATABASE_URL" -f migrations/005_yl83.sql
psql "$DATABASE_URL" -f migrations/006_anemometer.sql
psql "$DATABASE_URL" -f migrations/007_device_status_update.sql
```

## API (overview)

### Zapis danych (wymaga `x-api-key`)

- `POST /api/bme280` - `{ temperature, humidity, pressure }`
- `POST /api/bh1750` - `{ light_level }`
- `POST /api/mq135` - `{ air_quality_index }`
- `POST /api/yl83` - `{ is_raining }`
- `POST /api/anemometer` - `{ wind_speed }`
- `POST /api/ping` - `{ device_id, uptime_ms?, free_heap?, wifi_rssi? }`

### Odczyt danych

- `GET /data/bme280`, `GET /data/bh1750`, `GET /data/yl83`, `GET /data/anemometer` (parametr `limit`)
- `GET /data/bme280/series?hours=24&bucketMinutes=15&metric=temperature`
- `GET /data/bme280/stats?hours=24&metric=temperature`
- `GET /data/anemometer/max?hours=1`
- `GET /data/daily-summary?days=5&sunLux=2000`
- `GET /data/hourly-summary?hours=5&sunLux=2000`
- `GET /data/system-status`
- `GET /data/raw-series?sensor=bme280&metric=temperature&from=...&to=...&bucket=15`
- `GET /api/ping/status` - ostatni status urządzenia (online/offline)

## Przykładowe zapytania

Zapis pomiaru (wymaga `x-api-key`):

```bash
curl -X POST http://localhost:3000/api/bme280 \
  -H "content-type: application/json" \
  -H "x-api-key: $ESP_API_KEY" \
  -d '{"temperature":21.4,"humidity":43.1,"pressure":1012.8}'
```

Odczyt danych:

```bash
curl "http://localhost:3000/data/bme280?limit=100"
```

## Jakość (CI)

- `npm run check` - szybki check składni backendu (`node --check`)
- `npm test` - uruchamia `check` + lint/build frontendu
- GitHub Actions workflow: `.github/workflows/ci.yml`

## Deployment (Heroku)

- `Procfile` uruchamia `node app.js`
- `heroku-postbuild` buduje frontend w `client/` i backend serwuje `client/dist` przy `NODE_ENV=production`

## Licencja

MIT - zobacz `LICENSE`.
