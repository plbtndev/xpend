# xpend

A self-hosted daily expense tracker. Log what you spend each day, organize it by category, and see where your money goes each month.

> 🚧 **Status:** Early development. Features below are planned and will be checked off as they land.

## Features

- [ ] User registration and login (each user sees only their own data)
- [ ] Add, edit and delete daily expenses
- [ ] Custom categories with colors
- [ ] Daily view with day-by-day navigation and totals
- [ ] Monthly dashboard with daily and per-category charts
- [ ] Self-hosted on a homelab server, accessible privately via Tailscale

## Tech Stack

| Layer    | Tools                                                               |
| -------- | ------------------------------------------------------------------- |
| Frontend | React, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS |
| Backend  | Node.js, Express, TypeScript, Zod                                   |
| Database | PostgreSQL (raw SQL with `pg`, migrations with `node-pg-migrate`)   |
| Auth     | bcrypt, JWT in httpOnly cookies                                     |
| Testing  | Vitest, Supertest                                                   |
| DevOps   | Docker, Docker Compose, Nginx, GitHub Actions                       |
| Hosting  | Ubuntu Server VM on Proxmox VE, Tailscale                           |

## Project Structure

```
xpend/
├─ client/                # React frontend (Vite)
│  └─ src/
│     ├─ main.tsx         # Entry point: mounts the router
│     ├─ router.tsx       # Route definitions
│     ├─ api/             # fetch wrapper (http.ts) + one module per API resource
│     ├─ components/      # Reusable UI (AppLayout, ApiStatus)
│     └─ pages/           # One component per route
├─ server/                # Express REST API
│  ├─ migrations/         # SQL migrations (node-pg-migrate)
│  └─ src/
│     ├─ app.ts           # Express app setup (middleware + routes)
│     ├─ server.ts        # Entry point: starts HTTP server, graceful shutdown
│     ├─ config/          # Environment validation (Zod)
│     ├─ db/              # PostgreSQL pool, transactions, error and update helpers
│     ├─ middleware/      # Error handling, 404, body validation, requireAuth
│     ├─ modules/         # Feature modules (routes, services, schemas)
│     ├─ types/           # Type augmentations (Express Request.userId)
│     └─ utils/           # Shared helpers (AppError, common Zod schemas)
├─ docker-compose.dev.yml # Local PostgreSQL for development
└─ docs/                  # Deployment and operations guides
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 LTS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (runs PostgreSQL locally)
- Git

### Local Development

#### 1. Install and configure the server

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to your own random value. The server refuses to start without
one. Generate it with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 2. Database

PostgreSQL 18 runs in Docker. From `server/`:

```bash
npm run db:up          # start Postgres (data persists in the xpend-dev_pgdata volume)
npm run migrate up     # apply all pending migrations
```

Other useful commands:

```bash
npm run db:psql                       # open a psql shell
npm run migrate create <name>         # create a new SQL migration in server/migrations
npm run db:down                       # stop Postgres (data is kept)
```

> Never edit a migration that has already been applied. Create a new one instead.

> ⚠️ **`npm run migrate down` deletes data.** It runs the latest migration's down step, and
> for the initial migrations that means `DROP TABLE`: every row in the table is gone, and
> running `migrate up` again recreates an empty table. To roll back **application code**,
> revert or check out the code instead; that never needs `migrate down`. Only use it to undo
> a **schema** change. Stop the API first so nothing is written mid-change, and take a backup
> (below).

To back up the `xpend` database in the dev Docker container (the `DATABASE_URL` from
`.env.example`), run this from `server/`. If your `DATABASE_URL` points at a different
database, back up that one instead: `migrate down` changes whatever `DATABASE_URL` points at.

```bash
(
  umask 077 && mkdir -p ~/xpend-backups
  f=~/xpend-backups/xpend-$(date +%Y%m%d-%H%M%S).sql
  docker compose -f ../docker-compose.dev.yml exec -T db pg_dump -U xpend -d xpend > "$f.partial" \
    && mv "$f.partial" "$f" && echo "Backup saved: $f" \
    || { rm -f "$f.partial"; echo "Backup FAILED, nothing saved"; }
)
```

- The dump contains every account's email, password hash and expenses. Keep it **outside the
  repository** (the command uses `~/xpend-backups`) and delete it once you no longer need it.
- Each run writes a new file named with the date and time, and a file is only saved if
  `pg_dump` succeeds.
- `umask 077` makes the folder and file readable by you only on Linux and macOS. The
  parentheses keep it from changing your shell's settings. On Windows it has no effect; your
  user profile folder is already private to your account.

Restoring and scheduled backups will be covered in the deployment docs (Phase 12).

#### 3. Start the API

```bash
npm run dev
```

The API runs at `http://localhost:3000`. Check it with:

