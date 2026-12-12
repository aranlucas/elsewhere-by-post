import { test, expect } from "@e2e/fixtures.ts";
import { openJourney, shownBoard } from "@e2e/play.ts";
import { LEVELS } from "@/levels.ts";
import { SAVE_KEY } from "@/storage.ts";

test("a failed save read keeps edits local to each journey and preserves prior deliveries", async ({
  page,
}) => {
  const first = LEVELS[0];

  const raw = JSON.stringify({
    version: 1,
    completed: [first.id],
    levels: { [first.id]: { board: first.solution, moves: 2 } },
  });

  await page.addInitScript(
    ({ key, value }) => {
      if (sessionStorage.getItem(key) === null) {
        sessionStorage.setItem(key, "seeded");
        localStorage.setItem(key, value);
        Storage.prototype.getItem = () => {
          throw new Error("Read blocked for this visit");
        };
      }
    },
    { key: SAVE_KEY, value: raw },
  );
  await page.goto("/journeys/1");
  await expect(page.locator("#save-status")).toContainText("Saving is unavailable");
  await page.getByRole("button", { name: "Turn Little lighthouse clockwise" }).click();
  await expect(page.locator("#moves")).toHaveText("1 move");
  await openJourney(page, 1);
  await expect(page.locator("#undo")).toBeDisabled();
  await page.keyboard.press("u");
  expect(await shownBoard(page)).toEqual(LEVELS[1].initial);
  await openJourney(page, 0);
  await expect(page.locator("#moves")).toHaveText("1 move");
  await page.keyboard.press("u");
  await expect.poll(() => shownBoard(page)).toEqual(first.initial);

  await page.reload();
  await expect(page.locator(".journey.complete")).toHaveCount(1);
  await expect.poll(() => shownBoard(page)).toEqual(first.solution);
  await expect(page.locator("#undo")).toBeDisabled();
});
