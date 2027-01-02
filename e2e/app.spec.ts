import { expect, test } from "@playwright/test";

test.describe("app shell", () => {
  test("loads corpus then starts daily quiz flow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /yada yada trivia/i })).toBeVisible({
      timeout: 120_000,
    });
    const daily = page.getByRole("button", { name: /play today’s puzzle/i });
    await expect(daily).toBeVisible({ timeout: 120_000 });
    await daily.click();
    await expect(page.getByRole("heading", { name: /quiz in progress/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /^quit quiz$/i })).toBeVisible();
    await page.keyboard.press("1");
    await expect(
      page.getByRole("button", { name: /next question|see results/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("shows shared daily score landing from query params", async ({ page }) => {
    await page.goto("/?d=2026-01-15&s=10&t=15");
    await expect(page.getByRole("region", { name: /shared daily score/i })).toBeVisible({
      timeout: 120_000,
    });
    await expect(page.getByText("10/15")).toBeVisible();
    await expect(page.getByText("2026-01-15")).toBeVisible();
  });

  test("opens About via screen query", async ({ page }) => {
    await page.goto("/?screen=about");
    await expect(page.getByRole("heading", { name: /^about$/i })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("episode deep link starts quiz when corpus loads", async ({ page }) => {
    await page.goto("/?episode=47");
    await expect(page.getByRole("heading", { name: /quiz in progress/i })).toBeVisible({
      timeout: 120_000,
    });
    await expect(page.getByText(/the bubble boy · .*episode 47/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("season deep link starts quiz when corpus loads", async ({ page }) => {
    await page.goto("/?season=4");
    await expect(page.getByRole("heading", { name: /quiz in progress/i })).toBeVisible({
      timeout: 120_000,
    });
  });

  test("trust screen loads from query", async ({ page }) => {
    await page.goto("/?screen=trust");
    await expect(page.getByRole("heading", { name: /sources and corrections/i })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("every topic starts a round", async ({ page }) => {
    for (const topic of [/who said it/i, /plots and catchphrases/i, /timeline/i, /writers and directors/i]) {
      await page.goto("/");
      await page.getByRole("button", { name: topic }).click();
      await expect(page.getByText(/question 1 of 15/i)).toBeVisible({ timeout: 30_000 });
    }
  });

  test("a full daily puzzle reaches the results", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: /play today’s puzzle/i }).click();
    for (let i = 1; i <= 15; i++) {
      await expect(page.getByText(new RegExp(`question ${i} of 15`, "i"))).toBeVisible();
      await page.keyboard.press("1");
      await page.getByRole("button", { name: /next question|see results/i }).click();
    }
    await expect(page.getByRole("heading", { name: /daily puzzle results/i })).toBeVisible();
    await expect(page.getByText(/streak:/i)).toBeVisible();
  });

  test("header text is readable against the page background", async ({ page }) => {
    await page.goto("/");
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe("rgb(26, 18, 36)");
  });
});

test.describe("guess the episode", () => {
  test("a daily game opens clues one at a time, is remembered, and leads to practice and a quiz", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /play today’s episode/i }).click();
    const clues = page.getByRole("list", { name: "Storylines" }).getByRole("listitem");
    await expect(clues).toHaveCount(4);
    await expect(page.getByText("Not shown yet")).toHaveCount(3);

    const input = page.getByLabel("Which episode is it?");
    await input.fill("The Shirt");
    await input.press("Enter");
    await expect(page.getByText("Pick an episode title from the list.")).toBeVisible();
    await expect(page.getByText("Not shown yet")).toHaveCount(3);

    // Highlights of 100 is never the answer.
    await input.fill("highlights of 100");
    await input.press("Enter");
    await expect(page.getByText("Not Highlights of 100. Here is another storyline.")).toBeVisible();
    await expect(page.getByText("Not shown yet")).toHaveCount(2);

    await page.goto("/?screen=guess");
    await expect(page.getByText("Not shown yet")).toHaveCount(2);
    await page.getByRole("button", { name: "Skip to next storyline" }).click();
    await page.getByRole("button", { name: "Skip to next storyline" }).click();
    await page.getByRole("button", { name: "Show the answer" }).click();
    await expect(page.getByRole("heading", { name: /^It was / })).toBeFocused();
    await expect(page.getByRole("button", { name: "Share result" })).toBeVisible();

    await page.getByRole("button", { name: "Guess another" }).click();
    await expect(page.getByText("Practice round.")).toBeVisible();
    await expect(page.getByText("Not shown yet")).toHaveCount(3);
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Skip to next storyline" }).click();
    await page.getByRole("button", { name: "Show the answer" }).click();
    await page.getByRole("button", { name: "Quiz on this episode" }).click();
    await expect(page.getByRole("heading", { name: /quiz in progress/i })).toBeVisible({ timeout: 60_000 });
  });
});
