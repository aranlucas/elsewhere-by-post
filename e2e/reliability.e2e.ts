import { test, expect } from "@e2e/fixtures.ts";
import { openJourney, shownBoard } from "@e2e/play.ts";
import { exampleMap } from "@/custom-map.ts";
import { LEVELS } from "@/levels.ts";
import { decodeSave, SAVE_KEY } from "@/storage.ts";

test("failed navigation save stays unavailable offline and recovers online", async ({ page }) => {
  await page.goto("/journeys/1");
  await expect(page.locator("#save-status")).toContainText("saved on this device");
  await page.evaluate(() => {
    // Preserve the method receiver when restoring the simulated storage failure.
    // eslint-disable-next-line typescript/unbound-method
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error("Quota test");
    };

    window.addEventListener("restore-storage", () => {
      Storage.prototype.setItem = original;
    });
  });
  await openJourney(page, 1);
  await expect(page.locator("#save-status")).toContainText("Saving is unavailable");
  await page.getByRole("button", { name: "Turn Pocket observatory clockwise" }).click();
  await expect(page.locator("#moves")).toHaveText("1 move");
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.locator("#save-status")).toContainText("Saving is unavailable");
  await page.evaluate(() => {
    window.dispatchEvent(new Event("restore-storage"));
    window.dispatchEvent(new Event("online"));
  });
  await expect(page.locator("#save-status")).toContainText("saved on this device");
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);

  expect(decodeSave(raw, LEVELS).levelIndex).toBe(1);
  await page.goto("/");
  await expect(page).toHaveURL(/\/journeys\/2$/u);
  await expect(page.locator("#moves")).toHaveText("1 move");
  await page.keyboard.press("u");
  await expect.poll(() => shownBoard(page)).toEqual(LEVELS[1].initial);
});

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

test("blocked storage never claims a saved desk after going offline", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Blocked test");
      },
    });
  });
  await page.goto("/journeys/1");
  await expect(page.locator("#save-status")).toContainText("Saving is unavailable");
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.locator("#save-status")).toContainText("Saving is unavailable");
});

for (const newer of ["edit", "import"] as const) {
  test(`delayed import cannot replace a newer ${newer}`, async ({ page }) => {
    await page.goto("/maker");
    await page.evaluate(() => {
      // Called with the File receiver below.
      // eslint-disable-next-line typescript/unbound-method
      const original = File.prototype.text;
      File.prototype.text = async function () {
        const text = await original.call(this);

        if (this.name === "slow.json") {
          document.documentElement.dataset.importWaiting = "true";
          await new Promise<void>((resolve) => {
            window.addEventListener("finish-import", () => resolve(), { once: true });
          });
        }

        return text;
      };
    });
    const map = exampleMap();
    map.title = "Stale imported world";
    const upload = page.getByLabel("Import postcard JSON", { exact: false });
    await upload.setInputFiles({
      name: "slow.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(map)),
    });
    await expect(page.locator("html")).toHaveAttribute("data-import-waiting", "true");
    const title = page.getByLabel("Your map’s title");

    if (newer === "edit") {
      await title.fill("My latest world");
      await title.blur();
    } else {
      map.title = "My latest world";
      await upload.setInputFiles({
        name: "new.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(map)),
      });
    }

    await expect(title).toHaveValue("My latest world");
    await page.evaluate(async () => {
      window.dispatchEvent(new Event("finish-import"));
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
    });
    // Reload proves the stale completion did not overwrite the durable draft either.
    await expect(title).toHaveValue("My latest world");
    await page.getByRole("button", { name: "Undo edit" }).click();
    await expect(title).toHaveValue(exampleMap().title);
    await page.reload();
    await expect(title).toHaveValue(exampleMap().title);
  });
}
