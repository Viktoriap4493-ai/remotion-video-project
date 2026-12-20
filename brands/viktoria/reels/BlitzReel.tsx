import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { C, SAFE } from "../components/tokens";
import { INTER, fontsLoaded } from "../components/fonts";
import { CHUNKS, SFX, MUSIC, VOICE, TOMATO } from "../components/assets";
import TL from "./blitz-timeline.json";

// New-Year blitz: targetologist × SMM. Every cut, caption and cue comes from
// blitz-timeline.json, which scripts/viktoria_blitz_edl.py builds from the
// transcript; this file only draws it.

type Framing = "wide" | "grey" | "black" | "mid";
type Shot = { from: number; dur: number; chunk: string; src: number; framing: Framing; bw: boolean; punch: boolean };
type Clip = { from: number; dur: number; src: number };
type Word = { text: string; at: number; em: boolean };
type Caption = { from: number; dur: number; bts: boolean; words: Word[] };
type Question = { from: number; dur: number; until: number; n: number; text: string; chip: string };
type Span = { from: number; dur: number; label?: string };
type Cue = { at: number; name: keyof typeof SFX; vol: number };

const T = TL as unknown as {
  duration: number;
  shots: Shot[];
  voice: Clip[];
  captions: Caption[];
  questions: Question[];
  bts: Span[];
  sfx: Cue[];
  tomato: Span;
  title: Span;
  zn: Span & { draw: number; drawDur: number };
  ps: Span;
  musicDuck: Span[];
};

export const BLITZ_DURATION = T.duration;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ---------- footage ----------

// Face anchors in the frame (fraction of width/height) for the two speakers.
const FRAMES: Record<Framing, { scale: number; x: number; y: number }> = {
  wide: { scale: 1.0, x: 0.5, y: 0.5 },
  mid: { scale: 1.1, x: 0.5, y: 0.47 },
  grey: { scale: 1.2, x: 0.24, y: 0.44 },
  black: { scale: 1.2, x: 0.76, y: 0.42 },
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const f = FRAMES[shot.framing];
  const drift = interpolate(frame, [0, shot.dur], [0, 0.025], clamp);
  const punch = shot.punch ? interpolate(frame, [0, 7], [0.06, 0], { ...clamp, easing: ease }) : 0;
  const scale = f.scale + drift + punch;
  const filter = shot.bw
    ? "grayscale(1) contrast(1.22) brightness(1.04)"
    : "contrast(1.07) saturate(1.1) brightness(1.03) sepia(0.06)";
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.black }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          transformOrigin: `${f.x * 100}% ${f.y * 100}%`,
          filter,
        }}
      >
        <Video
          src={CHUNKS[shot.chunk as keyof typeof CHUNKS]}
          trimBefore={Math.round(shot.src * 30)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Soft warm vignette for colour shots, heavier one plus grain for B&W.
const Vignette: React.FC<{ strong?: boolean }> = ({ strong }) => (
  <AbsoluteFill
    style={{
      background: strong
        ? "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)"
        : "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,20,10,0.28) 100%)",
    }}
  />
);

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame % 6;
  const dots = Array.from({ length: 140 }, (_, i) => ({
    x: random(`gx${seed}-${i}`) * 1080,
    y: random(`gy${seed}-${i}`) * 1920,
    o: 0.08 + random(`go${seed}-${i}`) * 0.18,
    s: 1 + random(`gs${seed}-${i}`) * 2,
  }));
  return (
    <AbsoluteFill>
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x,
            top: d.y,
            width: d.s,
            height: d.s,
            borderRadius: d.s,
            backgroundColor: i % 2 ? "#fff" : "#000",
            opacity: d.o,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- snow (intro and ending only) ----------

const Snow: React.FC<{ dur: number; count?: number }> = ({ dur, count = 46 }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 15, dur - 15, dur], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      {Array.from({ length: count }, (_, i) => {
        const speed = 1.6 + random(`sp${i}`) * 2.4;
        const size = 5 + random(`sz${i}`) * 10;
        const x0 = random(`sx${i}`) * 1080;
        const y = ((random(`sy${i}`) * 2100 + frame * speed) % 2100) - 90;
        const x = x0 + Math.sin((frame + i * 20) / 30) * 22;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: size,
              backgroundColor: C.milk,
              opacity: 0.55 + random(`so${i}`) * 0.4,
              filter: size > 11 ? "blur(1.5px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- title ----------

const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inA = spring({ frame, fps, config: { damping: 200 } });
  const inB = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const inC = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 160 } });
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  const tagIn = spring({ frame: frame - 18, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ backgroundColor: "rgba(70,43,33,0.38)" }} />
      <div style={{ position: "absolute", top: 360, width: "100%", textAlign: "center" }}>
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 10,
            color: C.yellow,
            opacity: inA,
            transform: `translateY(${(1 - inA) * 30}px)`,
          }}
        >
          2027 · NEW YEAR EDITION
        </div>
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 132,
            lineHeight: 0.92,
            letterSpacing: -4,
            color: C.milk,
            marginTop: 26,
            textShadow: "0 6px 30px rgba(0,0,0,0.35)",
            opacity: inB,
            transform: `translateY(${(1 - inB) * 50}px)`,
          }}
        >
          НОВОРІЧНИЙ
          <br />
          БЛІЦ
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 18,
            marginTop: 36,
            padding: "16px 34px",
            backgroundColor: C.pink,
            borderRadius: 60,
            transform: `scale(${inC}) rotate(-2deg)`,
          }}
        >
          <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 46, color: C.black }}>ТАРГЕТОЛОГ</span>
          <span style={{ fontFamily: INTER, fontWeight: 400, fontStyle: "italic", fontSize: 40, color: C.brown }}>vs</span>
          <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 46, color: C.black }}>SMM</span>
        </div>
      </div>
      {/* role tags over each person */}
      <RoleTag x={170} y={1160} text="SMM" progress={tagIn} />
      <RoleTag x={640} y={1130} text="ТАРГЕТОЛОГ" progress={tagIn} />
    </AbsoluteFill>
  );
};

