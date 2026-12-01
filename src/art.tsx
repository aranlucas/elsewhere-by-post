import type { ReactElement } from "react";
import type { ArtKey, Card } from "./types.ts";

type PalettePair = [string, string];

const palette: Record<ArtKey, PalettePair> = {
  home: ["#e6c9a5", "#a64f39"],
  lighthouse: ["#c1d9d0", "#bd6143"],
  windmill: ["#dccb9f", "#b96945"],
  observatory: ["#c7cddd", "#66577c"],
  garden: ["#ccd7b1", "#61815f"],
  orchard: ["#d8d2b4", "#818c58"],
  greenhouse: ["#c6d8c0", "#65876a"],
  teahouse: ["#c8d7d4", "#bc7957"],
  arch: ["#c8d8db", "#538692"],
  mail: ["#e3c3ac", "#a6503c"],
};

const cloud = (
  <g fill="#fff8e4" opacity=".6">
    <path d="M25 43c0-8 8-11 14-7 5-10 20-8 21 3 9-3 15 5 12 10H26z" />
    <path d="M139 151c0-6 6-9 11-5 5-8 16-5 17 3 7-2 11 5 8 9h-35z" />
  </g>
);

const trees = (
  <>
    <g fill="#557766">
      <path d="m31 112 10-25 10 25z" />
      <path d="m145 82 10-24 11 24z" />
    </g>
    <g stroke="#526556" strokeWidth="3">
      <path d="M41 109v10m115-39v11" />
    </g>
  </>
);

const arch = (door: string) => (
  <>
    <path fill="#859e9c" d="m53 139 47 20 48-20-48-20z" />
    <path
      fill="#f1e6c8"
      fillRule="evenodd"
      d="M67 134V80c0-43 66-43 66 0v54l-16 8V80c0-23-34-23-34 0v62z"
    />
    <path fill="#b3bcab" d="M100 48c20 0 33 12 33 32v54l-16 8V80c0-13-8-21-17-21z" />
    <path fill={door} d="M87 132V83c0-20 26-20 26 0v49l-13 7z" />
    <path fill="#e4dcb9" d="m61 133 22 10 6-5-22-10z" />
    <path fill="#e4dcb9" d="m112 141 24-11 6 4-24 12z" />
    <circle cx="105" cy="106" r="3" fill="#f3d277" />
  </>
);

