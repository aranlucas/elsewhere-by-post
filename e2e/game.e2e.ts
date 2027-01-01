import { LEVELS } from "@/levels.ts";
import { boxOf, expect, test } from "@e2e/fixtures.ts";
import {
  DELIVERED,
  journeyLink,
  nudgeUntilReady,
  openAndSolve,
  openJourney,
  snapshot,
  shownBoard,
} from "@e2e/play.ts";

test("first visit teaches through feedback; keyboard turn, retry, undo, reset and reload work", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Elsewhere, by Post." })).toBeVisible();
  await snapshot(page, "desktop-first-map");
  await page.getByRole("button", { name: "Send the courier" }).click();
  await expect(page.getByRole("status")).toHaveText("A road is waiting to meet.");
  await expect(page.locator("#status-detail")).toContainText("Little lighthouse");
  await expect(page.getByRole("button", { name: /^Departure\./u })).toHaveAccessibleDescription(
    /east road from Departure has no match/u,
  );
  await page.locator('.tile[data-at="1"] .tile-select').focus();
  await page.keyboard.press("r");
  await expect(page.locator("#moves")).toHaveText("1 move");
  await expect(page.locator(".road-gap")).toHaveCount(0);
  await page.keyboard.press("r");
  await expect(page.locator("#moves")).toHaveText("2 moves");
  await page.keyboard.press("p");
  await expect(page.getByRole("status")).toHaveText(DELIVERED);
  await page.reload();
  await expect(page.locator("#moves")).toHaveText("2 moves");
  await expect(page.locator(".journey.complete")).toHaveCount(1);
  await page.keyboard.press("u");
  await expect(page.locator("#moves")).toHaveText("1 move");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator("#moves")).toHaveText("0 moves");
  await expect(page.getByRole("button", { name: "Undo U" })).toBeDisabled();
});

test("a failed send marks the rotated road at the last stop until the board changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/journeys/2");
  await page.getByRole("button", { name: "Turn Pocket observatory clockwise" }).click();
  const observatory = page.getByRole("button", { name: /^Pocket observatory\./u });
  const marker = observatory.getByText("×", { exact: true });

  await expect(marker).toHaveCount(0);
  await page.getByRole("button", { name: "Send the courier" }).click();
  await expect(marker).toBeVisible();
  await expect(observatory).toHaveAccessibleDescription(
    /north road from Pocket observatory has no match.*Upside-down windmill/u,
  );
  await snapshot(page, "mobile-unmatched-road");
  await page.keyboard.press("u");
  await expect(marker).toHaveCount(0);
  await expect(observatory).toHaveAccessibleDescription("");
});

test("all six maps deliver through pointer controls, echoes render, and progress persists", async ({
  page,
}) => {
  await page.goto("/");

  for (const index of [0, 1, 2, 3]) {
    await openAndSolve(page, index);
  }

  await expect(page.locator(".echo-trail.blue")).toHaveCount(1);
  await snapshot(page, "desktop-echo-map");

  for (const index of [4, 5]) {
    await openAndSolve(page, index);
  }

  await expect(page.locator(".echo-trail")).toHaveCount(2);
  await snapshot(page, "desktop-finale");

  await expect(page.locator(".journey.complete")).toHaveCount(6);
  const finalBoard = await shownBoard(page);

  await page.reload();
  await expect(page.getByRole("heading", { name: LEVELS[5].title })).toBeVisible();
  await expect(page.locator(".journey.complete")).toHaveCount(6);
  await expect.poll(() => shownBoard(page)).toEqual(finalBoard);
});

test("a delivered map can be replayed and reshuffled into another solvable journey", async ({
  completedJourney: page,
}) => {
  await page.reload();
  await expect(page.getByRole("heading", { name: LEVELS[5].title })).toBeVisible();
  await expect(page.locator(".journey.complete")).toHaveCount(6);
  await page.getByRole("button", { name: "Send the courier" }).click();
  await expect(page.getByRole("status")).toHaveText(DELIVERED);
  await page.getByRole("button", { name: "Shuffle this map again" }).click();
  await expect(page.locator("#moves")).toHaveText("0 moves");
  await page.getByRole("button", { name: "A little nudge" }).click();
  await nudgeUntilReady(page);
  await page.getByRole("button", { name: "Send the courier" }).click();
  await expect(page.getByRole("status")).toHaveText(DELIVERED);
});

test("reset keeps the shuffled start across journeys, reload and undo", async ({
  completedJourney: page,
}) => {
  await page.reload();
  await page.getByRole("button", { name: "Send the courier" }).click();
  const shuffle = page.getByRole("button", { name: "Shuffle this map again" });
  await expect(shuffle).toBeVisible({ timeout: 15000 });
  await page.clock.setFixedTime(new Date(0));
  await shuffle.click();
  const start = await shownBoard(page);
  expect(start).not.toEqual(LEVELS[5].initial);

  const turn = page.getByRole("button", { name: /^Turn .* clockwise$/u }).first();
  await turn.click();
  const afterTurn = await shownBoard(page);
  await turn.click();
  await openJourney(page, 0);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect.poll(() => shownBoard(page)).toEqual(LEVELS[0].initial);
  await openJourney(page, 5);
  await page.reload();
  await page.locator("#undo").click();
  await expect.poll(() => shownBoard(page)).toEqual(afterTurn);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect.poll(() => shownBoard(page)).toEqual(start);
  await expect(page.locator("#moves")).toHaveText("0 moves");
  await expect(page.locator("#undo")).toBeDisabled();
  await expect(page.locator(".journey.complete")).toHaveCount(6);
});

