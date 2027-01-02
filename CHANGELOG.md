# Changelog

All notable changes to **Yada yada trivia** are documented here.

## [Unreleased]

### Guess the episode
- New daily game: name the episode from Jerry's, George's, Elaine's and Kramer's storylines, shown one at a time.
  81 episodes with hand-written storylines, a streak, a spoiler-free share and unlimited practice
- Opens directly at `?screen=guess`; each answer leads to that episode's quiz

### Fixed
- The “works offline” and install bars pushed the page down after it loaded

### Question quality
- Questions are filtered when they load: sentence fragments, stage directions, garbled credits and unanswerable
  question types are gone, which leaves about 1,300 of the 4,500 extracted questions
- 60 new hand-written questions about famous plots and catchphrases
- Timeline questions rewritten as “Which season?” and “Which aired first?”
- Answers are spread evenly across A to D
- The daily puzzle mixes dialogue, plots, timeline and credits. Puzzles for past dates differ from before
- The episode line no longer gives away “which season” answers

### Fixed
- The dark page background never rendered, so the title and footer were cream on white
- “Cast ledger” was offered with 354 questions but had none

### Changed
- Shorter home page with the daily puzzle first; plainer wording throughout
- After a wrong answer the quiz waits instead of moving on after a second

### Added
- Dynamic daily share OG images via `/api/og` (Vercel Edge)
- Display name for share text; “Challenge a friend” on daily results
- UTC streak at-risk reminder; PWA install prompt
- 180 episode SEO landings; `launchRouter` for deep links
- GitHub issue template for trivia QA; Search Console doc
- Shareable daily scores via `?d=&s=&t=` query params with landing card on home
- About and Trust screens; static SEO landings and regenerated `sitemap.xml`
- Episode (`?episode=`) and season (`?season=`) deep links from SEO pages
- UTC daily streak tracking (local device) with home and results integration
- Parallel season-shard corpus loading and idle prefetch warmup
- Running-gag supplemental question type (`running_gag`)
- GitHub Actions CI (unit, build, E2E, Lighthouse)
- Agent playbook (`AGENTS.md`) for parallel development lanes

### Changed
- App shell split into lazy-loaded screens; vendor code-splitting in Vite build
- QA reporting: GitHub issues, optional `mailto:` fallback, clipboard

## [1.0.0] — 2026-05

- Script-sourced Seinfeld trivia corpus (~4.5k prompts, 180 episodes)
- Daily UTC challenge, season silos, category labs, full-corpus marathons
- PWA with offline caching after first load
