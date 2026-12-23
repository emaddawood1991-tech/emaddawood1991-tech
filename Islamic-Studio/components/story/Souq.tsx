// Scenes for "مثقف السوق" (Episode 03). No sacred figures or unseen events are depicted.
import React from "react";
import { interpolate, random, spring } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a";
const sage = { robe: "#173f39", cloak: "#0c2523" }, clay = { robe: "#5a2f25", cloak: "#2c1613" }, navy = { robe: "#1f3358", cloak: "#111f38" }, ochre = { robe: "#6e5226", cloak: "#382a12" }, plum = { robe: "#46294a", cloak: "#251527" };
type P = { f: number; d: number };
const G = 1600; // ground line

const Glow = ({ x, y, r, o = 1 }: { x: number; y: number; r: number; o?: number }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, #ffd48a 0%, #ffd48a55 30%, transparent 70%)", opacity: o, mixBlendMode: "screen" }} />
);
const Svg = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }} width={1080} height={1920}>{children}</svg>;
const Label = ({ x, y, children, size = 40, color = "#fff5dc", o = 1 }: { x: number; y: number; children: string; size?: number; color?: string; o?: number }) => (
  <div style={{ position: "absolute", left: x - 260, width: 520, top: y, textAlign: "center", direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: size, color, opacity: o, textShadow: "0 3px 8px #000, 0 0 18px #000" }}>{children}</div>
);

