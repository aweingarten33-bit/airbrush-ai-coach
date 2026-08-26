# React Native app — not started yet

This is a stub. Per the build brief, the native app comes *after* the web
test client (`index.html` / `app.js` at the repo root) proves the generated
image quality is worth building on.

When it's time to build it, it should call the same `/api/generate` and
`/api/predictions/[id]` endpoints (Vercel serverless functions) that the web
client uses. Phase 1 screens only: camera/photo capture → style reference →
params → generate → results. No live camera, no voice — those are later
phases.
