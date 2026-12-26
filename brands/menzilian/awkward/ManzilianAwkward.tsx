import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { STICKERS } from "../components/assets";
import { BEBAS, GILROY } from "../components/fonts";
import { MUSIC, SHOTS } from "./shots.gen";

// MANZILIAN — "A little awkward? Maybe. Worth it? Absolutely." 19 s reel.
// Same campaign look as the 20 s ad: Bebas headlines, Gilroy, gold gradient,
// client check / READY TO BOOK? stickers, pin + EDMONTON. Cuts and text sit on
// the beat of the client's track (121 BPM, bar = 1.98 s).

const FPS = 30;
export const AWKWARD_DURATION = 570;
const BEAT = 60 / 121.1;
const b = (n: number) => Math.round((0.02 + n * BEAT) * FPS); // frame of beat n
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const back = Easing.out(Easing.back(1.8));
const prog = (frame: number, start: number, len: number, easing = out) =>
  interpolate(frame, [start, start + len], [0, 1], { ...clamp, easing });

const WHITE_SHADOW = "0 4px 20px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)";
const GOLD: React.CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #FFF1B8 0%, #F2C766 38%, #B47A25 68%, #F6D27A 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const GOLD_SHADOW = "drop-shadow(0 4px 10px rgba(0,0,0,0.85)) drop-shadow(0 1px 2px rgba(0,0,0,0.7))";

const ScrimCtx = React.createContext(1);
const Scrim: React.FC<{ strength: number }> = ({ strength: raw }) => {
  const strength = raw * React.useContext(ScrimCtx);
  if (strength <= 0) return null;
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 72%, rgba(0,0,0,${strength}) 100%)` }}
    />
  );
};

const useExit = (frames: number, len = 5) => interpolate(useCurrentFrame(), [frames - len, frames], [1, 0], clamp);

// ---------- footage: hard cuts on the bar, small punch-in on every cut ----------
const ZOOM = [1.0, 1.08, 1.0, 1.14, 1.14, 1.06, 1.0, 1.1, 1.04];
const Shot: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const s = SHOTS[i];
  const punch = i === 0 ? 0 : 0.05 * (1 - prog(frame, 0, 7));
  const drift = 0.03 * (frame / s.dur);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${ZOOM[i] + punch + drift})`, transformOrigin: "62% 42%" }}>
        <Video src={s.src} style={{ width: "100%", height: "100%" }} objectFit="cover" muted />
      </AbsoluteFill>
      {/* slight moody darkening towards the edges */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 55% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.28) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 1. HOOK ----------
