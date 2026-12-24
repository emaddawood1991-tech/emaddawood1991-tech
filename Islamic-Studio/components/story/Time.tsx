// "رحلة الزمن" (Episode 06). Symbols of time and patience only: no prophet is ever depicted,
// and no character stands for one. The single traveller is an ordinary viewer.
import React from "react";
import { interpolate, interpolateColors, random, spring } from "remotion";
import { Figure } from "./Figure";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a", IVORY = "#fff5dc";
const HERO = { robe: "#14503f", cloak: "#0a2b23" };
type P = { f: number; d: number };
const AR = (n: number | string) => String(n).replace(/\d/g, (x) => "٠١٢٣٤٥٦٧٨٩"[+x]);

const Svg = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }} width={1080} height={1920}>{children}</svg>;
const Glow = ({ x, y, r, o = 1, color = "#ffd48a" }: { x: number; y: number; r: number; o?: number; color?: string }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`, opacity: o, mixBlendMode: "screen" }} />
);
const Txt = ({ y, children, size = 56, color = IVORY, o = 1, x = 540, font = "'Amiri'" }: { y: number; children: React.ReactNode; size?: number; color?: string; o?: number; x?: number; font?: string }) => (
  <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", direction: "rtl", fontFamily: font, fontWeight: 700, fontSize: size, lineHeight: 1.6, color, opacity: o, textShadow: "0 3px 9px #000, 0 0 30px #000", whiteSpace: "pre-line" }}>{children}</div>
);
const Dust = ({ f, x, y, w, h, n = 40, o = 1 }: { f: number; x: number; y: number; w: number; h: number; n?: number; o?: number }) => (
  <Svg>{Array.from({ length: n }, (_, i) => { const q = ((f * 0.5 + i * 29) % 110) / 110; return <circle key={i} cx={x + random("dx" + i) * w + Math.sin(f / 20 + i) * 18} cy={y + h - q * h} r={2 + (i % 3)} fill="#ffe3a8" opacity={Math.sin(q * Math.PI) * o} />; })}</Svg>
);

/** Manuscript whose pages open and turn. Ornament only: never fake scripture. */
export const AnimatedManuscript = ({ f, x = 540, y = 1420, s = 1.6, open = 1, turning = true, blanks = false }: { f: number; x?: number; y?: number; s?: number; open?: number; turning?: boolean; blanks?: boolean }) => {
  const turn = turning ? (f % 40) / 40 : 0, a = Math.cos(turn * Math.PI), lift = Math.sin(turn * Math.PI);
  return (
    <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-150 20 H150 L112 62 H-112 Z M-76 62 H76 L92 190 H-92 Z M-130 190 H130 L144 214 H-144 Z" fill="#6d4326" stroke={GOLD} strokeWidth={3} />
      {[-1, 1].map((k) => (
        <g key={k} transform={`scale(${k * (0.12 + 0.88 * open)} 1)`}>
          <path d="M0 16 C60 -16 160 -26 232 -4 L220 -176 C146 -198 60 -184 0 -150 Z" fill="#f7edd6" stroke={GOLD} strokeWidth={4} />
          {[-134, -108, -82, -56, -30].map((l, i) => <path key={l} d={`M30 ${l + 8} Q104 ${l - 14} ${blanks && (i + (k > 0 ? 1 : 0)) % 2 ? 96 : 196} ${l}`} stroke="#b59d72" strokeWidth={5} fill="none" opacity={open} />)}
        </g>
      ))}
      {turn > 0 && open > 0.9 && <path d={`M0 16 C${60 * a} ${-16 - 90 * lift} ${160 * a} ${-26 - 100 * lift} ${232 * a} -4 L${220 * a} -176 C${110 * a} ${-198 - 20 * lift} 40 -184 0 -150 Z`} fill="#fff8e8" stroke={GOLD} strokeWidth={3} />}
    </g></Svg>
  );
};

/** 1 — a manuscript opens on a question. */
export const Question = ({ f, d }: P) => (
  <>
  <Txt y={450} size={62} color="#e9c277" o={c(f, 40, 62)}>٩٥٠ سنة من الصبر</Txt>
  <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.14 * ease(c(f, 0, d))})`, transformOrigin: "540px 1100px" }}>
    <Svg><path d="M720 160 L900 160 L560 1500 L260 1500 Z" fill="#ffe3a8" opacity={0.12 + 0.05 * Math.sin(f / 19)} /></Svg>
    <Glow x={540} y={1250} r={480} o={0.55} />
    <AnimatedManuscript f={f} open={ease(c(f, 0, 30))} />
    <Dust f={f} x={180} y={500} w={720} h={800} />
    <Txt y={620} size={84} color="#ffd98a" o={c(f, 10, 34)}>{"ماذا تعرف عن\nنوح عليه السلام؟"}</Txt>
  </div>
  </>
);

