import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Shade, Shot, Streaks, ease } from "../kit";
import { at } from "../timeline";
import { Whip } from "../../ua/components/Whip";

// «Enjoy competitive earning potential, consistent miles, and reliable load
// opportunities.» — three fast cuts, one panel each, each with its own move.
const A = at("earning", 12.24); // «competitive earning…»
const CUT_B = at("earning", 13.9);
const B = at("earning", 13.96); // «consistent miles»
const CUT_C = at("earning", 15.1);
const C = at("earning", 15.22); // «reliable load opportunities»

const Index: React.FC<{ n: string; start: number }> = ({ n, start }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 200, left: 70, display: "flex", alignItems: "center", gap: 18, fontFamily: GILROY, fontWeight: 800, color: COLORS.white, opacity: ease(frame, start, 5) }}>
      <span style={{ fontSize: 40, color: COLORS.red }}>{n}</span>
      <span style={{ width: 120 * ease(frame, start, 10), height: 3, background: "rgba(255,255,255,0.7)" }} />
      <span style={{ fontSize: 28, letterSpacing: "0.26em" }}>/ 03</span>
    </div>
  );
};

export const EarningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const panelA = interpolate(frame, [A - 2, A + 6], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Shot src="recruit/video/clip0815.mp4" from={0} to={CUT_B} trim={0.2} zoom={[1.08, 1.2]} pan={[0, -40]} />
        <Shot src="recruit/video/clip1.mp4" from={CUT_B} to={CUT_C} trim={1.6} rate={1.3} zoom={[1.12, 1.2]} />
        <Shot src="recruit/video/clip2.mp4" from={CUT_C} trim={0.3} rate={1.15} zoom={[1.06, 1.16]} />
        <Shade top={0.8} bottom={0.5} />

        {/* 01 — COMPETITIVE EARNING: navy panel slides in from the left */}
        {frame < CUT_B ? (
          <>
            <Index n="01" start={A - 4} />
            <div
              style={{
                position: "absolute",
                top: 290,
                left: 0,
                translate: `${(1 - panelA) * -900}px 0`,
                background: "rgba(4,27,64,0.92)",
                borderLeft: `14px solid ${COLORS.red}`,
                padding: "30px 60px 14px 50px",
                fontFamily: BEBAS,
                lineHeight: 0.95,
                color: COLORS.white,
              }}
            >
              <div style={{ fontSize: 150 }}>COMPETITIVE</div>
              <div style={{ fontSize: 150, color: COLORS.red, clipPath: `inset(-10% ${(1 - ease(frame, A + 8, 10)) * 100}% -10% 0)` }}>EARNING</div>
            </div>
          </>
        ) : null}

        {/* 02 — CONSISTENT MILES: rises out of a mask, tracking opens, lane dashes run */}
        {frame >= CUT_B && frame < CUT_C ? (
          <>
            <Streaks start={CUT_B} speed={90} opacity={0.4} />
            <Index n="02" start={B} />
            <div style={{ position: "absolute", top: 290, left: 70, fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
              <MaskReveal start={B} duration={7}>
                <div style={{ fontSize: 150, letterSpacing: `${interpolate(ease(frame, B, 16), [0, 1], [0.2, 0.02])}em` }}>CONSISTENT</div>
              </MaskReveal>
              <MaskReveal start={B + 5} duration={7}>
                <div style={{ fontSize: 210, color: COLORS.red }}>MILES</div>
              </MaskReveal>
              <div style={{ display: "flex", gap: 26, marginTop: 10, overflow: "hidden", width: 760 }}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} style={{ flex: "0 0 60px", height: 10, background: COLORS.white, translate: `${-((frame - B) * 14) % 86}px 0`, opacity: ease(frame, B + 6) }} />
                ))}
              </div>
            </div>
          </>
        ) : null}

        {/* 03 — RELIABLE LOAD OPPORTUNITIES: staggered scale-in words */}
        {frame >= CUT_C ? (
          <>
            <Index n="03" start={C} />
            <div style={{ position: "absolute", top: 290, left: 70, fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
              {[
                { t: "RELIABLE", s: 150, d: 0, c: COLORS.white },
                { t: "LOAD", s: 210, d: 6, c: COLORS.red },
                { t: "OPPORTUNITIES", s: 120, d: 12, c: COLORS.white },
              ].map((l) => (
                <div
                  key={l.t}
                  style={{
                    fontSize: l.s,
                    color: l.c,
                    opacity: ease(frame, C + l.d, 3),
                    scale: String(interpolate(ease(frame, C + l.d, 6), [0, 1], [1.35, 1]) * punch(frame, C + l.d + 6, 0.03, 2, 6)),
                    transformOrigin: "left center",
                  }}
                >
                  {l.t}
                </div>
              ))}
            </div>
          </>
        ) : null}

        {/* cut flashes */}
        {[CUT_B, CUT_C].map((c) => (
          <AbsoluteFill key={c} style={{ background: "white", opacity: interpolate(frame, [c - 1, c, c + 4], [0, 0.28, 0], CLAMP), pointerEvents: "none" }} />
        ))}

        <Sfx at={A - 2} name="whoosh-fast" volume={0.26} />
        <Sfx at={A + 8} name="card-thud" volume={0.24} />
        <Sfx at={CUT_B - 1} name="whoosh-soft" volume={0.24} />
        <Sfx at={B + 5} name="punch" volume={0.22} />
        <Sfx at={CUT_C - 1} name="whoosh-fast" volume={0.24} />
        <Sfx at={C + 6} name="bass-hit" volume={0.26} />
      </AbsoluteFill>
    </Whip>
  );
};
