// Scenes for "How do you spend your time?" Symbolic faceless characters only; wrongdoing is never depicted,
// only suggested by coloured light, closed doors and broken shapes.
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Figure } from "./Figure";
import { Glow, Svg, NaturalHandGestures } from "./Hall";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a", IVORY = "#f1e4c2", STONE = "#8a6f4c", DARK = "#0a1222";
const useScene = () => ({ f: useCurrentFrame(), d: useVideoConfig().durationInFrames });
const sage = { robe: "#14584a", cloak: "#0b332b" }, clay = { robe: "#6a3a2c", cloak: "#331a15" },
  night = { robe: "#24426e", cloak: "#122440" }, plum = { robe: "#4a2b55", cloak: "#26152e" }, sand = { robe: "#d9cdb0", cloak: "#8d7c58" };
const LOOKS = [night, clay, plum, sage];
const GROUND = 1640;

const Motes = ({ n = 26, color = "#ffe2ad" }: { n?: number; color?: string }) => {
  const f = useCurrentFrame();
  return <Svg>{Array.from({ length: n }, (_, i) => <circle key={i} cx={(random("wx" + i) * 1180 - 50 + f * (0.3 + random("ws" + i))) % 1180} cy={650 + random("wy" + i) * 1100 - f * 0.5 * random("wv" + i)} r={2 + random("wr" + i) * 3} fill={color} opacity={0.25 + 0.3 * Math.sin(f / 9 + i)} />)}</Svg>;
};
/** Horseshoe arch outline, feet at y + h. */
const arch = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y + h} L${x - w / 2} ${y + w * 0.55} C${x - w * 0.68} ${y + w * 0.2} ${x - w * 0.36} ${y} ${x} ${y - w * 0.06} C${x + w * 0.36} ${y} ${x + w * 0.68} ${y + w * 0.2} ${x + w / 2} ${y + w * 0.55} L${x + w / 2} ${y + h} Z`;

const Gear = ({ x, y, r, teeth, a, o = 1 }: { x: number; y: number; r: number; teeth: number; a: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={o}>
    <g fill="#9c7a3c">{Array.from({ length: teeth }, (_, i) => <rect key={i} x={-9} y={-r - 16} width={18} height={24} rx={3} transform={`rotate(${(i * 360) / teeth})`} />)}</g>
    <circle r={r} fill="#8a6a35" stroke="#f4d998" strokeWidth={5} />
    <circle r={r * 0.68} fill="#1b1a22" />
    {[0, 60, 120].map((d) => <rect key={d} x={-r * 0.7} y={-10} width={r * 1.4} height={20} rx={9} fill="#b08c4a" transform={`rotate(${d})`} />)}
    <circle r={r * 0.16} fill="#f4d998" />
  </g>
);
const ClockFace = ({ r, minutes }: { r: number; minutes: number }) => (
  <g>
    <circle r={r + 26} fill="#8a6a35" />
    <circle r={r} fill="#f6ecd0" stroke="#f4d998" strokeWidth={8} />
    <circle r={r * 0.9} fill="none" stroke="#8a6a35" strokeWidth={3} />
    {Array.from({ length: 60 }, (_, i) => <line key={i} y1={-r * 0.9} y2={-r * (i % 5 ? 0.85 : 0.76)} stroke="#4a3a22" strokeWidth={i % 5 ? 2 : 9} transform={`rotate(${i * 6})`} />)}
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${-r * 0.48} L${r * 0.07} ${-r * 0.36} L0 ${-r * 0.24} L${-r * 0.07} ${-r * 0.36} Z`} fill="#14584a" opacity={0.75} transform={`rotate(${i * 45})`} />)}
    <line y2={-r * 0.52} stroke="#1b1a22" strokeWidth={20} strokeLinecap="round" transform={`rotate(${-3 - minutes * 0.08})`} />
    <line y2={-r * 0.74} stroke="#8d2f24" strokeWidth={11} strokeLinecap="round" transform={`rotate(${-minutes * 6})`} />
    <circle r={22} fill="#8a6a35" stroke="#f4d998" strokeWidth={6} />
  </g>
);

