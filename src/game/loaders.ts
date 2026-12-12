import { redirect } from "react-router";
import { browserStorage } from "../browser.ts";
import { readPublishedLevel } from "../custom-map.ts";
import { LEVELS } from "../levels.ts";
import { openSave } from "../storage.ts";
import { journeyPath } from "./journey-url.ts";

export function loadGame() {
  const storage = browserStorage();
  const custom = readPublishedLevel(storage);
  const levels = custom ? [...LEVELS, custom] : LEVELS;

  return { levels, ...openSave(storage, levels) };
}

export function lastJourneyRedirect() {
  const { levels, save } = loadGame();

  return redirect(journeyPath(levels, save.levelIndex));
}
