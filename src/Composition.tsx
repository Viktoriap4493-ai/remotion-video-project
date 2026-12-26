import {
  Composition as RemotionComposition,
  staticFile,
  Sequence,
  AbsoluteFill,
} from "remotion";
import { Audio } from "@remotion/media";
import { FPS, DURATION_IN_FRAMES, SCENES } from "./timeline";
import { HookScene } from "./scenes/HookScene";
import { TruckScene } from "./scenes/TruckScene";
import { TrailerScene } from "./scenes/TrailerScene";
import { TotalScene } from "./scenes/TotalScene";
import { CapacityScene } from "./scenes/CapacityScene";
import { VehiclesScene } from "./scenes/VehiclesScene";
import { CombosScene } from "./scenes/CombosScene";
import { OutroScene } from "./scenes/OutroScene";
import { LazerhallAd } from "./lazerhall/LazerhallAd";
import * as Lazerhall from "./lazerhall/timeline";
import "./lazerhall/fonts";
import { BlackFridayAd } from "./blackfriday/BlackFridayAd";
import * as BlackFriday from "./blackfriday/timeline";
import * as RfLifting from "./rflifting/RfLiftingAd";
import * as RfLifting2 from "./rflifting/RfLiftingAd2";
import * as Ipl from "./ipl/IplAd";
import * as Smas from "./smas/SmasAd";
import * as Rf3 from "./rf3/Rf3SmasAd";
import {
  DEMO_DURATION,
  LazerhallStyleDemo,
} from "../brands/lazerhall/demo/LazerhallStyleDemo";
import { IPL_REEL_DURATION, IplReel } from "../brands/lazerhall/reels/IplReel";
import {
  IplTherapyReel,
  MicroneedlingRfReel,
  REELS,
  SmasLiftingReel,
} from "../brands/lazerhall/reels/procedureReels";

import {
  DURATION as MENZILIAN_WAX_DURATION,
  FPS as MENZILIAN_FPS,
  WaxKiwiReel,
} from "../brands/menzilian/reels/WaxKiwiReel";

import { AD_DURATION as MANZILIAN_AD_DURATION, ManzilianAd } from "../brands/menzilian/ad/ManzilianAd";
import { AWKWARD_DURATION as MANZILIAN_AWKWARD_DURATION, AWKWARD_OVERLAY_DURATION, ManzilianAwkward } from "../brands/menzilian/awkward/ManzilianAwkward";
import { EXPERT_DURATION as MANZILIAN_EXPERT_DURATION, ManzilianExpert } from "../brands/menzilian/expert/ManzilianExpert";

