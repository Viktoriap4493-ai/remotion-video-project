import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_BACK, EASE_IN, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { ChatIcon, PhoneIcon } from "../../ua/components/Icons";
import { Grid, NAVY, Rule, Shade, Shot, ease } from "../kit";
import { at } from "../timeline";
import { Whip } from "../../ua/components/Whip";

// «Ready for a different way to truck? Join Drive4USA. Call or text today.»
const READY = at("cta", 25.38);
const DIFFERENT = at("cta", 25.96);
const TRUCK = at("cta", 26.54);
const CARD = at("cta", 27.0); // cut to the branded end card
const LOGO = at("cta", 27.14); // «Join Drive4USA»
const HIRING = LOGO + 16;
const APPLY = at("cta", 28.78); // «Call or text today»
const PHONE = APPLY + 6;
const PULSE = APPLY + 50;

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const card = interpolate(frame, [CARD - 4, CARD + 4], [0, 1], { ...CLAMP, easing: EASE_IN });
  const logoIn = interpolate(frame, [LOGO, LOGO + 14], [0, 1], { ...CLAMP, easing: EASE_BACK });
  const sweep = interpolate(frame, [LOGO + 10, LOGO + 30], [-50, 150], CLAMP);
  const phoneIn = interpolate(frame, [PHONE, PHONE + 9], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const glow = interpolate(frame, [LOGO, LOGO + 20], [0, 1], CLAMP);
  const label: React.CSSProperties = { fontFamily: GILROY, fontWeight: 800, letterSpacing: "0.24em", color: COLORS.white };

  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: NAVY }}>
        {/* «Ready for a different way to truck?» on the deck pass */}
        {card < 1 ? (
          <AbsoluteFill style={{ opacity: 1 - card }}>
            <Shot src="recruit/video/clip0817.mp4" trim={0.3} rate={1} zoom={[1.06, 1.2]} to={CARD + 4} />
            <Shade top={0.85} bottom={0.5} all={0.2} />
            <div style={{ position: "absolute", top: 260, left: 70, fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>
              <MaskReveal start={READY} duration={7}>
                <div style={{ fontSize: 130 }}>READY FOR A</div>
              </MaskReveal>
              <MaskReveal start={DIFFERENT} duration={7}>
                <div style={{ fontSize: 190, color: COLORS.red }}>DIFFERENT WAY</div>
              </MaskReveal>
              <MaskReveal start={TRUCK - 4} duration={7}>
                <div style={{ fontSize: 150 }}>TO TRUCK?</div>
              </MaskReveal>
            </div>
          </AbsoluteFill>
        ) : null}

        {/* Branded end card */}
        {frame >= CARD - 4 ? (
          <AbsoluteFill style={{ opacity: card }}>
            <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, rgba(46,110,190,${0.35 * glow}) 0%, rgba(4,27,64,0) 55%)` }} />
            <Grid opacity={0.04} drift={0.5} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -200, bottom: -200, left: `${interpolate(frame, [CARD, CARD + 40], [-40, 130], CLAMP)}%`, width: 220, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)", transform: "skewX(-20deg)" }} />
            </div>

            {/* Official logo */}
            <div style={{ position: "absolute", top: 150, left: (1080 - 640) / 2, width: 640, opacity: logoIn > 0 ? 1 : 0, scale: String(interpolate(logoIn, [0, 1], [0.6, 1])) }}>
              <Img src={staticFile("recruit/img/logo.png")} style={{ width: "100%", filter: `drop-shadow(0 0 ${30 * glow}px rgba(227,16,27,0.35))` }} />
              <div style={{ position: "absolute", inset: 0, overflow: "hidden", WebkitMaskImage: `url(${staticFile("recruit/img/logo.png")})`, WebkitMaskSize: "100% 100%" }}>
                <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "30%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)", transform: "skewX(-18deg)" }} />
              </div>
            </div>

            <div style={{ position: "absolute", top: 800, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white }}>
              <MaskReveal start={HIRING} duration={8}>
                <div style={{ fontSize: 110, letterSpacing: "0.04em" }}>WE&apos;RE HIRING</div>
              </MaskReveal>
              <MaskReveal start={HIRING + 5} duration={8}>
                <div style={{ fontSize: 170 }}>
                  <span style={{ color: COLORS.red }}>CDL</span> DRIVERS
                </div>
              </MaskReveal>
            </div>

            {/* APPLY TODAY + phone */}
            <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ position: "relative", width: 1080, height: 120 }}>
                <Rule x={90} y={58} w={180} start={APPLY} d={9} h={4} color="rgba(255,255,255,0.7)" fromRight />
                <Rule x={810} y={58} w={180} start={APPLY} d={9} h={4} color="rgba(255,255,255,0.7)" />
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 128, lineHeight: 1, color: COLORS.white, opacity: ease(frame, APPLY, 4), letterSpacing: `${interpolate(ease(frame, APPLY, 12), [0, 1], [0.3, 0.05])}em` }}>
                  APPLY <span style={{ color: COLORS.red }}>TODAY</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 26, opacity: ease(frame, PHONE) }}>
                <PhoneIcon size={40} />
                <ChatIcon size={40} />
                <span style={{ ...label, fontSize: 36 }}>CALL OR TEXT</span>
              </div>
              <div
                style={{
                  marginTop: 22,
                  background: COLORS.red,
                  borderRadius: 999,
                  padding: "24px 56px 8px",
                  fontFamily: BEBAS,
                  fontSize: 124,
                  lineHeight: 1,
                  color: COLORS.white,
                  opacity: phoneIn,
                  translate: `0 ${(1 - phoneIn) * 80}px`,
                  scale: String(punch(frame, PULSE, 0.06, 4, 10)),
                  boxShadow: `0 0 ${interpolate(frame, [PHONE + 8, PHONE + 14, PHONE + 40], [0, 60, 24], CLAMP)}px rgba(227,16,27,0.7)`,
                }}
              >
                +1 (312) 789-5550
              </div>
            </div>
          </AbsoluteFill>
        ) : null}

        <Sfx at={READY - 2} name="whoosh-soft" volume={0.22} />
        <Sfx at={DIFFERENT} name="whoosh-fast" volume={0.2} />
        <Sfx at={CARD - 3} name="whoosh-deep" volume={0.3} />
        <Sfx at={LOGO + 6} name="impact-strong" volume={0.42} />
        <Sfx at={HIRING} name="whoosh-fast" volume={0.18} />
        <Sfx at={APPLY} name="ui-click" volume={0.24} />
        <Sfx at={PHONE + 4} name="notify" volume={0.32} />
        <Sfx at={PHONE + 16} name="resolve" volume={0.28} />
      </AbsoluteFill>
    </Whip>
  );
};
