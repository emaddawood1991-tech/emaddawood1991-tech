// "رمضان في الأندلس" (Episode 07). Symbolic scenes of a fasting day; every figure is an ordinary, faceless person.
import React from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a", IVORY = "#fff5dc", SKIN = "#c99a72";
const HERO = { robe: "#14503f", cloak: "#0a2b23" };
const BLUE = { robe: "#22406a", cloak: "#132542" }, CLAY = { robe: "#6a382a", cloak: "#33180f" }, PLUM = { robe: "#4a2a55", cloak: "#261430" };
type P = { f: number; d: number };
const G = 1640; // ground line

const Svg = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }} width={1080} height={1920}>{children}</svg>;
const Layer = ({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) => <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>;
const Glow = ({ x, y, r, o = 1, color = "#ffd48a" }: { x: number; y: number; r: number; o?: number; color?: string }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`, opacity: o, mixBlendMode: "screen" }} />
);
const Txt = ({ y, children, size = 66, color = IVORY, o = 1 }: { y: number; children: React.ReactNode; size?: number; color?: string; o?: number }) => (
  <div style={{ position: "absolute", left: 40, width: 1000, top: y, textAlign: "center", direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: size, lineHeight: 1.6, color, opacity: o, textShadow: "0 3px 9px #000, 0 0 30px #000" }}>{children}</div>
);
const Label = ({ y, o }: { y: number; o: number }) => <div style={{ position: "absolute", width: "100%", top: y, textAlign: "center", direction: "rtl", font: "600 30px Cairo", color: "#7fe0d4", opacity: o, textShadow: "0 2px 6px #000, 0 0 14px #000" }}>وقفة للتأمل</div>;

export const RamadanLantern = ({ f, x, y, s = 1, chain = 300 }: { f: number; x: number; y: number; s?: number; chain?: number }) => {
  const sway = Math.sin(f / 31 + x) * 2.4, flick = 0.82 + 0.18 * Math.sin(f / 5 + x) * Math.sin(f / 11);
  return (
    <>
      <Glow x={x} y={y + 40 * s} r={150 * s} o={0.55 * flick} />
      <Svg><g transform={`rotate(${sway} ${x} ${y - chain})`}>
        <path d={`M${x} ${y - chain} V${y - 62 * s}`} stroke={GOLD} strokeWidth={3} />
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-18 -62 Q0 -86 18 -62 L40 -34 H-40 Z" fill="#8a6428" stroke={GOLD} strokeWidth={3} />
          <path d="M-40 -34 L-52 34 L-28 76 H28 L52 34 L40 -34 Z" fill="#ffc96a" opacity={flick} stroke={GOLD} strokeWidth={4} />
          <path d="M0 -34 V76 M-40 -34 L-20 34 L-28 76 M40 -34 L20 34 L28 76 M-52 34 H52" stroke="#7a5522" strokeWidth={4} fill="none" />
          <path d="M-28 76 H28 L12 96 H-12 Z" fill="#8a6428" stroke={GOLD} strokeWidth={3} />
        </g>
      </g></Svg>
    </>
  );
};

export const AnimatedCrescent = ({ f, x, y, r }: { f: number; x: number; y: number; r: number }) => (
  <>
    <Glow x={x} y={y} r={r * 3.2} color="#fff1c8" o={0.4 + 0.08 * Math.sin(f / 26)} />
    <Svg><path d={`M${x} ${y - r} A${r} ${r} 0 1 0 ${x} ${y + r} A${r * 0.72} ${r} 0 1 1 ${x} ${y - r} Z`} fill="#fff3d2" transform={`rotate(${28 + Math.sin(f / 60) * 3} ${x} ${y})`} /></Svg>
  </>
);

/** Transparent glass of water with slow condensation. */
export const WaterGlass = ({ f, x, y, s = 1, drop = true }: { f: number; x: number; y: number; s?: number; drop?: boolean }) => {
  const k = ((f + 40) % 130) / 130, run = k * k;
  return (
    <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={84} ry={14} fill="#000" opacity={0.35} />
      <path d="M-76 -220 L-60 0 Q0 16 60 0 L76 -220" fill="#cfeaf5" fillOpacity={0.14} stroke="#eaf8ff" strokeWidth={3} strokeOpacity={0.85} />
      <path d={`M-68 -150 Q0 ${-142 + Math.sin(f / 17) * 3} 68 -150 L58 -6 Q0 8 -58 -6 Z`} fill="#8fd0e8" fillOpacity={0.42} />
      <ellipse cx={0} cy={-150} rx={68} ry={10} fill="#d8f4ff" fillOpacity={0.5} />
      <ellipse cx={0} cy={-220} rx={76} ry={13} fill="none" stroke="#f4fcff" strokeWidth={3} />
      <path d="M-52 -196 L-43 -34" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.5} />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-52 + random("cx" + i) * 104} cy={-138 + random("cy" + i) * 124} r={1.6 + random("cr" + i) * 3} fill="#fff" opacity={0.55} />)}
      {drop && <>
        <path d={`M34 ${-132} L34 ${-132 + run * 118}`} stroke="#fff" strokeWidth={3} opacity={0.35 * (1 - k)} />
        <path d={`M34 ${-144 + run * 118} q8 12 0 17 q-8 -5 0 -17 Z`} fill="#f4fcff" opacity={1 - c(k, 0.85, 1)} />
      </>}
    </g></Svg>
  );
};

const Dates = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-2} rx={120} ry={26} fill="#e8d9b8" stroke={GOLD} strokeWidth={4} />
    {[[-62, -14, -20], [-20, -22, 8], [26, -20, -12], [66, -12, 22], [-40, -36, 14], [6, -44, -8], [44, -36, 18]].map(([dx, dy, a], i) => (
      <g key={i} transform={`translate(${dx} ${dy}) rotate(${a})`}><ellipse rx={27} ry={14} fill="#6b2f12" stroke="#3b1606" strokeWidth={2} /><ellipse cx={-7} cy={-5} rx={9} ry={3} fill="#c98a55" opacity={0.7} /></g>
    ))}
  </g></Svg>
);
const Bread = ({ x, y }: { x: number; y: number }) => <Svg><g transform={`translate(${x} ${y})`}><path d="M-100 0 C-108 -62 108 -62 100 0 Z" fill="#c98f4c" stroke="#7a4f1f" strokeWidth={4} /><path d="M-54 -30 l22 16 M-6 -44 l18 20 M42 -34 l18 16" stroke="#8a5a24" strokeWidth={5} /></g></Svg>;
const Fruit = ({ x, y }: { x: number; y: number }) => <Svg><g transform={`translate(${x} ${y})`}><ellipse cx={0} cy={-4} rx={98} ry={20} fill="#7a5426" stroke={GOLD} strokeWidth={3} />{[[-40, -34, "#e58a25"], [32, -34, "#b8323c"], [-4, -56, "#e58a25"], [60, -20, "#7d9a3a"]].map(([dx, dy, col], i) => <g key={i}><circle cx={dx as number} cy={dy as number} r={30} fill={col as string} /><circle cx={(dx as number) - 9} cy={(dy as number) - 10} r={8} fill="#fff" opacity={0.3} /></g>)}</g></Svg>;
const Table = ({ x = 540, y = 1500, w = 900 }: { x?: number; y?: number; w?: number }) => (
  <Svg>
    <path d={`M${x - w / 2} ${y} H${x + w / 2} L${x + w / 2 + 40} ${y + 56} H${x - w / 2 - 40} Z`} fill="#7a4b2a" stroke={GOLD} strokeWidth={4} />
    <path d={`M${x - w / 2 - 40} ${y + 56} H${x + w / 2 + 40} V${y + 96} H${x - w / 2 - 40} Z`} fill="#4e2e18" stroke={GOLD} strokeWidth={3} />
    {[-1, 1].map((k) => <path key={k} d={`M${x + k * (w / 2 - 30)} ${y + 96} v${1920 - y}`} stroke="#4e2e18" strokeWidth={44} />)}
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x - w / 2 + (i + 0.5) * (w / 9)} ${y + 62} l14 14 -14 14 -14 -14 Z`} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.8} />)}
  </Svg>
);

