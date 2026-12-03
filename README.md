# Food — Pakwan Shop & Restaurant Management

See [SCOPE.md](SCOPE.md) for features and [PLAN-PHASE-1.md](PLAN-PHASE-1.md) for the current plan.

## Requirements

- Node.js 22+
- Docker (for PostgreSQL)

## Getting started

```bash
cp .env.example .env    # first time only
npm install
npm run db:up           # PostgreSQL on localhost:5433
npm run migration:run -w @food/api
npm run build -w @food/api
node apps/api/dist/users/seed-owner.js --username owner --password <password> --full-name "Owner Name"
npm run dev             # web on :3000, API on :4000
```

Then open http://localhost:3000 and sign in as the owner.

The local dev database already has test data, for local development only:

- Owner: username `owner`, password `owner12345`
- Cashier at the "Saddar" branch: username `ali`, password `cashier123`
- Menu: category "Mithai" with "Gulab Jamun" (Rs 1,200 per kg); table "T1" at Saddar; tax rate 16%; `ali` has an open shift with Rs 2,000 opening cash

> Run the seed script with `node` directly, not through `npm run`: on Windows, npm passes arguments through `cmd.exe`, which adds `^` characters to values that contain spaces.

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Builds shared, API and web |
| `npm run typecheck` | Type-checks every workspace |
| `npm test` | Runs every workspace's tests |
| `npm run lint` | Lints every workspace |
| `npm run format` | Formats the repo with Prettier |
| `npm run migration:run -w @food/api` | Applies pending database migrations |
| `npm run migration:generate -w @food/api -- src/database/migrations/<Name>` | Generates a migration from entity changes |
| `npm run test:e2e -w @food/api` | Runs API end-to-end tests (needs the database running) |

## Structure

| Path | Contents |
|---|---|
| `apps/api` | NestJS backend |
| `apps/web` | Next.js frontend (POS + admin) |
| `packages/shared` | Types and business rules shared by API and web |
