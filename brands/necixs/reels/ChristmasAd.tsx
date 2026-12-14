import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { Bauble, FirBranch, Snowfall, Snowflake, Tree } from "../components/Decor";
import { C, FONT, SHADOW } from "../components/tokens";

// Ad layer for the finished beat-synced Christmas reel (public/necixs/christmas_reel_base.mp4).
// The edit itself is untouched: this only lays text, price, CTA and festive decor on top.
// Render with showVideo=false to get a transparent overlay that is composited onto the
// original frames with ffmpeg (no re-render of the footage).

export const CHRISTMAS_AD_DURATION = 579; // 19.3 s @ 30 fps, same as the base reel

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const s = (sec: number) => Math.round(sec * 30);

// Beat-aligned cues of the base edit
const T = {
  headline: s(0.2),
  info: s(2.67), // the "Merry Christmas" reveal
  infoOut: s(9.4),
  price: s(9.71), // the second speed ramp
  cta: s(15.16), // the beat montage
};
const BEATS = [15.16, 15.63, 16.07, 16.49, 16.93, 17.37, 17.81, 18.25].map(s);

const usePop = (start: number, damping = 12, stiffness = 170) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness, mass: 0.8 } });
};

// ---------------------------------------------------------------- headline
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(T.headline, 14);
  const sway = Math.sin(frame / 22) * 2.2;
  const line2 = interpolate(frame, [T.headline + 8, T.headline + 20], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 205, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      {/* fir sprigs framing the plate */}
      <div
        style={{
          position: "absolute",
          left: -30,
          top: -70,
          opacity: pop,
          transform: `translateX(${(1 - pop) * -120}px) rotate(${-14 + sway}deg)`,
          transformOrigin: "0% 50%",
        }}
      >
        <FirBranch width={380} />
      </div>
      <div
        style={{
          position: "absolute",
          right: -30,
          top: -70,
          opacity: pop,
          transform: `translateX(${(1 - pop) * 120}px) rotate(${14 - sway}deg)`,
          transformOrigin: "100% 50%",
        }}
      >
        <FirBranch width={380} flip />
      </div>
      <div
        style={{
          position: "absolute",
          right: 96,
          top: 40,
          opacity: pop,
          transform: `rotate(${Math.sin(frame / 16) * 7}deg)`,
          transformOrigin: "50% 0%",
          zIndex: 3,
        }}
      >
        <Bauble size={50} color={C.red} thread={96} />
      </div>
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: 22,
          padding: "26px 62px 26px",
          borderRadius: 44,
          background: C.glass,
          boxShadow: SHADOW,
          textAlign: "center",
          opacity: pop,
          transform: `scale(${0.86 + pop * 0.14})`,
          fontFamily: FONT,
        }}
      >
        <div style={{ fontSize: 94, fontWeight: 900, color: C.red, letterSpacing: 3, lineHeight: 1 }}>
          ЧОЛОВІЧКИ
        </div>
        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            opacity: line2,
            transform: `translateY(${(1 - line2) * 14}px)`,
          }}
        >
          <Snowflake size={30} color={C.gold} style={{ transform: `rotate(${frame * 1.2}deg)` }} />
          <div style={{ fontSize: 44, fontWeight: 800, color: C.green, letterSpacing: 7, lineHeight: 1 }}>
            ДЛЯ НАЙМЕНШИХ
          </div>
          <Snowflake size={30} color={C.gold} style={{ transform: `rotate(${-frame * 1.2}deg)` }} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- info card
const FlagTR: React.FC = () => (
  <svg width={58} height={40} viewBox="0 0 30 20" style={{ borderRadius: 6, boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }}>
    <rect width={30} height={20} fill="#E30A17" />
    <circle cx={11.25} cy={10} r={5} fill="#fff" />
    <circle cx={12.5} cy={10} r={4} fill="#E30A17" />
    <polygon
      fill="#fff"
      transform="translate(17.6 10) rotate(-18)"
      points="0,-2.5 0.59,-0.81 2.38,-0.77 0.95,0.31 1.47,2.02 0,1 -1.47,2.02 -0.95,0.31 -2.38,-0.77 -0.59,-0.81"
    />
  </svg>
);

