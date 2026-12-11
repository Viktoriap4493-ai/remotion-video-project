import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import "../loadcombos/fonts";
import { CARD_AT, DURATION_IN_FRAMES, FPS, SCENES, VO_AT, sceneLength, w, type SceneName } from "./timeline";
import { Flash } from "../v3/components/Flash";
import { AmericanBadge } from "../recruit/AmericanBadge";
import { HookScene } from "./scenes/HookScene";
import { RentScene } from "./scenes/RentScene";
import { BenefitsScene } from "./scenes/BenefitsScene";
import { UpfrontScene } from "./scenes/UpfrontScene";
import { CtaScene } from "./scenes/CtaScene";

// Scenes followed by a whip-in stay on screen under it for its 6 frames.
const UNDER_WHIP: SceneName[] = ["hook", "rent", "upfront"];
const Scene: React.FC<{ name: SceneName; children: React.ReactNode }> = ({ name, children }) => (
  <Sequence name={name} from={SCENES[name].from} durationInFrames={sceneLength(name) + (UNDER_WHIP.includes(name) ? 6 : 0)} premountFor={30}>
    {children}
  </Sequence>
);

const VO_END = w(23.8);
const musicVolume = (f: number) => interpolate(f, [0, VO_END - 10, VO_END + 10, DURATION_IN_FRAMES], [0.28, 0.28, 0.48, 0.48], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Drive4USA car hauler trailer rental ad for owner operators (English).
const TrailerRentalAd: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Scene name="hook">
      <HookScene />
    </Scene>
    <Scene name="rent">
      <RentScene />
    </Scene>
    <Scene name="benefits">
      <BenefitsScene />
    </Scene>
    <Scene name="upfront">
      <UpfrontScene />
    </Scene>
    <Scene name="cta">
      <CtaScene />
    </Scene>

    {/* «American and veteran owned» badge: after the hook until the end card. */}
    <AmericanBadge from={SCENES.rent.from + 2} to={CARD_AT - 6} />

    <Flash at={SCENES.upfront.from} strength={0.55} />

    <Sequence from={VO_AT} layout="none">
      <Audio src={staticFile("rental/voiceover.mp3")} volume={1} />
    </Sequence>
    <Audio src={staticFile("rental/music.wav")} volume={musicVolume} />
  </AbsoluteFill>
);

export const TrailerRentalComposition: React.FC = () => (
  <Composition id="TrailerRentalEN" component={TrailerRentalAd} durationInFrames={DURATION_IN_FRAMES} fps={FPS} width={1080} height={1920} />
);
