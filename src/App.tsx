import { useCallback, useEffect, useId, useMemo, useRef, useState, lazy, Suspense } from "react";
import { PwaUpdateBar } from "./components/PwaUpdateBar";
import { ScreenFallback } from "./components/ScreenFallback";
import type { EpisodeBundle, GameScreen, QuizItem, QuizRunConfig } from "./types";
import { CATEGORY_GROUPS, readableTypeName } from "./lib/categories";
import { buildCorpusBreakdown, countQuestionsForTypes } from "./lib/corpusStats";
import { CORPUS_SUMMARY } from "./lib/corpusSummary";
import { buildQuestionReportBody, githubNewIssueUrl, mailtoFeedbackUrl } from "./lib/questionFeedback";
import { PwaInstallPrompt } from "./components/PwaInstallPrompt";
import { getDailyStreakSnapshot } from "./lib/dailyStreak";
import { consumeEpisodeOrSeasonLaunch } from "./lib/launchRouter";
import { parseLaunchIntent, stripLaunchQueryParams } from "./lib/launchQuery";
import { prefetchTriviaCorpus } from "./lib/prefetchCorpus";
import { parseDailyShareSearch, type DailySharePayload } from "./lib/shareLinks";
import { applyDailyShareMeta, resetShareMeta } from "./lib/shareMeta";
import { loadEpisodes } from "./loadTriviaCorpus";
import { quizUiStrings } from "./quizLabels";
import { readQuestionsReviewed, writeQuestionsReviewed } from "./lib/questionsReviewedStorage";
import { seasonTitle } from "./lib/seasonTitle";
import { HomeScreen } from "./screens/HomeScreen";
import {
  dailyChallengeQuizItems,
  episodeRound,
  marathonForSeason,
  marathonForTypes,
  marathonQuizItems,
  orderedFullCorpusRun,
  randomEpisode,
  shuffledFullCorpusRun,
} from "./shuffle";
import { NewTabAnnouncement } from "./ui/NewTabAnnouncement";

const LazyBrowseScreen = lazy(() => import("./screens/BrowseScreen"));
const LazyStatsScreen = lazy(() => import("./screens/StatsScreen"));
const LazyResultsPane = lazy(() => import("./screens/ResultsPane"));
const LazyAboutScreen = lazy(() => import("./screens/AboutScreen"));
const LazyTrustScreen = lazy(() => import("./screens/TrustScreen"));
const LazyGuessScreen = lazy(() => import("./screens/GuessScreen"));

type QuizPhase = {
  run: QuizRunConfig;
  items: QuizItem[];
  index: number;
  answers: Record<number, { choice: number; correct: boolean }>;
  phase: "answer" | "reveal";
  lastPick: number | null;
  enteredFromBrowse: boolean;
};

type ConfirmConfig = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
};

function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
  onCancel,
}: ConfirmConfig & { onCancel: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const focusables = [
      ...el.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    window.queueMicrotask(() => first?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancelRef.current();
        return;
      }
      if (e.key !== "Tab" || focusables.length === 0) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onCancel}>
      <div
        ref={rootRef}
        className="dialog-panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        <p id={descId}>{message}</p>
        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost-light" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={destructive ? "btn btn-red" : "btn btn-teal"}
            onClick={() => onConfirm()}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const listener = () => setReduced(mq.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);
  return reduced;
}

function utcCalendarKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

const DAILY_COUNT = 15;

/** The episode line above these questions would answer them, so it waits for the reveal. */
const HEADER_GIVES_ANSWER = new Set(["meta_season", "meta_airdate"]);

function documentTitleForScreen(screen: GameScreen, inQuiz: boolean): string {
  const base = "Yada yada trivia";
  if (inQuiz) return `Quiz · ${base}`;
  switch (screen.name) {
    case "home":
      return `${base} · Seinfeld quiz`;
    case "about":
      return `About · ${base}`;
    case "trust":
      return `Sources · ${base}`;
    case "browse":
      return `Episodes · ${base}`;
    case "stats":
      return `Question counts · ${base}`;
    case "guess":
      return `Guess the episode · ${base}`;
    case "quiz":
      return `Quiz · ${base}`;
    case "results":
      return `Results · ${base}`;
    default:
      return base;
  }
}

