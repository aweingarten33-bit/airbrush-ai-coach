# Automatic updates

Once a day `/api/watch` looks for news.

- **FDA notices about talc** are copied from the Federal Register and go live by themselves.
- **New court rulings** (CourtListener) **and medical studies** (PubMed) are drafted in plain words by the AI, checked against their own text in a second pass, and emailed to the owner. They go live only after "Approve".
- **News headlines** (GDELT, trusted news sites only) are put in the same email to read. They never go on the site by themselves.
- **Recruiting trials** on the treatment page are read from ClinicalTrials.gov when someone opens it.

If the table below does not exist, the site works normally with the entries in `src/content/record.ts`.

## The two checkers

Once a day `/api/check` looks at one company and one page, in turn, so everything is looked at again about every three weeks.

- **Company checker** reads the company's own source and the last ten days of headlines, and asks: is it still where we say it is?
- **Page checker** opens every source of one page, reports dead links, and asks: does anything there conflict with our page?

Both use at most two AI answers a day. The AI can only point at a line of the source; the code copies the words. They email the owner and can never change the site.

## Turn it on

Run `db/setup.sql` and set up the daily schedule: see `docs/hosting.md`.

## Limits

- Every source is free. Jury verdicts seldom appear in court searches, so the headlines are how you hear of them.
- State court rulings can be missed. No free source covers them all.
- An approval link works for anyone who has it. Do not forward the email.
- Podcast scripts and guides are not rewritten. They need a person.