/** SuhoorTable / IftarTable: the same spread, lit by its scene. */
export const Spread = ({ f, y = 1500, glass = true }: { f: number; y?: number; glass?: boolean }) => (
  <>
    <Table y={y} />
    <Dates x={270} y={y + 10} />
    <Bread x={530} y={y + 14} />
    <Fruit x={820} y={y + 8} />
    {glass && <WaterGlass f={f} x={655} y={y + 22} s={0.9} />}
  </>
);

/** A right hand entering from the side; reach 0..1 moves it in, curl closes the fingers. */
export const NaturalHand = ({ x, y, reach, curl = 0, s = 1 }: { x: number; y: number; reach: number; curl?: number; s?: number }) => {
  const dx = (1 - reach) * 520;
  return (
    <Svg><g transform={`translate(${x + dx} ${y + (1 - reach) * 90}) scale(${s}) rotate(${-6 + 8 * (1 - reach)})`}>
      <path d="M150 -44 C300 -60 480 -40 720 30 L720 190 C480 150 300 90 140 60 Z" fill={HERO.robe} stroke="#e9bd74" strokeWidth={3} />
      <path d="M150 -44 C130 -10 128 30 140 60" stroke={GOLD} strokeWidth={10} fill="none" />
      <path d="M146 -34 C100 -46 56 -44 40 -30 L40 40 C62 56 104 56 142 48 Z" fill={SKIN} />
      {[0, 1, 2, 3].map((i) => {
        const fy = -30 + i * 22, len = [62, 76, 70, 52][i], bend = 8 + curl * 46 + i * 3;
        return (
          <g key={i} transform={`translate(48 ${fy})`}>
            <path d={`M0 0 L${-len * 0.55} -3`} stroke={SKIN} strokeWidth={21} strokeLinecap="round" />
            <g transform={`translate(${-len * 0.55} -3) rotate(${-bend})`}><path d={`M0 0 L${-len * 0.5} 0`} stroke={SKIN} strokeWidth={19} strokeLinecap="round" /></g>
            <path d="M2 11 H-22" stroke="#9c7354" strokeWidth={2} />
          </g>
        );
      })}
      <g transform={`translate(96 36) rotate(${26 - curl * 40})`}><path d="M0 0 L-58 18" stroke={SKIN} strokeWidth={24} strokeLinecap="round" /></g>
    </g></Svg>
  );
};