/** Through the gears to the face nearing midnight, then out to the tower above the lit city. */
export const ClockTower = () => {
  const { f, d } = useScene();
  const through = ease(c(f, 0, d * 0.34)), reveal = ease(c(f, d * 0.5, d * 0.95));
  const scale = 1.5 - 0.35 * ease(c(f, 0, d * 0.5)) - 0.75 * reveal;
  const cy = 1150 - 140 * reveal;
  const minutes = 6 - 5 * ease(c(f, 0, d));
  return (
    <>
      <Glow x={540} y={cy} r={620} o={0.9} />
      <Svg>
        {/* city below the tower */}
        <g opacity={reveal} transform={`translate(0 ${260 * (1 - reveal)})`}>
          {Array.from({ length: 24 }, (_, i) => {
            const x = i * 50 - 60, h = 150 + random("bh" + i) * 260;
            return <g key={i}>
              <rect x={x} y={1920 - h} width={66} height={h} fill={i % 2 ? "#101a30" : "#152142"} />
              {i % 5 === 0 && <path d={`M${x} ${1920 - h} Q${x + 33} ${1920 - h - 66} ${x + 66} ${1920 - h} Z`} fill="#14483f" />}
              {Array.from({ length: Math.floor(h / 62) }, (_, j) => <path key={j} d={arch(x + 33, 1920 - h + 26 + j * 56, 20, 30)} fill="#ffcf7a" opacity={random(`w${i}${j}`) > 0.45 ? 0.9 : 0.12} />)}
            </g>;
          })}
        </g>
        <g opacity={c(f, d * 0.4, d * 0.6)}>
          <rect x={540 - 150} y={cy - 200} width={300} height={1100} fill={STONE} stroke={GOLD} strokeWidth={4} />
          {[260, 420, 580].map((y) => <path key={y} d={arch(540, cy + y, 110, 120)} fill="#ffcf7a" opacity={0.8} />)}
          <path d={`M340 ${cy - 250} L540 ${cy - 430} L740 ${cy - 250} Z`} fill="#14483f" stroke={GOLD} strokeWidth={4} />
          <rect x={360} y={cy - 250} width={360} height={60} fill="#b08c5e" />
        </g>
        <g transform={`translate(540 ${cy}) scale(${scale})`}><ClockFace r={330} minutes={minutes} /></g>
        {/* the mechanism in front, parting as the camera passes through */}
        <g opacity={1 - c(f, d * 0.22, d * 0.36)} transform={`translate(540 1150) scale(${1 + through * 2.6}) translate(-540 -1150)`}>
          <Gear x={150} y={880} r={230} teeth={22} a={f * 2.4} />
          <Gear x={900} y={1030} r={180} teeth={18} a={-f * 3.1} />
          <Gear x={300} y={1520} r={280} teeth={26} a={-f * 1.9} />
          <Gear x={860} y={1580} r={220} teeth={20} a={f * 2.6} />
        </g>
      </Svg>
      <Motes />
    </>
  );
};

