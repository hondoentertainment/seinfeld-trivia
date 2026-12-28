import { beforeAll, describe, expect, it } from "vitest";
import { loadEpisodes } from "../loadTriviaCorpus";
import { dailyChallengeQuizItems, episodeRound } from "../shuffle";
import type { EpisodeBundle, TriviaQuestion } from "../types";
import { CATEGORY_GROUPS } from "./categories";
import { buildCorpusBreakdown } from "./corpusStats";
import { CORPUS_SUMMARY } from "./corpusSummary";
import { cleanCredit, curateEpisodes, decodeEntities, extractQuote, isFairQuote } from "./curateCorpus";
import { validateQuestionStructure } from "./triviaQuality";

let episodes: EpisodeBundle[];
let questions: TriviaQuestion[];

beforeAll(async () => {
  episodes = await loadEpisodes();
  questions = episodes.flatMap((e) => e.questions);
});

describe("text helpers", () => {
  it("decodes the Windows-1252 entities used by the transcripts", () => {
    expect(decodeEntities("it&#146;s Mom &amp; Pop")).toBe("it’s Mom & Pop");
  });

  it("pulls the quote out of a question", () => {
    expect(extractQuote("Who says: “Hello,  Newman.”?")).toBe("Hello, Newman.");
    expect(extractQuote("Which season?")).toBeNull();
  });

  it.each([
    "I love it when guys call me the next day.",
    "You can't eat this soup standing up, your knees buckle.",
  ])("accepts a complete line: %s", (q) => expect(isFairQuote(q)).toBe(true));

  it.each([
    ["fragment", "makes a decision, and dashes out into the traffic."],
    ["cut off", "She's at Mr. Pitt's, I think I got the number…"],
    ["markup", "Lemme call her. <Picks up the phone.> She's there."],
    ["stage direction", "Jerry enters the apartment with all his bags."],
    ["speaker bleed", "Excuse me. PEGGY I guess I never met Susie."],
    ["too short", "Oh, yeah."],
  ])("rejects a %s", (_, q) => expect(isFairQuote(q)).toBe(false));

  it("repairs or rejects credits", () => {
    expect(cleanCredit("Tom Gammill & Max Pross")).toBe("Tom Gammill and Max Pross");
    expect(cleanCredit("Peter Mehlman. Directed by Tom Cherones")).toBe("Peter Mehlman");
    expect(cleanCredit("Lary David")).toBe("Larry David");
    expect(cleanCredit("Alec Berg and")).toBeNull();
    expect(cleanCredit("Tom")).toBeNull();
  });
});

describe("playable questions", () => {
  it("are all well formed, with four different options", () => {
    for (const q of questions) {
      expect(validateQuestionStructure(q)).toEqual([]);
      expect(new Set(q.options).size).toBe(4);
    }
  });

  it("contain no leftover markup", () => {
    const text = questions.map((q) => [q.question, ...q.options].join("\n")).join("\n");
    expect(text).not.toMatch(/&#?\w+;|<|\bSeinfeldScripts\b/u);
  });

  it("do not favour one answer position", () => {
    for (const position of [0, 1, 2, 3]) {
      const share = questions.filter((q) => q.correctIndex === position).length / questions.length;
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.3);
    }
  });

  it("order episodes correctly in “aired first” questions", () => {
    const indexOf = new Map(episodes.map((e) => [e.title, e.seriesIndex]));
    for (const q of questions.filter((x) => x.type === "meta_airdate")) {
      const first = [...q.options].sort((a, b) => indexOf.get(a)! - indexOf.get(b)!)[0];
      expect(q.answer).toBe(first);
    }
  });

  it("each belong to exactly one topic", () => {
    for (const type of new Set(questions.map((q) => q.type))) {
      expect(CATEGORY_GROUPS.filter((g) => g.types.includes(type))).toHaveLength(1);
    }
  });

  it("match the counts shown before loading", () => {
    expect(CORPUS_SUMMARY).toEqual(buildCorpusBreakdown(episodes));
  });

  it("are the same on every load, so a daily puzzle is shared by everyone", async () => {
    const raw = await Promise.all([1, 2].map((n) => import(`../../data/trivia/season-0${n}.json`).then((m) => m.default)));
    expect(curateEpisodes(raw.flat())).toEqual(curateEpisodes(raw.flat()));
  });
});

describe("rounds", () => {
  it("mixes topics in the daily puzzle", () => {
    for (const date of ["2026-12-28", "2027-01-01", "2027-02-14"]) {
      const types = dailyChallengeQuizItems(episodes, date, 15).map((i) => i.question.type);
      expect(types).toHaveLength(15);
      expect(types.filter((t) => t === "who_said")).toHaveLength(7);
      expect(types.filter((t) => t.startsWith("meta_"))).toHaveLength(2);
    }
  });

  it("gives every episode a full round", () => {
    for (const ep of episodes) {
      const items = episodeRound(ep, episodes, Math.random);
      expect(items.length).toBeGreaterThanOrEqual(8);
    }
  });
});
