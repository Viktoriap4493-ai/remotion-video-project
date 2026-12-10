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
  Rf3SmasComposition,
  RfLifting2Composition,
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
      <RfLifting2Composition />
      <IplComposition />
      <SmasComposition />
      <SmasDecemberComposition />
      <SmasCleanComposition />
      <Rf3SmasComposition />
      <LazerhallStyleDemoComposition />
      <LazerhallIplReelComposition />
      <ProcedureReelCompositions />
    </>
  );
};
