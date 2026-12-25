# Feature map

| File | Covers |
| --- | --- |
| [journeys.md](journeys.md) | Turn, swap, drag, undo, send and stop the courier, echo doors, nudges |
| [mapmaker.md](mapmaker.md) | Edit a map, check it, play it, export and import it |
| [saves-and-offline.md](saves-and-offline.md) | Reloads, damaged or blocked saves, offline play, phone layout |

## Baseline preconditions

- Launch, Doctor and Helpers in [SKILL.md](../SKILL.md) have passed in this shell.
- Each file starts with `fresh`, so the files run in any order.

## Proof rules

- `N delivered` counts the journeys marked as done. Only an arrival may raise it.
- The last part of `look` is the order of the cards. A swap must change it; a refused move must not.
- Read a save with `pw --raw localstorage-get elsewhere-by-post-v1`. The line "saved on this device" is not proof.
- Screenshots count only after you have opened them.
