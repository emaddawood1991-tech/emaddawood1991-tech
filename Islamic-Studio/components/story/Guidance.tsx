// Symbolic scenes about taking guidance from the Quran (Episode 02). No text is drawn on any page.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a";
const sage = { robe: "#173f39", cloak: "#0c2523" };
type P = { f: number; d: number };

const Glow = ({ x, y, r, o = 1, color = "#ffd48a" }: { x: number; y: number; r: number; o?: number; color?: string }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`, opacity: o, mixBlendMode: "screen" }} />
);
const Svg = ({ children }: { children: React.ReactNode }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>{children}</svg>;
const Motes = ({ x, y, w, h, f, o = 1 }: { x: number; y: number; w: number; h: number; f: number; o?: number }) => (
  <Svg>{Array.from({ length: 34 }, (_, i) => {
    const k = ((f * (0.5 + (i % 5) * 0.14) + i * 53) % 200) / 200;
    return <circle key={i} cx={x + ((i * 97) % w) - w / 2 + Math.sin(f / 23 + i) * 14} cy={y - k * h} r={2 + (i % 3)} fill="#ffe3a8" opacity={o * Math.sin(k * Math.PI) * 0.9} />;
  })}</Svg>
);

/** A mushaf on its wooden stand, raised from the floor. open: 0 closed, 1 open. */
const Book = ({ x, y, s = 1, open = 1 }: { x: number; y: number; s?: number; open?: number }) => (
  <Svg>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* carved wooden stand: cradle, pillar with arch, base */}
      <path d="M-150 -6 L150 -6 L96 46 L-96 46 Z" fill="#6d4326" stroke={GOLD} strokeWidth={3} />
      <path d="M-74 46 L74 46 L90 176 L-90 176 Z" fill="#5a361e" stroke={GOLD} strokeWidth={3} />
      <path d="M-42 176 L-42 108 C-58 82 -28 62 0 62 C28 62 58 82 42 108 L42 176" fill="#2e1a0f" stroke={GOLD} strokeWidth={2.5} />
      <path d="M-124 176 L124 176 L134 200 L-134 200 Z" fill="#6d4326" stroke={GOLD} strokeWidth={3} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d={`M0 4 C${60 * open} ${-30 * open} ${150 * open + 16} ${-34 * open - 4} ${188 * open + 20} ${-16 * open - 2} L${176 * open + 20} ${-148 * open - 14} C${130 * open + 14} ${-164 * open - 18} ${52 * open} ${-156 * open - 20} 0 ${-124 * open - 26} Z`} fill={open > 0.15 ? "#f7edd6" : "#1f5a4c"} stroke={GOLD} strokeWidth={4} />
          {open > 0.6 && <path d={`M22 -24 C70 -46 118 -46 160 -36 L152 -122 C112 -134 66 -128 20 -110 Z`} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={c(open, 0.6, 1)} />}
          {open > 0.6 && <path d="M90 -80 l8 -18 8 18 18 8 -18 8 -8 18 -8 -18 -18 -8 Z" fill={GOLD} opacity={0.55 * c(open, 0.6, 1)} />}
        </g>
      ))}
    </g>
  </Svg>
);

/** The book opens and its light rises. */
export const OpenBook = ({ f, d }: P) => {
  const open = ease(c(f, 12, 55));
  return (
    <>
      <Glow x={540} y={1220} r={480} o={0.25 + 0.55 * open} />
      <div style={{ position: "absolute", left: 340, top: 500, width: 400, height: 760, clipPath: "polygon(30% 0,70% 0,88% 100%,12% 100%)", background: "linear-gradient(0deg,rgba(255,224,163,0.55),transparent)", opacity: open, mixBlendMode: "screen" }} />
      <Book x={540} y={1330 - 20 * ease(c(f, 0, d))} s={1.45} open={open} />
      <Motes x={540} y={1220} w={420} h={520} f={f} o={open} />
    </>
  );
};

/** Lanterns lit one after another: guidance carried across generations (no people). */
export const Lanterns = ({ f, d }: P) => (
  <>
    <Book x={540} y={1470} s={0.95} open={1} />
    <Glow x={540} y={1380} r={260} o={0.6} />
    {[0, 1, 2, 3, 4].map((i) => {
      const on = ease(c(f, 10 + (i * d) / 7, 30 + (i * d) / 7));
      const x = 150 + i * 195, y = 940 + Math.abs(i - 2) * 75 + Math.sin(f / 26 + i) * 6;
      return (
        <React.Fragment key={i}>
          <Glow x={x} y={y + 40} r={170} o={on * 0.85} />
          <Svg><g transform={`translate(${x} ${y}) scale(1.35)`}>
            <line x1={0} y1={-260} x2={0} y2={-40} stroke="#8a6a35" strokeWidth={3} />
            <path d="M-26 -16 L0 -44 L26 -16 Z" fill="#8a6a35" />
            <path d="M-30 -16 L30 -16 L40 46 L0 92 L-40 46 Z" fill={on > 0.5 ? "#ffd98e" : "#3a3140"} stroke={GOLD} strokeWidth={5} />
            <path d="M0 -16 L0 92 M-40 46 L40 46" stroke={GOLD} strokeWidth={2.5} />
          </g></Svg>
        </React.Fragment>
      );
    })}
  </>
);

/** A compass that searches, then settles: guidance in every time and place. */
export const Compass = ({ f, d }: P) => {
  const settle = ease(c(f, 6, d * 0.7));
  const needle = -200 * (1 - settle) + Math.sin(f / 7) * 26 * (1 - settle);
  return (
    <>
      <Glow x={540} y={1150} r={470} o={0.4 + 0.3 * settle} />
      <div style={{ position: "absolute", left: 540 - 280, top: 760, filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))" }}>
        <CompassMark size={560} needle={needle} draw={c(f, 0, 30)} />
      </div>
      <Motes x={540} y={1500} w={700} h={500} f={f} o={settle} />
    </>
  );
};

const City = ({ x, o = 1 }: { x: number; o?: number }) => (
  <Svg><g transform={`translate(${x} 1360) scale(1.5)`} opacity={o} fill="#2a2440" stroke="#b79a68" strokeWidth={2.5}>
    <path d="M-160 180 L-160 20 L-96 -22 L-32 20 L-32 -90 L-6 -124 L20 -90 L20 -10 L90 -50 L160 -10 L160 180 Z" />
    {[[-118, 60], [-74, 60], [-6, -50], [50, 40], [104, 40], [50, 100], [-100, 120]].map(([a, b], i) => <path key={i} d={`M${a} ${b + 36} v-24 a12 12 0 0 1 24 0 v24 Z`} fill="#ffd48a" stroke="none" />)}
  </g></Svg>
);

/** The imagined separation between the book and daily life. */
export const Gap = ({ f, d }: P) => {
  const k = ease(c(f, 0, d * 0.8));
  return (
    <>
      <Glow x={290 - 40 * k} y={1330} r={240} o={0.7} />
      <Book x={320 - 110 * k} y={1400} s={0.82} />
      <City x={750 + 60 * k} />
      <Svg><path d={`M540 ${1150 - 250 * k} l-22 90 26 60 -30 110 28 80 -18 120`} stroke="#9fb4d8" strokeWidth={6} fill="none" opacity={k * 0.8} /></Svg>
    </>
  );
};

/** Pages turning: the Quran's accounts of earlier nations (no figures are shown). */
export const Pages = ({ f }: P) => (
  <>
    <Glow x={540} y={1300} r={430} o={0.55} />
    <Book x={540} y={1350} s={1.35} />
    <Svg><g transform="translate(540 1350) scale(1.35)">
      {[0, 1, 2].map((i) => {
        const k = ((f + i * 22) % 66) / 66;
        const w = Math.cos(k * Math.PI);
        const lift = Math.sin(k * Math.PI);
        return <path key={i} d={`M0 4 C${60 * w} ${-30 - 70 * lift} ${150 * w} ${-40 - 90 * lift} ${200 * w} ${-18 - 50 * lift} L${188 * w} ${-160 - 50 * lift} C${130 * w} ${-184 - 70 * lift} ${52 * w} ${-170 - 50 * lift} 0 -150 Z`} fill="#fff6e2" stroke={GOLD} strokeWidth={3} opacity={0.92} />;
      })}
    </g></Svg>
    <Motes x={540} y={1250} w={600} h={520} f={f} />
  </>
);

/** A bridge of light joins the book and daily life. */
export const Bridge = ({ f, d }: P) => {
  const k = ease(c(f, 8, d * 0.65));
  return (
    <>
      <Book x={250} y={1400} s={0.82} />
      <City x={810} />
      <Glow x={250 + 590 * k} y={1400 - 330 * Math.sin(k * Math.PI) - 60} r={150} />
      <Svg>
        <path d="M250 1230 C380 850 700 850 840 1270" stroke={GOLD} strokeWidth={12} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} strokeLinecap="round" />
        <path d="M250 1230 C380 850 700 850 840 1270" stroke="#fff1cc" strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </Svg>
    </>
  );
};

/** Big problems have roots in how we picture things. */
export const Roots = ({ f, d }: P) => {
  const g = ease(c(f, 0, d * 0.35)), r = ease(c(f, d * 0.3, d * 0.85));
  const roots = ["M540 1330 C520 1420 420 1430 330 1560", "M540 1330 C560 1440 690 1450 770 1590", "M540 1330 C535 1430 555 1500 520 1650", "M480 1420 C440 1500 450 1560 400 1650", "M620 1435 C650 1510 630 1570 680 1660"];
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1330, width: 1080, height: 590, background: "linear-gradient(180deg,rgba(52,32,22,0.94),rgba(20,12,10,0.96))", borderTop: "6px solid #b79a68" }} />
      <Svg>
        <g stroke="#7b5236" strokeLinecap="round" fill="none">
          <path d="M540 1330 L540 1030" strokeWidth={34} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} />
          <path d="M540 1140 C500 1080 440 1060 410 990 M540 1100 C590 1040 640 1030 680 960" strokeWidth={14} opacity={g} />
        </g>
        {Array.from({ length: 260 }, (_, i) => {
          const a = i * 2.39996, rr = Math.sqrt((i + 0.5) / 260);
          const x = 540 + Math.cos(a) * rr * 250 + Math.sin(f / 28 + i) * 3, y = 955 + Math.sin(a) * rr * 165;
          return <path key={i} d="M-17 0 Q0 -11 17 0 Q0 11 -17 0 Z" transform={`translate(${x} ${y}) rotate(${(i * 47) % 180 - 90}) scale(${g})`} fill={["#2f6b4f", "#3d8260", "#24543f", "#57986f"][i % 4]} />;
        })}
        {roots.map((p, i) => <path key={i} d={p} stroke="#f0c877" strokeWidth={i < 3 ? 11 : 7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r} style={{ filter: "drop-shadow(0 0 9px rgba(255,210,130,0.9))" }} />)}
      </Svg>
    </>
  );
};

/** Wrong conceptions are clouds in front of the light; they part. */
export const Mist = ({ f, d }: P) => {
  const k = ease(c(f, d * 0.35, d * 0.95));
  return (
    <>
      <Glow x={540} y={1200} r={440} o={0.2 + 0.6 * k} />
      <Book x={540} y={1330} s={1.25} />
      <Svg>
        <defs><radialGradient id="veil"><stop offset="0%" stopColor="#8b95b4" stopOpacity={0.62} /><stop offset="60%" stopColor="#67708e" stopOpacity={0.32} /><stop offset="100%" stopColor="#57607a" stopOpacity={0} /></radialGradient></defs>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${540 + side * (110 + 560 * k)} 1140)`} opacity={c(f, 0, 14) * (1 - 0.6 * k)}>
            {[[0, 0, 210, 80], [-90, 85, 180, 60], [70, -70, 160, 58], [110, 60, 190, 66], [-60, -130, 130, 46]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x + Math.sin(f / (24 + i * 5) + i + side) * 22} cy={y} rx={rx} ry={ry} fill="url(#veil)" />)}
          </g>
        ))}
      </Svg>
    </>
  );
};

