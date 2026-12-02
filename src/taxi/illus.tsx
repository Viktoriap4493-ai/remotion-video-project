// Illustrations and animated props.
import React from "react";
import { Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { GILROY, INTER } from "../../brands/my-video/components/fonts";
import { cl, fr } from "./gfx";
import { BUTTER, CHOC } from "./timeline";

const TAXI = "#F7C325";

// Yellow taxi driving through a warm evening city (fills a 1080×H box).
export const TaxiStreet: React.FC<{ h?: number }> = ({ h = 960 }) => {
  const frame = useCurrentFrame();
  const shift = frame * 14;
  const bob = Math.sin(frame / 3) * 2.5;
  const buildings = Array.from({ length: 14 }, (_, i) => ({
    w: 120 + random(`bw${i}`) * 120,
    hh: 200 + random(`bh${i}`) * 260,
    c: ["#C9A27E", "#B88B68", "#D8BC9C", "#A9785A"][i % 4],
  }));
  const total = buildings.reduce((s, b) => s + b.w + 18, 0);
  const road = h - 200;
  let acc = 0;
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3C9A0" />
          <stop offset="1" stopColor="#F7E3C8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={h} fill="url(#sky)" />
      <circle cx={820} cy={380} r={80} fill="#FBE6A8" opacity={0.9} />
      <g transform={`translate(${-((shift * 0.35) % total)},0)`}>
        {[0, 1].map((rep) => {
          acc = rep * total;
          return buildings.map((b, i) => {
            const x = acc;
            acc += b.w + 18;
            return (
              <g key={`${rep}-${i}`}>
                <rect x={x} y={road - b.hh} width={b.w} height={b.hh} fill={b.c} />
                {Array.from({ length: Math.floor(b.hh / 70) }, (_, k) => (
                  <rect key={k} x={x + 22} y={road - b.hh + 30 + k * 70} width={b.w - 44} height={26} fill="#FFF3DA" opacity={0.55} />
                ))}
              </g>
            );
          });
        })}
      </g>
      <rect y={road} width={1080} height={h - road} fill="#5A4A42" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={((((i * 220 - shift) % 2200) + 2200) % 2200) - 220} y={road + 95} width={120} height={12} fill="#F6E7A8" />
      ))}
      <g transform={`translate(280, ${road - 140 + bob}) scale(0.88)`}>
        <rect x={150} y={-36} width={160} height={40} rx={8} fill="#2B211D" />
        <text x={230} y={-8} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={26} fill={TAXI}>
          TAXI
        </text>
        <path d="M60 70 Q90 8 190 4 L330 4 Q400 8 440 70 L560 86 Q600 92 600 130 L600 170 L0 170 L0 120 Q0 80 60 70 Z" fill={TAXI} />
        <path d="M110 70 Q135 26 200 22 L250 22 L250 70 Z" fill="#CFE6F2" />
        <path d="M270 22 L330 22 Q380 26 405 70 L270 70 Z" fill="#CFE6F2" />
        <rect x={0} y={118} width={600} height={14} fill="#2B211D" opacity={0.85} />
        {Array.from({ length: 12 }, (_, k) => (
          <rect key={k} x={170 + k * 22} y={95} width={11} height={11} fill={k % 2 ? "#2B211D" : TAXI} />
        ))}
        {[130, 470].map((cx) => (
          <g key={cx} transform={`translate(${cx},172) rotate(${frame * 25})`}>
            <circle r={52} fill="#1E1714" />
            <circle r={24} fill="#BDB3AA" />
            <rect x={-4} y={-24} width={8} height={48} fill="#8A7E75" />
          </g>
        ))}
      </g>
    </svg>
  );
};

