# platform

The Next.js hosting engine for **Apps on apps**. See the [root README](../README.md) for the full project description.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server at http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | ESLint |

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Deploy

This folder is set up for Fly.io. The `fly.toml` mounts a persistent volume at `/data` for the SQLite database and uploaded app files.

```bash
fly launch     # first time, rename the app
fly deploy     # subsequent deploys
```

A GitHub Actions workflow at `.github/workflows/fly-deploy.yml` runs `fly deploy` on every push to `main`, using a `FLY_API_TOKEN` repo secret.
