import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

// Fonts are bundled locally (public/carpet/fonts, OFL licence) so renders work offline.
const SANS = "CarpetSans";
const SERIF = "CarpetSerif";
loadFont({ family: SANS, url: staticFile("carpet/fonts/Manrope.ttf"), weight: "200 800" });
loadFont({ family: SERIF, url: staticFile("carpet/fonts/PlayfairDisplay-Italic.ttf"), weight: "400 900", style: "italic" });

export const CARPET_FPS = 30;
export const CARPET_DURATION = 990;
// Cut to Imagine Dragons – "Believer" (125 BPM): 1 beat = 0.48 s = 14.4 frames.
// The audio starts 34.74 s into the track so the first chorus hit lands on frame 360.
const BEAT = 14.4;
const B = (k: number) => Math.round(k * BEAT); // frame of beat k
const DROP = B(25); // 360
const T = 8; // transition length in frames

type Trans = "cut" | "whip" | "whipUp" | "zoom" | "flash";
type Shot = {
  clip: string;
  from: number; // seconds into the source clip
  start: number; // frame in the reel
  len: number; // frames
  rate?: number;
  in?: Trans;
  push?: [number, number]; // scale over the shot
  pan?: [number, number]; // x offset in px over the shot
};

const v = (n: string) => staticFile(`carpet/video/c${n}.mp4`);

const SHOTS: Shot[] = [
  { clip: "3555", from: 0.3, start: B(0), len: B(4) - B(0), rate: 0.7, push: [1.18, 1.06] },
  { clip: "3545", from: 0.0, start: B(4), len: B(8) - B(4), rate: 0.8, in: "whip", push: [1.05, 1.15] },
  { clip: "3544", from: 0.3, start: B(8), len: B(11) - B(8), in: "zoom", push: [1.0, 1.08] },
  { clip: "3546", from: 0.0, start: B(11), len: B(13) - B(11), in: "cut", push: [1.12, 1.18] },
  { clip: "3545", from: 5.2, start: B(13), len: B(16) - B(13), in: "cut", push: [1.05, 1.1] },
  { clip: "3544", from: 2.2, start: B(16), len: B(18) - B(16), in: "cut", push: [1.2, 1.25] },
  { clip: "3546", from: 2.3, start: B(18), len: B(21) - B(18), in: "whip", push: [1.04, 1.12] },
  { clip: "3547", from: 0.5, start: B(21), len: B(25) - B(21), rate: 1.4, in: "cut", push: [1.05, 1.3] },
  { clip: "3548", from: 0.0, start: B(25), len: B(29) - B(25), rate: 1.1, in: "flash", push: [1.25, 1.05] },
  { clip: "3550", from: 0.5, start: B(29), len: B(31) - B(29), rate: 1.3, in: "cut", push: [1.05, 1.12] },
  { clip: "3554", from: 1.0, start: B(31), len: B(33) - B(31), rate: 1.2, in: "cut", push: [1.1, 1.05] },
  { clip: "3551", from: 0.0, start: B(33), len: B(36) - B(33), in: "whipUp", push: [1.05, 1.12] },
  { clip: "3552", from: 2.0, start: B(36), len: B(40) - B(36), rate: 1.2, in: "cut", push: [1.02, 1.1] },
  { clip: "3555", from: 3.0, start: B(40), len: B(42) - B(40), rate: 1.3, in: "cut", push: [1.15, 1.08] },
  { clip: "3549", from: 0.0, start: B(42), len: B(46) - B(42), in: "whip", push: [1.0, 1.1] },
  { clip: "3550", from: 4.5, start: B(46), len: B(47) - B(46), rate: 1.3, in: "cut", push: [1.2, 1.1] },
  { clip: "3554", from: 3.0, start: B(47), len: B(49) - B(47), rate: 1.2, in: "cut", push: [1.05, 1.12] },
  { clip: "3552", from: 5.3, start: B(49), len: B(52) - B(49), in: "zoom", push: [1.05, 1.15] },
  { clip: "3548", from: 3.5, start: B(52), len: B(57) - B(52), rate: 1.1, in: "whipUp", push: [1.0, 1.12] },
  { clip: "3549", from: 1.5, start: B(57), len: CARPET_DURATION - B(57), rate: 0.65, in: "zoom", push: [1.15, 1.0] },
];

