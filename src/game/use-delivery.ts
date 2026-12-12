import { useState } from "react";
import type { RefObject } from "react";
import { definition, traceJourney } from "../engine.ts";
import type { Board, Journey, Level } from "../types.ts";
import { NOTES, READY, deliveredStatus, deliveryNote, retryStatus } from "./messages.ts";
import type { Status } from "./messages.ts";
import { useCourier } from "./use-courier.ts";

export interface DeliverySetup {
  stageRef: RefObject<HTMLElement | null>;
  levelCount: number;
  markDelivered: (levelId: string) => string[];
  play: (frequency: number, duration?: number) => void;
}

export function useDelivery({ stageRef, levelCount, markDelivered, play }: DeliverySetup) {
  const { trip, ...courier } = useCourier(stageRef);
  const [status, setStatus] = useState(READY);
  const [delivery, setDelivery] = useState<string | null>(null);

  function respond(next: Status) {
    courier.stop();
    setDelivery(null);
    setStatus(next);
  }

  function arrive(level: Level, board: Board, journey: Journey, collected: string[]) {
    if (!journey.success) {
      setStatus(retryStatus(level, board, journey));

      return;
    }

    const delivered = markDelivered(level.id);

    setStatus(deliveredStatus(journey, collected.length));
    setDelivery(deliveryNote(level, delivered.length === levelCount));
    play(880, 0.3);
  }

  function send(level: Level, board: Board) {
    if (trip.busy) {
      respond(NOTES.recalled);

      return;
    }

    const journey = traceJourney(level, board);

    respond(NOTES.sending);
    courier.start({
      journey,
      cardAt: (at) => definition(level, board[at].id),
      onStamp: (count) => {
        play(520 + count * 65, 0.16);
      },
      onArrive: (collected) => {
        arrive(level, board, journey, collected);
      },
    });
  }

  return { trip, status, delivery, setStatus, respond, send };
}