/** Brass astronomical clock: rings turning, sun and moon pointers. */
export const AntiqueAstronomicalClock = ({ f, x, y, r = 170, speed = 1 }: { f: number; x: number; y: number; r?: number; speed?: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="rgba(8,21,37,0.85)" stroke={GOLD} strokeWidth={10} />
    <g transform={`rotate(${f * 0.4 * speed})`}>{Array.from({ length: 36 }, (_, i) => <path key={i} d={`M0 ${-r + 12} v${i % 3 ? 12 : 24}`} stroke={GOLD} strokeWidth={4} transform={`rotate(${i * 10})`} />)}</g>
    <circle r={r * 0.62} fill="none" stroke={GOLD} strokeWidth={3} />
    <circle cx={r * 0.14} cy={-r * 0.1} r={r * 0.46} fill="none" stroke="#f1dfb4" strokeWidth={4} transform={`rotate(${-f * 0.9 * speed})`} />
    <g transform={`rotate(${f * 2.4 * speed})`}><path d={`M0 0 V${-r * 0.78}`} stroke="#f1dfb4" strokeWidth={7} /><circle cy={-r * 0.78} r={15} fill="#ffd98a" /></g>
    <g transform={`rotate(${f * 0.8 * speed + 140})`}><path d={`M0 0 V${-r * 0.55}`} stroke="#c4d8f0" strokeWidth={6} /><circle cy={-r * 0.55} r={11} fill="#dfe8ff" /></g>
    <circle r={16} fill={GOLD} />
  </g></Svg>
);

const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 14 } });
/** 2 — what is not known stays blank: map without a mark, undated line, turning instrument. */
export const Unknowns = ({ f, d }: P) => (
  <>
    <Svg><g transform="translate(320 800)" opacity={pop(f, 4)}>
      <path d="M-230 -130 L-80 -160 L80 -125 L230 -155 L230 140 L80 170 L-80 135 L-230 165 Z" fill="#e8d5ab" stroke="#8a6a35" strokeWidth={5} />
      <path d="M-80 -160 V135 M80 -125 V170" stroke="#b59d72" strokeWidth={3} />
      <path d="M-200 60 C-150 -20 -100 70 -40 10 C20 -50 80 80 200 -40" stroke="#a98d68" strokeWidth={4} fill="none" strokeDasharray="10 12" strokeDashoffset={-f} />
    </g></Svg>
    <AntiqueAstronomicalClock f={f} x={820} y={800} r={160} />
    <Svg><g opacity={pop(f, 20)}>
      <path d="M110 1180 H970" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${150 + i * 195} 1180)`}><circle r={16} fill="#081525" stroke={GOLD} strokeWidth={5} /><rect x={-48} y={34} width={96} height={48} rx={10} fill="none" stroke="#f1dfb4" strokeWidth={3} strokeDasharray="9 8" strokeDashoffset={-f / 2} /></g>)}
    </g></Svg>
    <AnimatedManuscript f={f} x={540} y={1760} s={0.75} blanks />
    <Txt y={1280} size={70} color="#ffd98a" o={c(f, d * 0.18, d * 0.26)}>في أي عصر عاش؟</Txt>
    <Txt y={1380} size={70} o={c(f, d * 0.42, d * 0.5)}>في أي بلد؟</Txt>
    <Txt y={1480} size={70} color="#ffd98a" o={c(f, d * 0.66, d * 0.74)}>كم كان عمره؟</Txt>
  </>
);

/** Much is left unrecorded: a turning clock over an open book with blank lines. */
export const Records = ({ f }: P) => (
  <>
    <AntiqueAstronomicalClock f={f} x={540} y={850} r={260} speed={2} />
    <AnimatedManuscript f={f} x={540} y={1520} s={1.3} blanks />
    <Dust f={f} x={200} y={700} w={680} h={800} n={30} />
  </>
);

/** Sand falling grain by grain; k 0..1 = how much has run. */
export const GoldenHourglass = ({ f, k, x = 540, y = 800, s = 0.85 }: { f: number; k: number; x?: number; y?: number; s?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-190 -300 H190 M-190 300 H190" stroke={GOLD} strokeWidth={34} strokeLinecap="round" />
    <path d="M-168 -282 V282 M168 -282 V282" stroke={GOLD} strokeWidth={9} />
    <path d="M-136 -280 C-136 -130 -13 -62 -13 0 C-13 62 -136 130 -136 280 H136 C136 130 13 62 13 0 C13 -62 136 -130 136 -280 Z" fill="rgba(190,220,240,0.16)" stroke="#f1dfb4" strokeWidth={5} />
    <path d={`M${-104 + 66 * k} ${-170 + 118 * k} Q0 ${-142 + 118 * k} ${104 - 66 * k} ${-170 + 118 * k} L9 -20 L-9 -20 Z`} fill="#e8c069" />
    <path d={`M-127 276 Q0 ${268 - 225 * k} 127 276 Z`} fill="#e8c069" />
    {Array.from({ length: 18 }, (_, i) => { const q = ((f * 2.2 + i * 5.6) % 100) / 100; return <circle key={i} cx={Math.sin(i * 7) * 4} cy={-18 + q * q * (272 - 210 * k)} r={4} fill="#ffe3a8" />; })}
  </g></Svg>
);

/** Large Arabic number with rising gold particles. */
export const GoldenYearCounter = ({ f, value, label, y, size = 190 }: { f: number; value: string; label?: string; y: number; size?: number }) => (
  <>
    <Glow x={540} y={y + size * 0.8} r={420} o={0.5} />
    <Txt y={y} size={size} color="#ffd98a" font="'Reem Kufi'">{AR(value)}</Txt>
    {label && <Txt y={y + size * 1.35} size={size * 0.42}>{label}</Txt>}
    <Dust f={f} x={240} y={y - 60} w={600} h={size * 1.8} n={34} o={0.8} />
  </>
);

/** 3 — a thousand, save fifty: nine hundred and fifty. */
export const Subtraction = ({ f, d }: P) => {
  const minus = c(f, d * 0.2, d * 0.28), join = ease(c(f, d * 0.4, d * 0.5));
  return (
    <>
      <GoldenHourglass f={f} k={c(f, 0, d)} y={780} s={0.72} />
      <div style={{ opacity: 1 - join }}><Txt y={1030} size={150} color="#ffd98a" font="'Reem Kufi'" o={c(f, 4, 18)}><span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{minus > 0 ? <>{AR(1000)}<span style={{ opacity: minus }}> − {AR(50)}</span></> : AR(1000)}</span></Txt></div>
      <div style={{ opacity: join, transform: `scale(${0.8 + 0.2 * join})`, transformOrigin: "540px 1160px" }}><GoldenYearCounter f={f} value="950" label="سنة" y={1000} size={170} /></div>
    </>
  );
};

/** Sky tint that runs through days and nights, with sun, moon phases and stars. */
export const DayNightCycle = ({ f, cycles, k }: { f: number; cycles: number; k: number }) => {
  const q = (k * cycles) % 1, a = q * Math.PI * 2 - Math.PI / 2;
  const sky = interpolateColors(q, [0, 0.2, 0.5, 0.75, 1], ["rgba(120,90,140,0.25)", "rgba(255,190,100,0.28)", "rgba(230,240,255,0.14)", "rgba(10,18,48,0.62)", "rgba(120,90,140,0.25)"]);
  const night = c(q, 0.55, 0.68) * (1 - c(q, 0.85, 0.97)), phase = ((k * cycles) % 8) / 8;
  const sunX = 540 - Math.cos(q * Math.PI * 1.6) * 520, sunY = 640 - Math.sin(q * Math.PI * 1.6) * 330;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: sky }} />
      {q < 0.62 && <Glow x={sunX} y={sunY} r={190} o={0.95} />}
      <Svg>
        {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(random("sx" + i) * 1200 + f * 0.6) % 1140 - 30} cy={60 + random("sy" + i) * 620} r={1.6 + (i % 3)} fill="#fff" opacity={night * (0.5 + 0.5 * Math.sin(f / 5 + i))} />)}
        {night > 0 && <g transform={`translate(${880 + Math.cos(a) * 60} 330)`} opacity={night}><circle r={46} fill="#f3ecd2" /><circle cx={(phase - 0.5) * 120} r={44} fill="#0d1836" /></g>}
      </Svg>
    </>
  );
};

/** Blossoms, sunlight, autumn leaves and winter rain in turn. season 0..4 (repeats). */
export const FourSeasonsTransition = ({ f, season }: { f: number; season: number }) => {
  const w = (i: number) => { const d = Math.abs(((season - i - 0.5 + 6) % 4) - 2); return Math.max(0, Math.min(1, 1.2 - d)); };
  return (
    <>
      {w(1) > 0 && <Glow x={830} y={420} r={520} o={0.7 * w(1)} />}
      <Svg>
        {Array.from({ length: 40 }, (_, i) => {
          const x = (random("fx" + i) * 1200 + Math.sin(f / 14 + i) * 40 + f * 1.2) % 1160 - 40, y = (random("fy" + i) * 1500 + f * (4 + (i % 4))) % 1500 + 150;
          return <g key={i}>
            {w(0) > 0 && <circle cx={x} cy={y} r={8} fill="#ffd9e2" opacity={0.9 * w(0)} />}
            {w(2) > 0 && <ellipse cx={x} cy={y} rx={13} ry={7} fill={i % 2 ? "#c7762c" : "#9a4a22"} opacity={w(2)} transform={`rotate(${f * 6 + i * 40} ${x} ${y})`} />}
          </g>;
        })}
        {w(3) > 0 && Array.from({ length: 80 }, (_, i) => { const y = (random("ry" + i) * 1900 + f * 40) % 1900; const x = random("rx" + i) * 1200 - y * 0.15; return <path key={"r" + i} d={`M${x} ${y} l-7 40`} stroke="#c4d8f0" strokeWidth={2} opacity={0.4 * w(3)} />; })}
      </Svg>
    </>
  );
};

/** Roots spreading beneath the ground. grow 0..1 */
export const AnimatedRoots = ({ x, y, grow, s = 1 }: { x: number; y: number; grow: number; s?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-520 0 Q0 -30 520 0 V300 H-520 Z" fill="#1c120c" opacity={0.88} />
    <path d="M-520 0 Q0 -30 520 0" stroke="#6b4a26" strokeWidth={8} fill="none" />
    {["M0 -6 C-20 60 -110 70 -170 120 S-330 150 -410 230", "M0 -6 C10 70 90 90 150 130 S320 170 430 220", "M-10 0 C-40 90 -20 150 -90 250", "M14 0 C50 100 30 180 110 270", "M-90 88 C-150 80 -240 90 -300 60", "M120 112 C190 100 260 110 340 70", "M0 30 V230"].map((p, i) => (
      <path key={i} d={p} stroke="#c9995a" strokeWidth={14 - i} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(Math.max(grow * 1.5 - i * 0.08, 0), 1)} />
    ))}
  </g></Svg>
);

type Limb = { d: string; w: number; level: number };
/** An olive tree that grows limb by limb; every leaf sways on its own. grow 0..1, wind 0..1 */
export const GrowingOliveTree = ({ f, grow, x, y, s = 1, wind = 0.15, tint = "#6f8f55" }: { f: number; grow: number; x: number; y: number; s?: number; wind?: number; tint?: string }) => {
  const limbs: Limb[] = [], leaves: { x: number; y: number; i: number; level: number }[] = [];
  let n = 0;
  const branch = (x0: number, y0: number, ang: number, len: number, w: number, level: number) => {
    const id = n++;
    const sway = Math.sin(f / 13 + id) * wind * level * 2.2 + wind * level * 5;
    const a = ang + sway;
    const x1 = x0 + Math.sin((a * Math.PI) / 180) * len, y1 = y0 - Math.cos((a * Math.PI) / 180) * len;
    limbs.push({ d: `M${x0} ${y0} Q${(x0 + x1) / 2 + (random("c" + id) - 0.5) * len * 0.5} ${(y0 + y1) / 2} ${x1} ${y1}`, w, level });
    if (level >= 2) for (let k = 0; k < 9; k++) leaves.push({ x: x1 + (random(`lx${id}-${k}`) - 0.5) * 120, y: y1 + (random(`ly${id}-${k}`) - 0.5) * 90, i: id * 10 + k, level });
    if (level < 4) for (let k = 0; k < 3; k++) branch(x1, y1, ang + (k - 1) * 36 + (random(`a${id}-${k}`) - 0.5) * 22, len * (0.68 + random(`l${id}-${k}`) * 0.12), w * 0.55, level + 1);
  };
  branch(0, 0, 0, 170, 52, 0);
  const size = 0.3 + 0.7 * grow;
  return (
    <Svg><g transform={`translate(${x} ${y}) scale(${s * size})`}>
      <path d="M-60 6 Q-26 -20 -24 -90 L24 -90 Q26 -20 62 6 Z" fill="#5a3a22" />
      {limbs.map((l, i) => { const k = Math.min(Math.max(grow * 6 - l.level, 0), 1); return k > 0 ? <path key={i} d={l.d} stroke={l.level < 2 ? "#5a3a22" : "#6b4a2c"} strokeWidth={l.w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /> : null; })}
      {leaves.map((p) => { const k = Math.min(Math.max(grow * 6 - p.level - 0.6, 0), 1); const rot = (p.i * 47) % 180 + Math.sin(f / (7 + (p.i % 5)) + p.i) * (6 + wind * 30); return k > 0 ? <ellipse key={p.i} cx={p.x} cy={p.y} rx={17 * k} ry={6.5 * k} fill={p.i % 3 === 0 ? "#9db27a" : p.i % 3 === 1 ? tint : "#4f6e3c"} transform={`rotate(${rot} ${p.x} ${p.y})`} /> : null; })}
    </g></Svg>
  );
};

/** 4 — waiting: days and nights pass over a small tree while someone ordinary grows weary. */
export const Waiting = ({ f, d }: P) => (
  <>
    <DayNightCycle f={f} cycles={3} k={f / d} />
    <GrowingOliveTree f={f} grow={0.22 + 0.3 * ease(f / d)} x={330} y={1640} />
    <Figure x={800} y={1720} h={600} frame={f} face={-1} bow={0.55 * ease(c(f, d * 0.3, d * 0.7))} lean={4 * c(f, d * 0.3, d * 0.7)} arm={0.35 * (1 - c(f, d * 0.2, d * 0.5))} turn={0.4 * Math.sin(f / 40)} {...HERO} />
  </>
);

/** A golden line that rescales: ten years fill it, then shrink to their true share of 950. */
export const HistoricalTimeline = ({ f, max, y }: { f: number; max: number; y: number }) => {
  const X0 = 960, W = 840, ten = (W * 10) / max, years = (W * 950) / max;
  return (
    <>
      <Svg>
        <path d={`M${X0} ${y} H${X0 - W}`} stroke="#fff5dc" strokeOpacity={0.18} strokeWidth={46} strokeLinecap="round" />
        <rect x={X0 - Math.min(years, W)} y={y - 23} width={Math.min(years, W)} height={46} rx={8} fill="#2f6d62" opacity={c(max, 60, 400)} />
        <rect x={X0 - ten} y={y - 23} width={ten} height={46} rx={Math.min(8, ten / 2)} fill="#ffd98a" />
        {max > 100 && Array.from({ length: 19 }, (_, i) => { const x = X0 - (W * (i + 1) * 50) / max; return x >= X0 - W - 1 ? <path key={i} d={`M${x} ${y + 34} v${i % 2 ? 26 : 16}`} stroke={GOLD} strokeWidth={4} opacity={c(max, 100, 300)} /> : null; })}
        <path d={`M${X0} ${y - 60} V${y + 60}`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${X0 - ten / 2} ${y - 34} V${y - 92}`} stroke="#ffd98a" strokeWidth={4} />
      </Svg>
      <Txt y={y - 196} x={Math.min(Math.max(X0 - ten / 2, 190), 910)} size={60} color="#ffd98a">{`${AR(10)} سنوات`}</Txt>
    </>
  );
};