const Cotton: React.FC = () => (
  <svg width={52} height={52} viewBox="0 0 100 100">
    <path d="M50 92 L50 64" stroke={C.twig} strokeWidth={7} strokeLinecap="round" />
    <path d="M50 70 Q30 78 22 64 M50 70 Q70 78 78 64" stroke={C.twig} strokeWidth={6} fill="none" strokeLinecap="round" />
    {[
      [50, 30],
      [30, 46],
      [70, 46],
      [40, 58],
      [60, 58],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={19} fill="#FFFDF8" stroke="#C9B49A" strokeWidth={4} />
    ))}
  </svg>
);

const Onesie: React.FC = () => (
  <svg width={52} height={52} viewBox="0 0 100 100">
    <path
      d="M36 10 Q50 20 64 10 L88 24 L80 42 L70 38 L70 70 Q70 82 60 90 L56 90 L50 76 L44 90 L40 90 Q30 82 30 70 L30 38 L20 42 L12 24 Z"
      fill={C.red}
      stroke={C.redDark}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <circle cx={50} cy={46} r={5} fill="#fff" />
  </svg>
);

const InfoRow: React.FC<{ icon: React.ReactNode; start: number; children: React.ReactNode }> = ({
  icon,
  start,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 11], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        opacity: p,
        transform: `translateX(${(1 - p) * -50}px)`,
      }}
    >
      <div style={{ width: 62, display: "flex", justifyContent: "center", flexShrink: 0 }}>{icon}</div>
      <div>{children}</div>
    </div>
  );
};

const InfoCard: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(T.info, 15);
  const out = interpolate(frame, [T.infoOut, T.infoOut + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (frame < T.info || frame > T.infoOut + 9) return null;
  const text: React.CSSProperties = { fontSize: 42, fontWeight: 800, color: C.ink, lineHeight: 1.15 };
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 1150,
        width: 790,
        padding: "34px 40px 34px 30px",
        borderRadius: 40,
        background: C.glass,
        boxShadow: SHADOW,
        fontFamily: FONT,
        display: "flex",
        flexDirection: "column",
        gap: 22,
        opacity: pop * (1 - out),
        transform: `translateY(${(1 - pop) * 60 + out * 70}px) scale(${0.94 + pop * 0.06})`,
        transformOrigin: "0% 100%",
      }}
    >
      <div style={{ position: "absolute", right: -26, top: -46, transform: `rotate(${8 + Math.sin(frame / 20) * 3}deg)` }}>
        <Tree size={88} />
      </div>
      <InfoRow icon={<FlagTR />} start={T.info + 5}>
        <div style={text}>
          Виробник <span style={{ color: C.inkSoft, fontWeight: 700 }}>—</span> Туреччина
        </div>
      </InfoRow>
      <InfoRow icon={<Cotton />} start={T.info + 10}>
        <div style={text}>
          <span style={{ color: C.green, fontWeight: 900 }}>100%</span> бавовна
        </div>
      </InfoRow>
      <InfoRow icon={<Onesie />} start={T.info + 15}>
        <div style={{ ...text, fontSize: 34, fontWeight: 700, color: C.inkSoft }}>Останні розміри:</div>
        <div style={{ ...text, marginTop: 4 }}>
          <span style={{ color: C.red, fontWeight: 900 }}>0–3</span> та{" "}
          <span style={{ color: C.red, fontWeight: 900 }}>3–6</span> місяців
        </div>
      </InfoRow>
    </div>
  );
};

