import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_IN, EASE_OUT } from "../loadcombos/anim";
import { GILROY } from "../loadcombos/fonts";
import { SCENES, at } from "./timeline";

// «AMERICAN AND VETERAN OWNED» + flag: enters once, right after the hook rig
// lands, and stays pinned at the top until the branded end card.
export const BADGE_IN = SCENES.hook.from + 88; // just after touchdown (frame 82)
export const BADGE_OUT = SCENES.cta.from + at("cta", 27.0) - 6; // end card fades in

const STRIPE = 36 / 13;

export const UsFlag: React.FC<{ w?: number }> = ({ w = 54 }) => (
  <svg width={w} height={(w * 36) / 57} viewBox="0 0 57 36" style={{ display: "block", borderRadius: 3, boxShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>
    {Array.from({ length: 13 }).map((_, i) => (
      <rect key={i} x={0} y={i * STRIPE} width={57} height={STRIPE + 0.05} fill={i % 2 ? "#FFFFFF" : "#B22234"} />
    ))}
    <rect x={0} y={0} width={24} height={STRIPE * 7} fill="#3C3B6E" />
    {Array.from({ length: 9 }).flatMap((_, r) =>
      Array.from({ length: r % 2 ? 5 : 6 }).map((__, c) => (
        <circle key={`${r}-${c}`} cx={2 + (r % 2 ? 2 : 0) + c * 4} cy={1.6 + r * 1.95} r={0.62} fill="#FFFFFF" />
      )),
    )}
  </svg>
);

export const AmericanBadge: React.FC<{ from?: number; to?: number }> = ({ from = BADGE_IN, to = BADGE_OUT }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to + 8) return null;
  const p = interpolate(frame, [from, from + 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const text = interpolate(frame, [from + 4, from + 16], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const out = interpolate(frame, [to, to + 8], [0, 1], { ...CLAMP, easing: EASE_IN });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 66, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p * (1 - out), translate: `0 ${(1 - p) * -40 - out * 20}px` }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "13px 28px 13px 20px",
            background: "rgba(4,27,64,0.7)",
            border: "1.5px solid rgba(255,255,255,0.22)",
            borderLeft: `6px solid ${COLORS.red}`,
            borderRadius: 6,
            boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
          }}
        >
          <UsFlag w={60} />
          <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 32, lineHeight: 1, letterSpacing: "0.16em", color: COLORS.white, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - text) * 100}% -20% 0)`, paddingTop: 2 }}>
            AMERICAN AND VETERAN OWNED
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
