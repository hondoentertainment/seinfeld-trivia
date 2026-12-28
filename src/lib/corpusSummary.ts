import type { CorpusBreakdown } from "./corpusStats";

/** Counts shown before the questions load. Regenerate with `npm run corpus-summary`; a test keeps them in step. */
export const CORPUS_SUMMARY = {
  episodeCount: 181,
  questionCount: 1321,
  bySeason: [
    { seasonIndex: 0, episodes: 1, questions: 3 },
    { seasonIndex: 1, episodes: 4, questions: 27 },
    { seasonIndex: 2, episodes: 12, questions: 90 },
    { seasonIndex: 3, episodes: 23, questions: 190 },
    { seasonIndex: 4, episodes: 24, questions: 152 },
    { seasonIndex: 5, episodes: 22, questions: 153 },
    { seasonIndex: 6, episodes: 24, questions: 162 },
    { seasonIndex: 7, episodes: 24, questions: 186 },
    { seasonIndex: 8, episodes: 22, questions: 153 },
    { seasonIndex: 9, episodes: 24, questions: 130 },
    { seasonIndex: 10, episodes: 1, questions: 75 },
  ],
  byType: [
    { type: "who_said", count: 680 },
    { type: "meta_season", count: 175 },
    { type: "meta_airdate", count: 174 },
    { type: "written_by", count: 112 },
    { type: "directed_by", count: 105 },
    { type: "storyline", count: 54 },
    { type: "internet_series", count: 12 },
    { type: "running_gag", count: 9 },
  ],
  distinctTypes: ["who_said","meta_season","meta_airdate","written_by","directed_by","storyline","internet_series","running_gag"],
} satisfies CorpusBreakdown;