/** Balance scale: a damped swing towards `tilt` degrees (positive lowers the right pan). */
const Scale = ({ x, y, s = 1, f, tilt, left, right }: { x: number; y: number; s?: number; f: number; tilt: number; left?: string; right?: string }) => {
  const a = (tilt * Math.PI) / 180, L = 250;
  const ends = [-1, 1].map((side) => [side * L * Math.cos(a), side * L * Math.sin(a)]);
  return (
    <>
      <Svg><g transform={`translate(${x} ${y}) scale(${s})`} stroke={GOLD} fill="none" strokeLinecap="round">
        <path d="M0 -20 L0 300 M-90 310 L90 310 M-50 292 L50 292" strokeWidth={14} />
        <circle cy={-34} r={16} strokeWidth={7} />
        <path d={`M${ends[0][0]} ${ends[0][1]} L${ends[1][0]} ${ends[1][1]}`} strokeWidth={12} />
        {ends.map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(f / 17 + i * 2) * 2.5})`}>
            <path d="M0 0 L-82 150 M0 0 L82 150 M0 0 L0 150" strokeWidth={3} />
            <path d="M-96 150 L96 150 Q64 196 0 196 Q-64 196 -96 150 Z" fill="#a9803c" strokeWidth={4} />
          </g>
        ))}
      </g></Svg>
      {left && <Label x={x + ends[0][0] * s} y={y + (ends[0][1] + 204) * s}>{left}</Label>}
      {right && <Label x={x + ends[1][0] * s} y={y + (ends[1][1] + 204) * s}>{right}</Label>}
    </>
  );
};

const Stall = ({ x = 540, y = 1330, w = 720, morph = 0 }: { x?: number; y?: number; w?: number; morph?: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 2} 0 L${w / 2} 0 L${w / 2 - 24 - 60 * morph} 270 L${-w / 2 + 24 + 60 * morph} 270 Z`} fill="#5a361e" stroke={GOLD} strokeWidth={4} />
    <rect x={-w / 2 - 20} y={-26} width={w + 40} height={32} rx={8} fill="#7a4c2a" stroke={GOLD} strokeWidth={3} />
    {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${i * (w / 5.4) - 44} 220 V96 C${i * (w / 5.4) - 44} 40 ${i * (w / 5.4) + 44} 40 ${i * (w / 5.4) + 44} 96 V220 Z`} fill="#3a2212" stroke={GOLD} strokeWidth={2.5} opacity={1 - morph * 0.7} />)}
  </g></Svg>
);

const Vase = ({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0 C-70 -30 -62 -100 -20 -120 L-16 -150 L-30 -164 L30 -164 L16 -150 L20 -120 C62 -100 70 -30 22 0 Z" fill={color} stroke={GOLD} strokeWidth={4} /><path d="M-52 -64 Q0 -44 52 -64" stroke={GOLD} strokeWidth={3} fill="none" /></g></Svg>
);
const Pen = ({ x, y, rot, s = 1 }: { x: number; y: number; rot: number; s?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-7} y={-190} width={14} height={190} rx={6} fill="#c99a55" stroke="#5a361e" strokeWidth={3} /><path d="M-7 -190 L0 -224 L7 -190 Z" fill="#1c1410" /><path d="M-7 -150 H7 M-7 -60 H7" stroke="#5a361e" strokeWidth={3} /></g></Svg>
);
const Coin = ({ x, y, spin }: { x: number; y: number; spin: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}><ellipse rx={28 * Math.max(Math.abs(Math.cos(spin)), 0.18)} ry={28} fill="#e8c069" stroke="#8a6a2a" strokeWidth={4} /></g></Svg>
);
const Book = ({ x, y, w = 190, color = "#22504a", rot = 0, o = 1 }: { x: number; y: number; w?: number; color?: string; rot?: number; o?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}><rect x={-w / 2} y={-44} width={w} height={44} rx={8} fill={color} stroke={GOLD} strokeWidth={3} /><rect x={-w / 2 + 12} y={-36} width={w - 24} height={10} fill="#f1e4c6" /></g></Svg>
);
/** An open manuscript; `open` 0..1. Ornament only, no writing. */
const Manuscript = ({ x, y, s = 1, open = 1, turn = 0 }: { x: number; y: number; s?: number; open?: number; turn?: number }) => (
  <Svg><g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k * (0.15 + 0.85 * open)} 1)`}><path d="M0 6 C50 -22 130 -30 190 -12 L180 -150 C120 -168 50 -156 0 -128 Z" fill="#f7edd6" stroke={GOLD} strokeWidth={4} />{[-112, -90, -68, -46].map((l) => <path key={l} d={`M28 ${l + 6} Q90 ${l - 12} 158 ${l}`} stroke="#b59d72" strokeWidth={4} fill="none" opacity={open} />)}</g>)}
    {turn > 0 && <path d={`M0 6 C${50 * Math.cos(turn * Math.PI)} ${-22 - 70 * Math.sin(turn * Math.PI)} ${130 * Math.cos(turn * Math.PI)} ${-30 - 80 * Math.sin(turn * Math.PI)} ${190 * Math.cos(turn * Math.PI)} -12 L${180 * Math.cos(turn * Math.PI)} -150 C${90 * Math.cos(turn * Math.PI)} -170 30 -160 0 -128 Z`} fill="#fff8e8" stroke={GOLD} strokeWidth={3} />}
  </g></Svg>
);
const Stand = ({ x, y }: { x: number; y: number }) => (
  <Svg><g transform={`translate(${x} ${y})`}><path d="M-120 0 H120 L84 40 H-84 Z M-56 40 H56 L70 190 H-70 Z M-104 190 H104 L114 214 H-114 Z" fill="#6d4326" stroke={GOLD} strokeWidth={3} /></g></Svg>
);