// Every landmark is original vector art drawn for this project.
const landmarks: Record<ArtKey, ReactElement> = {
  home: (
    <>
      <path fill="#b49c70" d="m57 126 46 22 46-22-46-23z" />
      <path fill="#f8edca" d="M68 85h66v42l-33 16-33-16z" />
      <path fill="#d1b68a" d="m101 101 33-16v42l-33 16z" />
      <path fill="#a8583e" d="m59 89 41-42 43 40-42 21z" />
      <path fill="#d58b63" d="m100 47 43 40-42 21z" />
      <path fill="#658076" d="m81 112 12 6v20l-12-6z" />
      <path fill="#fff4d1" d="m112 104 12-6v11l-12 6z" />
      <path stroke="#704c3d" strokeWidth="4" d="M126 66V48" />
      <path fill="#e5c377" d="m126 48 15 4-15 7z" />
    </>
  ),
  lighthouse: (
    <>
      <g fill="#779e94">
        <path d="m36 138 34-6 31 14-20 9-35-6z" />
        <path d="m106 155 40-14 18 8-33 15z" />
      </g>
      <path fill="#9ca28c" d="m63 135 38 17 36-16-37-18z" />
      <path fill="#fff1c9" d="m88 67 26 0 14 69-28 13-26-13z" />
      <path fill="#c76849" d="m82 94 38 0 5 21-46 0z" />
      <path fill="#e9cf9a" d="m100 68 14-1 14 69-28 13z" />
      <path fill="#6d8780" d="M83 53h35v23l-18 8-17-8z" />
      <path fill="#f8df86" d="M90 59h20v13H90z" />
      <path fill="#b66447" d="m78 54 23-22 23 22z" />
      <path stroke="#687b73" strokeWidth="3" d="M80 79h40m-40-3v7m40-7v7" />
      <path fill="#a75942" d="m95 126 10 0v18l-10-5z" />
    </>
  ),
  windmill: (
    <>
      <path fill="#8b9568" d="m59 136 42 19 43-19-42-17z" />
      <path fill="#f3e4b7" d="m84 76 33 0 12 61-28 13-28-13z" />
      <path fill="#bf7750" d="m75 79 26-33 28 33z" />
      <path fill="#ddc594" d="m101 79 16-3 12 61-28 13z" />
      <g stroke="#6b7257" strokeWidth="5">
        <path d="M59 58 141 120M69 128 132 47" />
      </g>
      <g fill="#f7ebcf" stroke="#8a886b" strokeWidth="2">
        <path d="m58 48 28 20-10 13-28-20z" />
        <path d="m119 93 29 21-10 13-29-21z" />
        <path d="m55 119 22-28 13 10-22 29z" />
        <path d="m112 63 22-29 13 10-22 29z" />
      </g>
      <circle cx="101" cy="89" r="7" fill="#b36f4c" />
    </>
  ),
  observatory: (
    <>
      <g fill="#fff3c5">
        <circle cx="30" cy="53" r="2" />
        <circle cx="151" cy="46" r="3" />
        <path d="m153 115 3 6 6 3-6 3-3 6-3-6-6-3 6-3z" />
      </g>
      <path fill="#a39baf" d="m53 134 46 21 48-22-48-20z" />
      <path fill="#e8dbc4" d="M67 88h66v45l-33 16-33-16z" />
      <path fill="#b8a7b9" d="m100 103 33-15v45l-33 16z" />
      <path fill="#6c6388" d="M64 91c0-44 70-44 72 0l-36 17z" />
      <path fill="#9283a7" d="M101 58c20 0 35 14 35 33l-36 17z" />
      <path fill="#e4c794" d="m106 73 30-24 9 11-30 24z" />
      <path stroke="#695977" strokeWidth="4" d="m133 51 9 10" />
      <path fill="#775c75" d="m89 127 14-7v28l-14-7z" />
    </>
  ),
  garden: (
    <>
      {trees}
      <path fill="#90a379" d="m57 126 45 22 40-20-40-22z" />
      <path fill="#e4d8a6" d="m69 127 32 14 30-13-31-14z" />
      <path fill="none" stroke="#9aa982" strokeWidth="5" d="m80 126 21 9 17-8-17-8z" />
      <g fill="#ce8b6a">
        <circle cx="78" cy="116" r="5" />
        <circle cx="121" cy="115" r="5" />
      </g>
      <g fill="#e6c16e">
        <circle cx="92" cy="111" r="5" />
        <circle cx="108" cy="117" r="5" />
      </g>
    </>
  ),
  orchard: (
    <>
      <path fill="#9ea378" d="m55 129 46 24 44-22-45-22z" />
      <g stroke="#8a805e" strokeWidth="5">
        <path d="M81 83v49m42-58v65" />
      </g>
      <g fill="#b5c08d">
        <ellipse cx="78" cy="79" rx="24" ry="25" />
        <ellipse cx="123" cy="71" rx="25" ry="27" />
      </g>
      <g fill="#f7edd0">
        <path d="M60 75c0-9 12-12 17-6 7-11 25-7 24 6 12-3 17 10 9 14H61z" />
        <path d="M103 64c0-9 9-12 15-5 8-11 21-5 20 6 12-2 15 11 8 14h-41z" />
      </g>
      <g fill="#c47b54">
        <circle cx="67" cy="98" r="4" />
        <circle cx="89" cy="101" r="4" />
        <circle cx="119" cy="96" r="4" />
      </g>
    </>
  ),
  greenhouse: (
    <>
      {trees}
      <path fill="#8ea782" d="m54 132 47 21 47-22-47-21z" />
      <path fill="#e0e8c9" d="m63 85 36-22 39 23v45l-37 17-38-17z" />
      <path fill="#a1c1ad" d="m101 104 37-18v45l-37 17z" />
      <path fill="#bfd5bb" d="m63 85 36-22 39 23-37 18z" />
      <g fill="none" stroke="#638975" strokeWidth="3">
        <path d="m63 85 38 19 37-18M101 104v44M99 63v41M63 108l38 19 37-18M82 75v65M119 75v64" />
      </g>
      <g fill="#789a65">
        <path d="m78 121-6-16 13 6z" />
        <path d="m113 131-5-15 12-3z" />
      </g>
    </>
  ),
  teahouse: (
    <>
      <g fill="none" stroke="#8faba6" strokeWidth="3">
        <path d="m27 131 29 13m85-1 29-13m-45 29 21-6" />
      </g>
      <path fill="#ab9b7b" d="m54 125 47 22 47-22-47-20z" />
      <path fill="#f5e5bd" d="m72 88 30 13 30-13v41l-30 14-30-14z" />
      <path fill="#c5946b" d="m102 101 30-13v41l-30 14z" />
      <path fill="#a35f42" d="m58 88 43-24 45 24-44 23z" />
      <path fill="#cd9467" d="m58 88 10-14 33-25 34 25 11 14-45-22z" />
      <g stroke="#7c7357" strokeWidth="4">
        <path d="M77 112v25m48-26v26" />
      </g>
      <path fill="#628778" d="m86 112 11 5v18l-11-5z" />
    </>
  ),
  arch: arch("#568591"),
  mail: (
    <>
      <path fill="#af9b77" d="m58 134 42 19 41-20-42-18z" />
      <path fill="#f8e4b8" d="m70 89 31 14 30-14v43l-30 14-31-14z" />
      <path fill="#d2ac82" d="m101 103 30-14v43l-30 14z" />
      <path fill="#b65c41" d="m61 87 40-32 40 32-40 20z" />
      <path fill="#d8895d" d="m101 55 40 32-40 20z" />
      <rect x="83" y="115" width="12" height="5" rx="1" fill="#81654a" />
      <path fill="#d4ac6c" d="m147 85 2 4-1 46-4 2z" />
      <path fill="#b66147" d="m137 85 20-7 0 20-20 8z" />
      <path fill="#f5e7c7" d="m140 88 14-5v10l-14 5z" />
      <path fill="none" stroke="#b87d57" strokeWidth="1" d="m140 88 7 4 7-9" />
    </>
  ),
};

