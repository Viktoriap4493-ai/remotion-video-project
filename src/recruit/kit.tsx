import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { CLAMP, COLORS, EASE_OUT } from "../loadcombos/anim";

export const NAVY = "#041B40";
export const GRADE = "contrast(1.12) saturate(1.12) brightness(0.96)";

// A footage shot between local frames [from, to) with a slow push.
export const Shot: React.FC<{
  src: string;
  from?: number;
  to?: number;
  trim?: number; // seconds into the source
  rate?: number;
  zoom?: [number, number];
  origin?: string;
  pan?: [number, number]; // horizontal px drift
  filter?: string;
}> = ({ src, from = 0, to, trim = 0, rate = 1, zoom = [1.04, 1.1], origin = "50% 50%", pan = [0, 0], filter }) => {
  const frame = useCurrentFrame();
  const end = to ?? from + 150;
  return (
    <Sequence from={from} durationInFrames={to === undefined ? undefined : to - from} layout="none">
      <AbsoluteFill
        style={{
          scale: String(interpolate(frame, [from, end], zoom, CLAMP)),
          translate: `${interpolate(frame, [from, end], pan, CLAMP)}px 0`,
          transformOrigin: origin,
          filter: filter ?? GRADE,
        }}
      >
        <Video
          src={staticFile(src)}
          muted
          trimBefore={Math.round(trim * 30)}
          playbackRate={rate}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

// Cinematic shading: top/bottom gradients plus a vignette.
export const Shade: React.FC<{ top?: number; bottom?: number; all?: number }> = ({ top = 0.75, bottom = 0.55, all = 0 }) => (
  <>
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(3,12,26,${top}) 0%, rgba(3,12,26,${top * 0.55}) 24%, rgba(3,12,26,0) 40%, rgba(3,12,26,0) 62%, rgba(3,12,26,${bottom}) 100%)`,
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    {all > 0 ? <AbsoluteFill style={{ background: `rgba(3,12,26,${all})` }} /> : null}
  </>
);

// Four thin HUD corner brackets around a box, drawn in over `d` frames.
export const HudBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; d?: number; color?: string; arm?: number }> = ({
  x, y, w, h, start, d = 8, color = "rgba(255,255,255,0.85)", arm = 46,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  if (p <= 0) return null;
  const a = arm * p;
  const s: React.CSSProperties = { position: "absolute", borderColor: color, borderStyle: "solid", width: a, height: a, opacity: p };
  const g = (1 - p) * 40;
  return (
    <>
      <div style={{ ...s, left: x - g, top: y - g, borderWidth: "4px 0 0 4px" }} />
      <div style={{ ...s, left: x + w - a + g, top: y - g, borderWidth: "4px 4px 0 0" }} />
      <div style={{ ...s, left: x - g, top: y + h - a + g, borderWidth: "0 0 4px 4px" }} />
      <div style={{ ...s, left: x + w - a + g, top: y + h - a + g, borderWidth: "0 4px 4px 0" }} />
    </>
  );
};

// A thin line that draws from left to right.
export const Rule: React.FC<{ x: number; y: number; w: number; start: number; d?: number; color?: string; h?: number; fromRight?: boolean }> = ({
  x, y, w, start, d = 10, color = COLORS.red, h = 6, fromRight,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return <div style={{ position: "absolute", left: fromRight ? x + w * (1 - p) : x, top: y, width: w * p, height: h, background: color }} />;
};

// Diagonal light streaks drifting across (speed accent).
export const Streaks: React.FC<{ start?: number; speed?: number; opacity?: number; color?: string }> = ({ start = 0, speed = 60, opacity = 0.5, color = "255,255,255" }) => {
  const frame = useCurrentFrame() - start;
  const lines = [
    { y: 340, w: 520, d: 0, h: 3 },
    { y: 760, w: 760, d: 9, h: 5 },
    { y: 1180, w: 420, d: 4, h: 2 },
    { y: 1520, w: 640, d: 14, h: 4 },
    { y: 980, w: 300, d: 20, h: 2 },
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {lines.map((l, i) => {
        const x = ((frame + l.d * 7) * speed) % 2600 - 900;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: l.y,
              width: l.w,
              height: l.h,
              opacity,
              background: `linear-gradient(90deg, rgba(${color},0), rgba(${color},0.9), rgba(${color},0))`,
              transform: "rotate(-8deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Subtle moving technical grid.
export const Grid: React.FC<{ opacity?: number; drift?: number }> = ({ opacity = 0.06, drift = 0.8 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,${opacity}) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,${opacity}) 2px, transparent 2px)`,
        backgroundSize: "90px 90px",
        backgroundPosition: `${frame * drift * 0.4}px ${frame * drift}px`,
      }}
    />
  );
};

// Small uppercase label with a red tick, used as a kicker over headlines.
export const Kicker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Gilroy", fontWeight: 800, fontSize: 34, letterSpacing: "0.28em", color: COLORS.white, ...style }}>
    <div style={{ width: 34, height: 6, background: COLORS.red }} />
    {children}
  </div>
);

export const ease = (frame: number, start: number, d = 8) => interpolate(frame, [start, start + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
