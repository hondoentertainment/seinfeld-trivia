import { SITE_CANONICAL } from "../siteConfig";

const REPO = "hondoentertainment/seinfeld-trivia";

export function TrustScreen(props: { onHome: () => void; onAbout: () => void }) {
  const { onHome, onAbout } = props;
  return (
    <div className="stack">
      <div className="card">
        <div className="row-between">
          <h2 className="card-heading" style={{ margin: 0 }}>
            Sources and corrections
          </h2>
          <nav aria-label="Trust navigation">
            <button type="button" className="btn btn-ghost-light" onClick={onHome}>
              Home
            </button>
          </nav>
        </div>
        <h3 className="episode-meta" style={{ marginTop: "1.25rem" }}>
          Where questions come from
        </h3>
        <ul className="card-muted trust-list">
          <li>
            <strong>Lines, credits and episode order</strong> come from the fan transcripts at{" "}
            <a href="http://www.seinfeldscripts.com/seinfeld-scripts.html" target="_blank" rel="noopener noreferrer">
              SeinfeldScripts.com
            </a>
            . Each question links to its transcript.
          </li>
          <li>
            <strong>Plots and catchphrases</strong> are written by hand and link to Wikipedia.
          </li>
        </ul>

        <h3 className="episode-meta" style={{ marginTop: "1.25rem" }}>
          Accuracy
        </h3>
        <p className="card-muted">
          Transcripts contain typos and mislabelled speakers. Fragments, stage directions and minor speakers are filtered out before you
          play, but some mistakes will remain. <strong>Report this question</strong> appears on every question.
        </p>
        <p className="card-muted">
          You can also{" "}
          <a href={`https://github.com/${REPO}/issues/new/choose`}>open a GitHub issue</a>.
        </p>

        <h3 className="episode-meta" style={{ marginTop: "1.25rem" }}>
          About the quotes
        </h3>
        <p className="card-muted">
          Questions quote single short lines and link to the full transcript. This site has no connection to the show or its owners.
        </p>

        <div className="row-between" style={{ marginTop: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
          <button type="button" className="btn btn-ghost-light" onClick={onAbout}>
            About the site
          </button>
          <a
            className="btn btn-teal"
            href={SITE_CANONICAL}
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
          >
            Open quiz home
          </a>
        </div>
      </div>
    </div>
  );
}

export default TrustScreen;
