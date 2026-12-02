// Vector illustrations (flat, warm, deliberately illustrated — not pretending to be photos).
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { GILROY, INTER } from "../../brands/my-video/components/fonts";
import { cl, fr } from "./gfx";
import { BEIGE, BUTTER, CHOC } from "./timeline";

const TAXI = "#F7C325";

// Yellow taxi driving through a warm evening city (fills a 1080×H box).
export const TaxiStreet: React.FC<{ h?: number; drive?: number }> = ({ h = 960, drive = 1 }) => {
  const frame = useCurrentFrame();
  const shift = frame * 14 * drive;
  const bob = Math.sin(frame / 3) * 2.5;
  const buildings = Array.from({ length: 14 }, (_, i) => ({
    w: 120 + random(`bw${i}`) * 120,
    hh: 260 + random(`bh${i}`) * 340,
    c: ["#C9A27E", "#B88B68", "#D8BC9C", "#A9785A"][i % 4],
  }));
  let acc = 0;
  const total = buildings.reduce((s, b) => s + b.w + 18, 0);
  const road = h - 230;
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3C9A0" />
          <stop offset="1" stopColor="#F7E3C8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={h} fill="url(#sky)" />
      <circle cx={820} cy={210} r={90} fill="#FBE6A8" opacity={0.9} />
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
        <rect key={i} x={((i * 220 - shift) % 2200 + 2200) % 2200 - 220} y={road + 108} width={120} height={12} fill="#F6E7A8" />
      ))}
      {/* taxi */}
      <g transform={`translate(250, ${road - 150 + bob})`}>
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
          <g key={cx} transform={`translate(${cx},172) rotate(${frame * 25 * drive})`}>
            <circle r={52} fill="#1E1714" />
            <circle r={24} fill="#BDB3AA" />
            <rect x={-4} y={-24} width={8} height={48} fill="#8A7E75" />
          </g>
        ))}
        <circle cx={590} cy={110} r={10} fill="#FFF7D6" />
      </g>
    </svg>
  );
};

