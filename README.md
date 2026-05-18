# Apps on apps

A self-hosted platform for running all your small personal productivity apps in one place.

Build an app with Claude, Lovable, Codex, Replit, Bolt, or anything else that gives you a static bundle. Zip it. Drop it on the dashboard. It's live, with its own URL, its own icon, and its own slot in your personal app drawer.

One deployment. One login. All your tools in one place.

## What's in this repo

| Folder | What it is |
|---|---|
| `platform/` | The hosting engine. A Next.js app that handles uploads, storage, icons, and a launch grid. Built to deploy to Fly.io with a persistent SQLite database. |
| `apps/run-tracker/` | **Demo** app, a weekly running planner with localStorage. Shows the shape of a valid uploadable app. Not polished, just a reference. |

## How it works

1. You write a small web app. Vanilla HTML, CSS, and JavaScript works fine, or anything that builds to static files.
2. Zip the folder.
3. Open the platform's upload page, drag the zip in, give it a name and an icon.
4. The platform unpacks it, stores the files, and serves it at `/apps/your-app-slug/`.
5. Open the dashboard to see all your apps in one grid. Tap any one to launch it.

## Stack

* Next.js 16, React 19, TypeScript
* shadcn/ui on Tailwind v4
* SQLite via better-sqlite3 (one file, no external database)
* adm-zip for unpacking uploads
* Fly.io with a persistent volume for deployment

## Running locally

```bash
cd platform
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Deploying your own copy

The repo includes a `fly.toml` and a GitHub Actions workflow for Fly.io. To use them:

1. Install the Fly CLI and run `fly launch` from inside `platform/`.
2. Rename the app in `fly.toml`. The name `applaunch` is taken globally on Fly.
3. Set `APP_PASSWORD` as a Fly secret if you want a password gate.
4. Push to `main` and the workflow handles the rest.

## Demo app

`apps/run-tracker/` is intentionally a basic demo. It uses localStorage only, so it works as a static drop-in upload. Treat it as a reference shape, not a finished product.

## Status

Personal project. Code is public for portfolio purposes. No license attached, all rights reserved.
