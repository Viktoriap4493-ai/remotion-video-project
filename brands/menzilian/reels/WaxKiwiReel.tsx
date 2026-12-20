import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { ASSETS } from "../components/assets";

// MENZILIAN — text-free dynamic reel for men's waxing.
// Hook: Nastya turns with the spatula; then the process on kiwi (spatula +
// wax) intercut with Nastya; ends on the spatula raise and crossed arms.
// Music: the client's 26-second reel, taken from 0:05 so the drop lands
// on Nastya's turn. Every cut sits on a beat (123 BPM).

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

type Look = "kiwi" | "nastya" | "nastyaDark";
type Transition = "none" | "punch" | "whip" | "twist" | "flash";

type Shot = {
  src: string;
  /** Seconds into the source clip. */
  start: number;
  /** Cut time (seconds in the reel) where this shot ends. */
  end: number;
  rate?: number;
  look: Look;
  /** Point of interest (0–1) to frame on, and zoom. */
  focus?: [number, number];
  zoom?: number;
  /** How this shot comes in (and how the previous one goes out). */
  in: Transition;
};

const V = ASSETS.video;
// Both kiwi clips are 4K, so close-ups stay sharp.
const K1: [number, number] = [0.57, 0.38];
const K2: [number, number] = [0.47, 0.42];

// Beat grid of the music (seconds, from the reel start).
const SHOTS: Shot[] = [
  // Cropped in: the client's leg sits in the bottom-left corner of this take.
  { src: V.nastyaTurn, start: 0, end: 1.73, rate: 0.96, look: "nastya", focus: [0.62, 0.36], zoom: 1.3, in: "none" },
  { src: V.kiwi2, start: 0.2, end: 2.66, rate: 0.6, look: "kiwi", focus: K2, zoom: 1.55, in: "flash" },
  { src: V.kiwi1, start: 0.0, end: 3.66, rate: 0.7, look: "kiwi", focus: K1, zoom: 1.6, in: "whip" },
  { src: V.nastyaGloves, start: 0.0, end: 4.64, look: "nastya", in: "punch" },
  { src: V.kiwi2, start: 1.0, end: 5.61, rate: 0.6, look: "kiwi", focus: K2, zoom: 2.1, in: "twist" },
  // 0:18.57 of the 26 s reel; cropped in to hide the client's leg at the bottom.
  { src: V.nastyaSpatulaSeated, start: 0.3, end: 6.59, look: "nastya", focus: [0.6, 0.38], zoom: 1.3, in: "punch" },
  { src: V.kiwi1, start: 8.3, end: 7.63, rate: 0.7, look: "kiwi", focus: K1, zoom: 1.6, in: "whip" },
  { src: V.nastyaSpatulaFace, start: 0.0, end: 8.77, look: "nastya", in: "punch" },
  { src: V.kiwi2, start: 2.0, end: 9.74, rate: 0.6, look: "kiwi", focus: K2, zoom: 1.9, in: "whip" },
  { src: V.kiwi1, start: 6.2, end: 10.72, rate: 0.7, look: "kiwi", focus: K1, zoom: 1.6, in: "twist" },
  { src: V.nastyaLook, start: 0.0, end: 11.7, rate: 0.95, look: "nastyaDark", in: "flash" },
  { src: V.kiwi2, start: 2.6, end: 12.67, rate: 0.6, look: "kiwi", focus: K2, zoom: 2.1, in: "whip" },
  { src: V.nastyaGloves, start: 0.95, end: 13.65, look: "nastya", in: "punch" },
  { src: V.kiwi1, start: 9.3, end: 14.62, rate: 0.6, look: "kiwi", focus: K1, zoom: 1.6, in: "twist" },
  { src: V.kiwi2, start: 3.4, end: 15.6, rate: 0.6, look: "kiwi", focus: K2, zoom: 1.6, in: "whip" },
  { src: V.nastyaRaiseSpatula, start: 0.0, end: 16.57, look: "nastya", in: "flash" },
  { src: V.nastyaCrossedArms, start: 0.0, end: 20.0, rate: 0.34, look: "nastya", in: "punch" },
];

export const DURATION = f(SHOTS[SHOTS.length - 1].end);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const inn = Easing.in(Easing.cubic);

const GRADE: Record<Look, string> = {
  // Phone footage on a white wall: kept bright, a touch warmer and richer gold.
  kiwi: "contrast(1.08) saturate(1.15) brightness(1.04) sepia(0.06)",
  nastya: "contrast(1.06) saturate(1.06)",
  // Underexposed take: lift it to match the rest.
  nastyaDark: "brightness(1.55) contrast(1.1) saturate(1.1)",
};