// Navigator: a city grid with a route that draws, then tangles (or goes straight to SALES).
export const NavMap: React.FC<{ h?: number; mode: "tangle" | "straight"; at: number }> = ({ h = 960, mode, at }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(at), fr(at + (mode === "tangle" ? 2.2 : 1.4))], [0, 1], cl);
  const tangle =
    "M140 820 L140 640 L420 640 L420 470 Q470 380 560 430 Q660 500 600 580 Q520 660 470 560 Q430 470 540 420 Q680 360 720 470 Q760 600 640 610 Q520 600 560 500 Q610 400 700 380 Q820 360 830 460 Q840 560 740 540";
  const straight = "M140 820 L140 640 L520 640 L520 330 L900 330 L900 190";
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width={1080} height={h} fill="#EFE7DA" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`h${i}`} x={0} y={120 + i * 170} width={1080} height={34} fill="#FFFFFF" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={`v${i}`} x={110 + i * 210} y={0} width={34} height={h} fill="#FFFFFF" />
      ))}
      <rect x={180} y={170} width={140} height={110} rx={16} fill="#CFE2C5" />
      <rect x={600} y={680} width={160} height={120} rx={16} fill="#CFE2C5" />
      <path
        d={mode === "tangle" ? tangle : straight}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        fill="none"
        stroke="#3D7BF2"
        strokeWidth={22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={140} cy={820} r={26} fill="#3D7BF2" stroke="#FFFFFF" strokeWidth={8} />
      {p > 0.98 ? (
        <g transform={mode === "tangle" ? "translate(740,540)" : "translate(900,190)"}>
          <path d="M0 0 C-60 -70 -60 -140 0 -150 C60 -140 60 -70 0 0 Z" fill={mode === "tangle" ? "#E5322D" : CHOC} />
          <text x={0} y={-88} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={58} fill="#FFF">
            {mode === "tangle" ? "?" : "₴"}
          </text>
          {mode === "straight" ? (
            <g transform="translate(-150,-250)">
              <rect width={300} height={74} fill={BUTTER} stroke={CHOC} strokeWidth={1.5} />
              <text x={150} y={52} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={42} fill={CHOC}>
                ПРОДАЖІ
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
};

// Banknotes raining over the whole frame.
export const BillsRain: React.FC<{ at: number; dur?: number; count?: number }> = ({ at, dur = 2.2, count = 26 }) => {
  const frame = useCurrentFrame();
  const t = (frame - fr(at)) / 30;
  if (t < 0 || t > dur + 1.5) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const delay = random(`d${i}`) * dur * 0.7;
        const tt = t - delay;
        if (tt < 0) return null;
        const x = random(`x${i}`) * 1000 - 40 + Math.sin(tt * 3 + i) * 40;
        const y = -200 + tt * (700 + random(`v${i}`) * 400);
        const r = random(`r${i}`) * 360 + tt * (random(`s${i}`) > 0.5 ? 140 : -140);
        const flip = Math.cos(tt * 5 + i);
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${r}) scale(${flip},1)`}>
            <rect x={-95} y={-48} width={190} height={96} rx={8} fill="#8FBF8F" stroke="#4F7F57" strokeWidth={4} />
            <rect x={-80} y={-34} width={160} height={68} rx={4} fill="none" stroke="#4F7F57" strokeWidth={2} />
            <circle cx={0} cy={0} r={24} fill="#CFE6C8" stroke="#4F7F57" strokeWidth={3} />
            <text x={0} y={11} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={32} fill="#3E6B47">
              ₴
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// First date: café table, two cups with steam, a heart.
export const DateTable: React.FC<{ h?: number }> = ({ h = 960 }) => {
  const frame = useCurrentFrame();
  const steam = (dx: number) =>
    `M${dx} 430 q-20 -30 0 -60 q20 -30 0 -60 q-20 -30 0 -60`;
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width={1080} height={h} fill="#F4E2D3" />
      <rect y={0} width={1080} height={420} fill="#EBCDB7" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={i * 190 + 40} y={0} width={10} height={420} fill="#E2BFA6" />
      ))}
      <ellipse cx={540} cy={640} rx={420} ry={110} fill="#C08A63" />
      <ellipse cx={540} cy={620} rx={420} ry={110} fill="#D9A47C" />
      <rect x={510} y={700} width={60} height={260} fill="#A97452" />
      {[380, 700].map((cx, k) => (
        <g key={cx}>
          <path d={steam(cx)} transform={`translate(0,${-((frame + k * 10) % 30)})`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          <ellipse cx={cx} cy={610} rx={95} ry={22} fill="#F7F1E8" />
          <path d={`M${cx - 70} 520 L${cx + 70} 520 L${cx + 55} 600 L${cx - 55} 600 Z`} fill={k ? "#FFFFFF" : BUTTER} stroke={CHOC} strokeWidth={4} />
          <path d={`M${cx + 68} 540 q40 5 25 40 q-10 15 -35 10`} fill="none" stroke={CHOC} strokeWidth={6} />
        </g>
      ))}
      <path
        d="M540 520 C500 470 440 500 470 550 L540 610 L610 550 C640 500 580 470 540 520 Z"
        fill="#E5322D"
        transform={`translate(540 560) scale(${1 + 0.06 * Math.sin(frame / 4)}) translate(-540 -560)`}
      />
    </svg>
  );
};

// Faceted diamond with a moving glint.
export const Diamond: React.FC<{ size?: number }> = ({ size = 300 }) => {
  const frame = useCurrentFrame();
  const g = (frame % 45) / 45;
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="dia" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8F6FF" />
          <stop offset="0.5" stopColor="#9FD3F3" />
          <stop offset="1" stopColor="#5FA6D6" />
        </linearGradient>
      </defs>
      <polygon points="60,90 110,40 190,40 240,90 150,270" fill="url(#dia)" stroke="#FFFFFF" strokeWidth={4} />
      <polyline points="60,90 240,90" stroke="#FFFFFF" strokeWidth={4} fill="none" />
      <polyline points="110,40 95,90 150,270 205,90 190,40" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.85} />
      <polyline points="150,40 95,90 M150,40 205,90" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.7} />
      <path d="M150 0 L158 22 L180 30 L158 38 L150 60 L142 38 L120 30 L142 22 Z" fill="#FFFFFF" transform={`translate(${60 + g * 140},${30 + g * 60}) scale(${Math.sin(g * Math.PI)}) translate(-150 -30)`} />
    </svg>
  );
};

// Wallet with a bank card that slides out (p 0→1) and back.
export const WalletCard: React.FC<{ p: number }> = ({ p }) => (
  <svg width={760} height={620} viewBox="0 0 760 620" style={{ overflow: "visible" }}>
    <g transform={`translate(0, ${-p * 250})`}>
      <rect x={150} y={150} width={460} height={290} rx={26} fill={CHOC} />
      <rect x={190} y={230} width={74} height={56} rx={10} fill={BUTTER} />
      <text x={190} y={360} fontFamily={GILROY} fontWeight={800} fontSize={40} fill={BEIGE} letterSpacing={4}>
        4441 •••• •••• 2026
      </text>
      <text x={190} y={410} fontFamily={GILROY} fontWeight={500} fontSize={28} fill={BEIGE}>
        CLIENT
      </text>
      <circle cx={540} cy={210} r={30} fill="#E5322D" opacity={0.9} />
      <circle cx={570} cy={210} r={30} fill="#F6B73C" opacity={0.9} />
    </g>
    <rect x={80} y={300} width={600} height={320} rx={40} fill="#8B5A3C" />
    <rect x={80} y={300} width={600} height={120} rx={40} fill="#A06B49" />
    <rect x={560} y={400} width={140} height={110} rx={30} fill="#7A4C32" />
    <circle cx={620} cy={455} r={16} fill={BUTTER} />
  </svg>
);

// Wizard hat with sparkles.
export const WizardHat: React.FC<{ size?: number }> = ({ size = 320 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 320 320" style={{ overflow: "visible" }}>
      <path d="M160 10 Q190 120 250 250 L70 250 Q120 140 160 10 Z" fill="#3B2C6B" />
      <ellipse cx={160} cy={255} rx={150} ry={34} fill="#2C2052" />
      <rect x={84} y={210} width={152} height={30} fill={BUTTER} />
      {[0, 1, 2].map((i) => {
        const s = 0.6 + 0.4 * Math.abs(Math.sin(frame / 6 + i * 2));
        return (
          <path
            key={i}
            d="M0 -20 L6 -6 L20 0 L6 6 L0 20 L-6 6 L-20 0 L-6 -6 Z"
            fill={BUTTER}
            transform={`translate(${[150, 120, 185][i]},${[90, 160, 170][i]}) scale(${s})`}
          />
        );
      })}
    </svg>
  );
};

// Sales chart card: a flat, sad line.
export const SalesChart: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(at), fr(at + 1.2)], [0, 1], cl);
  return (
    <div style={{ width: 760, height: 440, background: "#FFFFFF", borderRadius: 28, boxShadow: "0 16px 40px rgba(40,25,15,0.18)", padding: 34, boxSizing: "border-box" }}>
      <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 40, color: CHOC, letterSpacing: "-0.03em" }}>Продажі</div>
      <svg width={692} height={300}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={0} x2={692} y1={40 + i * 70} y2={40 + i * 70} stroke="#EDE4DA" strokeWidth={3} />
        ))}
        <path d="M0 250 L120 246 L240 252 L360 244 L480 250 L600 247 L692 249" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke="#E5322D" strokeWidth={8} strokeLinecap="round" />
      </svg>
    </div>
  );
};