/** Sky wash for the passing day: 0 morning blue, 1 golden sunset. */
export const DayToMaghrib = ({ k, f }: { k: number; f: number }) => {
  const sunX = 140 + 800 * k, sunY = 760 - 380 * Math.sin(Math.PI * (0.15 + 0.85 * k)) + 500 * c(k, 0.75, 1);
  return (
    <>
      <Layer style={{ background: `linear-gradient(180deg, ${interpolateColors(k, [0, 0.6, 1], ["#2a62ae", "#7a8cc0", "#3a2a5e"])} 0%, ${interpolateColors(k, [0, 0.6, 1], ["#8cc0ec", "#eec184", "#c4586a"])} 40%, ${interpolateColors(k, [0, 0.6, 1], ["#e8f0f4", "#ffdf9a", "#ff9a4a"])} 56%, rgba(10,18,30,0) 62%)`, opacity: 0.82 }} />
      <Glow x={sunX} y={sunY} r={260} color={interpolateColors(k, [0, 1], ["#fff6da", "#ffa552"])} />
      <Svg>
        <circle cx={sunX} cy={sunY} r={48} fill={interpolateColors(k, [0, 1], ["#fffbe8", "#ffb45c"])} />
        {[150, 420, 700, 960].map((x, i) => <path key={x} d={`M${x - 26} 1180 L${x + 26} 1180 L${x + 26 + (0.5 - k) * 700} ${1420 + 420 * Math.abs(0.5 - k)} L${x - 26 + (0.5 - k) * 700} ${1420 + 420 * Math.abs(0.5 - k)} Z`} fill="#0a1424" opacity={0.3 + 0.1 * Math.sin(f / 40 + i)} />)}
      </Svg>
    </>
  );
};

