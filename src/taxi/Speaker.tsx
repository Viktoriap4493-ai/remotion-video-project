import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { type Box, FPS, L, type Layout, SHOTS, type Win } from "./timeline";

const MORPH = 9;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mixBox = (a: Box, b: Box, p: number): Box => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
  w: mix(a.w, b.w, p),
  h: mix(a.h, b.h, p),
  r: mix(a.r, b.r, p),
});
const mixWin = (a: Win, b: Win, p: number): Win => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p) });

// The speaker never gets enlarged: only moved, shrunk, masked into a circle or a split zone.
export const Speaker: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (frame >= Math.round(SHOTS[k][0] * FPS)) i = k;
  const cur: Layout = L[SHOTS[i][1]];
  const prev: Layout = i > 0 ? L[SHOTS[i - 1][1]] : cur;
  const start = Math.round(SHOTS[i][0] * FPS);
  const p = interpolate(frame, [start, start + MORPH], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const rect = mixBox(prev.rect, cur.rect, p);
  const win = mixWin(prev.win, cur.win, p);
  const s = rect.w / win.w;
  const round = rect.r > 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          borderRadius: rect.r,
          overflow: "hidden",
          boxShadow: round ? "0 18px 50px rgba(30,20,15,0.35), 0 0 0 6px #FFFFFF" : undefined,
          background: "#000",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 1080,
            height: 1920,
            transformOrigin: "0 0",
            transform: `scale(${s}) translate(${-win.x}px, ${-win.y}px)`,
          }}
        >
          <Video src={staticFile("taxi/main.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Flat background colour of the current layout (cross-fades during the morph).
export const LayoutBackground: React.FC = () => {
  const frame = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (frame >= Math.round(SHOTS[k][0] * FPS)) i = k;
  const bg = L[SHOTS[i][1]].bg;
  if (!bg) return null;
  const start = Math.round(SHOTS[i][0] * FPS);
  const o = interpolate(frame, [start, start + MORPH], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: bg, opacity: o }} />;
};