const edge = [
  [100, 0],
  [200, 100],
  [100, 200],
  [0, 100],
];

interface PostcardArtProps {
  card: Card;
  connectedPorts: number[];
  echoActive: boolean;
}

export function PostcardArt({ card, connectedPorts, echoActive }: PostcardArtProps) {
  const connectedDirections = new Set(connectedPorts);

  const [base, accent] = card.echo === "coral" ? ["#ddd0c1", "#a36b58"] : palette[card.art];

  const landmark =
    card.echo === "coral" && card.art === "arch" ? arch("#a87066") : landmarks[card.art];

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className="postcard-art"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="200" height="200" fill={base} />
      <path fill="#fff2cf" opacity=".16" d="M0 0h200L0 200z" />
      <circle cx="162" cy="34" r="17" fill="#f5da9a" opacity=".7" />
      {cloud}
      {card.ports.map((dir) => {
        const [x, y] = edge[dir];
        const connected = connectedDirections.has(dir);

        return (
          <g key={dir}>
            <path className="road road-paper" d={`M100 100L${x} ${y}`} />
            <path
              className={`road road-ink ${connected ? "joined" : ""}`}
              d={`M100 100L${x} ${y}`}
            />
            <circle
              cx={x}
              cy={y}
              r="7"
              fill={connected ? "#315f50" : "#bd7854"}
              stroke="#fcf0ce"
              strokeWidth="3"
            />
          </g>
        );
      })}
      <ellipse cx="100" cy="135" rx="50" ry="24" fill={accent} opacity=".12" />
      {landmark}
      {card.echo ? (
        <g className={`echo-mark ${echoActive ? "awake" : ""}`} transform="translate(100 165)">
          <circle
            r="18"
            fill={card.echo === "blue" ? "#376e83" : "#a65d50"}
            stroke="#fff1cb"
            strokeWidth="2"
          />
          <path
            d="M-6 8V-2a6 6 0 0112 0V8M0-12v7m-4-3 4-4 4 4"
            stroke="#fff1cb"
            strokeWidth="2"
            fill="none"
          />
          <circle
            r="23"
            fill="none"
            stroke={echoActive ? "#fff1cb" : "transparent"}
            strokeDasharray="2 4"
          />
        </g>
      ) : null}
      <g fill={accent} opacity=".4">
        <circle cx="21" cy="173" r="2" />
        <circle cx="30" cy="167" r="1" />
        <circle cx="179" cy="74" r="1.5" />
      </g>
    </svg>
  );
}