/** Putting it into practice: a lit path from the book into the courtyard. */
export const Path = ({ f, d }: P) => {
  const k = ease(c(f, 0, d * 0.5));
  const walk = c(f, d * 0.2, d);
  return (
    <>
      <Svg><path d="M430 1920 C560 1740 430 1600 520 1460 C590 1350 510 1250 540 1140" stroke="#ffd98e" strokeWidth={60} fill="none" strokeLinecap="round" opacity={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: "blur(8px)" }} />
        <path d="M430 1920 C560 1740 430 1600 520 1460 C590 1350 510 1250 540 1140" stroke="#fff1cc" strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </Svg>
      <Glow x={540} y={1120} r={300} o={0.7 * k} />
      <Figure x={480 + 70 * walk} y={1700 - 300 * walk} h={560 - 190 * walk} frame={f} walk={0.9} {...sage} />
    </>
  );
};

/** A book of method, not of information: loose fragments give way to one clear direction. */
export const Method = ({ f, d }: P) => {
  const gather = ease(c(f, d * 0.3, d * 0.75));
  return (
    <>
      <Glow x={540} y={1250} r={480} o={0.35 + 0.4 * gather} />
      <Svg>{Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const x = 540 + Math.cos(a) * (400 - 400 * gather), y = 1050 + Math.sin(a) * (290 - 290 * gather) + Math.sin(f / 12 + i) * 8;
        return <rect key={i} x={x - 30} y={y - 22} width={60} height={44} rx={6} fill="#cfd6e6" opacity={(1 - gather) * 0.8} transform={`rotate(${Math.sin(i * 9) * 30} ${x} ${y})`} />;
      })}</Svg>
      <div style={{ position: "absolute", left: 540 - 170, top: 760, opacity: gather }}><CompassMark size={340} needle={-90 * (1 - gather)} draw={gather} /></div>
      <Book x={540} y={1420} s={1.15} />
    </>
  );
};
