// Drive4USA CDL driver recruitment ad (English), 1080×1920 @ 30 fps.
// The voiceover (public/recruit/voiceover.wav, long pauses already cut)
// starts at VO_AT; word times below come from a word-level transcription
// of that file (seconds) → composition frames via `w()`.
export const FPS = 30;
export const VO_AT = 4;
export const w = (sec: number) => Math.round(sec * FPS) + VO_AT;

export const SCENES = {
  hook: { from: 0, to: 112 }, // «CDL driver looking for your next opportunity in trucking?»
  brand: { from: 112, to: 214 }, // «Drive4USA might be exactly what you're looking for.»
  capacity: { from: 214, to: 360 }, // «Hit the road … hauling up to 36,000 pounds.»
  earning: { from: 360, to: 502 }, // «Enjoy competitive earning potential, consistent miles, …»
  dispatch: { from: 502, to: 680 }, // «With 24/7 dispatch support … never on the road alone.»
  pay: { from: 680, to: 757 }, // «Get paid every week and keep moving forward.»
  cta: { from: 757, to: 990 }, // «Ready for a different way to truck? Join Drive4USA. Call or text today.»
} as const;

export type SceneName = keyof typeof SCENES;
export const DURATION_IN_FRAMES = SCENES.cta.to;
export const sceneLength = (name: SceneName) => SCENES[name].to - SCENES[name].from;
/** Word time (seconds in the VO) → frame relative to the start of `scene`. */
export const at = (scene: SceneName, sec: number) => w(sec) - SCENES[scene].from;