/** 1 — merchant behind his stall; the balance weighs "what pleases" against "what benefits". */
export const Hook = ({ f }: P) => {
  const grow = spring({ frame: f - 4, fps: 30, config: { damping: 14 } });
  const tilt = -17 * spring({ frame: f - 40, fps: 30, config: { damping: 6, stiffness: 40 } });
  return (
    <>
      <Figure x={540} y={1470} h={600} frame={f} arm={0.35 + 0.12 * Math.sin(f / 13)} arm2={0.3 * c(f, 60, 90)} turn={Math.sin(f / 31) * 0.8} {...ochre} />
      <Stall y={1350} />
      {[-250, -150, 190, 260].map((dx, i) => <Vase key={dx} x={540 + dx} y={1324} s={0.55 + (i % 2) * 0.12} color={["#1f5a5c", "#8c2f2b", "#3c4a7a", "#b8862f"][i]} />)}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * grow})`, transformOrigin: "540px 660px", opacity: grow }}>
        <Scale x={540} y={560} s={0.95} f={f} tilt={tilt} left="ما يعجب الناس" right="ما ينفع الناس" />
      </div>
      <Label x={540} y={1700} size={84} color="#e9c277" o={c(f, 20, 40)}>مثقف السوق</Label>
    </>
  );
};

const Walker = ({ from, to, a, b, f, h = 500, col = navy }: { from: number; to: number; a: number; b: number; f: number; h?: number; col?: typeof navy }) => {
  const k = c(f, a, b), moving = k > 0 && k < 1 ? 1 : 0;
  return <Figure x={from + (to - from) * k} y={G + 110} h={h} frame={f + from} face={to > from ? 1 : -1} walk={moving} swing arm={moving ? 0 : 0.45} turn={moving ? 0 : Math.sin((f + from) / 22) * 0.6} {...col} />;
};

/** 2 — one product draws a crowd; the merchant brings it to the front. */
export const Merchant = ({ f, d }: P) => {
  const front = ease(c(f, d * 0.62, d * 0.82));
  const popular = { x: 340 + 200 * front, y: 1260 + 90 * front, s: 1 + 0.45 * front };
  return (
    <>
      <Figure x={640 - 150 * ease(c(f, d * 0.5, d * 0.62))} y={1420} h={560} frame={f} face={-1} arm={0.8 * c(f, d * 0.55, d * 0.65) + 0.1 * Math.sin(f / 9)} turn={c(f, d * 0.3, d * 0.45) - 2 * c(f, d * 0.5, d * 0.58) * c(f, 0, 1)} {...ochre} />
      <Stall y={1290} w={780} />
      <Vase x={760} y={1262} s={0.85} color="#3c4a7a" />
      <Glow x={popular.x} y={popular.y - 80} r={190} o={0.55} />
      <Vase x={popular.x} y={popular.y} s={popular.s} color="#a8322d" />
      <Walker from={-160} to={170} a={10} b={d * 0.32} f={f} col={navy} />
      <Walker from={-300} to={300} a={25} b={d * 0.48} f={f} h={540} col={clay} />
      <Walker from={-460} to={60} a={50} b={d * 0.6} f={f} h={460} col={plum} />
      <Walker from={1240} to={940} a={d * 0.2} b={d * 0.45} f={f} h={480} col={sage} />
    </>
  );
};

/** 3 — pens, timepieces and coins: what sells. */
export const Sells = ({ f, d }: P) => {
  const pens = c(f, 0, 12), glass = c(f, d * 0.22, d * 0.3), coins = d * 0.45;
  return (
    <>
      <Stall y={1420} w={900} />
      <Svg><path d="M225 1394 L255 1270 H345 L375 1394 Z" fill="#1f5a5c" stroke={GOLD} strokeWidth={4} opacity={pens} /></Svg>
      {[-28, -12, 4, 18, 32].map((r, i) => <Pen key={r} x={300 + r} y={1290 - 140 * (1 - spring({ frame: f - i * 4, fps: 30, config: { damping: 11 } }))} rot={r * 0.8} />)}
      <Svg><g transform="translate(540 1394)" opacity={glass}>
        <path d="M-70 0 H70 M-70 -230 H70" stroke={GOLD} strokeWidth={16} />
        <path d="M-56 -222 C-56 -150 -6 -135 -6 -115 C-6 -95 -56 -80 -56 -8 H56 C56 -80 6 -95 6 -115 C6 -135 56 -150 56 -222 Z" fill="rgba(200,225,235,0.25)" stroke={GOLD} strokeWidth={4} />
        <path d={`M-40 ${-190 + 60 * c(f, d * 0.3, d)} L40 ${-190 + 60 * c(f, d * 0.3, d)} L4 -128 L-4 -128 Z`} fill="#e8c069" />
        <path d={`M-52 -10 L0 ${-20 - 60 * c(f, d * 0.3, d)} L52 -10 Z`} fill="#e8c069" />
        <path d="M0 -115 V-20" stroke="#e8c069" strokeWidth={3} strokeDasharray="6 8" strokeDashoffset={-f * 3} />
      </g></Svg>
      {Array.from({ length: 14 }, (_, i) => {
        const t = (f - coins - i * 4.5) / 30;
        if (t <= 0) return null;
        const rest = 1380 - (i % 7) * 15, x = 790 + Math.floor(i / 7) * 74;
        const fall = 760 + 0.5 * 2600 * t * t, hit = Math.sqrt((2 * (rest - 760)) / 2600);
        const y = t < hit ? fall : rest - Math.abs(Math.sin((t - hit) * 16)) * 46 * Math.exp(-(t - hit) * 7);
        return <Coin key={i} x={x} y={y} spin={t < hit ? t * 14 + i : 1.45} />;
      })}
      <Figure x={120} y={G + 170} h={620} frame={f} arm={0.9 * c(f, d * 0.1, d * 0.25)} turn={0.6} {...navy} />
      <Figure x={975} y={G + 170} h={600} frame={f + 9} face={-1} arm={0.8 * c(f, d * 0.6, d * 0.75)} {...clay} />
    </>
  );
};

/** 4 — the counter becomes a writing desk; goods become books. */
export const Transform = ({ f, d }: P) => {
  const m = ease(c(f, d * 0.12, d * 0.5));
  return (
    <>
      <Figure x={540} y={1430} h={620} frame={f} sit arm={0.5 * m} turn={Math.sin(f / 26) * m} bow={0.15 * m} {...sage} />
      <Stall y={1380} w={800 - 120 * m} morph={m} />
      {[-250, -130, 210].map((dx, i) => <div key={dx} style={{ position: "absolute", inset: 0, opacity: 1 - m, transform: `translateY(${-80 * m}px)` }}><Vase x={540 + dx} y={1354} s={0.6} color={["#8c2f2b", "#1f5a5c", "#b8862f"][i]} /></div>)}
      {[0, 1, 2].map((i) => <Book key={i} x={300 + i * 6} y={1354 - i * 46 - 200 * (1 - ease(c(f, d * 0.25 + i * 6, d * 0.5 + i * 6)))} color={["#22504a", "#7a2e24", "#2f3f66"][i]} o={c(f, d * 0.25 + i * 6, d * 0.35 + i * 6)} />)}
      <div style={{ position: "absolute", inset: 0, opacity: m }}><Manuscript x={560} y={1350} s={0.75} /></div>
      <Scale x={860} y={1070 + 40 * m} s={0.55} f={f} tilt={-12} />
      {[[-40, navy], [90, clay], [990, plum], [1120, ochre]].map(([x, col], i) => <Walker key={i} from={(x as number) < 540 ? (x as number) - 300 : (x as number) + 300} to={(x as number) + ((x as number) < 540 ? 70 : -70)} a={d * 0.5 + i * 7} b={d * 0.82 + i * 7} f={f} h={430} col={col as typeof navy} />)}
    </>
  );
};

/** 5 — writing for attention: books multiply, framed audiences gather. */
export const Popularity = ({ f, d }: P) => (
  <>
    {[[170, 760], [910, 820], [200, 1080], [890, 1120]].map(([x, y], i) => {
      const k = spring({ frame: f - 20 - i * 18, fps: 30, config: { damping: 12 } });
      return (
        <Svg key={i}><g transform={`translate(${x} ${y + Math.sin(f / 19 + i) * 8}) scale(${k})`}>
          <path d="M-110 110 V-20 C-130 -70 -80 -120 0 -124 C80 -120 130 -70 110 -20 V110 Z" fill="rgba(8,21,37,0.85)" stroke={GOLD} strokeWidth={5} />
          {[-60, -10, 40].map((dx, j) => <g key={j} transform={`translate(${dx + 10} ${56 + (j % 2) * 8 + Math.abs(Math.sin(f / 8 + i + j)) * -6})`}><circle r={17} fill="#efe3c6" /><path d="M-28 48 C-28 8 28 8 28 48 Z" fill={["#8c2f2b", "#1f5a5c", "#3c4a7a"][j]} /></g>)}
          {[0, 1, 2].map((j) => { const q = ((f + j * 17 + i * 9) % 50) / 50; return <circle key={j} cx={-50 + j * 50} cy={-10 - q * 90} r={7} fill="#ffd98e" opacity={(1 - q) * c(f, d * 0.3, d * 0.45)} />; })}
        </g></Svg>
      );
    })}
    <Figure x={540} y={1440} h={640} frame={f} sit bow={0.45} arm={0.6 + 0.14 * Math.sin(f / 3.2)} {...sage} />
    <Stall y={1390} w={700} morph={1} />
    <Manuscript x={520} y={1360} s={0.8} turn={(f % 52) / 52} />
    <Pen x={650 + Math.sin(f / 3.2) * 18} y={1318 + Math.cos(f / 2.1) * 5} rot={38} s={0.55} />
    {Array.from({ length: 9 }, (_, i) => {
      const side = i % 2 ? 1 : -1, level = Math.floor(i / 2), at = 14 + i * (d / 13);
      const k = spring({ frame: f - at, fps: 30, config: { damping: 9 } });
      return f > at ? <Book key={i} x={540 + side * 290 + Math.sin(i * 5) * 10} y={1620 - level * 46 - 260 * (1 - k)} color={["#22504a", "#7a2e24", "#2f3f66", "#8a6a2a"][i % 4]} rot={Math.sin(i * 7) * 4} /> : null;
    })}
  </>
);

/** 6a — the pull of the mysterious: manuscripts, questions, a closed gate. */
export const Mystery = ({ f, d }: P) => (
  <>
    <Svg><g transform="translate(540 1010)" opacity={c(f, 0, 25)}>
      <path d="M-190 330 V-40 C-240 -150 -120 -270 0 -280 C120 -270 240 -150 190 -40 V330 Z" fill="#0b1220" stroke={GOLD} strokeWidth={7} />
      <path d="M0 -276 V330" stroke={GOLD} strokeWidth={4} />
      {[-130, -70, 70, 130].map((x) => [0, 80, 160, 240].map((y) => <circle key={x + "-" + y} cx={x} cy={y} r={9} fill="#a9803c" />))}
      <path d="M-4 -270 V330" stroke="#ffd98e" strokeWidth={3 + 5 * Math.sin(f / 9) ** 2} opacity={c(f, d * 0.4, d * 0.7)} />
    </g></Svg>
    {Array.from({ length: 7 }, (_, i) => {
      const k = ((f + i * 23) % 90) / 90;
      return <Label key={i} x={200 + ((i * 263) % 700)} y={1150 - 420 * k} size={60 + (i % 3) * 26} color="#e9c277" o={Math.sin(k * Math.PI) * c(f, 15, 45)}>؟</Label>;
    })}
    <Stall y={1490} w={760} morph={1} />
    <Manuscript x={350} y={1455} s={0.85} open={ease(c(f, 8, 40))} />
    <Manuscript x={730} y={1455} s={0.85} open={ease(c(f, 28, 62))} turn={(f % 60) / 60} />
  </>
);

/** 6b — a map, a glass, and people gathering around a storyteller. */
export const Storyteller = ({ f, d }: P) => {
  const gx = 540 + Math.sin(f / 24) * 150, gy = 830 + Math.cos(f / 31) * 70;
  return (
    <>
      <Svg><g transform="translate(540 850)" opacity={c(f, 0, 20)}>
        <path d="M-300 -170 L-100 -200 L100 -165 L300 -195 L300 170 L100 200 L-100 165 L-300 195 Z" fill="#e8d5ab" stroke="#8a6a35" strokeWidth={5} />
        <path d="M-100 -200 V165 M100 -165 V200" stroke="#b59d72" strokeWidth={3} />
        <path d="M-240 60 C-170 -60 -90 90 0 10 C80 -60 160 40 240 -90" stroke="#7a2e24" strokeWidth={6} fill="none" strokeDasharray="16 14" strokeDashoffset={-f} />
        {[[-200, -80], [-40, 90], [150, 80], [210, -110]].map(([x, y]) => <path key={x} d={`M${x - 26} ${y + 20} L${x} ${y - 24} L${x + 26} ${y + 20} Z`} fill="#a98d68" />)}
      </g></Svg>
      <Svg><g transform={`translate(${gx} ${gy})`} opacity={c(f, 15, 30)}><circle r={96} fill="rgba(220,240,255,0.18)" stroke={GOLD} strokeWidth={14} /><path d="M68 68 L170 170" stroke="#8a5f36" strokeWidth={28} strokeLinecap="round" /><path d="M-60 -30 A68 68 0 0 1 -20 -62" stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} /></g></Svg>
      <Figure x={540} y={1560} h={600} frame={f} arm={0.9 + 0.3 * Math.sin(f / 8)} arm2={0.5 + 0.35 * Math.sin(f / 11)} turn={Math.sin(f / 17)} {...plum} />
      <Walker from={-200} to={170} a={0} b={d * 0.4} f={f} col={navy} />
      <Walker from={-420} to={300} a={8} b={d * 0.6} f={f} h={440} col={clay} />
      <Walker from={1280} to={900} a={4} b={d * 0.45} f={f} col={ochre} />
      <Walker from={1500} to={770} a={14} b={d * 0.7} f={f} h={440} col={sage} />
    </>
  );
};

/** 7 — the crowd follows the sensational tale; the valuable book is left alone. */
export const Neglected = ({ f, d }: P) => {
  const k = ease(c(f, d * 0.2, d));
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.35 * k}) translate(${90 * k}px, 0)`, transformOrigin: "260px 1350px" }}>
      <Figure x={900} y={1520} h={520} frame={f} face={-1} arm={1 + 0.3 * Math.sin(f / 7)} arm2={0.5} {...plum} />
      {[[640, navy, 470], [735, clay, 500], [1010, ochre, 450]].map(([x, col, h], i) => <Walker key={i} from={(x as number) - 380 * (i < 2 ? 1 : -1)} to={x as number} a={i * 8} b={d * 0.55 + i * 8} f={f} h={h as number} col={col as typeof navy} />)}
      <Glow x={240} y={1260} r={300} o={0.35 + 0.55 * k} />
      <Stand x={240} y={1350} />
      <Manuscript x={240} y={1345} s={0.95} />
      {Array.from({ length: 16 }, (_, i) => { const q = ((f * 0.8 + i * 31) % 100) / 100; return <Svg key={i}><circle cx={140 + ((i * 47) % 210)} cy={1240 - q * 380} r={3 + (i % 3)} fill="#ffe3a8" opacity={Math.sin(q * Math.PI) * k} /></Svg>; })}
    </div>
  );
};

