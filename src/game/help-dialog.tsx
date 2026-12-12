import type { RefObject } from "react";
import { ArrowIcon } from "../icons.tsx";

interface HelpDialogProps {
  ref: RefObject<HTMLDialogElement | null>;
}

export function HelpDialog({ ref }: HelpDialogProps) {
  const close = () => {
    ref.current?.close();
  };

  return (
    <dialog id="help" ref={ref} aria-labelledby="help-title" closedby="any">
      <button type="button" className="close-help" aria-label="Close instructions" onClick={close}>
        ×
      </button>
      <span className="eyebrow">WELCOME TO ELSEWHERE</span>
      <h2 id="help-title">The world is a postcard.</h2>
      <p>
        Make a route from the <b>departure house</b> to the <b>delivery house</b>. Collect every
        round postage stamp along the way.
      </p>
      <ol>
        <li>
          <b>Turn:</b> select a postcard, then press Turn card or <kbd>R</kbd>. The little ↻ button
          turns it too.
        </li>
        <li>
          <b>Swap:</b> tap two postcards, or drag one onto another. Cards marked ⌖ are pinned.
        </li>
        <li>
          <b>Send:</b> the courier follows connected roads. If you see a × where the courier stops,
          that road has no match. Try as often as you like.
        </li>
      </ol>
      <div className="echo-explainer">
        <span>↟</span>
        <p>
          <b>A small impossibility, from journey 04:</b> matching echo doors join distant postcards
          when both arrows point the same way. Each pair can be crossed once per journey.
        </p>
      </div>
      <details className="keyboard-guide">
        <summary>Keyboard shortcuts</summary>
        <dl>
          <dt>Move between cards</dt>
          <dd>Arrow keys</dd>
          <dt>Select a card</dt>
          <dd>Enter</dd>
          <dt>Turn clockwise</dt>
          <dd>R</dd>
          <dt>Turn back</dt>
          <dd>Shift + R</dd>
          <dt>Undo a move</dt>
          <dd>U</dd>
          <dt>Send the courier</dt>
          <dd>P</dd>
          <dt>Clear selection</dt>
          <dd>Escape</dd>
        </dl>
        <p>Tab to a card to begin. Every action also has a button.</p>
      </details>
      <button type="button" className="send close-help" onClick={close}>
        Let’s get pleasantly lost <ArrowIcon />
      </button>
    </dialog>
  );
}