const RoleTag: React.FC<{ x: number; y: number; text: string; progress: number }> = ({ x, y, text, progress }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      padding: "10px 22px",
      backgroundColor: C.milk,
      color: C.brown,
      fontFamily: INTER,
      fontWeight: 900,
      fontSize: 34,
      letterSpacing: 3,
      borderRadius: 10,
      opacity: progress,
      transform: `translateY(${(1 - progress) * 20}px)`,
      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
    }}
  >
    {text}
  </div>
);

// ---------- question card + chip ----------

const QuestionCard: React.FC<{ q: Question }> = ({ q }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const exit = interpolate(frame, [q.dur - 8, q.dur], [0, 1], { ...clamp, easing: ease });
  const words = q.text.split(" ");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 40,
          left: 70,
          right: 70,
          padding: "34px 40px 40px",
          backgroundColor: C.milk,
          borderRadius: 28,
          boxShadow: "0 24px 60px rgba(40,20,10,0.35)",
          transform: `translateY(${(1 - enter) * -60 - exit * 40}px) scale(${0.94 + enter * 0.06 - exit * 0.05})`,
          opacity: Math.min(enter, 1 - exit),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              backgroundColor: C.pink,
              color: C.black,
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 28,
              letterSpacing: 4,
              padding: "8px 18px",
              borderRadius: 8,
            }}
          >
            ПИТАННЯ {String(q.n).padStart(2, "0")}
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 28, color: C.brown, letterSpacing: 2 }}>
            {String(q.n).padStart(2, "0")}/12
          </div>
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 64,
            lineHeight: 1.0,
            letterSpacing: -1.5,
            color: C.brown,
            textTransform: "uppercase",
          }}
        >
          {words.map((w, i) => {
            const p = interpolate(frame, [4 + i * 2.5, 12 + i * 2.5], [0, 1], { ...clamp, easing: ease });
            const isOr = w.toLowerCase() === "чи";
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: 16,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 24}px)`,
                  fontStyle: isOr ? "italic" : undefined,
                  fontWeight: isOr ? 400 : 900,
                  textTransform: isOr ? "none" : undefined,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ q: Question; dur: number }> = ({ q, dur }) => {
  const frame = useCurrentFrame();
  const abs = q.from + q.dur + frame;
  const hidden = [...T.bts, T.tomato].some((b) => abs >= b.from - 4 && abs < b.from + b.dur + 4);
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  if (hidden) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top + 20,
        left: 70,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: enter * exit,
        transform: `translateX(${(1 - enter) * -30}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: C.brown,
          color: C.yellow,
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 28,
          padding: "10px 16px",
          borderRadius: 10,
        }}
      >
        {String(q.n).padStart(2, "0")}
      </div>
      <div
        style={{
          backgroundColor: C.milk,
          color: C.brown,
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 28,
          padding: "10px 18px",
          borderRadius: 10,
        }}
      >
        {q.chip}
      </div>
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const done = T.questions.filter((q) => q.from <= frame).length;
  const first = T.questions[0].from;
  const last = T.questions[T.questions.length - 1].until;
  const vis = interpolate(frame, [first, first + 10, last - 10, last], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: SAFE.top - 30, left: 70, right: 70, display: "flex", gap: 8, opacity: vis }}>
      {Array.from({ length: 12 }, (_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: 6,
            borderRadius: 3,
            backgroundColor: i < done ? C.milk : "rgba(255,251,241,0.35)",
          }}
        />
      ))}
    </div>
  );
};

