import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { STICKERS } from "../components/assets";
import { BEBAS, GILROY } from "../components/fonts";
import { Grade, MUSIC, SHOTS, VOICE } from "./shots.gen";

// MANZILIAN — expert video (~47 s). One voice track (on-camera hook + talk,
// then the voiceover) cleaned and levelled to the same loudness; every shot is
// cut to that track. Subtitles are the spoken words, verbatim.

export const FPS = 30;
export const EXPERT_DURATION = 1370;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const back = Easing.out(Easing.back(1.7));
const prog = (frame: number, start: number, len: number, easing = out) =>
  interpolate(frame, [start, start + len], [0, 1], { ...clamp, easing });

const TEXT_SHADOW = "0 3px 14px rgba(0,0,0,0.75), 0 1px 4px rgba(0,0,0,0.7)";
const GOLD: React.CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #FFF1B8 0%, #F2C766 38%, #B47A25 68%, #F6D27A 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const GOLD_SHADOW = "drop-shadow(0 3px 8px rgba(0,0,0,0.75)) drop-shadow(0 1px 2px rgba(0,0,0,0.6))";

// Natural grade: only lift what was shot dark, keep skin and white interior true.
const GRADE: Record<Grade, string> = {
  cam: "brightness(1.03) contrast(1.04) saturate(1.04)",
  bright: "contrast(1.03) saturate(1.04)",
  moody: "brightness(1.32) contrast(1.0) saturate(1.04)",
  dark: "brightness(1.8) contrast(0.94) saturate(1.0)",
  wax: "brightness(1.2) contrast(1.02) saturate(1.08)",
  final: "brightness(1.03) contrast(1.03) saturate(1.04)",
};

// Zoom per on-camera piece: jump cuts alternate framing so they read as intentional.
const CAM_ZOOM = [1.04, 1.14, 1.06, 1.08];
const XF = 6; // B-roll crossfade, frames
const TAIL = 9;

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const s = SHOTS[i];
  const cam = s.grade === "cam";
  const len = s.dur + (i < SHOTS.length - 1 ? TAIL : 0);
  const zoom = cam
    ? CAM_ZOOM[i] + (i === 0 ? 0.04 * prog(frame, 0, s.dur, Easing.inOut(Easing.quad)) : 0)
    : s.grade === "final"
      ? 1 // final shot with the legs stays at its original framing
      : 1.0 + 0.06 * (frame / len);
  const fadeIn = cam || i === 0 || s.grade === "final" ? 1 : prog(frame, 0, XF, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ opacity: fadeIn, overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: cam ? "50% 22%" : "50% 45%", filter: GRADE[s.grade] }}>
        <Video src={s.src} style={{ width: "100%", height: "100%" }} objectFit="cover" muted />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- subtitles (seconds on the output timeline; gold = accent word) ----------
