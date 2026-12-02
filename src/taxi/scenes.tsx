import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { GILROY, INTER } from "../../brands/my-video/components/fonts";
import { Big, cl, Draw, fr, Hand, Notice, Photo, Pop, Tag, Type, ease } from "./gfx";
import { BillsRain, DateTable, Diamond, NavMap, SalesChart, TaxiStreet, WalletCard, WizardHat } from "./illus";
import { BEIGE, BUTTER, CHOC, PAPER } from "./timeline";

// Every scene gets t0 = its start on the timeline; inside, times are written as absolute seconds via a(t).
type P = { t0: number };
const useA = (t0: number) => (abs: number) => abs - t0;

// A paper "top half" panel for SPLIT layouts, fading in/out with the scene.
const Panel: React.FC<{ h?: number; children: React.ReactNode; bg?: string }> = ({ h = 960, children, bg = PAPER }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h, overflow: "hidden", background: bg }}>{children}</div>
);

// ---------- 0 · hook ----------
export const Hook: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="Везіть мене" at={a(0.1)} x={64} y={150} size={96} color={CHOC} />
      <Big text="туди, де будуть" at={a(0.35)} x={64} y={246} size={62} weight={600} color={CHOC} />
      <Pop at={a(0.7)} x={64} y={330} rot={-2}>
        <Tag text="продажі" size={58} />
      </Pop>
    </>
  );
};

// ---------- 1 · taxi → navigator (SPLIT, back) ----------
export const TaxiBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const showMap = frame >= fr(a(2.7));
  return (
    <Panel>
      {showMap ? <NavMap mode="tangle" at={a(2.75)} /> : <TaxiStreet />}
      {showMap ? (
        <>
          <Hand text="куди? — не знаю" at={a(3.2)} x={60} y={70} size={74} rot={-3} />
          <Pop at={a(5.1)} x={640} y={760} rot={4}>
            <Tag text="швидко" size={40} />
          </Pop>
          <Pop at={a(5.7)} x={640} y={840} rot={-3}>
            <Tag text="недорого" size={40} bg={BEIGE} />
          </Pop>
        </>
      ) : (
        <Hand text="Таксі! Везіть мене…" at={a(1.9)} x={60} y={80} size={78} rot={-3} />
      )}
    </Panel>
  );
};

// ---------- 2 · «так запускають рекламу» (FULL, front) ----------
export const LaunchAds: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="так запускають" at={a(6.6)} x={64} y={170} size={70} weight={600} color={CHOC} />
      <Pop at={a(8.35)} x={64} y={262} rot={-2}>
        <Tag text="рекламу" size={96} />
      </Pop>
    </>
  );
};

// ---------- 3 · clients, yesterday, money button (CIRCLE) ----------
export const WantClients: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const press = frame >= fr(a(12.3)) && frame < fr(a(12.55));
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Pop key={i} at={a(9.5 + i * 0.35)} out={a(11.9)} x={160} y={150 + i * 150} from="top">
          <Notice app="Instagram Direct" title="Новий клієнт" body={["«Хочу купити!»", "«Скільки коштує?»", "«Беру два!»"][i]} icon="✉" />
        </Pop>
      ))}
      <Pop at={a(11.35)} out={a(11.95)} x={300} y={640} rot={-4}>
        <div style={{ width: 480, background: "#FFFFFF", borderRadius: 24, boxShadow: "0 12px 30px rgba(0,0,0,0.18)", overflow: "hidden", fontFamily: GILROY, textAlign: "center" }}>
          <div style={{ background: "#E5322D", color: "#FFF", fontSize: 34, fontWeight: 800, padding: 10 }}>ДЕДЛАЙН</div>
          <div style={{ fontSize: 96, fontWeight: 800, color: CHOC, padding: "6px 0 14px", letterSpacing: "-0.04em" }}>вчора</div>
        </div>
      </Pop>
      <Pop at={a(12.05)} out={a(14.6)} x={330} y={150}>
        <Img
          src={staticFile("taxi/img/money-button.png")}
          style={{ width: 420, transform: `translateY(${press ? 18 : 0}px) scaleY(${press ? 0.94 : 1})`, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.25))" }}
        />
      </Pop>
      <BillsRain at={a(12.35)} dur={1.8} />
      <Pop at={a(13.9)} out={a(14.85)} x={160} y={700} from="top">
        <Notice app="Банк" title="Оплату отримано" body="+ 12 000 ₴" icon="₴" />
      </Pop>
    </>
  );
};