const Hook: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const lines: { text: string; at: number; gold?: boolean }[] = [
    { text: "A LITTLE", at: 0 },
    { text: "AWKWARD?", at: b(1) },
    { text: "MAYBE.", at: b(2), gold: true },
  ];
  const exit = interpolate(frame, [frames - 4, frames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Scrim strength={0.3 * (1 - exit)} />
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          flexDirection: "column",
          paddingTop: 1060,
          opacity: 1 - exit,
          transform: `scale(${1 + 0.25 * exit})`,
          filter: exit > 0 ? `blur(${10 * exit}px)` : undefined,
        }}
      >
        {lines.map((l) => {
          const p = prog(frame, l.at, 6);
          const shown = l.at === 0 ? Math.max(p, 0.55) : p;
          return (
            <div
              key={l.text}
              style={{
                fontFamily: BEBAS,
                fontSize: l.gold ? 170 : 140,
                lineHeight: 0.95,
                letterSpacing: 4,
                color: "#fff",
                textShadow: l.gold ? undefined : WHITE_SHADOW,
                filter: l.gold ? GOLD_SHADOW : undefined,
                opacity: shown > 0 ? 1 : 0,
                transform: `scale(${1.7 - 0.7 * shown})`,
              }}
            >
              <span style={l.gold ? GOLD : undefined}>{l.text}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2. WORTH IT? ABSOLUTELY. ----------
const Worth: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const a = prog(frame, 0, 8, back);
  const c = prog(frame, Math.round(3 * BEAT * FPS), 10); // lands 3 beats in
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim strength={0.32} />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", flexDirection: "column", paddingTop: 1060 }}>
        <div
          style={{
            fontFamily: BEBAS,
            fontSize: 230,
            lineHeight: 0.9,
            letterSpacing: 5,
            filter: GOLD_SHADOW,
            opacity: Math.min(1, a * 1.4),
            transform: `scale(${1.5 - 0.5 * a})`,
          }}
        >
          <span style={GOLD}>WORTH IT?</span>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: GILROY,
            fontWeight: 800,
            fontSize: 76,
            letterSpacing: 6,
            color: "#fff",
            textShadow: WHITE_SHADOW,
            clipPath: `inset(-20px ${100 - 100 * c}% -20px -20px)`,
            transform: `translateX(${-40 * (1 - c)}px)`,
          }}
        >
          ABSOLUTELY.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 3. PROFESSIONAL WAXING. ----------
const Pro: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const line = prog(frame, 0, 10);
  const p1 = prog(frame, 3, 10);
  const p2 = prog(frame, Math.round(BEAT * FPS), 8, back);
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim strength={0.36} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 420 }}>
        <div style={{ width: 140 * line, height: 3, background: "linear-gradient(90deg,#B47A25,#F6D27A,#B47A25)", marginBottom: 26 }} />
        <div
          style={{
            fontFamily: GILROY,
            fontWeight: 800,
            fontSize: 64,
            letterSpacing: 8,
            color: "#fff",
            textShadow: WHITE_SHADOW,
            opacity: p1,
            transform: `translateY(${30 * (1 - p1)}px)`,
          }}
        >
          PROFESSIONAL
        </div>
        <div
          style={{
            fontFamily: BEBAS,
            fontSize: 190,
            lineHeight: 0.95,
            letterSpacing: 6,
            filter: GOLD_SHADOW,
            opacity: Math.min(1, p2 * 1.4),
            transform: `scale(${1.4 - 0.4 * p2})`,
          }}
        >
          <span style={GOLD}>WAXING.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 4. PRIVATE STUDIO. ZERO JUDGMENT. (gold checks, as in the ad) ----------
