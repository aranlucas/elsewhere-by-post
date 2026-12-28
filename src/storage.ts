import { GAME_HISTORY_LIMIT } from "./types.ts";
import { z } from "zod";
import { validBoard } from "./engine.ts";
import type { HistoryEntry, KeyValueStore, Level, LevelSave, SaveData } from "./types.ts";

export const SAVE_KEY = "elsewhere-by-post-v1";

const boardSchema = z.array(z.object({ id: z.string(), rotation: z.int().min(0).max(3) }));

// Each part of a save is checked on its own, so one corrupt field resets only
// itself: a bad history entry is dropped, a bad level loses only that level.
const historyEntrySchema = z.object({ board: boardSchema, moves: z.int().min(0) });

const levelSaveSchema = z.object({
  shuffledStart: boardSchema.nullable().catch(null),
  board: boardSchema,
  moves: z.int().min(0).catch(0),
  history: z.array(historyEntrySchema.nullable().catch(null)).catch([]),
});

const saveSchema = z.object({
  version: z.literal(1),
  levelIndex: z.int().catch(0),
  completed: z.array(z.string().catch("")).catch([]),
  sound: z.boolean().catch(false),
  levels: z.record(z.string(), levelSaveSchema.nullable().catch(null)).catch({}),
});

type SavedLevel = z.output<typeof levelSaveSchema>;

export function freshSave(): SaveData {
  return { version: 1, levelIndex: 0, completed: [], levels: {}, sound: false };
}

function decodeLevel(level: Level, saved: SavedLevel | null | undefined): LevelSave | null {
  if (!saved || !validBoard(level, saved.board)) {
    return null;
  }

  const history: HistoryEntry[] = saved.history
    .slice(-GAME_HISTORY_LIMIT)
    .flatMap((entry) => (entry && validBoard(level, entry.board) ? [entry] : []));

  const desk: LevelSave = { board: saved.board, moves: saved.moves, history };

  if (saved.shuffledStart && validBoard(level, saved.shuffledStart)) {
    desk.shuffledStart = saved.shuffledStart;
  }

  return desk;
}

export function decodeSave(raw: string | null | undefined, levels: Level[]): SaveData {
  const fresh = freshSave();
  let parsed;

  try {
    parsed = saveSchema.safeParse(JSON.parse(raw ?? "null"));
  } catch {
    return fresh;
  }

  if (!parsed.success) {
    return fresh;
  }

  const data = parsed.data;

  fresh.levelIndex = data.levelIndex >= 0 && data.levelIndex < levels.length ? data.levelIndex : 0;
  fresh.completed = [
    ...new Set(data.completed.filter((id) => levels.some((level) => level.id === id))),
  ];
  fresh.sound = data.sound;

  for (const level of levels) {
    const saved = decodeLevel(level, data.levels[level.id]);

    if (saved) {
      fresh.levels[level.id] = saved;
    }
  }

  return fresh;
}

export function persistSave(storage: KeyValueStore | null, save: SaveData): boolean {
  try {
    if (!storage) {
      return false;
    }

    storage.setItem(SAVE_KEY, JSON.stringify(save));

    return true;
  } catch {
    return false;
  }
}

/** Check that progress can be saved only after reading the existing desk. */
export function openSave(storage: KeyValueStore | null, levels: Level[]) {
  try {
    const save = decodeSave(storage?.getItem(SAVE_KEY), levels);

    return { save, readable: storage !== null, saved: persistSave(storage, save) };
  } catch {
    // A failed read can hide existing progress. Keep this visit in memory.
    return { save: freshSave(), readable: false, saved: false };
  }
}
