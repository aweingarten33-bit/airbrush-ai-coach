# airbrush-ai-coach

A mobile app that helps create abstract airbrush art by generating target images from canvas photos and style references using ControlNet + IP-Adapter.

**Working title only** — "Airbrush" is a taken name (a 50M-download selfie editor, plus a separate AI image generator). Pick a real name before any store submission.

## What's here (Phase 1)

Photo your in-progress canvas, optionally upload a style reference, and get back 2–4 generated images showing what the piece could become — with your canvas's structure preserved and the reference's style applied.

- `/backend` — thin Node/Express broker. Holds the Replicate API key, runs edge detection on the canvas photo, calls a hosted Replicate ControlNet + IP-Adapter model, returns image URLs. No GPU here — deploy it on Render.
- `/web` — plain HTML/JS/CSS test client. Camera/file input, style reference upload, two tuning sliders, results grid. Try this first before investing in the native app.
- `/app` — stub for the React Native app. Not built yet — see `app/README.md`.

Voice coaching, live camera, and personal-style auto-detection are future phases, not built yet.

## Setup

### 1. Get a Replicate API token

Create an account at [replicate.com](https://replicate.com) and generate a token at `replicate.com/account/api-tokens`. Pricing is pay-per-image.

### 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env and set REPLICATE_API_TOKEN
npm install
npm run dev
```

Runs on `http://localhost:3001` by default. `GET /health` should return `{ "ok": true }`.

**Before your first real generation:** open the model named in `.env`'s `REPLICATE_MODEL` on replicate.com and check its "API" tab for the actual input field names. The backend auto-detects them from the model's own schema, but if a field doesn't map (you'll see a `[replicate] no input field found for "..."` warning in the server log), set `REPLICATE_FIELD_OVERRIDES` in `.env` to force the right names. Model slugs on Replicate change over time — this is flagged as an open decision in the build brief, not something to trust blindly.

### 3. Web client

`/web` is static — no build step. Open `web/index.html` directly in a browser, or serve it:

```bash
cd web
npx serve .
```

If your backend isn't on `localhost:3001`, set `window.API_BASE` before `app.js` loads (e.g. add a `<script>window.API_BASE = "https://your-backend.onrender.com"</script>` in `index.html`).

## Tuning

Two dials matter most (exposed as sliders in the web client):

- **ControlNet scale** — how strongly output follows your canvas's structure. Too high: traces the photo rigidly. Too low: ignores it.
- **IP-Adapter scale** — how strongly the style reference is applied. Too high: loses the canvas. Too low: no visible effect.

The web client also shows the edge map that was actually sent to the model — useful for telling whether a bad result is a preprocessing problem or a scale-tuning problem. Edge detection itself is tunable via `PREPROCESS_MAX_DIMENSION` and `PREPROCESS_EDGE_THRESHOLD` in `backend/.env`.

## Deploying

- **Backend → Render**: web service, root `backend/`, build `npm install`, start `npm start`. Set `REPLICATE_API_TOKEN` and `WEB_ORIGIN` (your deployed web client's origin) as environment variables.
- **Web → anywhere static** (Render static site, Vercel, Netlify, GitHub Pages). Point `API_BASE` at the deployed backend.

GPU generation runs on Replicate, not Render — Render only hosts the thin relay.
