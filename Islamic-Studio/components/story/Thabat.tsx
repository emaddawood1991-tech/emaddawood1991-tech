// "طريق الثبات" (Episode 04): one faceless traveller, symbolic imagery only.
// Reusable: AndalusStorm, GoldenEmber, AnimatedHourglass, CompassGuidance, StormToSunrise, AndalusCrossroads.
import React from "react";
import { interpolate, random, spring } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a";
const HERO = { robe: "#14503f", cloak: "#0a2b23" };
type P = { f: number; d: number };
const G = 1600;

const Svg = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }} width={1080} height={1920}>{children}</svg>;
const Glow = ({ x, y, r, o = 1, color = "#ffd48a" }: { x: number; y: number; r: number; o?: number; color?: string }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`, opacity: o, mixBlendMode: "screen" }} />
);
const arch = (w: number, h: number) => `M${-w / 2} 0 V${-h + w * 0.62} C${-w * 0.66} ${-h + w * 0.16} ${-w * 0.3} ${-h} 0 ${-h} C${w * 0.3} ${-h} ${w * 0.66} ${-h + w * 0.16} ${w / 2} ${-h + w * 0.62} V0 Z`;

/** Wind-blown leaves, slanting rain and heavy moving clouds. strength 0..1 */
export const AndalusStorm = ({ f, strength = 1, rain = true }: { f: number; strength?: number; rain?: boolean }) => (
  <Svg>
    {Array.from({ length: 9 }, (_, i) => {
      const x = ((i * 260 + f * (1.5 + (i % 3))) % 1600) - 260;
      return <g key={"c" + i} transform={`translate(${x} ${40 + (i % 4) * 75})`} opacity={0.55 * strength}>
        {[[0, 0, 190, 62], [120, -34, 130, 70], [-110, -12, 120, 46]].map(([cx, cy, rx, ry], k) => <ellipse key={k} cx={cx} cy={cy} rx={rx} ry={ry} fill="#0a1120" />)}
      </g>;
    })}
    {rain && Array.from({ length: 90 }, (_, i) => {
      const y = ((random("ry" + i) * 2000 + f * (38 + (i % 5) * 4)) % 2000) - 60;
      const x = ((random("rx" + i) * 1400 - y * 0.18) % 1400 + 1400) % 1400 - 160;
      return <path key={"r" + i} d={`M${x} ${y} l-9 46`} stroke="#c4d8f0" strokeWidth={2} opacity={0.28 * strength} />;
    })}
    {Array.from({ length: 18 }, (_, i) => {
      const t = ((f * (9 + (i % 5) * 2) + random("lx" + i) * 1500) % 1500);
      return <ellipse key={"l" + i} cx={1260 - t} cy={700 + random("ly" + i) * 1000 + Math.sin(f / 9 + i) * 60} rx={13} ry={6} fill={i % 3 ? "#6c7a3a" : "#9a6a30"} opacity={0.85 * strength} transform={`rotate(${f * 9 + i * 40} ${1260 - t} ${700 + random("ly" + i) * 1000 + Math.sin(f / 9 + i) * 60})`} />;
    })}
  </Svg>
);

/** A symbolic ember floating above an open hand. No burning, no injury. */
export const GoldenEmber = ({ f, x = 540, y = 870 }: { f: number; x?: number; y?: number }) => {
  const b = Math.sin(f / 11) * 10, p = 1 + 0.05 * Math.sin(f / 5);
  return (
    <>
      <Glow x={x} y={y + b} r={430} o={0.75 + 0.15 * Math.sin(f / 7)} color="#ff9a3d" />
      <Svg>
        <g transform={`translate(${x} ${y + 210 + b * 0.3})`}>
          {/* open palm, seen from the front */}
          <path d="M-70 300 L-78 150 C-150 120 -215 40 -200 6 C-186 -18 -150 20 -108 56 C-112 10 -122 -64 -96 -70 C-72 -74 -66 0 -56 48 C-56 -6 -54 -96 -26 -96 C2 -96 0 -8 4 46 C10 -4 20 -88 46 -82 C72 -76 58 4 54 58 C68 24 90 -36 112 -24 C132 -12 112 70 100 130 C90 180 74 200 72 300 Z" fill="#c99a72" stroke="#ffcf8a" strokeWidth={4} />
          <path d="M-92 310 H96 L120 430 H-118 Z" fill="#14503f" stroke={GOLD} strokeWidth={4} />
        </g>
        <g transform={`translate(${x} ${y + b}) scale(${p})`}>
          <path d="M-84 18 L-52 -52 L14 -70 L78 -30 L88 30 L34 68 L-44 64 Z" fill="#3a1408" stroke="#ff8a2a" strokeWidth={6} strokeLinejoin="round" />
          <path d="M-46 8 L-22 -36 L24 -40 L52 -4 L30 38 L-24 36 Z" fill="#ff7a1f" opacity={0.85 + 0.15 * Math.sin(f / 4)} />
          <path d="M-18 6 L-2 -20 L24 -10 L14 18 Z" fill="#ffe08a" />
          <path d="M-52 -52 L-22 -36 M14 -70 L24 -40 M78 -30 L52 -4 M34 68 L30 38 M-84 18 L-46 8" stroke="#ffb45a" strokeWidth={4} />
        </g>
        {Array.from({ length: 34 }, (_, i) => {
          const q = ((f * 0.9 + i * 17) % 90) / 90;
          return <circle key={i} cx={x + (random("e" + i) - 0.5) * 170 + Math.sin(f / 13 + i) * 30 * q} cy={y + b - 20 - q * 380} r={2 + (i % 4)} fill={i % 3 ? "#ffb14a" : "#ffe3a8"} opacity={Math.sin(q * Math.PI)} />;
        })}
      </Svg>
    </>
  );
};

/** Sand falling grain by grain; `k` 0..1 is how much has run. */
export const AnimatedHourglass = ({ f, k, x = 540, y = 1060, s = 1 }: { f: number; k: number; x?: number; y?: number; s?: number }) => (
  <Svg>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-200 -330 H200 M-200 330 H200" stroke={GOLD} strokeWidth={36} strokeLinecap="round" />
      <path d="M-178 -312 V312 M178 -312 V312" stroke={GOLD} strokeWidth={10} />
      <path d="M-146 -310 C-146 -150 -14 -70 -14 0 C-14 70 -146 150 -146 310 H146 C146 150 14 70 14 0 C14 -70 146 -150 146 -310 Z" fill="rgba(190,220,240,0.16)" stroke="#f1dfb4" strokeWidth={5} />
      <path d={`M${-112 + 70 * k} ${-190 + 130 * k} Q0 ${-160 + 130 * k} ${112 - 70 * k} ${-190 + 130 * k} L10 -22 L-10 -22 Z`} fill="#e8c069" />
      <path d={`M-136 306 Q0 ${296 - 250 * k} 136 306 Z`} fill="#e8c069" />
      {Array.from({ length: 16 }, (_, i) => { const q = ((f * 2.2 + i * 6.2) % 100) / 100; return <circle key={i} cx={Math.sin(i * 7) * 4} cy={-20 + q * q * (300 - 230 * k)} r={4} fill="#ffe3a8" />; })}
      <path d="M-116 -270 C-110 -180 -70 -130 -40 -100" stroke="#fff" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
    </g>
  </Svg>
);

/** Golden compass whose needle hunts, then settles. settle: 0 lost, 1 found. */
export const CompassGuidance = ({ f, settle, x = 540, y = 760, size = 300, o = 1 }: { f: number; settle: number; x?: number; y?: number; size?: number; o?: number }) => (
  <div style={{ opacity: o }}>
    <Glow x={x} y={y} r={size} o={0.25 + 0.4 * settle} />
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
      <CompassMark size={size} needle={(1 - settle) * (95 * Math.sin(f / 7) + 45 * Math.sin(f / 3.3))} draw={1} />
    </div>
  </div>
);

/** Clouds part and warm light rises. k: 0 storm .. 1 sunrise. */
export const StormToSunrise = ({ f, k }: { f: number; k: number }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2a1d4a 0%, #c9704e 45%, #ffd58a 62%, transparent 85%)", opacity: 0.6 * k, mixBlendMode: "screen" }} />
    <Glow x={540} y={1050 - 420 * k} r={520} o={k} color="#ffc46a" />
    <Svg>
      {[-1, 1].map((side) => <g key={side} transform={`translate(${540 + side * (170 + 620 * k)} 250)`} opacity={0.75 * (1 - k)}>
        {[[0, 0, 340, 110], [side * -160, 70, 240, 80], [side * 190, -60, 250, 100]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx + Math.sin(f / 40 + i) * 16} cy={cy} rx={rx} ry={ry} fill="#111a2e" />)}
      </g>)}
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M540 ${1050 - 420 * k} l${(i - 2.5) * 330 - 40} 1100 h80 Z`} fill="#ffd9a0" opacity={0.07 * k * (1 + 0.3 * Math.sin(f / 20 + i))} />)}
    </Svg>
  </>
);

