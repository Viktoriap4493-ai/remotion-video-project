import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Shade, Shot, ease } from "../kit";
import { at } from "../timeline";

// «CDL driver looking for your next opportunity in trucking?» over the
// supplied hook: the rig flies over Chicago and lands on a downtown street.
const PANEL = 3; // «CDL driver»
const NEXT = at("hook", 1.4); // «looking for your next opportunity…»
const LAND = 82; // rig touches down on the street
const STARTS = LAND + 2;

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const panel = interpolate(frame, [PANEL, PANEL + 7], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const shake = frame >= LAND && frame < LAND + 9 ? Math.sin(frame * 2.7) * (LAND + 9 - frame) * 2.2 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", translate: `${shake * 0.6}px ${shake}px`, scale: shake ? "1.03" : undefined }}>
      <AbsoluteFill style={{ scale: String(punch(frame, LAND, 0.05, 2, 10)) }}>
        <Shot src="recruit/video/hook.mp4" rate={0.95} zoom={[1.14, 1.0]} to={112} />
      </AbsoluteFill>
      <Shade top={0.15} bottom={0.25} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(3,12,26,0.42) 0%, rgba(3,12,26,0) 60%)" }} />

      {/* CDL DRIVERS panel slams in from the left */}
      <div
        style={{
          position: "absolute",
          top: 700,
          left: 0,
          translate: `${(1 - panel) * -1100}px 0`,
          background: COLORS.red,
          padding: "26px 70px 4px 64px",
          clipPath: "polygon(0 0, 100% 0, calc(100% - 46px) 100%, 0 100%)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          filter: panel < 0.95 ? `blur(${(1 - panel) * 6}px)` : undefined,
        }}
      >
        <div style={{ fontFamily: BEBAS, fontSize: 230, lineHeight: 0.92, color: COLORS.white, letterSpacing: "0.01em", scale: String(punch(frame, PANEL + 7, 0.04, 2, 7)), transformOrigin: "left center" }}>
          CDL DRIVERS
        </div>
      </div>

      <div style={{ position: "absolute", top: 945, left: 64, fontFamily: BEBAS, lineHeight: 1, color: COLORS.white, textShadow: "0 6px 30px rgba(0,0,0,0.65)" }}>
        <MaskReveal start={NEXT} duration={9}>
          <div style={{ fontSize: 108, letterSpacing: `${interpolate(ease(frame, NEXT, 14), [0, 1], [0.12, 0.02])}em` }}>YOUR NEXT OPPORTUNITY</div>
        </MaskReveal>
        <div
          style={{
            fontSize: 170,
            marginTop: 4,
            color: COLORS.white,
            opacity: ease(frame, STARTS, 4),
            scale: String(interpolate(ease(frame, STARTS, 7), [0, 1], [1.45, 1]) * punch(frame, STARTS + 7, 0.04, 2, 7)),
            transformOrigin: "left center",
          }}
        >
          STARTS <span style={{ color: COLORS.red }}>HERE</span>
        </div>
      </div>

      <Sfx at={0} name="impact-strong" volume={0.42} />
      <Sfx at={PANEL - 1} name="whoosh-fast" volume={0.3} />
      <Sfx at={NEXT} name="whoosh-soft" volume={0.2} />
      <Sfx at={LAND - 1} name="heavy-land" volume={0.45} />
      <Sfx at={STARTS} name="punch" volume={0.3} />
    </AbsoluteFill>
  );
};