test("drag swaps postcards and pinned cards remain fixed", async ({ page }) => {
  await page.goto("/");
  await openJourney(page, 1);
  const a = await boxOf(page.locator('.tile[data-at="1"] .art-window'));
  const b = await boxOf(page.locator('.tile[data-at="2"] .art-window'));
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator('.tile[data-at="1"]')).toHaveAttribute("data-id", "mill");
  await expect(page.locator('.tile[data-at="2"]')).toHaveAttribute("data-id", "stars");
  await expect(page.locator("#moves")).toHaveText("1 move");
  await page.getByRole("button", { name: /^Departure\. Pinned\./u }).click();
  await expect(page.getByRole("status")).toHaveText("This place is pinned.");
  await expect(page.locator('.tile[data-at="0"]')).toHaveAttribute("data-id", "home");
});

test("courier can be stopped and level switching cancels delayed animation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Turn Little lighthouse clockwise" }).click();
  await page.getByRole("button", { name: "Turn Little lighthouse clockwise" }).click();
  await page.getByRole("button", { name: "Send the courier" }).click();
  await page.getByRole("button", { name: "Stop the courier" }).click();
  await expect(page.getByRole("status")).toHaveText("The courier is back at the desk.");
  await page.getByRole("button", { name: "Send the courier" }).click();
  await journeyLink(page, 3).click();
  await expect(page.getByRole("heading", { name: LEVELS[3].title })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Ready when you are.");
  await expect(page.locator(".courier")).not.toHaveClass(/visible/u);
});

test("keyboard focus navigation, selection, reverse turn and help dismissal", async ({ page }) => {
  await page.goto("/");
  await page.locator('.tile[data-at="0"] .tile-select').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.tile[data-at="1"] .tile-select')).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.tile[data-at="1"] .tile-select')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".tile.selected")).toHaveAttribute("data-at", "1");
  await page.keyboard.press("Shift+r");
  await expect(page.locator('.tile[data-at="1"] .rotating-art')).toHaveAttribute(
    "style",
    /transform: ?rotate\(270deg\)/u,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".tile.selected")).toHaveCount(0);
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "How to play" })).toBeFocused();
});

test("each journey has a URL, so links, reloads and back/forward work", async ({ page }) => {
  await page.goto("/journeys/4");
  await expect(page.getByRole("heading", { name: LEVELS[3].title })).toBeVisible();
  await expect(journeyLink(page, 3)).toHaveAttribute("aria-current", "page");
  await journeyLink(page, 1).click();
  await expect(page).toHaveURL(/\/journeys\/2$/u);
  await expect(page.getByRole("heading", { name: LEVELS[1].title })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/journeys\/4$/u);
  await expect(page.getByRole("heading", { name: LEVELS[3].title })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("heading", { name: LEVELS[1].title })).toBeVisible();
  await page.goto("/journeys/99");
  await expect(page).toHaveURL(/\/journeys\/2$/u);
  await page.goto("/");
  await expect(page).toHaveURL(/\/journeys\/2$/u);
  await page.goto("/maker.html");
  await expect(page).toHaveURL(/\/maker$/u);
});

test("sending from a postcard keeps keyboard focus there, even while P is held", async ({
  page,
}) => {
  await page.goto("/journeys/1");
  const lighthouse = page.locator('.tile[data-at="1"] .tile-select');
  await lighthouse.focus();
  await page.keyboard.down("p");
  await page.keyboard.down("p");
  await expect(page.getByRole("button", { name: "Stop the courier" })).toBeVisible();
  await expect(lighthouse).toBeDisabled();
  await page.keyboard.press("r");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("A road is waiting to meet.");
  await expect(page.locator("#moves")).toHaveText("0 moves");
  await expect(page.locator(".tile.selected")).toHaveCount(0);
  await expect(lighthouse).toBeFocused();
  await page.keyboard.press("r");
  await expect(page.locator("#moves")).toHaveText("1 move");
});

test("turning sound off silences a courier already on its way, and shortcuts still work", async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Called with the AudioContext receiver below.
    // eslint-disable-next-line typescript/unbound-method
    const original = AudioContext.prototype.createOscillator;
    document.addEventListener("DOMContentLoaded", () => {
      document.documentElement.dataset.notes = "0";
    });
    AudioContext.prototype.createOscillator = function () {
      const { dataset } = document.documentElement;
      dataset.notes = String(Number(dataset.notes) + 1);

      return original.call(this);
    };
  });
  await page.goto("/journeys/1");
  const turn = page.getByRole("button", { name: "Turn Little lighthouse clockwise" });
  await turn.click();
  await turn.click();
  const sound = page.getByLabel("Soft sounds");
  await sound.check();
  await expect(page.locator("html")).toHaveAttribute("data-notes", "1");
  await page.keyboard.press("p");
  await sound.uncheck();
  await expect(page.getByRole("status")).toHaveText(DELIVERED);
  await expect(page.locator("html")).toHaveAttribute("data-notes", "1");
});
