# Journeys

Six maps of postcards. The player turns and swaps cards until the roads meet, then sends a courier that collects every stamp on the way to the delivery card.

## Sub-features

- Turn and swap by tap, drag or keyboard, with undo and reset
- Pinned departure and delivery cards
- Send, stop and retry the courier
- Echo doors, stamps and nudges

## How to get to it (user POV)

Open the page: it returns to the last journey. The numbers at the top open each journey at `/journeys/1` to `/journeys/6`.

## Driving it with playwright-cli

Preconditions: Launch, Doctor and Helpers have passed.

1. Send the courier over a broken road. Expect `A road is waiting to meet.` and `0 delivered`.

   ```sh
   fresh
   wait_for() { quiet run-code "async page => { await page.locator('output').getByText('$1').waitFor({ timeout: 10000 }) }"; }
   tap 'Send the courier'; wait_for 'A road is waiting'; look
   ```

2. Turn the lighthouse twice and send again. Expect `2 moves`, `Delivered.` and `1 delivered`. Undo gives `1 move`.

   ```sh
   tap 'Turn Little lighthouse clockwise'; tap 'Turn Little lighthouse clockwise'; tap 'Send the courier'; arrive
   quiet press u; look
   ```

3. Swap by tap, then by drag. Expect `mill,stars` to change places each time, with one more move.

   ```sh
   fresh 2
   card() { echo ".tile[data-at=\"$1\"] .tile-select"; }
   quiet click "$(card 1)"; quiet click "$(card 2)"; look
   quiet drag "$(card 1)" "$(card 2)"; look
   ```

4. Try to move the pinned departure card. Expect `This place is pinned.` and the same order and moves.

   ```sh
   quiet click "$(card 0)"; look
   quiet drag "$(card 0)" "$(card 1)"; look
   ```

5. Stop the courier on the way, then leave while it travels. Expect `0 delivered` each time, although the board is solved and the old trip would have ended.

   ```sh
   fresh
   tap 'Turn Little lighthouse clockwise'; tap 'Turn Little lighthouse clockwise'
   leave() { quiet run-code "async page => { await page.getByRole('button', { name: 'Send the courier' }).click(); await page.getByRole('$1', { name: /^$2/ }).click(); await page.waitForTimeout(4000) }"; look; }
   leave button 'Stop the courier'
   leave link 'Journey 2:'
   ```

6. Solve the three echo maps with nudges. Expect three more deliveries, and on each picture a dashed trail that starts at **Departure**, a green check on every stamp and **DELIVERED**.

   ```sh
   solve() { quiet run-code 'async page => { for (let i = 0; i < 40 && await page.getByRole("status").textContent() !== "Your journey is ready."; i++) await page.getByRole("button", { name: "Place one card for me" }).click(); }'; tap 'Send the courier'; arrive; }
   for n in 4 5 6; do quiet goto "$URL/journeys/$n"; tap 'A little nudge'; solve; pw --raw screenshot --full-page --filename=journey-$n.png; done
   ```

7. Read the console. Expect no errors or warnings.

   ```sh
   pw console warning
   ```

## Gotchas

- The buttons are disabled while the courier travels, except **Stop the courier**.
- Reloading keeps the board and the delivery, but not the message.
- Step 5 sends and stops in one command, because the trip takes about two seconds. The fixed wait is on purpose: it proves that something does not happen.
