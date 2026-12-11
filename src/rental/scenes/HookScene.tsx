import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_IN, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS } from "../../loadcombos/fonts";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Shade, Shot, ease } from "../../recruit/kit";
import { at } from "../timeline";

// «Got a truck, but no trailer? We've got you covered.» over the supplied
// hook: the rig jumps over the man in the chair and lands in a blast of dirt.
// He holds the centre, so type sits in a band at the top.
const GOT = at("hook", 0.0);
const TRUCK = at("hook", 0.52);
const NO = at("hook", 1.1);
const A_OUT = at("hook", 1.9);
const WE = at("hook", 2.02); // «We've got you covered»
const COVERED = at("hook", 2.54);
const LAND = 85; // wheels hit the ground
const BLAST = 95; // dirt explodes

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = frame >= LAND && frame < LAND + 12 ? Math.sin(frame * 2.9) * (LAND + 12 - frame) * 2.2 : 0;
  const aOut = interpolate(frame, [A_OUT, A_OUT + 5], [0, 1], { ...CLAMP, easing: EASE_IN });
  const noIn = interpolate(frame, [NO - 2, NO + 6], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", translate: `${shake * 0.6}px ${shake}px`, scale: shake ? "1.03" : undefined }}>
      <AbsoluteFill style={{ scale: String(punch(frame, LAND, 0.05, 2, 10)) }}>
        <Shot src="rental/video/hook.mp4" zoom={[1.1, 1.0]} to={110} filter="contrast(1.08) saturate(1.08)" />
      </AbsoluteFill>
      <Shade top={0.7} bottom={0.15} />

      {/* GOT A TRUCK? / NO TRAILER? */}
      {aOut < 1 ? (
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, opacity: 1 - aOut, textShadow: "0 8px 30px rgba(0,0,0,0.55)" }}>
          <div style={{ fontSize: 170, display: "flex", gap: 26 }}>
            <span style={{ opacity: ease(frame, GOT, 3), scale: String(interpolate(ease(frame, GOT, 6), [0, 1], [1.5, 1])) }}>GOT A</span>
            <span style={{ opacity: ease(frame, TRUCK, 3), scale: String(interpolate(ease(frame, TRUCK, 6), [0, 1], [1.5, 1]) * punch(frame, TRUCK + 6, 0.05, 2, 6)) }}>TRUCK?</span>
          </div>
          <div style={{ marginTop: 14, background: COLORS.red, padding: "18px 46px 4px", translate: `${(1 - noIn) * 1100}px 0`, transform: "skewX(-8deg)", boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
            <div style={{ fontSize: 170, transform: "skewX(8deg)" }}>NO TRAILER?</div>
          </div>
        </div>
      ) : null}

      {/* WE'VE GOT YOU COVERED. — lands with the truck */}
      {frame >= WE ? (
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.92, color: COLORS.white, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 150, letterSpacing: `${interpolate(ease(frame, WE, 12), [0, 1], [0.3, 0.03])}em`, opacity: ease(frame, WE, 4) }}>WE&apos;VE GOT YOU</div>
          <div style={{ fontSize: 250, color: COLORS.yellow, opacity: ease(frame, COVERED, 3), scale: String(interpolate(ease(frame, COVERED, 6), [0, 1], [1.6, 1]) * punch(frame, LAND, 0.08, 2, 9)), textShadow: "0 0 50px rgba(255,210,31,0.35), 0 10px 30px rgba(0,0,0,0.5)" }}>
            COVERED.
          </div>
        </div>
      ) : null}

      <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [BLAST - 1, BLAST, BLAST + 6], [0, 0.3, 0], CLAMP), pointerEvents: "none" }} />

      <Sfx at={0} name="impact-strong" volume={0.4} />
      <Sfx at={TRUCK} name="punch" volume={0.24} />
      <Sfx at={NO - 2} name="whoosh-fast" volume={0.3} />
      <Sfx at={WE} name="whoosh-soft" volume={0.2} />
      <Sfx at={LAND - 1} name="heavy-land" volume={0.45} />
      <Sfx at={BLAST} name="drop-impact" volume={0.35} />
    </AbsoluteFill>
  );
};
