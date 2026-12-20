import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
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
import { SFX, MUSIC2, VOICE2, TOMATO, CHUNKS2 } from "../components/assets";

// New-Year blitz, two episodes. Everything that varies (cuts, captions,
// cards, cues) comes from a timeline JSON built by
// scripts/viktoria_blitz2_edl.py; this file only draws it.
//
// Client rules for this version: the footage keeps its original look (no
// grading, no vignette), B&W inserts are a plain desaturation matching the
// reference fragment in the source, zooms stay within 5 %, and no text may
// cover a face.

type Framing = "wide" | "grey" | "black" | "mid";
type Shot = {
  from: number;
  dur: number;
  chunk: string;
  src: number;
  framing: Framing;
  bw: boolean;
  punch: boolean;
  zoomTo?: number;
};
type Clip = { from: number; dur: number; src: number };
type Word = { text: string; at: number; em: boolean };
type Caption = { from: number; dur: number; bts: boolean; words: Word[] };
type Question = {
  from: number;
  dur: number;
  until: number;
  n: number;
  text: string;
  chip: string;
};
type Span = { from: number; dur: number; label?: string };
type Cue = { at: number; name: keyof typeof SFX; vol: number };

export type EpisodeTimeline = {
  part: 1 | 2;
  duration: number;
  totalQuestions: number;
  shots: Shot[];
  voice: Clip[];
  captions: Caption[];
  questions: Question[];
  bts: Span[];
  sfx: Cue[];
  tomato: Span | null;
  title: Span;
  ps: Span | null;
  finale: Span & { kind: "continue" | "end"; draw?: number; drawDur?: number };
  kisses: Span | null;
  musicDuck: Span[];
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const TEXT_SHADOW = "0 3px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.35)";

// ---------- footage ----------

// Gentle framings only: the client asked for both people to stay fully in
// frame. Anchors are the speakers' chests, so heads never crop.
const FRAMES: Record<Framing, { scale: number; x: number; y: number }> = {
  wide: { scale: 1.0, x: 0.5, y: 0.5 },
  mid: { scale: 1.025, x: 0.5, y: 0.55 },
  grey: { scale: 1.045, x: 0.3, y: 0.55 },
  black: { scale: 1.045, x: 0.7, y: 0.55 },
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const f = FRAMES[shot.framing];
  const drift = interpolate(
    frame,
    [0, shot.dur],
    [0, shot.zoomTo ?? 0.008],
    clamp,
  );
  const punch = shot.punch
    ? interpolate(frame, [0, 8], [0.015, 0], { ...clamp, easing: ease })
    : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.black }}>
      <AbsoluteFill
        style={{
          transform: `scale(${f.scale + drift + punch})`,
          transformOrigin: `${f.x * 100}% ${f.y * 100}%`,
          // the reference B&W fragment is a plain luma desaturation
          filter: shot.bw ? "grayscale(1)" : undefined,
        }}
      >
        <Video
          src={CHUNKS2[shot.chunk as keyof typeof CHUNKS2]}
          trimBefore={Math.round(shot.src * 30)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- snow ----------

const Snow: React.FC<{ dur: number; count?: number }> = ({
  dur,
  count = 46,
}) => {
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

const Title: React.FC<{ dur: number; part: 1 | 2; pill?: string }> = ({
  dur,
  part,
  pill = C.pink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inA = spring({ frame, fps, config: { damping: 200 } });
  const inB = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const inC = spring({
    frame: frame - 12,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const tagIn = spring({ frame: frame - 18, fps, config: { damping: 16 } });
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* above the heads */}
      <div
        style={{
          position: "absolute",
          top: 250,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 9,
            color: C.yellow,
            textShadow: TEXT_SHADOW,
            opacity: inA,
            transform: `translateY(${(1 - inA) * 30}px)`,
          }}
        >
          2027 · НОВОРІЧНИЙ ВИПУСК
        </div>
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 128,
            lineHeight: 0.92,
            letterSpacing: -4,
            color: C.milk,
            marginTop: 22,
            textShadow: TEXT_SHADOW,
            opacity: inB,
            transform: `translateY(${(1 - inB) * 50}px)`,
          }}
        >
          НОВОРІЧНИЙ
          <br />
          БЛІЦ
        </div>
      </div>
      {/* at chest height, below the faces */}
      <div
        style={{
          position: "absolute",
          top: 985,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 30px",
            backgroundColor: pill,
            borderRadius: 60,
            transform: `scale(${inC}) rotate(-2deg)`,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          }}
        >
          <span
            style={{
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 38,
              color: C.black,
            }}
          >
            ЧАСТИНА {part}
          </span>
          <span
            style={{
              fontFamily: INTER,
              fontWeight: 400,
              fontSize: 38,
              color: C.brown,
            }}
          >
            |
          </span>
          <span
            style={{
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 38,
              color: C.black,
            }}
          >
            SMM
          </span>
          <span
            style={{
              fontFamily: INTER,
              fontWeight: 400,
              fontStyle: "italic",
              fontSize: 34,
              color: C.brown,
            }}
          >
            vs
          </span>
          <span
            style={{
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 38,
              color: C.black,
            }}
          >
            ТАРГЕТОЛОГ
          </span>
        </div>
      </div>
      <RoleTag x={90} y={1185} text="SMM" progress={tagIn} />
      <RoleTag x={560} y={1185} text="ТАРГЕТОЛОГ" progress={tagIn} />
    </AbsoluteFill>
  );
};

// Same face and colour as the title, no plate.
const RoleTag: React.FC<{
  x: number;
  y: number;
  text: string;
  progress: number;
}> = ({ x, y, text, progress }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: INTER,
      fontWeight: 900,
      fontSize: 66,
      letterSpacing: -1,
      color: C.milk,
      textShadow: TEXT_SHADOW,
      opacity: progress,
      transform: `translateY(${(1 - progress) * 20}px)`,
    }}
  >
    {text}
  </div>
);

