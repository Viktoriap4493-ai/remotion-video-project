import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import "../loadcombos/fonts";
import { DURATION_IN_FRAMES, FPS, SCENES, VO_AT, sceneLength, type SceneName } from "./timeline";
import { Flash } from "../v3/components/Flash";
import { HookScene } from "./scenes/HookScene";
import { BrandScene } from "./scenes/BrandScene";
import { CapacityScene } from "./scenes/CapacityScene";
import { EarningScene } from "./scenes/EarningScene";
import { DispatchScene } from "./scenes/DispatchScene";
import { PayScene } from "./scenes/PayScene";
import { CtaScene } from "./scenes/CtaScene";
import { AmericanBadge } from "./AmericanBadge";

const Scene: React.FC<{ name: SceneName; children: React.ReactNode }> = ({ name, children }) => (
  <Sequence name={name} from={SCENES[name].from} durationInFrames={sceneLength(name)} premountFor={30}>
    {children}
  </Sequence>
);

// Music sits under the voice and opens up once the voiceover has finished.
const VO_END = SCENES.cta.to - 92;
const musicVolume = (f: number) => interpolate(f, [0, VO_END - 10, VO_END + 10, DURATION_IN_FRAMES], [0.3, 0.3, 0.5, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Drive4USA CDL driver recruitment ad (English).
const DriverRecruitAd: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Scene name="hook">
      <HookScene />
    </Scene>
    <Scene name="brand">
      <BrandScene />
    </Scene>
    <Scene name="capacity">
      <CapacityScene />
    </Scene>
    <Scene name="earning">
      <EarningScene />
    </Scene>
    <Scene name="dispatch">
      <DispatchScene />
    </Scene>
    <Scene name="pay">
      <PayScene />
    </Scene>
    <Scene name="cta">
      <CtaScene />
    </Scene>

    {/* Persistent «American and veteran owned» badge, hook → end card. */}
    <AmericanBadge />

    {/* Hard cuts get a flash; the other joins whip in. */}
    {[SCENES.capacity.from, SCENES.pay.from].map((f) => (
      <Flash key={f} at={f} strength={0.55} />
    ))}

    <Sequence from={VO_AT} layout="none">
      <Audio src={staticFile("recruit/voiceover.wav")} volume={1} />
    </Sequence>
    <Audio src={staticFile("recruit/music.wav")} volume={musicVolume} />
  </AbsoluteFill>
);

// The badge alone on a transparent canvas, for compositing onto a finished render.
const BadgeOnly: React.FC = () => <AmericanBadge />;

export const DriverRecruitComposition: React.FC = () => (
  <>
    <Composition id="DriverRecruitEN" component={DriverRecruitAd} durationInFrames={DURATION_IN_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="DriverRecruitENBadge" component={BadgeOnly} durationInFrames={DURATION_IN_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
