import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CAVEAT, GILROY, INTER } from "../../brands/my-video/components/fonts";
import { BUTTER, CHOC, FPS } from "./timeline";

export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const silk = Easing.bezier(0.2, 0.8, 0.2, 1);
// seconds (relative to the scene) → frames
export const fr = (s: number) => Math.round(s * FPS);
export const ease = (frame: number, a: number, len: number) => interpolate(frame, [a, a + len], [0, 1], { ...cl, easing: silk });

// Spring pop-in (slight overshoot), optional exit; `at`/`out` in scene seconds.
export const Pop: React.FC<{
  at: number;
  out?: number;
  x: number;
  y: number;
  rot?: number;
  from?: "scale" | "left" | "right" | "top" | "bottom";
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, out, x, y, rot = 0, from = "scale", children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < fr(at)) return null;
  const sp = spring({ frame: frame - fr(at), fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
  const o = out === undefined ? 1 : interpolate(frame, [fr(out) - 6, fr(out)], [1, 0], cl);
  if (out !== undefined && frame >= fr(out)) return null;
  const off = (1 - sp) * 700;
  const t =
    from === "scale"
      ? `scale(${sp})`
      : from === "left"
        ? `translateX(${-off}px)`
        : from === "right"
          ? `translateX(${off}px)`
          : from === "top"
            ? `translateY(${-off}px)`
            : `translateY(${off}px)`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `${t} rotate(${rot}deg)`, opacity: o, ...style }}>
      {children}
    </div>
  );
};

// Marker stroke that draws itself (SVG path in a full-frame canvas).
export const Draw: React.FC<{
  d: string;
  at: number;
  dur?: number;
  color?: string;
  width?: number;
  out?: number;
}> = ({ d, at, dur = 0.45, color = CHOC, width = 9, out }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(at), fr(at + dur)], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  if (p <= 0) return null;
  const o = out === undefined ? 1 : interpolate(frame, [fr(out) - 6, fr(out)], [1, 0], cl);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o }}>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

// Handwritten text revealed left→right like a marker.
export const Hand: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  dur?: number;
  rot?: number;
  out?: number;
  stroke?: string;
}> = ({ text, at, x, y, size = 72, color = CHOC, dur, rot = 0, out, stroke }) => {
  const frame = useCurrentFrame();
  const d = dur ?? Math.min(0.9, 0.06 * text.length + 0.15);
  const p = interpolate(frame, [fr(at), fr(at + d)], [0, 1], cl);
  if (p <= 0) return null;
  const o = out === undefined ? 1 : interpolate(frame, [fr(out) - 6, fr(out)], [1, 0], cl);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: CAVEAT,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color,
        whiteSpace: "nowrap",
        transform: `rotate(${rot}deg)`,
        clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`,
        opacity: o,
        WebkitTextStroke: stroke ? `8px ${stroke}` : undefined,
        paintOrder: stroke ? "stroke fill" : undefined,
      }}
    >
      {text}
    </div>
  );
};

// Big Inter word(s) rising out of a blur.
export const Big: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  weight?: number;
  out?: number;
  shadow?: boolean;
}> = ({ text, at, x, y, size = 120, color = CHOC, weight = 800, out, shadow }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, fr(at), 12);
  if (p <= 0) return null;
  const o = out === undefined ? 1 : interpolate(frame, [fr(out) - 6, fr(out)], [1, 0], cl);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: INTER,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: "-0.035em",
        color,
        whiteSpace: "pre",
        opacity: p * o,
        transform: `translateY(${(1 - p) * 30}px)`,
        filter: `blur(${(1 - p) * 10}px)`,
        textShadow: shadow ? "0 2px 18px rgba(0,0,0,0.35)" : undefined,
      }}
    >
      {text}
    </div>
  );
};

// Butter tag with a hairline chocolate contour (design system).
export const Tag: React.FC<{ text: string; size?: number; bg?: string; color?: string }> = ({
  text,
  size = 44,
  bg = BUTTER,
  color = CHOC,
}) => (
  <div
    style={{
      background: bg,
      color,
      border: `1.5px solid ${CHOC}`,
      fontFamily: INTER,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1,
      padding: "0.22em 0.42em 0.26em",
      whiteSpace: "nowrap",
      letterSpacing: "-0.02em",
    }}
  >
    {text}
  </div>
);

// Typewriter text.
export const Type: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  cps?: number;
  weight?: number;
  font?: string;
  out?: number;
}> = ({ text, at, x, y, size = 64, color = CHOC, cps = 22, weight = 800, font = INTER, out }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(Math.max(0, frame - fr(at)) * (cps / FPS));
  if (frame < fr(at)) return null;
  if (out !== undefined && frame >= fr(out)) return null;
  const caret = Math.floor(frame / 8) % 2 === 0 && n < text.length;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: "-0.03em",
        color,
        whiteSpace: "pre",
      }}
    >
      {text.slice(0, n)}
      <span style={{ opacity: caret ? 1 : 0 }}>|</span>
    </div>
  );
};

// iOS-like notification card.
export const Notice: React.FC<{ app: string; title: string; body: string; icon?: string; w?: number }> = ({
  app,
  title,
  body,
  icon = "✓",
  w = 760,
}) => (
  <div
    style={{
      width: w,
      background: "rgba(255,255,255,0.94)",
      borderRadius: 34,
      padding: "24px 28px",
      display: "flex",
      gap: 22,
      alignItems: "center",
      boxShadow: "0 16px 40px rgba(40,25,15,0.22)",
      fontFamily: GILROY,
    }}
  >
    <div
      style={{
        width: 78,
        height: 78,
        borderRadius: 20,
        background: CHOC,
        color: BUTTER,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 40,
        fontWeight: 800,
        flex: "none",
      }}
    >
      {icon}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#8A7B72", fontWeight: 500 }}>
        <span>{app}</span>
        <span>зараз</span>
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, color: "#1E1512", marginTop: 4, letterSpacing: "-0.02em" }}>{title}</div>
      <div style={{ fontSize: 32, fontWeight: 500, color: "#3B2E28", marginTop: 2, letterSpacing: "-0.02em" }}>{body}</div>
    </div>
  </div>
);

// Photo "sticker" with a white border and a soft shadow.
export const Photo: React.FC<{ src: string; w: number; h?: number; border?: number; fit?: "cover" | "contain" }> = ({
  src,
  w,
  h,
  border = 12,
  fit = "cover",
}) => (
  <div
    style={{
      background: "#FFFFFF",
      padding: border,
      paddingBottom: border * 1.2,
      boxShadow: "0 18px 44px rgba(30,20,15,0.3)",
      width: w,
    }}
  >
    <Img src={staticFile(src)} style={{ width: "100%", height: h, objectFit: fit, display: "block" }} />
  </div>
);
