import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_IN, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Grid, Shade, Shot, ease } from "../kit";
import { at } from "../timeline";
import { Whip } from "../../ua/components/Whip";

// «With 24/7 dispatch support and a team that's always there when you need
// us, you're never on the road alone.»
const NUM = at("dispatch", 17.1); // «24/7»
const DISPATCH = at("dispatch", 17.88);
const TEAM = at("dispatch", 19.08); // «and a team…»
const ALWAYS = at("dispatch", 19.54);
const OUT = at("dispatch", 20.9);
const NEVER = at("dispatch", 21.12); // «you're never on the road alone»
const ROAD = at("dispatch", 21.8);

const CX = 540;
const CY = 640;
const R = 330;

const ClockRing: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [start - 4, start + 24], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const hand = interpolate(frame, [start - 4, start + 24], [-90, 270], { ...CLAMP, easing: EASE_OUT }) + Math.max(0, frame - start - 24) * 1.5;
  const C = 2 * Math.PI * R;
  return (
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={4} />
      <circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        stroke={COLORS.red}
        strokeWidth={10}
        strokeDasharray={C}
        strokeDashoffset={C * (1 - draw)}
        transform={`rotate(-90 ${CX} ${CY})`}
        style={{ filter: "drop-shadow(0 0 18px rgba(227,16,27,0.8))" }}
      />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * 2 * Math.PI - Math.PI / 2;
        const big = i % 6 === 0;
        const r1 = R + 22;
        const r2 = R + (big ? 58 : 38);
        const vis = draw * 24 > i;
        return (
          <line
            key={i}
            x1={CX + Math.cos(a) * r1}
            y1={CY + Math.sin(a) * r1}
            x2={CX + Math.cos(a) * r2}
            y2={CY + Math.sin(a) * r2}
            stroke={big ? COLORS.white : "rgba(255,255,255,0.55)"}
            strokeWidth={big ? 7 : 4}
            opacity={vis ? 1 : 0}
          />
        );
      })}
      <g transform={`rotate(${hand} ${CX} ${CY})`} opacity={draw}>
        <circle cx={CX + R} cy={CY} r={13} fill={COLORS.white} style={{ filter: "drop-shadow(0 0 12px white)" }} />
      </g>
    </svg>
  );
};

export const DispatchScene: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [OUT, OUT + 6], [0, 1], { ...CLAMP, easing: EASE_IN });
  const numIn = ease(frame, NUM, 7);
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Shot src="recruit/video/clip3.mp4" to={OUT + 3} trim={0} rate={1} zoom={[1.05, 1.18]} />
        <Shot src="recruit/video/clip2.mp4" from={OUT + 3} trim={6.2} rate={1.1} zoom={[1.1, 1.2]} />
        <AbsoluteFill style={{ background: `rgba(4,27,64,${interpolate(frame, [0, NUM, OUT, OUT + 6], [0.2, 0.62, 0.62, 0.15], CLAMP)})` }} />
        {frame < OUT + 6 ? (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            <Grid opacity={0.05} />
          </AbsoluteFill>
        ) : null}
        <Shade top={0.55} bottom={0.55} />

        {frame < OUT + 6 ? (
          <AbsoluteFill style={{ opacity: 1 - out, scale: String(1 - out * 0.12) }}>
            <ClockRing start={NUM} />
            <div style={{ position: "absolute", top: CY - 190, left: 0, right: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 400, lineHeight: 1, color: COLORS.white, opacity: numIn, scale: String(interpolate(numIn, [0, 1], [1.5, 1]) * punch(frame, NUM + 7, 0.05, 2, 8)), textShadow: "0 0 60px rgba(255,255,255,0.25)" }}>
              24<span style={{ color: COLORS.red }}>/</span>7
            </div>
            <div style={{ position: "absolute", top: CY + R + 90, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: BEBAS, fontSize: 130, lineHeight: 1, color: COLORS.white }}>
              <MaskReveal start={DISPATCH} duration={8} from="left">
                DISPATCH SUPPORT
              </MaskReveal>
            </div>
            <div style={{ position: "absolute", top: CY + R + 250, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
              {[
                { t: "REAL PEOPLE.", s: TEAM },
                { t: "REAL SUPPORT.", s: ALWAYS },
              ].map((p, i) => (
                <div
                  key={p.t}
                  style={{
                    fontFamily: GILROY,
                    fontWeight: 800,
                    fontSize: 44,
                    letterSpacing: "0.12em",
                    color: i ? COLORS.white : "#041B40",
                    background: i ? COLORS.red : COLORS.white,
                    padding: "14px 26px 10px",
                    opacity: ease(frame, p.s, 4),
                    translate: `0 ${(1 - ease(frame, p.s, 8)) * 40}px`,
                  }}
                >
                  {p.t}
                </div>
              ))}
            </div>
          </AbsoluteFill>
        ) : null}

        {/* YOU'RE NEVER ALONE ON THE ROAD. */}
        {frame >= NEVER - 2 ? (
          <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 40px rgba(0,0,0,0.7)" }}>
            <div style={{ fontSize: 110, opacity: ease(frame, NEVER - 2, 5), translate: `0 ${(1 - ease(frame, NEVER - 2)) * 40}px` }}>YOU&apos;RE NEVER</div>
            <div style={{ fontSize: 250, color: COLORS.red, opacity: ease(frame, NEVER + 4, 3), scale: String(interpolate(ease(frame, NEVER + 4, 7), [0, 1], [1.4, 1]) * punch(frame, NEVER + 11, 0.04, 2, 7)) }}>ALONE</div>
            <div style={{ fontSize: 110, letterSpacing: `${interpolate(ease(frame, ROAD, 14), [0, 1], [0.3, 0.04])}em`, opacity: ease(frame, ROAD, 5) }}>ON THE ROAD.</div>
          </div>
        ) : null}

        <Sfx at={NUM - 3} name="whoosh-deep" volume={0.28} />
        <Sfx at={NUM + 6} name="impact-strong" volume={0.36} />
        <Sfx at={NUM + 8} name="tick" volume={0.2} />
        <Sfx at={DISPATCH} name="whoosh-fast" volume={0.18} />
        <Sfx at={TEAM} name="ui-click" volume={0.22} />
        <Sfx at={ALWAYS} name="ui-click" volume={0.22} />
        <Sfx at={OUT} name="whoosh-soft" volume={0.24} />
        <Sfx at={NEVER + 4} name="punch" volume={0.26} />
      </AbsoluteFill>
    </Whip>
  );
};
