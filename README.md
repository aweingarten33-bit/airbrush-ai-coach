# airbrush-ai-coach

A mobile app that helps create abstract airbrush art by generating target images from canvas photos and style references using ControlNet + IP-Adapter.

**Working title only** — "Airbrush" is a taken name (a 50M-download selfie editor, plus a separate AI image generator). Pick a real name before any store submission.

## What's here (Phase 1)

Photo your in-progress canvas, optionally upload a style reference, and get back 2–4 generated images showing what the piece could become — with your canvas's structure preserved and the reference's style applied.

- `index.html` / `app.js` / `style.css` — plain HTML/JS/CSS test client at the repo root. Camera/file input, style reference upload, two tuning sliders, results grid. Try this first before investing in the native app.
- `/api` — Vercel serverless functions. `api/generate.js` runs edge detection on the canvas photo and kicks off a Replicate prediction (returns immediately); `api/predictions/[id].js` is polled by the client until the prediction finishes. Split this way because a full generation (30-90s) would exceed a serverless function's execution limit if we waited on it in one request.
- `/lib` — shared code: `replicate.js` (Replicate client + input-field mapping) and `preprocess.js` (edge detection).
- `/app` — stub for the React Native app. Not built yet — see `app/README.md`.

Voice coaching, live camera, and personal-style auto-detection are future phases, not built yet.

## Setup

### 1. Get a Replicate API token

Create an account at [replicate.com](https://replicate.com) and generate a token at `replicate.com/account/api-tokens`. Pricing is pay-per-image. Replicate does the actual GPU generation — Vercel only hosts the thin relay + static client.

### 2. Local dev

```bash
npm install -g vercel   # if you don't already have it
npm install
cp .env.example .env.local
# edit .env.local and set REPLICATE_API_TOKEN
vercel dev
```

`vercel dev` serves the static client and the `/api` functions together on one local port, so there's no CORS setup and no separate backend process to run.

**Before your first real generation:** open the model named in `.env.local`'s `REPLICATE_MODEL` on replicate.com and check its "API" tab for the actual input field names. The backend auto-detects them from the model's own schema, but if a field doesn't map (you'll see a `[replicate] no input field found for "..."` warning in the function logs), set `REPLICATE_FIELD_OVERRIDES` in `.env.local` to force the right names. Model slugs on Replicate change over time — this is flagged as an open decision in the build brief, not something to trust blindly.

## Tuning

Two dials matter most (exposed as sliders in the web client):

- **ControlNet scale** — how strongly output follows your canvas's structure. Too high: traces the photo rigidly. Too low: ignores it.
- **IP-Adapter scale** — how strongly the style reference is applied. Too high: loses the canvas. Too low: no visible effect.

The web client also shows the edge map that was actually sent to the model — useful for telling whether a bad result is a preprocessing problem or a scale-tuning problem. Edge detection itself is tunable via `PREPROCESS_MAX_DIMENSION` and `PREPROCESS_EDGE_THRESHOLD` in `.env.local`.

## Deploying

```bash
vercel        # preview deploy
vercel --prod # production deploy
```

Set `REPLICATE_API_TOKEN` (and `REPLICATE_MODEL` / `REPLICATE_FIELD_OVERRIDES` if you've changed them) as environment variables in the Vercel project settings, not just locally.

Two Vercel platform limits worth knowing about, both already designed around:
- **4.5MB request body cap** (flat, not configurable on any plan) — the web client downscales photos client-side before upload to stay well under it.
- **Serverless function execution limit** — `api/generate.js` doesn't wait for the image to finish generating; it starts a Replicate prediction and returns immediately, and the client polls `api/predictions/[id].js` for the result. `vercel.json` sets `maxDuration: 30` for both functions as headroom, well under even the Hobby plan's cap, since neither function actually blocks on generation.
