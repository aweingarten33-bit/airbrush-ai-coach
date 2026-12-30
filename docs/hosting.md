# Putting the site online

The site supports Vercel or a Docker host. The GoDaddy domain points at it.

1. **Site.** Choose a host:
   - **Vercel:** Import this repository and use the default Bun install and build commands. Vercel sets `VERCEL`, so the build emits `.vercel/output` in Vercel's Build Output API format.
   - **Docker:** Create a web service from this repository; the host finds the `Dockerfile`. It runs on Render, Google Cloud Run, or any server with Docker.

   Fill in the settings listed in `.env.example`.
2. **AI.** Create a free Cloudflare account, copy the account ID, and make a token that may only use Workers AI. Never add a payment card: past the free daily limit the AI then stops until midnight UTC, and the pages keep working.
3. **Voices.** Create a second, private service from the image `ghcr.io/remsky/kokoro-fastapi-cpu` (port 8880) and put its internal address in `VOICE_SERVER_URL`. Do not make it public. It speaks only the hosts' live answers and freshly made podcasts; everything else is already recorded in `public/voice`. It needs its own always-on server, which is seldom free. Without it, live answers appear as words on screen, and every recorded podcast still plays.
4. **Database.** Create a Supabase project and run `db/setup.sql` once in its SQL editor.
5. **Daily watch.** Schedule once a day at 11:00 UTC: `curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" "$SITE_URL/api/watch"`.
   Schedule the two checkers once a day at 12:00 UTC: `curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" "$SITE_URL/api/check"`.
6. **Domain.** Add the domain in the host's settings, then copy the DNS records it shows into GoDaddy. Nothing else is hosted at GoDaddy.

Before launch, check: `approved` in `src/content/sponsor.ts`, a spoken question on a real iPhone and Android phone, a test of the form, and the approval email.
