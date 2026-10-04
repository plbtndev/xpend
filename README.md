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
│  └─ src/
│     ├─ app.ts           # Express app setup (middleware + routes)
│     ├─ server.ts        # Entry point: starts HTTP server, graceful shutdown
│     ├─ config/          # Environment validation (Zod)
│     ├─ middleware/      # Error handling, 404, (auth in later phases)
│     ├─ modules/         # Feature modules (routes, controllers, services)
│     └─ utils/           # Shared helpers (AppError)
└─ docs/                  # Deployment and operations guides
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 LTS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (runs PostgreSQL locally)
- Git

### Local Development

#### Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The API runs at `http://localhost:3000`. Check it with:

```bash
curl http://localhost:3000/api/health
```

#### Available Scripts (server)

| Script              | Description                               |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Start the API with hot reload (tsx watch) |
| `npm run build`     | Compile TypeScript to `dist/`             |
| `npm start`         | Run the compiled build                    |
| `npm run typecheck` | Type-check without emitting files         |
| `npm run lint`      | Lint with ESLint                          |
| `npm run format`    | Format with Prettier                      |

#### Environment Variables (server)

| Variable   | Default       | Description                           |
| ---------- | ------------- | ------------------------------------- |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `PORT`     | `3000`        | Port the API listens on               |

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

| Script              | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the Vite dev server with HMR           |
| `npm run build`     | Type-check and build to `dist/`              |
| `npm run preview`   | Serve the production build locally           |
| `npm run typecheck` | Type-check without building                  |
| `npm run lint`      | Lint with ESLint                             |
| `npm run format`    | Format with Prettier                         |

## API

All endpoints are prefixed with `/api`.

### Endpoints

| Method | Endpoint      | Description                     |
| ------ | ------------- | ------------------------------- |
| GET    | `/api/health` | Service status, uptime and time |

### Errors

Errors use the shape `{ "error": { "message": "..." } }`.

| Status | When                                                   |
| ------ | ------------------------------------------------------ |
| 400    | Malformed JSON body                                    |
| 404    | Unknown route                                          |
| 500    | Unexpected server error (details hidden in production) |

## Deployment

_Coming soon. See `docs/deployment.md` once available._

## Contributing Workflow

- Branch from `main` using `feat/…`, `fix/…`, `docs/…`, `chore/…` or `ci/…`
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- Open a pull request into `main`; PRs are merged with a merge commit
