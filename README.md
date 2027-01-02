# Yada yada trivia

A Seinfeld quiz with a new 15-question puzzle every day. Everyone gets the same questions, so scores can be compared.

**Play:** https://seinfeld-trivia-navy.vercel.app

You can also play by topic (who said it, plots, timeline, writers and directors), by season, or by episode. It works offline after the first visit. There are no accounts; streaks and scores stay in your browser.

## Run it

Requires Node 20 or later.

```bash
npm install
npm run dev        # development server
npm test           # unit tests
npm run build      # type check and production build
npm run test:e2e   # browser tests (first run: npx playwright install chromium)
```

## Where the questions come from

| Source | File | Notes |
|--------|------|-------|
| Fan transcripts at SeinfeldScripts.com | `data/trivia/` | 4,500 questions extracted by script |
| Hand-written | `src/classicTrivia.ts`, `src/supplementalTrivia.ts` | Plots, catchphrases and facts about the show |

**Guess the episode** uses its own hand-written data in `src/episodePlots.ts`: four storylines for each of 81 episodes, hardest first. `src/lib/episodeGuess.ts` picks the daily one and checks titles against `data/episodes.json`. Tests reject unknown titles and clues that contain a telling word from the title.

Extracted questions include fragments and mislabelled speakers, so `src/lib/curateCorpus.ts` filters and rewrites them when the app loads. About 1,300 questions remain. The filter gives the same result every time, which keeps the daily puzzle the same for everyone. Changing the filter or the data changes the puzzles for past dates too.

To add a question, add a line to `src/classicTrivia.ts`, run `npm run corpus-summary`, and copy the new counts into `src/lib/corpusSummary.ts`.

## Layout

- `src/App.tsx` holds the quiz state; screens are in `src/screens/`
- `src/shuffle.ts` builds each kind of round
- `api/og.tsx` draws the preview image for shared scores (Vercel Edge)
- `scripts/` holds the extraction and landing-page generators

## Settings

All are optional and set at build time: `VITE_SITE_CANONICAL`, `VITE_FEEDBACK_GITHUB_REPO`, `VITE_FEEDBACK_EMAIL`.

This is a fan project with no connection to the show or its owners.
