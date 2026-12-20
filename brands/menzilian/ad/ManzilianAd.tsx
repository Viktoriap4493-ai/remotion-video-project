import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame } from "remotion";
import { STICKERS } from "../components/assets";
import { BEBAS, GILROY } from "../components/fonts";
import { DURATION, WaxKiwiReel } from "../reels/WaxKiwiReel";

// MANZILIAN WAXING — 20 s ad: the text-free reel with the client's brief on
// top. Every section starts on a cut of the reel (cuts sit on the beat).
// Stickers are the client's originals, only scaled (aspect kept).

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const back = Easing.out(Easing.back(1.8));

// Section boundaries = cuts of the base reel (seconds).
const T = {
  hook: [0, 1.73],
  title: [1.73, 4.64],
  about: [4.64, 6.59],
  usp1: [6.59, 8.65],
  usp2: [8.65, 10.72],
  privacy: [10.72, 12.67],
  result: [12.67, 16.57],
  cta: [16.57, 20],
} as const;

const WHITE_SHADOW = "0 4px 18px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)";
const GOLD: React.CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #FFF1B8 0%, #F2C766 38%, #B47A25 68%, #F6D27A 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const GOLD_SHADOW = "drop-shadow(0 4px 10px rgba(0,0,0,0.75))";

/** 0→1 over [start, start+len] frames. */
const prog = (frame: number, start: number, len: number, easing = out) =>
  interpolate(frame, [start, start + len], [0, 1], { ...clamp, easing });

/** Fades a whole section out over its last frames. */
const useExit = (frames: number, len = 5) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [frames - len, frames], [1, 0], clamp);
};

const Scrim: React.FC<{ where: "top" | "bottom" | "full"; strength: number }> = ({ where, strength }) => {
  const bg =
    where === "full"
      ? `rgba(0,0,0,${strength})`
      : where === "bottom"
        ? `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 72%, rgba(0,0,0,${strength}) 100%)`
        : `linear-gradient(0deg, rgba(0,0,0,0) 62%, rgba(0,0,0,${strength}) 100%)`;
  return <AbsoluteFill style={{ background: bg }} />;
};

