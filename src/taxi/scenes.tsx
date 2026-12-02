// All scenes of the taxi Reels. Coordinates respect the Instagram blind zones:
// nothing important above y 265, below y 1470, or right of x 900 between y 950 and 1700.
// The face sits around x 380–820, y 480–1000 in full-frame shots — stickers stay in the left column,
// the top band or below the chin.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GILROY, INTER } from "../../brands/my-video/components/fonts";
import { Big, cl, Draw, ease, fr, Hand, Notice, Photo, Pop, Sticker, Tag, Type } from "./gfx";
import { MoneyRain, NavMap, SalesChart, TaxiStreet } from "./illus";
import { BEIGE, BUTTER, CHOC, faceAt, PAPER } from "./timeline";

type P = { t0: number };
const useA = (t0: number) => (abs: number) => abs - t0;

// Top half panel for SPLIT layouts (content kept between y 270 and 760).
const Panel: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg, color = PAPER }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden", background: color }}>
    {bg ? <Img src={staticFile(`taxi/bg/${bg}`)} style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover" }} /> : null}
    {children}
  </div>
);

// Something worn on the head (full-frame shots only): follows the tracked face every frame.
const OnHead: React.FC<{ t0: number; at: number; out?: number; src: string; widthK: number; aspect: number; sink: number; rot?: number; lift?: number }> = ({
  t0,
  at,
  out,
  src,
  widthK,
  aspect,
  sink,
  rot = 0,
  lift = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < fr(at)) return null;
  if (out !== undefined && frame >= fr(out)) return null;
  const f = faceAt(frame + fr(t0));
  const w = f.w * widthK;
  const h = w * aspect;
  const headTop = f.cy - 0.72 * f.w;
  const drop = spring({ frame: frame - fr(at), fps, config: { damping: 9, stiffness: 150, mass: 0.8 } });
  const y = headTop - h + sink * h - (1 - drop) * 260 - lift;
  return (
    <Img
      src={staticFile(`taxi/img/${src}`)}
      style={{ position: "absolute", left: f.cx - w / 2, top: y, width: w, transform: `rotate(${rot}deg)`, opacity: Math.min(1, drop * 2), filter: "drop-shadow(0 10px 14px rgba(40,20,10,0.35))" }}
    />
  );
};

// ---------- 0 · hook ----------
export const Hook: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="Везіть мене" at={a(0.1)} x={60} y={275} size={92} />
      <Big text="туди, де будуть" at={a(0.35)} x={60} y={372} size={54} weight={600} />
      <Pop at={a(0.7)} x={60} y={460} rot={-3}>
        <Tag text="продажі" size={54} />
      </Pop>
    </>
  );
};

// ---------- 1 · taxi → navigator with the car (SPLIT) ----------
export const TaxiBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const showMap = frame >= fr(a(2.7));
  return (
    <Panel>
      {showMap ? <NavMap mode="tangle" at={a(2.75)} dur={2.6} /> : <TaxiStreet />}
      {showMap ? (
        <>
          <Hand text="куди? — не знаю" at={a(3.2)} x={60} y={275} size={66} rot={-3} />
          <Pop at={a(5.1)} x={720} y={285} rot={4}>
            <Tag text="швидко" size={38} />
          </Pop>
          <Pop at={a(5.7)} x={730} y={355} rot={-3}>
            <Tag text="недорого" size={38} bg={BEIGE} />
          </Pop>
        </>
      ) : (
        <Hand text="Таксі! Везіть мене…" at={a(1.9)} x={60} y={285} size={70} rot={-3} />
      )}
    </Panel>
  );
};

// ---------- 2 · «так запускають рекламу» (FULL) ----------
export const LaunchAds: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="так запускають" at={a(6.6)} x={60} y={275} size={66} weight={600} />
      <Pop at={a(8.35)} x={60} y={360} rot={-2}>
        <Tag text="рекламу" size={88} />
      </Pop>
    </>
  );
};

