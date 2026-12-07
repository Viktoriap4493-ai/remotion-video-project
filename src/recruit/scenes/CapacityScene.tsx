import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { RollingNumber } from "../../loadcombos/components/RollingNumber";
import { Sfx } from "../../loadcombos/components/Sfx";
import { HudBox, Kicker, Rule, Shade, Shot, ease } from "../kit";
import { at } from "../timeline";

// «Hit the road with our pickup and car hauler setup, hauling up to
// 36,000 pounds.» — the rig drives at the camera, the number takes over.
const ROAD = at("capacity", 7.16);
const SETUP = at("capacity", 8.02); // «pickup and car hauler setup»
const UPTO = at("capacity", 9.58); // «hauling up to»
const ROLL = UPTO + 4;
const LAND = at("capacity", 10.7); // «…thousand»
const LB = at("capacity", 11.16); // «pounds»
const BUILT = LB + 8;

export const CapacityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = frame >= LAND && frame < LAND + 10 ? Math.sin(frame * 3.1) * (LAND + 10 - frame) * 2.4 : 0;
  const numIn = ease(frame, ROLL, 6);
  const dim = interpolate(frame, [UPTO - 4, UPTO + 6], [0, 0.3], CLAMP);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ translate: `${shake * 0.5}px ${shake}px` }}>
        <Shot src="recruit/video/clip4.mp4" trim={3.0} rate={1.25} zoom={[1.55, 1.18]} origin="50% 44%" to={146} />
      </AbsoluteFill>
      <Shade top={0.8} bottom={0.4} all={dim} />

      {/* «Hit the road» kicker and the HUD lock on the rig */}
      <div style={{ position: "absolute", top: 210, left: 70, opacity: ease(frame, ROAD) * (1 - ease(frame, UPTO - 4, 5)) }}>
        <Kicker>HIT THE ROAD</Kicker>
      </div>
      {frame < UPTO ? (
        <>
          <HudBox x={160} y={760} w={760} h={420} start={SETUP} />
          <div style={{ position: "absolute", top: 1200, left: 160, fontFamily: GILROY, fontWeight: 800, fontSize: 30, letterSpacing: "0.22em", color: COLORS.white, opacity: ease(frame, SETUP + 6) }}>
            PICKUP + CAR HAULER SETUP
          </div>
        </>
      ) : null}

      {/* UP TO 36,000 LB */}
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 1, color: COLORS.white }}>
        <div style={{ background: COLORS.red, padding: "12px 30px 2px", fontSize: 76, letterSpacing: "0.12em", opacity: ease(frame, UPTO, 4), clipPath: `inset(0 ${(1 - ease(frame, UPTO, 8)) * 100}% 0 0)` }}>
          UP TO
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 18,
            marginTop: 14,
            opacity: numIn,
            scale: String(interpolate(numIn, [0, 1], [1.3, 1]) * punch(frame, LAND, 0.07, 2, 9)),
            textShadow: "0 10px 50px rgba(0,0,0,0.6)",
          }}
        >
          <RollingNumber value="36,000" start={ROLL} land={LAND} idPrefix="cap" style={{ fontSize: 330 }} />
          <span style={{ fontSize: 170, color: COLORS.red, paddingBottom: 24, opacity: ease(frame, LB, 4), translate: `${(1 - ease(frame, LB, 6)) * 80}px 0` }}>LB</span>
        </div>
        <div style={{ position: "relative", width: 900, height: 30, marginTop: 6 }}>
          <Rule x={0} y={10} w={380} start={LAND} d={10} h={4} color="rgba(255,255,255,0.8)" fromRight />
          <Rule x={520} y={10} w={380} start={LAND} d={10} h={4} color="rgba(255,255,255,0.8)" />
        </div>
        <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 50, letterSpacing: "0.18em", marginTop: 26, clipPath: `inset(-20% ${(1 - ease(frame, BUILT, 10)) * 100}% -20% 0)` }}>
          BUILT FOR <span style={{ color: COLORS.red }}>CDL</span> DRIVERS
        </div>
      </div>
      {/* Flash on the landing */}
      <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [LAND - 1, LAND, LAND + 6], [0, 0.35, 0], CLAMP), pointerEvents: "none" }} />

      <Sfx at={ROAD - 2} name="whoosh-soft" volume={0.22} />
      <Sfx at={SETUP} name="scan" volume={0.18} />
      <Sfx at={UPTO} name="riser" volume={0.22} />
      <Sfx at={ROLL} name="roulette" volume={0.22} />
      <Sfx at={LAND} name="impact-strong" volume={0.5} />
      <Sfx at={LB} name="punch" volume={0.26} />
      <Sfx at={BUILT} name="whoosh-fast" volume={0.16} />
    </AbsoluteFill>
  );
};
