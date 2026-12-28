import type { QuizRunConfig } from "./types";

export function quizUiStrings(run: QuizRunConfig): {
  subtitle: string;
  resultsTitle: string;
  replayHint: string;
} {
  switch (run.mode) {
    case "episode":
      return {
        subtitle: "Episode quiz",
        resultsTitle: "Episode results",
        replayHint: "Replay this episode",
      };
    case "marathon_random":
      return {
        subtitle: `Random mix · ${run.count} questions`,
        resultsTitle: "Random mix results",
        replayHint: "New mix, same length",
      };
    case "daily":
      return {
        subtitle: `Daily puzzle · ${run.dateKeyUtc}`,
        resultsTitle: "Daily puzzle results",
        replayHint: "Replay today's puzzle",
      };
    case "season":
      return {
        subtitle:
          run.season === 0
            ? `Pilot & specials · ${run.count} questions`
            : `Season ${run.season} · ${run.count} questions`,
        resultsTitle:
          run.season === 0 ? "Pilot & specials · results" : `Season ${run.season} · results`,
        replayHint: "New questions, same season",
      };
    case "categories":
      return {
        subtitle: `${run.categoryLabel} · ${run.count} questions`,
        resultsTitle: `${run.categoryLabel} · results`,
        replayHint: "New questions, same topic",
      };
    case "miss_retry":
      return {
        subtitle: run.sourceSummary
          ? `Retry misses · ${run.count} (${run.sourceSummary})`
          : `Retry misses · ${run.count}`,
        resultsTitle: "Retry results",
        replayHint: "Try these again",
      };
    case "full_corpus":
      return run.order === "broadcast"
        ? {
            subtitle: `Every question, in order · ${run.poolSize}`,
            resultsTitle: "Every question · results",
            replayHint: "Play them all again",
          }
        : {
            subtitle: `Every question, shuffled · ${run.poolSize}`,
            resultsTitle: "Every question · results",
            replayHint: "Shuffle and play again",
          };
  }
}