// ---------- 3 · clients, deadline, money button, money stack, dollar rain (CIRCLE) ----------
export const WantClients: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const press = frame >= fr(a(12.3)) && frame < fr(a(12.55));
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Pop key={i} at={a(9.5 + i * 0.35)} out={a(11.3)} x={200} y={275 + i * 112} from="top">
          <Notice app="Instagram Direct" title="Новий клієнт" body={["«Хочу купити!»", "«Скільки коштує?»", "«Беру два!»"][i]} icon="✉" w={680} compact />
        </Pop>
      ))}
      <Pop at={a(11.35)} out={a(12.0)} x={300} y={300} rot={-4}>
        <div style={{ width: 480, background: "#FFFFFF", borderRadius: 24, boxShadow: "0 12px 30px rgba(0,0,0,0.18)", overflow: "hidden", fontFamily: GILROY, textAlign: "center" }}>
          <div style={{ background: "#E5322D", color: "#FFF", fontSize: 34, fontWeight: 800, padding: 10 }}>ДЕДЛАЙН</div>
          <div style={{ fontSize: 96, fontWeight: 800, color: CHOC, padding: "6px 0 14px", letterSpacing: "-0.04em" }}>вчора</div>
        </div>
      </Pop>
      <Pop at={a(12.05)} out={a(14.6)} x={90} y={285}>
        <Img src={staticFile("taxi/img/money-button.png")} style={{ width: 300, transform: `translateY(${press ? 14 : 0}px) scaleY(${press ? 0.94 : 1})`, filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.25))" }} />
      </Pop>
      <Pop at={a(12.15)} out={a(14.6)} x={450} y={300} rot={6}>
        <Sticker src="money-stack.png" w={420} />
      </Pop>
      <MoneyRain at={a(12.35)} dur={1.9} />
      <Pop at={a(13.9)} out={a(14.85)} x={180} y={275} from="top">
        <Notice app="Банк" title="Оплату отримано" body="+ 12 000 ₴" icon="₴" />
      </Pop>
    </>
  );
};

// ---------- 4 · top / cosmos / chic (FULL) ----------
const Card: React.FC<{ k: string; v: string; icon: React.ReactNode }> = ({ k, v, icon }) => (
  <div style={{ background: "#FFFFFF", padding: "14px 22px 16px", boxShadow: "0 14px 34px rgba(0,0,0,0.25)", display: "flex", gap: 14, alignItems: "center", fontFamily: INTER, width: 290, boxSizing: "border-box" }}>
    <div style={{ fontSize: 56, lineHeight: 1 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 28, fontWeight: 600, color: "#8A7B72", letterSpacing: "-0.02em" }}>{k}</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em", lineHeight: 1 }}>{v}</div>
    </div>
  </div>
);
const Star = () => (
  <svg width={56} height={56} viewBox="-32 -32 64 64">
    <path d="M0 -30 L9 -9 L30 -9 L13 5 L19 28 L0 14 L-19 28 L-13 5 L-30 -9 L-9 -9 Z" fill={BUTTER} stroke={CHOC} strokeWidth={3} />
  </svg>
);
const Rocket = () => (
  <svg width={56} height={56} viewBox="0 0 64 64">
    <path d="M32 4 C46 14 48 34 42 46 L22 46 C16 34 18 14 32 4 Z" fill="#FFFFFF" stroke={CHOC} strokeWidth={3} />
    <circle cx={32} cy={24} r={6} fill="#9FD3F3" stroke={CHOC} strokeWidth={3} />
    <path d="M24 46 L32 60 L40 46 Z" fill="#F7C325" />
  </svg>
);
export const BestInWorld: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="найкращі" at={a(16.1)} x={60} y={275} size={104} out={a(20.6)} />
      <Big text="у світі" at={a(16.7)} x={60} y={385} size={60} weight={600} out={a(20.6)} />
      <Pop at={a(17.25)} out={a(20.6)} x={30} y={520} rot={-5}>
        <Card k="товар" v="топ" icon={<Star />} />
      </Pop>
      <Pop at={a(18.75)} out={a(20.6)} x={30} y={690} rot={4}>
        <Card k="сервіс" v="космос" icon={<Rocket />} />
      </Pop>
      <Pop at={a(19.95)} out={a(20.6)} x={30} y={860} rot={-3}>
        <Card k="якість" v="шикарна" icon={<Img src={staticFile("taxi/img/gem0.png")} style={{ width: 56 }} />} />
      </Pop>
    </>
  );
};

// ---------- 5 · «Та всім!» / «повірте на слово» (FULL) ----------
export const TrustUs: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="відрізняєтесь?" at={a(20.9)} x={60} y={280} size={74} out={a(22.4)} />
      <Big text="Та всім!" at={a(22.45)} x={60} y={275} size={132} out={a(25.3)} />
      <Hand text="повірте" at={a(23.8)} x={50} y={560} size={78} rot={-4} out={a(25.3)} />
      <Hand text="на слово" at={a(24.2)} x={50} y={660} size={78} rot={-4} out={a(25.3)} />
      <Hand text="???" at={a(24.8)} x={60} y={770} size={96} rot={6} out={a(25.3)} />
    </>
  );
};

// ---------- 6 · fortune teller, tarot — the client's 9:16 photo, full frame (PIP) ----------
export const TarotBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  // gentle push-in only: the photo always covers the whole frame, its edges never show
  const s = interpolate(frame, [0, fr(a(31.2))], [1.0, 1.06], cl);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#120E1E" }}>
      <Img src={staticFile("taxi/img/crystal-ball-tarot-9x16.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", transform: `scale(${s})`, transformOrigin: "50% 55%" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,14,30,0.5) 0%, rgba(18,14,30,0) 32%)" }} />
    </AbsoluteFill>
  );
};
export const TarotFront: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="екстрасенс" at={a(26.7)} x={60} y={280} size={100} color="#FFFFFF" shadow />
      <Big text="+ карти Таро" at={a(28.4)} x={60} y={392} size={60} weight={600} accent />
      <Hand text="ЦА = ?" at={a(30.2)} x={560} y={500} size={110} rot={-6} />
    </>
  );
};