const IN_FRAMES = 7;
const OUT_FRAMES = 4;

const entry = (t: Transition, frame: number) => {
  const p = interpolate(frame, [0, IN_FRAMES], [0, 1], { ...clamp, easing: out });
  switch (t) {
    case "punch":
    case "flash":
      return { scale: 1.28 - 0.28 * p, ty: 0, rot: 0, blur: 10 * (1 - p) };
    case "whip":
      return { scale: 1.45 - 0.45 * p, ty: 22 * (1 - p), rot: 0, blur: 28 * (1 - p) };
    case "twist":
      return { scale: 1.4 - 0.4 * p, ty: 0, rot: 8 * (1 - p), blur: 14 * (1 - p) };
    default:
      return { scale: 1, ty: 0, rot: 0, blur: 0 };
  }
};

const exit = (t: Transition, frame: number, frames: number) => {
  const p = interpolate(frame, [frames - OUT_FRAMES, frames], [0, 1], { ...clamp, easing: inn });
  switch (t) {
    case "punch":
    case "flash":
      return { scale: 1 + 0.2 * p, ty: 0, rot: 0, blur: 10 * p };
    case "whip":
      return { scale: 1 + 0.45 * p, ty: -22 * p, rot: 0, blur: 28 * p };
    case "twist":
      return { scale: 1 + 0.4 * p, ty: 0, rot: -8 * p, blur: 14 * p };
    default:
      return { scale: 1, ty: 0, rot: 0, blur: 0 };
  }
};

// Keep the frame covered: a focus point can only move as far as the zoom allows.
const framing = (focus: [number, number] | undefined, zoom: number) => {
  if (!focus) return { tx: 0, ty: 0 };
  const lim = 0.5 / zoom;
  const fx = Math.min(Math.max(focus[0], lim), 1 - lim);
  const fy = Math.min(Math.max(focus[1], lim), 1 - lim);
  return { tx: (0.5 - fx) * 100, ty: (0.5 - fy) * 100 };
};

const ShotLayer: React.FC<{ shot: Shot; frames: number; next?: Transition }> = ({ shot, frames, next }) => {
  const frame = useCurrentFrame();
  const a = entry(shot.in, frame);
  const b = exit(next ?? "none", frame, frames);
  const zoom = shot.zoom ?? 1;
  const pos = framing(shot.focus, zoom);
  // Slow push-in through the whole shot.
  const drift = interpolate(frame, [0, frames], [1, 1.07]);
  const blur = a.blur + b.blur;
  const flash = shot.in === "flash" ? interpolate(frame, [0, 6], [0.85, 0], { ...clamp, easing: out }) : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${a.ty + b.ty}%) rotate(${a.rot + b.rot}deg) scale(${a.scale * b.scale * drift})`,
          filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        }}
      >
        <AbsoluteFill
          style={{
            transform: `scale(${zoom}) translate(${pos.tx}%, ${pos.ty}%)`,
            filter: GRADE[shot.look],
          }}
        >
          <Video
            src={shot.src}
            trimBefore={f(shot.start)}
            playbackRate={shot.rate ?? 1}
            style={{ width: "100%", height: "100%" }}
            objectFit="cover"
            muted
          />
        </AbsoluteFill>
        {shot.look === "kiwi" ? (
          // Soft spotlight on the kiwi: tones down the white wall and mirror a little.
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 60% 42% at 50% 52%, rgba(0,0,0,0) 45%, rgba(8,5,2,0.18) 75%, rgba(8,5,2,0.4) 100%)",
            }}
          />
        ) : null}
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff6e6", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

const Finish: React.FC<{ endFade: number; vignette: number }> = ({ endFade, vignette }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 4], [1, 0], clamp);
  const fadeOut = interpolate(frame, [DURATION - 14, DURATION], [0, endFade], clamp);
  return (
    <>
      {/* Vignette and a little warmth tie the phone footage together. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
    </>
  );
};

/** endFade: how dark the last frame gets (1 = black). The ad keeps its CTA readable over a dimmed end. */
export const WaxKiwiReel: React.FC<{ endFade?: number; vignette?: number }> = ({ endFade = 1, vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  const volume = interpolate(frame, [DURATION - 24, DURATION], [1, 0], clamp);
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((shot, i) => {
        const to = f(shot.end);
        const frames = to - from;
        const seq = (
          <Sequence key={i} from={from} durationInFrames={frames}>
            <ShotLayer shot={shot} frames={frames} next={SHOTS[i + 1]?.in} />
          </Sequence>
        );
        from = to;
        return seq;
      })}
      <Finish endFade={endFade} vignette={vignette} />
      <Audio src={ASSETS.music} volume={volume} />
    </AbsoluteFill>
  );
};
