import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_BACK, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Whip } from "../../ua/components/Whip";
import { Shade, Shot } from "../../recruit/kit";
import { HeadsetIcon, LoadingIcon, WrenchIcon } from "../Icons";
import { at } from "../timeline";

// «Get more than just a trailer. Enjoy our own dispatch support, loading
// assistance, and affordable trailer repairs.» — the three benefits stack up
// as a list, each with its own move and its own shot behind.
const MORE = at("benefits", 8.8);
const SHRINK = at("benefits", 10.3);
const DISPATCH = at("benefits", 10.74); // «our own dispatch support»
const LOADING = at("benefits", 12.34);
const REPAIRS = at("benefits", 13.42);

const CUT_A = DISPATCH - 4;
const CUT_B = LOADING - 2;
const CUT_C = REPAIRS - 2;

const Row: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode; enter: "left" | "drop" | "scale"; dim?: number }> = ({ y, start, icon, children, enter, dim = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < start - 2) return null;
  const p = interpolate(frame, [start - 2, start + 7], [0, 1], { ...CLAMP, easing: enter === "drop" ? EASE_BACK : EASE_OUT });
  const move =
    enter === "left"
      ? { translate: `${(1 - p) * -1000}px 0` }
      : enter === "drop"
        ? { translate: `0 ${(1 - p) * -160}px`, opacity: Math.min(1, p * 2) }
        : { scale: String(interpolate(p, [0, 1], [1.3, 1])), opacity: Math.min(1, p * 2) };
  const iconSpin = enter === "scale" ? interpolate(p, [0, 1], [-120, 0]) : 0;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, display: "flex", alignItems: "center", gap: 28, background: "rgba(4,27,64,0.86)", borderLeft: `12px solid ${COLORS.red}`, padding: "22px 30px", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", filter: dim ? `brightness(${1 - dim * 0.35})` : undefined, ...move }}>
      <div style={{ width: 104, height: 104, flex: "0 0 104px", borderRadius: 999, background: COLORS.red, display: "flex", alignItems: "center", justifyContent: "center", rotate: `${iconSpin}deg`, scale: String(punch(frame, start + 7, 0.12, 2, 7)) }}>{icon}</div>
      <div style={{ fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white }}>{children}</div>
    </div>
  );
};

export const BenefitsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shrink = interpolate(frame, [SHRINK, SHRINK + 8], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const d = (n: number) => interpolate(frame, [n, n + 8], [0, 1], CLAMP);
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Shot src="recruit/video/clip2.mp4" to={CUT_A} trim={0.2} rate={1.1} zoom={[1.06, 1.16]} />
        <Shot src="recruit/video/clip4.mp4" from={CUT_A} to={CUT_B} trim={4.2} rate={1.2} zoom={[1.45, 1.3]} origin="50% 45%" />
        <Shot src="ua/video/cta-trailer.mp4" from={CUT_B} to={CUT_C} trim={1.6} rate={1.1} zoom={[1.08, 1.16]} />
        <Shot src="v3/video/welding.mp4" from={CUT_C} trim={0.4} rate={1} zoom={[1.1, 1.22]} origin="45% 55%" />
        <Shade top={0.75} bottom={0.5} all={0.12} />
        {[CUT_A, CUT_B, CUT_C].map((c) => (
          <AbsoluteFill key={c} style={{ background: "white", opacity: interpolate(frame, [c - 1, c, c + 4], [0, 0.25, 0], CLAMP), pointerEvents: "none" }} />
        ))}

        {/* MORE THAN JUST A TRAILER → shrinks to the list header */}
        <div
          style={{
            position: "absolute",
            top: interpolate(shrink, [0, 1], [420, 190]),
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: BEBAS,
            lineHeight: 0.95,
            color: COLORS.white,
            scale: String(interpolate(shrink, [0, 1], [1, 0.46])),
            transformOrigin: "50% 0%",
            textShadow: "0 8px 30px rgba(0,0,0,0.6)",
          }}
        >
          <MaskReveal start={MORE} duration={7}>
            <div style={{ fontSize: 150 }}>MORE THAN</div>
          </MaskReveal>
          <MaskReveal start={MORE + 6} duration={7}>
            <div style={{ fontSize: 190 }}>
              JUST A <span style={{ color: COLORS.yellow }}>TRAILER</span>
            </div>
          </MaskReveal>
        </div>

        <Row y={420} start={DISPATCH} enter="left" icon={<HeadsetIcon size={64} />} dim={d(LOADING)}>
          <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 30, letterSpacing: "0.24em", color: COLORS.yellow, marginBottom: 6 }}>OUR OWN</div>
          <div style={{ fontSize: 96 }}>DISPATCH SUPPORT</div>
        </Row>
        <Row y={640} start={LOADING} enter="drop" icon={<LoadingIcon size={66} />} dim={d(REPAIRS)}>
          <div style={{ fontSize: 104 }}>LOADING</div>
          <div style={{ fontSize: 104, color: COLORS.yellow }}>ASSISTANCE</div>
        </Row>
        <Row y={890} start={REPAIRS} enter="scale" icon={<WrenchIcon size={62} />}>
          <div style={{ fontSize: 90, color: COLORS.yellow }}>AFFORDABLE</div>
          <div style={{ fontSize: 96 }}>TRAILER REPAIRS</div>
        </Row>

        <Sfx at={MORE - 2} name="whoosh-soft" volume={0.22} />
        <Sfx at={MORE + 6} name="punch" volume={0.2} />
        <Sfx at={DISPATCH - 2} name="whoosh-fast" volume={0.26} />
        <Sfx at={DISPATCH + 6} name="notify" volume={0.22} />
        <Sfx at={LOADING - 2} name="whoosh-fast" volume={0.24} />
        <Sfx at={LOADING + 6} name="lock" volume={0.24} />
        <Sfx at={REPAIRS - 2} name="whoosh-fast" volume={0.24} />
        <Sfx at={REPAIRS + 6} name="assembly" volume={0.22} />
      </AbsoluteFill>
    </Whip>
  );
};