// ---------- question card + chip + progress ----------

const QuestionCard: React.FC<{ q: Question; total: number }> = ({
  q,
  total,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const exit = interpolate(frame, [q.dur - 8, q.dur], [0, 1], {
    ...clamp,
    easing: ease,
  });
  const words = q.text.split(" ");
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 30,
          left: 70,
          right: 70,
          padding: "30px 38px 36px",
          backgroundColor: C.milk,
          borderRadius: 28,
          boxShadow: "0 24px 60px rgba(40,20,10,0.35)",
          transform: `translateY(${(1 - enter) * -60 - exit * 40}px) scale(${0.94 + enter * 0.06 - exit * 0.05})`,
          opacity: Math.min(enter, 1 - exit),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              backgroundColor: C.pink,
              color: C.black,
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 26,
              letterSpacing: 4,
              padding: "8px 18px",
              borderRadius: 8,
            }}
          >
            ПИТАННЯ {String(q.n).padStart(2, "0")}
          </div>
          <div
            style={{
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: 26,
              color: C.brown,
              letterSpacing: 2,
            }}
          >
            {String(q.n).padStart(2, "0")}/{total}
          </div>
        </div>
        <div
          style={{
            marginTop: 20,
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 56,
            lineHeight: 1.0,
            letterSpacing: -1.5,
            color: C.brown,
            textTransform: "uppercase",
          }}
        >
          {words.map((w, i) => {
            const p = interpolate(frame, [4 + i * 2.5, 12 + i * 2.5], [0, 1], {
              ...clamp,
              easing: ease,
            });
            const isOr = w.toLowerCase() === "чи";
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: 14,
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

const Chip: React.FC<{ q: Question; dur: number; hide: Span[] }> = ({
  q,
  dur,
  hide,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  const abs = q.from + q.dur + frame;
  if (hide.some((b) => abs >= b.from - 4 && abs < b.from + b.dur + 4))
    return null;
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

const Progress: React.FC<{ qs: Question[]; total: number }> = ({
  qs,
  total,
}) => {
  const frame = useCurrentFrame();
  if (!qs.length) return null;
  const done = qs.filter((q) => q.from <= frame).length + (qs[0].n - 1);
  const first = qs[0].from;
  const last = qs[qs.length - 1].until;
  const vis = interpolate(
    frame,
    [first, first + 10, last - 10, last],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top - 30,
        left: 70,
        right: 70,
        display: "flex",
        gap: 8,
        opacity: vis,
      }}
    >
      {Array.from({ length: total }, (_, i) => (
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
        top: 1330,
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
          const color = c.bts
            ? spoken
              ? C.black
              : "rgba(2,3,1,0.45)"
            : w.em
              ? C.yellow
              : spoken
                ? C.white
                : "rgba(255,255,255,0.55)";
          const pop = w.em
            ? interpolate(frame, [w.at, w.at + 5], [1.18, 1], clamp)
            : 1;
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
                color,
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

const BtsStamp: React.FC<{ dur: number; label?: string }> = ({
  dur,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const out = interpolate(frame, [dur - 5, dur], [1, 0], clamp);
  const on = Math.floor(frame / 15) % 2 === 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 30,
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
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 42,
          right: 90,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 30,
          color: C.milk,
          letterSpacing: 3,
          textShadow: TEXT_SHADOW,
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: C.milk,
            opacity: on ? 1 : 0.2,
          }}
        />
        REC
      </div>
    </AbsoluteFill>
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
          <div
            style={{
              width: 892,
              height: 634,
              overflow: "hidden",
              borderRadius: 4,
            }}
          >
            <Video
              src={TOMATO}
              objectFit="cover"
              style={{ width: "100%", height: "100%" }}
            />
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

// ---------- endings ----------

const EndFade: React.FC<{ dur: number; len?: number }> = ({
  dur,
  len = 10,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - len, dur], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.black, opacity: o }} />;
};

// Part 1: cinematic bars close in, "ДАЛІ БУДЕ…" types itself out.
const ContinueEnding: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const bars = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: ease });
  const text = "ДАЛІ БУДЕ…";
  const shown = Math.floor(
    interpolate(frame, [14, 14 + text.length * 3], [0, text.length], clamp),
  );
  const sub = interpolate(
    frame,
    [14 + text.length * 3 + 6, 14 + text.length * 3 + 18],
    [0, 1],
    clamp,
  );
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 300 * bars,
          backgroundColor: C.black,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 300 * bars,
          backgroundColor: C.black,
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            position: "relative",
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1,
            letterSpacing: -2,
            color: C.milk,
            textShadow: TEXT_SHADOW,
          }}
        >
          {text.slice(0, shown)}
          <span
            style={{
              display: "inline-block",
              width: 0,
              opacity:
                Math.floor(frame / 8) % 2 === 0 && shown < text.length ? 1 : 0,
            }}
          >
            |
          </span>
          <span style={{ opacity: 0 }}>{text.slice(shown)}</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: 960 + 52 + 24,
        }}
      >
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 6,
            color: C.yellow,
            opacity: sub,
            textShadow: TEXT_SHADOW,
          }}
        >
          ЧАСТИНА 2 — СКОРО
        </div>
      </AbsoluteFill>
      <EndFade dur={dur} len={14} />
    </AbsoluteFill>
  );
};

