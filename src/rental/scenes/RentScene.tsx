import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_IN, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { RollingNumber } from "../../loadcombos/components/RollingNumber";
import { Sfx } from "../../loadcombos/components/Sfx";
import { Whip } from "../../ua/components/Whip";
import { Kicker, Shade, Shot, ease } from "../../recruit/kit";
import { Brush } from "../Brush";
import { at } from "../timeline";

// «Rent a 3-car hauler trailer from Drive4USA for just $699 a month.»
const RENT = at("rent", 3.4);
const HAULER = at("rent", 3.62); // «3-car hauler»
const TRAILER = at("rent", 4.46);
const FROM = at("rent", 4.72); // «from Drive4USA»
const A_OUT = at("rent", 5.8);
const JUST = at("rent", 6.0);
const PRICE = at("rent", 6.52); // «$699»
const MONTH = at("rent", 8.0); // «a month»

const Chevron: React.FC<{ delay: number; start: number }> = ({ delay, start }) => {
  const frame = useCurrentFrame();
  const t = (frame - start - delay) % 18;
  const o = frame < start + delay ? 0 : interpolate(t, [0, 6, 18], [0.2, 1, 0.2], CLAMP);
  return (
    <svg width={150} height={80} viewBox="0 0 90 50" style={{ opacity: o, display: "block", marginTop: -10 }}>
      <path d="M8 8 L45 40 L82 8" fill="none" stroke={COLORS.yellow} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const RentScene: React.FC = () => {
  const frame = useCurrentFrame();
  const aOut = interpolate(frame, [A_OUT, A_OUT + 6], [0, 1], { ...CLAMP, easing: EASE_IN });
  const dim = interpolate(frame, [A_OUT, PRICE], [0, 0.5], CLAMP);
  const shake = frame >= PRICE + 6 && frame < PRICE + 16 ? Math.sin(frame * 3.1) * (PRICE + 16 - frame) * 2.2 : 0;
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <AbsoluteFill style={{ translate: `${shake * 0.5}px ${shake}px` }}>
          <Shot src="recruit/video/clip3.mp4" trim={1.0} rate={0.9} zoom={[1.08, 1.22]} to={170} />
        </AbsoluteFill>
        <Shade top={0.8} bottom={0.45} all={dim} />

        {/* 3-CAR HAULER RENTAL + arrows to the trailer */}
        {aOut < 1 ? (
          <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, opacity: 1 - aOut, textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
            <Kicker style={{ opacity: ease(frame, RENT, 4) }}>RENT A</Kicker>
            <MaskReveal start={HAULER} duration={8}>
              <div style={{ fontSize: 200 }}>
                3-CAR <span style={{ color: COLORS.red }}>HAULER</span>
              </div>
            </MaskReveal>
            <div style={{ background: COLORS.white, color: "#041B40", padding: "12px 34px 0", fontSize: 100, clipPath: `inset(0 ${(1 - ease(frame, HAULER + 10, 9)) * 100}% 0 0)` }}>RENTAL</div>
            <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 36, letterSpacing: "0.22em", marginTop: 22, opacity: ease(frame, FROM, 6) }}>
              FROM DRIVE<span style={{ color: COLORS.red }}>4</span>USA
            </div>
            <div style={{ marginTop: 50, display: "flex", flexDirection: "column", alignItems: "center", opacity: ease(frame, TRAILER - 2, 4) }}>
              {[0, 4, 8].map((d) => (
                <Chevron key={d} delay={d} start={TRAILER - 2} />
              ))}
            </div>
          </div>
        ) : null}

        {/* $699 / MONTH */}
        {frame >= JUST ? (
          <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 1, color: COLORS.white }}>
            <div style={{ fontFamily: GILROY, fontWeight: 800, fontSize: 46, letterSpacing: "0.3em", opacity: ease(frame, JUST, 5), marginBottom: 10 }}>
              3-CAR HAULER FOR JUST
            </div>
            <div style={{ position: "relative", width: 1080, height: 420, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <Brush start={PRICE - 3} d={8} color={COLORS.red} width={940} height={330} style={{ position: "absolute", left: 70, top: 50, boxShadow: "0 0 0 transparent" }} />
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "flex-start",
                  fontSize: 400,
                  opacity: ease(frame, PRICE, 3),
                  scale: String(interpolate(ease(frame, PRICE, 7), [0, 1], [1.5, 1]) * punch(frame, PRICE + 7, 0.06, 2, 9)),
                  textShadow: "0 14px 40px rgba(0,0,0,0.45)",
                }}
              >
                <span style={{ fontSize: 210, marginTop: 40, marginRight: 6 }}>$</span>
                <RollingNumber value="699" start={PRICE} land={PRICE + 7} idPrefix="price" spins={1} stagger={1} />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 6, fontSize: 150, color: COLORS.yellow, opacity: ease(frame, MONTH - 4, 3), translate: `${(1 - ease(frame, MONTH - 4, 8)) * 220}px 0`, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
              <span style={{ color: COLORS.white }}>/</span> MONTH
            </div>
          </div>
        ) : null}

        <Sfx at={RENT - 2} name="whoosh-soft" volume={0.22} />
        <Sfx at={HAULER} name="whoosh-fast" volume={0.24} />
        <Sfx at={HAULER + 10} name="card-thud" volume={0.22} />
        <Sfx at={TRAILER - 2} name="ui-click" volume={0.2} />
        <Sfx at={JUST - 4} name="riser" volume={0.2} />
        <Sfx at={PRICE} name="impact-strong" volume={0.5} />
        <Sfx at={PRICE + 1} name="count" volume={0.16} />
        <Sfx at={MONTH - 4} name="punch" volume={0.26} />
      </AbsoluteFill>
    </Whip>
  );
};
