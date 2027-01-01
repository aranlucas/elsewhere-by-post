import { AxeBuilder } from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
import { exampleMap } from "@/custom-map.ts";
import { expect, test } from "@e2e/fixtures.ts";
import {
  AXE_TAGS,
  DELIVERED,
  openJourney,
  nudgeUntilReady,
  snapshot,
  waitForOfflineCache,
} from "@e2e/play.ts";

test("edit, validate, undo, save, export, import and play a user-authored map", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/maker");
  await expect(page.getByRole("heading", { name: "The Mapmaker’s Desk." })).toBeVisible();
  await expect(page.locator("#validation")).toContainText("A legal journey");
  await page.getByLabel("Your map’s title").fill("My pocket elsewhere");
  await page.getByLabel("Your map’s title").blur();
  await page.getByLabel("Echo door", { exact: true }).selectOption("");
  await expect(page.getByRole("button", { name: "Shuffle & play my map" })).toBeDisabled();
  await expect(page.locator("#validation")).toContainText("exactly two doors");
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(page.locator("#validation")).toContainText("A legal journey");
  await page.reload();
  await expect(page.getByLabel("Your map’s title")).toHaveValue("My pocket elsewhere");
  await page.getByRole("button", { name: "Check my route" }).click();
  await expect(page.locator(".tile.visited")).toHaveCount(4);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export postcard JSON" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("elsewhere-my-pocket-elsewhere.json");
  const imported = exampleMap();
  imported.title = "An imported little world";
  await page.getByLabel("Import postcard JSON", { exact: false }).setInputFiles({
    name: "my-map.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(imported)),
  });
  await page.getByRole("button", { name: "Replace draft" }).click();
  await expect(page.getByLabel("Your map’s title")).toHaveValue(imported.title);
  await snapshot(page, "desktop-mapmaker");

  const accessibility = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();

  expect(accessibility.violations).toEqual([]);
  await writeFile(
    "evidence/desktop-mapmaker-accessibility.json",
    JSON.stringify(
      {
        violations: accessibility.violations,
        incomplete: accessibility.incomplete.map((rule) => rule.id),
        passes: accessibility.passes.length,
      },
      null,
      2,
    ),
  );
  await page.getByRole("button", { name: "Shuffle & play my map" }).click();
  await expect(page.getByRole("heading", { name: imported.title })).toBeVisible();
  await expect(page.locator(".journey")).toHaveCount(7);
  await page.getByRole("button", { name: "A little nudge" }).click();

  await nudgeUntilReady(page);

  await page.getByRole("button", { name: "Send the courier" }).click();
  await expect(page.getByRole("status")).toHaveText(DELIVERED);
  await openJourney(page, 1);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Places trade places" })).toBeVisible();
});

test("import preview preserves the draft until acceptance and supports undo", async ({ page }) => {
  await page.goto("/maker");
  const title = page.getByLabel("Your map’s title");
  await title.fill("My unfinished map");
  await title.blur();
  const upload = page.getByLabel("Import postcard JSON");
  const imported = exampleMap();
  imported.cards[1].name = "Sunrise station";

  const file = {
    name: "station.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(imported)),
  };

  await upload.setInputFiles(file);
  const preview = page.getByRole("dialog", { name: imported.title });
  await expect(preview).toContainText("Sunrise station");
  await expect(preview).toContainText("A legal journey");
  await expect(title).toHaveValue("My unfinished map");
  await preview.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.reload();
  await expect(title).toHaveValue("My unfinished map");
  await upload.setInputFiles(file);
  await preview.getByRole("button", { name: "Replace draft" }).click();
  await expect(title).toHaveValue(imported.title);
  await expect(
    page.getByRole("button", { name: "Edit postcard 2: Sunrise station" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Undo edit" }).click();
  await page.reload();
  await expect(title).toHaveValue("My unfinished map");
});

test("malformed and oversized imports keep the current map; imported text cannot create markup", async ({
  page,
}) => {
  await page.goto("/maker");

  for (const buffer of [Buffer.from("{broken"), Buffer.alloc(32769, 32)]) {
    await page.getByLabel("Import postcard JSON", { exact: false }).setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer,
    });
    await expect(page.locator("#maker-notice")).toContainText("Import kept your current map");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByLabel("Your map’s title")).toHaveValue(exampleMap().title);
  }

  const map = exampleMap();
  map.cards[1].name = "<b>literal landmark</b>";
  await page.getByLabel("Import postcard JSON", { exact: false }).setInputFiles({
    name: "text.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(map)),
  });
  await expect(page.getByRole("dialog")).toContainText(map.cards[1].name);
  await page.getByRole("button", { name: "Replace draft" }).click();
  await expect(page.locator(".tile-caption b")).toHaveCount(0);
  await expect(page.locator('#maker-board .tile[data-at="1"] .tile-caption')).toContainText(
    map.cards[1].name,
  );
  await page.getByRole("button", { name: "Shuffle & play my map" }).click();
  await expect(page.locator(".tile-caption b")).toHaveCount(0);
  await expect(page.locator(".stamp-chip b")).toHaveCount(0);
  await expect(page.locator(".stamp-chip").first()).toHaveAttribute("title", map.cards[1].name);
});