// ---------- 4 · top / cosmos / chic (FULL) ----------
const Sticker: React.FC<{ k: string; v: string; icon: React.ReactNode }> = ({ k, v, icon }) => (
  <div style={{ background: "#FFFFFF", padding: "18px 26px 20px", boxShadow: "0 14px 34px rgba(0,0,0,0.25)", display: "flex", gap: 18, alignItems: "center", fontFamily: INTER }}>
    <div style={{ fontSize: 64, lineHeight: 1 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 30, fontWeight: 600, color: "#8A7B72", letterSpacing: "-0.02em" }}>{k}</div>
      <div style={{ fontSize: 56, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em", lineHeight: 1 }}>{v}</div>
    </div>
  </div>
);
const Star = () => (
  <svg width={64} height={64} viewBox="-32 -32 64 64">
    <path d="M0 -30 L9 -9 L30 -9 L13 5 L19 28 L0 14 L-19 28 L-13 5 L-30 -9 L-9 -9 Z" fill={BUTTER} stroke={CHOC} strokeWidth={3} />
  </svg>
);
const Rocket = () => (
  <svg width={64} height={64} viewBox="0 0 64 64">
    <path d="M32 4 C46 14 48 34 42 46 L22 46 C16 34 18 14 32 4 Z" fill="#FFFFFF" stroke={CHOC} strokeWidth={3} />
    <circle cx={32} cy={24} r={6} fill="#9FD3F3" stroke={CHOC} strokeWidth={3} />
    <path d="M24 46 L32 60 L40 46 Z" fill="#F7C325" />
  </svg>
);
const Gem = () => <Diamond size={64} />;
export const BestInWorld: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="найкращі" at={a(16.1)} x={64} y={150} size={120} color={CHOC} out={a(20.6)} />
      <Big text="у світі" at={a(16.7)} x={64} y={262} size={64} weight={600} color={CHOC} out={a(20.6)} />
      <Pop at={a(17.25)} out={a(20.6)} x={60} y={560} rot={-6}>
        <Sticker k="товар" v="топ" icon={<Star />} />
      </Pop>
      <Pop at={a(18.75)} out={a(20.6)} x={700} y={420} rot={5}>
        <Sticker k="сервіс" v="космос" icon={<Rocket />} />
      </Pop>
      <Pop at={a(19.95)} out={a(20.6)} x={640} y={760} rot={-3}>
        <Sticker k="якість" v="шикарна" icon={<Gem />} />
      </Pop>
    </>
  );
};

// ---------- 5 · «Та всім!» / «повірте на слово» (FULL) ----------
export const TrustUs: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="відрізняєтесь?" at={a(20.9)} x={64} y={190} size={80} color={CHOC} out={a(22.4)} />
      <Big text="Та всім!" at={a(22.45)} x={64} y={160} size={150} color={CHOC} out={a(25.3)} />
      <Hand text="повірте на слово" at={a(23.8)} x={70} y={330} size={84} color={BUTTER} rot={-4} out={a(25.3)} stroke={CHOC} />
      <Hand text="???" at={a(24.8)} x={720} y={300} size={120} color={BUTTER} rot={8} out={a(25.3)} stroke={CHOC} />
    </>
  );
};

