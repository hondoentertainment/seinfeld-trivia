import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { EpisodePlot } from "../episodePlots";
import {
  addGuess, cluesShown, EPISODES, findEpisode, guessStreak, loadGuessGames, newGuessGame, plotForDate,
  practicePlot, saveGuessGame, shareGrid, SKIP, type GuessGame,
} from "../lib/episodeGuess";
import { seasonTitle } from "../lib/seasonTitle";
import { SITE_CANONICAL } from "../siteConfig";

type Round = { plot: EpisodePlot; game: GuessGame; daily: boolean };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function GuessScreen(props: {
  dateKeyUtc: string;
  onHome: () => void;
  onPlayEpisode: (seriesIndex: number) => void;
}) {
  const { dateKeyUtc, onHome, onPlayEpisode } = props;
  const [round, setRound] = useState<Round>(() => {
    const plot = plotForDate(dateKeyUtc);
    return { plot, game: loadGuessGames()[dateKeyUtc] ?? newGuessGame(), daily: true };
  });
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [shareLabel, setShareLabel] = useState("Share result");
  const [seen, setSeen] = useState<string[]>([round.plot.title]);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const listId = useId();

  const { plot, game, daily } = round;
  const answer = findEpisode(plot.title)!;
  const shown = cluesShown(game, plot);
  const isLastClue = shown === plot.clues.length;

  useEffect(() => {
    if (!moved.current) return;
    if (game.done) resultRef.current?.focus();
    else inputRef.current?.focus({ preventScroll: true });
  }, [game]);

  function play(title: string) {
    const next = addGuess(game, plot, title);
    moved.current = true;
    if (daily) saveGuessGame(dateKeyUtc, next);
    setRound({ ...round, game: next });
    setText("");
    if (!next.done) setMessage(title === SKIP ? "Here is another storyline." : `Not ${title}. Here is another storyline.`);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const episode = findEpisode(text);
    if (!episode) {
      setMessage(text.trim() ? "Pick an episode title from the list." : "Type an episode title, or skip.");
    } else if (game.guesses.includes(episode.title)) {
      setMessage(`You already tried ${episode.title}.`);
    } else {
      play(episode.title);
    }
  }

  function playAnother() {
    const next = practicePlot([...seen, plotForDate(dateKeyUtc).title]);
    setSeen([...seen, next.title]);
    setMessage("");
    moved.current = true;
    setRound({ plot: next, game: newGuessGame(), daily: false });
  }

  async function share() {
    const result = shareGrid(game, plot, dateKeyUtc, `${SITE_CANONICAL}/?screen=guess`);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text: result });
        return;
      }
      await navigator.clipboard.writeText(result);
      setShareLabel("Copied");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setShareLabel("Could not copy");
    }
  }

  const streak = guessStreak(loadGuessGames(), dateKeyUtc);

  return (
    <div className="stack">
      <div className="card">
        <div className="row-between">
          <h2 className="card-heading" style={{ margin: 0 }}>
            Guess the episode
          </h2>
          <button type="button" className="btn btn-ghost-light" onClick={onHome}>
            Home
          </button>
        </div>
        <p className="card-muted">
          {daily ? "Today’s episode, the same for everyone." : "Practice round."} One guess per storyline.
        </p>

        <ol className="plot-clues" aria-label="Storylines">
          {plot.clues.map((clue, i) =>
            i < shown ? (
              <li key={i}>
                <strong>{clue.who}</strong>
                <span>{clue.text}</span>
              </li>
            ) : (
              <li key={i} className="locked">
                <strong>Storyline {i + 1}</strong>
                <span>Not shown yet</span>
              </li>
            ),
          )}
        </ol>

        {game.done ? (
          <div className="guess-result">
            <h3 ref={resultRef} tabIndex={-1}>
              {game.solved
                ? `${answer.title}. Got it with ${plural(game.guesses.length, "storyline")}.`
                : `It was ${answer.title}.`}
            </h3>
            <p className="card-muted">
              {seasonTitle(answer.season)}, first shown in {answer.year}.
              {daily && streak > 0 ? ` Streak: ${plural(streak, "day")}.` : ""}
            </p>
            <div className="length-row">
              {daily ? (
                <button type="button" className="btn btn-teal" onClick={() => void share()}>
                  {shareLabel}
                </button>
              ) : null}
              <button type="button" className={`btn ${daily ? "btn-ghost-light" : "btn-teal"}`} onClick={playAnother}>
                Guess another
              </button>
              <button type="button" className="btn btn-ghost-light" onClick={() => onPlayEpisode(answer.seriesIndex)}>
                Quiz on this episode
              </button>
            </div>
          </div>
        ) : (
          <form className="guess-form" onSubmit={submit}>
            <label htmlFor={`${listId}-input`}>Which episode is it?</label>
            <input
              id={`${listId}-input`}
              ref={inputRef}
              list={listId}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing a title"
              autoComplete="off"
              spellCheck={false}
            />
            <datalist id={listId}>
              {EPISODES.map((e) => (
                <option key={e.seriesIndex} value={e.title}>
                  {seasonTitle(e.season)}
                </option>
              ))}
            </datalist>
            <p className="guess-message" role="status">
              {message}
            </p>
            <div className="length-row">
              <button type="submit" className="btn btn-teal">
                Guess
              </button>
              <button type="button" className="btn btn-ghost-light" onClick={() => play(SKIP)}>
                {isLastClue ? "Show the answer" : "Skip to next storyline"}
              </button>
            </div>
          </form>
        )}

        {game.guesses.some((g) => g !== SKIP) && !game.solved ? (
          <p className="card-muted">Tried: {game.guesses.filter((g) => g !== SKIP).join(", ")}</p>
        ) : null}
      </div>
    </div>
  );
}

export default GuessScreen;