// Part 2: she writes "The End" in the air; the letters draw themselves.
const TheEnd: React.FC<{ dur: number; draw: number; drawDur: number }> = ({
  dur,
  draw,
  drawDur,
}) => {
  const frame = useCurrentFrame();
  const L = 2600;
  const p = interpolate(frame, [draw, draw + drawDur], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.sin),
  });
  const fill = interpolate(
    frame,
    [draw + drawDur - 6, draw + drawDur + 10],
    [0, 1],
    clamp,
  );
  const glow = interpolate(
    frame,
    [draw + drawDur, draw + drawDur + 8, draw + drawDur + 30],
    [0, 1, 0.55],
    clamp,
  );
  const settle = interpolate(
    frame,
    [draw + drawDur, draw + drawDur + 24],
    [1, 1.05],
    { ...clamp, easing: ease },
  );
  const line = interpolate(
    frame,
    [draw + drawDur + 4, draw + drawDur + 22],
    [0, 1],
    { ...clamp, easing: ease },
  );
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <svg
          width={980}
          height={300}
          viewBox="0 0 980 300"
          style={{
            transform: `scale(${settle}) rotate(-4deg)`,
            filter: `drop-shadow(0 0 ${22 * glow}px rgba(255,254,195,0.95))`,
            overflow: "visible",
          }}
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
    </AbsoluteFill>
  );
};

const Kisses: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - 4,
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  return (
    <AbsoluteFill>
      <Snow dur={dur + 30} />
      <div
        style={{
          position: "absolute",
          top: 300,
          width: "100%",
          textAlign: "center",
          transform: `scale(${s})`,
        }}
      >
        <div
          style={{
            fontFamily: INTER,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 9,
            color: C.yellow,
            textShadow: TEXT_SHADOW,
          }}
        >
          ДО ЗУСТРІЧІ У 2027
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 112,
            lineHeight: 0.95,
            letterSpacing: -3,
            color: C.milk,
            textShadow: TEXT_SHADOW,
          }}
        >
          З НОВИМ
          <br />
          РОКОМ!
        </div>
      </div>
      <EndFade dur={dur} len={18} />
    </AbsoluteFill>
  );
};

const PsTag: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - 4,
    fps,
    config: { damping: 10, stiffness: 180 },
  });
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top + 30,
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
  );
};

const Whip: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3, 8], [0, 0.7, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.milk, opacity: o }} />;
};

// ---------- main ----------