/** 5 — ten years, then nine hundred and fifty. */
export const TenVersus950 = ({ f, d }: P) => {
  const k = ease(c(f, d * 0.45, d * 0.78));
  const max = 10 * Math.pow(95, k); // exponential zoom-out keeps the pull-back even
  return (
    <>
      <HistoricalTimeline f={f} max={max} y={1080} />
      <div style={{ opacity: c(k, 0.55, 1), transform: `scale(${0.7 + 0.3 * c(k, 0.55, 1)})`, transformOrigin: "540px 1350px" }}><GoldenYearCounter f={f} value="950" label="سنة" y={1180} size={200} /></div>
      <Glow x={540} y={1080} r={600} o={0.35 * k} />
    </>
  );
};

/** Centuries in one take: the tree matures through seasons, days and generations. */
export const PassageOfTime = ({ f, d }: P) => {
  const k = ease(f / d), years = k * 2;
  return (
    <>
      <DayNightCycle f={f} cycles={5} k={f / d} />
      <Svg>{[0, 1, 2].map((i) => { const h = 140 + 150 * Math.min(Math.max(k * 3 - i * 0.6, 0), 1); return <g key={i} opacity={0.85}><rect x={40 + i * 90 + (i === 2 ? 700 : 0)} y={1500 - h} width={84} height={h} fill="#3a2b35" /><path d={`M${40 + i * 90 + (i === 2 ? 700 : 0)} ${1500 - h} l42 -44 l42 44 Z`} fill="#6d3a2a" /></g>; })}</Svg>
      <GrowingOliveTree f={f} grow={0.45 + 0.55 * k} x={540} y={1570} s={1.15} wind={0.15} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const q = c(f, (i * d) / 9, (i * d) / 9 + d * 0.4); return q > 0 && q < 1 ? <Figure key={i} x={i % 2 ? -100 + 1280 * q : 1180 - 1280 * q} y={1580} h={190 + (i % 3) * 22} frame={f + i * 11} face={i % 2 ? 1 : -1} walk={1} swing robe={["#5a2f25", "#46294a", "#6e5226", "#1f3358"][i % 4]} cloak="#171018" opacity={Math.sin(q * Math.PI)} /> : null; })}
      <AnimatedRoots x={540} y={1580} grow={k} />
      <FourSeasonsTransition f={f} season={(years * 4) % 4} />
    </>
  );
};

