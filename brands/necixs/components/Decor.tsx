import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./tokens";

// Six-armed snowflake.
export const Snowflake: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({
  size,
  color = "#fff",
  style,
}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={style}>
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={0} y1={-44} x2={0} y2={44} />
          <polyline points="-13,-33 0,-22 13,-33" />
          <polyline points="-13,33 0,22 13,33" />
        </g>
      ))}
    </g>
  </svg>
);

// A fir sprig: a main twig with two side twigs, dense needles on both sides, red berries.
type Twig = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; n: number; len: number };
const TWIGS: Twig[] = [
  { x0: 0, y0: 80, cx: 160, cy: 40, x1: 320, y1: 62, n: 44, len: 50 },
  { x0: 110, y0: 64, cx: 160, cy: 10, x1: 215, y1: 0, n: 18, len: 36 },
  { x0: 190, y0: 60, cx: 235, cy: 100, x1: 280, y1: 118, n: 16, len: 34 },
];
const NEEDLE_COLORS = [C.pineLight, C.pine, C.pineDark];

export const FirBranch: React.FC<{
  width: number;
  flip?: boolean;
  rotate?: number;
  style?: React.CSSProperties;
  berries?: boolean;
}> = ({ width, flip, rotate = 0, style, berries = true }) => {
  const needles: React.ReactNode[] = [];
  TWIGS.forEach((tw, ti) => {
    const pt = (t: number) => ({
      x: (1 - t) * (1 - t) * tw.x0 + 2 * (1 - t) * t * tw.cx + t * t * tw.x1,
      y: (1 - t) * (1 - t) * tw.y0 + 2 * (1 - t) * t * tw.cy + t * t * tw.y1,
    });
    for (let i = 0; i < tw.n; i++) {
      const t = 0.04 + (i / tw.n) * 0.96;
      const p = pt(t);
      const q = pt(Math.min(1, t + 0.02));
      const dir = Math.atan2(q.y - p.y, q.x - p.x);
      const len = tw.len * (1 - t * 0.5) * (0.85 + random(`l${ti}${i}`) * 0.3);
      for (const side of [-1, 1]) {
        const ang = dir + side * ((48 + random(`a${ti}${i}${side}`) * 16) * Math.PI) / 180;
        needles.push(
          <line
            key={`${ti}-${i}-${side}`}
            x1={p.x}
            y1={p.y}
            x2={p.x + Math.cos(ang) * len}
            y2={p.y + Math.sin(ang) * len}
            stroke={NEEDLE_COLORS[Math.floor(random(`c${ti}${i}${side}`) * 3)]}
            strokeWidth={5.5}
            strokeLinecap="round"
          />,
        );
      }
    }
  });
  return (
    <svg
      width={width}
      height={(width * 190) / 360}
      viewBox="-20 -40 360 190"
      style={{ transform: `scaleX(${flip ? -1 : 1}) rotate(${rotate}deg)`, overflow: "visible", ...style }}
    >
      {TWIGS.map((tw, i) => (
        <path
          key={i}
          d={`M${tw.x0} ${tw.y0} Q${tw.cx} ${tw.cy} ${tw.x1} ${tw.y1}`}
          stroke={C.twig}
          strokeWidth={i === 0 ? 6 : 4}
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {needles}
      {berries && (
        <g>
          <circle cx={150} cy={66} r={13} fill={C.red} />
          <circle cx={170} cy={76} r={12} fill={C.redDark} />
          <circle cx={156} cy={86} r={11} fill={C.red} />
          <circle cx={146} cy={61} r={4} fill="#fff" opacity={0.7} />
          <circle cx={166} cy={71} r={3.5} fill="#fff" opacity={0.6} />
        </g>
      )}
    </svg>
  );
};

// Bauble on a thread.
export const Bauble: React.FC<{ size: number; color: string; thread: number }> = ({ size, color, thread }) => (
  <svg width={size} height={size + thread} viewBox={`-50 ${-thread - 60} 100 ${size + thread}`} style={{ overflow: "visible" }}>
    <line x1={0} y1={-thread - 60} x2={0} y2={-50} stroke={C.gold} strokeWidth={3} />
    <rect x={-12} y={-58} width={24} height={14} rx={3} fill={C.gold} />
    <circle cx={0} cy={0} r={46} fill={color} />
    <ellipse cx={-16} cy={-18} rx={12} ry={18} fill="#fff" opacity={0.35} transform="rotate(30 -16 -18)" />
  </svg>
);

// Tiny Christmas tree.
export const Tree: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <polygon points="50,8 78,48 22,48" fill={C.pine} />
    <polygon points="50,28 86,78 14,78" fill={C.pineDark} />
    <polygon points="50,52 94,106 6,106" fill={C.pine} />
    <rect x={43} y={104} width={14} height={14} rx={2} fill={C.twig} />
    <polygon points="50,0 54,9 63,9 56,15 59,24 50,18 41,24 44,15 37,9 46,9" fill={C.gold} />
    <circle cx={40} cy={66} r={4} fill={C.red} />
    <circle cx={62} cy={90} r={4} fill={C.red} />
    <circle cx={58} cy={42} r={3.5} fill="#fff" />
  </svg>
);

// Gentle snowfall across the whole frame.
export const Snowfall: React.FC<{ count?: number }> = ({ count = 26 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const size = 12 + random(`s${i}`) * 18;
        const speed = 55 + random(`v${i}`) * 60; // px per second
        const x0 = random(`x${i}`) * width;
        const y = ((random(`y${i}`) * (height + 200) + (frame / fps) * speed) % (height + 200)) - 100;
        const x = x0 + Math.sin(frame / fps * (0.8 + random(`w${i}`)) + i) * 24;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              opacity: 0.55 + random(`o${i}`) * 0.35,
              transform: `rotate(${frame * (random(`r${i}`) - 0.5) * 3}deg)`,
              filter: "drop-shadow(0 1px 3px rgba(60,40,30,0.28))",
            }}
          >
            <Snowflake size={size} />
          </div>
        );
      })}
    </>
  );
};