type Cue = { t: [number, number]; text: string; gold?: string[] };
const CUES_CAM: Cue[] = [
  { t: [1.36, 2.36], text: "Men of Edmonton,", gold: ["Edmonton,"] },
  { t: [2.45, 4.12], text: "nervous about the first Manzilian?", gold: ["Manzilian?"] },
  { t: [4.2, 4.95], text: "Let's talk!" },
  { t: [5.15, 5.7], text: "Maybe you've heard" },
  { t: [5.7, 6.95], text: "that waxing is painful,", gold: ["painful,"] },
  { t: [7.15, 8.16], text: "or maybe you've had" },
  { t: [8.16, 9.75], text: "an uncomfortable experience." },
  { t: [9.88, 10.7], text: "I understand." },
];
// Voiceover cues (timed on the first cut), shifted to the new hook/talk length.
const VO_SHIFT = -1.07;
const CUES_VO: Cue[] = [
  { t: [11.9, 12.87], text: "Many of my clients" },
  { t: [12.87, 14.09], text: "tell me the experience" },
  { t: [14.09, 15.55], text: "was much easier", gold: ["easier"] },
  { t: [15.55, 16.7], text: "than they expected." },
  { t: [16.8, 17.93], text: "At my private studio," },
  { t: [17.93, 18.75], text: "your privacy", gold: ["privacy"] },
  { t: [18.75, 20.12], text: "always comes first." },
  { t: [20.17, 20.99], text: "You'll be covered" },
  { t: [20.99, 21.77], text: "with a towel", gold: ["towel"] },
  { t: [21.77, 22.99], text: "throughout the appointment" },
  { t: [22.99, 24.31], text: "and only the area" },
  { t: [24.31, 25.21], text: "I'm working on" },
  { t: [25.21, 26.3], text: "will be uncovered." },
  { t: [26.4, 28.05], text: "I'll explain each step", gold: ["each", "step"] },
  { t: [28.05, 28.95], text: "before we begin," },
  { t: [28.95, 30.41], text: "so you always know" },
  { t: [30.41, 31.3], text: "what's happening." },
  { t: [31.4, 32.41], text: "I use professional" },
  { t: [32.41, 33.12], text: "hard wax,", gold: ["hard", "wax,"] },
  { t: [33.12, 34.4], text: "disposable materials" },
  { t: [34.43, 35.8], text: "and gentle technique.", gold: ["gentle"] },
  { t: [35.92, 36.64], text: "Ready to try" },
  { t: [36.64, 37.75], text: "your first Manzilian?", gold: ["Manzilian?"] },
  { t: [37.85, 38.67], text: "Book your appointment" },
  { t: [38.67, 40.23], text: "at The Spatula Wax Studio", gold: ["Spatula", "Wax", "Studio"] },
  { t: [40.23, 41.3], text: "in Edmonton." },
  { t: [41.55, 43.15], text: "Let's make your first visit" },
  { t: [43.15, 44.1], text: "a good one.", gold: ["good", "one."] },
];
// The pause between "was" and "much" was removed: later times move up by PAUSE_CUT.
const PAUSE_AT = 14.6;
const PAUSE_CUT = -0.33;
const shift = (t: number) => t + VO_SHIFT + (t >= PAUSE_AT ? PAUSE_CUT : 0);
const CUES: Cue[] = [...CUES_CAM, ...CUES_VO.map((c) => ({ ...c, t: [shift(c.t[0]), shift(c.t[1])] as [number, number] }))];

const Subtitle: React.FC<{ cue: Cue; frames: number }> = ({ cue, frames }) => {
  const frame = useCurrentFrame();
  const words = cue.text.split(" ");
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  const inP = prog(frame, 0, 4);
  const outP = interpolate(frame, [frames - 3, frames], [1, 0], clamp);
  let acc = 0;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1190 }}>
      <div
        style={{
          maxWidth: 900,
          textAlign: "center",
          fontFamily: GILROY,
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.14,
          letterSpacing: 0.3,
          color: "#fff",
          opacity: inP * outP,
          transform: `translateY(${10 * (1 - inP)}px)`,
        }}
      >
        {words.map((w, k) => {
          // each word lights up when (approximately) spoken
          const at = (acc / total) * frames * 0.85;
          acc += w.length + 1;
          const lit = prog(frame, at, 3);
          const gold = cue.gold?.includes(w);
          return (
            <span key={k} style={{ display: "inline-block", marginRight: k < words.length - 1 ? 16 : 0, opacity: 0.6 + 0.4 * lit }}>
              <span style={gold ? { ...GOLD, filter: GOLD_SHADOW } : { textShadow: TEXT_SHADOW }}>{w}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- hook accent (during the turn, before the first word) ----------
const HookAccent: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const a = prog(frame, 0, 9, back);
  const b = prog(frame, 6, 10);
  const exit = interpolate(frame, [frames - 6, frames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1080, opacity: 1 - exit }}>
      <div
        style={{
          fontFamily: BEBAS,
          fontSize: 170,
          lineHeight: 0.9,
          letterSpacing: 4,
          ...GOLD,
          filter: GOLD_SHADOW,
          transform: `scale(${0.7 + 0.3 * a}) translateY(${-20 * exit}px)`,
          opacity: Math.min(1, a * 1.4),
        }}
      >
        FIRST TIME?
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: GILROY,
          fontWeight: 600,
          fontStyle: "italic",
          fontSize: 40,
          letterSpacing: 2,
          color: "#fff",
          textShadow: TEXT_SHADOW,
          opacity: b,
          transform: `translateY(${14 * (1 - b)}px)`,
        }}
      >
        Manzilian waxing for men
      </div>
    </AbsoluteFill>
  );
};

