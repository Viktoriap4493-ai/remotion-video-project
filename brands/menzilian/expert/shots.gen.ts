// Generated from the edit list (shot files are pre-cut, pre-timed, 1080x1920 30fps, +0.3 s tail).
import vs00 from "../assets/expert/s00_9585.mp4";
import vs01 from "../assets/expert/s01_9585.mp4";
import vs02 from "../assets/expert/s02_9585.mp4";
import vs03 from "../assets/expert/s03_9592.mp4";
import vs04 from "../assets/expert/s04_9592.mp4";
import vs05 from "../assets/expert/s05_7825.mp4";
import vs06 from "../assets/expert/s06_7831.mp4";
import vs07 from "../assets/expert/s07_9559.mp4";
import vs08 from "../assets/expert/s08_9559.mp4";
import vs09 from "../assets/expert/s09_9561.mp4";
import vs10 from "../assets/expert/s10_9560.mp4";
import vs11 from "../assets/expert/s11_9562.mp4";
import vs12 from "../assets/expert/s12_7874.mp4";
import vs13 from "../assets/expert/s13_7834.mp4";
import vs14 from "../assets/expert/s14_7816.mp4";
import vs15 from "../assets/expert/s15_7829.mp4";
import vs16 from "../assets/expert/s16_7923.mp4";
import vs17 from "../assets/expert/s17_7879.mp4";
import vs18 from "../assets/expert/s18_9564.mp4";
import vs19 from "../assets/expert/s19_7835.mp4";
import vs20 from "../assets/expert/s20_7918.mp4";
import voice from "../assets/expert/voice.wav";
import musicBed from "../assets/expert/music-bed.m4a";

export type Grade = "cam" | "bright" | "moody" | "dark" | "wax" | "final";
export const SHOTS: { src: string; from: number; dur: number; grade: Grade }[] = [
  { src: vs00, from: 0, dur: 87, grade: "cam" },
  { src: vs01, from: 87, dur: 53, grade: "cam" },
  { src: vs02, from: 140, dur: 26, grade: "cam" },
  { src: vs03, from: 166, dur: 22, grade: "cam" },
  { src: vs04, from: 188, dur: 166, grade: "cam" },
  { src: vs05, from: 354, dur: 75, grade: "moody" },
  { src: vs06, from: 429, dur: 72, grade: "moody" },
  { src: vs07, from: 501, dur: 48, grade: "bright" },
  { src: vs08, from: 549, dur: 54, grade: "bright" },
  { src: vs09, from: 603, dur: 60, grade: "dark" },
  { src: vs10, from: 663, dur: 60, grade: "dark" },
  { src: vs11, from: 723, dur: 66, grade: "bright" },
  { src: vs12, from: 789, dur: 75, grade: "bright" },
  { src: vs13, from: 864, dur: 76, grade: "moody" },
  { src: vs14, from: 940, dur: 45, grade: "wax" },
  { src: vs15, from: 985, dur: 45, grade: "wax" },
  { src: vs16, from: 1030, dur: 42, grade: "bright" },
  { src: vs17, from: 1072, dur: 61, grade: "bright" },
  { src: vs18, from: 1133, dur: 51, grade: "bright" },
  { src: vs19, from: 1184, dur: 60, grade: "moody" },
  { src: vs20, from: 1244, dur: 150, grade: "final" },
];
export const VOICE = voice;
export const MUSIC = musicBed;
