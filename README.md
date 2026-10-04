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

| Layer      | Tools                                                                 |
| ---------- | --------------------------------------------------------------------- |
| Frontend   | React, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS   |
| Backend    | Node.js, Express, TypeScript, Zod                                     |
| Database   | PostgreSQL (raw SQL with `pg`, migrations with `node-pg-migrate`)     |
| Auth       | bcrypt, JWT in httpOnly cookies                                       |
| Testing    | Vitest, Supertest                                                     |
| DevOps     | Docker, Docker Compose, Nginx, GitHub Actions                         |
| Hosting    | Ubuntu Server VM on Proxmox VE, Tailscale                             |

## Project Structure

```
xpend/
├─ client/   # React frontend (Vite)
├─ server/   # Express REST API
└─ docs/     # Deployment and operations guides
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 LTS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (runs PostgreSQL locally)
- Git

### Local Development

_Coming soon. Setup steps will be added as the server, client and database are built._

## Deployment

_Coming soon. See `docs/deployment.md` once available._

## Contributing Workflow

- Branch from `main` using `feat/…`, `fix/…`, `docs/…`, `chore/…` or `ci/…`
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- Open a pull request into `main`; PRs are merged with a merge commit