/** Heavy clouds part and warm light returns. k 0 storm .. 1 calm */
export const RainToSunlight = ({ f, k }: { f: number; k: number }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "rgba(8,14,30,0.55)", opacity: 1 - k }} />
    <Glow x={760} y={560} r={620} o={k} />
    <Svg>
      {[-1, 1].map((side) => <g key={side} transform={`translate(${540 + side * (200 + 640 * k)} 300)`} opacity={0.85 * (1 - 0.8 * k)}>
        {[[0, 0, 360, 120], [side * -170, 80, 250, 90], [side * 200, -60, 270, 105]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx + Math.sin(f / 30 + i) * 22} cy={cy} rx={rx} ry={ry} fill="#141d33" />)}
      </g>)}
      {Array.from({ length: 110 }, (_, i) => { const y = (random("y" + i) * 1900 + f * 44) % 1900; return <path key={i} d={`M${random("x" + i) * 1300 - y * 0.2} ${y} l-10 48`} stroke="#c4d8f0" strokeWidth={2} opacity={0.4 * (1 - k)} />; })}
    </Svg>
  </>
);

/** A distant wooden vessel on the sea, seen from far away, with no one visible. */
const Sea = ({ f, calm, y = 1330 }: { f: number; calm: number; y?: number }) => {
  const rock = Math.sin(f / 11) * 7 * (1 - calm);
  const wave = (i: number) => `M-20 ${y + i * 75} ` + Array.from({ length: 12 }, (_, j) => `q50 ${(-20 + i * 2) * (1 - 0.7 * calm) * (j % 2 ? -1 : 1) + Math.sin(f / 9 + i + j) * 6 * (1 - calm)} 100 0`).join(" ") + " V1940 H-20 Z";
  return (
    <Svg>
      <path d={wave(0)} fill="#173a52" />
      <g transform={`translate(${760 - f * 0.55} ${y - 6 + rock}) rotate(${rock * 0.7}) scale(0.8)`}>
        <path d="M-110 -10 H112 Q92 46 40 48 H-52 Q-98 36 -110 -10 Z" fill="#4a2c18" stroke={GOLD} strokeWidth={3} />
        <path d="M-72 -10 V-44 H62 V-10 Z" fill="#5f3b22" stroke={GOLD} strokeWidth={2} />
        <path d="M-82 -44 L-4 -70 L74 -44 Z" fill="#3a2212" stroke={GOLD} strokeWidth={2} />
      </g>
      {[1, 2, 3, 4].map((i) => <path key={i} d={wave(i)} fill={["#12324a", "#0f2a40", "#0c2236", "#091b2c"][i - 1]} />)}
    </Svg>
  );
};

