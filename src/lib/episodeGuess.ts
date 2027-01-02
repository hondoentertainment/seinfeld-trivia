import index from "../../data/episodes.json";
import { EPISODE_PLOTS, type EpisodePlot } from "../episodePlots";
import { mulberry32 } from "./seededRng";

export type GuessableEpisode = { title: string; season: number; seriesIndex: number; year: number };
export type GuessGame = { guesses: string[]; solved: boolean; done: boolean };

export const SKIP = "";
const KEY = "yada-guess-the-episode-v1";

const cleanTitle = (t: string) => t.replace(/&amp;/g, "&").replace(/ \(\d\)$/, "");

/** Every title once, in broadcast order. Two-part episodes are one entry, pointing at part one. */
export const EPISODES: GuessableEpisode[] = index.episodes.flatMap((e, i, all) => {
  const title = cleanTitle(e.title);
  if (i > 0 && cleanTitle(all[i - 1]!.title) === title) return [];
  return [{ title, season: e.season, seriesIndex: e.seriesIndex, year: 1900 + Number(/\d{2}$/.exec(e.airDate)?.[0]) }];
});

/** “the puffy shirt!”, “Puffy Shirt” and “puffyshirt” are all the same title. */
export function titleKey(text: string): string {
  return text.toLowerCase().replace(/&/g, "and").replace(/^\s*the\s+/, "").replace(/[^a-z0-9]/g, "");
}

const byKey = new Map(EPISODES.map((e) => [titleKey(e.title), e]));
export const findEpisode = (text: string) => byKey.get(titleKey(text)) ?? null;

/**
 * Plots in a fixed mixed order, so neighbours in the file never appear on neighbouring days.
 * Adding plots changes which one each date shows.
 */
const ORDER: EpisodePlot[] = (() => {
  const rng = mulberry32(1998);
  const list = [...EPISODE_PLOTS];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
})();

const dayNumber = (dateKeyUtc: string) => Math.round(Date.parse(`${dateKeyUtc}T00:00:00Z`) / 86_400_000);

export function plotForDate(dateKeyUtc: string): EpisodePlot {
  return ORDER[dayNumber(dateKeyUtc) % ORDER.length]!;
}

/** A practice plot that is neither today's nor one of the recent ones. */
export function practicePlot(avoid: string[], random: () => number = Math.random): EpisodePlot {
  const fresh = EPISODE_PLOTS.filter((p) => !avoid.includes(p.title));
  const pool = fresh.length ? fresh : EPISODE_PLOTS;
  return pool[Math.floor(random() * pool.length)]!;
}

export const newGuessGame = (): GuessGame => ({ guesses: [], solved: false, done: false });

/** One guess per clue. A wrong guess or a skip opens the next one. */
export function addGuess(game: GuessGame, plot: EpisodePlot, title: string): GuessGame {
  if (game.done) return game;
  const guesses = [...game.guesses, title];
  const solved = title !== SKIP && titleKey(title) === titleKey(plot.title);
  return { guesses, solved, done: solved || guesses.length >= plot.clues.length };
}

export const cluesShown = (game: GuessGame, plot: EpisodePlot) =>
  game.done ? plot.clues.length : Math.min(game.guesses.length + 1, plot.clues.length);

export function shareGrid(game: GuessGame, plot: EpisodePlot, dateKeyUtc: string, url: string): string {
  const squares = plot.clues.map((_, i) => {
    if (i >= game.guesses.length) return "⬛";
    if (game.solved && i === game.guesses.length - 1) return "🟩";
    return game.guesses[i] === SKIP ? "⬜" : "🟥";
  });
  const score = game.solved ? game.guesses.length : "X";
  return `Guess the Seinfeld episode, ${dateKeyUtc}: ${score}/${plot.clues.length}\n${squares.join("")}\n${url}`;
}

type Saved = Record<string, GuessGame>;

function isGame(g: unknown): g is GuessGame {
  const o = g as GuessGame | null;
  return !!o && Array.isArray(o.guesses) && o.guesses.every((x) => typeof x === "string") &&
    typeof o.solved === "boolean" && typeof o.done === "boolean";
}

export function loadGuessGames(): Saved {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!raw || typeof raw !== "object") return {};
    return Object.fromEntries(Object.entries(raw).filter(([, g]) => isGame(g)));
  } catch {
    return {};
  }
}

export function saveGuessGame(dateKeyUtc: string, game: GuessGame): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadGuessGames(), [dateKeyUtc]: game }));
  } catch {
    /* Without storage the game still works; it is just not remembered. */
  }
}

/** Days in a row solved. An unfinished today does not break the run; a missed one does. */
export function guessStreak(games: Saved, todayUtc: string): number {
  const key = (daysAgo: number) => new Date((dayNumber(todayUtc) - daysAgo) * 86_400_000).toISOString().slice(0, 10);
  let day = games[todayUtc]?.done ? 0 : 1;
  let run = 0;
  while (games[key(day)]?.solved) {
    run += 1;
    day += 1;
  }
  return run;
}
