/** The topics offered on the home screen. Every playable question type belongs to exactly one. */
export type CategoryGroup = {
  id: string;
  label: string;
  subtitle: string;
  types: readonly string[];
};

export const CATEGORY_GROUPS: readonly CategoryGroup[] = [
  { id: "dialogue", label: "Who said it?", subtitle: "Match the line to the character", types: ["who_said"] },
  {
    id: "classics",
    label: "Plots and catchphrases",
    subtitle: "Famous storylines, jobs, schemes and sayings",
    types: ["storyline", "running_gag", "internet_series"],
  },
  { id: "timeline", label: "Timeline", subtitle: "Which season, and which came first", types: ["meta_season", "meta_airdate"] },
  { id: "credits", label: "Writers and directors", subtitle: "Who made each episode", types: ["written_by", "directed_by"] },
] as const;

const TYPE_PRETTY: Record<string, string> = {
  who_said: "Who said it",
  storyline: "Storylines",
  running_gag: "Running gags",
  internet_series: "About the show",
  meta_season: "Which season",
  meta_airdate: "Which came first",
  written_by: "Written by",
  directed_by: "Directed by",
};

export function readableTypeName(raw: string): string {
  return TYPE_PRETTY[raw] ?? raw.replace(/_/g, " ");
}