/** 7 — the old tree holds through the storm; far off, a vessel; then calm. */
export const Steadfast = ({ f, d }: P) => {
  const k = ease(c(f, d * 0.55, d * 0.9));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${interpolateColors(k, [0, 1], ["#0a1122", "#3c3a6a"])} 0%, ${interpolateColors(k, [0, 1], ["#2a3550", "#e59a6a"])} 48%, ${interpolateColors(k, [0, 1], ["#46526c", "#ffd99a"])} 60%, #173a52 60.1%)` }} />
      <RainToSunlight f={f} k={k} />
      <Svg><path d="M-20 1152 Q120 1090 250 1128 T470 1150 V1156 H-20 Z" fill="#0d1828" /></Svg>
      <Sea f={f} calm={k} y={1150} />
      <Svg><path d="M-20 1920 V1520 Q260 1380 520 1480 T1100 1600 V1920 Z" fill="#1d2b22" /></Svg>
      <GrowingOliveTree f={f} grow={1} x={300} y={1480} s={0.95} wind={1 - 0.85 * k} />
      <AnimatedRoots x={300} y={1490} grow={1} s={0.75} />
      <Txt y={1730} size={66} color="#ffd98a" o={c(f, d * 0.5, d * 0.62)}>الثبات رغم طول الطريق</Txt>
      <Txt y={1690} size={28} color="#7fe0d4" font="'Cairo'" o={c(f, d * 0.5, d * 0.62)}>وقفة للتأمل</Txt>
    </>
  );
};

