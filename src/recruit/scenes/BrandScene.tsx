import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Grid, HudBox, Kicker, Rule, Shot, Streaks, ease } from "../kit";
import { at } from "../timeline";
import { Whip } from "../../ua/components/Whip";

// «Drive4USA might be exactly what you're looking for.» — brand type over a
// blurred pass along the rig, then the real setup (photo cut-out) drives in.
const BRAND = at("brand", 3.88);
const RIG = at("brand", 5.0); // «might be…»
const LABELS = RIG + 14;
const DIFFERENT = at("brand", 5.84); // «…what you're looking for»

export const BrandScene: React.FC = () => {
  const frame = useCurrentFrame();
  const brand = ease(frame, BRAND, 12);
  const rig = interpolate(frame, [RIG, RIG + 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const sweep = interpolate(frame, [BRAND + 8, BRAND + 26], [-40, 140], CLAMP);
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: "#03101f" }}>
        <Shot src="recruit/video/clip3.mp4" trim={0.4} rate={1} zoom={[1.15, 1.25]} filter="blur(10px) brightness(0.8) saturate(1)" to={110} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,27,64,0.8) 0%, rgba(4,27,64,0.3) 50%, rgba(4,27,64,0.8) 100%)" }} />
        <Grid opacity={0.05} />
        <Streaks speed={70} opacity={0.35} />

        {/* DRIVE4USA with tracking collapse and a light sweep */}
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Kicker style={{ opacity: ease(frame, BRAND + 4), marginBottom: 10 }}>NOW HIRING</Kicker>
          <div style={{ position: "relative", overflow: "hidden", padding: "0 20px" }}>
            <div
              style={{
                fontFamily: BEBAS,
                fontSize: 250,
                lineHeight: 1,
                color: COLORS.white,
                opacity: brand,
                letterSpacing: `${interpolate(brand, [0, 1], [0.45, 0.02])}em`,
                scale: String(punch(frame, BRAND + 12, 0.03, 2, 8)),
              }}
            >
              DRIVE<span style={{ color: COLORS.red }}>4</span>USA
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-18deg)", mixBlendMode: "overlay" }} />
          </div>
        </div>
        <Rule x={190} y={598} w={700} start={BRAND + 10} d={12} h={5} />

        {/* The real setup drives in from the right */}
        <div
          style={{
            position: "absolute",
            top: 820,
            left: 40,
            width: 1000,
            translate: `${(1 - rig) * 1200}px 0`,
            filter: rig < 0.97 ? `blur(${(1 - rig) * 10}px)` : "drop-shadow(0 30px 30px rgba(0,0,0,0.55))",
          }}
        >
          <Img src={staticFile("recruit/img/setup-cutout.png")} style={{ width: "100%" }} />
        </div>
        <HudBox x={50} y={850} w={980} h={370} start={LABELS} />

        {/* PICKUP + CAR HAULER callouts */}
        <div style={{ position: "absolute", top: 760, left: 90, opacity: ease(frame, LABELS + 2), translate: `0 ${(1 - ease(frame, LABELS + 2)) * 20}px` }}>
          <Tag>PICKUP</Tag>
        </div>
        <div style={{ position: "absolute", top: 760, right: 90, opacity: ease(frame, LABELS + 8), translate: `0 ${(1 - ease(frame, LABELS + 8)) * 20}px` }}>
          <Tag red>CAR HAULER</Tag>
        </div>

        <div style={{ position: "absolute", top: 1300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 1, color: COLORS.white }}>
          <MaskReveal start={LABELS + 4} duration={9}>
            <div style={{ fontSize: 120 }}>
              PICKUP <span style={{ color: COLORS.red }}>+</span> CAR HAULER
            </div>
          </MaskReveal>
          <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 46, letterSpacing: "0.2em", marginTop: 18, clipPath: `inset(-20% ${(1 - ease(frame, DIFFERENT, 12)) * 100}% -20% 0)` }}>
            A DIFFERENT WAY TO TRUCK
          </div>
        </div>

        <Sfx at={BRAND} name="whoosh-deep" volume={0.3} />
        <Sfx at={BRAND + 10} name="bass-hit" volume={0.3} />
        <Sfx at={RIG} name="whoosh-fast" volume={0.3} />
        <Sfx at={LABELS} name="lock" volume={0.2} />
        <Sfx at={LABELS + 8} name="ui-click" volume={0.2} />
        <Sfx at={DIFFERENT} name="whoosh-soft" volume={0.18} />
      </AbsoluteFill>
    </Whip>
  );
};

const Tag: React.FC<{ children: React.ReactNode; red?: boolean }> = ({ children, red }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: red ? "flex-end" : "flex-start" }}>
    <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 32, letterSpacing: "0.22em", color: COLORS.white, background: red ? COLORS.red : "rgba(255,255,255,0.14)", border: red ? undefined : "2px solid rgba(255,255,255,0.7)", padding: "10px 18px 8px" }}>
      {children}
    </div>
    <div style={{ width: 3, height: 70, background: red ? COLORS.red : "rgba(255,255,255,0.8)", marginLeft: red ? 0 : 30, marginRight: red ? 60 : 0 }} />
  </div>
);
