# Saves and offline

Every move is saved on the device. A damaged or blocked save must never stop the game, and the game must work with no network after one visit.

## Sub-features

- Reload keeps the board, moves, undo and deliveries
- Damaged and blocked storage
- Offline reload
- Phone layout

## How to get to it (user POV)

Nothing to open: the line at the bottom of the page says whether the desk is saved.

## Driving it with playwright-cli

Preconditions: Launch, Doctor and Helpers have passed. `saved` prints the save line.

```sh
saved() { pw --raw eval '() => document.querySelector("#save-status").textContent'; }
```

1. Turn a card, reload, then undo. Expect `1 move`, `1 move`, `0 moves`. The path `/` must return to journey 2.

   ```sh
   fresh 2
   tap 'Turn Quiet garden clockwise'; look; quiet reload; look; quiet press u; look
   quiet goto "$URL/"; look
   ```

2. Damage the save. Expect journey 1 with `0 moves` and `0 delivered`, and a game that still plays: `1 move`.

   ```sh
   quiet localstorage-set elsewhere-by-post-v1 bad; quiet goto "$URL/"; look
   tap 'Turn Little lighthouse clockwise'; look
   ```

3. Block writing. Expect `Saving is unavailable. This desk lasts for this visit.` and a move that still counts.

   ```sh
   quiet eval '() => { Storage.prototype.setItem = () => { throw new Error("full") } }'
   tap 'Turn Little lighthouse clockwise'; look; saved
   ```

4. Go offline. Expect the reload to work with the saved move, and `Offline, and happily here.`

   ```sh
   fresh
   quiet run-code 'async page => { await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 10000 }) }'
   tap 'Turn Little lighthouse clockwise'
   quiet network-state-set offline; quiet reload; look
   quiet run-code 'async page => { await page.evaluate(() => dispatchEvent(new Event("offline"))) }'; saved
   quiet network-state-set online
   ```

5. Use a phone size. Expect `true`: the page does not scroll sideways.

   ```sh
   quiet resize 390 844; quiet goto "$URL/journeys/6"
   pw --raw eval '() => document.documentElement.scrollWidth <= innerWidth'
   pw --raw screenshot --full-page --filename=phone.png
   quiet resize 1280 720; pw console warning
   ```

## Gotchas

- The dev server has no service worker, so step 4 needs the build.
- `localstorage-set` with a wrong value is only read on the next load.
