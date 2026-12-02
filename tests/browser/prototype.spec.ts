import { test, expect } from "@playwright/test";
test("browse games, inspect box scores and player totals, and follow teams", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Small teams. Big dreams." }),
  ).toBeVisible();
  await expect(page.locator(".hero")).toHaveCSS(
    "background-image",
    /courtside/,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({
    path: testInfo.outputPath("home.png"),
    fullPage: true,
  });
  await page.locator(".games-layout .game-card").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "The box score" }),
  ).toBeVisible();
  await expect(page.locator(".box-score tbody tr")).toHaveCount(8);
  await page.locator(".box-team").first().click();
  await expect(
    page.getByRole("heading", { name: "Meet the roster" }),
  ).toBeVisible();
  await page.locator(".roster summary").first().click();
  await expect(page.locator(".player-stats").first()).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Follow / })
    .click();
  await expect(
    page.getByRole("dialog").getByRole("button", { name: /^Unfollow / }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({
    path: testInfo.outputPath("team.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Close details" }).click();
  await page.reload();
  await page.getByRole("button", { name: "My teams", exact: true }).click();
  await expect(page.locator(".games-layout .game-card")).toHaveCount(1);
  await page.getByRole("button", { name: "My teams", exact: true }).click();
  await page.getByRole("button", { name: "Bracket view", exact: true }).click();
  await expect(page.locator(".bracket")).toBeVisible();
  await expect(page.locator(".bracket-wires path").first()).toBeAttached();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("slider", { name: "Bracket zoom" }).fill("0.8");
  await page
    .getByRole("combobox", { name: "Bracket region" })
    .selectOption("1");
  await expect(page.locator(".bracket-column")).toHaveCount(5);
  await page.screenshot({
    path: testInfo.outputPath("bracket.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Grid view", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Filter game status" })
    .selectOption("upcoming");
  await expect(page.locator(".games-layout .game-card")).toHaveCount(8);
  await page.locator(".games-layout .game-card").first().click();
  await expect(
    page.getByText("Statistics will appear after this game is played."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close details" }).click();
  expect(errors).toEqual([]);
});
test("search team directory and check play-in and championship views", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const nav = page.locator(
    testInfo.project.name === "desktop" ? ".desktop-nav" : ".mobile-nav",
  );
  await nav.getByRole("button", { name: "Teams", exact: true }).click();
  await page.getByRole("textbox", { name: "Search teams" }).fill("Lakers");
  await expect(page.locator(".team-tile")).toHaveCount(1);
  await page.locator(".team-tile-main").click();
  await expect(
    page.getByRole("heading", { name: "Los Angeles Lakers", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await nav
    .getByRole("button", {
      name:
        testInfo.project.name === "desktop" ? "The tournament" : "Tournament",
      exact: true,
    })
    .click();
  await page.getByRole("tab", { name: /Play-in/ }).click();
  await expect(page.locator(".games-layout .game-card")).toHaveCount(6);
  await page.getByRole("tab", { name: /The final/ }).click();
  await expect(page.locator(".games-layout .game-card")).toHaveCount(1);
  await page.locator(".games-layout .game-card").click();
  await expect(page.locator(".tbd-team")).toHaveCount(2);
});