test("mapmaker reloads and publishes while offline; inaccessible storage still allows export", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/maker");
  await waitForOfflineCache(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "The Mapmaker’s Desk." })).toBeVisible();
  await page.getByRole("button", { name: "Shuffle & play my map" }).click();
  await expect(page.getByRole("heading", { name: exampleMap().title })).toBeVisible();
  await context.setOffline(false);
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Blocked storage test");
      },
    }),
  );
  await page.goto("/maker");
  await expect(page.locator("#draft-status")).toContainText("Saving is unavailable");
  await page.getByRole("button", { name: "Shuffle & play my map" }).click();
  await expect(page.locator("#maker-notice")).toContainText("You can export it instead");
  await expect(page.getByRole("button", { name: "Export postcard JSON" })).toBeEnabled();
});

test.describe("touch mapmaker", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  test("touch selection and editing remain accessible at phone widths", async ({ page }) => {
    await page.goto("/maker");
    await page.getByRole("button", { name: "Edit postcard 5: Far archway" }).tap();
    await page.getByRole("button", { name: "Turn this card" }).tap();
    await expect(page.locator("#validation")).not.toContainText("A legal journey");
    await page.getByRole("button", { name: "Undo edit" }).tap();
    await expect(page.locator("#validation")).toContainText("A legal journey");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false,
    );
    await snapshot(page, "mobile-mapmaker");

    const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();

    expect(result.violations).toEqual([]);
    await writeFile(
      "evidence/mobile-mapmaker-accessibility.json",
      JSON.stringify(
        {
          violations: result.violations,
          incomplete: result.incomplete.map((rule) => rule.id),
          passes: result.passes.length,
        },
        null,
        2,
      ),
    );
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false,
    );
  });
});

test("mapmaker arrow navigation stays within rows and leaves text editing alone", async ({
  page,
}) => {
  await page.goto("/maker");
  await page.locator('.tile[data-at="1"] .tile-select').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.tile[data-at="2"] .tile-select')).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.tile[data-at="2"] .tile-select')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('.tile[data-at="5"] .tile-select')).toBeFocused();
  await page.getByLabel("Your map’s title").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByLabel("Your map’s title")).toBeFocused();
});

test("an edit that leaves the map unchanged does not use up an undo step", async ({ page }) => {
  await page.goto("/maker");
  const title = page.getByLabel("Your map’s title");
  const undo = page.getByRole("button", { name: "Undo edit" });
  await page.getByRole("button", { name: "Start with the blue echo" }).click();
  await expect(undo).toBeDisabled();
  await title.fill("My pocket elsewhere");
  await title.blur();
  await title.fill("My pocket elsewhere ");
  await title.blur();
  await expect(title).toHaveValue("My pocket elsewhere");
  await undo.click();
  await expect(title).toHaveValue(exampleMap().title);
});
