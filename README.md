## Mock Analytics API Service (Node + TS + Drizzle)

Two intentionally different “analytics vendor” APIs backed by local Postgres:

- **Tubular-like**: `/tubular/creators`, `/tubular/videos`
- **Ripple-like**: `/ripple/influencers`, `/ripple/content`

All endpoints support incremental ingestion via `?since_timestamp=<ISO8601>` and pagination via `limit`/`offset`.

### Prereqs

- Node.js (recent LTS)
- Docker (for Postgres)

### Setup

From this project directory:

1) Create env file

```bash
cp .env.example .env
```

2) Start Postgres

```bash
docker compose up -d
```

3) Run DB migrations

```bash
npm run db:migrate
```

4) Seed data (inserts 100 creators + 200 content rows)

```bash
npm run seed
```

5) Start the API

```bash
npm run dev
```

Server listens on `http://localhost:8000` by default (see `.env`).

### Query parameters

- `limit`: integer, default `DEFAULT_LIMIT`, capped at `MAX_LIMIT`
- `offset`: integer, default 0
- `since_timestamp`: ISO8601 with timezone offset (example: `2026-03-01T00:00:00Z`)

Filtering rule is **strictly greater than**:

- `created_at > since_timestamp`

### Example requests

#### Tubular

Creators:

```bash
curl -s "http://localhost:8000/tubular/creators?limit=2" | python -m json.tool
```

Videos:

```bash
curl -s "http://localhost:8000/tubular/videos?limit=2" | python -m json.tool
```

Incremental pull:

```bash
curl -s "http://localhost:8000/tubular/creators?since_timestamp=2026-03-10T07:48:51.813Z&limit=5" | python -m json.tool
```

#### Ripple

Influencers:

```bash
curl -s "http://localhost:8000/ripple/influencers?limit=2" | python -m json.tool
```

Content:

```bash
curl -s "http://localhost:8000/ripple/content?limit=2" | python -m json.tool
```

Incremental pull:

```bash
curl -s "http://localhost:8000/ripple/content?since_timestamp=2026-03-10T09:28:51.813Z&limit=5" | python -m json.tool
```

### Notes

- Data is stored in two normalized tables (`creators`, `content`) and mapped at the API layer into Tubular/Ripple response shapes.
- The seed script staggers `created_at` so `since_timestamp` is easy to demonstrate.

