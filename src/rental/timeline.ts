// Drive4USA owner-operator trailer rental ad (English), 1080×1920 @ 30 fps.
// The supplied voiceover (public/rental/voiceover.mp3, used as is) starts at
// VO_AT; word times (seconds) come from a word-level transcription of it.
export const FPS = 30;
export const VO_AT = 4;
export const w = (sec: number) => Math.round(sec * FPS) + VO_AT;

export const SCENES = {
  hook: { from: 0, to: 104 }, // «Got a truck, but no trailer? We've got you covered.»
  rent: { from: 104, to: 268 }, // «Rent a 3-car hauler trailer from Drive4USA for just $699 a month.»
  benefits: { from: 268, to: 456 }, // «Get more than just a trailer. Enjoy our own dispatch support, …»
  upfront: { from: 456, to: 590 }, // «No huge upfront investment, just the equipment and support…»
  cta: { from: 590, to: 848 }, // «Ready to get on the road? Call or text Drive4USA today and join our team.»
} as const;

export type SceneName = keyof typeof SCENES;
export const DURATION_IN_FRAMES = SCENES.cta.to;
export const sceneLength = (name: SceneName) => SCENES[name].to - SCENES[name].from;
export const at = (scene: SceneName, sec: number) => w(sec) - SCENES[scene].from;
/** End card start (absolute frame): «Call or text…». */
export const CARD_AT = w(20.76);
