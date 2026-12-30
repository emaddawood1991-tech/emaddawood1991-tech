// Scenes for the Hall of Dialogue. Faceless ordinary characters; neutral symbols only:
// no prophet, no religious emblem of another faith, no crucifixion imagery. Everything sits below the captions.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";
import { English } from "../typography/English";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a", IVORY = "#f1e4c2", PAGE = "#b89657";
const sage = { robe: "#1c5044", cloak: "#0f2e29" };
const clay = { robe: "#6a3a2c", cloak: "#331a15" };
const night = { robe: "#24426e", cloak: "#122440" };
const plum = { robe: "#4a2b55", cloak: "#26152e" };

const useScene = () => ({ f: useCurrentFrame(), d: useVideoConfig().durationInFrames });
export const Svg = ({ children }: { children: React.ReactNode }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;
export const Glow = ({ x, y, r, o = 1 }: { x: number; y: number; r: number; o?: number }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, rgba(255,212,138,${0.55 * o}), rgba(255,212,138,0) 70%)` }} />
);
export const Label = ({ x, y, ar, en, o = 1, w = 420 }: { x: number; y: number; ar: string; en: string; o?: number; w?: number }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center", opacity: o, padding: "10px 6px 14px", borderRadius: 22, background: "rgba(5,12,24,0.82)", border: "2px solid rgba(216,179,106,0.8)" }}>
    <div dir="rtl" style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 48, lineHeight: 1.6, color: "#e9c277" }}>{ar}</div>
    <English text={en} size={34} />
  </div>
);
/** Architectural shadows sliding slowly over the hall floor. */
export const AfternoonShadows = () => {
  const { f, d } = useScene();
  const dx = (f / d) * 90;
  return (
    <Svg>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-260 + i * 380 + dx} 1920 L${40 + i * 380 + dx} 1250 C${60 + i * 380 + dx} 1170 ${190 + i * 380 + dx} 1170 ${200 + i * 380 + dx} 1250 L${-70 + i * 380 + dx} 1920 Z`} fill="#1a0e06" opacity={0.13} />)}
    </Svg>
  );
};

