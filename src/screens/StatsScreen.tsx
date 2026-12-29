import { readableTypeName } from "../lib/categories";
import type { CorpusBreakdown } from "../lib/corpusStats";
import { seasonTitle } from "../lib/seasonTitle";

export type StatsScreenProps = {
  corpus: CorpusBreakdown;
  questionsReviewed: number;
  goHome: () => void;
};

export default function StatsScreen({ corpus, questionsReviewed, goHome }: StatsScreenProps) {
  return (
    <div className="stack">
      <div className="card">
        <div className="row-between">
          <h2 className="card-heading">Question counts</h2>
          <nav aria-label="Question counts">
            <button type="button" className="btn btn-ghost-light" onClick={goHome}>
              Home
            </button>
          </nav>
        </div>
        <p className="card-muted" style={{ marginTop: "0.65rem", marginBottom: "1rem" }}>
          How many questions there are, by season and by type.
        </p>
        <dl className="mega-stats-grid">
          <div>
            <dt>Episodes</dt>
            <dd>{corpus.episodeCount}</dd>
          </div>
          <div>
            <dt>Questions</dt>
            <dd>{corpus.questionCount.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Question types</dt>
            <dd>{corpus.distinctTypes.length}</dd>
          </div>
          <div>
            <dt>Questions you&apos;ve answered</dt>
            <dd>{questionsReviewed.toLocaleString()}</dd>
          </div>
        </dl>
      </div>
      <div className="card">
        <h2 className="card-heading">By season</h2>
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="data-sheet">
            <caption className="visually-hidden">Episodes and question counts for each season</caption>
            <thead>
              <tr>
                <th scope="col">Season</th>
                <th scope="col">Episodes</th>
                <th scope="col">Questions</th>
              </tr>
            </thead>
            <tbody>
              {corpus.bySeason.map((row) => (
                <tr key={row.seasonIndex}>
                  <td>{seasonTitle(row.seasonIndex)}</td>
                  <td>{row.episodes}</td>
                  <td>{row.questions.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <h2 className="card-heading">By type</h2>
        <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
          <table className="data-sheet">
            <caption className="visually-hidden">Question counts for each question type</caption>
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col">Questions</th>
              </tr>
            </thead>
            <tbody>
              {corpus.byType.map((row) => (
                <tr key={row.type}>
                  <td>{readableTypeName(row.type)}</td>
                  <td>{row.count.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