// ---------- captions ----------

const CaptionView: React.FC<{ c: Caption }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1300,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 900,
          textAlign: "center",
          padding: "16px 26px 18px",
          backgroundColor: c.bts ? C.milk : C.brown,
          borderRadius: 18,
          transform: `scale(${0.92 + enter * 0.08}) rotate(${c.bts ? -1.5 : 0}deg)`,
          opacity: enter,
          boxShadow: "0 14px 34px rgba(0,0,0,0.28)",
        }}
      >
        {c.words.map((w, i) => {
          const spoken = frame >= w.at;
          const color = c.bts ? C.black : w.em ? C.yellow : spoken ? C.white : "rgba(255,255,255,0.55)";
          const btsColor = spoken ? C.black : "rgba(2,3,1,0.45)";
          const pop = w.em ? interpolate(frame, [w.at, w.at + 5], [1.18, 1], clamp) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 7px",
                fontFamily: INTER,
                fontWeight: w.em ? 900 : 700,
                fontStyle: c.bts ? "italic" : undefined,
                fontSize: w.em ? 54 : 48,
                lineHeight: 1.18,
                color: c.bts ? btsColor : color,
                textTransform: w.em ? "uppercase" : undefined,
                transform: `scale(${spoken ? pop : 1})`,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- behind the scenes ----------

const BtsStamp: React.FC<{ dur: number; label?: string }> = ({ dur, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const out = interpolate(frame, [dur - 5, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Grain />
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 40,
          left: 70,
          transform: `scale(${s}) rotate(-4deg)`,
          transformOrigin: "left center",
        }}
      >
        <div
          style={{
            backgroundColor: C.pink,
            color: C.black,
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 4,
            padding: "12px 24px",
            borderRadius: 8,
          }}
        >
          ЗА КАДРОМ
        </div>
        {label ? (
          <div
            style={{
              marginTop: 14,
              display: "inline-block",
              backgroundColor: C.milk,
              color: C.brown,
              fontFamily: INTER,
              fontWeight: 700,
              fontStyle: "italic",
              fontSize: 32,
              padding: "8px 18px",
              borderRadius: 8,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
      <RecDot />
    </AbsoluteFill>
  );
};

const RecDot: React.FC = () => {
  const frame = useCurrentFrame();
  const on = Math.floor(frame / 15) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top + 50,
        right: 90,
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: 30,
        color: C.milk,
        letterSpacing: 3,
      }}
    >
      <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.milk, opacity: on ? 1 : 0.2 }} />
      REC
    </div>
  );
};

// ---------- tomato insert ----------

const TomatoInsert: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
  const out = interpolate(frame, [dur - 4, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: C.brown, opacity: out }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: 940,
            padding: "24px 24px 110px",
            backgroundColor: C.milk,
            borderRadius: 10,
            transform: `scale(${0.8 + s * 0.2}) rotate(${-3 + s * 1}deg)`,
            boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ width: 892, height: 634, overflow: "hidden", borderRadius: 4 }}>
            <Video src={TOMATO} objectFit="cover" style={{ width: "100%", height: "100%" }} />
          </div>
          <div
            style={{
              marginTop: 26,
              textAlign: "center",
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 60,
              color: C.brown,
              letterSpacing: -1,
            }}
          >
            «Я ТОМАТ»
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- "The End" finale ----------

// She writes "The End" in the air; the letters draw themselves as an outline
// in time with her hand, then fill in and glow.
const ZnFinale: React.FC<{ dur: number; draw: number; drawDur: number }> = ({ dur, draw, drawDur }) => {
  const frame = useCurrentFrame();
  const L = 2600;
  const p = interpolate(frame, [draw, draw + drawDur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const fill = interpolate(frame, [draw + drawDur - 6, draw + drawDur + 10], [0, 1], clamp);
  const glow = interpolate(frame, [draw + drawDur, draw + drawDur + 8, draw + drawDur + 30], [0, 1, 0.55], clamp);
  const settle = interpolate(frame, [draw + drawDur, draw + drawDur + 24], [1, 1.05], { ...clamp, easing: ease });
  const fadeIn = interpolate(frame, [0, 8], [0, 1], clamp);
  const line = interpolate(frame, [draw + drawDur + 4, draw + drawDur + 22], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 100%)" }} />
      <Grain />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}>
        <svg
          width={980}
          height={300}
          viewBox="0 0 980 300"
          style={{ transform: `scale(${settle}) rotate(-4deg)`, filter: `drop-shadow(0 0 ${22 * glow}px rgba(255,254,195,0.95))`, overflow: "visible" }}
        >
          <text
            x={490}
            y={200}
            textAnchor="middle"
            fontFamily={INTER}
            fontWeight={900}
            fontStyle="italic"
            fontSize={210}
            letterSpacing={-6}
            fill={C.milk}
            fillOpacity={fill}
            stroke={C.milk}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - p)}
          >
            The End
          </text>
          <path
            d="M 150 250 C 350 232, 640 236, 840 248"
            stroke={C.yellow}
            strokeWidth={12}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={720}
            strokeDashoffset={720 * (1 - line)}
          />
        </svg>
      </AbsoluteFill>
      <EndFade dur={dur} />
    </AbsoluteFill>
  );
};

