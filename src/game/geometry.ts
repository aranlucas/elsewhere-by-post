import type { Journey } from "../types.ts";

export interface Point {
  x: number;
  y: number;
}

export interface TrailPath {
  key: string;
  className: string;
  d: string;
}

export interface Trail {
  viewBox: string;
  paths: TrailPath[];
}

interface Stage {
  clientWidth: number;
  clientHeight: number;
  getBoundingClientRect(): Point;
  querySelector(selector: string): {
    getBoundingClientRect(): Pick<DOMRect, "x" | "y" | "width" | "height">;
  } | null;
}

export function pointOf(stage: Stage, index: number, box = stage.getBoundingClientRect()): Point {
  const tile = stage
    .querySelector(`.tile[data-at="${index}"] .art-window`)
    ?.getBoundingClientRect();

  return tile
    ? { x: tile.x - box.x + tile.width / 2, y: tile.y - box.y + tile.height / 2 }
    : { x: 0, y: 0 };
}

export function trailOf(
  stage: Stage,
  journey: Pick<Journey, "steps">,
  through: number,
): Trail | null {
  if (through < 1) {
    return null;
  }

  const box = stage.getBoundingClientRect();
  const points = new Map<number, Point>();

  function center(at: number) {
    const cached = points.get(at);

    if (cached) {
      return cached;
    }

    const point = pointOf(stage, at, box);
    points.set(at, point);

    return point;
  }

  return {
    viewBox: `0 0 ${stage.clientWidth} ${stage.clientHeight}`,
    paths: journey.steps.slice(1, through + 1).map((step, index) => {
      const a = center(journey.steps[index].at);
      const b = center(step.at);

      return step.via?.type === "echo"
        ? {
            key: `${index}`,
            className: `echo-trail ${step.via.echo}`,
            d: `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 55} ${b.x} ${b.y}`,
          }
        : { key: `${index}`, className: "road-trail", d: `M${a.x} ${a.y}L${b.x} ${b.y}` };
    }),
  };
}