export const BlitzEpisode: React.FC<{ tl: EpisodeTimeline }> = ({ tl: T }) => {
  const [handle] = React.useState(() => delayRender("Inter fonts"));
  React.useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  const hide = [
    ...T.bts,
    ...(T.tomato ? [T.tomato] : []),
    ...(T.ps ? [T.ps] : []),
    T.finale,
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {T.shots.map((s, i) => (
        <Sequence
          key={`s${i}`}
          from={s.from}
          durationInFrames={s.dur}
          premountFor={30}
        >
          <ShotView shot={s} />
        </Sequence>
      ))}

      {T.questions.map((q) => (
        <Sequence key={`w${q.n}`} from={q.from - 3} durationInFrames={10}>
          <Whip />
        </Sequence>
      ))}

      <Sequence from={T.title.from} durationInFrames={T.title.dur}>
        <Snow dur={T.title.dur} />
        <Title dur={T.title.dur} part={T.part} />
      </Sequence>

      {T.bts.map((b, i) => (
        <Sequence key={`b${i}`} from={b.from} durationInFrames={b.dur}>
          <BtsStamp dur={b.dur} label={b.label} />
        </Sequence>
      ))}

      <Progress qs={T.questions} total={T.totalQuestions} />
      {T.questions.map((q) => (
        <React.Fragment key={`q${q.n}`}>
          <Sequence from={q.from} durationInFrames={q.dur}>
            <QuestionCard q={q} total={T.totalQuestions} />
          </Sequence>
          <Sequence
            from={q.from + q.dur}
            durationInFrames={Math.max(1, q.until - q.from - q.dur)}
          >
            <Chip
              q={q}
              dur={Math.max(1, q.until - q.from - q.dur)}
              hide={hide}
            />
          </Sequence>
        </React.Fragment>
      ))}

      {T.ps ? (
        <Sequence from={T.ps.from} durationInFrames={T.ps.dur}>
          <PsTag />
        </Sequence>
      ) : null}

      {T.captions.map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.dur}>
          <CaptionView c={c} />
        </Sequence>
      ))}

      {T.tomato ? (
        <Sequence from={T.tomato.from} durationInFrames={T.tomato.dur}>
          <TomatoInsert dur={T.tomato.dur} />
        </Sequence>
      ) : null}

      <Sequence from={T.finale.from} durationInFrames={T.finale.dur}>
        {T.finale.kind === "continue" ? (
          <ContinueEnding dur={T.finale.dur} />
        ) : (
          <TheEnd
            dur={T.finale.dur}
            draw={T.finale.draw ?? 0}
            drawDur={T.finale.drawDur ?? 60}
          />
        )}
      </Sequence>
      {T.kisses ? (
        <Sequence from={T.kisses.from} durationInFrames={T.kisses.dur}>
          <Kisses dur={T.kisses.dur} />
        </Sequence>
      ) : null}

      {/* audio */}
      {T.voice.map((v, i) => (
        <Sequence key={`v${i}`} from={v.from} durationInFrames={v.dur}>
          <Audio
            src={VOICE2[T.part]}
            trimBefore={Math.round(v.src * 30)}
            volume={(f) =>
              interpolate(f, [0, 2, v.dur - 2, v.dur], [0, 1, 1, 0], clamp)
            }
          />
        </Sequence>
      ))}
      {T.tomato ? (
        <Sequence from={T.tomato.from} durationInFrames={T.tomato.dur}>
          <Audio src={TOMATO} volume={() => 0.9} />
        </Sequence>
      ) : null}
      {T.sfx.map((s, i) => (
        <Sequence key={`x${i}`} from={s.at} durationInFrames={90}>
          <Audio src={SFX[s.name]} volume={() => s.vol} />
        </Sequence>
      ))}
      <Audio src={MUSIC2[T.part]} volume={(f) => musicVolume(T, f)} />
    </AbsoluteFill>
  );
};

// Very quiet bed under speech (client asked for quieter than v1); it lifts
// where nobody talks — title, card whooshes, finale — and fades at the end.
function musicVolume(T: EpisodeTimeline, f: number): number {
  const base = 0.065;
  let v = base;
  for (const d of T.musicDuck) {
    if (f >= d.from - 10 && f <= d.from + d.dur + 10) {
      v = Math.max(
        v,
        interpolate(
          f,
          [d.from - 10, d.from, d.from + d.dur, d.from + d.dur + 10],
          [base, 0.2, 0.2, base],
          clamp,
        ),
      );
    }
  }
  return v * interpolate(f, [T.duration - 40, T.duration], [1, 0], clamp);
}

// Reels cover: one frame from the video with the opening title, settled (no animation).
export const BlitzCover: React.FC<{ part: 1 | 2; photo: string }> = ({
  part,
  photo,
}) => {
  const [handle] = React.useState(() => delayRender("Inter fonts"));
  React.useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Img
        src={photo}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Sequence from={-200} durationInFrames={2000}>
        <Snow dur={2000} />
      </Sequence>
      <Sequence from={-60} durationInFrames={2000}>
        <Title dur={2000} part={part} pill={C.yellow} />
      </Sequence>
    </AbsoluteFill>
  );
};