export function App() {
  const [screen, setScreen] = useState<GameScreen>({ name: "home" });
  const [quiz, setQuiz] = useState<QuizPhase | null>(null);
  const [browseSearch, setBrowseSearch] = useState("");
  const [questionsReviewed, setQuestionsReviewed] = useState(() => readQuestionsReviewed());
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmConfig | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const closeConfirm = useCallback(() => setConfirm(null), []);

  /** Bumps whenever a quiz is started so reveal-bump keys stay unique per run. */
  const quizRunNonceRef = useRef(0);
  /** Prevents double-counting when React invokes state updaters more than once. */
  const lastRevealBumpKeyRef = useRef<string | null>(null);

  const [episodes, setEpisodes] = useState<EpisodeBundle[] | null>(null);
  const [isCorpusLoading, setIsCorpusLoading] = useState(false);
  const [corpusLoadError, setCorpusLoadError] = useState<string | null>(null);
  const [sharedDailyScore, setSharedDailyScore] = useState<DailySharePayload | null>(null);
  const [dailyStreak, setDailyStreak] = useState(() => getDailyStreakSnapshot());
  const launchConsumedRef = useRef(false);

  const ensureEpisodes = useCallback(async () => {
    if (episodes) return episodes;
    setCorpusLoadError(null);
    setIsCorpusLoading(true);
    try {
      const data = await loadEpisodes();
      setEpisodes(data);
      return data;
    } catch {
      setCorpusLoadError(
        "We couldn’t load the trivia archive. Check your connection and refresh the page.",
      );
      return null;
    } finally {
      setIsCorpusLoading(false);
    }
  }, [episodes]);

  useEffect(() => {
    if (screen.name === "browse" || screen.name === "stats" || screen.name === "about" || screen.name === "trust") {
      void ensureEpisodes();
    }
  }, [screen.name, ensureEpisodes]);

  useEffect(() => {
    prefetchTriviaCorpus();
    const schedule =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 1200);
    const cancel =
      typeof cancelIdleCallback === "function"
        ? cancelIdleCallback
        : (id: number) => window.clearTimeout(id);
    const idleId = schedule(() => prefetchTriviaCorpus());
    return () => cancel(idleId as number);
  }, []);

  useEffect(() => {
    const parsed = parseDailyShareSearch(window.location.search);
    if (parsed) {
      setSharedDailyScore(parsed);
      applyDailyShareMeta(parsed);
    } else {
      resetShareMeta();
    }
    const intent = parseLaunchIntent(window.location.search);
    if (intent?.kind === "screen") {
      switch (intent.screen) {
        case "about":
          setScreen({ name: "about" });
          break;
        case "trust":
          setScreen({ name: "trust" });
          break;
        case "browse":
          setScreen({ name: "browse" });
          break;
        case "stats":
          setScreen({ name: "stats" });
          break;
        case "guess":
          setScreen({ name: "guess" });
          break;
      }
    }
  }, []);

  useEffect(() => {
    const inQuiz = screen.name === "quiz" && quiz !== null;
    document.title = documentTitleForScreen(screen, inQuiz);
  }, [screen, quiz]);

  useEffect(() => {
    setNotice(null);
  }, [screen.name]);

  useEffect(() => {
    if (prefersReducedMotion) {
      window.scrollTo({ top: 0 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [screen.name, prefersReducedMotion]);

  const bySeason = useMemo(() => {
    if (!episodes) return [] as [number, EpisodeBundle[]][];
    const map = new Map<number, EpisodeBundle[]>();
    for (const ep of episodes) {
      const s = ep.season;
      if (!map.has(s)) map.set(s, []);
      map.get(s)!.push(ep);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.seriesIndex - b.seriesIndex);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [episodes]);

  const filteredBySeasonBrowse = useMemo(() => {
    const q = browseSearch.trim().toLowerCase();
    if (!q) return bySeason;
    return bySeason
      .map(
        ([season, eps]) =>
          [
            season,
            eps.filter(
              (e) =>
                e.title.toLowerCase().includes(q) ||
                String(e.seriesIndex).includes(q.replace(/^#/, "")),
            ),
          ] as [number, EpisodeBundle[]],
      )
      .filter(([, eps]) => eps.length > 0);
  }, [bySeason, browseSearch]);

  const goHome = useCallback(() => {
    setBrowseSearch("");
    setQuiz(null);
    setSharedDailyScore(null);
    stripLaunchQueryParams();
    resetShareMeta();
    setDailyStreak(getDailyStreakSnapshot());
    setScreen({ name: "home" });
  }, []);

  const goAbout = useCallback(() => {
    setQuiz(null);
    setScreen({ name: "about" });
  }, []);

  const goTrust = useCallback(() => {
    setQuiz(null);
    setScreen({ name: "trust" });
  }, []);

  const goBrowse = useCallback(() => {
    setQuiz(null);
    setScreen({ name: "browse" });
  }, []);

  const goStats = useCallback(() => {
    setQuiz(null);
    setScreen({ name: "stats" });
  }, []);

  const corpus = useMemo(() => (episodes ? buildCorpusBreakdown(episodes) : CORPUS_SUMMARY), [episodes]);

  const startQuiz = useCallback(
    (items: QuizItem[], run: QuizRunConfig, enteredFromBrowse: boolean) => {
      if (items.length === 0) {
        setNotice("No questions there yet. Try another topic.");
        return;
      }
      quizRunNonceRef.current += 1;
      setQuiz({
        run,
        items,
        index: 0,
        answers: {},
        phase: "answer",
        lastPick: null,
        enteredFromBrowse,
      });
      setScreen({ name: "quiz", items, run, enteredFromBrowse });
    },
    [],
  );

  const replayFromConfig = useCallback(
    async (run: QuizRunConfig, itemsRef: QuizItem[], enteredFromBrowse: boolean) => {
      const archive = await ensureEpisodes();
      if (!archive) return;
      switch (run.mode) {
        case "episode": {
          const ep = itemsRef[0]?.episode;
          if (ep) startQuiz(episodeRound(ep, archive, Math.random), { mode: "episode" }, enteredFromBrowse);
          break;
        }
        case "marathon_random":
          startQuiz(marathonQuizItems(archive, run.count, Math.random), run, false);
          break;
        case "daily":
          startQuiz(
            dailyChallengeQuizItems(archive, run.dateKeyUtc, run.count),
            run,
            false,
          );
          break;
        case "season":
          startQuiz(
            marathonForSeason(archive, run.season, run.count, Math.random),
            run,
            false,
          );
          break;
        case "categories":
          startQuiz(
            marathonForTypes(archive, run.questionTypes, run.count, Math.random),
            run,
            false,
          );
          break;
        case "full_corpus": {
          const items =
            run.order === "broadcast"
              ? orderedFullCorpusRun(archive)
              : shuffledFullCorpusRun(archive, Math.random);
          startQuiz(items, run, false);
          break;
        }
        case "miss_retry":
          startQuiz(itemsRef.slice(), run, enteredFromBrowse);
          break;
      }
    },
    [ensureEpisodes, startQuiz],
  );

  const startRandomEpisode = async () => {
    const archive = await ensureEpisodes();
    if (!archive) return;
    const ep = randomEpisode(archive.filter((e) => e.season <= 9 && e.questions.length >= 6), Math.random);
    startQuiz(episodeRound(ep, archive, Math.random), { mode: "episode" }, false);
  };

  const startEpisode = async (seriesIndex: number) => {
    const archive = await ensureEpisodes();
    const ep = archive?.find((e) => e.seriesIndex === seriesIndex);
    if (archive && ep) startQuiz(episodeRound(ep, archive, Math.random), { mode: "episode" }, false);
  };

  const startMarathonSized = async (count: number) => {
    const archive = await ensureEpisodes();
    if (!archive) return;
    startQuiz(marathonQuizItems(archive, count, Math.random), { mode: "marathon_random", count }, false);
  };

  const startDaily = async () => {
    setSharedDailyScore(null);
    stripLaunchQueryParams();
    const archive = await ensureEpisodes();
    if (!archive) return;
    const key = utcCalendarKey();
    startQuiz(dailyChallengeQuizItems(archive, key, DAILY_COUNT), { mode: "daily", dateKeyUtc: key, count: DAILY_COUNT }, false);
  };

  const startDailyForDate = async (dateKeyUtc: string) => {
    setSharedDailyScore(null);
    stripLaunchQueryParams();
    const archive = await ensureEpisodes();
    if (!archive) return;
    startQuiz(
      dailyChallengeQuizItems(archive, dateKeyUtc, DAILY_COUNT),
      { mode: "daily", dateKeyUtc, count: DAILY_COUNT },
      false,
    );
  };

  const startSeasonMix = async (season: number, request: number) => {
    const archive = await ensureEpisodes();
    if (!archive) return;
    const cap = corpus.bySeason.find((x) => x.seasonIndex === season)?.questions ?? 0;
    const count = Math.max(1, Math.min(request, cap));
    startQuiz(marathonForSeason(archive, season, count, Math.random), { mode: "season", season, count }, false);
  };

  useEffect(() => {
    if (launchConsumedRef.current) return;
    const intent = parseLaunchIntent(window.location.search);
    if (!intent || intent.kind === "screen") return;
    launchConsumedRef.current = true;
    void consumeEpisodeOrSeasonLaunch(window.location.search, {
      ensureEpisodes,
      startQuiz,
      setScreen,
      setNotice,
    }).then((handled) => {
      if (!handled) launchConsumedRef.current = false;
    });
  }, [ensureEpisodes, startQuiz]);

  const refreshDailyStreak = useCallback(() => {
    setDailyStreak(getDailyStreakSnapshot());
  }, []);

  const startCategoryMix = async (
    cat: (typeof CATEGORY_GROUPS)[number],
    request: number,
  ) => {
    const archive = await ensureEpisodes();
    if (!archive) return;
    const cap = countQuestionsForTypes(corpus, cat.types);
    const count = Math.max(1, Math.min(request, cap));
    startQuiz(marathonForTypes(archive, [...cat.types], count, Math.random), {
      mode: "categories",
      categoryLabel: cat.label,
      categoryId: cat.id,
      questionTypes: [...cat.types],
      count,
    }, false);
  };

  const startFullCorpus = async (order: "broadcast" | "shuffled") => {
    const archive = await ensureEpisodes();
    if (!archive) return;
    const pool =
      order === "broadcast" ? orderedFullCorpusRun(archive) : shuffledFullCorpusRun(archive, Math.random);
    const cfg: QuizRunConfig = {
      mode: "full_corpus",
      poolSize: pool.length,
      order,
    };
    if (pool.length <= 250) {
      startQuiz(pool, cfg, false);
      return;
    }
    setConfirm({
      title: "Start the full archive run?",
      message: `This run includes all ${pool.length.toLocaleString()} questions, takes hours, and can’t be paused.`,
      cancelLabel: "Not now",
      confirmLabel: "Start marathon",
      destructive: false,
      onConfirm: () => {
        setConfirm(null);
        startQuiz(pool, cfg, false);
      },
    });
  };

  const currentItem = quiz ? (quiz.items[quiz.index] ?? null) : null;

  const advanceReveal = useCallback(() => {
    setQuiz((q) => {
      if (!q || q.phase !== "reveal") return q;
      const bumpKey = `${quizRunNonceRef.current}:${q.index}`;
      if (lastRevealBumpKeyRef.current !== bumpKey) {
        lastRevealBumpKeyRef.current = bumpKey;
        const nextLifetime = readQuestionsReviewed() + 1;
        writeQuestionsReviewed(nextLifetime);
        queueMicrotask(() => setQuestionsReviewed(nextLifetime));
      }
      if (q.index + 1 >= q.items.length) {
        const items = q.items;
        const answers = q.answers;
        const run = q.run;
        const enteredFromBrowse = q.enteredFromBrowse;
        setScreen({ name: "results", items, answers, run, enteredFromBrowse });
        return null;
      }
      return {
        ...q,
        index: q.index + 1,
        phase: "answer",
        lastPick: null,
      };
    });
  }, []);

  const lastAnswerCorrect = quiz ? (quiz.answers[quiz.index]?.correct ?? false) : false;

  /** Auto-advance after a correct answer. A miss waits, so there is time to read the right one. */
  useEffect(() => {
    if (!quiz || quiz.phase !== "reveal" || !lastAnswerCorrect) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return undefined;
    const t = window.setTimeout(advanceReveal, 980);
    return () => window.clearTimeout(t);
  }, [quiz, lastAnswerCorrect, advanceReveal]);

  const onPickAnswer = useCallback((choice: number) => {
    setQuiz((q) => {
      if (!q || q.phase !== "answer") return q;
      const item = q.items[q.index];
      if (!item) return q;
      const correct = choice === item.question.correctIndex;
      const nextAnswers = {
        ...q.answers,
        [q.index]: { choice, correct },
      };
      return {
        ...q,
        answers: nextAnswers,
        phase: "reveal",
        lastPick: choice,
      };
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirm) return;
      if (!quiz) return;
      if (quiz.phase === "answer") {
        const keys = ["1", "2", "3", "4"];
        const ix = keys.indexOf(e.key);
        if (ix === -1) return;
        e.preventDefault();
        const opts = quiz.items[quiz.index]?.question.options;
        if (!opts || ix >= opts.length) return;
        onPickAnswer(ix);
        return;
      }
      if (quiz.phase === "reveal" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        advanceReveal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, confirm, onPickAnswer, advanceReveal]);

  const quitQuiz = useCallback(() => {
    if (!quiz) return;
    const hasProgress = quiz.index > 0 || Object.keys(quiz.answers).length > 0;
    if (hasProgress) {
      setConfirm({
        title: "End this quiz?",
        message: "Your progress on this run will be lost. This cannot be undone.",
        confirmLabel: "End quiz",
        cancelLabel: "Keep playing",
        destructive: true,
        onConfirm: () => {
          setConfirm(null);
          goHome();
        },
      });
      return;
    }
    goHome();
  }, [quiz, goHome]);

  const progressValue = quiz
    ? Math.min(quiz.index + 1, quiz.items.length)
    : 0;
  const progressMax = quiz?.items.length ?? 1;

  const quizUi = quiz ? quizUiStrings(quiz.run) : null;

  if (corpusLoadError) {
    return (
      <div className="app-shell">
        <PwaUpdateBar />
        <main className="stack" style={{ padding: "1.5rem" }}>
          <div className="card" role="alert">
            <h2 className="card-heading">Could not load archive</h2>
            <p className="card-muted">{corpusLoadError}</p>
            <button type="button" className="btn btn-teal" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <PwaUpdateBar />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="brand-lockup" role="banner">
        <h1>Yada yada trivia</h1>
        {screen.name === "home" ? (
          <p className="tagline">Seinfeld trivia, from the script. A new puzzle every day.</p>
        ) : null}
      </header>

      <main id="main-content" tabIndex={-1}>
        {notice ? (
          <div role="alert" className="app-notice">
            <p>{notice}</p>
            <button
              type="button"
              className="app-notice-dismiss"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notice"
            >
              Dismiss
            </button>
          </div>
        ) : null}

      {screen.name === "home" && (
        <div className="stack">
          {sharedDailyScore ? (
            <div className="card share-landing-card" role="region" aria-label="Shared daily score">
              <h2 className="card-heading" style={{ marginTop: 0 }}>
                Someone shared a daily score
              </h2>
              <p className="card-muted">
                <strong>
                  {sharedDailyScore.correct}/{sharedDailyScore.total}
                </strong>{" "}
                on <code className="inline-code">{sharedDailyScore.dateKeyUtc}</code>. You can play the same questions.
              </p>
              <div className="row-between" style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
                <button
                  type="button"
                  className="btn btn-teal"
                  onClick={() => void startDailyForDate(sharedDailyScore.dateKeyUtc)}
                  disabled={isCorpusLoading}
                >
                  Play that puzzle
                </button>
                <button type="button" className="btn btn-ghost-light" onClick={() => void startDaily()} disabled={isCorpusLoading}>
                  Play today’s instead
                </button>
                <button
                  type="button"
                  className="btn btn-ghost-light"
                  onClick={() => {
                    setSharedDailyScore(null);
                    stripLaunchQueryParams();
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}

          <HomeScreen
            corpus={corpus}
            dateKeyUtc={utcCalendarKey()}
            dailyCount={DAILY_COUNT}
            dailyStreak={dailyStreak}
            isLoading={isCorpusLoading}
            onDaily={() => void startDaily()}
            onGuess={() => setScreen({ name: "guess" })}
            onCategory={(cat, count) => void startCategoryMix(cat, count)}
            onSeason={(season) => void startSeasonMix(season, 25)}
            onRandomEpisode={() => void startRandomEpisode()}
            onBrowse={goBrowse}
            onRandomMix={(count) => void startMarathonSized(count)}
            onFullCorpus={(order) => void startFullCorpus(order)}
            onStats={goStats}
          />
        </div>
      )}

      {screen.name === "guess" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyGuessScreen
            dateKeyUtc={utcCalendarKey()}
            onHome={goHome}
            onPlayEpisode={(seriesIndex) => void startEpisode(seriesIndex)}
          />
        </Suspense>
      )}

      {screen.name === "about" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyAboutScreen onHome={goHome} onTrust={goTrust} onDaily={() => void startDaily()} />
        </Suspense>
      )}

      {screen.name === "trust" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyTrustScreen onHome={goHome} onAbout={goAbout} />
        </Suspense>
      )}

      {screen.name === "browse" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyBrowseScreen
            browseSearch={browseSearch}
            setBrowseSearch={setBrowseSearch}
            filteredBySeasonBrowse={filteredBySeasonBrowse}
            isCorpusLoading={isCorpusLoading}
            episodes={episodes}
            goStats={goStats}
            goHome={goHome}
            onEpisodeSelect={(ep) => startQuiz(episodeRound(ep, episodes ?? [], Math.random), { mode: "episode" }, true)}
          />
        </Suspense>
      )}

      {screen.name === "quiz" && currentItem && quiz && (
        <div className="stack">
          <div className="card">
            <h2 className="visually-hidden">Quiz in progress</h2>
            <div className="row-between">
              <button type="button" className="btn btn-ghost-light" onClick={quitQuiz}>
                Quit quiz
              </button>
              <span className="episode-meta quiz-progress-line">
                <span aria-live="polite" className="quiz-progress-live">
                  {quizUi ? `${quizUi.subtitle} · ` : null}
                  Question {quiz.index + 1} of {quiz.items.length}
                </span>
                <span className="reviewed-meta" aria-hidden title="Stored in this browser—each reveal you finish advances this count">
                  {" "}
                  · {questionsReviewed.toLocaleString()} reviewed
                </span>
              </span>
            </div>
            <div
              className="progress-bar-wrap"
              style={{ marginTop: "1rem" }}
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={progressMax}
              aria-valuenow={progressValue}
              aria-label="Quiz progress"
            >
              <div
                className="progress-fill"
                aria-hidden
                style={{
                  width: `${((quiz.index + (quiz.phase === "reveal" ? 0.92 : 0)) / quiz.items.length) * 100}%`,
                }}
              />
            </div>
            <div className="episode-meta" style={{ marginTop: "1rem" }}>
              {quiz.phase === "reveal" || !HEADER_GIVES_ANSWER.has(currentItem.question.type) ? (
                <>
                  {currentItem.episode.title} ·{" "}
                  {currentItem.episode.season === 10
                    ? "the whole series"
                    : `${seasonTitle(currentItem.episode.season)} · episode ${currentItem.episode.seriesIndex}`}
                </>
              ) : (
                "Timeline"
              )}
            </div>
            <p className="question-type-chip" aria-label="Question type">
              {readableTypeName(currentItem.question.type)}
            </p>
            <p className="question-text">{currentItem.question.question}</p>
            <p id="quiz-keyboard-help" className="visually-hidden">
              Use number keys 1 through 4 to choose an answer. After each reveal, press Enter or Space to continue to the next
              question.
            </p>
            <div className="answer-grid" aria-describedby="quiz-keyboard-help">
              {currentItem.question.options.map((opt: string, i: number) => {
                let stateAttr: string | undefined;
                const isCorrect = i === currentItem.question.correctIndex;
                if (quiz.phase === "reveal") {
                  if (isCorrect) stateAttr = "revealed-correct";
                  else if (quiz.lastPick === i && !isCorrect) stateAttr = "picked-wrong";
                }
                const letter = ["A", "B", "C", "D"][i] ?? "?";
                return (
                  <button
                    key={i}
                    type="button"
                    className={`btn btn-ghost-light btn-block answer-choice`}
                    data-state={stateAttr}
                    disabled={quiz.phase === "reveal"}
                    onClick={() => onPickAnswer(i)}
                  >
                    <span style={{ opacity: 0.55 }}>{letter}.</span> {opt}{" "}
                    <kbd className="key-hint" aria-hidden>
                      {i + 1}
                    </kbd>
                  </button>
                );
              })}
            </div>
            {quiz.phase === "reveal" && (
              <div className="reveal-actions">
                <button type="button" className="btn btn-teal btn-block" onClick={advanceReveal}>
                  {quiz.index + 1 >= quiz.items.length ? "See results" : "Next question"}
                </button>
                <p className="card-muted reveal-hint" aria-hidden>
                  {prefersReducedMotion || !lastAnswerCorrect
                    ? "Press Enter or Space to continue."
                    : "Next question in a moment."}
                </p>
              </div>
            )}
            <div className="quiz-meta-tools">
              <a
                className="source-chip btn btn-ghost-light"
                href={currentItem.question.sourceUrl ?? currentItem.episode.primarySource}
                target="_blank"
                rel="noopener noreferrer"
              >
                {currentItem.question.sourceKind === "internet"
                  ? (currentItem.question.sourceLabel ?? "Internet source")
                  : "Episode transcript"}
                <NewTabAnnouncement />
              </a>
              <button
                type="button"
                className="btn btn-ghost-light"
                onClick={async () => {
                  const body = buildQuestionReportBody(currentItem);
                  const gh = githubNewIssueUrl("Trivia question QA", body);
                  if (gh) {
                    window.open(gh, "_blank", "noopener,noreferrer");
                    return;
                  }
                  const mail = mailtoFeedbackUrl("Seinfeld trivia QA", body);
                  if (mail) {
                    window.location.href = mail;
                    return;
                  }
                  try {
                    await navigator.clipboard.writeText(body);
                    setNotice("Issue details copied—paste them into email or your issue tracker.");
                  } catch {
                    setNotice("Could not copy automatically—open an issue and describe this prompt.");
                  }
                }}
              >
                Report this question
              </button>
            </div>
            <details className="keyboard-cheatsheet card-muted">
              <summary>Keyboard shortcuts</summary>
              <ul className="keyboard-cheatsheet-list">
                <li>
                  <kbd className="key-hint">1</kbd>–<kbd className="key-hint">4</kbd> Select an answer (on the reveal step they are inactive).
                </li>
                <li>
                  <kbd className="key-hint">Enter</kbd> or <kbd className="key-hint">Space</kbd> Advance after the reveal.
                </li>
              </ul>
            </details>
          </div>
          <span className="visually-hidden" aria-live="assertive">
            {quiz.phase === "reveal" && quiz.lastPick !== null ? (
              quiz.lastPick === currentItem.question.correctIndex ? "Correct." : "Incorrect."
            ) : (
              ""
            )}
          </span>
        </div>
      )}

      {screen.name === "stats" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyStatsScreen corpus={corpus} questionsReviewed={questionsReviewed} goHome={goHome} />
        </Suspense>
      )}

      {screen.name === "results" && (
        <Suspense fallback={<ScreenFallback />}>
          <LazyResultsPane
            items={screen.items}
            answers={screen.answers}
            run={screen.run}
            resultsTitle={quizUiStrings(screen.run).resultsTitle}
            replayHint={quizUiStrings(screen.run).replayHint}
            enteredFromBrowse={screen.enteredFromBrowse}
            onHome={goHome}
            onBrowse={goBrowse}
            onReplay={() =>
              replayFromConfig(screen.run, screen.items, screen.enteredFromBrowse)
            }
            onRetryMisses={() => {
              const missItems = screen.items.filter((_, i) => {
                const a = screen.answers[i];
                return !!(a && !a.correct);
              });
              if (missItems.length === 0) return;
              startQuiz(
                missItems,
                {
                  mode: "miss_retry",
                  count: missItems.length,
                  sourceSummary: quizUiStrings(screen.run).resultsTitle,
                },
                screen.enteredFromBrowse,
              );
            }}
            onToast={setNotice}
            onDailyStreakUpdated={refreshDailyStreak}
          />
        </Suspense>
      )}

      </main>

      {/* Below the content, so nothing moves when the browser offers an install. */}
      <PwaInstallPrompt />

      <footer className="site-footer">
        <p style={{ margin: 0 }}>
          A fan project, not affiliated with the show. Lines come from fan transcripts at SeinfeldScripts.com.
        </p>
        <p style={{ margin: "0.5rem 0 0" }}>
          <button type="button" className="footer-inline-btn" onClick={goAbout}>
            About
          </button>
          {" · "}
          <button type="button" className="footer-inline-btn" onClick={goTrust}>
            Sources
          </button>
          {" · "}
          <a href="/sitemap.xml" className="footer-inline-link">
            Sitemap
          </a>
        </p>
      </footer>
      {confirm ? <ConfirmDialog {...confirm} onCancel={closeConfirm} /> : null}
    </div>
  );
}
