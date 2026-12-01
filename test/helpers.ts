import { changeBoard, nextHint, traceJourney } from "@/engine.ts";
import type { Action, Board, KeyValueStore, Puzzle } from "@/types.ts";

/** The next nudge for a board the caller knows is still unsolved. */
export function hintFor(level: Puzzle, board: Board): Action {
  const hint = nextHint(level, board);

  if (!hint) {
    throw new Error("Expected a nudge for an unsolved board");
  }

  return hint;
}

export function memoryStorage(): KeyValueStore {
  const store = new Map<string, string>();

  return {
    getItem: (key: string) => store.get(key),
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

/** Follows nudges until the board delivers, up to `limit` moves. */
export function solveWithHints(level: Puzzle, start: Board, limit = 40): Board {
  let board = start;
  let moves = 0;

  while (!traceJourney(level, board).success && moves < limit) {
    board = changeBoard(level, board, hintFor(level, board));
    moves += 1;
  }

  return board;
}