// 1. HOOK — words slam in on the first beats; visible from frame 0.
const Hook: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const exit = interpolate(frame, [frames - 4, frames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const lines: { text: string; at: number; gold?: boolean }[] = [
    { text: "YES, MEN", at: 0 },
    { text: "GET WAXED", at: 9 },
    { text: "TOO.", at: 17, gold: true },
  ];
  return (
    <AbsoluteFill>
      <Scrim where="full" strength={0.38 * (1 - exit)} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          opacity: 1 - exit,
          transform: `scale(${1 + 0.25 * exit})`,
          filter: exit > 0 ? `blur(${10 * exit}px)` : undefined,
        }}
      >
        {lines.map((l) => {
          const p = prog(frame, l.at, 6);
          // The first line is already on screen at frame 0.
          const shown = l.at === 0 ? Math.max(p, 0.55) : p;
          return (
            <div
              key={l.text}
              style={{
                fontFamily: BEBAS,
                fontSize: 236,
                lineHeight: 0.92,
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

// 2. PROFESSIONAL / [MANZILIAN WAXING sticker] / FOR MEN
const Title: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const a = prog(frame, 0, 10);
  const b = prog(frame, 6, 12);
  const c = prog(frame, 20, 10, back);
  const width = 880;
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim where="full" strength={0.32} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        <div
          style={{
            fontFamily: GILROY,
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: 92,
            letterSpacing: 6 + 26 * (1 - a),
            opacity: a,
            transform: `translateX(${-120 * (1 - a)}px)`,
            filter: GOLD_SHADOW,
            marginBottom: 6,
          }}
        >
          <span style={GOLD}>PROFESSIONAL</span>
        </div>
        <Img
          src={STICKERS.title}
          style={{
            width,
            height: (width * 593) / 1546,
            opacity: b,
            transform: `scale(${0.86 + 0.14 * b})`,
            clipPath: `inset(0 ${100 - 100 * b}% 0 0)`,
          }}
        />
        <div
          style={{
            fontFamily: GILROY,
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: 128,
            letterSpacing: 4,
            marginTop: 4,
            opacity: c,
            transform: `translateY(${60 * (1 - c)}px) scale(${0.8 + 0.2 * c})`,
            filter: GOLD_SHADOW,
          }}
        >
          <span style={GOLD}>FOR MEN</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3. What it is.
const About: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const lines = ["INTIMATE HAIR REMOVAL", "USING WARM HARD WAX."];
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim where="bottom" strength={0.72} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 430 }}>
        <div style={{ width: 120 * prog(frame, 0, 10), height: 3, background: "linear-gradient(90deg,#B47A25,#F6D27A,#B47A25)", marginBottom: 26 }} />
        {lines.map((t, i) => {
          const p = prog(frame, 3 + i * 5, 10);
          return (
            <div
              key={t}
              style={{
                fontFamily: GILROY,
                fontWeight: 500,
                fontSize: 64,
                letterSpacing: 3,
                lineHeight: 1.25,
                color: "#fff",
                textShadow: WHITE_SHADOW,
                opacity: p,
                transform: `translateY(${30 * (1 - p)}px)`,
              }}
            >
              {t}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// EDMONTON — from its first appearance to the last frame.
const Location: React.FC = () => {
  const frame = useCurrentFrame();
  const p = prog(frame, 0, 10, back);
  return (
    <AbsoluteFill>
      <Scrim where="top" strength={0.5 * prog(frame, 0, 10)} />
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

// 4. USPs, two at a time, golden check beside each.
const Usp: React.FC<{ frames: number; items: string[] }> = ({ frames, items }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim where="bottom" strength={0.78} />
      <AbsoluteFill style={{ justifyContent: "flex-end", paddingBottom: 400, paddingLeft: 80, paddingRight: 70, gap: 34 }}>
        {items.map((t, i) => {
          const at = i * 9;
          const check = prog(frame, at, 9, back);
          const text = prog(frame, at + 3, 11);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <Img
                src={STICKERS.check}
                style={{ width: 96, height: (96 * 203) / 245, flexShrink: 0, transform: `scale(${check})`, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.6))" }}
              />
              <div
                style={{
                  fontFamily: GILROY,
                  fontWeight: 800,
                  fontSize: 60,
                  lineHeight: 1.12,
                  letterSpacing: 1,
                  whiteSpace: "pre-line",
                  color: "#fff",
                  textShadow: WHITE_SHADOW,
                  clipPath: `inset(-20px ${100 - 100 * text}% -20px -20px)`,
                  transform: `translateX(${-40 * (1 - text)}px)`,
                }}
              >
                {t}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// YOUR PRIVACY COMES FIRST. — its own moment, centre, large.
const Privacy: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const words: { t: string; gold?: boolean }[] = [{ t: "YOUR" }, { t: "PRIVACY", gold: true }, { t: "COMES" }, { t: "FIRST." }];
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim where="full" strength={0.55 * prog(frame, 0, 6)} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        {words.map((w, i) => {
          const p = prog(frame, i * 4, 8);
          return (
            <div
              key={w.t}
              style={{
                fontFamily: GILROY,
                fontWeight: 800,
                fontSize: w.gold ? 178 : 150,
                lineHeight: 1.02,
                color: "#fff",
                textShadow: w.gold ? undefined : WHITE_SHADOW,
                filter: w.gold ? GOLD_SHADOW : undefined,
                opacity: p,
                transform: `scale(${1.4 - 0.4 * p})`,
              }}
            >
              <span style={w.gold ? GOLD : undefined}>{w.t}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 5. Result + price sticker.
const Result: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const lines = ["SMOOTH FOR WEEKS.", "COMFORTABLE EVERY DAY."];
  const price = prog(frame, 16, 12, back);
  const w = 400;
  return (
    <AbsoluteFill style={{ opacity: useExit(frames) }}>
      <Scrim where="bottom" strength={0.55} />
      <Scrim where="top" strength={0.7} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        {lines.map((t, i) => {
          const p = prog(frame, i * 7, 10);
          return (
            <div
              key={t}
              style={{
                fontFamily: GILROY,
                fontWeight: 800,
                fontSize: 72,
                lineHeight: 1.18,
                color: "#fff",
                textShadow: WHITE_SHADOW,
                opacity: p,
                transform: `translateY(${36 * (1 - p)}px)`,
              }}
            >
              {t}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380 }}>
        <Img
          src={STICKERS.price}
          style={{
            width: w,
            height: (w * 447) / 432,
            opacity: price,
            transform: `scale(${0.6 + 0.4 * price})`,
            filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.6))",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 6. READY TO BOOK? then SEND US A DM — both stickers, held to the end.
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = prog(frame, 0, 10);
  const dm = prog(frame, 26, 12, back);
  const pulse = frame > 40 ? 1 + 0.035 * Math.sin(((frame - 40) / FPS) * Math.PI * 2 * 1.03) : 1;
  const rw = 800;
  const dw = 720;
  return (
    <AbsoluteFill>
      <Scrim where="bottom" strength={0.75 * ready} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 360, gap: 46 }}>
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
        <Img
          src={STICKERS.dm}
          style={{
            width: dw,
            height: (dw * 209) / 554,
            opacity: dm,
            transform: `scale(${(0.5 + 0.5 * dm) * pulse})`,
            filter: "drop-shadow(0 8px 22px rgba(0,0,0,0.6))",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Section: React.FC<{ span: readonly [number, number]; children: (frames: number) => React.ReactNode }> = ({ span, children }) => {
  const from = f(span[0]);
  const frames = f(span[1]) - from;
  return (
    <Sequence from={from} durationInFrames={frames} layout="none">
      {children(frames)}
    </Sequence>
  );
};

export const AD_DURATION = DURATION;

export const ManzilianAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <WaxKiwiReel endFade={0.35} />
      <Section span={T.hook}>{(n) => <Hook frames={n} />}</Section>
      <Section span={T.title}>{(n) => <Title frames={n} />}</Section>
      <Section span={T.about}>{(n) => <About frames={n} />}</Section>
      <Section span={T.usp1}>{(n) => <Usp frames={n} items={["PRIVATE STUDIO", "DISCREET. RESPECTFUL.\nNO JUDGMENT."]} />}</Section>
      <Section span={T.usp2}>{(n) => <Usp frames={n} items={["PROFESSIONAL HARD WAX", "SINGLE-USE SUPPLIES"]} />}</Section>
      <Section span={T.privacy}>{(n) => <Privacy frames={n} />}</Section>
      <Section span={T.result}>{(n) => <Result frames={n} />}</Section>
      <Section span={T.cta}>{() => <Cta />}</Section>
      <Sequence from={f(T.about[0])} layout="none">
        <Location />
      </Sequence>
    </AbsoluteFill>
  );
};
