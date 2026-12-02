# self-help

A React app that tracks my own learning, built around one method I keep reusing: predict → try → read the error → look it up → ask for a hint (never the fix) → fix it myself → write the rule.

This replaces the "learning repo of markdown files" version of the idea. Instead of a folder of `.md` files per topic, the loop becomes the data model and UI of an app: topics, levels, rules, errors, flashcards and reviews are records I create and update as I go, and the app is the thing that nags me to review them on a schedule.

## Why this method (the short version)

Each step in the loop does a different job for memory:

| Step | Cognitive effect |
|---|---|
| Predict before running anything | Pretesting — a guess primes you to notice the right answer |
| Type it yourself, no copy-paste | Generation effect — self-produced info is remembered better |
| Read the error in *my* file, skip the stack trace | Forces attention on the actual cause |
| Look up docs / built-in help first | Builds the habit of self-service before asking for help |
| Ask for a hint only, never the full fix | Desirable difficulty — the struggle is what strengthens the memory |
| Fix it myself | Retrieval practice |
| Write the rule in one sentence | Chunking — many errors collapse into one reusable rule |
| Review in 1 day / 3 days / 1 week | Spacing — review beats cramming, consolidation happens during sleep |

The one-line version: **easy reading fades, effortful recall with feedback lasts.**

## What the app tracks, per topic

For each topic I'm learning (e.g. Jenkins, Docker, Kafka):

- **Roadmap** — levels/milestones as checkboxes
- **Levels** — one record per level, following the template below
- **Rules** — one-sentence lessons extracted from errors, numbered (R1, R2, ...)
- **Error log** — every error hit: message, real cause, fix, which rule it maps to
- **Flashcards** — Q&A pairs for spaced review
- **Reviews** — review dates and how each one went (independence should increase over time)

### Level record

```
Level N – <title>

Goal: what this level should prove

Prediction (written before running):
- I expect:
- Confidence (1–5):

What actually happened:
- Result: SUCCESS / FAILURE
- Key error lines:

Hints needed: <count — should trend toward 0 over time>

Fix:

Rule learned (one sentence → also saved to the topic's rule list):

Rewrite from memory: [ ] done the next day
```

### Error log entry

| Date | Error (key line) | Real cause | Fix | Rule # |
|---|---|---|---|---|

## The habit this is built around

- **Hint count per level** is the independence score. Level 1 might take 4 hints; by Level 5 it should take 0 — that's the proof the skill is actually mine.
- **Fixed prompt for AI help**, so "help" stays a hint and never becomes the answer:
  > "I'm practising <topic> Level N. Here is my file and the error. Give me a hint only, not the fix."

## First topic: Jenkins

Levels 1–8, starting from "hello pipeline" through `sh` steps, failure handling, and eventually pointing a real Jenkins job at this repo (`Pipeline script from SCM`, script path into the relevant level folder) once the pipelines are solid enough to run for real.

## Running the app

```
npm install
npm run dev
```

Data (topics, levels, rules, errors, flashcards, reviews) is stored in the browser's localStorage, seeded from `src/data/seed.js` on first load. This works standalone, on one device.

### Syncing across laptops (optional, free)

The app can also back this data up to a free [Supabase](https://supabase.com) project and pull it down on other laptops, signed in with just an email (no password, magic link).

1. Create a free project at [supabase.com](https://supabase.com/dashboard).
2. In the project's SQL Editor, run the contents of [`supabase/schema.sql`](supabase/schema.sql) once — it creates the `app_data` table with row-level security so you can only ever read/write your own row.
3. In **Project Settings -> API**, copy the **Project URL** and the **anon public** key.
4. Copy `.env.example` to `.env.local` and fill in both values:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
5. Restart `npm run dev`. The app now shows a "sync across your laptops" screen — enter your email, click the link it emails you, and you're signed in. Do the same on each laptop with the same email and they'll share the same data.

Without `.env.local` set, the app behaves exactly as before: localStorage only, no sign-in screen.

## Status

React app scaffolded (Vite). Topics/levels/rules/error-log/flashcards/reviews views in progress.