/** A seed planted, watered and slowly sprouting. grow 0..1 */
export const GrowingSeed = ({ f, x, y, grow, water = 0 }: { f: number; x: number; y: number; grow: number; water?: number }) => {
  const h = 220 * grow;
  return (
    <Svg><g transform={`translate(${x} ${y})`}>
      <path d="M-150 30 Q0 -44 150 30 Z" fill="#3a2417" stroke="#8a6030" strokeWidth={4} />
      <ellipse cy={2} rx={14} ry={10} fill="#d8b36a" opacity={1 - c(grow, 0, 0.2)} />
      {grow > 0 && <>
        <path d={`M0 -4 Q${Math.sin(f / 18) * 8} ${-h / 2} 0 ${-h}`} stroke="#7fae5a" strokeWidth={8} fill="none" strokeLinecap="round" />
        {[0.45, 0.72, 1].map((t, i) => { const k = c(grow, t * 0.6, t * 0.6 + 0.35); return [-1, 1].map((s) => <ellipse key={s + "" + i} cx={s * 30 * k} cy={-h * t - 8} rx={34 * k} ry={13 * k} fill={i % 2 ? "#9dc072" : "#7fae5a"} transform={`rotate(${s * (-24 + Math.sin(f / 11 + i) * 6)} ${s * 30 * k} ${-h * t - 8})`} />); })}
      </>}
      {water > 0 && Array.from({ length: 12 }, (_, i) => { const q = ((f * 1.6 + i * 8) % 40) / 40; return <circle key={"w" + i} cx={118 - 106 * q + Math.sin(i * 5) * 9} cy={-170 + 170 * q * q} r={5} fill="#9fd4ff" opacity={water * (1 - q * 0.3)} />; })}
      {water > 0 && <g transform="translate(160 -190) rotate(-28)" opacity={water}><path d="M-34 -26 H34 L44 46 H-44 Z" fill="#a9803c" stroke="#f1dfb4" strokeWidth={3} /><path d="M-36 0 L-86 -20" stroke="#a9803c" strokeWidth={13} /><path d="M34 -10 C78 -10 78 40 40 36" fill="none" stroke="#a9803c" strokeWidth={9} /></g>}
    </g></Svg>
  );
};

