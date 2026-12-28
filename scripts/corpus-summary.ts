/** Prints the counts of playable questions, for `src/lib/corpusSummary.ts`. Run: npm run corpus-summary */
import { buildCorpusBreakdown } from "../src/lib/corpusStats";
import { loadEpisodes } from "../src/loadTriviaCorpus";

console.log(JSON.stringify(buildCorpusBreakdown(await loadEpisodes()), null, 2));