```bash
curl http://localhost:3000/api/health
```

#### Available Scripts (server)

| Script              | Description                                      |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Start the API with hot reload (tsx watch)        |
| `npm run build`     | Compile TypeScript to `dist/`                    |
| `npm start`         | Run the compiled build (loads `.env` if present) |
| `npm run typecheck` | Type-check without emitting files                |
| `npm run lint`      | Lint with ESLint                                 |
| `npm run format`    | Format with Prettier                             |
| `npm run db:up`     | Start local PostgreSQL in Docker                 |
| `npm run db:down`   | Stop local PostgreSQL (data is kept)             |
| `npm run db:psql`   | Open a psql shell on the local database          |
| `npm run migrate`   | Run node-pg-migrate (`up`, `down`, `create`)     |

#### Environment Variables (server)

| Variable       | Default       | Description                                                                                                                                                                                                                                                                  |
| -------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`     | `development` | `development`, `test` or `production`                                                                                                                                                                                                                                        |
| `PORT`         | `3000`        | Port the API listens on                                                                                                                                                                                                                                                      |
| `HOST`         | `127.0.0.1`   | Address the API listens on. `127.0.0.1` accepts connections from this machine only; use `0.0.0.0` inside Docker                                                                                                                                                              |
| `DATABASE_URL` | _(required)_  | PostgreSQL connection string starting with `postgres://` or `postgresql://`, e.g. `postgres://xpend:xpend@localhost:5432/xpend`                                                                                                                                              |
| `TRUST_PROXY`  | `false`       | Which proxies may report the real client address (used by rate limits). Off by default, so `X-Forwarded-For` is ignored. Set it to the proxy's address or subnet (e.g. Nginx's Docker network) only when the API can be reached through that proxy alone. `true` is rejected |
| `JWT_SECRET`   | _(required)_  | Secret for signing auth tokens, at least 32 characters. Generate your own (see step 1); the old example value is rejected                                                                                                                                                    |

The server validates these at startup and exits with a clear error if any are invalid.

#### Client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The home page shows the API status badge.

In development, Vite proxies every `/api/*` request to `http://localhost:3000`, so the browser
talks to a single origin (no CORS, cookies work). In production, Nginx does the same job.

#### Available Scripts (client)

| Script              | Description                        |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the Vite dev server with HMR |
| `npm run build`     | Type-check and build to `dist/`    |
| `npm run preview`   | Serve the production build locally |
| `npm run typecheck` | Type-check without building        |
| `npm run lint`      | Lint with ESLint                   |
| `npm run format`    | Format with Prettier               |

## Database Schema

| Table        | Purpose                     | Notes                                                             |
| ------------ | --------------------------- | ----------------------------------------------------------------- |
| `users`      | Accounts                    | Email stored lowercase and unique; `currency` is an ISO 4217 code |
| `categories` | Per-user expense categories | Name unique per user; hex `color`                                 |
| `expenses`   | Individual expenses         | `amount_cents` integer > 0; `spent_on` is a calendar date         |

- Primary keys are UUIDv7 (`uuidv7()`), time-ordered and non-guessable
- `updated_at` is maintained by a database trigger
- Deleting a user cascades to their categories and expenses
- Deleting a category keeps its expenses (category set to `NULL`)
- An expense can only reference a category owned by the same user (composite foreign key)

