import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GILROY, INTER } from "../../brands/my-video/components/fonts";
import { BUTTER, CHOC, FPS } from "./timeline";

export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const silk = Easing.bezier(0.2, 0.8, 0.2, 1);
// seconds (relative to the scene) → frames
export const fr = (s: number) => Math.round(s * FPS);
export const ease = (frame: number, a: number, len: number) => interpolate(frame, [a, a + len], [0, 1], { ...cl, easing: silk });

const outFade = (frame: number, out?: number) => (out === undefined ? 1 : interpolate(frame, [fr(out) - 6, fr(out)], [1, 0], cl));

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
  if (out !== undefined && frame >= fr(out)) return null;
  const sp = spring({ frame: frame - fr(at), fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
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
    <div style={{ position: "absolute", left: x, top: y, transform: `${t} rotate(${rot}deg)`, opacity: outFade(frame, out), ...style }}>
      {children}
    </div>
  );
};

// A cut-out sticker image (PNG with transparency) with a soft shadow.
export const Sticker: React.FC<{ src: string; w: number; shadow?: boolean; style?: React.CSSProperties }> = ({
  src,
  w,
  shadow = true,
  style,
}) => (
  <Img
    src={staticFile(`taxi/img/${src}`)}
    style={{ width: w, display: "block", filter: shadow ? "drop-shadow(0 14px 22px rgba(30,20,15,0.32))" : undefined, ...style }}
  />
);

// Marker stroke that draws itself (SVG path in a full-frame canvas).
export const Draw: React.FC<{
  d: string;
  at: number;
  dur?: number;
  color?: string;
  width?: number;
  out?: number;
  halo?: boolean;
}> = ({ d, at, dur = 0.45, color = CHOC, width = 9, out, halo = true }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(at), fr(at + dur)], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  if (p <= 0) return null;
  const common = { d, pathLength: 1, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: outFade(frame, out) }}>
      {halo ? <path {...common} stroke="#FFFFFF" strokeWidth={width + 8} /> : null}
      <path {...common} stroke={color} strokeWidth={width} />
    </svg>
  );
};

// Accent words (client's rule): brand font Inter ExtraBold, brand yellow with a thick brown outline — the same
// look as «так само». Revealed left→right; the reveal mask has generous margins and is removed once the word is
// complete, so no letter is ever cut. `size` is the old handwriting size — Inter is wider, so it is scaled down.
export const Hand: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  dur?: number;
  rot?: number;
  out?: number;
}> = ({ text, at, x, y, size = 72, dur, rot = 0, out }) => {
  const frame = useCurrentFrame();
  const d = dur ?? Math.min(0.7, 0.04 * text.length + 0.12);
  const p = interpolate(frame, [fr(at), fr(at + d)], [0, 1], cl);
  if (p <= 0) return null;
  const fs = Math.max(40, Math.round(size * 0.88));
  const sw = Math.max(6, Math.round(fs * 0.12));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: `${sw}px ${sw * 2}px`,
        margin: `-${sw}px -${sw * 2}px`,
        fontFamily: INTER,
        fontWeight: 800,
        fontSize: fs,
        lineHeight: 1.1,
        letterSpacing: "-0.03em",
        color: BUTTER,
        whiteSpace: "nowrap",
        transform: `rotate(${rot}deg)`,
        clipPath: p < 1 ? `inset(-40% ${(1 - p) * 100}% -40% -10%)` : undefined,
        opacity: outFade(frame, out),
        WebkitTextStroke: `${sw}px ${CHOC}`,
        paintOrder: "stroke fill",
      }}
    >
      {text}
    </div>
  );
};

// Big Inter word(s) rising out of a blur. accent = brand yellow with a chocolate outline.
export const Big: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  weight?: number;
  out?: number;
  accent?: boolean;
  shadow?: boolean;
}> = ({ text, at, x, y, size = 110, color = CHOC, weight = 800, out, accent, shadow }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, fr(at), 12);
  if (p <= 0) return null;
  if (out !== undefined && frame >= fr(out)) return null;
  const sw = Math.max(6, Math.round(size * 0.09));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: INTER,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.0,
        letterSpacing: "-0.035em",
        color: accent ? BUTTER : color,
        whiteSpace: "pre",
        opacity: p * outFade(frame, out),
        transform: `translateY(${(1 - p) * 30}px)`,
        filter: `blur(${(1 - p) * 10}px)`,
        WebkitTextStroke: accent ? `${sw}px ${CHOC}` : undefined,
        paintOrder: accent ? "stroke fill" : undefined,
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
export const Notice: React.FC<{ app: string; title: string; body: string; icon?: string; w?: number; compact?: boolean }> = ({
  app,
  title,
  body,
  icon = "✓",
  w = 720,
  compact,
}) => (
  <div
    style={{
      width: w,
      background: "rgba(255,255,255,0.95)",
      borderRadius: 30,
      padding: "18px 24px",
      display: "flex",
      gap: 20,
      alignItems: "center",
      boxShadow: "0 14px 34px rgba(40,25,15,0.22)",
      fontFamily: GILROY,
    }}
  >
    <div
      style={{
        width: 68,
        height: 68,
        borderRadius: 18,
        background: CHOC,
        color: BUTTER,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 36,
        fontWeight: 800,
        flex: "none",
      }}
    >
      {icon}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      {compact ? null : (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8A7B72", fontWeight: 500 }}>
          <span>{app}</span>
          <span>зараз</span>
        </div>
      )}
      <div style={{ fontSize: 34, fontWeight: 800, color: "#1E1512", marginTop: 2, letterSpacing: "-0.02em" }}>{title}</div>
      <div style={{ fontSize: 30, fontWeight: 500, color: "#3B2E28", marginTop: 0, letterSpacing: "-0.02em" }}>{body}</div>
    </div>
  </div>
);

// Photo with a white border and a soft shadow (polaroid-like sticker).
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
      boxSizing: "border-box",
    }}
  >
    <Img src={staticFile(src)} style={{ width: "100%", height: h, objectFit: fit, display: "block" }} />
  </div>
);