/** Walkers heading different ways, then the camera passes under a great arch after some of them. */
export const Gathering = () => {
  const { f, d } = useScene();
  const k = c(f, 0, d), zoom = 1 + 0.5 * ease(c(f, d * 0.45, d));
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * k})`, transformOrigin: "540px 1300px" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const dir = i % 2 ? -1 : 1, row = i % 3;
          const x = ((random("gx" + i) * 1300 + dir * f * (2 + row) + 2600) % 1300) - 110;
          return <Figure key={i} x={x} y={1400 + row * 170} h={270 + row * 80} frame={f + i * 11} face={dir as 1 | -1} walk={1} swing {...LOOKS[i % 4]} />;
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "540px 1350px" }}>
        <Svg>
          <path d={`M-200 600 H1280 V2000 H-200 Z ${arch(540, 700, 820, 1400)}`} fillRule="evenodd" fill="#1a1a2e" opacity={0.96} />
          <path d={arch(540, 700, 820, 1400)} fill="none" stroke={GOLD} strokeWidth={10} />
          <path d={arch(540, 670, 880, 1400)} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.6} />
          {[60, 1020].map((x) => <g key={x}><line x1={x} y1={700} x2={x} y2={900} stroke={GOLD} strokeWidth={4} /><path d={`M${x - 34} 900 h68 l-12 90 h-44 Z`} fill="#ffcf7a" opacity={0.85 + 0.15 * Math.sin(f / 7 + x)} /></g>)}
        </Svg>
      </div>
    </>
  );
};

/** Gatherings, only suggested: crowded lattice windows whose coloured light keeps changing, beside a quiet one. */
export const Rooms = () => {
  const { f, d } = useScene();
  const hues = ["#c2386b", "#7b3fd0", "#2f74d0", "#c2386b"];
  const phase = (f / 14) % 3, i0 = Math.floor(phase), mix = phase - i0;
  const color = mix < 0.5 ? hues[i0] : hues[i0 + 1];
  const Win = ({ x, y, w, h, seed, on }: { x: number; y: number; w: number; h: number; seed: number; on: number }) => (
    <g opacity={on}>
      <path d={arch(x, y, w, h)} fill={color} opacity={0.75 + 0.2 * Math.sin(f / 4 + seed)} />
      <clipPath id={`win${seed}`}><path d={arch(x, y, w, h)} /></clipPath>
      <g clipPath={`url(#win${seed})`} fill="#120a1e">
        {Array.from({ length: 6 }, (_, i) => { const px = x - w / 2 + 30 + i * (w / 6), py = y + h - 90 + Math.sin(f / 5 + i + seed) * 16; return <g key={i}><ellipse cx={px} cy={py - 70} rx={24} ry={28} /><path d={`M${px - 44} ${py + 140} Q${px} ${py - 90} ${px + 44} ${py + 140} Z`} /></g>; })}
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x - w / 2 + (i * w) / 8} y1={y - 40} x2={x - w / 2 + (i * w) / 8} y2={y + h} stroke="#2a1830" strokeWidth={5} />)}
        {Array.from({ length: 9 }, (_, i) => <line key={"h" + i} x1={x - w / 2} y1={y + (i * h) / 8} x2={x + w / 2} y2={y + (i * h) / 8} stroke="#2a1830" strokeWidth={5} />)}
      </g>
      <path d={arch(x, y, w, h)} fill="none" stroke={GOLD} strokeWidth={8} />
    </g>
  );
  return (
    <>
      <AbsoluteFill style={{ background: color, opacity: 0.14, mixBlendMode: "screen" }} />
      <Svg>
        <Win x={290} y={800} w={400} h={720} seed={1} on={c(f, 0, 14)} />
        <Win x={800} y={880} w={380} h={640} seed={2} on={c(f, d * 0.3, d * 0.42)} />
        {/* sound spilling out into the night */}
        {[0, 1, 2].map((i) => <path key={i} d={Array.from({ length: 24 }, (_, j) => `${j ? "L" : "M"}${80 + j * 40} ${1610 + i * 55 + Math.sin(j / 1.4 + f / 4 + i) * (26 - i * 6) * c(f, 20, 60)}`).join(" ")} fill="none" stroke={color} strokeWidth={5} opacity={0.7 - i * 0.18} />)}
      </Svg>
    </>
  );
};

/** Going out for leisure, then everyone mixing in a crowded square. */
export const Outing = () => {
  const { f, d } = useScene();
  const crowd = c(f, d * 0.45, d * 0.6);
  return (
    <>
      <Svg>
        {[140, 940].map((x) => <g key={x}><rect x={x - 16} y={1150} width={32} height={480} fill="#3a2a1a" />{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={x + Math.cos(i * 2.4) * 120 * random("tr" + i)} cy={1080 + Math.sin(i * 1.7) * 120} rx={60} ry={36} fill={i % 2 ? "#14483f" : "#1c5c48"} />)}</g>)}
      </Svg>
      {[0, 1, 2].map((i) => <Figure key={i} x={-60 + f * 4.2 + i * 170} y={GROUND} h={470 - i * 30} frame={f + i * 9} walk={1} swing {...LOOKS[i]} />)}
      {Array.from({ length: 9 }, (_, i) => {
        const dir = i % 2 ? -1 : 1;
        return <Figure key={"c" + i} x={540 + Math.sin(f / 16 + i * 2.1) * (140 + i * 38) * dir} y={1450 + (i % 3) * 120} h={330 + (i % 3) * 60} frame={f + i * 7} face={Math.cos(f / 16 + i * 2.1) * dir > 0 ? 1 : -1} walk={1} swing opacity={crowd} {...LOOKS[(i + 1) % 4]} />;
      })}
      <Motes />
    </>
  );
};