// ---------- 6 · fortune teller, tarot (PIP over the photo, back) ----------
export const TarotBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, fr(a(31.2))], [1.0, 1.12], cl);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#120E1E" }}>
      <Img src={staticFile("taxi/img/crystal-ball-tarot.jpg")} style={{ position: "absolute", left: -420, top: 120, width: 1920, height: 1920, objectFit: "cover", transform: `scale(${s})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,14,30,0.55) 0%, rgba(18,14,30,0) 30%, rgba(18,14,30,0) 70%, rgba(18,14,30,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};
export const TarotFront: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="екстрасенс" at={a(26.7)} x={64} y={150} size={104} color="#FFFFFF" shadow />
      <Big text="+ карти Таро" at={a(28.4)} x={64} y={260} size={64} weight={600} color={BUTTER} shadow />
      <Hand text="ЦА = ?" at={a(30.2)} x={360} y={820} size={150} color="#FFFFFF" rot={-6} />
    </>
  );
};

// ---------- 7 · «А тепер серйозно» (FULL) ----------
export const Seriously: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="а тепер" at={a(33.4)} x={64} y={170} size={70} weight={600} color={CHOC} />
      <Type text="СЕРЙОЗНО." at={a(33.75)} x={64} y={250} size={120} color={CHOC} cps={26} />
    </>
  );
};

// ---------- 8 · first date (SPLIT, back) ----------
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
    <Panel>
      <DateTable />
      <Big text="перше побачення" at={a(34.9)} x={60} y={60} size={78} out={listOn ? a(36.7) : undefined} />
      {listOn ? (
        <div style={{ position: "absolute", left: 60, top: 60, width: 960, height: 690, background: "rgba(255,255,255,0.94)", boxShadow: "0 14px 36px rgba(0,0,0,0.18)", opacity: ease(frame, fr(a(36.6)), 8) }} />
      ) : null}
      {items.map(([txt, at], i) => (
        <React.Fragment key={txt}>
          <Hand text={txt} at={a(at)} x={160} y={110 + i * 130} size={70} />
          <Draw d={`M100 ${150 + i * 130} l18 22 l34 -44`} at={a(at + 0.2)} dur={0.25} color="#E5322D" width={10} />
        </React.Fragment>
      ))}
    </Panel>
  );
};

// ---------- 9 · «всі чоловіки не такі» (FULL) ----------
export const NotSuchMen: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="«всі чоловіки" at={a(45.6)} x={64} y={170} size={84} color={CHOC} />
      <Big text="не такі»" at={a(46.2)} x={64} y={262} size={120} color="#B5651D" />
    </>
  );
};

// ---------- 10 · targetologist & sales (CIRCLE) ----------
export const WhyYou: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="що мене дивує?" at={a(47.3)} x={64} y={130} size={66} out={a(48.9)} />
      <Pop at={a(48.95)} x={160} y={200} from="bottom">
        <SalesChart at={a(49.3)} />
      </Pop>
      <Pop at={a(49.0)} x={110} y={140} rot={-4}>
        <Tag text="таргетолог → продажі" size={44} />
      </Pop>
      <Hand text="чому саме у вас?" at={a(51.6)} x={150} y={680} size={96} rot={-3} />
      <Draw d="M820 640 C 880 560 860 470 800 430" at={a(52.3)} dur={0.35} width={10} />
      <Draw d="M800 430 l-6 40 M800 430 l38 14" at={a(52.6)} dur={0.15} width={10} />
    </>
  );
};

// ---------- 11 · you vs competitors (SPLIT, back) ----------
const Col: React.FC<{ title: string; x: number; q: number; s: number; at: number; frame: number }> = ({ title, x, q, s, at, frame }) => (
  <div style={{ position: "absolute", left: x, top: 150, width: 430, height: 560, background: "#FFFFFF", boxShadow: "0 14px 34px rgba(0,0,0,0.16)", opacity: ease(frame, fr(at), 10), fontFamily: GILROY, padding: 34, boxSizing: "border-box" }}>
    <div style={{ fontSize: 50, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em" }}>{title}</div>
    {[
      ["якість", q],
      ["сервіс", s],
    ].map(([k, t]) => (
      <div key={k as string} style={{ marginTop: 40, fontSize: 52, fontWeight: 500, color: CHOC, opacity: ease(frame, fr(t as number), 8), letterSpacing: "-0.04em" }}>
        <span style={{ display: "inline-block", width: 70, color: "#3E9A55", fontWeight: 800 }}>✓</span>
        {k}
      </div>
    ))}
  </div>
);
export const VsBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  return (
    <Panel>
      <Col title="Ви" x={60} q={a(53.5)} s={a(56.2)} at={a(53.35)} frame={frame} />
      <Col title="Конкуренти" x={590} q={a(55.3)} s={a(57.5)} at={a(54.5)} frame={frame} />
      <Big text="=" at={a(55.5)} x={498} y={360} size={120} />
      <Hand text="сервіс від Бога" at={a(58.5)} x={600} y={600} size={60} rot={-4} color="#B07B2C" />
      <Draw d="M700 175 a90 22 0 1 0 1 0" at={a(58.7)} dur={0.4} color="#D9A51F" width={8} />
    </Panel>
  );
};

// ---------- 12 · «індивідуальний підхід» banners (FULL) ----------
export const Banners: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const pal = ["#FFFFFF", BUTTER, BEIGE, "#FFFFFF", BUTTER];
  return (
    <>
      <Big text="конкурс" at={a(60.9)} x={64} y={150} size={110} color={CHOC} />
      {pal.map((bg, i) => (
        <Pop key={i} at={a(62.1 + i * 0.18)} x={i % 2 ? 710 : 20} y={600 + i * 80} rot={(i % 2 ? 1 : -1) * (4 + i)}>
          <div style={{ background: bg, padding: "22px 30px", boxShadow: "0 12px 26px rgba(0,0,0,0.25)", fontFamily: INTER, fontWeight: 800, fontSize: 40, color: CHOC, letterSpacing: "-0.03em", border: `1.5px solid ${CHOC}` }}>
            Індивідуальний
            <br />
            підхід ✦
          </div>
        </Pop>
      ))}
    </>
  );
};

// ---------- 13 · wallet & card (CIRCLE) ----------
export const Wallet: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const p = interpolate(frame, [fr(a(64.4)), fr(a(64.9)), fr(a(66.3)), fr(a(66.8))], [0, 1, 1, 0.15], cl);
  return (
    <>
      <Pop at={a(63.8)} x={160} y={170}>
        <WalletCard p={p} />
      </Pop>
      <Hand text="а причина?" at={a(67.4)} x={560} y={140} size={92} rot={6} color="#E5322D" />
    </>
  );
};

// ---------- 14 · diamonds & the chat with a friend (FULL) ----------
export const Diamonds: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Pop at={a(70.7)} out={a(73.6)} x={740} y={520} rot={8}>
        <Diamond size={280} />
      </Pop>
      <Hand text="прикраси?" at={a(73.0)} x={64} y={330} size={96} color={BUTTER} rot={-4} stroke={CHOC} out={a(74.3)} />
      <Pop at={a(74.4)} x={120} y={170} from="top">
        <div style={{ width: 760, fontFamily: GILROY }}>
          <div style={{ fontSize: 28, color: "#FFFFFF", fontWeight: 600, marginBottom: 8, textShadow: "0 1px 8px rgba(0,0,0,0.4)" }}>Подруга 💬</div>
          <div style={{ background: "#3D7BF2", color: "#FFFFFF", borderRadius: "34px 34px 8px 34px", padding: "24px 30px", fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginLeft: 80 }}>
            Він взагалі не розуміє моїх потреб!
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- 15 · «Реклама не працює!» (PIP over a chocolate card, back + front) ----------
export const NotWorkingBack: React.FC = () => <AbsoluteFill style={{ background: CHOC }} />;
export const NotWorkingFront: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="і знову класика:" at={a(77.6)} x={64} y={260} size={64} weight={600} color={BEIGE} />
      <Type text={"«Реклама\nне працює!»"} at={a(78.7)} x={64} y={360} size={140} color={BUTTER} cps={20} />
      <Draw d="M60 440 L700 410" at={a(80.3)} dur={0.3} color="#E5322D" width={16} />
      <Hand text="а може, не в ній справа?" at={a(80.4)} x={70} y={720} size={70} color="#FFFFFF" rot={-3} />
    </>
  );
};

// ---------- 16 · value (FULL) ----------
export const Value: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="не побачили" at={a(83.6)} x={64} y={160} size={70} weight={600} color={CHOC} />
      <Hand text="ЦІННОСТІ" at={a(84.05)} x={70} y={230} size={150} color={BUTTER} rot={-3} stroke={CHOC} />
      <Draw d="M40 330 C 40 230 650 210 680 300 C 700 390 120 420 60 350" at={a(84.4)} dur={0.4} color="#E5322D" width={9} />
    </>
  );
};

// ---------- 17 · −20 % (FULL) ----------
export const Discount: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const fall = interpolate(frame, [fr(a(86.6)), fr(a(87.6))], [0, 1], { ...cl, easing: (x) => x * x });
  return (
    <>
      <Pop at={a(85.75)} x={640} y={160} rot={-8}>
        <svg width={380} height={380} viewBox="-190 -190 380 380" style={{ transform: `translateY(${fall * 1500}px) rotate(${fall * 40}deg)` }}>
          <path
            d={Array.from({ length: 28 }, (_, i) => {
              const r = i % 2 ? 140 : 185;
              const ang = (i / 28) * Math.PI * 2;
              return `${i ? "L" : "M"}${Math.cos(ang) * r} ${Math.sin(ang) * r}`;
            }).join(" ") + "Z"}
            fill="#E5322D"
          />
          <text x={0} y={36} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={104} fill="#FFFFFF">
            −20%
          </text>
          {frame >= fr(a(86.4)) ? <path d="M-30 -150 L10 -60 L-20 0 L30 80 L0 160" stroke="#2B211D" strokeWidth={8} fill="none" /> : null}
        </svg>
      </Pop>
      <Big text="кохання" at={a(87.2)} x={64} y={170} size={110} color={CHOC} />
      <Big text="усього життя?" at={a(87.8)} x={64} y={280} size={64} weight={600} color={CHOC} />
      <Draw d="M520 200 C480 150 420 180 450 230 L520 300 L590 230 C620 180 560 150 520 200 M520 205 L500 240 L535 260 L515 300" at={a(87.4)} dur={0.5} color="#E5322D" width={8} />
    </>
  );
};

// ---------- 18 · Instagram profile (CELL, back) ----------
export const ProfileBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const o = ease(frame, fr(a(88.95)), 8);
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", opacity: o }}>
      <Img src={staticFile("taxi/img/instagram-profile.jpg")} style={{ position: "absolute", left: 0, top: 300, width: 1080 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0) 86%, #FFFFFF 99%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 19 · Petya & Kolya (CIRCLE_S) ----------
const Coffee = (at: number) => (
  <>
    <Draw d="M750 900 l70 0 l-10 70 l-50 0 Z M820 915 q30 5 20 30 q-8 12 -28 8" at={at} dur={0.4} width={7} />
    <Draw d="M770 885 q-10 -20 0 -35 M800 885 q-10 -20 0 -35" at={at + 0.3} dur={0.25} width={6} />
  </>
);
const Tv = (at: number) => <Draw d="M870 880 l120 0 l0 85 l-120 0 Z M905 985 l50 0 M915 880 l15 -25 l15 25" at={at} dur={0.45} width={7} />;
export const PetyaKolya: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const heartX = interpolate(frame, [fr(a(105.4)), fr(a(106.1))], [270, 790], { ...cl, easing: (x) => 1 - (1 - x) * (1 - x) });
  const heartOn = frame >= fr(a(104.55));
  return (
    <>
      <Pop at={a(93.8)} x={40} y={120} rot={-4}>
        <Photo src="taxi/img/petya.jpg" w={460} h={560} />
      </Pop>
      <Hand text="Петя" at={a(93.9)} x={90} y={700} size={92} rot={-4} />
      {["красивий", "накачаний", "стильний"].map((t, i) => (
        <Pop key={t} at={a([94.5, 94.9, 95.6][i])} x={70 + i * 20} y={470 + i * 62} rot={-4}>
          <Tag text={t} size={32} />
        </Pop>
      ))}
      <Pop at={a(96.6)} x={570} y={120} rot={4}>
        <Photo src="taxi/img/kolya.jpg" w={460} h={560} />
      </Pop>
      <Hand text="Коля" at={a(96.7)} x={640} y={700} size={92} rot={4} />
      {["худорлявий", "скромний", "без кубиків преса"].map((t, i) => (
        <Pop key={t} at={a([97.0, 97.6, 98.0][i])} x={600 + i * 10} y={470 + i * 62} rot={4}>
          <Tag text={t} size={32} bg={BEIGE} />
        </Pop>
      ))}
      <Hand text="всі жінки →" at={a(100.7)} x={380} y={830} size={58} rot={-2} out={a(104.0)} />
      <Draw d="M450 820 C 380 780 330 760 300 700" at={a(101.5)} dur={0.35} width={9} out={a(104.0)} />
      <Hand text="найкращий!" at={a(103.1)} x={90} y={40} size={74} rot={-5} color="#E5322D" out={a(104.0)} />
      {heartOn ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path
            d="M0 -10 C-25 -45 -70 -25 -55 10 L0 55 L55 10 C70 -25 25 -45 0 -10 Z"
            fill="#E5322D"
            transform={`translate(${heartX}, 80) scale(${1 + 0.08 * Math.sin(frame / 4)})`}
          />
        </svg>
      ) : null}
      <Hand text="мрія" at={a(104.9)} x={200} y={30} size={56} color="#E5322D" out={a(105.4)} />
      <Hand text="саме той" at={a(106.2)} x={700} y={20} size={60} color="#E5322D" />
      {Coffee(a(107.7))}
      {Tv(a(108.3))}
    </>
  );
};

// ---------- 20 · «у бізнесі так само» (FULL) ----------
export const SameInBusiness: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  return (
    <>
      <Big text="у бізнесі —" at={a(111.2)} x={64} y={160} size={76} weight={600} color={CHOC} out={a(115.3)} />
      <Big text="так само" at={a(111.95)} x={64} y={250} size={130} color="#B5651D" out={a(115.3)} />
      <Big text="потрібен" at={a(116.1)} x={64} y={170} size={76} weight={600} color={CHOC} />
      <Big text="усім?" at={a(116.6)} x={64} y={260} size={130} color="#B5651D" />
    </>
  );
};

// ---------- 21 · seeks → irritates → stops → chooses (SPLIT, back) ----------
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y} l${w} 4 l-3 ${h} l-${w - 4} -3 Z`;
export const FlowBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const steps: [string, number, number, number][] = [
    ["що шукає", 118.2, 60, 120],
    ["що дратує", 119.5, 560, 120],
    ["що зупиняє", 120.3, 60, 440],
    ["обирає ВАС", 121.6, 560, 440],
  ];
  return (
    <Panel>
      <Big text="ваша людина:" at={a(117.0)} x={60} y={30} size={56} weight={600} />
      {steps.map(([t, at, x, y]) => (
        <React.Fragment key={t}>
          <Draw d={box(x, y, 460, 170)} at={a(at - 0.15)} dur={0.35} width={7} />
          <Hand text={t} at={a(at + 0.1)} x={x + 40} y={y + 45} size={78} color={t.includes("ВАС") ? "#C0392B" : "#2B211D"} />
        </React.Fragment>
      ))}
      <Draw d="M525 205 l30 0 M545 192 l12 13 l-12 13" at={a(119.4)} dur={0.2} width={7} />
      <Draw d="M780 295 C 700 380 400 330 300 435 M300 435 l4 -26 M300 435 l24 -8" at={a(120.15)} dur={0.3} width={7} />
      <Draw d="M525 525 l30 0 M545 512 l12 13 l-12 13" at={a(121.45)} dur={0.2} width={7} />
      <Hand text="а не Петя чи Коля" at={a(123.0)} x={250} y={700} size={58} rot={-2} color="#8A7B72" />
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
      <Big text="пропозиція," at={a(124.3)} x={64} y={120} size={70} />
      <Pop at={a(124.4)} x={190} y={220} from="bottom">
        <div style={{ width: 700, background: "#FFFFFF", borderRadius: 28, boxShadow: "0 16px 40px rgba(0,0,0,0.18)", overflow: "hidden", fontFamily: GILROY }}>
          <div style={{ height: 300, background: `linear-gradient(135deg, ${BUTTER}, ${BEIGE})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 800, color: CHOC, letterSpacing: "-0.04em" }}>
            ваш офер
          </div>
          <div style={{ display: "flex", alignItems: "center", padding: "22px 28px", gap: 24 }}>
            <svg width={60} height={56} viewBox="-30 -28 60 56" style={{ transform: `scale(${liked ? 1 + 0.25 * Math.max(0, 1 - (frame - fr(a(125.6))) / 8) : 1})` }}>
              <path d="M0 -8 C-12 -26 -30 -18 -26 0 L0 24 L26 0 C30 -18 12 -26 0 -8 Z" fill={liked ? "#E5322D" : "none"} stroke={liked ? "#E5322D" : CHOC} strokeWidth={4} />
            </svg>
            <div
              style={{
                marginLeft: "auto",
                background: bought ? "#3E9A55" : CHOC,
                color: "#FFFFFF",
                padding: "18px 40px",
                borderRadius: 18,
                fontSize: 40,
                fontWeight: 800,
                transform: `scale(${pressed ? 0.92 : 1})`,
                opacity: ease(frame, fr(a(126.3)), 8),
              }}
            >
              {bought ? "Оплачено ✓" : "Купити"}
            </div>
          </div>
        </div>
      </Pop>
    </>
  );
};

// ---------- 23 · specialists, budget, wizard, crystal ball (FULL) ----------
export const Specialists: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const budget = Math.round(interpolate(frame, [fr(a(133.8)), fr(a(135.5))], [50000, 0], cl) / 100) * 100;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Pop key={i} at={a(129.2 + i * 0.5)} out={a(133.6)} x={40} y={170 + i * 190} rot={-3 + i * 3} from="left">
          <div style={{ width: 420, background: "#FFFFFF", padding: "20px 24px", display: "flex", gap: 18, alignItems: "center", boxShadow: "0 12px 28px rgba(0,0,0,0.25)", fontFamily: GILROY }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: [BUTTER, BEIGE, "#D7C2F0"][i], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800, color: CHOC }}>
              {i + 1}
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, color: CHOC, letterSpacing: "-0.03em" }}>Таргетолог №{i + 1}</div>
          </div>
        </Pop>
      ))}
      {[0, 1, 2].map((i) => (
        <Draw key={i} d={`M50 ${190 + i * 190} L460 ${300 + i * 190} M460 ${190 + i * 190} L50 ${300 + i * 190}`} at={a(132.7 + i * 0.25)} dur={0.2} color="#E5322D" width={10} out={a(133.6)} />
      ))}
      <Pop at={a(133.7)} out={a(135.9)} x={64} y={170} from="left">
        <div style={{ background: CHOC, color: BUTTER, padding: "26px 34px", fontFamily: INTER, fontWeight: 800, boxShadow: "0 14px 30px rgba(0,0,0,0.3)" }}>
          <div style={{ fontSize: 34, color: BEIGE, fontWeight: 600 }}>рекламний бюджет</div>
          <div style={{ fontSize: 96, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{budget.toLocaleString("uk-UA")} ₴</div>
        </div>
      </Pop>
      <Pop at={a(135.95)} out={a(137.4)} x={680} y={360} rot={10}>
        <WizardHat size={330} />
      </Pop>
      <Big text="чарівник?" at={a(136.1)} x={64} y={170} size={110} color={CHOC} out={a(137.4)} />
      <Pop at={a(138.35)} out={a(141.6)} x={680} y={420} rot={6}>
        <div style={{ filter: frame >= fr(a(139.0)) ? "grayscale(1) brightness(0.8)" : undefined }}>
          <Photo src="taxi/img/crystal-ball-tarot.jpg" w={330} h={330} />
        </div>
      </Pop>
      <Draw d="M700 460 L1000 760 M1000 460 L700 760" at={a(139.0)} dur={0.25} color="#E5322D" width={12} out={a(141.6)} />
      <Big text="маркетинг" at={a(140.9)} x={64} y={170} size={110} color={CHOC} />
      <Big text="насправді" at={a(141.4)} x={64} y={280} size={64} weight={600} color="#B5651D" />
    </>
  );
};

// ---------- 24 · crown (FULL) ----------
export const Crown: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const show = ease(frame, fr(a(145.0)), 10);
  const lift = interpolate(frame, [fr(a(146.4)), fr(a(147.2))], [0, 1], { ...cl, easing: (x) => x * x });
  return (
    <>
      <Draw d="M380 420 L400 270 L470 350 L540 240 L610 350 L680 270 L700 420 Z" at={a(144.4)} dur={0.55} color={BUTTER} width={10} out={a(145.2)} />
      {show > 0 ? (
        <Img
          src={staticFile("taxi/img/crown.png")}
          style={{
            position: "absolute",
            left: 345,
            top: 200 - lift * 900,
            width: 390,
            opacity: show,
            filter: "drop-shadow(0 10px 16px rgba(60,30,0,0.35))",
            transform: `rotate(${lift * -14}deg) scale(${0.9 + 0.1 * show})`,
          }}
        />
      ) : null}
      <Pop at={a(145.6)} out={a(147.4)} x={64} y={1000} rot={-3}>
        <Tag text="«у нас найкращий продукт»" size={42} />
      </Pop>
      <Big text="чому у вас," at={a(147.5)} x={64} y={170} size={84} color={CHOC} />
      <Big text="а не в конкурентів?" at={a(149.6)} x={64} y={265} size={60} weight={600} color="#B5651D" />
    </>
  );
};

// ---------- 25 · mentoring scheme → straight route (SPLIT, back) ----------
export const MentorBack: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const routeOn = frame >= fr(a(161.9));
  const steps: [string, number, number, number][] = [
    ["маркетинг", 157.0, 60, 300],
    ["стратегія", 158.0, 560, 300],
    ["бюджет", 159.9, 60, 560],
    ["клієнти", 161.2, 560, 560],
  ];
  if (routeOn) {
    return (
      <Panel>
        <NavMap mode="straight" at={a(161.95)} />
        <Hand text="куди йде ваш бізнес?" at={a(162.5)} x={60} y={60} size={70} rot={-2} />
      </Panel>
    );
  }
  return (
    <Panel>
      <Pop at={a(152.0)} x={60} y={60} rot={-2}>
        <Tag text="індивідуальне менторство" size={50} />
      </Pop>
      <Hand text="не просто запускати рекламу —" at={a(154.6)} x={60} y={180} size={60} color="#8A7B72" />
      {steps.map(([t, at, x, y]) => (
        <React.Fragment key={t}>
          <Draw d={box(x, y, 460, 170)} at={a(at - 0.2)} dur={0.35} width={7} />
          <Hand text={t} at={a(at)} x={x + 50} y={y + 45} size={80} color={t === "клієнти" ? "#3E9A55" : "#2B211D"} />
        </React.Fragment>
      ))}
      <Draw d="M525 385 l30 0 M545 372 l12 13 l-12 13" at={a(157.8)} dur={0.2} width={7} />
      <Draw d="M780 475 C 700 540 400 500 300 555 M300 555 l4 -26 M300 555 l24 -8" at={a(159.7)} dur={0.3} width={7} />
      <Draw d="M525 645 l30 0 M545 632 l12 13 l-12 13" at={a(161.0)} dur={0.2} width={7} />
    </Panel>
  );
};

// ---------- 26 · CTA: Direct «АДРЕСА» (FULL) ----------
export const Cta: React.FC<P> = ({ t0 }) => {
  const a = useA(t0);
  const frame = useCurrentFrame();
  const typed = "АДРЕСА".slice(0, Math.max(0, Math.floor((frame - fr(a(165.4))) / 3)));
  const sent = frame >= fr(a(166.2));
  return (
    <>
      <Big text="пишіть у Direct" at={a(164.15)} x={64} y={160} size={76} color={CHOC} />
      <Pop at={a(165.3)} x={64} y={255} rot={-2}>
        <Tag text="АДРЕСА" size={110} />
      </Pop>
      <Pop at={a(164.6)} x={520} y={1360} from="right">
        <div style={{ width: 500, background: "rgba(255,255,255,0.96)", borderRadius: 30, padding: 24, boxShadow: "0 16px 40px rgba(0,0,0,0.3)", fontFamily: GILROY }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1E1512", marginBottom: 16 }}>Direct</div>
          {sent ? (
            <div style={{ marginLeft: "auto", width: "fit-content", background: "#7B4DFF", color: "#FFF", borderRadius: 26, padding: "14px 24px", fontSize: 40, fontWeight: 800 }}>АДРЕСА</div>
          ) : (
            <div style={{ border: "2px solid #E3DAD2", borderRadius: 26, padding: "14px 22px", fontSize: 38, color: "#1E1512", fontWeight: 600, minHeight: 46 }}>
              {typed}
              <span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1 }}>|</span>
            </div>
          )}
        </div>
      </Pop>
      <Draw d="M90 1730 C 300 1660 420 1780 620 1700 S 900 1640 990 1690" at={a(167.2)} dur={1.0} color={BUTTER} width={12} />
      <Hand text="маршрут до клієнтів" at={a(167.5)} x={260} y={1600} size={60} color="#FFFFFF" rot={-3} stroke={CHOC} />
    </>
  );
};
