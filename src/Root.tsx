import "./index.css";
import { MyComposition } from "./Composition";
import { LoadCombosComposition } from "./loadcombos/LoadCombos";
import { LoadCombosRuComposition } from "./ru/LoadCombosRu";
import { SetupStoryComposition } from "./v3/SetupStory";
import { TrailerRentalUaComposition } from "./ua/TrailerRentalUa";
import { DriverRecruitComposition } from "./recruit/DriverRecruit";
import { TrailerRentalComposition } from "./rental/TrailerRental";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <LoadCombosComposition />
      <LoadCombosRuComposition />
      <SetupStoryComposition />
      <TrailerRentalUaComposition />
      <DriverRecruitComposition />
      <TrailerRentalComposition />
    </>
  );
};