## API

All endpoints are prefixed with `/api`.

### Authentication

Logging in or registering sets an `xpend_token` cookie (httpOnly, SameSite=Lax, Secure in
production) containing a JWT valid for 7 days. Browsers send it automatically; protected
endpoints return 401 without it. New accounts start with a set of default categories.

Register and login are rate limited per client: 30 requests per 15 minutes in total, and
5 failed logins per email per 15 minutes. Successful logins don't count toward the second
limit. Over a limit, the API returns 429 with a `Retry-After` header. Clients are told apart
by their connecting address, so in development every request through the Vite dev server
counts as one client (see `TRUST_PROXY`).

Try it with curl (Git Bash):

```bash
curl -i -c /tmp/xpend.txt -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Me","email":"me@example.com","password":"supersecret"}'
curl -b /tmp/xpend.txt http://localhost:3000/api/auth/me
```

### Conventions

- Money is sent and returned as **integer cents** (`amountCents: 1250` = 12.50)
- Dates are `YYYY-MM-DD` strings (`spentOn: "2026-11-18"`)
- Every category and expense endpoint requires login; another user's records return 404
- `PATCH` updates only the fields you send; send `"categoryId": null` to remove a category

### Endpoints

| Method | Endpoint              | Auth | Description                                                                        |
| ------ | --------------------- | ---- | ---------------------------------------------------------------------------------- |
| GET    | `/api/health`         | No   | API and database status, uptime and time                                           |
| POST   | `/api/auth/register`  | No   | Create an account (`name`, `email`, `password`) and log in                         |
| POST   | `/api/auth/login`     | No   | Log in with `email` and `password`                                                 |
| POST   | `/api/auth/logout`    | No   | Clear the auth cookie                                                              |
| GET    | `/api/auth/me`        | Yes  | The logged-in user                                                                 |
| GET    | `/api/categories`     | Yes  | List your categories (sorted by name)                                              |
| POST   | `/api/categories`     | Yes  | Create a category (`name`, optional `color` as `#rrggbb`)                          |
| PATCH  | `/api/categories/:id` | Yes  | Rename or recolor a category                                                       |
| DELETE | `/api/categories/:id` | Yes  | Delete a category; its expenses become uncategorized                               |
| GET    | `/api/expenses`       | Yes  | List expenses in `?from=&to=` (optional `categoryId`), with `totalCents`           |
| GET    | `/api/expenses/:id`   | Yes  | Get one expense                                                                    |
| POST   | `/api/expenses`       | Yes  | Create an expense (`amountCents`, `spentOn`, optional `description`, `categoryId`) |
| PATCH  | `/api/expenses/:id`   | Yes  | Update any expense fields                                                          |
| DELETE | `/api/expenses/:id`   | Yes  | Delete an expense                                                                  |

### Errors

Errors use the shape `{ "error": { "message": "...", "details": { ... } } }`.
`details` is only present for validation errors and maps each field to its messages.

| Status | When                                                                   |
| ------ | ---------------------------------------------------------------------- |
| 400    | Malformed JSON, invalid body/query/id, or a category you don't own     |
| 401    | Not logged in, or wrong email/password                                 |
| 404    | Unknown route, or a category/expense that isn't yours or doesn't exist |
| 409    | Email already registered, or duplicate category name                   |
| 413    | Request body too large                                                 |
| 415    | Unsupported request body charset or encoding                           |
| 429    | Too many register/login attempts (see `Retry-After`)                   |
| 500    | Unexpected server error (details hidden in production)                 |
| 503    | Database unavailable (health check)                                    |

## Deployment

_Coming soon. See `docs/deployment.md` once available._

## Contributing Workflow

- Branch from `main` using `feat/…`, `fix/…`, `docs/…`, `chore/…` or `ci/…`
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- Open a pull request into `main`; PRs are merged with a merge commit