/** Two ways: the bright easy one fades into darkness, the climbing one reaches a lit arch. */
export const AndalusCrossroads = ({ f, d }: P) => {
  const lost = ease(c(f, d * 0.35, d * 0.8)), found = ease(c(f, d * 0.45, d * 0.9));
  return (
    <>
      <Svg>
        <path d="M430 1920 C430 1640 320 1500 70 1330 L250 1300 C470 1430 560 1600 650 1920 Z" fill="#e8b25a" opacity={0.55 * (1 - lost) + 0.04} />
        <path d="M470 1920 C500 1650 660 1500 840 1250 L920 1262 C800 1520 690 1680 700 1920 Z" fill="#b9c8dd" opacity={0.18 + 0.35 * found} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${590 + i * 50} ${1760 - i * 112} h${90 - i * 8}`} stroke="#e9d9b0" strokeWidth={8} opacity={0.4 + 0.5 * found} strokeLinecap="round" />)}
        <g transform="translate(880 1250)"><path d={arch(190, 330)} fill="#ffdf9a" opacity={0.25 + 0.6 * found} stroke={GOLD} strokeWidth={10} /></g>
        <g transform="translate(160 1315)" opacity={1 - 0.85 * lost}><path d={arch(170, 280)} fill="#ffb85a" stroke="#8a5f2a" strokeWidth={10} /></g>
        <ellipse cx={120} cy={1150} rx={260} ry={300} fill="#04070f" opacity={0.85 * lost} />
      </Svg>
      <Glow x={880} y={1100} r={330} o={found} />
      <Figure x={560} y={1760} h={520} frame={f} face={found > 0.5 ? 1 : -1} turn={found > 0.5 ? 0 : Math.sin(f / 16)} walk={found > 0.75 ? 1 : 0} swing lean={3 * found} {...HERO} />
      <CompassGuidance f={f} settle={found} y={700} size={260} />
    </>
  );
};

const Door = ({ x, y, f, i, open }: { x: number; y: number; f: number; i: number; open: number }) => (
  <>
    <Glow x={x} y={y - 180} r={260} o={open * (0.55 + 0.15 * Math.sin(f / 13 + i * 2))} />
    <Svg><g transform={`translate(${x} ${y})`}>
      <path d={arch(210, 420)} fill="#ffcb6e" opacity={0.2 + 0.7 * open} stroke={GOLD} strokeWidth={12} />
      {[-1, 1].map((s) => <rect key={s} x={s < 0 ? -100 : 100 - 100 * (1 - 0.6 * open)} y={-290} width={100 * (1 - 0.6 * open)} height={290} fill="#3a2212" stroke={GOLD} strokeWidth={3} />)}
    </g></Svg>
  </>
);

/** 1 — inviting doors in a night street; he slows, looks, and walks on. */
export const Doors = ({ f, d }: P) => {
  const a = c(f, 0, d * 0.42), b = c(f, d * 0.66, d);
  const x = -60 + 520 * a + 460 * b, stopped = a >= 1 && b <= 0;
  return (
    <>
      <Door x={150} y={1420} f={f} i={0} open={ease(c(f, 8, 45))} />
      <Door x={930} y={1420} f={f} i={1} open={ease(c(f, d * 0.2, d * 0.45))} />
      <Door x={540} y={1300} f={f} i={2} open={ease(c(f, d * 0.3, d * 0.55)) * (1 - c(f, d * 0.75, d))} />
      <Figure x={x} y={G + 80} h={620} frame={f} walk={stopped ? 0 : 1} swing turn={stopped ? -Math.sin(((f - d * 0.42) / (d * 0.24)) * Math.PI * 2) : 0} bow={stopped ? 0.25 * c(f, d * 0.52, d * 0.62) : 0} {...HERO} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: 80, color: "#e9c277", textShadow: "0 3px 8px #000, 0 0 30px #000", opacity: c(f, 6, 30) * (1 - c(f, d - 30, d - 8)) }}>الثبات في زمن الفتن</div>
    </>
  );
};

export const Crossroads = ({ f, d }: P) => (<><AndalusStorm f={f} strength={c(f, 0, d) * 0.8} rain={false} /><AndalusCrossroads f={f} d={d} /></>);

/** 3 — holding on to faith like holding an ember (a metaphor). */
export const Ember = ({ f }: P) => (<><GoldenEmber f={f} y={790} /></>);

/** 4 — against wind and rain, still walking. */
export const Storm = ({ f, d }: P) => {
  const slow = 1 - 0.55 * Math.sin(Math.PI * c(f, d * 0.3, d * 0.65));
  return (
    <>
      <Svg>{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={130 + i * 210} cy={1720 + (i % 2) * 60} rx={90 + 18 * Math.sin(f / 8 + i)} ry={14} fill="#9db8d8" opacity={0.16} />)}
        {Array.from({ length: 14 }, (_, i) => { const q = ((f * 1.4 + i * 11) % 30) / 30; return <ellipse key={"d" + i} cx={70 + ((i * 163) % 950)} cy={1640 + ((i * 71) % 250)} rx={8 + 46 * q} ry={2 + 11 * q} fill="none" stroke="#cfe0f5" strokeWidth={2} opacity={(1 - q) * 0.6} />; })}
      </Svg>
      <Figure x={330 + 260 * ease(f / d)} y={G + 100} h={660} frame={Math.round(f * slow)} walk={1} swing lean={9 + 5 * Math.sin(f / 21)} bow={0.3} arm={0.35 + 0.2 * Math.sin(f / 17)} {...HERO} />
      <AndalusStorm f={f} />
    </>
  );
};

const Coins = ({ x, y, f }: { x: number; y: number; f: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}>
    <path d="M-120 0 H120 V110 H-120 Z M-120 0 C-120 -90 120 -90 120 0" fill="#5a361e" stroke={GOLD} strokeWidth={6} />
    {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={-88 + ((i * 41) % 180)} cy={-4 - (i % 4) * 13 + Math.sin(f / 9 + i) * 2} rx={23} ry={10} fill="#f0c766" stroke="#8a6a2a" strokeWidth={3} />)}
  </g></Svg>
);
const Ring = ({ x, y, f }: { x: number; y: number; f: number }) => (
  <Svg><g transform={`translate(${x} ${y + Math.sin(f / 14) * 9})`}>
    <ellipse rx={62} ry={74} fill="none" stroke="#f0c766" strokeWidth={17} />
    <path d="M-34 -74 L0 -124 L34 -74 L0 -52 Z" fill="#7fe0d4" stroke="#fff" strokeWidth={3} />
    <path d="M58 -108 v34 M41 -91 h34" stroke="#fff" strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(f / 5)} />
  </g></Svg>
);
const Mirror = ({ x, y, f }: { x: number; y: number; f: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}>
    <path d={arch(170, 270)} fill="#8fb4cc" stroke={GOLD} strokeWidth={14} />
    <path d={`M${-50 + ((f * 2) % 120)} -200 l-34 150`} stroke="#fff" strokeWidth={14} opacity={0.35} />
    <path d="M0 0 V70 M-60 74 H60" stroke={GOLD} strokeWidth={14} />
  </g></Svg>
);
const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 13 } });
const Pop = ({ f, at, x, y, children }: { f: number; at: number; x: number; y: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", inset: 0, opacity: pop(f, at), transform: `scale(${0.5 + 0.5 * pop(f, at)})`, transformOrigin: `${x}px ${y}px` }}><Glow x={x} y={y - 40} r={220} o={0.5} />{children}</div>
);

/** 5 — wealth, adornment, vanity, the crowd, many doors: he checks the compass and goes on. */
export const Temptations = ({ f, d }: P) => {
  const go = ease(c(f, d * 0.74, d));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.8 * go }}>
        <Pop f={f} at={6} x={210} y={900}><Coins x={210} y={890} f={f} /></Pop>
        <Pop f={f} at={d * 0.14} x={870} y={890}><Ring x={870} y={890} f={f} /></Pop>
        <Pop f={f} at={d * 0.3} x={210} y={1240}><Mirror x={210} y={1250} f={f} /></Pop>
        <Pop f={f} at={d * 0.44} x={870} y={1270}>
          {[0, 1, 2, 3].map((i) => <Figure key={i} x={790 + i * 62} y={1340 + (i % 2) * 30} h={250} frame={f + i * 9} face={-1} arm={0.5 + 0.5 * Math.sin(f / 7 + i * 2)} robe={["#5a2f25", "#46294a", "#6e5226", "#1f3358"][i]} cloak="#171018" />)}
        </Pop>
      </div>
      {go > 0 && <><Door x={880} y={1600} f={f} i={3} open={go} /></>}
      <Figure x={520 + 330 * go} y={G + 130} h={590} frame={f} walk={go > 0 && go < 1 ? 1 : 0} swing turn={go > 0 ? 0 : Math.sin(f / 19)} arm={c(f, d * 0.55, d * 0.64) * (1 - go)} bow={c(f, d * 0.58, d * 0.68) * (1 - go) * 0.6} {...HERO} />
      <CompassGuidance f={f} settle={ease(c(f, d * 0.6, d * 0.78))} x={520} y={780} size={240} o={c(f, d * 0.55, d * 0.66)} />
    </>
  );
};

/** 6 — the Book and the Sunnah: light through the window, the needle comes to rest. */
export const Guided = ({ f, d }: P) => (
  <>
    <Svg><path d="M760 180 L930 180 L560 1420 L300 1420 Z" fill="#ffe3a8" opacity={0.13 * c(f, 0, 40) * (1 + 0.15 * Math.sin(f / 23))} />
      {Array.from({ length: 30 }, (_, i) => { const q = ((f * 0.35 + i * 23) % 100) / 100; return <circle key={i} cx={330 + random("m" + i) * 520 - q * 70} cy={400 + q * 950} r={2.5} fill="#ffe9bd" opacity={Math.sin(q * Math.PI) * 0.8} />; })}
    </Svg>
    <Glow x={400} y={1290} r={330} o={0.55} />
    <Figure x={740} y={1680} h={640} frame={f} face={-1} sit bow={0.35} arm={0.4 * c(f, 20, 60)} {...HERO} />
    <Svg><g transform="translate(400 1400)">
      <path d="M-130 0 H130 L90 44 H-90 Z M-60 44 H60 L76 230 H-76 Z M-112 230 H112 L124 258 H-124 Z" fill="#6d4326" stroke={GOLD} strokeWidth={4} />
      <path d="M0 4 C-50 -24 -140 -34 -196 -14 L-184 -150 C-124 -170 -52 -156 0 -128 C52 -156 124 -170 184 -150 L196 -14 C140 -34 50 -24 0 4 Z" fill="#f7edd6" stroke={GOLD} strokeWidth={5} />
      <path d="M0 -128 V4" stroke={GOLD} strokeWidth={3} />
      <path d="M-160 -118 Q-90 -136 -26 -108 M26 -108 Q90 -136 160 -118 M-166 -40 Q-96 -58 -26 -28 M26 -28 Q96 -58 166 -40" stroke="#c9a55c" strokeWidth={5} fill="none" />
    </g></Svg>
    <CompassGuidance f={f} settle={ease(c(f, d * 0.25, d * 0.75))} x={540} y={760} size={270} />
  </>
);

/** 7 — the world is two days: sand runs out as night turns to morning. */
export const Hourglass = ({ f, d }: P) => (
  <>
    <StormToSunrise f={f} k={ease(c(f, d * 0.15, d)) * 0.85} />
    <AnimatedHourglass f={f} k={c(f, 0, d)} y={1010} />
    <Figure x={160} y={1780} h={470} frame={f} turn={0.5} {...HERO} />
  </>
);

/** 8 — a brief pleasure dims; its shadow stays; he turns to the light. */
export const Fading = ({ f, d }: P) => {
  const dim = ease(c(f, d * 0.18, d * 0.55)), turn = ease(c(f, d * 0.68, d * 0.8));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: turn }}><Glow x={960} y={1150} r={560} o={1} /></div>
      <Svg>
        <path d={`M150 ${1330} L330 1330 L${330 + 640 * dim} 1900 L${150 + 260 * dim} 1900 Z`} fill="#000" opacity={0.6 * dim} />
        <g transform={`translate(240 ${1150 + Math.sin(f / 12) * 8})`} opacity={1 - 0.9 * c(f, d * 0.4, d * 0.65)}>
          <circle r={110} fill="#ffcf6e" opacity={1 - 0.75 * dim} />
          <circle r={64} fill="#fff1c2" opacity={1 - dim} />
        </g>
        {Array.from({ length: 30 }, (_, i) => { const q = c(f, d * 0.4 + (i % 7) * 3, d * 0.75 + (i % 5) * 4); return <circle key={i} cx={240 + (random("p" + i) - 0.5) * 220 + q * 90} cy={1150 + (random("q" + i) - 0.5) * 220 + q * q * 500} r={6 * (1 - q)} fill="#b9a06a" opacity={q > 0 ? 1 - q : 0} />; })}
      </Svg>
      <Glow x={240} y={1150} r={300} o={1 - dim} />
      <Figure x={610 + 190 * c(f, d * 0.8, d)} y={G + 120} h={620} frame={f} face={turn > 0.5 ? 1 : -1} walk={f > d * 0.8 ? 1 : 0} swing bow={0.3 * dim * (1 - turn)} arm={0.5 * c(f, d * 0.05, d * 0.2) * (1 - dim)} {...HERO} />
    </>
  );
};

/** 9 — rain stops, light enters, he stands beneath the arch and the needle settles. */
export const Arrival = ({ f, d }: P) => {
  const k = ease(c(f, 0, d * 0.7)), a = c(f, 0, d * 0.55);
  return (
    <>
      <StormToSunrise f={f} k={k} />
      <Svg>
        <g transform="translate(540 1660)"><path d={arch(560, 900)} fill="none" stroke={GOLD} strokeWidth={22} opacity={0.9} /><path d={arch(500, 850)} fill="#ffe3a8" opacity={0.16 * k} /></g>
        {Array.from({ length: 7 }, (_, i) => { const x = ((f * (3.2 + (i % 3)) + i * 190) % 1300) - 100, y = 520 + (i % 4) * 70 + Math.sin(f / 15 + i) * 20, w = 26 * Math.sin(f / 4 + i); return <path key={i} d={`M${x - 30} ${y - w} Q${x - 10} ${y - 4} ${x} ${y} Q${x + 10} ${y - 4} ${x + 30} ${y - w}`} stroke="#1a1420" strokeWidth={6} fill="none" opacity={k} />; })}
      </Svg>
      <Figure x={140 + 400 * a} y={1680} h={560} frame={f} walk={a < 1 ? 1 : 0} swing turn={a < 1 ? 0 : -0.3} {...HERO} />
      <CompassGuidance f={f} settle={spring({ frame: f - d * 0.45, fps: 30, config: { damping: 8, stiffness: 40 } })} y={900} size={230} />
    </>
  );
};
