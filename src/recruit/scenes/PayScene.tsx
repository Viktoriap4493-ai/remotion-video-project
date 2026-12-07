import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Shade, Shot, Streaks, ease } from "../kit";
import { at } from "../timeline";

// «Get paid every week and keep moving forward.» — the rig passes the camera
// in light slow motion; EVERY WEEK dominates.
const PAID = at("pay", 22.82);
const EVERY = at("pay", 23.24);
const WEEK = at("pay", 23.52);
const KEEP = at("pay", 24.1);

export const PayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = frame >= WEEK && frame < WEEK + 10 ? Math.sin(frame * 3.3) * (WEEK + 10 - frame) * 2.6 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", translate: `${shake * 0.5}px ${shake}px`, scale: shake ? "1.03" : undefined }}>
      <AbsoluteFill style={{ scale: String(punch(frame, WEEK, 0.05, 2, 10)) }}>
        <Shot src="recruit/video/clip4.mp4" trim={8.0} rate={0.8} zoom={[1.3, 1.4]} origin="50% 0%" to={80} />
      </AbsoluteFill>
      <Shade top={0.92} bottom={0.3} />
      <Streaks speed={110} opacity={0.55} />

      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.92, color: COLORS.white, textShadow: "0 10px 50px rgba(0,0,0,0.65)" }}>
        <div style={{ fontSize: 120, letterSpacing: "0.06em", opacity: ease(frame, PAID - 2, 4), translate: `${(1 - ease(frame, PAID - 2, 7)) * -300}px 0` }}>GET PAID</div>
        <div style={{ fontSize: 270, opacity: ease(frame, EVERY, 3), scale: String(interpolate(ease(frame, EVERY, 6), [0, 1], [1.5, 1])) }}>EVERY</div>
        <div style={{ fontSize: 330, color: COLORS.red, marginTop: -10, opacity: ease(frame, WEEK - 1, 2), scale: String(interpolate(ease(frame, WEEK - 1, 6), [0, 1], [1.7, 1]) * punch(frame, WEEK + 5, 0.05, 2, 8)), textShadow: "0 0 50px rgba(227,16,27,0.45)" }}>
          WEEK
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30, fontFamily: GILROY, fontWeight: 800, fontSize: 52, letterSpacing: "0.16em", clipPath: `inset(-20% ${(1 - ease(frame, KEEP, 10)) * 100}% -20% 0)` }}>
          KEEP MOVING FORWARD
          <span style={{ display: "flex", gap: 4 }}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ color: COLORS.red, opacity: interpolate((frame - KEEP - i * 3) % 18, [0, 6, 18], [0.25, 1, 0.25], CLAMP) }}>
                ›
              </span>
            ))}
          </span>
        </div>
      </div>
      <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [WEEK - 1, WEEK, WEEK + 6], [0, 0.4, 0], CLAMP), pointerEvents: "none" }} />

      <Sfx at={PAID - 3} name="whoosh-fast" volume={0.26} />
      <Sfx at={EVERY} name="punch" volume={0.24} />
      <Sfx at={WEEK - 1} name="impact-strong" volume={0.5} />
      <Sfx at={KEEP} name="rise-whoosh" volume={0.2} />
    </AbsoluteFill>
  );
};