const Trust: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const items = ["PRIVATE STUDIO.", "ZERO JUDGMENT."];
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim strength={0.42} />
      <AbsoluteFill style={{ justifyContent: "flex-end", paddingBottom: 430, paddingLeft: 90, gap: 30 }}>
        {items.map((t, i) => {
          const at = i * Math.round(2 * BEAT * FPS);
          const check = prog(frame, at, 9, back);
          const text = prog(frame, at + 3, 11);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <Img
                src={STICKERS.check}
                style={{ width: 84, height: (84 * 203) / 245, flexShrink: 0, transform: `scale(${check})`, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.6))" }}
              />
              <div
                style={{
                  fontFamily: BEBAS,
                  fontSize: 118,
                  lineHeight: 1,
                  letterSpacing: 4,
                  paddingTop: 8,
                  color: "#fff",
                  textShadow: i === 1 ? undefined : WHITE_SHADOW,
                  filter: i === 1 ? GOLD_SHADOW : undefined,
                  clipPath: `inset(-20px ${100 - 100 * text}% -20px -20px)`,
                  transform: `translateX(${-40 * (1 - text)}px)`,
                }}
              >
                <span style={i === 1 ? GOLD : undefined}>{t}</span>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 5. CTA: client's READY TO BOOK? sticker + DM pill ----------
const ChatIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"
      fill="#1A1206"
    />
    <circle cx="8.5" cy="9.5" r="1.2" fill="#F2C766" />
    <circle cx="12" cy="9.5" r="1.2" fill="#F2C766" />
    <circle cx="15.5" cy="9.5" r="1.2" fill="#F2C766" />
  </svg>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = prog(frame, 0, 10);
  const dm = prog(frame, Math.round(4 * BEAT * FPS), 12, back);
  const pulse = frame > 70 ? 1 + 0.03 * Math.sin(((frame - 70) / FPS) * Math.PI * 2 * (121.1 / 120)) : 1;
  const rw = 640;
  return (
    <AbsoluteFill>
      <Scrim strength={0.4 * ready} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380, gap: 38 }}>
        <Img
          src={STICKERS.ready}
          style={{
            width: rw,
            height: (rw * 131) / 846,
            opacity: ready,
            transform: `translateY(${40 * (1 - ready)}px)`,
            filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.7))",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "linear-gradient(180deg, #FFF1B8 0%, #F2C766 40%, #C88E33 100%)",
            borderRadius: 999,
            padding: "22px 46px 20px",
            fontFamily: GILROY,
            fontWeight: 800,
            fontSize: 44,
            letterSpacing: 1.5,
            color: "#1A1206",
            boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
            opacity: Math.min(1, dm * 1.5),
            transform: `scale(${(0.5 + 0.5 * dm) * pulse})`,
          }}
        >
          <ChatIcon size={50} />
          BOOK YOUR APPOINTMENT VIA DM
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 6. LOCATION — the exact tag of the 20 s ad ----------
const Location: React.FC = () => {
  const frame = useCurrentFrame();
  const p = prog(frame, 0, 10, back);
  return (
    <AbsoluteFill>
      {React.useContext(ScrimCtx) > 0 && (
        <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(0,0,0,0) 62%, rgba(0,0,0,${0.3 * prog(frame, 0, 10)}) 100%)` }} />
      )}
      <div
        style={{
          position: "absolute",
          top: 196,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          opacity: prog(frame, 0, 6),
          transform: `translateY(${-30 * (1 - p)}px)`,
        }}
      >
        <Img src={STICKERS.pin} style={{ height: 76, width: (76 * 484) / 711, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.6))" }} />
        <div style={{ fontFamily: BEBAS, fontSize: 72, letterSpacing: 8, color: "#fff", textShadow: WHITE_SHADOW, lineHeight: 1, paddingTop: 6 }}>
          EDMONTON
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S = {
  hook: [0, b(4)],
  worth: [b(4), b(12)],
  pro: [b(12), b(20)],
  trust: [b(20), b(28)],
  cta: [b(28), AWKWARD_DURATION],
} as const;

const Section: React.FC<{ span: readonly [number, number]; children: (frames: number) => React.ReactNode }> = ({ span, children }) => (
  <Sequence from={span[0]} durationInFrames={span[1] - span[0]} layout="none">
    {children(span[1] - span[0])}
  </Sequence>
);

// overlayOnly: text layer alone on transparency (no footage, scrims or audio), to be
// composited onto the client's untouched HDR original.
export const AWKWARD_OVERLAY_DURATION = 543;
export const ManzilianAwkward: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => {
  const frame = useCurrentFrame();
  const END = overlayOnly ? AWKWARD_OVERLAY_DURATION : AWKWARD_DURATION;
  const vol = interpolate(frame, [0, 3, END - 30, END], [0, 0.9, 0.9, 0], clamp);
  return (
    <ScrimCtx.Provider value={overlayOnly ? 0 : 1}>
    <AbsoluteFill style={{ backgroundColor: overlayOnly ? "transparent" : "#000" }}>
      {!overlayOnly && SHOTS.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          <Shot i={i} />
        </Sequence>
      ))}
      <Section span={S.hook}>{(n) => <Hook frames={n} />}</Section>
      <Section span={S.worth}>{(n) => <Worth frames={n} />}</Section>
      <Section span={S.pro}>{(n) => <Pro frames={n} />}</Section>
      <Section span={S.trust}>{(n) => <Trust frames={n} />}</Section>
      <Section span={[S.cta[0], END]}>{() => <Cta />}</Section>
      <Sequence from={S.cta[0]} layout="none">
        <Location />
      </Sequence>
      {!overlayOnly && <Audio src={MUSIC} volume={vol} />}
    </AbsoluteFill>
    </ScrimCtx.Provider>
  );
};