/** Two people speaking; dark broken shapes come out and dissolve. No words are ever written. */
export const HarmfulWords = () => {
  const { f, d } = useScene();
  return (
    <>
      <Glow x={540} y={1250} r={480} o={0.5} />
      <Figure x={230} y={GROUND} h={640} frame={f} {...NaturalHandGestures(f, 0, c(f, 4, 18), 1.4)} {...plum} />
      <Figure x={850} y={GROUND} h={640} frame={f + 17} face={-1} {...NaturalHandGestures(f, 3, c(f, 12, 28), 1.4)} {...clay} />
      <Svg>
        {Array.from({ length: 34 }, (_, i) => {
          const from = i % 2 ? 800 : 280, dir = i % 2 ? -1 : 1;
          const k = ((f * 1.1 + i * 9) % 70) / 70;
          const x = from + dir * k * (150 + random("sx" + i) * 260), y = 1130 - k * (120 + random("sy" + i) * 340) + Math.sin(f / 6 + i) * 14;
          return <path key={i} d="M-30 -8 L-8 -22 L26 -14 L12 2 L30 20 L-6 14 L-24 24 Z" transform={`translate(${x} ${y}) rotate(${f * (i % 3) + i * 40}) scale(${(0.5 + k) * (0.6 + random("sr" + i))})`} fill={i % 3 ? "#1b1024" : "#4a1c2c"} stroke="#a0525e" strokeWidth={2} opacity={c(f, 6, 20) * (1 - k) * (1 - c(f, d - 14, d))} />;
        })}
      </Svg>
    </>
  );
};

const Hourglass = ({ x, y, k, f }: { x: number; y: number; k: number; f: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-150 -330 H150 M-150 330 H150" stroke={GOLD} strokeWidth={44} strokeLinecap="round" />
    {[-132, 132].map((s) => <line key={s} x1={s} y1={-310} x2={s} y2={310} stroke="#8a6a35" strokeWidth={16} />)}
    <path d="M-108 -306 C-108 -130 -16 -60 -16 0 C-16 60 -108 130 -108 306 H108 C108 130 16 60 16 0 C16 -60 108 -130 108 -306 Z" fill="#bfe8e2" opacity={0.18} stroke="#f4d998" strokeWidth={6} />
    <path d={`M${-90 + 60 * k} ${-190 + 130 * k} Q0 ${-160 + 130 * k} ${90 - 60 * k} ${-190 + 130 * k} L12 -8 H-12 Z`} fill="#e9c277" opacity={0.95} />
    <path d={`M-104 302 Q0 ${260 - 190 * k} 104 302 Z`} fill="#e9c277" />
    <line y1={-4} y2={296 - 120 * k} stroke="#ffe3a8" strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 6} />
  </g>
);

/** The wise choice: a thoughtful figure by an hourglass; its gold becomes a path to the mosque. */
export const WiseChoice = () => {
  const { f, d } = useScene();
  const orbit = Math.sin((f / d - 0.5) * 1.6), path = ease(c(f, d * 0.45, d * 0.85));
  return (
    <>
      <Glow x={740} y={1330} r={460} />
      <Svg>
        <g transform={`translate(${-orbit * 40} 0)`} opacity={path}>
          <path d={arch(300, 800, 250, 320)} fill="#123b35" stroke={GOLD} strokeWidth={7} />
          <path d="M150 800 Q300 640 450 800 Z M120 1120 V760 M120 760 q-18 -50 0 -90 q18 40 0 90" fill="#14584a" stroke={GOLD} strokeWidth={6} />
          <path d={arch(300, 930, 90, 190)} fill="#ffdc8a" opacity={0.9} />
          <path d="M700 1680 C420 1600 560 1330 300 1130" fill="none" stroke="#ffe3a8" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - path} opacity={0.85} />
          {Array.from({ length: 30 }, (_, i) => { const t = ((i / 30 + f / 160) % 1) * path; const u = 1 - t; const x = u * u * u * 700 + 3 * u * u * t * 420 + 3 * u * t * t * 560 + t * t * t * 300, y = u * u * u * 1680 + 3 * u * u * t * 1600 + 3 * u * t * t * 1330 + t * t * t * 1130; return <circle key={i} cx={x + Math.sin(i * 5) * 26} cy={y + Math.cos(i * 3 + f / 9) * 14} r={3 + (i % 4)} fill="#fff1cc" />; })}
        </g>
        <Hourglass x={760 + orbit * 46} y={1330} k={c(f, 0, d)} f={f} />
      </Svg>
      <Figure x={380 - orbit * 60} y={GROUND + 60} h={660} frame={f} bow={0.25} arm={0.35 * c(f, 20, 50)} turn={-0.6 + 1.2 * c(f, 0, d)} {...sand} />
      <Motes />
    </>
  );
};