export const RamadanMoonPhases = ({ f, k, y = 700 }: { f: number; k: number; y?: number }) => (
  <Svg>
    {Array.from({ length: 9 }, (_, i) => {
      const x = 960 - i * 105, yy = y + Math.pow((i - 4) / 4, 2) * 90, r = 34, p = i / 8;
      const o = c(k * 11, i, i + 1.5);
      const w = r * Math.cos(Math.PI * (0.12 + 0.76 * p)); // lit edge grows to full then wanes
      const lit = p <= 0.5 ? `M${x} ${yy - r} A${r} ${r} 0 0 0 ${x} ${yy + r} A${Math.abs(w)} ${r} 0 0 ${w > 0 ? 1 : 0} ${x} ${yy - r} Z` : `M${x} ${yy - r} A${r} ${r} 0 0 1 ${x} ${yy + r} A${Math.abs(w)} ${r} 0 0 ${w < 0 ? 0 : 1} ${x} ${yy - r} Z`;
      return <g key={i} opacity={o}><circle cx={x} cy={yy} r={r} fill="#1a2a48" stroke={GOLD} strokeWidth={2} /><path d={lit} fill="#fff0c8" opacity={0.92 + 0.08 * Math.sin(f / 14 + i)} /></g>;
    })}
  </Svg>
);

/* ───────── scenes ───────── */

/** 1 — the glass, then the courtyard opens up and the question appears. */
export const Opening = ({ f, d }: P) => {
  const k = ease(c(f, 8, d * 0.62));
  return (
    <>
      <RamadanLantern f={f} x={150} y={760} s={1.1} chain={900} />
      <RamadanLantern f={f} x={930} y={840} chain={900} />
      <AnimatedCrescent f={f} x={820} y={640} r={52} />
      <Layer style={{ transform: `scale(${2.5 - 1.5 * k})`, transformOrigin: "540px 1370px" }}>
        <Table y={1500} w={760} />
        <WaterGlass f={f} x={540} y={1522} s={1.15} />
        <Dates x={270} y={1512} />
      </Layer>
      <Txt y={760} size={104} color="#ffd98a" o={c(f, 30, 55)}>لماذا نصوم رمضان؟</Txt>
    </>
  );
};

/** 2 — the secondary meanings: sharing food and feeling with the poor. */
export const Sharing = ({ f, d }: P) => {
  const give = ease(c(f, 8, d * 0.55));
  return (
    <>
      <RamadanLantern f={f} x={160} y={720} chain={900} />
      <Figure x={300} y={G} h={680} frame={f} arm={0.75 * give} {...HERO} />
      <Figure x={800} y={G} h={640} frame={f + 30} face={-1} arm={0.55 * c(f, d * 0.35, d * 0.7)} bow={0.3 * (1 - give)} {...CLAY} />
      <Svg><g transform={`translate(${425 + 110 * give} ${1280 - 20 * Math.sin(give * Math.PI)})`}><path d="M-52 0 H52 C44 40 -44 40 -52 0 Z" fill="#b9833f" stroke={GOLD} strokeWidth={4} /><path d="M-36 0 C-30 -34 30 -34 36 0 Z" fill="#d9a860" /></g></Svg>
    </>
  );
};

/** 3 — a Quran stand, lit. Ornamental lines only: the verified verse is set by the typography engine. */
export const QuranStand = ({ f }: P) => (
  <>
    <RamadanLantern f={f} x={130} y={1420} s={0.8} chain={1100} />
    <RamadanLantern f={f} x={950} y={1420} s={0.8} chain={1100} />
    <Glow x={540} y={1530} r={420} o={0.6 + 0.08 * Math.sin(f / 20)} />
    <Svg>
      <path d="M380 1530 L700 1760 L660 1780 L540 1694 L420 1780 L380 1760 L700 1530" fill="none" stroke="#7a4b2a" strokeWidth={34} strokeLinejoin="round" />
      {[-1, 1].map((k) => <g key={k} transform={`translate(540 1540) scale(${k} 1)`}><path d="M0 24 C60 -4 150 -14 236 8 L224 -88 C148 -110 62 -98 0 -66 Z" fill="#f7edd6" stroke={GOLD} strokeWidth={5} />{[-60, -38, -16].map((l) => <path key={l} d={`M28 ${l + 14} Q104 ${l - 8} 200 ${l + 2}`} stroke="#b59d72" strokeWidth={4} fill="none" />)}</g>)}
    </Svg>
  </>
);