// ---- navigator with a car driving the route ----
type Pt = [number, number];
const catmull = (pts: Pt[], steps = 10): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
// Routes kept inside the safe part of the top panel (y 300…740).
const TANGLE: Pt[] = catmull([
  [140, 720],
  [140, 620],
  [380, 620],
  [420, 520],
  [560, 470],
  [640, 560],
  [560, 640],
  [470, 560],
  [560, 450],
  [700, 420],
  [760, 520],
  [660, 600],
  [600, 520],
  [700, 440],
  [820, 470],
  [800, 580],
  [740, 600],
]);
const STRAIGHT: Pt[] = [
  [140, 720],
  [140, 640],
  [460, 640],
  [460, 540],
  [860, 540],
  [860, 480],
];
const lengths = (pts: Pt[]) => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return acc;
};
const pointAt = (pts: Pt[], acc: number[], p: number) => {
  const target = p * acc[acc.length - 1];
  let i = 1;
  while (i < acc.length - 1 && acc[i] < target) i++;
  const seg = acc[i] - acc[i - 1] || 1;
  const t = Math.min(1, Math.max(0, (target - acc[i - 1]) / seg));
  const [x0, y0] = pts[i - 1];
  const [x1, y1] = pts[i];
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, dx: x1 - x0, dy: y1 - y0 };
};

export const NavMap: React.FC<{ h?: number; mode: "tangle" | "straight"; at: number; dur?: number }> = ({ h = 960, mode, at, dur }) => {
  const frame = useCurrentFrame();
  const pts = mode === "tangle" ? TANGLE : STRAIGHT;
  const acc = lengths(pts);
  const p = interpolate(frame, [fr(at), fr(at + (dur ?? (mode === "tangle" ? 2.2 : 1.6)))], [0, 1], cl);
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const car = pointAt(pts, acc, p);
  // the car photo faces left-forward: mirror it when driving right, tilt along the road
  const goingRight = car.dx > 2;
  const ang = Math.max(-35, Math.min(35, (Math.atan2(car.dy, Math.abs(car.dx) + 0.001) * 180) / Math.PI));
  const end = pts[pts.length - 1];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h }}>
      <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect width={1080} height={h} fill="#EFE7DA" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={`h${i}`} x={0} y={120 + i * 170} width={1080} height={34} fill="#FFFFFF" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={`v${i}`} x={110 + i * 210} y={0} width={34} height={h} fill="#FFFFFF" />
        ))}
        <rect x={180} y={330} width={140} height={110} rx={16} fill="#CFE2C5" />
        <rect x={620} y={680} width={150} height={60} rx={16} fill="#CFE2C5" />
        <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke="#3D7BF2" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={pts[0][0]} cy={pts[0][1]} r={24} fill="#3D7BF2" stroke="#FFFFFF" strokeWidth={7} />
        {p > 0.98 ? (
          <g transform={`translate(${end[0]},${end[1]})`}>
            <path d="M0 0 C-50 -60 -50 -120 0 -128 C50 -120 50 -60 0 0 Z" fill={mode === "tangle" ? "#E5322D" : CHOC} />
            <text x={0} y={-72} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={52} fill="#FFF">
              {mode === "tangle" ? "?" : "₴"}
            </text>
            {mode === "straight" ? (
              <g transform="translate(-360,-150)">
                <rect width={290} height={70} fill={BUTTER} stroke={CHOC} strokeWidth={1.5} />
                <text x={145} y={50} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={42} fill={CHOC}>
                  ПРОДАЖІ
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
      </svg>
      {p > 0 ? (
        <Img
          src={staticFile("taxi/img/car.png")}
          style={{
            position: "absolute",
            left: car.x - 85,
            top: car.y - 70,
            width: 170,
            transform: `scaleX(${goingRight ? -1 : 1}) rotate(${goingRight ? -ang : ang}deg)`,
            filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.3))",
          }}
        />
      ) : null}
    </div>
  );
};