/** 8 — the verdict, then one person turns from the crowd and opens the book. */
export const Message = ({ f, d }: P) => {
  const leave = ease(c(f, d * 0.48, d * 0.72)), open = ease(c(f, d * 0.72, d * 0.9));
  const tilt = -18 + 36 * spring({ frame: f - 6, fps: 30, config: { damping: 7, stiffness: 36 } });
  const x = 780 - 330 * leave;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.75 * leave }}>
        {[[880, plum, 480], [990, clay, 440]].map(([px, col, h], i) => <Figure key={i} x={px as number} y={1560} h={h as number} frame={f + i * 13} face={1} turn={0.5} {...(col as typeof navy)} />)}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - c(f, d * 0.55, d * 0.7) }}><Scale x={540} y={640} s={0.9} f={f} tilt={tilt} left="ما يعجب" right="ما ينفع" /></div>
      <Figure x={x} y={G + 30} h={600} frame={f} face={-1} walk={leave > 0 && leave < 1 ? 1 : 0} swing arm={0.75 * open} arm2={0.3 * open} turn={-c(f, d * 0.3, d * 0.45) * (1 - leave)} bow={0.25 * open} {...sage} />
      <Glow x={230} y={1250} r={320} o={0.35 + 0.5 * open} />
      <Stand x={230} y={1350} />
      <Manuscript x={230} y={1345} s={0.95} open={open} />
    </>
  );
};

/** 9 — the compass finds its direction behind the closing question. */
export const Reflect = ({ f }: P) => {
  const s = spring({ frame: f - 6, fps: 30, config: { damping: 7, stiffness: 34, mass: 1.1 } });
  return (
    <>
      <Glow x={540} y={760} r={420} o={0.45} />
      <div style={{ position: "absolute", left: 540 - 190, top: 440 }}><CompassMark size={380} needle={-140 * (1 - s)} draw={c(f, 0, 30)} /></div>
    </>
  );
};
