import "./index.css";
import {
  BlackFridayComposition,
  IplComposition,
  LazerhallBlackFridayComposition,
  LazerhallComposition,
  LazerhallDecemberComposition,
  LazerhallIplReelComposition,
  LazerhallStyleDemoComposition,
  MyComposition,
  ProcedureReelCompositions,
  Rf3SmasComposition,
  RfLifting2Composition,
  RfLiftingComposition,
  SmasComposition,
  SmasDecemberComposition,
} from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <LazerhallComposition />
      <LazerhallBlackFridayComposition />
      <LazerhallDecemberComposition />
      <BlackFridayComposition />
      <RfLiftingComposition />
      <RfLifting2Composition />
      <IplComposition />
      <SmasComposition />
      <SmasDecemberComposition />
      <Rf3SmasComposition />
      <LazerhallStyleDemoComposition />
      <LazerhallIplReelComposition />
      <ProcedureReelCompositions />
    </>
  );
};