// ---------------------------------------------------------------- price tag
const PriceTag: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < T.price) return null;
  const f = frame - T.price;
  const drop = spring({ frame: f, fps, config: { damping: 13, stiffness: 150, mass: 0.9 } });
  // damped swing on the string, then a soft idle sway
  const swing = Math.sin(f / 4.2) * 16 * Math.exp(-f / 14) + Math.sin(frame / 24) * 1.6;
  const beat = BEATS.reduce((acc, b) => acc + Math.max(0, 1 - Math.abs(frame - b) / 4) * 0.035, 0);
  return (
    <div
      style={{
        position: "absolute",
        right: 50,
        top: 1060,
        width: 400,
        height: 330,
        opacity: interpolate(f, [0, 5], [0, 1], clamp),
        transform: `translateY(${(1 - drop) * -260}px) scale(0.86)`,
        transformOrigin: "100% 100%",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 0%",
          transform: `rotate(${swing - 4}deg) scale(${1 + beat})`,
        }}
      >
        {/* string */}
        <svg width={400} height={90} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d="M200 0 Q186 40 200 82" stroke={C.gold} strokeWidth={4} fill="none" />
        </svg>
        <div style={{ position: "absolute", left: 160, top: -18 }}>
          <svg width={80} height={40} viewBox="0 0 80 40">
            <path d="M40 22 Q20 0 10 14 Q4 26 40 22 Q76 26 70 14 Q60 0 40 22" fill={C.gold} />
            <circle cx={40} cy={22} r={6} fill={C.gold} stroke="#B9832F" strokeWidth={2} />
          </svg>
        </div>
        {/* tag body */}
        <div
          style={{
            position: "absolute",
            left: 20,
            top: 78,
            width: 360,
            height: 232,
            borderRadius: 34,
            background: `linear-gradient(160deg, #DA1B3A 0%, ${C.red} 55%, ${C.redDark} 100%)`,
            boxShadow: "0 22px 44px rgba(120, 10, 25, 0.35), inset 0 2px 0 rgba(255,255,255,0.25)",
            border: `4px solid rgba(255, 236, 200, 0.85)`,
            fontFamily: FONT,
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ position: "absolute", top: 16, width: 26, height: 26, borderRadius: 13, background: C.cream, boxShadow: "inset 0 2px 4px rgba(0,0,0,0.3)" }} />
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 26 }}>
            <span style={{ fontSize: 138, fontWeight: 900, lineHeight: 0.9, letterSpacing: -2 }}>299</span>
            <span style={{ fontSize: 54, fontWeight: 800 }}>грн</span>
          </div>
          <Snowflake size={34} style={{ position: "absolute", left: 22, bottom: 20, opacity: 0.85 }} />
          <Snowflake size={24} style={{ position: "absolute", right: 26, top: 22, opacity: 0.7 }} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- CTA
const PlaneIcon: React.FC = () => (
  <svg width={50} height={50} viewBox="0 0 24 24">
    <path d="M22 2 L11 13" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
    <path d="M22 2 L15 22 L11 13 L2 9 Z" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" fill="none" />
  </svg>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = usePop(T.cta, 11, 190);
  if (frame < T.cta) return null;
  const beat = BEATS.reduce((acc, b) => acc + Math.max(0, 1 - Math.abs(frame - b) / 5) * 0.04, 0);
  const shine = ((frame - T.cta) % 45) / 45;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 1420,
        width: 900,
        height: 128,
        opacity: interpolate(frame, [T.cta, T.cta + 5], [0, 1], clamp),
        transform: `translateY(${(1 - pop) * 80}px) scale(${(0.8 + pop * 0.2) * (1 + beat)})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 64,
          background: `linear-gradient(180deg, #2A8457 0%, ${C.green} 60%, #165136 100%)`,
          boxShadow: "0 20px 40px rgba(20, 70, 45, 0.35), inset 0 2px 0 rgba(255,255,255,0.25)",
          border: `4px solid ${C.cream}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 160,
            left: -200 + shine * 1300,
            background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.35), transparent)",
            transform: "skewX(-20deg)",
          }}
        />
        <span style={{ fontSize: 52, fontWeight: 900, color: "#fff", letterSpacing: 2.5 }}>
          ЗАМОВЛЯЙТЕ В DIRECT
        </span>
        <PlaneIcon />
      </div>
      <div style={{ position: "absolute", left: -34, top: -38, transform: `rotate(${-18 + Math.sin(frame / 18) * 4}deg)` }}>
        <Tree size={70} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- composition
export const ChristmasAd: React.FC<{ showVideo?: boolean }> = ({ showVideo = true }) => {
  const frame = useCurrentFrame();
  const snow = interpolate(frame, [0, 15], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: showVideo ? "#000" : "transparent" }}>
      {showVideo && <Video src={staticFile("necixs/christmas_reel_base.mp4")} />}
      <AbsoluteFill style={{ opacity: snow }}>
        <Snowfall count={24} />
      </AbsoluteFill>
      <Headline />
      <InfoCard />
      <PriceTag />
      <Cta />
    </AbsoluteFill>
  );
};
