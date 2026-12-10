import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { clamp, sec } from "../components";

// Text-free procedure reel: shots dissolve into each other with a gentle
// push-in, natural colour (no grade, no shade), fade from and to black.
export type Shot = { src: string; start: number; length: number };

const DISSOLVE = 10;

const ShotLayer: React.FC<{ shot: Shot; frames: number; first: boolean; last: boolean }> = ({ shot, frames, first, last }) => {
  const frame = useCurrentFrame();
  const fadeIn = first ? 1 : interpolate(frame, [0, DISSOLVE], [0, 1], clamp);
  const fadeOut = last ? 1 : interpolate(frame, [frames - DISSOLVE, frames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: Math.min(fadeIn, fadeOut) }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, frames], [1.0, 1.05])})` }}>
        <Video src={shot.src} trimBefore={sec(shot.start)} style={{ width: "100%", height: "100%" }} objectFit="cover" muted />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Total frames: shots overlap by DISSOLVE frames.
export const reelDuration = (shots: Shot[]) =>
  shots.reduce((sum, shot) => sum + sec(shot.length), 0) - DISSOLVE * (shots.length - 1);

const Edges: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const opacity = Math.max(
    interpolate(frame, [0, 12], [1, 0], clamp),
    interpolate(frame, [total - 18, total], [0, 1], clamp),
  );
  return <AbsoluteFill style={{ backgroundColor: "#000", opacity }} />;
};

export const ProcedureReel: React.FC<{ shots: Shot[]; music: string }> = ({ shots, music }) => {
  const total = reelDuration(shots);
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shots.map((shot, i) => {
        const frames = sec(shot.length);
        const at = from;
        from += frames - DISSOLVE;
        return (
          <Sequence key={`${shot.src}-${shot.start}`} from={at} durationInFrames={frames}>
            <ShotLayer shot={shot} frames={frames} first={i === 0} last={i === shots.length - 1} />
          </Sequence>
        );
      })}
      <Edges total={total} />
      <Audio src={music} />
    </AbsoluteFill>
  );
};
