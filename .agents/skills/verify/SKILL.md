---
name: verify
description: Verify Elsewhere, by Post by playing the production build in a headless browser. Turn and swap postcards, send the courier, make a map, reload and play offline. Use before shipping a change to the board, courier, mapmaker, saves or service worker; skip for docs-only or test-only changes.
---

# Verify Elsewhere, by Post

`pnpm check:ci` covers the suites. This plays the built game. No secrets are needed.

## Launch

```sh
OUT=$(mktemp -d); echo $OUT
pnpm install --frozen-lockfile && pnpm build
node_modules/.bin/vite preview --host 127.0.0.1 --port 4189 --strictPort > $OUT/app.log 2>&1 & echo $! > $OUT/app.pid
curl -s -o /dev/null -w '%{http_code}\n' --retry 20 --retry-delay 1 --retry-connrefused http://127.0.0.1:4189/
pw() { (cd $OUT && npx -y @playwright/cli@latest -s=elsewhere "$@"); }
tap() { pw --raw click "getByRole('button', { name: '$1' })"; }
look() { pw --raw eval '() => [location.pathname, document.querySelector("#moves")?.textContent, document.querySelector("output")?.textContent, document.querySelectorAll(".journey.complete").length + " delivered", [...document.querySelectorAll(".tile")].map(t => t.dataset.id).join(",")].join(" | ")'; }
arrive() { pw --raw run-code 'async page => { await page.getByText("Delivered. Beautifully improbable.").first().waitFor({ timeout: 20000 }) }'; }
pw open http://127.0.0.1:4189/
```

Ready when curl prints `200` and `look` says "Ready when you are." Always test a build: the dev server has no service worker. A new shell needs `OUT` and the functions again; the browser session survives.

## Drive

```sh
# A broken road: "A road is waiting to meet."
tap 'Send the courier' && look
# Two turns fix journey 1: "2 moves", "Delivered.", "1 delivered"
tap 'Turn Little lighthouse clockwise' && tap 'Turn Little lighthouse clockwise' && tap 'Send the courier' && arrive && look
# Reload keeps the moves and the delivery; undo goes back to "1 move"
pw --raw reload && look && pw --raw press u && look
# Swap two cards in journey 2: the last list changes order
pw --raw goto http://127.0.0.1:4189/journeys/2 && look
pw --raw click '.tile[data-at="1"] .tile-select' && pw --raw click '.tile[data-at="2"] .tile-select' && look
pw screenshot --full-page --filename=board.png
# Make a map, shuffle it, let the nudges solve it, deliver it at /journeys/yours
pw --raw goto http://127.0.0.1:4189/maker && pw --raw fill "getByLabel('Your map’s title')" 'Verify world'
tap 'Shuffle & play my map' && tap 'A little nudge'
pw --raw run-code 'async page => { for (let i = 0; i < 40 && await page.getByRole("status").textContent() !== "Your journey is ready."; i++) await page.getByRole("button", { name: "Place one card for me" }).click(); }'
tap 'Send the courier' && arrive && look
# Offline: the saved map still loads
pw network-state-set offline && pw --raw reload && look && pw network-state-set online
# Phone: true means no sideways scroll
pw resize 390 844
pw --raw eval '() => document.documentElement.scrollWidth <= innerWidth'
pw screenshot --full-page --filename=phone.png
pw console warning
```

Open both screenshots: roads must line up with the card edges.

Then try to break your change:

- Drag one card onto another instead of tapping. Drag or tap **Departure**: it must stay put and say "This place is pinned."
- Press **Stop the courier** halfway, or change journey while it moves. The old trip must not finish in the new journey.
- Solve journeys 4 to 6 with the nudges. Their echo doors must draw a trail and count once per trip.
- In the maker, set **Echo door** to "No echo" on one card. **Shuffle & play my map** must be disabled until **Undo edit**.
- Import a broken JSON file in the maker (click "Import postcard JSON", then `pw upload bad.json`). The draft must survive.
- Corrupt the save with `pw localstorage-set elsewhere-by-post-v1 bad` and reload. Expect a playable journey with 0 moves and "0 delivered".

## Clean up

```sh
pw close; kill $(cat $OUT/app.pid)
```

## Report

Give each step you ran, the `look` line that proves it, console errors, and the screenshot paths in `$OUT`. If the build or launch failed, quote the error from `$OUT/app.log`.
