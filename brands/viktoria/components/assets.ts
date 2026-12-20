// Every file for this brand is imported from ../assets so the bundler serves it.
import src29 from "../assets/video/src_29.mp4";
import src48 from "../assets/video/src_48.mp4";
import src54 from "../assets/video/src_54.mp4";
import src84 from "../assets/video/src_84.mp4";
import src114 from "../assets/video/src_114.mp4";
import src144 from "../assets/video/src_144.mp4";
import src174 from "../assets/video/src_174.mp4";
import src204 from "../assets/video/src_204.mp4";
import src234 from "../assets/video/src_234.mp4";
import src264 from "../assets/video/src_264.mp4";
import src294 from "../assets/video/src_294.mp4";
import src324 from "../assets/video/src_324.mp4";
import src354 from "../assets/video/src_354.mp4";
import tomato from "../assets/video/tomato.mp4";
import voice from "../assets/audio/voice-clean.m4a";
import music from "../assets/audio/blitz-music.m4a";
import whoosh from "../assets/sfx/whoosh.wav";
import pop from "../assets/sfx/pop.wav";
import ding from "../assets/sfx/ding.wav";
import scratch from "../assets/sfx/scratch.wav";
import chime from "../assets/sfx/chime.wav";
import kaching from "../assets/sfx/kaching.wav";
import boop from "../assets/sfx/boop.wav";

// Footage chunks of IMG_8240.MOV, keyed by their start second in the original.
export const CHUNKS = {
  src_29: src29,
  src_48: src48,
  src_54: src54,
  src_84: src84,
  src_114: src114,
  src_144: src144,
  src_174: src174,
  src_204: src204,
  src_234: src234,
  src_264: src264,
  src_294: src294,
  src_324: src324,
  src_354: src354,
} as const;

export const TOMATO = tomato;
export const VOICE = voice;
export const MUSIC = music;
export const SFX = { whoosh, pop, ding, scratch, chime, kaching, boop } as const;
