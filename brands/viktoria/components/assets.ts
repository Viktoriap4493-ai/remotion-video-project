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
import p0 from "../assets/video2/p_0.mp4";
import p30 from "../assets/video2/p_30.mp4";
import p60 from "../assets/video2/p_60.mp4";
import p90 from "../assets/video2/p_90.mp4";
import p120 from "../assets/video2/p_120.mp4";
import p150 from "../assets/video2/p_150.mp4";
import p180 from "../assets/video2/p_180.mp4";
import p210 from "../assets/video2/p_210.mp4";
import p240 from "../assets/video2/p_240.mp4";
import p270 from "../assets/video2/p_270.mp4";
import p300 from "../assets/video2/p_300.mp4";
import p330 from "../assets/video2/p_330.mp4";
import voice2p1 from "../assets/audio/voice2-clean.m4a";
import voice2p2 from "../assets/audio/voice2-nobreath.m4a";
import music2p1 from "../assets/audio/blitz2-music-p1.m4a";
import music2p2 from "../assets/audio/blitz2-music-p2.m4a";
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

// v2 source (IMG_3687.MOV, already trimmed by the client), 32 s chunks keyed
// by start second, colour untouched.
export const CHUNKS2 = {
  p_0: p0,
  p_30: p30,
  p_60: p60,
  p_90: p90,
  p_120: p120,
  p_150: p150,
  p_180: p180,
  p_210: p210,
  p_240: p240,
  p_270: p270,
  p_300: p300,
  p_330: p330,
} as const;
// part 1 keeps the approved sound; part 2 has breaths removed
export const VOICE2: Record<number, string> = { 1: voice2p1, 2: voice2p2 };
export const MUSIC2 = { 1: music2p1, 2: music2p2 } as const;
