import { beforeEach, describe, expect, it, vi } from "vitest";
import { EPISODE_PLOTS } from "../episodePlots";
import {
  addGuess, cluesShown, EPISODES, findEpisode, guessStreak, loadGuessGames, newGuessGame, plotForDate,
  practicePlot, saveGuessGame, shareGrid, SKIP, titleKey,
} from "./episodeGuess";

const plot = EPISODE_PLOTS.find((p) => p.title === "The Contest")!;
const play = (...guesses: string[]) => guesses.reduce((g, t) => addGuess(g, plot, t), newGuessGame());

describe("episode plots", () => {
  it("name real episodes, once each, with four clues by different people", () => {
    expect(new Set(EPISODE_PLOTS.map((p) => p.title)).size).toBe(EPISODE_PLOTS.length);
    for (const p of EPISODE_PLOTS) {
      expect(findEpisode(p.title)?.title, p.title).toBe(p.title);
      expect(p.clues, p.title).toHaveLength(4);
      expect(new Set(p.clues.map((c) => c.who)).size, p.title).toBe(4);
      for (const c of p.clues) {
        expect(["Jerry", "George", "Elaine", "Kramer", "Everyone"], p.title).toContain(c.who);
        expect(c.text.length, c.text).toBeGreaterThan(20);
      }
    }
  });

  it("never use a telling word from the title", () => {
    const harmless = new Set(["george", "jerry", "show", "little", "code"]);
    for (const p of EPISODE_PLOTS) {
      const words = p.title.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && w !== "the" && !harmless.has(w));
      for (const c of p.clues) {
        for (const w of words) expect(c.text.toLowerCase(), `${p.title}: ${c.text}`).not.toMatch(new RegExp(`\\b${w}`));
      }
    }
  });
});

describe("titles", () => {
  it("lists two-part episodes once and decodes symbols", () => {
    const titles = EPISODES.map((e) => e.title);
    expect(titles.filter((t) => t.startsWith("The Boyfriend"))).toEqual(["The Boyfriend"]);
    expect(titles).toContain("The Mom & Pop Store");
    expect(new Set(titles.map(titleKey)).size).toBe(titles.length);
    for (const e of EPISODES) expect(e.year >= 1989 && e.year <= 1998, e.title).toBe(true);
  });

  it("forgives case, punctuation and a missing The", () => {
    expect(findEpisode(" puffy shirt ")?.title).toBe("The Puffy Shirt");
    expect(findEpisode("the nonfat yogurt")?.title).toBe("The Non-Fat Yogurt");
    expect(findEpisode("The Shirt")).toBeNull();
    expect(findEpisode("")).toBeNull();
  });
});

describe("playing", () => {
  it("opens one storyline per wrong guess or skip, then ends", () => {
    expect(cluesShown(newGuessGame(), plot)).toBe(1);
    const two = play("The Pick", SKIP);
    expect(cluesShown(two, plot)).toBe(3);
    expect(two.done).toBe(false);
    const won = addGuess(two, plot, "The Contest");
    expect(won).toMatchObject({ solved: true, done: true });
    expect(addGuess(won, plot, "The Pick")).toBe(won);
    expect(play(SKIP, SKIP, SKIP, SKIP)).toMatchObject({ solved: false, done: true });
  });

  it("shares squares without naming the episode", () => {
    expect(shareGrid(play("The Pick", SKIP, "The Contest"), plot, "2027-01-02", "u")).toBe(
      "Guess the Seinfeld episode, 2027-01-02: 3/4\n🟥⬜🟩⬛\nu",
    );
    expect(shareGrid(play(SKIP, SKIP, SKIP, SKIP), plot, "2027-01-02", "u")).toContain("X/4\n⬜⬜⬜⬜");
  });

  it("shows every plot once before repeating", () => {
    const day = (i: number) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const titles = EPISODE_PLOTS.map((_, i) => plotForDate(day(i)).title);
    expect(new Set(titles).size).toBe(EPISODE_PLOTS.length);
    const rest = EPISODE_PLOTS.slice(1).map((p) => p.title);
    expect(practicePlot(rest).title).toBe(EPISODE_PLOTS[0]!.title);
  });
});

describe("streak", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });

  it("counts solved days in a row and waits for today", () => {
    const won = { guesses: ["x"], solved: true, done: true };
    const lost = { guesses: ["x"], solved: false, done: true };
    saveGuessGame("2026-12-31", won);
    saveGuessGame("2027-01-01", won);
    expect(guessStreak(loadGuessGames(), "2027-01-02")).toBe(2);
    saveGuessGame("2027-01-02", won);
    expect(guessStreak(loadGuessGames(), "2027-01-02")).toBe(3);
    saveGuessGame("2027-01-02", lost);
    expect(guessStreak(loadGuessGames(), "2027-01-02")).toBe(0);
  });

  it("ignores damaged storage", () => {
    localStorage.setItem("yada-guess-the-episode-v1", '{"2027-01-01":{"guesses":5}}');
    expect(loadGuessGames()).toEqual({});
  });
});