const EndFade: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 8, dur], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.black, opacity: o }} />;
};

// ---------- P.S. ----------

const PsTag: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 180 } });
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 40,
          left: 70,
          backgroundColor: C.yellow,
          color: C.brown,
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 44,
          padding: "12px 26px",
          borderRadius: 10,
          transform: `scale(${s}) rotate(-3deg)`,
          transformOrigin: "left center",
        }}
      >
        P.S.
      </div>
      <EndFade dur={dur} />
    </AbsoluteFill>
  );
};

// ---------- whip transition flash ----------

const Whip: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3, 8], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.milk, opacity: o }} />;
};

// ---------- main ----------

export const BlitzReel: React.FC = () => {
  const [handle] = React.useState(() => delayRender("Inter fonts"));
  React.useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {T.shots.map((s, i) => (
        <Sequence key={`s${i}`} from={s.from} durationInFrames={s.dur} premountFor={30}>
          <ShotView shot={s} />
          <Vignette strong={s.bw} />
        </Sequence>
      ))}

      {T.questions.map((q) => (
        <Sequence key={`w${q.n}`} from={q.from - 3} durationInFrames={10}>
          <Whip />
        </Sequence>
      ))}

      <Sequence from={T.title.from} durationInFrames={T.title.dur}>
        <Snow dur={T.title.dur} />
        <Title dur={T.title.dur} />
      </Sequence>

      {T.bts.map((b, i) => (
        <Sequence key={`b${i}`} from={b.from} durationInFrames={b.dur}>
          <BtsStamp dur={b.dur} label={b.label} />
        </Sequence>
      ))}

      <Progress />
      {T.questions.map((q) => (
        <React.Fragment key={`q${q.n}`}>
          <Sequence from={q.from} durationInFrames={q.dur}>
            <QuestionCard q={q} />
          </Sequence>
          <Sequence from={q.from + q.dur} durationInFrames={Math.max(1, q.until - q.from - q.dur)}>
            <Chip q={q} dur={Math.max(1, q.until - q.from - q.dur)} />
          </Sequence>
        </React.Fragment>
      ))}

      {T.captions.map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.dur}>
          <CaptionView c={c} />
        </Sequence>
      ))}

      <Sequence from={T.tomato.from} durationInFrames={T.tomato.dur}>
        <TomatoInsert dur={T.tomato.dur} />
      </Sequence>

      <Sequence from={T.zn.from} durationInFrames={T.zn.dur}>
        <ZnFinale dur={T.zn.dur} draw={T.zn.draw} drawDur={T.zn.drawDur} />
      </Sequence>

      <Sequence from={T.ps.from} durationInFrames={T.ps.dur}>
        <Snow dur={T.ps.dur} count={30} />
        <PsTag dur={T.ps.dur} />
      </Sequence>

      {/* audio */}
      {T.voice.map((v, i) => (
        <Sequence key={`v${i}`} from={v.from} durationInFrames={v.dur}>
          <Audio
            src={VOICE}
            trimBefore={Math.round(v.src * 30)}
            volume={(f) => interpolate(f, [0, 2, v.dur - 2, v.dur], [0, 1, 1, 0], clamp)}
          />
        </Sequence>
      ))}
      <Sequence from={T.tomato.from} durationInFrames={T.tomato.dur}>
        <Audio src={TOMATO} volume={0.9} />
      </Sequence>
      {T.sfx.map((s, i) => (
        <Sequence key={`x${i}`} from={s.at} durationInFrames={90}>
          <Audio src={SFX[s.name]} volume={() => s.vol} />
        </Sequence>
      ))}
      <Audio src={MUSIC} volume={(f) => musicVolume(f)} />
    </AbsoluteFill>
  );
};

// Quiet bed under speech; it lifts a little where nobody talks (title,
// question cards' first beat, finale) and fades out at the very end.
function musicVolume(f: number): number {
  const base = 0.11;
  let v = base;
  for (const d of T.musicDuck) {
    if (f >= d.from - 10 && f <= d.from + d.dur + 10) {
      const up = interpolate(f, [d.from - 10, d.from, d.from + d.dur, d.from + d.dur + 10], [base, 0.26, 0.26, base], clamp);
      v = Math.max(v, up);
    }
  }
  const tail = interpolate(f, [T.duration - 45, T.duration], [1, 0], clamp);
  return v * tail;
}
