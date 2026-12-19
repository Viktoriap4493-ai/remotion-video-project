import "./index.css";
import { Composition } from "remotion";
import { CARPET_DURATION, CARPET_FPS, CarpetReel } from "../brands/carpet/CarpetReel";
import {
  BlackFridayComposition,
  IplComposition,
  LazerhallBlackFridayComposition,
  LazerhallComposition,
  LazerhallDecemberCleanComposition,
  LazerhallDecemberComposition,
  LazerhallDecemberHalfComposition,
  LazerhallIplReelComposition,
  LazerhallStyleDemoComposition,
  MyComposition,
  ProcedureReelCompositions,
  Rf3SmasCleanComposition,
  Rf3SmasComposition,
  Rf3SmasDecemberComposition,
  RfLifting2Composition,
  RfLiftingCleanComposition,
  RfLiftingComposition,
  SmasComposition,
  SmasCleanComposition,
  SmasDecember50Composition,
  SmasDecemberComposition,
} from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <LazerhallComposition />
      <LazerhallBlackFridayComposition />
      <LazerhallDecemberComposition />
      <LazerhallDecemberHalfComposition />
      <LazerhallDecemberCleanComposition />
      <BlackFridayComposition />
      <RfLiftingComposition />
      <RfLiftingCleanComposition />
      <RfLifting2Composition />
      <IplComposition />
      <SmasComposition />
      <SmasDecemberComposition />
      <SmasDecember50Composition />
      <SmasCleanComposition />
      <Rf3SmasComposition />
      <Rf3SmasDecemberComposition />
      <Rf3SmasCleanComposition />
      <LazerhallStyleDemoComposition />
      <LazerhallIplReelComposition />
      <ProcedureReelCompositions />
      <Composition
        id="CarpetReel"
        component={CarpetReel}
        durationInFrames={CARPET_DURATION}
        fps={CARPET_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CarpetReelNoMusic"
        component={CarpetReel}
        durationInFrames={CARPET_DURATION}
        fps={CARPET_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withMusic: false }}
      />
    </>
  );
};
