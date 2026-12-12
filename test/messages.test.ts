import { expect, test } from "vitest";
import { exampleMap, playableLevel } from "@/custom-map.ts";
import { changeBoard, traceJourney } from "@/engine.ts";
import { retryStatus } from "@/game/messages.ts";
import { LEVELS } from "@/levels.ts";

test("reaching delivery without the garden stamp explains the terminus instead of marking a gap", () => {
  const map = exampleMap();
  // A side trip from departure collects the stamp before the courier crosses the echo.
  map.cards[0].ports.push(2);
  map.cards[3].ports = [0];
  map.cards[3].stamp = true;
  const level = playableLevel(map, 1);
  const board = changeBoard(level, level.solution, { type: "rotate", at: 3 });
  const retry = retryStatus(level, board, traceJourney(level, board));

  expect(retry.detail).toContain("journey ends at delivery");
  expect(retry.detail).toContain("Quiet garden");
  expect(retry.unmatchedRoad).toBeUndefined();
});

test("a courier at an unlinked arch explains the arrows even with postage missing", () => {
  const level = LEVELS[3];
  const board = changeBoard(level, level.solution, { type: "rotate", at: 4 });
  const retry = retryStatus(level, board, traceJourney(level, board));

  expect(retry.detail).toContain("blue echo arrows point different ways");
  expect(retry.detail).toContain("Far archway");
  expect(retry.unmatchedRoad).toBeUndefined();
});

test("a linked echo off the route still needs crossing, not realignment", () => {
  const level = LEVELS[3];
  const board = changeBoard(level, level.initial, { type: "rotate", at: 1 });
  const retry = retryStatus(level, board, traceJourney(level, board));

  expect(retry.detail).toContain("Cross the blue echo");
  expect(retry.detail).not.toContain("arrows");
});