// The client's dollar rolls (and the bow-tied stack) raining over the whole frame.
export const MoneyRain: React.FC<{ at: number; dur?: number; count?: number }> = ({ at, dur = 2.0, count = 22 }) => {
  const frame = useCurrentFrame();
  const t = (frame - fr(at)) / 30;
  if (t < 0 || t > dur + 1.6) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const delay = random(`d${i}`) * dur * 0.75;
        const tt = t - delay;
        if (tt < 0) return null;
        const x = random(`x${i}`) * 1000 - 60 + Math.sin(tt * 3 + i) * 30;
        const y = -260 + tt * (800 + random(`v${i}`) * 500);
        const r = random(`r${i}`) * 360 + tt * (random(`s${i}`) > 0.5 ? 160 : -160);
        const w = 150 + random(`w${i}`) * 90;
        return (
          <Img
            key={i}
            src={staticFile(`taxi/img/roll${i % 2}.png`)}
            style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${r}deg)`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.25))" }}
          />
        );
      })}
    </>
  );
};

// Sales chart card: a flat, sad line.
export const SalesChart: React.FC<{ at: number; w?: number; h?: number }> = ({ at, w = 700, h = 260 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(at), fr(at + 1.2)], [0, 1], cl);
  const iw = w - 60;
  const ih = h - 90;
  return (
    <div style={{ width: w, height: h, background: "#FFFFFF", borderRadius: 26, boxShadow: "0 16px 40px rgba(40,25,15,0.18)", padding: 30, boxSizing: "border-box" }}>
      <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 36, color: CHOC, letterSpacing: "-0.03em" }}>Продажі</div>
      <svg width={iw} height={ih}>
        {[0, 1, 2].map((i) => (
          <line key={i} x1={0} x2={iw} y1={20 + i * ((ih - 30) / 2)} y2={20 + i * ((ih - 30) / 2)} stroke="#EDE4DA" strokeWidth={3} />
        ))}
        <path
          d={`M0 ${ih - 14} L${iw * 0.18} ${ih - 18} L${iw * 0.36} ${ih - 12} L${iw * 0.54} ${ih - 20} L${iw * 0.72} ${ih - 14} L${iw} ${ih - 16}`}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - p}
          fill="none"
          stroke="#E5322D"
          strokeWidth={8}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

// First date: café table, two cups with steam, a heart — no background (drawn over the client's yellow paper).
// Sits inside the safe part of the top panel: steam from y ≈ 380, table top ≈ 560, stem down to the panel edge.
export const DateTable: React.FC = () => {
  const frame = useCurrentFrame();
  const steam = (dx: number) => `M${dx} 470 q-18 -26 0 -52 q18 -26 0 -52 q-18 -26 0 -52`;
  return (
    <svg width={1080} height={960} style={{ position: "absolute", left: 0, top: 0 }}>
      <ellipse cx={540} cy={600} rx={400} ry={100} fill="#C08A63" />
      <ellipse cx={540} cy={582} rx={400} ry={100} fill="#D9A47C" />
      <rect x={512} y={660} width={56} height={300} fill="#A97452" />
      {[390, 690].map((cx, k) => (
        <g key={cx}>
          <path d={steam(cx)} transform={`translate(0,${-((frame + k * 10) % 26)})`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
          <ellipse cx={cx} cy={572} rx={90} ry={21} fill="#F7F1E8" />
          <path d={`M${cx - 66} 488 L${cx + 66} 488 L${cx + 52} 564 L${cx - 52} 564 Z`} fill={k ? "#FFFFFF" : BUTTER} stroke={CHOC} strokeWidth={4} />
          <path d={`M${cx + 64} 506 q38 5 24 38 q-10 14 -33 9`} fill="none" stroke={CHOC} strokeWidth={6} />
        </g>
      ))}
      <path
        d="M540 486 C502 438 446 466 474 514 L540 572 L606 514 C634 466 578 438 540 486 Z"
        fill="#E5322D"
        transform={`translate(540 520) scale(${1 + 0.06 * Math.sin(frame / 4)}) translate(-540 -520)`}
      />
    </svg>
  );
};
