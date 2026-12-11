import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, EASE_BACK, EASE_IN, EASE_OUT, punch } from "../../loadcombos/anim";
import { BEBAS, GILROY } from "../../loadcombos/fonts";
import { MaskReveal } from "../../loadcombos/components/MaskReveal";
import { Sfx } from "../../loadcombos/components/Sfx";
import { ChatIcon, PhoneIcon } from "../../ua/components/Icons";
import { Whip } from "../../ua/components/Whip";
import { Grid, NAVY, Shade, Shot, ease } from "../../recruit/kit";
import { Brush } from "../Brush";
import { CARD_AT, SCENES, at } from "../timeline";

// «Ready to get on the road? Call or text Drive4USA today and join our team.»
const READY = at("cta", 19.58);
const ROAD = at("cta", 20.18);
const CARD = CARD_AT - SCENES.cta.from;
const LOGO = CARD + 2;
const GOT = CARD + 10;
const GET = CARD + 18;
const PRICE = CARD + 28;
const CALL = at("cta", 21.1) + 6;
const PHONE = CALL + 6;
const JOIN = at("cta", 23.18);
const PULSE = JOIN + 40;

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const card = interpolate(frame, [CARD - 4, CARD + 3], [0, 1], { ...CLAMP, easing: EASE_IN });
  const logoIn = interpolate(frame, [LOGO, LOGO + 14], [0, 1], { ...CLAMP, easing: EASE_BACK });
  const sweep = interpolate(frame, [LOGO + 10, LOGO + 30], [-50, 150], CLAMP);
  const glow = interpolate(frame, [LOGO, LOGO + 20], [0, 1], CLAMP);
  const phoneIn = interpolate(frame, [PHONE, PHONE + 9], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const label: React.CSSProperties = { fontFamily: GILROY, fontWeight: 800, letterSpacing: "0.22em", color: COLORS.white };
  return (
    <Whip inFrames={6}>
      <AbsoluteFill style={{ backgroundColor: NAVY }}>
        {/* «Ready to get on the road?» — the rig on a downtown street */}
        {card < 1 ? (
          <AbsoluteFill style={{ opacity: 1 - card }}>
            <Shot src="recruit/video/hook.mp4" trim={2.55} rate={0.9} zoom={[1.05, 1.15]} to={CARD + 3} />
            <Shade top={0.85} bottom={0.3} />
            <div style={{ position: "absolute", top: 200, left: 70, fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>
              <MaskReveal start={READY} duration={6}>
                <div style={{ fontSize: 150 }}>READY TO GET</div>
              </MaskReveal>
              <MaskReveal start={ROAD - 3} duration={6}>
                <div style={{ fontSize: 190, color: COLORS.yellow }}>ON THE ROAD?</div>
              </MaskReveal>
            </div>
          </AbsoluteFill>
        ) : null}

        {/* End card */}
        {frame >= CARD - 4 ? (
          <AbsoluteFill style={{ opacity: card }}>
            <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 22%, rgba(46,110,190,${0.35 * glow}) 0%, rgba(4,27,64,0) 55%)` }} />
            <Grid opacity={0.04} drift={0.5} />
            <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
              {[0, 34].map((o) => (
                <div key={o} style={{ position: "absolute", top: -200, bottom: -200, left: `${interpolate(frame, [CARD + o, CARD + o + 45], [-40, 130], CLAMP)}%`, width: 200, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)", transform: "skewX(-20deg)" }} />
              ))}
            </div>

            <div style={{ position: "absolute", top: 90, left: (1080 - 480) / 2, width: 480, opacity: logoIn > 0 ? 1 : 0, scale: String(interpolate(logoIn, [0, 1], [0.6, 1])) }}>
              <Img src={staticFile("recruit/img/logo.png")} style={{ width: "100%", filter: `drop-shadow(0 0 ${30 * glow}px rgba(227,16,27,0.35))` }} />
              <div style={{ position: "absolute", inset: 0, overflow: "hidden", WebkitMaskImage: `url(${staticFile("recruit/img/logo.png")})`, WebkitMaskSize: "100% 100%" }}>
                <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "30%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)", transform: "skewX(-18deg)" }} />
              </div>
            </div>

            <div style={{ position: "absolute", top: 580, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, lineHeight: 0.95, color: COLORS.white }}>
              <MaskReveal start={GOT} duration={7}>
                <div style={{ fontSize: 96, letterSpacing: "0.04em" }}>GOT A TRUCK?</div>
              </MaskReveal>
              <MaskReveal start={GET} duration={7}>
                <div style={{ fontSize: 140 }}>
                  GET YOUR <span style={{ color: COLORS.red }}>TRAILER.</span>
                </div>
              </MaskReveal>
              <div style={{ position: "relative", width: 1080, height: 190, marginTop: 14, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <Brush start={PRICE - 2} d={8} color={COLORS.yellow} width={720} height={170} style={{ position: "absolute", left: 180, top: 10 }} />
                <div style={{ position: "relative", fontSize: 160, color: "#041B40", paddingTop: 16, opacity: ease(frame, PRICE + 2, 3), scale: String(interpolate(ease(frame, PRICE + 2, 6), [0, 1], [1.4, 1]) * punch(frame, PRICE + 8, 0.05, 2, 7)) }}>
                  $699 <span style={{ fontSize: 100 }}>/ MONTH</span>
                </div>
              </div>
            </div>

            <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: ease(frame, CALL) }}>
                <PhoneIcon size={42} />
                <ChatIcon size={42} />
                <span style={{ ...label, fontSize: 40 }}>CALL OR TEXT TODAY</span>
              </div>
              <div
                style={{
                  marginTop: 22,
                  background: COLORS.red,
                  borderRadius: 999,
                  padding: "24px 56px 8px",
                  fontFamily: BEBAS,
                  fontSize: 128,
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
              <div style={{ marginTop: 34, fontFamily: BEBAS, fontSize: 96, lineHeight: 1, color: COLORS.white, opacity: ease(frame, JOIN, 4), letterSpacing: `${interpolate(ease(frame, JOIN, 12), [0, 1], [0.3, 0.06])}em` }}>
                JOIN DRIVE<span style={{ color: COLORS.red }}>4</span>USA
              </div>
            </div>
          </AbsoluteFill>
        ) : null}

        <Sfx at={READY - 2} name="whoosh-soft" volume={0.22} />
        <Sfx at={ROAD - 3} name="whoosh-fast" volume={0.22} />
        <Sfx at={CARD - 3} name="whoosh-deep" volume={0.3} />
        <Sfx at={LOGO + 6} name="impact-strong" volume={0.42} />
        <Sfx at={PRICE} name="punch" volume={0.26} />
        <Sfx at={PHONE + 4} name="notify" volume={0.3} />
        <Sfx at={JOIN} name="whoosh-fast" volume={0.18} />
        <Sfx at={JOIN + 6} name="resolve" volume={0.28} />
      </AbsoluteFill>
    </Whip>
  );
};
