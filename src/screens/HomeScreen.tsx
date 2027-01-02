import { DisplayNameCard } from "../components/DisplayNameCard";
import { CATEGORY_GROUPS, type CategoryGroup } from "../lib/categories";
import { countQuestionsForTypes, type CorpusBreakdown } from "../lib/corpusStats";
import { isStreakAtRiskToday } from "../lib/dailyStreak";
import { seasonTitle } from "../lib/seasonTitle";

export type HomeScreenProps = {
  corpus: CorpusBreakdown;
  dateKeyUtc: string;
  dailyCount: number;
  dailyStreak: { current: number; best: number } | null;
  isLoading: boolean;
  onDaily: () => void;
  onGuess: () => void;
  onCategory: (category: CategoryGroup, count: number) => void;
  onSeason: (season: number) => void;
  onRandomEpisode: () => void;
  onBrowse: () => void;
  onRandomMix: (count: number) => void;
  onFullCorpus: (order: "broadcast" | "shuffled") => void;
  onStats: () => void;
};

const QUICK_ROUND = 15;

function formatDate(dateKeyUtc: string): string {
  return new Date(`${dateKeyUtc}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function streakLine(streak: { current: number; best: number } | null): string | null {
  if (!streak || streak.best === 0) return null;
  if (streak.current === 0) return `Your best streak is ${streak.best}. Start a new one today.`;
  const line = `Streak: ${streak.current} (best ${streak.best}).`;
  return isStreakAtRiskToday() ? `${line} Play before midnight UTC to keep it.` : line;
}

export function HomeScreen(props: HomeScreenProps) {
  const { corpus, isLoading } = props;
  const streak = streakLine(props.dailyStreak);
  const seasons = corpus.bySeason.filter((s) => s.seasonIndex >= 1 && s.seasonIndex <= 9);

  return (
    <>
      <section className="card daily-hero" aria-labelledby="daily-heading">
        <p className="daily-date">{formatDate(props.dateKeyUtc)}</p>
        <h2 id="daily-heading">Today’s puzzle</h2>
        <p className="card-muted" style={{ margin: 0 }}>
          {props.dailyCount} questions. Everyone gets the same ones.
        </p>
        {streak ? (
          <p className="card-muted daily-streak-line" role="status">
            {streak}
          </p>
        ) : null}
        <button type="button" className="btn btn-teal" onClick={props.onDaily} disabled={isLoading}>
          {isLoading ? "Loading…" : "Play today’s puzzle"}
        </button>
      </section>

      <section className="card guess-hero" aria-labelledby="guess-heading">
        <div>
          <h2 className="card-heading" id="guess-heading">
            Guess the episode
          </h2>
          <p className="card-muted" style={{ margin: "0.25rem 0 0" }}>
            What were Jerry, George, Elaine and Kramer each up to? Name the episode in as few storylines as you can.
          </p>
        </div>
        <button type="button" className="btn btn-teal" onClick={props.onGuess}>
          Play today’s episode
        </button>
      </section>

      <section className="card" aria-labelledby="topics-heading">
        <h2 className="card-heading" id="topics-heading">
          Pick a topic
        </h2>
        <div className="mode-grid">
          {CATEGORY_GROUPS.map((cat) => {
            const count = Math.min(QUICK_ROUND, countQuestionsForTypes(corpus, cat.types));
            return (
              <button
                key={cat.id}
                type="button"
                className="btn btn-ghost-light mode-card"
                disabled={isLoading || count === 0}
                onClick={() => props.onCategory(cat, count)}
              >
                {cat.label}
                <small>{cat.subtitle}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card" aria-labelledby="rewatch-heading">
        <h2 className="card-heading" id="rewatch-heading">
          Rewatching?
        </h2>
        <div className="season-grid">
          {seasons.map(({ seasonIndex }) => (
            <button
              key={seasonIndex}
              type="button"
              className="btn btn-ghost-light"
              disabled={isLoading}
              onClick={() => props.onSeason(seasonIndex)}
            >
              {seasonTitle(seasonIndex)}
            </button>
          ))}
        </div>
        <div className="length-row">
          <button type="button" className="btn btn-ghost-light" onClick={props.onBrowse}>
            Choose an episode
          </button>
          <button type="button" className="btn btn-ghost-light" onClick={props.onRandomEpisode} disabled={isLoading}>
            Random episode
          </button>
        </div>
      </section>

      <details className="card more-modes">
        <summary>Longer games and settings</summary>
        <h3 className="card-heading">Random mix</h3>
        <div className="length-row">
          {[10, 25, 50, 100].map((n) => (
            <button key={n} type="button" className="btn btn-ghost-light" disabled={isLoading} onClick={() => props.onRandomMix(n)}>
              {n} questions
            </button>
          ))}
        </div>
        <h3 className="card-heading" style={{ marginTop: "1.25rem" }}>
          All {corpus.questionCount.toLocaleString()} questions
        </h3>
        <div className="length-row">
          <button type="button" className="btn btn-ghost-light" disabled={isLoading} onClick={() => props.onFullCorpus("broadcast")}>
            In episode order
          </button>
          <button type="button" className="btn btn-ghost-light" disabled={isLoading} onClick={() => props.onFullCorpus("shuffled")}>
            Shuffled
          </button>
          <button type="button" className="btn btn-ghost-light" onClick={props.onStats}>
            Question counts
          </button>
        </div>
        <div style={{ marginTop: "1.25rem" }}>
          <DisplayNameCard />
        </div>
      </details>
    </>
  );
}
