import { expect, test } from "vitest";
import { LEVELS } from "@/levels.ts";
import { decodeSave, openSave, persistSave, freshSave, SAVE_KEY } from "@/storage.ts";
import { memoryStorage } from "@test/helpers.ts";

test("valid saved board, history, level, sound and delivery medals round-trip", () => {
  const saved = freshSave();
  saved.levelIndex = 3;
  saved.sound = true;
  saved.completed = [LEVELS[0].id];
  saved.levels[LEVELS[0].id] = {
    board: LEVELS[0].solution,
    moves: 2,
    history: [{ board: LEVELS[0].initial, moves: 0 }],
  };

  const storage = memoryStorage();
  expect(persistSave(storage, saved)).toBe(true);
  expect(openSave(storage, LEVELS)).toEqual({ save: saved, readable: true, saved: true });
});

test("corrupt, old, unavailable and quota-limited storage is safe", () => {
  for (const raw of [null, "", "{bad", "{}", '{"version":2}', "null", "true"]) {
    expect(decodeSave(raw, LEVELS)).toEqual(freshSave());
  }

  const blocked = {
    getItem: () => {
      throw new Error("Blocked");
    },
    setItem: () => {
      throw new Error("Quota");
    },
  };

  expect(openSave(blocked, LEVELS)).toEqual({ save: freshSave(), readable: false, saved: false });
  expect(persistSave(blocked, freshSave())).toBe(false);
  expect(openSave(null, LEVELS)).toEqual({ save: freshSave(), readable: false, saved: false });
});

test("a failed read cannot overwrite a delivered route even when writes work", () => {
  const storage = memoryStorage();
  const level = LEVELS[0];

  const raw = JSON.stringify({
    version: 1,
    completed: [level.id],
    levels: { [level.id]: { board: level.solution, moves: 2 } },
  });

  storage.setItem(SAVE_KEY, raw);

  const visit = openSave(
    {
      ...storage,
      getItem: () => {
        throw new Error("Read blocked");
      },
    },
    LEVELS,
  );

  expect(visit).toEqual({ save: freshSave(), readable: false, saved: false });
  expect(storage.getItem(SAVE_KEY)).toBe(raw);
});

test("a six-digit move count survives reloading without dropping behind Undo", () => {
  const level = LEVELS[0];

  const raw = JSON.stringify({
    version: 1,
    levels: {
      [level.id]: {
        board: level.solution,
        moves: 100_000,
        history: [{ board: level.initial, moves: 99_999 }],
      },
    },
  });

  const restored = decodeSave(raw, LEVELS).levels[level.id];
  expect(restored.moves).toBe(100_000);
  expect(restored.history[0].moves).toBe(99_999);
});

test("bad slots, levels, completions and history cannot poison a saved desk", () => {
  const data = {
    version: 1,
    levelIndex: -5,
    sound: "true",
    completed: [LEVELS[0].id, LEVELS[0].id, "alien"],
    levels: {
      [LEVELS[0].id]: {
        board: LEVELS[0].solution,
        moves: -1,
        history: [{ board: LEVELS[0].initial, moves: 0 }, null, { board: [], moves: 1 }],
      },
      [LEVELS[1].id]: { board: [], moves: 100 },
      [LEVELS[2].id]: { board: null, moves: 100 },
    },
  };

  const saved = decodeSave(JSON.stringify(data), LEVELS);
  expect(saved.levelIndex).toBe(0);
  expect(saved.sound).toBe(false);
  expect(saved.completed).toEqual([LEVELS[0].id]);
  expect(saved.levels[LEVELS[0].id].moves).toBe(0);
  expect(saved.levels[LEVELS[0].id].history.length).toBe(1);
  expect(saved.levels[LEVELS[1].id]).toBe(undefined);
  expect(saved.levels[LEVELS[2].id]).toBe(undefined);
});

test("a damaged or foreign shuffled start leaves progress and undo intact", () => {
  const level = LEVELS[0];

  const desk = {
    board: level.solution,
    moves: 2,
    history: [{ board: level.initial, moves: 0 }],
  };

  for (const shuffledStart of ["broken", LEVELS[1].initial]) {
    const save = freshSave();
    const levels = { [level.id]: { ...desk, shuffledStart } };
    const restored = decodeSave(JSON.stringify({ ...save, levels }), LEVELS);
    expect(restored.levels[level.id]).toEqual(desk);
  }
});
