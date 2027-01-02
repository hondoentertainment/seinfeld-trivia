const PREVIEW_PORT = process.env.PREVIEW_PORT ?? "4174";

module.exports = {
  ci: {
    collect: {
      startServerCommand: `npx vite preview --port ${PREVIEW_PORT} --strictPort`,
      url: [`http://localhost:${PREVIEW_PORT}/`],
      /** Vite puts color codes inside the address, so match the word before it. */
      startServerReadyPattern: "Local",
      startServerReadyTimeout: 60_000,
      /** One run on a shared machine swings by 0.1 or more, so judge the middle of three. */
      numberOfRuns: 3,
    },
    assert: {
      aggregationMethod: "median",
      assertions: {
        "categories:performance": ["error", { minScore: 0.85 }],
        "categories:accessibility": ["error", { minScore: 0.9 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["warn", { minScore: 0.35 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 4000 }],
        "cumulative-layout-shift": ["warn", { maxNumericValue: 0.15 }],
      },
    },
  },
};
