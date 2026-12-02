import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import "../../brands/my-video/components/fonts";
import { Subtitles } from "../../brands/my-video/components/Subtitles";
import * as Sc from "./scenes";
import { LayoutBackground, Speaker } from "./Speaker";
import { SUBS } from "./subs";
import { DURATION, FPS, PAPER, subPlace } from "./timeline";

type Scene = { from: number; to: number; back?: React.FC<{ t0: number }>; front?: React.FC<{ t0: number }> };

// [from, to] in timeline seconds; back = under the speaker, front = over it.
const SCENES: Scene[] = [
  { from: 0, to: 1.75, front: Sc.Hook },
  { from: 1.75, to: 6.3, back: Sc.TaxiBack },
  { from: 6.25, to: 8.95, front: Sc.LaunchAds },
  { from: 9.0, to: 14.9, front: Sc.WantClients },
  { from: 14.9, to: 20.7, front: Sc.BestInWorld },
  { from: 20.7, to: 25.4, front: Sc.TrustUs },
  { from: 26.5, to: 31.25, back: Sc.TarotBack, front: Sc.TarotFront },
  { from: 33.3, to: 34.3, front: Sc.Seriously },
  { from: 34.3, to: 42.65, back: Sc.DateBack },
  { from: 44.7, to: 46.7, front: Sc.NotSuchMen },
  { from: 46.7, to: 53.25, front: Sc.WhyYou },
  { from: 53.25, to: 59.6, back: Sc.VsBack },
  { from: 59.55, to: 63.55, front: Sc.Banners },
  { from: 63.55, to: 68.25, front: Sc.Wallet },
  { from: 68.25, to: 77.5, front: Sc.Diamonds },
  { from: 77.5, to: 80.9, back: Sc.NotWorkingBack, front: Sc.NotWorkingFront },
  { from: 83.4, to: 85.6, front: Sc.Value },
  { from: 85.6, to: 88.95, front: Sc.Discount },
  { from: 88.95, to: 92.9, back: Sc.ProfileBack },
  { from: 92.85, to: 110.4, front: Sc.PetyaKolya },
  { from: 110.35, to: 116.85, front: Sc.SameInBusiness },
  { from: 116.85, to: 123.8, back: Sc.FlowBack },
  { from: 123.75, to: 127.8, front: Sc.LikeBuy },
  { from: 127.75, to: 142.0, front: Sc.Specialists },
  { from: 142.0, to: 150.7, front: Sc.Crown },
  { from: 150.65, to: 164.1, back: Sc.MentorBack },
  { from: 164.05, to: DURATION, front: Sc.Cta },
];

const f = (s: number) => Math.round(s * FPS);

const Layer: React.FC<{ part: "back" | "front" }> = ({ part }) => (
  <>
    {SCENES.map((s) => {
      const C = s[part];
      if (!C) return null;
      return (
        <Sequence key={`${part}-${s.from}`} from={f(s.from)} durationInFrames={f(s.to) - f(s.from)} layout="none">
          <AbsoluteFill>
            <C t0={s.from} />
          </AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);

export const TaxiReel: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <LayoutBackground />
    <Layer part="back" />
    <Speaker />
    <Layer part="front" />
    <Subtitles groups={SUBS} place={subPlace} size={58} />
    <Audio src={staticFile("taxi/soundtrack.wav")} />
  </AbsoluteFill>
);
