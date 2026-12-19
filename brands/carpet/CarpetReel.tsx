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
export const CARPET_DURATION = 1080; // 36 s
// Calm cut to an original 84 BPM track (brands/carpet/music/make_calm.py):
// 1 beat = 0.714 s = 21.43 frames, 1 bar = 4 beats. Cuts sit on beats, shots are 2–3 s,
// footage is slightly slowed and every change is a soft blur-dissolve.
const BEAT = (60 / 84) * 30;
const B = (k: number) => Math.round(k * BEAT); // frame of beat k
const H = 10; // half of the dissolve length in frames

type Shot = {
  clip: string;
  from: number; // seconds into the source clip
  k0: number; // first beat
  k1?: number; // beat where the next shot takes over (undefined = until the end)
  rate?: number;
  push?: [number, number]; // slow scale over the shot
  drift?: [number, number]; // slow horizontal drift in px
};

const v = (n: string) => staticFile(`carpet/video/c${n}.mp4`);

const SHOTS: Shot[] = [
  // intro: texture
  { clip: "3555", from: 0.3, k0: 0, k1: 4, rate: 0.75, push: [1.12, 1.04] },
  { clip: "3545", from: 0.0, k0: 4, k1: 8, rate: 0.8, push: [1.04, 1.1], drift: [20, -20] },
  // edge finishing
  { clip: "3544", from: 0.3, k0: 8, k1: 11, rate: 0.85, push: [1.02, 1.08] },
  { clip: "3546", from: 0.0, k0: 11, k1: 14, rate: 0.85, push: [1.1, 1.04] },
  { clip: "3545", from: 5.0, k0: 14, k1: 17, rate: 0.8, push: [1.04, 1.1] },
  { clip: "3546", from: 2.3, k0: 17, k1: 20, rate: 0.8, push: [1.06, 1.12], drift: [-16, 16] },
  { clip: "3547", from: 0.5, k0: 20, k1: 24, rate: 0.9, push: [1.02, 1.1] },
  // in the interior
  { clip: "3548", from: 0.0, k0: 24, k1: 28, rate: 0.9, push: [1.1, 1.02] },
  { clip: "3550", from: 0.5, k0: 28, k1: 31, rate: 0.85, push: [1.04, 1.1] },
  { clip: "3551", from: 0.0, k0: 31, k1: 34, rate: 0.9, push: [1.04, 1.1] },
  { clip: "3552", from: 2.0, k0: 34, k1: 38, rate: 0.9, push: [1.02, 1.08] },
  { clip: "3554", from: 1.0, k0: 38, k1: 41, rate: 0.85, push: [1.08, 1.03] },
  { clip: "3549", from: 0.0, k0: 41, k1: 44, rate: 0.85, push: [1.02, 1.08] },
  // outro
  { clip: "3548", from: 3.5, k0: 44, rate: 0.75, push: [1.1, 1.0] },
];

const ease = Easing.bezier(0.33, 0, 0.1, 1);
const soft = Easing.bezier(0.45, 0, 0.55, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// One shot, rendered from H frames before its cut to H frames after the next cut.
// It fades in over the previous shot with a soft blur and a gentle settle in scale.
const ShotView: React.FC<{ shot: Shot; first: boolean; len: number }> = ({ shot, first, len }) => {
  const frame = useCurrentFrame(); // 0 = H frames before the cut
  const [s0, s1] = shot.push ?? [1.04, 1.08];
  const [d0, d1] = shot.drift ?? [0, 0];
  const p = first ? 1 : interpolate(frame, [0, 2 * H], [0, 1], { ...clamp, easing: soft });
  const outP = interpolate(frame, [len - 2 * H, len], [0, 1], { ...clamp, easing: soft });
  const scale = interpolate(frame, [0, len], [s0, s1], clamp) + (1 - p) * 0.03;
  const x = interpolate(frame, [0, len], [d0, d1], clamp);
  const blur = (1 - p) * 10 + outP * 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: p }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
        <Video
          src={v(shot.clip)}
          trimBefore={Math.max(0, Math.round(shot.from * CARPET_FPS) - (first ? 0 : Math.round(H * (shot.rate ?? 1))))}
          playbackRate={shot.rate ?? 1}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%", filter: "contrast(1.05) saturate(1.04) brightness(1.03)" }}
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
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], { ...clamp, easing: ease });
  const o = out !== undefined ? interpolate(frame, [out, out + 8], [1, 0], clamp) : 1;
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
  const o = interpolate(f, [B(8) - 20, B(8) - 6], [1, 0], clamp);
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

const DropTitle: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [len - 12, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Shade where="center" strength={0.45} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", color: "#fff" }}>
        <Reveal delay={2} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.4em", opacity: 0.85 }}>
          02
        </Reveal>
        <Reveal delay={6} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 130, lineHeight: 1.05 }}>
          В інтер’єрі
        </Reveal>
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


const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
);

// Fade-to-black / letterbox bars for a cinematic intro & outro.
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 30, B(4) - 10, B(4) + 10], [140, 140, 0, 0], { ...clamp, easing: ease });
  const fade = interpolate(f, [0, 18, CARPET_DURATION - 24, CARPET_DURATION], [1, 0, 0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </>
  );
};

export const CarpetReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => {
        const first = i === 0;
        const start = first ? 0 : B(s.k0) - H;
        const end = s.k1 === undefined ? CARPET_DURATION : B(s.k1) + H;
        return (
          <Sequence key={i} from={start} durationInFrames={end - start} premountFor={30}>
            <ShotView shot={s} first={first} len={end - start} />
          </Sequence>
        );
      })}
      <Vignette />

      <Sequence  durationInFrames={B(8) - 4}>
        <IntroTitle />
      </Sequence>
      <Sequence from={B(8) + 8} durationInFrames={B(17) - B(8) - 8}>
        <Chapter n="01" title={<>Акуратна обробка<br />кожного краю</>} len={B(17) - B(8) - 8} />
      </Sequence>
      <Sequence from={B(24) + 4} durationInFrames={B(28) - B(24) - 4}>
        <DropTitle len={B(28) - B(24) - 4} />
      </Sequence>
      <Sequence from={B(31) + 10} durationInFrames={B(34) - B(31) - 10}>
        <Tag text="Рельєфна фактура" len={B(34) - B(31) - 10} />
      </Sequence>
      <Sequence from={B(34) + 10} durationInFrames={B(38) - B(34) - 10}>
        <Tag text="Прогумована основа" len={B(38) - B(34) - 10} />
      </Sequence>
      <Sequence from={B(41) + 10} durationInFrames={B(44) - B(41) - 10}>
        <Tag text={"Ідеально для передпокою\nта кухні"} len={B(44) - B(41) - 10} />
      </Sequence>
      <Sequence from={B(44) + 14} durationInFrames={CARPET_DURATION - B(44) - 14}>
        <EndTitle />
      </Sequence>

      <Bars />
      <Audio
        src={staticFile("carpet/audio/calm.wav")}
        volume={(f) => interpolate(f, [0, 8, CARPET_DURATION - 40, CARPET_DURATION], [0, 1, 1, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
