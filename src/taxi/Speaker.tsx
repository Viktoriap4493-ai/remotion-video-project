import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { type Box, faceAt, FPS, L, type Layout, SHOTS, type Win } from "./timeline";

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

// Window of the source shown in a layout at a frame. Face-tracked layouts centre on the face and never
// enlarge the picture (window ≥ box, i.e. scale ≤ 1).
export const windowFor = (l: Layout, frame: number): Win => {
  if (!l.faceK) return l.win as Win;
  const f = faceAt(frame);
  const aspect = l.rect.h / l.rect.w;
  const w = Math.min(1080, Math.max(l.rect.w, f.w * l.faceK));
  const h = w * aspect;
  const cx = f.cx;
  const cy = f.cy + (l.faceDy ?? 0) * f.w;
  return { x: Math.min(Math.max(cx - w / 2, 0), 1080 - w), y: Math.min(Math.max(cy - h / 2, 0), 1920 - h), w };
};

const shotIndex = (frame: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (frame >= Math.round(SHOTS[k][0] * FPS)) i = k;
  return i;
};

export const Speaker: React.FC = () => {
  const frame = useCurrentFrame();
  const i = shotIndex(frame);
  const cur: Layout = L[SHOTS[i][1]];
  const prev: Layout = i > 0 ? L[SHOTS[i - 1][1]] : cur;
  const start = Math.round(SHOTS[i][0] * FPS);
  const p = interpolate(frame, [start, start + MORPH], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const rect = mixBox(prev.rect, cur.rect, p);
  const win = mixWin(windowFor(prev, frame), windowFor(cur, frame), p);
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
          boxShadow: round ? "0 18px 50px rgba(30,20,15,0.35), 0 0 0 7px #FFFFFF" : undefined,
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

// Background of the current layout: a texture image or a flat colour (cross-fades during the morph).
export const LayoutBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const i = shotIndex(frame);
  const bg = L[SHOTS[i][1]].bg;
  if (!bg) return null;
  const start = Math.round(SHOTS[i][0] * FPS);
  const o = interpolate(frame, [start, start + MORPH], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return bg.startsWith("#") ? (
    <AbsoluteFill style={{ background: bg, opacity: o }} />
  ) : (
    <AbsoluteFill style={{ opacity: o }}>
      <Img src={staticFile(`taxi/${bg}`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