/** 8 — plant, water, protect; one walks away; the other keeps doing good. */
export const Planting = ({ f, d }: P) => {
  const away = c(f, d * 0.4, d * 0.85), water = c(f, d * 0.1, d * 0.18) * (1 - c(f, d * 0.42, d * 0.48));
  return (
    <>
      <GrowingSeed f={f} x={390} y={1660} grow={0.14 * c(f, d * 0.72, d)} water={water} />
      <Figure x={660} y={1700} h={580} frame={f} face={-1} sit bow={0.3} arm={0.75 * water + 0.3 * c(f, d * 0.5, d * 0.6)} turn={-0.5 * c(f, d * 0.45, d * 0.52) * (1 - c(f, d * 0.6, d * 0.68))} {...HERO} />
      {away < 1 && <Figure x={850 + 380 * away} y={1520} h={420} frame={f} face={1} walk={away > 0 ? 1 : 0} swing robe="#46294a" cloak="#251527" opacity={1 - c(away, 0.7, 1)} />}
      <Txt y={1000} size={28} color="#7fe0d4" font="'Cairo'" o={c(f, d * 0.55, d * 0.66)}>وقفة للتأمل</Txt>
      <Txt y={1050} size={76} o={c(f, d * 0.55, d * 0.66)}>{"عليك أن تذكّر\nوالهداية بيد الله"}</Txt>
    </>
  );
};

/** 9 — the seed grows as light crosses the courtyard. */
export const Growth = ({ f, d }: P) => (
  <>
    <Svg><path d={`M${-300 + 900 * (f / d)} 0 h200 l-420 1920 h-200 Z`} fill="#ffe3a8" opacity={0.14} /></Svg>
    <Glow x={390} y={1500} r={360} o={0.4 + 0.3 * c(f, 0, d)} />
    <GrowingSeed f={f} x={390} y={1700} grow={0.14 + 0.86 * ease(c(f, 0, d * 0.9))} />
    <Figure x={730} y={1720} h={520} frame={f} face={-1} sit arm={0.2} {...HERO} />
    <Dust f={f} x={150} y={1200} w={780} h={500} n={26} o={0.8} />
  </>
);