/** A city of lit windows, each with someone busy; a clock's shadow sweeps the walls. */
export const Windows = () => {
  const { f, d } = useScene();
  const a = (f / d) * 300;
  return (
    <>
      <Svg>
        <g transform={`translate(0 ${60 - 120 * (f / d)})`}>
          <rect x={60} y={720} width={960} height={1300} fill="#2a2338" stroke={GOLD} strokeWidth={4} />
          {Array.from({ length: 20 }, (_, i) => {
            const x = 190 + (i % 4) * 233, y = 780 + Math.floor(i / 4) * 230;
            const lit = c(f, random("on" + i) * d * 0.5, random("on" + i) * d * 0.5 + 8);
            return <g key={i}>
              <path d={arch(x, y, 140, 180)} fill="#0d1426" />
              <path d={arch(x, y, 140, 180)} fill={["#ffcf7a", "#e8a35c", "#c98be0", "#7ab8e8"][i % 4]} opacity={lit * 0.85} />
              <g fill="#140f22" opacity={lit}>
                <ellipse cx={x - 20 + Math.sin(f / 9 + i) * 8} cy={y + 92} rx={17} ry={20} /><path d={`M${x - 52} ${y + 180} Q${x - 20} ${y + 74} ${x + 12} ${y + 180} Z`} />
                {i % 3 === 0 ? <rect x={x + 20} y={y + 112} width={40} height={30} rx={3} /> : i % 3 === 1 ? <path d={`M${x + 24} ${y + 150} h30 l-4 -26 h-22 Z`} /> : <rect x={x + 30} y={y + 104} width={16} height={34} rx={4} />}
              </g>
              <path d={arch(x, y, 140, 180)} fill="none" stroke={GOLD} strokeWidth={4} />
            </g>;
          })}
        </g>
        <g transform="translate(540 1300)" opacity={0.3 * c(f, 10, 40)} stroke="#04060e" fill="none" strokeLinecap="round">
          <circle r={440} strokeWidth={34} />
          <line y2={-280} strokeWidth={44} transform={`rotate(${a / 12})`} />
          <line y2={-400} strokeWidth={24} transform={`rotate(${a})`} />
        </g>
      </Svg>
    </>
  );
};

