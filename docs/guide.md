# Guide

## Build and run

You need Node 22.12 or later. Node 20.19 and later 20.x versions also work.

| Command | What it does |
|---|---|
| `npm install` | Installs what the site needs |
| `npm run dev` | Runs it locally and reloads as you save |
| `npm run build` | Writes the finished site to `dist/`, with the home page, the Batin write-up and the 404 page already rendered as HTML, plus the caching rules in `dist/_headers` |
| `npm run preview` | Serves `dist/` locally |
| `npm run lint` | Checks the code with ESLint |

PostHog analytics are off unless `VITE_POSTHOG_KEY` is set in a gitignored `.env`. `VITE_POSTHOG_HOST` is optional and defaults to PostHog's US servers.

Cloudflare builds and deploys every push to `main`, and gives every other branch a preview address. The settings are in [`wrangler.jsonc`](../wrangler.jsonc).

Browsers keep the files in `/assets/` for a year without asking again, because their names change whenever their content does. The build writes one rule per file to `dist/_headers`. Everything else keeps its name when it changes, so browsers check it on every visit.

## Private analytics at /admin/

`/admin/` is a dashboard of the site's PostHog numbers. It isn't linked from the site, isn't in the sitemap and is marked `noindex`. Cloudflare Access (Zero Trust) guards `www.zakiamin.com/admin`, so only the allowed email can sign in. The page itself holds no data: it asks the Worker for `/admin/api/stats`, and the Worker checks the Access login token before it queries PostHog (`worker/access.js`, `worker/stats.js`).

- Settings that aren't secret live in `vars` in `wrangler.jsonc`: `POSTHOG_API_HOST`, `POSTHOG_PROJECT_ID`, `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`.
- The PostHog personal API key (read-only `query:read` scope) is the `POSTHOG_PERSONAL_API_KEY` secret. Set it in the Cloudflare dashboard under Workers, zakiamin, Settings, Variables and Secrets, or with `npx wrangler secret put POSTHOG_PERSONAL_API_KEY`.
- Locally, `npm run dev` and `/admin/?sample` show made-up numbers. To call the real API under `npx wrangler dev`, run `npm run build` first, then put `ADMIN_LOCAL_DEV=true` (which skips the login check on localhost only) and the key in a gitignored `.dev.vars`.
- The "Stop counting this browser" switch on the page keeps your own visits out of the numbers in that browser.
