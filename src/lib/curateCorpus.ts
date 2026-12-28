import type { EpisodeBundle, TriviaQuestion } from "../types";
import { shuffleInPlace } from "../shuffle";
import { hashStringToSeed, mulberry32 } from "./seededRng";

/**
 * The bundled JSON is machine-extracted from fan transcripts, so it holds fragments, stage
 * directions and questions nobody could answer ("which word appears on this page?").
 * This step runs when the corpus loads and keeps only questions a fan can fairly answer.
 */

const LEADS = ["Jerry", "George", "Elaine", "Kramer"] as const;

/** Characters a fan can be expected to recognise from a line. */
const SUPPORTING = [
  "Newman", "Morty", "Helen", "Frank", "Estelle", "Susan", "Peterman", "Puddy", "Steinbrenner",
  "Mickey", "Jackie", "Bania", "Wilhelm", "Kruger", "Lippman", "Mr. Pitt", "Uncle Leo", "Poppie",
  "Soup Nazi", "Babu", "Bookman", "Davola", "Sue Ellen", "Mr. Ross", "Mrs. Ross",
] as const;

const SPEAKER_ALIASES: Record<string, string> = { Leo: "Uncle Leo", Elaien: "Elaine", Georgge: "George", Goerge: "George" };

/** Clip shows reuse older scenes, so credits and timeline questions about them are misleading. */
const CLIP_SHOWS = new Set([100, 101, 177, 178]);

const NAMED_ENTITIES: Record<string, string> = { amp: "&", quot: '"', apos: "'", nbsp: " ", lt: "<", gt: ">", hellip: "…" };
/** Windows-1252 punctuation that the source pages wrote as numeric entities. */
const CP1252: Record<number, string> = { 133: "…", 145: "‘", 146: "’", 147: "“", 148: "”", 150: "–", 151: "—" };

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/gu, (_, n: string) => CP1252[Number(n)] ?? String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/giu, (whole, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? whole);
}

export function extractQuote(question: string): string | null {
  const m = decodeEntities(question).match(/^Who says:\s*“([\s\S]+)”\s*\?$/u);
  return m ? m[1]!.replace(/\s+/gu, " ").trim() : null;
}

const STAGE_DIRECTION =
  /\b(enters|exits|walks (?:in|out|over|up|to)|picks up|hangs up|sits down|stands up|looks (?:at|around|over)|turns to|points to|dashes|leaves the|opens the door|cut to|scene|voice ?over)\b/iu;

