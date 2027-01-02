export function AboutScreen(props: {
  onHome: () => void;
  onTrust: () => void;
  onDaily: () => void;
}) {
  const { onHome, onTrust, onDaily } = props;
  return (
    <div className="stack">
      <div className="card">
        <div className="row-between">
          <h2 className="card-heading" style={{ margin: 0 }}>
            About
          </h2>
          <nav aria-label="About navigation">
            <button type="button" className="btn btn-ghost-light" onClick={onHome}>
              Home
            </button>
          </nav>
        </div>
        <p className="card-muted" style={{ marginTop: "0.75rem" }}>
          <strong>Yada yada trivia</strong> is a free Seinfeld quiz made by a fan. Most questions come from episode transcripts; the
          rest are hand-written questions about famous plots and catchphrases.
        </p>
        <ul className="card-muted trust-list">
          <li>
            <strong>Today’s puzzle</strong> is the same 15 questions for everyone. It changes at midnight UTC.
          </li>
          <li>
            <strong>Guess the episode</strong> shows what Jerry, George, Elaine and Kramer were each up to, one storyline at a
            time. There is a new one every day, and unlimited practice.
          </li>
          <li>
            <strong>Topics</strong> cover who said a line, famous plots, the timeline, and writers and directors.
          </li>
          <li>
            <strong>Rewatching</strong> lets you play one season or one episode. Episodes with only a few questions borrow some from
            the same season.
          </li>
          <li>
            <strong>Offline play</strong> works after your first visit.
          </li>
        </ul>
        <div className="row-between" style={{ marginTop: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
          <button type="button" className="btn btn-teal" onClick={onDaily}>
            Play today’s puzzle
          </button>
          <button type="button" className="btn btn-ghost-light" onClick={onTrust}>
            Sources and corrections
          </button>
        </div>
      </div>
    </div>
  );
}

export default AboutScreen;