const ease = Easing.bezier(0.33, 0, 0.1, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Horizontal/vertical motion blur for whip pans.
const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      {[0, 10, 25, 45, 70].map((s) => (
        <React.Fragment key={s}>
          <filter id={`mbx${s}`} x="-20%" y="-5%" width="140%" height="110%">
            <feGaussianBlur stdDeviation={`${s} 0`} />
          </filter>
          <filter id={`mby${s}`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation={`0 ${s}`} />
          </filter>
        </React.Fragment>
      ))}
    </defs>
  </svg>
);
const blurStep = (p: number) => [0, 10, 25, 45, 70][Math.min(4, Math.round(p * 4))];

// Transform of a shot while it enters (p: 0→1) or leaves (p: 0→1).
function transitionStyle(kind: Trans, phase: "in" | "out", p: number): React.CSSProperties {
  const e = ease(p);
  if (kind === "whip" || kind === "whipUp") {
    const axis = kind === "whip" ? "X" : "Y";
    const off = phase === "in" ? (1 - e) * 100 : -e * 100;
    const strength = Math.sin(Math.PI * Math.min(1, phase === "in" ? 0.5 + p / 2 : p / 2));
    return {
      transform: `translate${axis}(${off}%)`,
      filter: `url(#mb${axis.toLowerCase()}${blurStep(strength)})`,
    };
  }
  if (kind === "zoom") {
    if (phase === "out") return { transform: `scale(${1 + e * 0.6})`, filter: `blur(${e * 18}px)`, opacity: 1 - e * 0.3 };
    return { transform: `scale(${1.6 - e * 0.6})`, filter: `blur(${(1 - e) * 18}px)`, opacity: Math.min(1, p * 3) };
  }
  return {};
}

const ShotView: React.FC<{ shot: Shot; next?: Shot }> = ({ shot, next }) => {
  const frame = useCurrentFrame(); // 0 = shot.start
  const rate = shot.rate ?? 1;
  const [s0, s1] = shot.push ?? [1.04, 1.1];
  const scale = interpolate(frame, [0, shot.len], [s0, s1], clamp);
  // small kick-synced bump after the drop
  const abs = shot.start + frame;
  const sinceBeat = abs >= DROP && abs < B(57) ? (abs - DROP) % BEAT : 99;
  const bump = sinceBeat < 6 ? 0.018 * (1 - sinceBeat / 6) : 0;
  // punch-in on hard cuts
  const punch = shot.in === "cut" ? interpolate(frame, [0, 5], [0.06, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;

  let wrap: React.CSSProperties = {};
  const nextIn = next?.in;
  const outFrames = nextIn === "whip" || nextIn === "whipUp" || nextIn === "zoom" ? T : 0;
  if (shot.in && shot.in !== "cut" && shot.in !== "flash" && frame < T) {
    wrap = transitionStyle(shot.in, "in", frame / T);
  } else if (outFrames && frame >= shot.len) {
    wrap = transitionStyle(nextIn!, "out", (frame - shot.len) / outFrames);
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...wrap }}>
      <AbsoluteFill style={{ transform: `scale(${scale + bump + punch})` }}>
        <Video
          src={v(shot.clip)}
          trimBefore={Math.round(shot.from * CARPET_FPS)}
          playbackRate={rate}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%", filter: "contrast(1.08) saturate(1.06) brightness(1.03)" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── text ───────────────────────────────────────────────────────────
const Reveal: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties; out?: number }> = ({
  delay = 0,
  children,
  style,
  out,
}) => {
  const f = useCurrentFrame() - delay;
  const p = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const o = out !== undefined ? interpolate(useCurrentFrame(), [out, out + 8], [1, 0], clamp) : 1;
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.12em", opacity: o }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: Math.min(1, p * 2), ...style }}>{children}</div>
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode; delay?: number; out?: number }> = ({ children, delay, out }) => (
  <Reveal delay={delay} out={out} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.42em", color: "#fff", textTransform: "uppercase" }}>
    {children}
  </Reveal>
);

const Line: React.FC<{ w: number; delay?: number }> = ({ w, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  return <div style={{ height: 2, background: "rgba(255,255,255,0.85)", width: interpolate(f, [0, 14], [0, w], { ...clamp, easing: ease }), margin: "22px auto" }} />;
};

const Shade: React.FC<{ where: "bottom" | "center" | "top"; strength?: number }> = ({ where, strength = 0.6 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], clamp);
  const bg =
    where === "bottom"
      ? `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`
      : where === "top"
        ? `linear-gradient(180deg, rgba(0,0,0,${strength}) 0%, rgba(0,0,0,0) 45%)`
        : `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${strength}) 0%, rgba(0,0,0,0) 70%)`;
  return <AbsoluteFill style={{ background: bg, opacity: o }} />;
};

const Chapter: React.FC<{ n: string; title: React.ReactNode; sub?: string; len: number }> = ({ n, title, sub, len }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [len - 8, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Shade where="bottom" strength={0.7} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1180, color: "#fff" }}>
        <Reveal style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.4em", opacity: 0.85 }}>{n}</Reveal>
        <Reveal delay={3} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 96, lineHeight: 1.02 }}>
          {title}
        </Reveal>
        {sub && (
          <Reveal delay={8} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, marginTop: 14, opacity: 0.92 }}>
            {sub}
          </Reveal>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ text: string; len: number }> = ({ text, len }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease });
  const o = interpolate(f, [len - 6, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Shade where="bottom" strength={0.45} />
      <div style={{ position: "absolute", left: 80, top: 1380, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: interpolate(p, [0, 1], [0, 56]), height: 2, background: "#fff" }} />
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              transform: `translateX(${(1 - p) * -40}px)`,
              opacity: p,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: "0.12em",
              color: "#fff",
              textTransform: "uppercase",
              whiteSpace: "pre-line",
              lineHeight: 1.25,
            }}
          >
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const IntroTitle: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [B(8) - 14, B(8) - 2], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Shade where="center" strength={0.55} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", color: "#fff" }}>
        <Label delay={6}>Огляд</Label>
        <Line w={120} delay={10} />
        <Reveal delay={12} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 150, lineHeight: 1 }}>
          Килимова
        </Reveal>
        <Reveal delay={15} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 150, lineHeight: 1 }}>
          доріжка
        </Reveal>
        <Reveal delay={20} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 42, marginTop: 18, letterSpacing: "0.04em" }}>
          з рельєфною геометрією
        </Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DropTitle: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 6], [1.35, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const o = interpolate(f, [0, 3, 50, 58], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Shade where="center" strength={0.5} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", color: "#fff" }}>
        <div style={{ transform: `scale(${s})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.4em", opacity: 0.85 }}>02</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 130, lineHeight: 1.05 }}>В інтер’єрі</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EndTitle: React.FC = () => (
  <AbsoluteFill>
    <Shade where="center" strength={0.6} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", color: "#fff" }}>
      <Reveal delay={4} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 96, lineHeight: 1.05 }}>
        Деталі,
      </Reveal>
      <Reveal delay={8} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 96, lineHeight: 1.05 }}>
        що створюють
      </Reveal>
      <Reveal delay={12} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 96, lineHeight: 1.05 }}>
        затишок
      </Reveal>
      <Reveal delay={16} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 96, lineHeight: 1.05 }}>
        у вашому домі
      </Reveal>
      <div style={{ height: 18 }} />
      <Line w={140} delay={20} />
      <Reveal
        delay={24}
        style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: "0.16em", color: "#fff", textTransform: "uppercase" }}
      >
        Для замовлення пишіть у дірект
      </Reveal>
    </AbsoluteFill>
  </AbsoluteFill>
);

const Flash: React.FC<{ at: number; peak?: number }> = ({ at, peak = 0.9 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 2, at, at + 7], [0, peak, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} />;
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
);

// Fade-to-black / letterbox bars for a cinematic intro & outro.
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 20, 100, 120], [140, 140, 0, 0], { ...clamp, easing: ease });
  const fade = interpolate(f, [0, 10, CARPET_DURATION - 14, CARPET_DURATION], [1, 0, 0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </>
  );
};

export const CarpetReel: React.FC<{ withMusic?: boolean }> = ({ withMusic = true }) => {
  const whooshes = SHOTS.filter((s) => s.in === "whip" || s.in === "whipUp" || s.in === "zoom").map((s) => s.start);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <BlurDefs />
      {SHOTS.map((s, i) => {
        const next = SHOTS[i + 1];
        const extra = next && (next.in === "whip" || next.in === "whipUp" || next.in === "zoom") ? T : 0;
        return (
          <Sequence key={i} from={s.start} durationInFrames={s.len + extra} premountFor={30}>
            <ShotView shot={s} next={next} />
          </Sequence>
        );
      })}
      <Vignette />

      <Sequence from={0} durationInFrames={B(8)}>
        <IntroTitle />
      </Sequence>
      <Sequence from={B(8) + 4} durationInFrames={B(16) - B(8)}>
        <Chapter n="01" title={<>Акуратна обробка<br />кожного краю</>} len={B(16) - B(8)} />
      </Sequence>
      <Sequence from={DROP} durationInFrames={58}>
        <DropTitle />
      </Sequence>
      <Sequence from={B(33) + 6} durationInFrames={B(36) - B(33) - 6}>
        <Tag text="Рельєфна фактура" len={B(36) - B(33) - 6} />
      </Sequence>
      <Sequence from={B(36) + 4} durationInFrames={B(40) - B(36) - 4}>
        <Tag text="Прогумована основа" len={B(40) - B(36) - 4} />
      </Sequence>
      <Sequence from={B(42) + 6} durationInFrames={B(46) - B(42) - 6}>
        <Tag text={"Ідеально для передпокою\nта кухні"} len={B(46) - B(42) - 6} />
      </Sequence>
      <Sequence from={B(57) + 10} durationInFrames={CARPET_DURATION - B(57) - 10}>
        <EndTitle />
      </Sequence>

      <Flash at={DROP} />
      <Flash at={B(57)} peak={0.5} />
      <Bars />

      {withMusic && (
        <Audio
          src={staticFile("carpet/audio/believer.wav")}
          volume={(f) => interpolate(f, [CARPET_DURATION - 45, CARPET_DURATION], [1, 0], clamp)}
        />
      )}
      {whooshes.map((at) => (
        <Sequence key={at} from={Math.max(0, at - 6)} durationInFrames={20}>
          <Audio src={staticFile("carpet/audio/whoosh.wav")} volume={withMusic ? 0.22 : 0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
