# Mapmaker

The player builds a map of six cards, checks that a legal route exists, shuffles it and plays it. Maps travel as small JSON files.

## Sub-features

- Edit titles, roads, stamps and echo doors, with undo
- Check, shuffle and play
- Export and import with a preview

## How to get to it (user POV)

**Make your own map** at the bottom of a journey, or `/maker`. The playable copy is at `/journeys/yours`.

## Driving it with playwright-cli

Preconditions: Launch, Doctor and Helpers have passed. `draft` prints the title, whether the map can be played, and the message.

```sh
draft() { pw --raw eval '() => [document.querySelector("#map-title").value, document.querySelector("#play-map").disabled ? "cannot play" : "can play", document.querySelector("#maker-notice").textContent].join(" | ")'; }
fresh; quiet goto "$URL/maker"; draft
```

1. Rename the map and break its echo. Expect `Verify world | can play`, then `cannot play`, then `can play` with `One edit back.`

   ```sh
   quiet fill "getByLabel('Your map’s title')" 'Verify world'; quiet press Enter; draft
   quiet click '.tile[data-at="1"] .tile-select'
   quiet select '#echo' ''; draft
   tap 'Undo edit'; draft
   ```

2. Shuffle and play it, solve it with nudges and deliver it. Expect `/journeys/yours` with `0 moves`, then `1 delivered`.

   ```sh
   tap 'Shuffle & play my map'; look
   tap 'A little nudge'
   quiet run-code 'async page => { for (let i = 0; i < 40 && await page.getByRole("status").textContent() !== "Your journey is ready."; i++) await page.getByRole("button", { name: "Place one card for me" }).click(); }'
   tap 'Send the courier'; arrive
   ```

3. Export the map. Expect `Verify world` and `6` from the file.

   ```sh
   quiet goto "$URL/maker"
   quiet run-code "async page => { const d = page.waitForEvent('download', { timeout: 10000 }); await page.getByRole('button', { name: 'Export postcard JSON' }).click(); await (await d).saveAs('$EVIDENCE/map.json') }"
   jq -c '[.title, (.cards | length)]' "$EVIDENCE/map.json"
   ```

4. Import a broken file, then a good one. Expect `Import kept your current map.` with `Verify world`. The good file must first show a preview, with the draft still `Verify world`, and then `Other world`.

   ```sh
   give() { quiet run-code "async page => { await page.locator('#import-map').setInputFiles('$1'); await page.getByText('$2').first().waitFor({ timeout: 10000 }) }"; }
   echo '{bad' > "$EVIDENCE/bad.json"; give "$EVIDENCE/bad.json" 'Import kept your current map'; draft
   jq '.title = "Other world"' "$EVIDENCE/map.json" > "$EVIDENCE/other.json"; give "$EVIDENCE/other.json" 'Import preview'; draft
   pw --raw screenshot --filename=preview.png
   tap 'Replace draft'; draft
   ```

5. Read the console. Expect no errors.

   ```sh
   pw console error
   ```

## Gotchas

- A title or name is saved on **Enter** or when the field loses focus, not on each key.
- Editing the draft does not change the playable map. Only **Shuffle & play my map** does.
- The shuffle is random. Do not expect a fixed card order.