// ---------- 7 · «А тепер серйозно» (FULL) ----------
export const Seriously: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="а тепер" at={a(33.4)} x={60} y={275} size={64} weight={600} />
      <Type text="СЕРЙОЗНО." at={a(33.75)} x={60} y={350} size={104} color={CHOC} cps={26} />
    </>
  );
};

// ---------- 8 · first date — the client's yellow heart background (SPLIT) ----------
export const DateBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const items: [string, number][] = [
    ["не знаю, яких стосунків хочу", 36.75],
    ["дивувати", 39.3],
    ["вкладатися", 39.9],
    ["розуміти без слів", 40.6],
    ["і бажано вже сьогодні", 41.9],
  ];
  const frame = useCurrentFrame();
  const listOn = frame >= fr(a(36.6));
  return (
    <Panel bg="yellow-heart.jpg">
      <Big text="перше побачення" at={a(34.9)} x={60} y={290} size={80} out={listOn ? a(36.7) : undefined} />
      {listOn ? (
        <div style={{ position: "absolute", left: 50, top: 275, width: 980, height: 480, background: "rgba(255,255,255,0.92)", boxShadow: "0 14px 36px rgba(0,0,0,0.15)", opacity: ease(frame, fr(a(36.6)), 8) }} />
      ) : null}
      {items.map(([txt, at], i) => (
        <React.Fragment key={txt}>
          <Hand text={txt} at={a(at)} x={150} y={290 + i * 90} size={58} />
          <Draw d={`M90 ${330 + i * 90} l16 20 l32 -40`} at={a(at + 0.2)} dur={0.25} color="#E5322D" width={9} />
        </React.Fragment>
      ))}
    </Panel>
  );
};

// ---------- 9 · «всі чоловіки не такі» + grumpy cat (FULL) ----------
export const NotSuchMen: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Pop at={a(44.75)} x={650} y={1110} rot={5}>
        <Photo src="taxi/img/grumpy-cat.jpg" w={240} h={240} />
      </Pop>
      <Big text="«всі чоловіки" at={a(45.6)} x={60} y={275} size={78} />
      <Big text="не такі»" at={a(46.0)} x={60} y={370} size={104} accent />
    </>
  );
};

// ---------- 10 · targetologist & sales (CIRCLE) ----------
export const WhyYou: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="що мене дивує?" at={a(47.3)} x={60} y={290} size={70} out={a(48.9)} />
      <Pop at={a(48.95)} x={60} y={275} rot={-3} out={a(51.5)}>
        <Tag text="таргетолог → продажі" size={42} />
      </Pop>
      <Pop at={a(49.1)} x={190} y={355} from="bottom" out={a(51.5)}>
        <SalesChart at={a(49.3)} w={700} h={250} />
      </Pop>
      <Hand text="чому саме" at={a(51.6)} x={120} y={300} size={96} rot={-3} />
      <Hand text="у вас?" at={a(52.1)} x={420} y={420} size={110} rot={-3} />
    </>
  );
};

// ---------- 11 · you vs competitors (SPLIT) ----------
const Col: React.FC<{ title: string; x: number; q: number; s: number; at: number; frame: number }> = ({ title, x, q, s, at, frame }) => (
  <div style={{ position: "absolute", left: x, top: 290, width: 420, height: 420, background: "#FFFFFF", boxShadow: "0 14px 34px rgba(0,0,0,0.16)", opacity: ease(frame, fr(at), 10), fontFamily: GILROY, padding: 30, boxSizing: "border-box" }}>
    <div style={{ fontSize: 48, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em" }}>{title}</div>
    {[
      ["якість", q],
      ["сервіс", s],
    ].map(([k, t]) => (
      <div key={k as string} style={{ marginTop: 36, fontSize: 50, fontWeight: 500, color: CHOC, opacity: ease(frame, fr(t as number), 8), letterSpacing: "-0.04em" }}>
        <span style={{ display: "inline-block", width: 66, color: "#3E9A55", fontWeight: 800 }}>✓</span>
        {k}
      </div>
    ))}
  </div>
);
export const VsBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  return (
    <Panel bg="cream-hand-grid.jpg">
      <Col title="Ви" x={60} q={a(53.5)} s={a(56.2)} at={a(53.35)} frame={frame} />
      <Col title="Конкуренти" x={600} q={a(55.3)} s={a(57.5)} at={a(54.5)} frame={frame} />
      <Big text="=" at={a(55.5)} x={503} y={430} size={110} />
      <Hand text="сервіс від Бога" at={a(58.5)} x={600} y={620} size={56} rot={-4} />
    </Panel>
  );
};

// ---------- 12 · «індивідуальний підхід» banners (FULL, left column) ----------
export const Banners: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const pal = ["#FFFFFF", BUTTER, BEIGE, "#FFFFFF", BUTTER];
  return (
    <>
      <Big text="конкурс" at={a(60.9)} x={60} y={275} size={104} />
      {pal.map((bg, i) => (
        <Pop key={i} at={a(62.1 + i * 0.18)} x={24 + (i % 2) * 14} y={470 + i * 105} rot={(i % 2 ? 1 : -1) * (3 + i)}>
          <div style={{ width: 300, boxSizing: "border-box", background: bg, padding: "18px 22px", boxShadow: "0 12px 26px rgba(0,0,0,0.25)", fontFamily: INTER, fontWeight: 800, fontSize: 36, color: CHOC, letterSpacing: "-0.03em", border: `1.5px solid ${CHOC}`, lineHeight: 1.05 }}>
            Індивідуальний
            <br />
            підхід ✦
          </div>
        </Pop>
      ))}
    </>
  );
};