/** A late evening at a café: two seated figures, steaming cups, the clock running on the wall. */
export const Cafe = () => {
  const { f, d } = useScene();
  return (
    <>
      <Glow x={540} y={1250} r={520} />
      <Svg>
        <g transform="translate(540 860)"><ClockFace r={120} minutes={(f / d) * 90} /></g>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 120} 620 h120 v60 q-60 50 -120 0 Z`} fill={i % 2 ? "#6a2f2a" : "#e8dcc0"} opacity={0.92} />)}
      </Svg>
      <Figure x={230} y={GROUND} h={640} frame={f} sit {...NaturalHandGestures(f, 0, 1)} {...sage} />
      <Figure x={850} y={GROUND} h={640} frame={f + 21} face={-1} sit arm={0.5 + 0.2 * Math.sin(f / 13)} {...night} />
      <Svg>
        <ellipse cx={540} cy={1480} rx={190} ry={34} fill="#7a5a34" stroke={GOLD} strokeWidth={4} />
        <rect x={524} y={1490} width={32} height={170} fill="#5a3820" />
        {[480, 600].map((x) => <g key={x}><path d={`M${x - 30} 1420 h60 l-10 58 h-40 Z`} fill={IVORY} />{[0, 1].map((j) => <path key={j} d={`M${x - 8 + j * 16} 1406 q${18 * Math.sin(f / 8 + j)} -36 0 -70 q${-18 * Math.sin(f / 8 + j)} -30 0 -64`} stroke="#fff5dc" strokeWidth={5} fill="none" opacity={0.4} strokeLinecap="round" />)}</g>)}
      </Svg>
    </>
  );
};

/** Sitting back before the screen, legs crossed, a drink in hand, while the clock keeps moving. */
export const Screen = () => {
  const { f, d } = useScene();
  const bars = ["#4f7fd0", "#c2386b", "#e8a35c", "#4fb8ad"];
  const ch = Math.floor(f / 22) % 4;
  return (
    <>
      <Glow x={800} y={1180} r={480} o={0.55 + 0.25 * Math.sin(f / 5)} />
      <Svg>
        <g transform="translate(250 880)" opacity={0.85}><ClockFace r={130} minutes={(f / d) * 150} /></g>
        <rect x={650} y={980} width={380} height={300} rx={20} fill="#10182c" stroke="#8a6a35" strokeWidth={12} />
        {[0, 1, 2, 3, 4].map((i) => { const h = 60 + 150 * random(`b${ch}${i}${Math.floor(f / 7)}`); return <rect key={i} x={685 + i * 66} y={1250 - h} width={44} height={h} fill={bars[(ch + i) % 4]} />; })}
        <path d="M660 1210 L380 1330 V1560 L660 1260 Z" fill={bars[ch]} opacity={0.13} />
        <rect x={780} y={1280} width={120} height={360} fill="#4a3018" />
        {/* armchair */}
        <path d="M60 1260 Q60 1180 140 1180 Q200 1180 200 1270 V1480 H470 Q540 1480 540 1550 V1640 H60 Z" fill="#6a2430" stroke={GOLD} strokeWidth={5} />
      </Svg>
      <Figure x={300} y={GROUND - 20} h={660} frame={f} sit lean={-9} arm={0.55 + 0.35 * Math.max(0, Math.sin(f / 19))} turn={0.2} {...sand} />
      <Svg>
        {/* one leg over the other, and the cup in his hand */}
        <path d={`M330 1500 L450 ${1470 + Math.sin(f / 15) * 6} L520 ${1590 + Math.sin(f / 15) * 10}`} fill="none" stroke="#d9cdb0" strokeWidth={48} strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={530} cy={1605 + Math.sin(f / 15) * 10} rx={34} ry={15} fill="#08101c" />
        <path d={`M${452} ${1310 - 70 * Math.max(0, Math.sin(f / 19))} h46 l-8 70 h-30 Z`} fill="#8d2f24" stroke={GOLD} strokeWidth={3} />
      </Svg>
    </>
  );
};

/** Degrees of heedlessness: the steps darken as they climb; one figure calls others from the top. */
export const Steps = () => {
  const { f, d } = useScene();
  const call = c(f, d * 0.4, d * 0.55);
  return (
    <>
      <Svg>
        {[0, 1, 2].map((i) => <g key={i} opacity={c(f, i * d * 0.14, i * d * 0.14 + 12)}><rect x={80 + i * 320} y={1560 - i * 190} width={300} height={400 + i * 190} fill={["#8a6a35", "#7a3a2c", "#4a1426"][i]} stroke={GOLD} strokeWidth={4} /></g>)}
        {call > 0 && [0, 1, 2].map((i) => { const k = ((f + i * 14) % 42) / 42; return <circle key={i} cx={870} cy={950} r={70 + k * 420} fill="none" stroke="#c2386b" strokeWidth={8 * (1 - k)} opacity={(1 - k) * call} />; })}
      </Svg>
      <Figure x={230} y={1560} h={380} frame={f} bow={0.3} {...sand} />
      <Figure x={550} y={1370} h={400} frame={f + 9} opacity={c(f, d * 0.14, d * 0.2)} {...clay} />
      <Figure x={870} y={1180} h={430} frame={f + 18} face={-1} arm={1.3 * call + 0.15 * Math.sin(f / 4) * call} arm2={0.7 * call} opacity={c(f, d * 0.28, d * 0.34)} {...plum} />
      {[0, 1, 2].map((i) => <Figure key={i} x={-80 + Math.min(f * 3.2, 520) - i * 130 + 120} y={1840} h={300} frame={f + i * 12} walk={f < 165 ? 1 : 0} swing={f < 165} opacity={call} {...LOOKS[i]} />)}
    </>
  );
};

/** A quiet turn: an arch opens onto a garden with emerald and golden light. */
export const Garden = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 0, d));
  return (
    <>
      <Glow x={540} y={1200} r={640} o={k} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 68%, rgba(52,190,150,0.28), rgba(52,190,150,0) 55%)", mixBlendMode: "screen", opacity: k }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.75 * k})`, transformOrigin: "540px 1330px" }}>
        <Svg>
          <path d={`M-300 560 H1380 V2100 H-300 Z ${arch(540, 720, 720, 1400)}`} fillRule="evenodd" fill="#0b2a26" opacity={0.95 * (1 - c(f, d * 0.75, d))} />
          <path d={arch(540, 720, 720, 1400)} fill="none" stroke={GOLD} strokeWidth={10} opacity={1 - c(f, d * 0.75, d)} />
        </Svg>
      </div>
      <Motes n={40} />
    </>
  );
};

