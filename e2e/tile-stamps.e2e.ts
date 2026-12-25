/* oxlint-disable no-await-in-loop -- Each journey is opened and measured in turn on one page. */
import { boxOf, expect, test } from "@e2e/fixtures.ts";
import { openJourney, snapshot } from "@e2e/play.ts";

// Short windows shrink the board, so long names wrap onto a second line.
for (const [width, height] of [
  [1280, 720],
  [768, 1000],
  [390, 844],
]) {
  test(`postage stamps leave every postcard name readable at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");

    // Journeys 2 and 6 have the longest names.
    for (const index of [1, 5]) {
      await openJourney(page, index);
      await snapshot(page, `stamps-${width}-journey-${index + 1}`);
      const stamped = page.locator(".tile").filter({ has: page.locator(".stamp") });
      await expect(stamped).not.toHaveCount(0);

      for (const tile of await stamped.all()) {
        const stamp = await boxOf(tile.locator(".stamp"));
        const name = await boxOf(tile.locator(".tile-caption > span").first());

        expect.soft(stamp.y + stamp.height, await tile.innerText()).toBeLessThanOrEqual(name.y);
      }
    }
  });
}
