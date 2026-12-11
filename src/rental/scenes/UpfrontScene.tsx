import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_IN, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Grid, Shade, Shot, Streaks, ease } from "../../recruit/kit";
import { at } from "../timeline";

// «No huge upfront investment, just the equipment and support you need to
// keep moving.» — the rig drives at and past the camera.
const NO = at("upfront", 15.16);
const UPFRONT = at("upfront", 15.76);
const A_OUT = at("upfront", 16.85);
const TRAILER = at("upfront", 17.32); // «the equipment…»
const SUPPORT = at("upfront", 17.86);
const KEEP = at("upfront", 18.7);
const CUT = at("upfront", 17.2);

export const UpfrontScene: React.FC = () => {
  const frame = useCurrentFrame();
  const aOut = interpolate(frame, [A_OUT, A_OUT + 5], [0, 1], { ...CLAMP, easing: EASE_IN });
  const strike = ease(frame, UPFRONT + 8, 8);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Shot src="recruit/video/clip4.mp4" to={CUT} trim={6.2} rate={1.0} zoom={[1.4, 1.25]} origin="50% 45%" />
      <Shot src="recruit/video/clip4.mp4" from={CUT} trim={8.4} rate={0.8} zoom={[1.3, 1.4]} origin="50% 0%" />
      <Shade top={0.85} bottom={0.35} all={0.1} />
      <AbsoluteFill style={{ opacity: 0.6 }}>
        <Grid opacity={0.04} drift={2} />
      </AbsoluteFill>
      <Streaks speed={95} opacity={0.5} />
      <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [CUT - 1, CUT, CUT + 5], [0, 0.3, 0], CLAMP), pointerEvents: "none" }} />

      {/* NO HUGE UPFRONT INVESTMENT */}
      {aOut < 1 ? (
        <div style={{ position: "absolute", top: 190, left: 70, fontFamily: BEBAS, lineHeight: 0.92, color: COLORS.white, opacity: 1 - aOut, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ background: COLORS.red, padding: "14px 30px 0", fontSize: 200, opacity: ease(frame, NO, 3), scale: String(interpolate(ease(frame, NO, 6), [0, 1], [1.6, 1]) * punch(frame, NO + 6, 0.06, 2, 7)) }}>NO</div>
            <MaskReveal start={NO + 5} duration={7} from="left">
              <div style={{ fontSize: 200 }}>HUGE</div>
            </MaskReveal>
          </div>
          <div style={{ position: "relative", display: "inline-block", marginTop: 10 }}>
            <MaskReveal start={UPFRONT} duration={8}>
              <div style={{ fontSize: 140 }}>UPFRONT</div>
            </MaskReveal>
            <MaskReveal start={UPFRONT + 6} duration={8}>
              <div style={{ fontSize: 140, color: COLORS.yellow }}>INVESTMENT</div>
            </MaskReveal>
            <div style={{ position: "absolute", left: 0, bottom: -6, height: 12, width: `${strike * 100}%`, background: COLORS.red }} />
          </div>
        </div>
      ) : null}

      {/* TRAILER + SUPPORT → KEEP MOVING FORWARD */}
      {frame >= TRAILER - 2 ? (
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 170 }}>
            <span style={{ opacity: ease(frame, TRAILER - 2, 3), translate: `${(1 - ease(frame, TRAILER - 2, 7)) * -300}px 0` }}>TRAILER</span>
            <span style={{ color: COLORS.red, opacity: ease(frame, SUPPORT - 6, 3), scale: String(interpolate(ease(frame, SUPPORT - 6, 6), [0, 1], [2, 1])) }}>+</span>
            <span style={{ opacity: ease(frame, SUPPORT, 3), translate: `${(1 - ease(frame, SUPPORT, 7)) * 300}px 0` }}>SUPPORT</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 24, fontFamily: GILROY, fontWeight: 800, fontSize: 56, letterSpacing: "0.14em", clipPath: `inset(-20% ${(1 - ease(frame, KEEP, 10)) * 100}% -20% 0)` }}>
            KEEP MOVING <span style={{ color: COLORS.yellow }}>FORWARD</span>
            <span style={{ display: "flex", gap: 2 }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ color: COLORS.red, opacity: interpolate((frame - KEEP - i * 3) % 18, [0, 6, 18], [0.25, 1, 0.25], CLAMP) }}>
                  ›
                </span>
              ))}
            </span>
          </div>
        </div>
      ) : null}

      <Sfx at={NO} name="impact-strong" volume={0.36} />
      <Sfx at={UPFRONT} name="whoosh-fast" volume={0.2} />
      <Sfx at={UPFRONT + 8} name="hard-stop" volume={0.24} />
      <Sfx at={CUT - 1} name="whoosh-deep" volume={0.26} />
      <Sfx at={SUPPORT - 6} name="punch" volume={0.22} />
      <Sfx at={KEEP} name="rise-whoosh" volume={0.2} />
    </AbsoluteFill>
  );
};
