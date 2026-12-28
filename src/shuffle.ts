import { hashStringToSeed, mulberry32 } from "./lib/seededRng";

/** Fisher–Yates; mutates arr */
export function shuffleInPlace<T>(arr: T[], rng: () => number = Math.random): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomEpisode(episodes: import("./types").EpisodeBundle[], rng: () => number) {
  if (episodes.length === 0) throw new Error("No episodes.");
  const i = Math.floor(rng() * episodes.length);
  return episodes[i]!;
}

export function episodeQuizItems(ep: import("./types").EpisodeBundle): import("./types").QuizItem[] {
  return ep.questions.map((question, qIndexInEp) => ({
    episode: ep,
    question,
    qIndexInEp,
  }));
}

const MIN_EPISODE_ROUND = 8;

/** An episode's own questions, topped up from the same season when the episode has only a few. */
export function episodeRound(
  ep: import("./types").EpisodeBundle,
  episodes: import("./types").EpisodeBundle[],
  rng: () => number,
): import("./types").QuizItem[] {
  const own = episodeQuizItems(ep);
  if (own.length >= MIN_EPISODE_ROUND) return own;
  const season = Math.max(1, ep.season);
  const others = episodes.filter((e) => e.season === season && e.seriesIndex !== ep.seriesIndex);
  return [...own, ...marathonQuizItems(others, MIN_EPISODE_ROUND - own.length, rng)];
}

export function buildFullQuizPool(episodes: import("./types").EpisodeBundle[]): import("./types").QuizItem[] {
  const pool: import("./types").QuizItem[] = [];
  for (const ep of episodes) {
    for (let qi = 0; qi < ep.questions.length; qi++) {
      pool.push({
        episode: ep,
        question: ep.questions[qi]!,
        qIndexInEp: qi,
      });
    }
  }
  return pool;
}

export function marathonQuizItems(
  episodes: import("./types").EpisodeBundle[],
  count: number,
  rng: () => number,
): import("./types").QuizItem[] {
  const pool = buildFullQuizPool(episodes);
  shuffleInPlace(pool, rng);
  return pool.slice(0, Math.min(count, pool.length));
}

export function marathonQuizItemsWhere(
  episodes: import("./types").EpisodeBundle[],
  count: number,
  rng: () => number,
  predicate: (qi: import("./types").QuizItem) => boolean,
): import("./types").QuizItem[] {
  const pool = buildFullQuizPool(episodes).filter(predicate);
  if (pool.length === 0) return [];
  shuffleInPlace(pool, rng);
  return pool.slice(0, Math.min(count, pool.length));
}

export function marathonForSeason(
  episodes: import("./types").EpisodeBundle[],
  season: number,
  count: number,
  rng: () => number,
): import("./types").QuizItem[] {
  return marathonQuizItemsWhere(episodes, count, rng, (qi) => qi.episode.season === season);
}

export function marathonForTypes(
  episodes: import("./types").EpisodeBundle[],
  types: readonly string[],
  count: number,
  rng: () => number,
): import("./types").QuizItem[] {
  const set = new Set(types);
  return marathonQuizItemsWhere(episodes, count, rng, (qi) => set.has(qi.question.type));
}

/** Share of the daily puzzle per kind of question; lines of dialogue fill the rest. */
const DAILY_MIX: readonly { types: readonly string[]; share: number }[] = [
  { types: ["storyline", "running_gag", "internet_series"], share: 5 / 15 },
  { types: ["meta_season", "meta_airdate"], share: 2 / 15 },
  { types: ["written_by", "directed_by"], share: 1 / 15 },
];

/** Deterministic for a calendar day in UTC — same questions for everyone worldwide. */
export function dailyChallengeQuizItems(
  episodes: import("./types").EpisodeBundle[],
  dateKeyUtc: string,
  count: number,
): import("./types").QuizItem[] {
  const pool = buildFullQuizPool(episodes);
  const seed = hashStringToSeed(`seinfeld-trivia-daily|v2|${dateKeyUtc}`);
  const rng = mulberry32(seed);
  shuffleInPlace(pool, rng);

  const picked = new Set<import("./types").QuizItem>();
  for (const { types, share } of DAILY_MIX) {
    pool
      .filter((item) => types.includes(item.question.type))
      .slice(0, Math.round(share * count))
      .forEach((item) => picked.add(item));
  }
  for (const item of pool) {
    if (picked.size >= Math.min(count, pool.length)) break;
    if (item.question.type === "who_said") picked.add(item);
  }
  for (const item of pool) {
    if (picked.size >= Math.min(count, pool.length)) break;
    picked.add(item);
  }
  return shuffleInPlace([...picked], rng);
}

/** Every script-derived prompt in original series order (Pilot → finale). */
export function orderedFullCorpusRun(episodes: import("./types").EpisodeBundle[]): import("./types").QuizItem[] {
  const sorted = [...episodes].sort((a, b) => a.seriesIndex - b.seriesIndex);
  const out: import("./types").QuizItem[] = [];
  for (const ep of sorted) {
    for (let qi = 0; qi < ep.questions.length; qi++) {
      out.push({ episode: ep, question: ep.questions[qi]!, qIndexInEp: qi });
    }
  }
  return out;
}

export function shuffledFullCorpusRun(
  episodes: import("./types").EpisodeBundle[],
  rng: () => number,
): import("./types").QuizItem[] {
  const pool = buildFullQuizPool(episodes);
  shuffleInPlace(pool, rng);
  return pool;
}
