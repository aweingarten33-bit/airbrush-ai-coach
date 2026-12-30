# TalcAndMeso

A reference site about mesothelioma after talc use. An ordinary Node app: it does not depend on any site builder.

## Project rules

- Guide pages are data: text lives in `src/content/guides.ts`, links in `src/content/sources.ts`, and `GuidePage` in `src/components/guide.tsx` renders them. Why: one layout keeps every guide consistent.
- Shared chrome (masthead, menu, the one bottom button, the Next link, footer) lives in `src/components/site.tsx`. Why: one place to change contact details and navigation.
- Form rules live in a plain schema file beside the server function (`src/lib/case-review.ts`) and are used by both the form and the server. Why: the browser and server can never disagree.
- Visual effects are CSS classes in `src/styles.css` toggled by `src/components/motion.tsx`; every effect must be switched off under `prefers-reduced-motion`.
- One box, `src/components/ask.tsx`, both searches and asks. Why: two boxes that do nearly the same thing confuse people.
- Read `DESIGN.md` before changing how anything looks or moves.
- Powders by name live in `src/content/powders.ts`. Plain text names only, never a logo, slogan or real packaging. Each needs a record entry or a sourced fact, and losses are shown next to wins. Never say a powder caused a cancer or always had asbestos in it.
- An AI answer or report that cites no real page is never shown.
- `/api/check` runs two agents (company checker, page checker; `src/lib/checks.ts`). They email the owner and must never change the site. The AI may only point at line numbers, never write a quote.
- One form, `src/components/story-form.tsx` at `/case-review`. Answers stay in the browser until the person sends them. One button per page at most leads there (`hasStoryButton` in `src/content/reference.ts`), and never on medical pages. Why: frightened readers get one calm choice, not many.
- Lawyer wording is plain, short and rare, but who pays is always said where it matters. Never call the site independent.
- All AI runs on Cloudflare's free plan (`src/lib/ai.server.ts`) and every AI function has a daily limit per visitor. Send the best passages, never the whole library. What the AI is told lives in `src/lib/prompts.ts`. Why: no cost to the owner or the visitor.
- Crisis words are caught by code (`src/lib/crisis.ts`), not by the AI. Why: 988 must show even when the AI is off.
- Who pays, names, phone and disclosures live only in `src/content/sponsor.ts`. Names show in three places: the footer of every page, About and the form's Send step. Everywhere else use `SPONSOR_PLAIN`. Never remove them from those three: advertising rules need them, and readers must be able to see who pays. While `approved` is false the site is a draft and the form must not store or send anything. Why: nobody's diagnosis goes anywhere before the sponsor has agreed to receive it.
- Verdicts, rulings and FDA actions live in `src/content/record.ts`, plus approved rows in the `record_updates` table (`docs/auto-updates.md`). Read them through `useRecord()` or `mergeRecord()`, never `RECORD` alone. Only text copied from an official source may go live without a person.
- The form has no AI and never suggests a brand, product or year. Why: suggestions can create false memories.
- AI answers cite `[slug#section]`, `[record:id]` or `[nct:ID]`; `src/lib/cite.ts` removes any that do not exist.
- AI output is requested as plain labelled lines and parsed by pure functions in `src/lib/studio.ts` (tested in `src/test/studio.test.ts`). Why: parsing stays testable and independent of model payload types.
- Podcasts are recorded ahead of time (`tools/record-voices.md`). After changing anything in `src/content/scripts.ts` or an episode, record again, or the tests fail. The device's own robotic voice is never used.
- All speech playback and microphone capture go through `src/lib/voice.ts`: one shared audio element, unlocked with `unlockAudio()` inside the tap that starts sound. Why: phones refuse audio that does not start from a tap.
- Company status lives in `src/content/companies.ts`. Every entry needs a source and the month it was last confirmed.
- Medical facts cite agencies, guidelines or studies. Never cite a law firm site or a competitor for a medical fact.
- Never invent reviewers, reviews, awards, statistics or endorsements.
- Guide covers are AI-made still lifes in `src/assets/covers` (modern objects, rooms or hands only, never faces or brands), each with a `caption` that says something the guide explains. The two body drawings come from `tools/make-art.py`.
- `preview/` builds a copy that needs no server. `preview/stubs.ts` stands in for the server functions; add one there when you add a server function. `preview/claude.ts` lets it answer, listen and speak through the viewer's own Claude. Nothing in `preview/` is used by the real site.
- Real pictures sit in `src/assets/real` and must be public domain or Creative Commons. Show the credit and keep the image unchanged.
