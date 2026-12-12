import { definition, portsFor } from "../engine.ts";
import { compass } from "../directions.ts";
import type { Action, Board, Direction, Journey, Level } from "../types.ts";

export interface Status {
  text: string;
  detail: string;
  mood: "" | "success" | "retry";
  unmatchedRoad?: Direction;
}

export const status = (text: string, detail = "", mood: Status["mood"] = ""): Status => ({
  text,
  detail,
  mood,
});

export const READY = status("Ready when you are.");

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function moveStatus(action: Action, board: Board): Status {
  return action.type === "swap"
    ? status("A change of scenery.", "The roads moved with their postcards.")
    : status("A new perspective.", `Now facing ${compass[board[action.at].rotation]}.`);
}

export function deliveredStatus(journey: Journey, stamps: number): Status {
  const echoes = journey.usedEchoes.length;
  const crossed = echoes > 0 ? ` · ${plural(echoes, "echo crossed", "echoes crossed")}` : "";

  return status(
    "Delivered. Beautifully improbable.",
    `${plural(stamps, "stamp", "stamps")} collected${crossed}.`,
    "success",
  );
}

const list = new Intl.ListFormat("en");

export function retryStatus(level: Level, board: Board, journey: Journey): Status {
  const missing = journey.missing.map((id) => definition(level, id).name);
  const postage = missing.length ? `Missing postage from ${list.format(missing)}.` : "";
  const echoes = journey.missingEchoes.map((color) => `the ${color} echo`);
  const crossing = echoes.length ? `Cross ${list.format(echoes)} before delivery.` : "";
  const remaining = [postage, crossing].filter(Boolean).join(" ");

  if (journey.reachedGoal) {
    return status("Delivery came too soon.", `The journey ends at delivery. ${remaining}`, "retry");
  }

  const stop = journey.steps.at(-1);

  if (!stop) {
    throw new Error("A journey must include departure");
  }

  const tile = board[stop.at];
  const card = definition(level, tile.id);
  const edges = journey.graph[stop.at];
  const text = journey.steps.length === 1 ? "A road is waiting to meet." : "Nearly somewhere.";

  if (card.echo && !edges.some((edge) => edge.type === "echo")) {
    return status(
      text,
      `The ${card.echo} echo arrows point different ways. ${postage}`.trim(),
      "retry",
    );
  }

  const unmatchedRoad = portsFor(level, tile).find(
    (dir) => !edges.some((edge) => edge.type === "road" && edge.direction === dir),
  );

  const next = remaining || "All stamps collected. Delivery is still out of reach.";

  if (unmatchedRoad === undefined) {
    return status(text, `The courier stopped at ${card.name}. ${next}`, "retry");
  }

  return {
    text,
    detail: `The ${compass[unmatchedRoad]} road from ${card.name} has no match. ${next}`,
    mood: "retry",
    unmatchedRoad,
  };
}

export function deliveryNote(level: Level, allDelivered: boolean): string {
  return allDelivered
    ? "Every letter found its way. The world is yours to reshuffle."
    : `A small miracle for ${level.place.toLowerCase()}.`;
}

export const NOTES = {
  pinned: status(
    "This place is pinned.",
    "Departure and delivery stay put. Move the world around them.",
  ),
  undone: status("One step back.", "A good way to find a new way forward."),
  reset: status("A fresh little world.", "The postcards are back where they began."),
  remixed: status(
    "Same places. A fresh impossibility.",
    "This shuffle has a route. Your nudge still works.",
  ),
  hintReady: status("Your journey is ready.", "Send the courier and watch the world connect."),
  hinted: status(
    "A little help from the map.",
    "One postcard moved toward an authored solution. You can undo it.",
  ),
  recalled: status("The courier is back at the desk.", "Your map is ready to rearrange."),
  sending: status("A little letter, on its way…", "Following the roads and listening for echoes."),
} satisfies Record<string, Status>;
