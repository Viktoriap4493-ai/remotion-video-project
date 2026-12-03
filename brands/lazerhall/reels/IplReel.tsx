import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ASSETS, FootageClip, clamp, sec } from "../components";

// Text-free IPL reel cut to the client's reference: same music and the
// reference's cut points (seconds), procedure first, the LAZERHALL sign last.
export const IPL_REEL_DURATION = sec(15.65);

const V = ASSETS.video;

// [timeline start, timeline end, clip, seconds into the clip]
const CUTS: [number, number, string, number][] = [
  [0, 0.58, V.iplHandpieceTop, 0.6],
  [0.58, 0.98, V.iplHandpieceSide, 2.0],
  [0.98, 1.47, V.iplWideFlashes, 11.2],
  [1.47, 2.33, V.iplDeviceScreen, 13.5],
  [2.33, 3.0, V.iplHandpieceTop, 3.6],
  [3.0, 4.08, V.iplHandpieceSide, 6.0],
  [4.08, 4.68, V.iplWideFlashes, 13.6],
  [4.68, 5.47, V.iplDeviceScreen, 8.3],
  [5.47, 6.88, V.iplHandpieceTop, 6.0],
  [6.88, 7.85, V.iplWideFlashes, 2.0],
  [7.85, 8.38, V.iplHandpieceSide, 10.0],
  [8.38, 9.22, V.iplHandpieceTop, 9.2],
  [9.22, 10.03, V.iplDeviceScreen, 16.0],
  [10.03, 10.88, V.iplHandpieceSide, 13.0],
  [10.88, 11.57, V.iplWideFlashes, 9.6],
  [11.57, 12.5, V.iplHandpieceTop, 12.0],
  [12.5, 13.47, V.iplHandpieceSide, 15.0],
  [13.47, 15.65, V.sign, 0.3],
];

const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [IPL_REEL_DURATION - 12, IPL_REEL_DURATION], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: "#000", opacity }} />;
};

export const IplReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {CUTS.map(([from, to, src, start]) => (
      <Sequence key={from} from={sec(from)} durationInFrames={sec(to) - sec(from)}>
        <FootageClip src={src} trimBeforeFrames={sec(start)} lengthInFrames={sec(to) - sec(from)} shade="none" />
      </Sequence>
    ))}
    <EndFade />
    <Audio src={ASSETS.audio.reelMusic} />
  </AbsoluteFill>
);