/** True for a complete spoken line; false for fragments, stage directions and markup. */
export function isFairQuote(quote: string): boolean {
  const words = quote.split(/\s+/u);
  if (words.length < 5 || quote.length > 170) return false;
  if (!/^[A-Z“‘']/u.test(quote) || !/[.!?]$/u.test(quote)) return false;
  if (/[<>[\](){}*_|"“”:]|--|…$|\.{2,}$|\b[A-Z]{4,}\b|\b(?:Mr|Mrs|Ms|Dr)\.$/u.test(quote)) return false;
  if (STAGE_DIRECTION.test(quote)) return false;
  return new Set(words.map((w) => w.toLowerCase().replace(/\W/gu, ""))).size >= 4;
}

const NAME = String.raw`[A-Z][A-Za-z']+(?: [A-Z][A-Za-z']+){1,2}`;
const CREDIT = new RegExp(`^${NAME}(?: and ${NAME})?$`, "u");

/** Returns a tidy one- or two-name credit, or null when the source text was garbled. */
export function cleanCredit(raw: string): string | null {
  const s = decodeEntities(raw)
    .replace(/[.;,]?\s*(?:directed|written) by.*$/iu, "")
    .replace(/\s*&\s*/gu, " and ")
    .replace(/\bLary\b/gu, "Larry")
    .replace(/\bBurg\b/gu, "Berg")
    .replace(/\bAkerman\b/gu, "Ackerman")
    .replace(/\bTrainer\b/gu, "Trainor")
    .trim();
  return CREDIT.test(s) ? s : null;
}

function withOptions(q: TriviaQuestion, question: string, answer: string, foils: string[], rng: () => number): TriviaQuestion {
  const options = shuffleInPlace([answer, ...foils], rng);
  return { ...q, question, answer, options, correctIndex: options.indexOf(answer) };
}

function pick<T>(pool: readonly T[], n: number, rng: () => number): T[] {
  return shuffleInPlace([...pool], rng).slice(0, n);
}

function curateQuote(q: TriviaQuestion, rng: () => number): TriviaQuestion | null {
  const quote = extractQuote(q.question);
  if (!quote || !isFairQuote(quote)) return null;
  const answer = SPEAKER_ALIASES[q.answer] ?? q.answer;
  const isLead = (LEADS as readonly string[]).includes(answer);
  if (!isLead && !(SUPPORTING as readonly string[]).includes(answer)) return null;

  // Supporting characters also appear as wrong answers for the leads' lines, so an unusual name is not a tell.
  const supporting = SUPPORTING.filter((s) => s !== answer);
  const leads = LEADS.filter((s) => s !== answer);
  const foils = isLead && rng() < 0.6 ? [...leads] : [...pick(leads, 2, rng), ...pick(supporting, 1, rng)];
  return withOptions(q, `Who says: “${quote}”`, answer, foils, rng);
}

type Context = { byWriter: string[]; byDirector: string[]; timeline: EpisodeBundle[] };

function buildContext(episodes: EpisodeBundle[]): Context {
  const credits = (type: string) => [
    ...new Set(
      episodes.flatMap((ep) => ep.questions.filter((q) => q.type === type).map((q) => cleanCredit(q.answer))).filter((c) => c !== null),
    ),
  ];
  return {
    byWriter: credits("written_by"),
    byDirector: credits("directed_by"),
    timeline: episodes.filter((ep) => !CLIP_SHOWS.has(ep.seriesIndex)),
  };
}

const sharesName = (a: string, b: string) => {
  const names = new Set(a.split(" and "));
  return b.split(" and ").some((n) => names.has(n));
};

function curateCredit(q: TriviaQuestion, ep: EpisodeBundle, ctx: Context, rng: () => number): TriviaQuestion | null {
  const answer = cleanCredit(q.answer);
  if (!answer || CLIP_SHOWS.has(ep.seriesIndex)) return null;
  const wrote = q.type === "written_by";
  const foils = pick((wrote ? ctx.byWriter : ctx.byDirector).filter((c) => !sharesName(c, answer)), 3, rng);
  if (foils.length < 3) return null;
  return withOptions(q, `Who ${wrote ? "wrote" : "directed"} “${ep.title}”?`, answer, foils, rng);
}

function curateSeason(q: TriviaQuestion, ep: EpisodeBundle, rng: () => number): TriviaQuestion | null {
  if (ep.season < 1 || CLIP_SHOWS.has(ep.seriesIndex)) return null;
  const near = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .filter((s) => s !== ep.season)
    .sort((a, b) => Math.abs(a - ep.season) - Math.abs(b - ep.season))
    .slice(0, 4);
  return withOptions(q, `Which season is “${ep.title}” from?`, `Season ${ep.season}`, pick(near, 3, rng).map((s) => `Season ${s}`), rng);
}

function curateFirstAired(q: TriviaQuestion, ep: EpisodeBundle, ctx: Context, rng: () => number): TriviaQuestion | null {
  if (CLIP_SHOWS.has(ep.seriesIndex)) return null;
  // Same-night and same-week premieres are avoided by keeping every option at least eight episodes apart.
  const chosen = [ep];
  for (const other of shuffleInPlace([...ctx.timeline], rng)) {
    if (chosen.length === 4) break;
    if (chosen.every((c) => Math.abs(c.seriesIndex - other.seriesIndex) >= 8)) chosen.push(other);
  }
  if (chosen.length < 4) return null;
  const first = chosen.reduce((a, b) => (a.seriesIndex < b.seriesIndex ? a : b));
  return withOptions(q, "Which of these episodes aired first?", first.title, chosen.filter((c) => c !== first).map((c) => c.title), rng);
}

function curateQuestion(q: TriviaQuestion, ep: EpisodeBundle, ctx: Context, rng: () => number): TriviaQuestion | null {
  switch (q.type) {
    case "who_said":
      return curateQuote(q, rng);
    case "written_by":
    case "directed_by":
      return curateCredit(q, ep, ctx, rng);
    case "meta_season":
      return curateSeason(q, ep, rng);
    case "meta_airdate":
      return curateFirstAired(q, ep, ctx, rng);
    case "internet_series":
    case "running_gag":
    case "storyline":
      return withOptions(q, q.question, q.answer, q.options.filter((o) => o !== q.answer), rng);
    default:
      return null;
  }
}

/** Deterministic: the same corpus always yields the same questions, options and order. */
export function curateEpisodes(raw: EpisodeBundle[]): EpisodeBundle[] {
  const episodes = raw.map((ep) => ({ ...ep, title: decodeEntities(ep.title) }));
  const ctx = buildContext(episodes);
  const seen = new Set<string>();

  return episodes.map((ep) => {
    const questions: TriviaQuestion[] = [];
    const typesOnce = new Set<string>();
    for (const q of ep.questions) {
      const rng = mulberry32(hashStringToSeed(`curate|v1|${ep.seriesIndex}|${q.id}`));
      const next = curateQuestion(q, ep, ctx, rng);
      if (!next) continue;
      if (next.type === "who_said") {
        const key = next.question.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
      } else if (next.sourceKind !== "internet") {
        if (typesOnce.has(next.type)) continue;
        typesOnce.add(next.type);
      }
      questions.push(next);
    }
    return { ...ep, questions };
  });
}