const Drive4USAAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Audio src={staticFile("audio/voiceover.mp3")} />

      <Sequence
        from={SCENES.hook.from}
        durationInFrames={SCENES.hook.to - SCENES.hook.from}
      >
        <HookScene />
      </Sequence>
      <Sequence
        from={SCENES.truck.from}
        durationInFrames={SCENES.truck.to - SCENES.truck.from}
      >
        <TruckScene />
      </Sequence>
      <Sequence
        from={SCENES.trailer.from}
        durationInFrames={SCENES.trailer.to - SCENES.trailer.from}
      >
        <TrailerScene />
      </Sequence>
      <Sequence
        from={SCENES.total.from}
        durationInFrames={SCENES.total.to - SCENES.total.from}
      >
        <TotalScene />
      </Sequence>
      <Sequence
        from={SCENES.capacity.from}
        durationInFrames={SCENES.capacity.to - SCENES.capacity.from}
      >
        <CapacityScene />
      </Sequence>
      <Sequence
        from={SCENES.vehicles.from}
        durationInFrames={SCENES.vehicles.to - SCENES.vehicles.from}
      >
        <VehiclesScene />
      </Sequence>
      <Sequence
        from={SCENES.combos.from}
        durationInFrames={SCENES.combos.to - SCENES.combos.from}
      >
        <CombosScene />
      </Sequence>
      <Sequence
        from={SCENES.outro.from}
        durationInFrames={SCENES.outro.to - SCENES.outro.from}
      >
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <RemotionComposition
      id="Drive4USAAd"
      component={Drive4USAAd}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallAd"
      component={LazerhallAd}
      durationInFrames={Lazerhall.DURATION_IN_FRAMES}
      fps={Lazerhall.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const BlackFridayComposition = () => {
  return (
    <RemotionComposition
      id="BlackFridayAd"
      component={BlackFridayAd}
      durationInFrames={BlackFriday.DURATION_IN_FRAMES}
      fps={BlackFriday.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const RfLiftingComposition = () => {
  return (
    <RemotionComposition
      id="RfLiftingAd"
      component={RfLifting.RfLiftingAd}
      durationInFrames={RfLifting.DURATION_IN_FRAMES}
      fps={RfLifting.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const RfLifting2Composition = () => {
  return (
    <RemotionComposition
      id="RfLiftingAd2"
      component={RfLifting2.RfLiftingAd2}
      durationInFrames={RfLifting2.DURATION_IN_FRAMES}
      fps={RfLifting2.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const IplComposition = () => {
  return (
    <RemotionComposition
      id="IplAd"
      component={Ipl.IplAd}
      durationInFrames={Ipl.DURATION_IN_FRAMES}
      fps={Ipl.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallBlackFridayComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallBlackFriday"
      component={LazerhallAd}
      defaultProps={{ blackFriday: true }}
      durationInFrames={Lazerhall.DURATION_IN_FRAMES}
      fps={Lazerhall.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const SmasComposition = () => {
  return (
    <RemotionComposition
      id="SmasAd"
      component={Smas.SmasAd}
      durationInFrames={Smas.DURATION_IN_FRAMES}
      fps={Smas.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const Rf3SmasComposition = () => {
  return (
    <RemotionComposition
      id="Rf3SmasAd"
      component={Rf3.Rf3SmasAd}
      durationInFrames={Rf3.DURATION_IN_FRAMES}
      fps={Rf3.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallStyleDemoComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallStyleDemo"
      component={LazerhallStyleDemo}
      durationInFrames={DEMO_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallDecemberComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallDecember"
      component={LazerhallAd}
      defaultProps={{ december: true }}
      durationInFrames={Lazerhall.DURATION_IN_FRAMES}
      fps={Lazerhall.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const SmasDecemberComposition = () => {
  return (
    <RemotionComposition
      id="SmasDecember"
      component={Smas.SmasAd}
      defaultProps={{ december: true }}
      durationInFrames={Smas.DURATION_IN_FRAMES}
      fps={Smas.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallIplReelComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallIplReel"
      component={IplReel}
      durationInFrames={IPL_REEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const ProcedureReelCompositions = () => {
  return (
    <>
      <RemotionComposition
        id="IplTherapy"
        component={IplTherapyReel}
        durationInFrames={REELS.ipl.duration}
        fps={30}
        width={1080}
        height={1920}
      />
      <RemotionComposition
        id="MicroneedlingRf"
        component={MicroneedlingRfReel}
        durationInFrames={REELS.rf.duration}
        fps={30}
        width={1080}
        height={1920}
      />
      <RemotionComposition
        id="SmasLifting"
        component={SmasLiftingReel}
        durationInFrames={REELS.smas.duration}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

export const SmasCleanComposition = () => {
  return (
    <RemotionComposition
      id="SmasClean"
      component={Smas.SmasAd}
      defaultProps={{ december: true, clean: true }}
      durationInFrames={Smas.DURATION_IN_FRAMES}
      fps={Smas.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallDecemberCleanComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallDecemberClean"
      component={LazerhallAd}
      defaultProps={{ december: true, clean: true }}
      durationInFrames={Lazerhall.DURATION_IN_FRAMES}
      fps={Lazerhall.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const RfLiftingCleanComposition = () => {
  return (
    <RemotionComposition
      id="RfLiftingClean"
      component={RfLifting.RfLiftingAd}
      defaultProps={{ clean: true }}
      durationInFrames={RfLifting.DURATION_IN_FRAMES}
      fps={RfLifting.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const Rf3SmasCleanComposition = () => {
  return (
    <RemotionComposition
      id="Rf3SmasClean"
      component={Rf3.Rf3SmasAd}
      defaultProps={{ clean: true }}
      durationInFrames={Rf3.DURATION_IN_FRAMES}
      fps={Rf3.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const LazerhallDecemberHalfComposition = () => {
  return (
    <RemotionComposition
      id="LazerhallDecember50"
      component={LazerhallAd}
      defaultProps={{ december: true, decemberHalf: true }}
      durationInFrames={Lazerhall.DURATION_IN_FRAMES}
      fps={Lazerhall.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const Rf3SmasDecemberComposition = () => {
  return (
    <RemotionComposition
      id="Rf3SmasDecember"
      component={Rf3.Rf3SmasAd}
      defaultProps={{ december: true }}
      durationInFrames={Rf3.DURATION_IN_FRAMES}
      fps={Rf3.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const SmasDecember50Composition = () => {
  return (
    <RemotionComposition
      id="SmasDecember50"
      component={Smas.SmasAd}
      defaultProps={{ december: true, decemberDiscount: "-50%" }}
      durationInFrames={Smas.DURATION_IN_FRAMES}
      fps={Smas.FPS}
      width={1080}
      height={1920}
    />
  );
};

export const MenzilianWaxKiwiComposition = () => {
  return (
    <RemotionComposition
      id="MenzilianWaxKiwi"
      component={WaxKiwiReel}
      durationInFrames={MENZILIAN_WAX_DURATION}
      fps={MENZILIAN_FPS}
      width={1080}
      height={1920}
    />
  );
};

export const ManzilianAdComposition = () => {
  return (
    <RemotionComposition
      id="ManzilianAd"
      component={ManzilianAd}
      durationInFrames={MANZILIAN_AD_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const ManzilianExpertComposition = () => {
  return (
    <RemotionComposition
      id="ManzilianExpert"
      component={ManzilianExpert}
      durationInFrames={MANZILIAN_EXPERT_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const ManzilianAwkwardComposition = () => {
  return (
    <RemotionComposition
      id="ManzilianAwkward"
      component={ManzilianAwkward}
      durationInFrames={MANZILIAN_AWKWARD_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const ManzilianAwkwardOverlayComposition = () => {
  return (
    <RemotionComposition
      id="ManzilianAwkwardOverlay"
      component={ManzilianAwkward}
      defaultProps={{ overlayOnly: true }}
      durationInFrames={AWKWARD_OVERLAY_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