// ---------- final: location on top + own CTA sticker ----------
const Location: React.FC = () => {
  const frame = useCurrentFrame();
  const p = prog(frame, 0, 12, back);
  const q = prog(frame, 6, 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(0,0,0,0) 70%, rgba(0,0,0,${0.28 * prog(frame, 0, 12)}) 100%)` }} />
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: prog(frame, 0, 6), transform: `translateY(${-30 * (1 - p)}px)` }}>
          <Img src={STICKERS.pin} style={{ height: 76, width: (76 * 484) / 711, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.6))" }} />
          <div style={{ fontFamily: BEBAS, fontSize: 72, letterSpacing: 8, color: "#fff", textShadow: TEXT_SHADOW, lineHeight: 1, paddingTop: 6 }}>
            EDMONTON
          </div>
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: GILROY,
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: 34,
            letterSpacing: 1.5,
            color: "#fff",
            textShadow: TEXT_SHADOW,
            opacity: q,
            transform: `translateY(${-10 * (1 - q)}px)`,
          }}
        >
          The Spatula Wax Studio
        </div>
      </div>
    </AbsoluteFill>
  );
};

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
  const a = prog(frame, 0, 12, back);
  const b = prog(frame, 7, 12, back);
  const pulse = 1 + 0.025 * Math.sin(Math.max(0, frame - 20) / 5);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1150 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: "rotate(-2deg)" }}>
        <div
          style={{
            background: "rgba(255,255,255,0.96)",
            borderRadius: 26,
            padding: "22px 40px 20px",
            fontFamily: GILROY,
            fontWeight: 900,
            fontSize: 50,
            letterSpacing: 0.5,
            color: "#141414",
            boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
            opacity: Math.min(1, a * 1.5),
            transform: `scale(${0.6 + 0.4 * a})`,
          }}
        >
          Have more questions?
        </div>
        <div
          style={{
            marginTop: -6,
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: "linear-gradient(180deg, #FFF1B8 0%, #F2C766 40%, #C88E33 100%)",
            borderRadius: 999,
            padding: "18px 40px 16px",
            fontFamily: GILROY,
            fontWeight: 800,
            fontSize: 42,
            letterSpacing: 1.5,
            color: "#1A1206",
            boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
            opacity: Math.min(1, b * 1.5),
            transform: `rotate(3deg) scale(${(0.6 + 0.4 * b) * pulse})`,
          }}
        >
          <ChatIcon size={46} />
          SEND ME A MESSAGE
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ManzilianExpert: React.FC = () => {
  const frame = useCurrentFrame();
  const FINAL = SHOTS[SHOTS.length - 1].from;
  const CTA_AT = f(shift(44.1));
  const musicVol = interpolate(frame, [0, 10, EXPERT_DURATION - 45, EXPERT_DURATION], [0, 1, 1, 0], clamp) * 0.025;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={i < SHOTS.length - 1 ? s.dur + TAIL : EXPERT_DURATION - s.from}>
          <Shot i={i} />
        </Sequence>
      ))}
      {/* soft lower gradient only where subtitles sit */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.22) 66%, rgba(0,0,0,0.22) 74%, rgba(0,0,0,0) 86%)" }} />
      <Sequence from={0} durationInFrames={f(1.33)}>
        <HookAccent frames={f(1.33)} />
      </Sequence>
      {CUES.map((c, i) => (
        <Sequence key={i} from={f(c.t[0])} durationInFrames={f(c.t[1]) - f(c.t[0])}>
          <Subtitle cue={c} frames={f(c.t[1]) - f(c.t[0])} />
        </Sequence>
      ))}
      <Sequence from={FINAL}>
        <Location />
      </Sequence>
      <Sequence from={CTA_AT}>
        <Cta />
      </Sequence>
      <Audio src={VOICE} />
      <Audio src={MUSIC} volume={musicVol} />
    </AbsoluteFill>
  );
};
