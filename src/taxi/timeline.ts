// «Везіть мене туди, де будуть продажі» — all times in seconds on the cut timeline.
// public/taxi/main.mp4: pause-free edit of the Drive original (168.73 s of speech + 1.2 s frozen tail).
import type { SubPlace } from "../../brands/my-video/components/Subtitles";

export const FPS = 30;
export const DURATION_IN_FRAMES = 5098;
export const DURATION = DURATION_IN_FRAMES / FPS;

export const CHOC = "#462B21";
export const BEIGE = "#EADCC8";
export const BUTTER = "#F6E7A8";
export const PAPER = "#F7F1E8";

// Where the speaker video sits. rect = box on screen; win = window of the 1080×1920 source shown in it
// (x, y, width; height follows the box aspect). Scale = rect.w / win.w — never above 1 (no zoom on the face).
export type Box = { x: number; y: number; w: number; h: number; r: number };
export type Win = { x: number; y: number; w: number };
export type Layout = { rect: Box; win: Win; bg?: string };

export const L: Record<string, Layout> = {
  FULL: { rect: { x: 0, y: 0, w: 1080, h: 1920, r: 0 }, win: { x: 0, y: 0, w: 1080 } },
  SPLIT: { rect: { x: 0, y: 960, w: 1080, h: 960, r: 0 }, win: { x: 0, y: 380, w: 1080 }, bg: PAPER },
  CIRCLE: { rect: { x: 270, y: 1120, w: 540, h: 540, r: 270 }, win: { x: 160, y: 330, w: 760 }, bg: BEIGE },
  CIRCLE_S: { rect: { x: 330, y: 1200, w: 420, h: 420, r: 210 }, win: { x: 160, y: 330, w: 760 }, bg: BEIGE },
  PIP: { rect: { x: 640, y: 1250, w: 380, h: 380, r: 190 }, win: { x: 160, y: 330, w: 760 }, bg: "#120E1E" },
  // the live cell of the Instagram grid (screenshot scaled ×0.819, placed at y 300)
  CELL: { rect: { x: 360, y: 884, w: 359, h: 478, r: 0 }, win: { x: 160, y: 300, w: 760 }, bg: "#FFFFFF" },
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
  [63.55, "CIRCLE"], // wallet & card
  [68.25, "FULL"], // diamonds, chat
  [77.5, "PIP"], // «реклама не працює»
  [80.85, "FULL"], // value, −20 %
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

// Subtitle placement per layout: left, plain Gilroy; white on the video, chocolate on paper/beige.
export const subPlace = (t: number): SubPlace => {
  const l = layoutAt(t);
  if (l === "SPLIT") return { left: 64, top: 800, color: CHOC };
  if (l === "CIRCLE" || l === "CIRCLE_S") return { left: 64, top: 930, color: CHOC };
  if (l === "CELL") return { left: 64, top: 110, color: CHOC };
  return { left: 92, top: 1180, color: "#FFFFFF" };
};