// ---------------------------------------------------------------- conversation
/** A low seating area: carpeted dais, cushion and bolster. */
const Seat = ({ x, color }: { x: number; color: string }) => (
  <Svg>
    <ellipse cx={x} cy={1668} rx={230} ry={34} fill="#000" opacity={0.35} />
    <path d={`M${x - 220} 1630 L${x + 220} 1630 L${x + 245} 1672 L${x - 245} 1672 Z`} fill="#5a3820" stroke={GOLD} strokeWidth={3} />
    <rect x={x - 170} y={1588} width={340} height={46} rx={22} fill={color} stroke={GOLD} strokeWidth={2.5} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x - 156 + i * 39} 1601 l12 10 l-12 10 l-12 -10 Z`} fill={GOLD} opacity={0.55} />)}
  </Svg>
);
/** Both walk in, sit, and talk; the speaker gestures, nods and is lit, the listener turns towards them. */
export const AnimatedScholarConversation = ({ who, enter = false, urgency = 1 }: { who: "left" | "right" | "both" | "none"; enter?: boolean; urgency?: number }) => {
  const { f } = useScene();
  const seated = !enter || f > 34;
  const walk = enter ? ease(c(f, 0, 34)) : 1;
  const side = (s: "left" | "right", phase: number, look: typeof sage) => {
    const talking = who === s || who === "both" ? ease(c(f, 3, 16)) : 0;
    const left = s === "left";
    const x = left ? -120 + 340 * walk : 1200 - 340 * walk;
    const hands = NaturalHandGestures(f, phase, talking, urgency);
    return (
      <>
        <Glow x={left ? 220 : 860} y={1230} r={270} o={talking * 0.65} />
        {seated
          ? <Figure x={left ? 220 : 860} y={1640} h={690} frame={f + phase * 9} face={left ? 1 : -1} sit {...hands} {...look} />
          : <Figure x={x} y={1640} h={690} frame={f + phase * 9} face={left ? 1 : -1} walk={1} swing {...look} />}
      </>
    );
  };
  return (
    <>
      <Seat x={220} color="#123b35" /><Seat x={860} color="#4a2418" />
      {side("left", 0, sage)}{side("right", 2, clay)}
    </>
  );
};
/** Hand, head and body language for a seated speaker (or a still listener). */
export const NaturalHandGestures = (f: number, phase: number, talking: number, urgency = 1) => ({
  arm: talking * (0.55 + 0.3 * Math.sin(f / 7 + phase) * urgency),
  arm2: talking * 0.3 * Math.max(0, Math.sin(f / 11 + phase)),
  lean: talking * (4 + 2 * Math.sin(f / 23 + phase)),
  turn: talking ? Math.sin(f / 29 + phase) * 0.18 : -0.12,
  bow: talking * 0.08 * Math.max(0, Math.sin(f / 9 + phase)) + (1 - talking) * 0.04 * Math.max(0, Math.sin(f / 31 + phase)),
});

export const Manuscript = ({ x, y, k = 1, line = 0, f }: { x: number; y: number; k?: number; line?: number; f: number }) => (
  <Svg>
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-70 110 L70 110 L140 190 L-140 190 Z" fill="#5a3820" stroke={GOLD} strokeWidth={3} />
      <path d="M-250 -130 Q-120 -175 0 -122 Q120 -175 250 -130 L250 110 Q120 75 0 128 Q-120 75 -250 110 Z" fill={IVORY} stroke={PAGE} strokeWidth={5} />
      <line y1={-122} y2={128} stroke={PAGE} strokeWidth={4} />
      {[0, 1, 2, 3].flatMap((i) => [-1, 1].map((s) => <line key={`${i}${s}`} x1={s * 40} y1={-78 + i * 42} x2={s * (210 - (i % 2) * 30)} y2={-84 + i * 42} stroke="#4a3a22" strokeWidth={6} strokeDasharray="30 9 16 9 44 9" opacity={0.65} />))}
      {line > 0 && <line x1={40} y1={6} x2={40 + 175 * line} y2={0} stroke="#f0b93e" strokeWidth={20} strokeLinecap="round" opacity={0.55} />}
      {/* a page lifting as it turns */}
      <ManuscriptPageTurn f={f} />
    </g>
  </Svg>
);
export const ManuscriptPageTurn = ({ f }: { f: number }) => {
  const k = ((f % 96) - 20) / 34;
  if (k <= 0 || k >= 1) return null;
  const w = 248 * Math.cos(k * Math.PI), lift = Math.sin(k * Math.PI) * 60;
  return <path d={`M0 -122 Q${w / 2} ${-160 - lift} ${w} ${-130 - lift * 0.4} L${w} ${110 - lift * 0.4} Q${w / 2} ${80 - lift} 0 128 Z`} fill="#f8efd4" stroke={PAGE} strokeWidth={3} />;
};

export const Ask = () => <><AfternoonShadows /><AnimatedScholarConversation who="right" /><Card /></>;
export const Answer = () => <><AfternoonShadows /><AnimatedScholarConversation who="left" /></>;

/** A sealed greeting card with a ribbon, floating between the two: the subject of greetings, kept neutral. */
const Card = () => {
  const { f } = useScene();
  const k = ease(c(f, 4, 24));
  return (
    <>
      <Glow x={540} y={1050} r={230} o={k} />
      <Svg>
        <g transform={`translate(540 ${1050 + Math.sin(f / 13) * 10}) rotate(${-5 + Math.sin(f / 21) * 3}) scale(${k})`}>
          <rect x={-130} y={-88} width={260} height={176} rx={10} fill={IVORY} stroke={PAGE} strokeWidth={5} />
          <path d="M-130 -88 L0 8 L130 -88" fill="none" stroke={PAGE} strokeWidth={4} />
          <rect x={-10} y={-88} width={20} height={176} fill={GOLD} opacity={0.85} />
          <circle cy={8} r={24} fill="#8d2f24" stroke="#e9c277" strokeWidth={3} />
        </g>
      </Svg>
    </>
  );
};

/** Opening: the golden compass beside an open manuscript. */
export const Opening = () => {
  const { f } = useScene();
  return (
    <>
      <AfternoonShadows />
      <Glow x={540} y={1150} r={460} />
      <Manuscript x={540} y={1330} k={1.25} f={f + 20} />
      <div style={{ position: "absolute", left: 540 - 190, top: 720 + Math.sin(f / 18) * 8, width: 380, height: 380, borderRadius: 190, background: "radial-gradient(circle, rgba(5,12,24,0.85) 55%, rgba(5,12,24,0) 71%)" }} />
      <div style={{ position: "absolute", left: 540 - 170, top: 740 + Math.sin(f / 18) * 8 }}><CompassMark size={340} needle={Math.sin(f / 9) * 45 * (1 - c(f, 20, 70))} draw={c(f, 0, 22)} /></div>
    </>
  );
};

/** The mushaf on its wooden stand (rihl); the verses themselves are set by the type engine above. */
export const QuranStand = () => {
  const { f } = useScene();
  return (
    <>
      <Glow x={540} y={1300} r={520} o={0.8 + Math.sin(f / 20) * 0.1} />
      <Svg>
        <g transform={`translate(0 ${(1 - ease(c(f, 0, 18))) * 40})`}>
          <path d="M390 1420 L700 1720 L650 1720 L360 1440 Z M690 1420 L380 1720 L430 1720 L720 1440 Z" fill="#6b4426" stroke={GOLD} strokeWidth={4} />
          <path d="M250 1230 Q400 1180 540 1262 Q680 1180 830 1230 L830 1420 Q680 1380 540 1462 Q400 1380 250 1420 Z" fill={IVORY} stroke="#1f5a4c" strokeWidth={14} />
          <line x1={540} y1={1262} x2={540} y2={1462} stroke={PAGE} strokeWidth={4} />
          {[0, 1, 2].flatMap((i) => [-1, 1].map((s) => <line key={`${i}${s}`} x1={540 + s * 44} y1={1296 + i * 40} x2={540 + s * 236} y2={1268 + i * 40} stroke="#3d2f1c" strokeWidth={5} strokeDasharray="22 7 14 7 36 7" opacity={0.6} />))}
        </g>
      </Svg>
    </>
  );
};

// ---------------------------------------------------------------- kindness
const Ribbon = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill={GOLD} stroke="#8a6a35" strokeWidth={2}>
    <path d="M0 0 C-60 -70 -100 -10 -8 0 Z M0 0 C60 -70 100 -10 8 0 Z" /><path d="M-6 4 L-34 56 L-18 52 L-12 66 L6 6 Z M6 4 L34 56 L18 52 L12 66 L-6 6 Z" /><circle r={12} />
  </g>
);
const Box = ({ x, y, k = 1, open = 0 }: { x: number; y: number; k?: number; open?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-95} y={-60} width={190} height={140} rx={8} fill="#1f5a4c" stroke={GOLD} strokeWidth={4} />
    <rect x={-13} y={-60} width={26} height={140} fill={GOLD} />
    <g transform={`translate(0 ${-open * 60}) rotate(${-open * 8})`}><rect x={-108} y={-88} width={216} height={34} rx={6} fill="#26705f" stroke={GOLD} strokeWidth={4} /><rect x={-13} y={-88} width={26} height={34} fill={GOLD} /><Ribbon x={0} y={-90} k={0.9} /></g>
  </g>
);
/** A gift box with a golden ribbon sweeps across to open each new example. */
export const GiftBoxTransition = () => {
  const { f } = useScene();
  const k = c(f, 0, 22);
  return k < 1 ? <Svg><Box x={-200 + 1500 * ease(k)} y={1540 - Math.sin(k * Math.PI) * 240} k={0.9} /></Svg> : null;
};

/** Two neighbours meet and clasp hands. */
const Handshake = ({ y = 1700, h = 640 }: { y?: number; h?: number }) => {
  const { f } = useScene();
  const k = ease(c(f, 0, 22));
  const shake = f > 24 ? Math.sin(f / 3.2) * 0.05 * (1 - c(f, 50, 70)) : 0;
  return (
    <>
      <Figure x={140 + 220 * k} y={y} h={h} frame={f} face={1} walk={1 - c(f, 16, 24)} arm={c(f, 16, 26) * 0.95 + shake} lean={c(f, 18, 30) * 4} {...sage} />
      <Figure x={940 - 220 * k} y={y} h={h} frame={f + 8} face={-1} walk={1 - c(f, 16, 24)} arm={c(f, 16, 26) * 0.95 + shake} lean={c(f, 18, 30) * 4} {...night} />
    </>
  );
};
const Sparks = ({ x, y, f, r = 220 }: { x: number; y: number; f: number; r?: number }) => (
  <Svg>{Array.from({ length: 18 }, (_, i) => {
    const k = ((f * 1.2 + i * 23) % 60) / 60, a = (i / 18) * Math.PI * 2;
    return <circle key={i} cx={x + Math.cos(a) * r * k} cy={y + Math.sin(a) * r * k * 0.7} r={5 * (1 - k)} fill="#ffe2ad" opacity={1 - k} />;
  })}</Svg>
);

/** A new purchase: a small ornate carriage and its key with a ribbon. */
export const Purchase = () => {
  const { f } = useScene();
  const k = ease(c(f, 6, 40));
  return (
    <>
      <Handshake />
      <Glow x={540} y={1010} r={280} />
      <Svg>
        <g transform={`translate(${200 + 340 * k} 1010)`}>
          <path d="M-150 -10 Q-140 -110 0 -112 Q140 -110 150 -10 L130 30 L-130 30 Z" fill="#7a2f26" stroke={GOLD} strokeWidth={5} />
          <path d="M-70 -84 h50 v56 h-50 Z M20 -84 h50 v56 h-50 Z" fill="#0b1426" stroke={GOLD} strokeWidth={3} />
          {[-90, 90].map((x) => <g key={x} transform={`translate(${x} 46) rotate(${k * 540})`} stroke={GOLD} strokeWidth={6} fill="none"><circle r={40} />{[0, 45, 90, 135].map((a) => <line key={a} x1={-38} x2={38} transform={`rotate(${a})`} />)}</g>)}
          <Ribbon x={0} y={-118} k={0.8} />
        </g>
      </Svg>
      <Sparks x={540} y={960} f={f} />
    </>
  );
};

export const Congratulate = () => {
  const { f } = useScene();
  return <><Handshake /><Sparks x={540} y={1330} f={f} r={260} /></>;
};

/** A marriage: two rings join under an arch of jasmine. */
export const Wedding = () => {
  const { f } = useScene();
  const k = ease(c(f, 8, 36));
  return (
    <>
      <GiftBoxTransition />
      <Handshake />
      <Glow x={540} y={1050} r={300} />
      <Svg>
        {Array.from({ length: 34 }, (_, i) => {
          const a = Math.PI * (i / 33), o = c(f, i * 0.8, i * 0.8 + 8);
          return <g key={i} transform={`translate(${540 - Math.cos(a) * 310} ${1130 - Math.sin(a) * 300}) scale(${o}) rotate(${i * 37 + Math.sin(f / 14 + i) * 8})`}>
            {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-13} rx={8} ry={14} fill="#fdf8ee" transform={`rotate(${r})`} />)}<circle r={6} fill="#ffd36a" />
          </g>;
        })}
        <circle cx={440 + 58 * k} cy={1050} r={64} fill="none" stroke={GOLD} strokeWidth={16} />
        <circle cx={640 - 58 * k} cy={1050} r={64} fill="none" stroke="#f4d998" strokeWidth={16} />
      </Svg>
    </>
  );
};

const Scroll = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-150} y={-70} width={300} height={140} fill={IVORY} stroke={PAGE} strokeWidth={4} />
    {[-1, 1].map((s) => <rect key={s} x={s * 150 - 18} y={-84} width={36} height={168} rx={18} fill="#e2cf9f" stroke={PAGE} strokeWidth={4} />)}
    {[-34, -8, 18].map((yy) => <line key={yy} x1={-100} x2={100} y1={yy} y2={yy} stroke="#4a3a22" strokeWidth={6} strokeDasharray="28 8 40 8" opacity={0.6} />)}
    <Ribbon x={70} y={62} k={0.7} />
  </g>
);
const Graduate = ({ children }: { children: React.ReactNode }) => {
  const { f } = useScene();
  const up = ease(c(f, 4, 26));
  return (
    <>
      <GiftBoxTransition />
      <Figure x={300} y={1720} h={650} frame={f} face={1} arm={0.5 + 0.4 * up} {...night} />
      <Figure x={820} y={1720} h={650} frame={f + 9} face={-1} arm={c(f, 24, 40) * 0.7} arm2={c(f, 24, 40) * 0.5} lean={3} {...sage} />
      <Glow x={540} y={1020} r={300} o={up} />
      <Svg><Scroll x={540} y={1080 - 60 * up} k={up} />{children}</Svg>
      <Sparks x={540} y={1000} f={f} r={250} />
    </>
  );
};
/** Medical school: mortar, pestle and healing leaves. */
export const GraduateMedicine = () => (
  <Graduate>
    <g transform="translate(540 885)" stroke={GOLD} strokeWidth={5}>
      <path d="M-60 0 L60 0 Q52 62 0 66 Q-52 62 -60 0 Z" fill="#26705f" /><line x1={14} y1={-6} x2={66} y2={-62} strokeWidth={16} strokeLinecap="round" />
      <path d="M-30 -8 Q-80 -60 -20 -78 Q-6 -40 -30 -8 Z" fill="#4f9a5e" strokeWidth={3} />
    </g>
  </Graduate>
);
/** Engineering: drafting compasses drawing an arch. */
export const GraduateEngineering = () => {
  const { f } = useScene();
  return (
    <Graduate>
      <g transform="translate(540 880)" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round">
        <path d="M-120 60 C-140 -10 -70 -90 0 -96 C70 -90 140 -10 120 60" strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c(f, 10, 50)} />
        <path d="M0 -60 L-44 62 M0 -60 L44 62" /><circle cy={-66} r={14} fill="#f4d998" />
      </g>
    </Graduate>
  );
};

/** A gift brought to a neighbour's door. */
export const Gift = () => {
  const { f, d } = useScene();
  const walk = ease(c(f, 0, d * 0.45)), give = ease(c(f, d * 0.45, d * 0.75));
  return (
    <>
      <GiftBoxTransition />
      <Door open={ease(c(f, d * 0.3, d * 0.5))} />
      <Figure x={820} y={1740} h={640} frame={f + 5} face={-1} arm={give * 0.9} {...plum} opacity={c(f, d * 0.35, d * 0.5)} />
      <Figure x={80 + 300 * walk} y={1740} h={640} frame={f} face={1} walk={1 - c(f, d * 0.4, d * 0.46)} arm={0.8} {...sage} />
      <Svg><Box x={80 + 300 * walk + 170 + give * 90} y={1430} k={0.7} /></Svg>
      <Sparks x={600} y={1400} f={f} />
    </>
  );
};
const Door = ({ open }: { open: number }) => (
  <>
    <Glow x={820} y={1430} r={360} o={open} />
    <Svg>
      <path d="M670 1740 L670 1180 C640 1070 740 1000 820 990 C900 1000 1000 1070 970 1180 L970 1740 Z" fill="#2a1a0e" stroke={GOLD} strokeWidth={9} />
      <path d="M700 1740 L700 1200 C680 1120 760 1040 820 1030 C880 1040 960 1120 940 1200 L940 1740 Z" fill="#ffd48a" opacity={0.9} />
      <path d={`M940 1740 L940 1200 C950 1140 900 1060 820 1030 L${820 - 0} 1030 L${940 - 240 * (1 - open)} 1200 L${940 - 240 * (1 - open)} 1740 Z`} fill="#6b4426" stroke={GOLD} strokeWidth={3} />
    </Svg>
  </>
);
/** "As long as he is not at war with Islam": two neighbours at peace, greeting across the threshold. */
export const Neighbours = () => <><AfternoonShadows /><Handshake /></>;

// ---------------------------------------------------------------- the distinction
/** The golden balance: kind treatment and faithfulness to belief, settling level. */
export const GoldenBalanceScale = () => {
  const { f, d } = useScene();
  const tilt = Math.sin(f / 9) * 9 * (1 - ease(c(f, 8, d * 0.75)));
  const rad = (tilt * Math.PI) / 180;
  const end = (s: number) => ({ x: 540 + s * 300 * Math.cos(rad), y: 1010 + s * 300 * Math.sin(rad) });
  return (
    <>
      <Glow x={540} y={1150} r={520} o={0.8} />
      <Svg>
        <g stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d="M540 990 L540 1560 M430 1580 L650 1580 M470 1540 L610 1540" strokeWidth={14} />
          <line x1={end(-1).x} y1={end(-1).y} x2={end(1).x} y2={end(1).y} strokeWidth={12} />
          <circle cx={540} cy={1000} r={28} fill="#f4d998" />
          {[-1, 1].map((s) => { const p = end(s); return <g key={s}><path d={`M${p.x} ${p.y} L${p.x - 110} ${p.y + 220} M${p.x} ${p.y} L${p.x + 110} ${p.y + 220}`} strokeWidth={3} /><path d={`M${p.x - 135} ${p.y + 220} Q${p.x} ${p.y + 310} ${p.x + 135} ${p.y + 220} Z`} fill="#8a6a35" /></g>; })}
        </g>
        {(() => { const l = end(-1), r = end(1); return <><Box x={l.x} y={l.y + 180} k={0.52} /><g transform={`translate(${r.x} ${r.y + 190})`}><path d="M-80 -30 Q-40 -46 0 -22 Q40 -46 80 -30 L80 26 Q40 12 0 36 Q-40 12 -80 26 Z" fill={IVORY} stroke="#1f5a4c" strokeWidth={8} /></g></>; })()}
      </Svg>
      <Label x={end(-1).x + 10} y={1620} ar="حسن المعاملة" en="Kind treatment" o={c(f, 6, 20)} />
      <Label x={end(1).x - 10} y={1620} ar="الثبات على العقيدة" en="Faithfulness to belief" o={c(f, 14, 30)} />
    </>
  );
};

// ---------------------------------------------------------------- second excerpt: books and evidence
/** A page turns and the question of belief opens; clearly marked as a separate excerpt. */
export const CinematicLibraryTransition = () => {
  const { f, d } = useScene();
  const out = 1 - c(f, d - 10, d);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#040a16", opacity: 0.35 }} />
      <Manuscript x={540} y={1360} k={1.1 + 0.25 * ease(c(f, 0, d))} f={f + 18} />
      <BilingualQuestionReveal ar="وماذا عن أصل الاعتقاد؟" en="What about the belief itself?" sub="مقطع آخر من الحوار · A separate excerpt" o={c(f, 2, 14) * out} />
    </AbsoluteFill>
  );
};
export const BilingualQuestionReveal = ({ ar, en, sub, o }: { ar: string; en: string; sub: string; o: number }) => (
  <div style={{ position: "absolute", top: 520, left: 70, right: 70, textAlign: "center", opacity: o }}>
    <div dir="rtl" style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 92, lineHeight: 1.6, color: "#e9c277", textShadow: "0 3px 10px #000, 0 0 30px #000" }}>{ar}</div>
    <English text={en} size={58} />
    <div style={{ marginTop: 26, fontFamily: "'Cairo'", fontSize: 38, color: "#7fe0d4", textShadow: "0 2px 8px #000" }}>{sub}</div>
  </div>
);

export const Desk = () => (
  <Svg>
    <path d="M110 1560 L970 1560 L1010 1610 L70 1610 Z" fill="#6b4426" stroke={GOLD} strokeWidth={3} />
    <rect x={130} y={1610} width={34} height={230} fill="#4a2e1a" /><rect x={916} y={1610} width={34} height={230} fill="#4a2e1a" />
  </Svg>
);
/** Two scholars at a desk: one holds the manuscript open, the other points at a passage. */
export const Study = ({ who = "left" as "left" | "right" | "both", point = false }) => {
  const { f } = useScene();
  const side = (s: "left" | "right") => (who === s || who === "both" ? ease(c(f, 2, 14)) : 0);
  const l = side("left"), r = side("right");
  return (
    <>
      <Glow x={180} y={1250} r={300} o={l * 0.9} /><Glow x={900} y={1250} r={300} o={r * 0.9} />
      <Figure x={180} y={1760} h={720} frame={f} face={1} {...NaturalHandGestures(f, 0, l)} {...sage} />
      <Figure x={900} y={1760} h={720} frame={f + 17} face={-1} {...NaturalHandGestures(f, 2, r)} {...(point ? { arm: 0.75 + 0.05 * Math.sin(f / 8), lean: 7 } : {})} {...clay} />
      <Desk />
      <Manuscript x={540} y={1420} k={0.95} f={f} line={point ? ease(c(f, 8, 34)) : 0} />
    </>
  );
};
export const StudyOpen = () => <Study who="left" />;
export const StudyPoint = () => <Study who="right" point />;
export const StudyReply = () => <Study who="right" />;
export const StudyBoth = () => <Study who="both" />;

/** A glass moving across the page, searching for the passage. */
export const AnimatedMagnifyingGlass = ({ f, d }: { f: number; d: number }) => {
  const x = 320 + 440 * (0.5 - 0.5 * Math.cos(Math.PI * c(f, 0, d) * 2)), y = 1220 + Math.sin(f / 11) * 40;
  return (
    <>
      <Glow x={x} y={y} r={170} />
      <Svg>
        <g transform={`translate(${x} ${y})`}>
          <circle r={110} fill="#fff6dd" fillOpacity={0.16} stroke={GOLD} strokeWidth={18} />
          <path d="M-70 -40 Q-40 -84 10 -86" fill="none" stroke="#fff" strokeWidth={8} opacity={0.5} strokeLinecap="round" />
          <line x1={80} y1={80} x2={190} y2={190} stroke="#6b4426" strokeWidth={40} strokeLinecap="round" />
        </g>
      </Svg>
    </>
  );
};
/** Translucent manuscript layers above a desk; a golden line marks one passage. */
const Layers = ({ f, d, line }: { f: number; d: number; line: number }) => (
  <>
    <Glow x={540} y={1200} r={480} o={0.7} />
    <Desk />
    <Svg>
      {[2, 1, 0].map((i) => {
        const k = ease(c(f, i * 5, i * 5 + 20));
        return (
          <g key={i} transform={`translate(${540 + (i - 1) * 54} ${1440 - i * 190 - (1 - k) * 70 + Math.sin(f / 19 + i * 2) * 9})`} opacity={k * (1 - i * 0.22)}>
            <path d="M-300 70 L-230 -80 L300 -80 L230 70 Z" fill={IVORY} fillOpacity={0.9} stroke={PAGE} strokeWidth={4} />
            {[0, 1, 2].map((j) => <line key={j} x1={-200 - j * 22 + 30} y1={-44 + j * 36} x2={220 - j * 22} y2={-44 + j * 36} stroke="#4a3a22" strokeWidth={7} strokeDasharray="40 12 22 12 66 12" opacity={0.6} />)}
            {i === 1 && line > 0 && <line x1={-182} y1={-8} x2={-182 + 380 * line} y2={-8} stroke="#f0b93e" strokeWidth={24} strokeLinecap="round" opacity={0.6} />}
          </g>
        );
      })}
    </Svg>
  </>
);
export const Search = () => { const { f, d } = useScene(); return <><Layers f={f} d={d} line={0} /><AnimatedMagnifyingGlass f={f} d={d} /></>; };
export const Evidence = () => { const { f, d } = useScene(); return <><Layers f={f} d={d} line={ease(c(f, 16, d * 0.7))} /><AnimatedMagnifyingGlass f={f + 20} d={d} /></>; };

/** The compass stops wavering. */
export const GoldenCompassReflection = () => {
  const { f, d } = useScene();
  return (
    <>
      <Desk />
      <Manuscript x={540} y={1430} k={0.95} f={f} line={1} />
      <Glow x={540} y={1050} r={330} />
      <div style={{ position: "absolute", left: 540 - 175, top: 850 }}><CompassMark size={350} needle={Math.sin(f / 4) * 40 * (1 - ease(c(f, 0, d * 0.8)))} draw={c(f, 0, 14)} /></div>
    </>
  );
};

/** Calm water and golden light through the arches. */
export const CalmEnding = () => {
  const { f } = useScene();
  return (
    <>
      <AfternoonShadows />
      <Svg>
        {[0, 1, 2].map((i) => { const k = ((f + i * 30) % 90) / 90; return <ellipse key={i} cx={540} cy={1600} rx={60 + k * 360} ry={14 + k * 70} fill="none" stroke="#ffe2ad" strokeWidth={3} opacity={(1 - k) * 0.5} />; })}
      </Svg>
      <Glow x={540} y={1100} r={520} o={0.7 + 0.15 * Math.sin(f / 17)} />
    </>
  );
};
