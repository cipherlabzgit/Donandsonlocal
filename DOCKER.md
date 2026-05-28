# Docker — OpenSky HRM (full stack)

PostgreSQL, the .NET 8 API, and the Next.js frontend run together from a single Compose file at the repository root.

## Prerequisites

- [Docker Engine](https://docs.docker.com/engine/install/) with Compose v2
- Free ports: **5433** (Docker Postgres on host; use `POSTGRES_PORT` if 5432 is already in use locally), **5000** (API), **3001** (frontend)

## Quick start

```powershell
cd "c:\Users\asus\OneDrive\Desktop\don&son Docker"
copy .env.example .env
# Edit .env — set POSTGRES_PASSWORD and JWT_KEY for anything beyond local dev

docker compose up -d --build
```

| Service   | URL |
|-----------|-----|
| Frontend  | http://localhost:3001 |
| Login     | http://localhost:3001/login |
| API       | http://localhost:5000 |
| Swagger   | http://localhost:5000/swagger |
| Health    | http://localhost:5000/health |
| Postgres  | `localhost:5433` (host port from `POSTGRES_PORT`; user/db from `.env`) |

**Default sign-in:** **admin** / **Admin@123** (from `BOOTSTRAP_ADMIN_USERNAME` and `BOOTSTRAP_ADMIN_PASSWORD` in `.env`).

Admin credentials are **not** written during `docker compose build`. They are applied when the **API container starts** (after Postgres is healthy):

1. Creates the database if missing
2. Applies EF Core migrations
3. Ensures the `ADMIN` role and **`admin`** user (`Seed__AdminOnStartup`, default `true`)
4. Sets the password from `BOOTSTRAP_ADMIN_PASSWORD` when `SEED_ADMIN_RESET_PASSWORD=true` (Docker default)
5. Seeds licensing, roles, and catalog data (all environments)
6. Seeds demo employees when `ASPNETCORE_ENVIRONMENT=Development`

Demo employees and sample org data are **off by default** (`SEED_DEMO_DATA=false`, `ASPNETCORE_ENVIRONMENT=Production`). Set `SEED_DEMO_DATA=true` only if you want sample employees (Kamal Perera, etc.) on a fresh database.

To wipe operational data from the UI: **Billing → Customer reset** (phrase: `ERASE CUSTOMER DATA`), or run `Backend/scripts/purge-demo-data.sql` against Postgres.

For production Docker, set `SEED_ADMIN_RESET_PASSWORD=false` so restarts do not overwrite a changed admin password.

## How services connect

```
Browser → frontend:3001
           ├─ /hrm-backend/*  →  Next.js rewrite  →  api:8080
           └─ static login.html

api:8080  →  postgres:5432  (openskyhrm DB)
```

- **Browser → API:** `NEXT_PUBLIC_API_URL=/hrm-backend` keeps requests same-origin; Next proxies to the API (no CORS issues).
- **Next.js server → API:** `API_URL=http://api:8080` uses the Compose service name on the internal network.
- **API → Postgres:** connection string uses host `postgres` (the database container).

## Optional: local email (Mailpit)

```powershell
docker compose --profile mail up -d
```

Web UI: http://localhost:8025. In `.env`:

```env
SMTP_HOST=mailpit
SMTP_PORT=1025
SMTP_FROM=dev@localhost
SMTP_FROM_NAME=OpenSky HRM (local)
SMTP_ENABLE_SSL=false
```

Restart the API: `docker compose up -d --force-recreate api`.

## Production notes

1. Set strong `POSTGRES_PASSWORD`, `JWT_KEY`, and `BOOTSTRAP_ADMIN_PASSWORD`.
2. Set `ASPNETCORE_ENVIRONMENT=Production`.
3. Set `CORS_ORIGIN_1` / `CORS_ORIGIN_2` to your public frontend URL(s).
4. Back up the `postgres_data` volume before upgrades.

## Useful commands

```powershell
docker compose logs -f api
docker compose logs -f frontend
docker compose logs -f postgres

docker compose down
docker compose down -v   # also removes postgres volume

docker compose up -d --build
docker compose up -d --build --force-recreate api
```

## File layout

```
docker-compose.yml      # postgres + api + frontend
.env.example
Backend/
  Dockerfile
  .dockerignore
Frontend/
  Dockerfile
  .dockerignore
```
