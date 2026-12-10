import "./index.css";
import {
  BlackFridayComposition,
  IplComposition,
  LazerhallBlackFridayComposition,
  LazerhallComposition,
  LazerhallDecemberCleanComposition,
  LazerhallDecemberComposition,
  LazerhallIplReelComposition,
  LazerhallStyleDemoComposition,
  MyComposition,
  ProcedureReelCompositions,
  Rf3SmasCleanComposition,
  Rf3SmasComposition,
  RfLifting2Composition,
  RfLiftingCleanComposition,
  RfLiftingComposition,
  SmasComposition,
  SmasCleanComposition,
  SmasDecemberComposition,
} from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <LazerhallComposition />
      <LazerhallBlackFridayComposition />
      <LazerhallDecemberComposition />
      <LazerhallDecemberCleanComposition />
      <BlackFridayComposition />
      <RfLiftingComposition />
      <RfLiftingCleanComposition />
      <RfLifting2Composition />
      <IplComposition />
      <SmasComposition />
      <SmasDecemberComposition />
      <SmasCleanComposition />
      <Rf3SmasComposition />
      <Rf3SmasCleanComposition />
      <LazerhallStyleDemoComposition />
      <LazerhallIplReelComposition />
      <ProcedureReelCompositions />
    </>
  );
};
