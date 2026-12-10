import React from "react";
import { ProcedureReel, Shot, reelDuration } from "./ProcedureReel";
import iplCheek from "../assets/video/ipl/cheek-handpiece.mp4";
import iplDevice from "../assets/video/ipl/device.mp4";
import iplDeviceScreen from "../assets/video/ipl/device-screen.mp4";
import iplFaceCloseup from "../assets/video/ipl/face-closeup.mp4";
import iplGel from "../assets/video/ipl/gel-goggles.mp4";
import iplHandpieceSide from "../assets/video/ipl/handpiece-side.mp4";
import iplHandpieceTop from "../assets/video/ipl/handpiece-top.mp4";
import iplCloseup from "../assets/video/ipl/ipl-closeup.mp4";
import iplSpecialistA from "../assets/video/ipl/specialist-a.mp4";
import iplSpecialistB from "../assets/video/ipl/specialist-b.mp4";
import iplWideFlashes from "../assets/video/ipl/wide-flashes.mp4";
import rfDeviceWide from "../assets/video/rf/device-wide.mp4";
import rfFace from "../assets/video/rf/face-procedure.mp4";
import rfHand from "../assets/video/rf/hand-handpiece.mp4";
import smas1 from "../assets/video/smas/smas-1.mp4";
import smas2 from "../assets/video/smas/smas-2.mp4";
import smas3 from "../assets/video/smas/smas-3.mp4";
import iplMusic from "../assets/audio/reel-ipl.m4a";
import rfMusic from "../assets/audio/reel-rf.m4a";
import smasMusic from "../assets/audio/reel-smas.m4a";

// Every procedure clip in the project is used; ranges skip in-clip cuts,
// the RF reference's own dissolves and the face massage shot.
const IPL: Shot[] = [
  { src: iplDeviceScreen, start: 12.5, length: 2.6 }, // setting up the device
  { src: iplGel, start: 0.2, length: 2.6 }, // gel and goggles
  { src: iplCloseup, start: 1.0, length: 2.4 }, // 590 nm handpiece close-up
  { src: iplHandpieceTop, start: 0.4, length: 2.4 }, // pulse from above
  { src: iplWideFlashes, start: 0.6, length: 2.6 }, // specialist, light flashes
  { src: iplCheek, start: 0.1, length: 1.8 }, // handpiece on the cheek
  { src: iplHandpieceSide, start: 2.0, length: 2.4 },
  { src: iplCloseup, start: 3.0, length: 1.9 }, // orange flash
  { src: iplSpecialistA, start: 2.0, length: 2.6 },
  { src: iplDevice, start: 0.3, length: 2.4 }, // device with flashes
  { src: iplHandpieceTop, start: 8.6, length: 2.4 },
  { src: iplSpecialistB, start: 0.5, length: 2.4 },
  { src: iplFaceCloseup, start: 0.5, length: 2.6 }, // face in goggles
  { src: iplWideFlashes, start: 9.5, length: 2.4 },
  { src: iplHandpieceSide, start: 11.0, length: 2.4 },
  { src: iplCloseup, start: 5.4, length: 2.4 }, // soothing mask after
  { src: iplFaceCloseup, start: 2.6, length: 2.4 },
];

const RF: Shot[] = [
  { src: rfDeviceWide, start: 0.2, length: 1.9 }, // specialist at the device
  { src: rfFace, start: 0.3, length: 2.5 }, // microneedle handpiece close-up
  { src: rfDeviceWide, start: 6.0, length: 1.9 }, // setting the programme
  { src: rfHand, start: 0.0, length: 1.9 }, // handpiece, blue light
  { src: rfFace, start: 3.6, length: 2.8 }, // treatment on the face
  { src: rfHand, start: 2.0, length: 2.1 }, // treatment on the hand
  { src: rfDeviceWide, start: 2.2, length: 1.9 },
  { src: rfHand, start: 4.25, length: 1.35 }, // macro
  { src: rfFace, start: 7.1, length: 3.0 }, // specialist and face
  { src: rfDeviceWide, start: 4.25, length: 1.65 },
  { src: rfHand, start: 5.75, length: 1.2 }, // wide
  { src: rfFace, start: 10.1, length: 1.0 },
];

const SMAS: Shot[] = [
  { src: smas1, start: 7.0, length: 2.6 }, // specialist at the device
  { src: smas3, start: 3.7, length: 2.6 }, // marking the jawline
  { src: smas1, start: 0.3, length: 2.8 }, // handpiece under the jaw
  { src: smas2, start: 13.0, length: 2.8 }, // handpiece on the cheek
  { src: smas3, start: 9.0, length: 2.6 }, // along the marking
  { src: smas2, start: 6.0, length: 2.6 }, // specialist, frontal
  { src: smas1, start: 12.0, length: 2.6 }, // forehead close-up
  { src: smas2, start: 0.5, length: 2.4 },
  { src: smas3, start: 6.4, length: 2.2 }, // profile measure
  { src: smas1, start: 3.5, length: 2.6 },
  { src: smas2, start: 16.0, length: 2.8 },
];

export const REELS = {
  ipl: { shots: IPL, music: iplMusic, duration: reelDuration(IPL) },
  rf: { shots: RF, music: rfMusic, duration: reelDuration(RF) },
  smas: { shots: SMAS, music: smasMusic, duration: reelDuration(SMAS) },
};

export const IplTherapyReel: React.FC = () => <ProcedureReel {...REELS.ipl} />;
export const MicroneedlingRfReel: React.FC = () => <ProcedureReel {...REELS.rf} />;
export const SmasLiftingReel: React.FC = () => <ProcedureReel {...REELS.smas} />;
