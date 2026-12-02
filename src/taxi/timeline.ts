// «Везіть мене туди, де будуть продажі» — all times in seconds on the cut timeline.
// public/taxi/main.mp4: pause-free edit of the Drive original (168.73 s of speech + 1.2 s frozen tail).
import type { SubPlace } from "../../brands/my-video/components/Subtitles";
import { FACE } from "./faces";

export const FPS = 30;
export const DURATION_IN_FRAMES = 5098;
export const DURATION = DURATION_IN_FRAMES / FPS;

export const CHOC = "#462B21";
export const BEIGE = "#EADCC8";
export const BUTTER = "#F6E7A8";
export const PAPER = "#F7F1E8";

// Instagram Reels blind zones (1080×1920): keep everything important inside.
export const SAFE_TOP = 265;
export const SAFE_BOTTOM = 1470;
export const SAFE_RIGHT = 900; // for y between ~950 and 1700

// Face box (centre x, centre y, width) in source pixels at a frame.
export const faceAt = (frame: number) => {
  const i = Math.max(0, Math.min(DURATION_IN_FRAMES - 1, frame)) * 3;
  return { cx: FACE[i], cy: FACE[i + 1], w: FACE[i + 2] };
};

// Where the speaker video sits. rect = box on screen; win = window of the source shown in it
// (x, y, width; height follows the box aspect). For face-tracked layouts the window follows the face.
export type Box = { x: number; y: number; w: number; h: number; r: number };
export type Win = { x: number; y: number; w: number };
export type Layout = { rect: Box; win?: Win; faceK?: number; faceDy?: number; bg?: string };

export const L: Record<string, Layout> = {
  FULL: { rect: { x: 0, y: 0, w: 1080, h: 1920, r: 0 }, win: { x: 0, y: 0, w: 1080 } },
  SPLIT: { rect: { x: 0, y: 960, w: 1080, h: 960, r: 0 }, win: { x: 0, y: 380, w: 1080 }, bg: "bg/beige-paper.jpg" },
  // circles: face nearly fills the circle, little background (faceK × face width = shown width)
  CIRCLE: { rect: { x: 200, y: 790, w: 680, h: 680, r: 340 }, faceK: 1.55, faceDy: 0.1, bg: "bg/beige-paper.jpg" },
  CIRCLE_S: { rect: { x: 240, y: 870, w: 600, h: 600, r: 300 }, faceK: 1.55, faceDy: 0.1, bg: "bg/cream-hand-grid.jpg" },
  PIP: { rect: { x: 280, y: 940, w: 520, h: 520, r: 260 }, faceK: 1.55, faceDy: 0.1 },
  // the live cell of the Instagram grid (screenshot scaled ×0.819, placed at y 420)
  CELL: { rect: { x: 360, y: 1004, w: 359, h: 478, r: 0 }, faceK: 2.1, faceDy: 0.35, bg: "#FFFFFF" },
};

// Layout changes (a 9-frame morph happens at each switch).
export const SHOTS: [number, keyof typeof L][] = [
  [0, "FULL"],
  [1.75, "SPLIT"], // taxi → navigator
  [6.25, "FULL"],
  [9.0, "CIRCLE"], // clients, money button
  [14.9, "FULL"], // top / cosmos / chic, «та всім»
  [26.5, "PIP"], // fortune teller, tarot
  [31.2, "FULL"],
  [34.3, "SPLIT"], // first date
  [42.6, "FULL"],
  [46.7, "CIRCLE"], // targetologist & sales chart
  [53.25, "SPLIT"], // you vs competitors
  [59.55, "FULL"], // «індивідуальний підхід» banners
  [63.55, "CIRCLE"], // wallet, card, terminal
  [68.25, "FULL"], // diamonds, chat
  [77.5, "PIP"], // «реклама не працює»
  [80.85, "FULL"], // value, 20 %
  [88.95, "CELL"], // Instagram profile
  [92.85, "CIRCLE_S"], // Petya & Kolya
  [110.35, "FULL"],
  [116.85, "SPLIT"], // seeks → irritates → stops → chooses you
  [123.75, "CIRCLE"], // like → buy
  [127.75, "FULL"], // specialists, budget, wizard, crown
  [150.65, "SPLIT"], // mentoring scheme, route
  [164.05, "FULL"], // CTA
];

export const layoutAt = (t: number) => {
  let cur = SHOTS[0];
  for (const s of SHOTS) if (t >= s[0]) cur = s;
  return cur[1];
};

// Subtitle placement per layout: left, plain Gilroy; white on the video, chocolate on paper.
export const subPlace = (t: number): SubPlace => {
  const l = layoutAt(t);
  if (l === "SPLIT") return { left: 64, top: 790, color: CHOC };
  if (l === "CIRCLE") return { left: 64, top: 640, color: CHOC };
  if (l === "CIRCLE_S") return { left: 64, top: 730, color: CHOC };
  if (l === "PIP") return { left: 64, top: 770, color: t >= 77.5 ? CHOC : "#FFFFFF" };
  if (l === "CELL") return { left: 64, top: 272, color: CHOC };
  return { left: 92, top: 1180, color: "#FFFFFF" };
};
