import { expect, test, vi } from "vitest";
import { trailOf } from "@/game/geometry.ts";
import type { Step } from "@/types.ts";

test("a trail measures each tile once per draw and follows a resized board", () => {
  let offset = 10;
  const bounds = vi.fn(() => ({ x: offset, y: 20 }));

  const tile = vi.fn((selector: string) => ({
    getBoundingClientRect: () => ({
      x: selector.includes('data-at="0"') ? 20 : 80,
      y: 40,
      width: 20,
      height: 30,
    }),
  }));

  const stage = {
    clientWidth: 120,
    clientHeight: 80,
    getBoundingClientRect: bounds,
    querySelector: tile,
  };

  const steps: Step[] = [
    { at: 0, via: null },
    { at: 1, via: { type: "road", to: 1, direction: 1 } },
    { at: 0, via: { type: "echo", echo: "blue", bit: 1, to: 0 } },
  ];

  expect(trailOf(stage, { steps }, 2)?.paths.map((path) => path.d)).toEqual([
    "M20 35L80 35",
    "M80 35 Q50 -20 20 35",
  ]);
  expect(tile).toHaveBeenCalledTimes(2);
  expect(bounds).toHaveBeenCalledTimes(1);

  offset = 20;
  expect(trailOf(stage, { steps }, 1)?.paths[0].d).toBe("M10 35L70 35");
});