/** The closing reminder: a figure walks to the lit mosque past a fountain; the view rises to the sky. */
export const Mosque = () => {
  const { f, d } = useScene();
  const rise = ease(c(f, d * 0.3, d));
  const walk = c(f, 0, d * 0.85);
  return (
    <>
      <Glow x={540} y={1250 + rise * 160} r={640} />
      <AbsoluteFill style={{ transform: `translateY(${rise * 170}px)` }}>
        <Svg>
          {[150, 930].map((x) => <g key={x}><rect x={x - 42} y={640} width={84} height={900} fill="#b08c5e" stroke={GOLD} strokeWidth={4} /><rect x={x - 62} y={760} width={124} height={34} fill="#d8b36a" /><path d={`M${x - 50} 640 Q${x - 66} 560 ${x} 520 Q${x + 66} 560 ${x + 50} 640 Z`} fill="#14584a" stroke={GOLD} strokeWidth={4} /><path d={arch(x, 660, 44, 80)} fill="#ffdc8a" /></g>)}
          <path d="M300 1010 Q290 780 540 700 Q790 780 780 1010 Z" fill="#14584a" stroke={GOLD} strokeWidth={6} />
          <path d="M540 700 V630 M522 612 a22 22 0 1 0 30 -26" stroke={GOLD} strokeWidth={8} fill="none" />
          <rect x={220} y={1000} width={640} height={540} fill="#c6a574" stroke={GOLD} strokeWidth={6} />
          {[330, 750].map((x) => <g key={x}><path d={arch(x, 1180, 130, 360)} fill="#ffd98a" opacity={0.85 + 0.1 * Math.sin(f / 9 + x)} /><path d={arch(x, 1180, 130, 360)} fill="none" stroke="#14584a" strokeWidth={10} /></g>)}
          <path d={arch(540, 1100, 240, 440)} fill="#ffe4a8" /><path d={arch(540, 1100, 240, 440)} fill="none" stroke="#14584a" strokeWidth={16} />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${236 + i * 51} 1030 l18 18 l-18 18 l-18 -18 Z`} fill="#14584a" />)}
          <path d="M360 1920 L470 1540 H610 L720 1920 Z" fill="#e8dcc0" opacity={0.55} />
        </Svg>
        <Figure x={720 - 180 * walk} y={1800 - 230 * walk} h={470 - 200 * walk} frame={f} face={-1} walk={walk < 1 ? 1 : 0} swing={walk < 1} {...sand} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise * 260}px)` }}>
        <Svg>
          <ellipse cx={200} cy={1790} rx={260} ry={54} fill="#d9cdb0" /><ellipse cx={200} cy={1778} rx={225} ry={40} fill="#2f7f86" />
          {[-90, -40, 0, 40, 90].map((x, i) => <path key={x} d={`M200 1660 Q${200 + x * 0.7} ${1540 - (i === 2 ? 60 : 0)} ${200 + x * 1.7} 1772`} stroke="#d6f6f2" strokeWidth={5} fill="none" strokeDasharray="18 12" strokeDashoffset={-f * 4} opacity={0.85} />)}
          <rect x={184} y={1650} width={32} height={130} fill="#c6a574" />
        </Svg>
      </div>
      <Motes />
    </>
  );
};