// ---------- 13 · wallet → card → terminal → ✗ (CIRCLE, client's stickers) ----------
export const Wallet: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const W = { x: 60, y: 330, w: 300 };
  const POS = { x: 740, y: 275, w: 165 };
  const out = interpolate(frame, [fr(a(64.4)), fr(a(64.85))], [0, 1], { ...cl, easing: (x) => 1 - (1 - x) * (1 - x) });
  const fly = interpolate(frame, [fr(a(65.0)), fr(a(65.6))], [0, 1], { ...cl, easing: (x) => x * x * (3 - 2 * x) });
  const back = interpolate(frame, [fr(a(66.45)), fr(a(67.0))], [0, 1], { ...cl, easing: (x) => x * x * (3 - 2 * x) });
  // card path: out of the wallet → into the terminal slot (bottom) → back into the wallet
  // the card slides out to the right of the wallet (never up into the blind zone)
  const outX = W.x + 60 + 260 * out;
  const outY = W.y + 30 - 20 * out;
  const slotX = POS.x - 40;
  const slotY = POS.y + 280;
  let cx = outX + (slotX - outX) * fly;
  let cy = outY + (slotY - outY) * fly;
  cx = cx + (W.x + 60 - cx) * back;
  cy = cy + (W.y + 30 - cy) * back;
  const cardW = 260 - 90 * fly + 90 * back;
  const cardOpacity = frame < fr(a(64.4)) ? 0 : 1;
  const declined = frame >= fr(a(66.4));
  return (
    <>
      {frame >= fr(a(63.8)) ? (
        <Img src={staticFile("taxi/img/card.png")} style={{ position: "absolute", left: cx, top: cy, width: cardW, opacity: cardOpacity, transform: `rotate(${-8 + 8 * fly - 8 * back}deg)`, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.3))" }} />
      ) : null}
      <Pop at={a(63.8)} x={W.x} y={W.y}>
        <Sticker src="wallet.png" w={W.w} />
      </Pop>
      <Pop at={a(64.95)} x={POS.x} y={POS.y} rot={4}>
        <Sticker src="pos.png" w={POS.w} />
      </Pop>
      {declined ? (
        <>
          <Draw d={`M${POS.x - 10} ${POS.y + 60} L${POS.x + POS.w + 10} ${POS.y + 260} M${POS.x + POS.w + 10} ${POS.y + 60} L${POS.x - 10} ${POS.y + 260}`} at={a(66.4)} dur={0.25} color="#E5322D" width={14} />
          <Hand text="а причина?" at={a(67.4)} x={450} y={470} size={84} rot={-4} />
        </>
      ) : null}
    </>
  );
};