/** 4 — taqwa as commitment: the compass settles and a person walks a straight path through arches. */
export const TaqwaPath = ({ f, d }: P) => {
  const k = ease(c(f, 0, d));
  return (
    <>
      <Glow x={540} y={820} r={330} o={0.6} />
      <Layer style={{ opacity: c(f, 0, 20) }}>
        <div style={{ position: "absolute", left: 340, top: 630, width: 400, display: "flex", justifyContent: "center" }}><CompassMark size={300} needle={Math.sin(f / 6) * 50 * (1 - c(f, 20, d * 0.6))} /></div>
      </Layer>
      <Svg>
        <path d="M470 1150 L610 1150 L900 1900 L180 1900 Z" fill="#e8c884" opacity={0.3} />
        <path d="M540 1180 V1880" stroke={GOLD} strokeWidth={7} strokeDasharray="30 34" strokeDashoffset={-f * 2} opacity={0.9} />
      </Svg>
      <Figure x={540} y={1800 - 420 * k} h={620 - 250 * k} frame={f} walk={1} swing {...HERO} />
    </>
  );
};

const Seal = ({ x, y, split }: { x: number; y: number; split: number }) => (
  <Svg>{[-1, 1].map((k) => <g key={k} transform={`translate(${x + k * split * 46} ${y + split * split * 40}) rotate(${k * split * 22})`}><path d={k < 0 ? "M0 -48 A48 48 0 0 0 0 48 L-10 16 L8 -6 L-6 -26 Z" : "M0 -48 A48 48 0 0 1 0 48 L-10 16 L8 -6 L-6 -26 Z"} fill="#9c2f2a" stroke="#5e1512" strokeWidth={3} /><circle cx={k * 18} r={9} fill="#c65a4f" /></g>)}</Svg>
);
const Scale = ({ f, x, y, tilt }: { f: number; x: number; y: number; tilt: number }) => {
  const a = tilt * 14 + Math.sin(f / 19) * 1.2, dy = Math.sin((a * Math.PI) / 180) * 110;
  return (
    <Svg>
      <path d={`M${x} ${y + 170} V${y}`} stroke={GOLD} strokeWidth={9} /><path d={`M${x - 46} ${y + 172} H${x + 46}`} stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
      <path d={`M${x - 110} ${y - dy} L${x + 110} ${y + dy}`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
      {[-1, 1].map((k) => <g key={k}><path d={`M${x + k * 110} ${y + k * dy} l-34 70 M${x + k * 110} ${y + k * dy} l34 70`} stroke={GOLD} strokeWidth={2.5} fill="none" /><path d={`M${x + k * 110 - 40} ${y + k * dy + 70} q40 30 80 0 Z`} fill="#b9833f" stroke={GOLD} strokeWidth={3} /></g>)}
    </Svg>
  );
};

/** 5 — agreements: signed and sealed, broken (8:56), then honoured (9:7). `local` seconds are tied to the verse cards. */
export const Agreement = ({ f }: P) => {
  const at = (s: number) => Math.round((s - 22.3) * 30);
  const write = c(f, 0, at(23.6)), split = ease(c(f, at(25.0), at(26.4))) * (1 - ease(c(f, at(30.2), at(32.0)))), deal = ease(c(f, at(32.3), at(33.8)));
  return (
    <>
      <Figure x={150} y={1720} h={650} frame={f} arm={0.35 + 0.45 * deal} turn={-0.6 * split} {...HERO} />
      <Figure x={930} y={1720} h={650} frame={f + 30} face={-1} arm={0.8 * deal + 0.3 * (1 - split)} turn={-0.9 * split} {...BLUE} />
      <Table y={1600} w={560} />
      <Svg>
        <g transform="translate(400 1432)"><path d="M0 0 H200 L214 164 H-14 Z" fill="#f4e6c4" stroke="#a8864e" strokeWidth={4} />{[28, 56, 84, 112].map((l, i) => <path key={l} d={`M22 ${l} q40 ${-8 + i * 3} 156 0`} stroke="#6d5330" strokeWidth={4} fill="none" strokeDasharray={170} strokeDashoffset={170 * (1 - c(write * 4, i, i + 1))} />)}</g>
        <g transform={`translate(${560 - 120 * ((write * 4) % 1)} ${1450 + 28 * Math.min(Math.floor(write * 4), 3)})`} opacity={1 - c(write, 0.95, 1)}><path d="M0 0 L40 -90 C66 -116 72 -80 46 -62 Z" fill="#efe3c6" stroke="#8a7550" strokeWidth={2} /><path d="M0 0 L14 -30" stroke="#3b2a14" strokeWidth={5} /></g>
      </Svg>
      {write > 0.9 && <Seal x={540} y={1576} split={split} />}
      <Scale f={f} x={300} y={1420} tilt={split} />
      <Glow x={540} y={1380} r={260} o={0.7 * deal} />
    </>
  );
};

/** 6 — the month as training: moon phases, an astronomical dial, an editorial headline. */
export const School = ({ f, d }: P) => (
  <>
    <RamadanMoonPhases f={f} k={c(f, 0, d * 0.65)} y={640} />
    <div style={{ position: "absolute", left: 340, top: 790, width: 400, display: "flex", justifyContent: "center", opacity: c(f, d * 0.25, d * 0.45) }}><CompassMark size={340} needle={Math.sin(f / 7) * 40 * (1 - c(f, d * 0.3, d * 0.85))} /></div>
    <Figure x={540} y={1850} h={450} frame={f} walk={0.9} swing {...HERO} />
    <Txt y={1220} size={76} color="#ffd98a" o={c(f, d * 0.45, d * 0.6)}>الصيام مدرسة للالتزام</Txt>
  </>
);

/** 7 — alone with what he loves: the hand approaches the water, pauses, withdraws. */
export const Restraint = ({ f, d }: P) => {
  const reach = ease(c(f, d * 0.25, d * 0.55)) * 0.94 - ease(c(f, d * 0.72, d * 0.92)) * 0.94;
  return (
    <>
      <Figure x={170} y={1540} h={640} frame={f} bow={0.25 + 0.3 * c(f, d * 0.6, d * 0.75)} {...HERO} />
      <Spread f={f} y={1520} />
      <NaturalHand x={720} y={1350} reach={reach} curl={0.5 * c(f, d * 0.55, d * 0.68)} s={1.05} />
      <Svg><path d={`M${-200 + f * 2.4} 620 L${80 + f * 2.4} 620 L${-260 + f * 2.4} 1520 L${-540 + f * 2.4} 1520 Z`} fill="#fff1c0" opacity={0.1} /></Svg>
    </>
  );
};

/** 8 — what is easier than water: leaving a quarrel, returning a purse, refusing an unfair deal. */
export const Choices = ({ f, d }: P) => {
  const t = d / 3, i = Math.min(2, Math.floor(f / t)), g = f - i * t, o = c(g, 0, 8) * (1 - c(g, t - 8, t));
  const k = ease(c(g, 8, t - 6));
  return (
    <Layer style={{ opacity: o }}>
      {i === 0 && <>
        <Figure x={830} y={G} h={660} frame={f} face={-1} arm={0.9 + Math.sin(f / 4) * 0.2} lean={6} {...CLAY} />
        <Figure x={520 - 320 * k} y={G} h={660} frame={f} face={-1} walk={c(g, 8, 20)} swing {...HERO} />
      </>}
      {i === 1 && <>
        <Figure x={300 + 100 * k} y={G} h={660} frame={f} arm={0.8 * k} walk={1 - c(g, t * 0.45, t * 0.6)} {...HERO} />
        <Figure x={800} y={G} h={640} frame={f + 9} face={-1} arm={0.7 * c(g, t * 0.45, t * 0.8)} {...PLUM} />
        <Svg><g transform={`translate(${440 + 190 * k} 1290)`}><path d="M-34 36 C-52 0 -30 -18 -16 -24 L-22 -46 H22 L16 -24 C30 -18 52 0 34 36 Z" fill="#8a5a2a" stroke={GOLD} strokeWidth={4} /><path d="M-18 -24 H18" stroke={GOLD} strokeWidth={6} /></g></Svg>
      </>}
      {i === 2 && <>
        <Figure x={290} y={1740} h={660} frame={f} turn={-0.9 * k} arm2={0.35 * k} {...HERO} />
        <Figure x={830} y={1740} h={640} frame={f + 9} face={-1} arm={0.85} {...BLUE} />
        <Table y={1600} w={520} />
        <Svg>{[0, 1, 2, 3, 4].map((n) => <ellipse key={n} cx={590 + 90 * k + (n % 3) * 44 - 40} cy={1590 - (n > 2 ? 16 : 0)} rx={26} ry={11} fill="#e8bf5c" stroke="#8a6420" strokeWidth={3} />)}</Svg>
        <Scale f={f} x={400} y={1420} tilt={-0.8 * (1 - k)} />
      </>}
    </Layer>
  );
};

/** 9 — the signature shot: even water. The droplet, then a whole day passes while he waits. */
export const WaterDay = ({ f, d }: P) => {
  const k = ease(c(f, d * 0.22, d * 0.95)), pull = ease(c(f, d * 0.18, d * 0.45));
  return (
    <>
      <DayToMaghrib k={k} f={f} />
      <Figure x={820} y={1620} h={620} frame={f} face={-1} sit bow={0.15 + 0.2 * Math.sin(Math.PI * k)} opacity={c(pull, 0.2, 0.9)} {...HERO} />
      <Layer style={{ transform: `scale(${2.7 - 1.75 * pull})`, transformOrigin: "400px 1440px" }}>
        <Table y={1560} w={820} />
        <WaterGlass f={f} x={400} y={1582} s={1.4} />
      </Layer>
    </>
  );
};

/** 10 — commitment becomes character: a line of light from the heart draws the compass. */
export const Character = ({ f, d }: P) => {
  const line = ease(c(f, 6, d * 0.35)), help = ease(c(f, d * 0.45, d * 0.75));
  return (
    <>
      <Figure x={330} y={1760} h={660} frame={f} arm={0.75 * help} {...HERO} />
      <Figure x={820} y={1760} h={620} frame={f + 40} face={-1} arm={0.6 * help} bow={0.5 * (1 - help)} {...PLUM} />
      <Svg><path d="M340 1330 C350 1120 520 1150 540 1010" fill="none" stroke="#ffd98a" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} /></Svg>
      <Glow x={340} y={1330} r={90} o={line} />
      <Glow x={540} y={850} r={260} o={0.5 * c(f, d * 0.3, d * 0.5)} />
      <div style={{ position: "absolute", left: 340, top: 720, width: 400, display: "flex", justifyContent: "center", opacity: c(f, d * 0.3, d * 0.48) }}><CompassMark size={260} needle={Math.sin(f / 6) * 30 * (1 - c(f, d * 0.4, d * 0.7))} draw={c(f, d * 0.3, d * 0.6)} /></div>
      <Svg><g transform={`translate(${455 + 210 * help} 1400)`} opacity={c(f, d * 0.45, d * 0.55)}><path d="M-56 0 C-60 -36 60 -36 56 0 Z" fill="#c98f4c" stroke="#7a4f1f" strokeWidth={4} /></g></Svg>
      <Txt y={560} size={72} color="#ffd98a" o={c(f, d * 0.55, d * 0.7)}>الالتزام يبدأ من الداخل</Txt>
    </>
  );
};

/** 11 — only after sunset: a date, then water. */
export const Iftar = ({ f, d }: P) => {
  const reach = ease(c(f, d * 0.15, d * 0.45)), lift = ease(c(f, d * 0.55, d * 0.9));
  return (
    <>
      <RamadanLantern f={f} x={140} y={760} chain={900} />
      <RamadanLantern f={f} x={940} y={820} s={1.1} chain={900} />
      <AnimatedCrescent f={f} x={800} y={880} r={56} />
      <Figure x={520} y={1500} h={660} frame={f} sit arm={0.5 * reach + 0.55 * lift} bow={0.2 * (1 - lift)} {...HERO} />
      <Spread f={f} y={1500} />
      <Glow x={540} y={1500} r={520} o={0.4} />
      <Label y={570} o={c(f, d * 0.35, d * 0.55)} />
      <Txt y={620} size={76} o={c(f, d * 0.35, d * 0.55)}>ماذا تعلّمت من صيامك؟</Txt>
    </>
  );
};
