import type { loader } from "./loader.ts";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { browserStorage } from "../browser.ts";
import {
  authoredLevel,
  exampleMap,
  publishMap,
  validateMap,
  MAP_COLUMNS,
  MAP_CARD_COUNT,
} from "../custom-map.ts";
import type { PostcardMap } from "../custom-map.ts";
import { YOUR_MAP_PATH } from "../game/journey-url.ts";
import { useGridArrows } from "../hooks.ts";
import "../maker.css";
import { CardSettings } from "./card-settings.tsx";
import { CommitInput } from "./commit-input.tsx";
import { MakerBoard } from "./maker-board.tsx";
import { MakerIntro } from "./maker-intro.tsx";
import { downloadMap, readMapFile } from "./map-file.ts";
import { PublishPanel } from "./publish-panel.tsx";
import { RouteColumn } from "./route-column.tsx";
import { useMapDraft } from "./use-map-draft.ts";

/** A shuffle seed. Read only from event handlers, never while rendering. */
const shuffleSeed = () => Date.now() >>> 0;

interface DraftFooterProps {
  saved: boolean;
}

function DraftFooter({ saved }: DraftFooterProps) {
  return (
    <footer>
      <span id="draft-status">
        {saved
          ? "Your draft is saved on this device."
          : "Saving is unavailable. You can still export a valid map."}
      </span>
      <span className="footer-motto">The world fits on your desk.</span>
    </footer>
  );
}

function useMapImport(map: PostcardMap, setNotice: (message: string) => void) {
  const [pending, setPending] = useState<PostcardMap | null>(null);
  const importVersion = useRef(0);

  // An import may finish only while its original draft is still current.
  useEffect(
    () => () => {
      importVersion.current += 1;
    },
    [map],
  );

  async function importMap(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    input.value = "";
    const version = ++importVersion.current;

    try {
      const imported = await readMapFile(file);

      if (version === importVersion.current) {
        setPending(imported);
      }
    } catch (error) {
      if (version === importVersion.current) {
        setNotice(
          `Import kept your current map. ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  return { pending, setPending, importMap };
}

interface ImportPreviewProps {
  pending: PostcardMap;
  onClose: (accepted: boolean) => void;
}

function ImportPreview({ pending, onClose }: ImportPreviewProps) {
  return (
    <dialog
      aria-labelledby="import-title"
      ref={(dialog) => dialog?.showModal()}
      onClose={(event) => onClose(event.currentTarget.returnValue === "replace")}
    >
      <p className="eyebrow">Import preview</p>
      <h2 id="import-title">{pending.title}</h2>
      <MakerBoard level={authoredLevel(pending)} />
      <p>Collect every stamp and cross each echo pair once before delivery.</p>
      <p>{validateMap(pending).message}</p>
      <p>
        This replaces your draft. Your playable map and progress stay unchanged until you shuffle
        and play.
      </p>
      <form method="dialog" className="map-tools">
        <button className="tool" type="submit" value="cancel">
          Cancel
        </button>
        <button className="send" type="submit" value="replace">
          Replace draft
        </button>
      </form>
    </dialog>
  );
}

export function Maker() {
  const { initialMap, initiallySaved } = useLoaderData<typeof loader>();
  const storage = browserStorage();
  const navigate = useNavigate();
  const draft = useMapDraft(storage, initialMap, initiallySaved);
  const [selected, setSelected] = useState(1);
  const boardRef = useRef<HTMLFieldSetElement>(null);
  const { map, setNotice } = draft;
  const validation = validateMap(map);
  const { pending, setPending, importMap } = useMapImport(map, setNotice);

  function checkRoute() {
    draft.setPreview(validation.journey);
    setNotice(
      validation.valid
        ? "The highlighted postcards belong to one legal journey."
        : "Keep shaping the world. Export and play unlock when a route is valid.",
    );
  }

  function play() {
    try {
      publishMap(storage, map, shuffleSeed());
      void navigate(YOUR_MAP_PATH);
    } catch {
      setNotice("This browser could not save the playable map. You can export it instead.");
    }
  }

  function exportMap() {
    if (!validation.valid || !validation.map) {
      setNotice(validation.message);

      return;
    }

    downloadMap(validation.map);
    setNotice(
      "A little world, packed as JSON. It contains your map design, not your game progress.",
    );
  }

  useGridArrows(boardRef, MAP_COLUMNS, MAP_CARD_COUNT);

  return (
    <>
      <a className="skip-link" href="#maker-board">
        Skip to your map
      </a>
      <main className="desk maker">
        <title>The Mapmaker’s Desk — Elsewhere, by Post</title>
        <MakerIntro />
        <CommitInput
          labelClassName="map-title-label"
          label="Your map’s title"
          id="map-title"
          maxLength={60}
          value={map.title}
          onCommit={(title) => {
            draft.edit((candidate) => {
              candidate.title = title;
            });
          }}
        />
        <section className="maker-layout" aria-label="Map authoring desk">
          <RouteColumn
            level={authoredLevel(map)}
            validation={validation}
            selected={selected}
            preview={draft.preview}
            canUndo={draft.canUndo}
            boardRef={boardRef}
            onSelect={setSelected}
            onUndo={draft.undo}
            onReset={() => {
              draft.replace(exampleMap(), "A fresh blue echo. Undo brings your previous map back.");
            }}
            onCheck={checkRoute}
          />
          <aside className="maker-controls" aria-label="Selected postcard settings">
            <CardSettings
              index={selected}
              card={map.cards[selected]}
              onEdit={(change) => {
                draft.editCard(selected, change);
              }}
            />
            <PublishPanel
              valid={validation.valid}
              notice={draft.notice}
              onPlay={play}
              onExport={exportMap}
              onImport={(event) => {
                void importMap(event);
              }}
            />
          </aside>
        </section>
        {pending && (
          <ImportPreview
            pending={pending}
            onClose={(accepted) => {
              if (accepted) {
                draft.replace(pending, "Map imported. Undo edit brings your previous map back.");
              }

              setPending(null);
            }}
          />
        )}
        <DraftFooter saved={draft.saved} />
      </main>
    </>
  );
}