// ---------- 14 · «хочу діаманти» + chat with a friend (FULL) ----------
export const Diamonds: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const gems: [number, number, number, number][] = [
    // [gem index, x, y, width] — left column and the space beside the head
    [0, 40, 560, 220],
    [1, 70, 800, 190],
    [5, 250, 470, 130],
    [2, 860, 300, 150],
    [3, 880, 520, 130],
    [6, 860, 720, 140],
  ];
  return (
    <>
      <Pop at={a(70.5)} out={a(73.6)} x={50} y={272} rot={-4}>
        <Img src={staticFile("taxi/img/khochu.png")} style={{ width: 380, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.25))" }} />
      </Pop>
      <Big text="діаманти" at={a(70.75)} x={450} y={285} size={96} accent out={a(73.6)} />
      {gems.map(([g, x, y, w], i) => (
        <Pop key={g} at={a(70.8 + i * 0.12)} out={a(73.6)} x={x} y={y} rot={(i % 2 ? 1 : -1) * 10}>
          <Img src={staticFile(`taxi/img/gem${g}.png`)} style={{ width: w, filter: `drop-shadow(0 8px 12px rgba(0,0,0,0.25)) brightness(${1 + 0.15 * Math.max(0, Math.sin(frame / 5 + i))})` }} />
        </Pop>
      ))}
      <Hand text="прикраси?" at={a(73.0)} x={50} y={1010} size={84} rot={-4} out={a(74.3)} />
      <Pop at={a(74.4)} x={100} y={300} from="top">
        <div style={{ width: 760, fontFamily: GILROY }}>
          <div style={{ fontSize: 28, color: CHOC, fontWeight: 700, marginBottom: 8 }}>Подрузі ✉</div>
          <div style={{ background: "#3D7BF2", color: "#FFFFFF", borderRadius: "34px 34px 8px 34px", padding: "22px 30px", fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginLeft: 60 }}>
            Він взагалі не розуміє моїх потреб!
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- 15 · «Реклама не працює!» on the client's yellow leather (PIP) ----------
export const NotWorkingBack: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("taxi/bg/yellow-leather.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
  </AbsoluteFill>
);
export const NotWorkingFront: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="і знову класика:" at={a(77.6)} x={60} y={280} size={60} weight={600} />
      <Type text={"«Реклама\nне працює!»"} at={a(78.7)} x={60} y={370} size={124} color={CHOC} cps={20} />
      <Draw d="M50 445 L640 420" at={a(80.3)} dur={0.3} color="#E5322D" width={16} />
      <Hand text="а може, не в ній справа?" at={a(80.4)} x={60} y={650} size={62} rot={-3} />
    </>
  );
};

// ---------- 16 · value (FULL) ----------
export const Value: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="не побачили" at={a(83.6)} x={60} y={275} size={64} weight={600} />
      <Hand text="ЦІННОСТІ" at={a(84.05)} x={90} y={370} size={120} rot={-3} />
      {/* a wide ellipse that goes AROUND the word, never across the letters */}
      <Draw d="M20 450 C 10 330 380 320 640 340 C 860 360 870 520 640 545 C 380 575 30 560 40 470" at={a(84.4)} dur={0.45} color="#E5322D" width={9} />
    </>
  );
};

