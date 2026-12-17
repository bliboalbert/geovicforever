# GEOVIC Forever

Faithful front-end recreation of [geovicforever.com](https://geovicforever.com) — George & Victoria’s wedding site (June 19, 2027, Lexington & Georgetown, Kentucky).

## Stack

- Vite + React 19 + TypeScript
- React Router (home + bridal party page)
- Custom CSS ported from the live Lovable/Tailwind wedding stylesheet
- Public assets under `public/site-assets` and `public/party`

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build
npm run preview
```

### RSVP

By default the form POSTs to the live Google Apps Script endpoint (same payload shape / `localStorage` reply id). The backend that writes the Google Sheet and emails the invitee lives in [`apps-script/rsvp/`](./apps-script/rsvp/) — deploy that `Code.gs` as a new version of the existing web app (**Who has access: Anyone**). See [`apps-script/rsvp/README.md`](./apps-script/rsvp/README.md) for the required smoke test (incognito GET `/exec` must return JSON, not a Google sign-in page).

- Stub locally (no network write): `VITE_RSVP_STUB=1 npm run dev`
- Override endpoint: `VITE_RSVP_ENDPOINT=https://… npm run dev`

## Pages

- `/` — hero, welcome, Celebration outline, then soft-gated sections (story, details, stay, RSVP, gifts)
- `/bridalhtml-3a6a09d13fb4ee8e` — The Wedding Party (also linked as `/bridal`)
- Shareable deep links: `/#rsvp` and `/#details` open without a prior outline unlock
- Static: `/robots.txt`, `/sitemap.xml`, `/geovic-wedding.ics`

## Content

Copy and links live in `src/data/site.json` and `src/data/bridal.json` for easy edits.

Production deploys from GitHub `main` via Vercel auto-deploy on merge.
