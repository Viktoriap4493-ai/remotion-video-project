import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, EASE_OUT } from "../loadcombos/anim";

// A painted brush-stroke band that wipes on from the left.
export const Brush: React.FC<{ start: number; d?: number; color: string; width: number; height: number; style?: React.CSSProperties }> = ({ start, d = 9, color, width, height, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  // Rough top/bottom edges and frayed ends.
  const top = [0, 6, 2, 8, 1, 5, 0, 7, 3, 6, 1];
  const bot = [3, 0, 6, 1, 7, 2, 5, 0, 6, 2, 4];
  const n = top.length - 1;
  const pts = [
    ...top.map((o, i) => `${4 + (i / n) * 92}% ${o}%`),
    "100% 30%", "97% 50%", "100% 72%",
    ...bot.map((o, i) => `${96 - (i / n) * 92}% ${100 - o}%`),
    "0% 76%", "3% 50%", "0% 22%",
  ];
  return (
    <div style={{ width, height, background: color, clipPath: `polygon(${pts.join(",")})`, transform: `skewX(-8deg)`, WebkitMaskImage: `linear-gradient(90deg, #000 ${p * 106 - 6}%, transparent ${p * 106}%)`, opacity: p > 0 ? 1 : 0, ...style }} />
  );
};