// ---------- 17 · 20 % (client's sticker) + glass heart (FULL) ----------
export const Discount: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const fall = interpolate(frame, [fr(a(86.6)), fr(a(87.5))], [0, 1], { ...cl, easing: (x) => x * x });
  const cracked = frame >= fr(a(87.8));
  return (
    <>
      <Pop at={a(85.75)} x={40} y={520} rot={-8}>
        <div style={{ transform: `translateY(${fall * 1400}px) rotate(${fall * 50}deg)`, position: "relative", width: 320 }}>
          <Sticker src="sale20.png" w={320} />
          {frame >= fr(a(86.4)) ? (
            <svg width={320} height={320} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M150 20 L175 110 L140 170 L190 240 L160 310" stroke="#2B211D" strokeWidth={8} fill="none" />
            </svg>
          ) : null}
        </div>
      </Pop>
      <Big text="кохання" at={a(87.2)} x={60} y={275} size={104} />
      <Pop at={a(87.25)} x={500} y={262} rot={8}>
        <div style={{ position: "relative", width: 150 }}>
          <Sticker src="heart.png" w={150} />
          {cracked ? (
            <svg width={150} height={140} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M75 18 L62 52 L84 72 L66 100 L76 130" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinejoin="round" />
              <path d="M75 18 L62 52 L84 72 L66 100 L76 130" stroke="#5A0B0B" strokeWidth={3} fill="none" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      </Pop>
      <Big text="усього життя?" at={a(87.8)} x={60} y={385} size={60} weight={600} />
    </>
  );
};

// ---------- 18 · Instagram profile — only the case cell is alive (CELL) ----------
export const ProfileBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const o = ease(frame, fr(a(88.95)), 8);
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", opacity: o }}>
      <Img src={staticFile("taxi/img/instagram-profile.jpg")} style={{ position: "absolute", left: 0, top: 420, width: 1080 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0) 84%, #FFFFFF 97%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 19 · Petya & Kolya (CIRCLE_S) ----------
export const PetyaKolya: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const heartX = interpolate(frame, [fr(a(105.4)), fr(a(106.1))], [230, 800], { ...cl, easing: (x) => 1 - (1 - x) * (1 - x) });
  const heartOn = frame >= fr(a(104.55));
  return (
    <>
      <Pop at={a(93.8)} x={50} y={275} rot={-4}>
        <Photo src="taxi/img/petya.jpg" w={360} h={340} />
      </Pop>
      <Hand text="Петя" at={a(93.9)} x={120} y={640} size={74} rot={-4} />
      {["красивий", "накачаний", "стильний"].map((t, i) => (
        <Pop key={t} at={a([94.5, 94.9, 95.6][i])} x={70 + i * 16} y={470 + i * 52} rot={-4}>
          <Tag text={t} size={28} />
        </Pop>
      ))}
      <Pop at={a(96.6)} x={670} y={275} rot={4}>
        <Photo src="taxi/img/kolya.jpg" w={360} h={340} />
      </Pop>
      <Hand text="Коля" at={a(96.7)} x={740} y={640} size={74} rot={4} />
      {["худорлявий", "скромний", "без кубиків преса"].map((t, i) => (
        <Pop key={t} at={a([97.0, 97.6, 98.0][i])} x={660 + i * 8} y={470 + i * 52} rot={4}>
          <Tag text={t} size={28} bg={BEIGE} />
        </Pop>
      ))}
      <Hand text="всі" at={a(100.7)} x={445} y={330} size={58} out={a(104.0)} />
      <Hand text="жінки" at={a(100.9)} x={430} y={400} size={58} out={a(104.0)} />
      <Draw d="M470 500 C 450 540 430 560 410 560 M410 560 l18 -18 M410 560 l22 8" at={a(101.5)} dur={0.35} width={8} out={a(104.0)} />
      <Hand text="найкращий!" at={a(103.1)} x={70} y={290} size={58} rot={-5} color="#E5322D" out={a(104.0)} />
      {heartOn ? (
        <Img
          src={staticFile("taxi/img/heart.png")}
          style={{ position: "absolute", left: heartX - 55, top: 300, width: 110, transform: `scale(${1 + 0.08 * Math.sin(frame / 4)})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.25))" }}
        />
      ) : null}
      <Hand text="мрія" at={a(104.9)} x={150} y={410} size={64} out={a(105.4)} />
      <Hand text="саме той" at={a(106.2)} x={705} y={410} size={64} />
      <Draw d="M890 760 l70 0 l-10 70 l-50 0 Z M960 775 q30 5 20 30 q-8 12 -28 8" at={a(107.7)} dur={0.4} width={7} />
      <Draw d="M910 745 q-10 -20 0 -35 M940 745 q-10 -20 0 -35" at={a(108.0)} dur={0.25} width={6} />
      <Draw d="M720 760 l120 0 l0 80 l-120 0 Z M755 860 l50 0 M765 760 l15 -25 l15 25" at={a(108.3)} dur={0.45} width={7} />
    </>
  );
};

// ---------- 20 · «у бізнесі так само» (FULL) ----------
export const SameInBusiness: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="у бізнесі —" at={a(111.2)} x={60} y={275} size={70} weight={600} out={a(115.3)} />
      <Big text="так само" at={a(111.95)} x={60} y={365} size={112} accent out={a(115.3)} />
      <Big text="потрібен" at={a(116.1)} x={60} y={275} size={70} weight={600} />
      <Big text="усім?" at={a(116.6)} x={60} y={365} size={112} accent />
    </>
  );
};

// ---------- 21 · seeks → irritates → stops → chooses you (SPLIT, yellow grid paper) ----------
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y} l${w} 4 l-3 ${h} l-${w - 4} -3 Z`;
export const FlowBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const steps: [string, number, number, number][] = [
    ["що шукає", 118.2, 60, 350],
    ["що дратує", 119.5, 570, 350],
    ["що зупиняє", 120.3, 60, 545],
    ["обирає ВАС", 121.6, 570, 545],
  ];
  return (
    <Panel bg="yellow-grid-paper.jpg">
      <Big text="ваша людина:" at={a(117.0)} x={60} y={275} size={54} weight={700} />
      {steps.map(([t, at, x, y]) => (
        <React.Fragment key={t}>
          <Draw d={box(x, y, 450, 140)} at={a(at - 0.15)} dur={0.35} width={7} />
          <Hand text={t} at={a(at + 0.1)} x={x + 36} y={y + 32} size={66} color={t.includes("ВАС") ? "#C0392B" : CHOC} />
        </React.Fragment>
      ))}
      <Draw d="M520 420 l40 0 M548 407 l12 13 l-12 13" at={a(119.4)} dur={0.2} width={7} />
      <Draw d="M790 495 C 700 525 400 505 290 545 M290 545 l6 -24 M290 545 l24 -6" at={a(120.15)} dur={0.3} width={7} />
      <Draw d="M520 615 l40 0 M548 602 l12 13 l-12 13" at={a(121.45)} dur={0.2} width={7} />
      <Hand text="а не Петя чи Коля" at={a(123.0)} x={300} y={700} size={50} rot={-2} />
    </Panel>
  );
};

// ---------- 22 · like → buy (CIRCLE) ----------
export const LikeBuy: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const liked = frame >= fr(a(125.6));
  const pressed = frame >= fr(a(127.0)) && frame < fr(a(127.25));
  const bought = frame >= fr(a(127.25));
  return (
    <>
      <Big text="пропозиція," at={a(124.3)} x={60} y={275} size={60} />
      <Pop at={a(124.4)} x={230} y={350} from="bottom">
        <div style={{ width: 620, background: "#FFFFFF", borderRadius: 26, boxShadow: "0 16px 40px rgba(0,0,0,0.18)", overflow: "hidden", fontFamily: GILROY }}>
          <div style={{ height: 160, background: `linear-gradient(135deg, ${BUTTER}, ${BEIGE})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em" }}>
            ваш офер
          </div>
          <div style={{ display: "flex", alignItems: "center", padding: "18px 24px", gap: 24 }}>
            <svg width={56} height={52} viewBox="-30 -28 60 56" style={{ transform: `scale(${liked ? 1 + 0.25 * Math.max(0, 1 - (frame - fr(a(125.6))) / 8) : 1})` }}>
              <path d="M0 -8 C-12 -26 -30 -18 -26 0 L0 24 L26 0 C30 -18 12 -26 0 -8 Z" fill={liked ? "#E5322D" : "none"} stroke={liked ? "#E5322D" : CHOC} strokeWidth={4} />
            </svg>
            <div style={{ marginLeft: "auto", background: bought ? "#3E9A55" : CHOC, color: "#FFFFFF", padding: "16px 36px", borderRadius: 16, fontSize: 38, fontWeight: 800, transform: `scale(${pressed ? 0.92 : 1})`, opacity: ease(frame, fr(a(126.3)), 8) }}>
              {bought ? "Оплачено ✓" : "Купити"}
            </div>
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- 23 · specialists, cash cat, budget, wizard hat on the head, crystal ball (FULL) ----------
export const Specialists: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const budget = Math.round(interpolate(frame, [fr(a(133.8)), fr(a(135.5))], [50000, 0], cl) / 100) * 100;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Pop key={i} at={a(129.2 + i * 0.5)} out={a(133.6)} x={24} y={520 + i * 140} rot={-3 + i * 3} from="left">
          <div style={{ width: 320, boxSizing: "border-box", background: "#FFFFFF", padding: "16px 18px", display: "flex", gap: 14, alignItems: "center", boxShadow: "0 12px 28px rgba(0,0,0,0.25)", fontFamily: GILROY }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: [BUTTER, BEIGE, "#D7C2F0"][i], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, color: CHOC, flex: "none" }}>
              {i + 1}
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: CHOC, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Таргетолог
              <br />№{i + 1}
            </div>
          </div>
        </Pop>
      ))}
      {[0, 1, 2].map((i) => (
        <Draw key={i} d={`M30 ${530 + i * 140} L340 ${630 + i * 140} M340 ${530 + i * 140} L30 ${630 + i * 140}`} at={a(132.7 + i * 0.25)} dur={0.2} color="#E5322D" width={10} out={a(133.6)} />
      ))}
      <Pop at={a(131.7)} out={a(133.6)} x={520} y={1020} rot={6}>
        <Sticker src="cat-lick.png" w={360} />
      </Pop>
      <Pop at={a(133.7)} out={a(135.9)} x={30} y={520} from="left">
        <div style={{ background: CHOC, color: BUTTER, padding: "22px 26px", fontFamily: INTER, fontWeight: 800, boxShadow: "0 14px 30px rgba(0,0,0,0.3)", width: 340, boxSizing: "border-box", whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 30, color: BEIGE, fontWeight: 600 }}>рекламний бюджет</div>
          <div style={{ fontSize: 54, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{budget.toLocaleString("uk-UA")} ₴</div>
        </div>
      </Pop>
      {/* the client's pink wizard hat sits right on her head and follows it */}
      <OnHead t0={t0} at={a(135.95)} out={a(137.5)} src="wizard-hat.png" widthK={1.45} aspect={998 / 593} sink={0.2} rot={-6} />
      <Pop at={a(138.35)} out={a(141.6)} x={800} y={290} rot={6}>
        <div style={{ filter: frame >= fr(a(139.0)) ? "grayscale(1) brightness(0.8)" : undefined }}>
          <Photo src="taxi/img/crystal-ball-tarot.jpg" w={230} h={230} border={10} />
        </div>
      </Pop>
      <Draw d="M815 305 L1015 520 M1015 305 L815 520" at={a(139.0)} dur={0.25} color="#E5322D" width={11} out={a(141.6)} />
      <Big text="маркетинг" at={a(140.9)} x={60} y={275} size={100} />
      <Big text="насправді" at={a(141.4)} x={60} y={380} size={62} weight={700} accent />
    </>
  );
};

// ---------- 24 · crown on the head + boss cat (FULL) ----------
export const Crown: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const f = faceAt(frame + fr(t0));
  const lift = interpolate(frame, [fr(a(146.4)), fr(a(147.2))], [0, 1], { ...cl, easing: (x) => x * x });
  const hw = f.w * 0.62;
  const top = f.cy - 0.72 * f.w;
  return (
    <>
      <Draw
        d={`M${f.cx - hw} ${top - 10} L${f.cx - hw + 20} ${top - 150} L${f.cx - hw / 2} ${top - 70} L${f.cx} ${top - 180} L${f.cx + hw / 2} ${top - 70} L${f.cx + hw - 20} ${top - 150} L${f.cx + hw} ${top - 10} Z`}
        at={a(144.4)}
        dur={0.55}
        color={BUTTER}
        width={10}
        out={a(145.2)}
      />
      <OnHead t0={t0} at={a(145.0)} out={a(147.3)} src="crown.png" widthK={1.25} aspect={691 / 821} sink={0.28} lift={lift * 900} />
      <Pop at={a(145.6)} out={a(147.4)} x={40} y={1010} rot={-3}>
        <Tag text="«у нас найкращий продукт»" size={38} />
      </Pop>
      <Big text="чому у вас," at={a(147.5)} x={60} y={275} size={80} />
      <Pop at={a(147.6)} x={570} y={960} rot={5}>
        <Sticker src="cat-boss.png" w={300} />
      </Pop>
      <Big text="а не в конкурентів?" at={a(149.6)} x={60} y={370} size={58} weight={700} accent />
    </>
  );
};

// ---------- 25 · mentoring scheme → the car drives straight to SALES (SPLIT) ----------
export const MentorBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const routeOn = frame >= fr(a(161.9));
  const steps: [string, number, number, number][] = [
    ["маркетинг", 157.0, 60, 430],
    ["стратегія", 158.0, 570, 430],
    ["бюджет", 159.9, 60, 600],
    ["клієнти", 161.2, 570, 600],
  ];
  if (routeOn) {
    return (
      <Panel>
        <NavMap mode="straight" at={a(161.95)} dur={1.8} />
        <Hand text="куди йде ваш бізнес?" at={a(162.5)} x={60} y={272} size={58} rot={-2} />
      </Panel>
    );
  }
  return (
    <Panel bg="beige-paper.jpg">
      <Pop at={a(152.0)} x={60} y={275} rot={-2}>
        <Tag text="індивідуальне менторство" size={46} />
      </Pop>
      <Hand text="не просто запускати рекламу —" at={a(154.6)} x={60} y={355} size={50} />
      {steps.map(([t, at, x, y]) => (
        <React.Fragment key={t}>
          <Draw d={box(x, y, 450, 130)} at={a(at - 0.2)} dur={0.35} width={7} />
          <Hand text={t} at={a(at)} x={x + 40} y={y + 28} size={66} color={t === "клієнти" ? "#2E7D46" : CHOC} />
        </React.Fragment>
      ))}
      <Draw d="M520 495 l40 0 M548 482 l12 13 l-12 13" at={a(157.8)} dur={0.2} width={7} />
      <Draw d="M790 565 C 700 590 400 575 290 600 M290 600 l6 -24 M290 600 l24 -6" at={a(159.7)} dur={0.3} width={7} />
      <Draw d="M520 665 l40 0 M548 652 l12 13 l-12 13" at={a(161.0)} dur={0.2} width={7} />
    </Panel>
  );
};

// ---------- 26 · CTA: Direct with the code word in the brand yellow (FULL) ----------
export const Cta: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const typed = "АДРЕСА".slice(0, Math.max(0, Math.floor((frame - fr(a(165.4))) / 3)));
  const sent = frame >= fr(a(166.2));
  return (
    <>
      <Big text="пишіть у Direct" at={a(164.15)} x={60} y={275} size={70} />
      <Pop at={a(165.3)} x={60} y={360} rot={-2}>
        <Tag text="АДРЕСА" size={92} />
      </Pop>
      <Pop at={a(164.6)} x={400} y={990} from="right">
        <div style={{ width: 480, background: "rgba(255,255,255,0.96)", borderRadius: 28, padding: 22, boxShadow: "0 16px 40px rgba(0,0,0,0.3)", fontFamily: GILROY, boxSizing: "border-box" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1E1512", marginBottom: 14 }}>Direct</div>
          {sent ? (
            <div style={{ marginLeft: "auto", width: "fit-content", background: BUTTER, color: CHOC, border: `1.5px solid ${CHOC}`, borderRadius: 26, padding: "12px 24px", fontSize: 40, fontWeight: 800 }}>АДРЕСА</div>
          ) : (
            <div style={{ border: "2px solid #E3DAD2", borderRadius: 26, padding: "12px 22px", fontSize: 38, color: "#1E1512", fontWeight: 600, minHeight: 46 }}>
              {typed}
              <span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1 }}>|</span>
            </div>
          )}
        </div>
      </Pop>
      <Draw d="M90 1430 C 300 1380 420 1450 620 1400 S 820 1370 870 1395" at={a(167.2)} dur={1.0} color={BUTTER} width={12} />
    </>
  );
};
