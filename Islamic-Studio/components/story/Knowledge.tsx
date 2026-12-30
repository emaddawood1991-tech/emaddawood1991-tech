// Scenes for the House of Knowledge. Symbolic faceless characters; no named or historical person is portrayed.
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";
import { AfternoonShadows, Desk, Glow, Label, Manuscript, ManuscriptPageTurn, NaturalHandGestures, Svg } from "./Hall";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a", IVORY = "#f1e4c2", PAGE = "#b89657", INK = "#4a3a22";
const useScene = () => ({ f: useCurrentFrame(), d: useVideoConfig().durationInFrames });

/** A: burgundy, prestige. B: emerald, responsibility. */
const A = { robe: "#5c1c2b", cloak: "#33101a" };
const B = { robe: "#14584a", cloak: "#0b332b" };
const townsfolk = [{ robe: "#24426e", cloak: "#122440" }, { robe: "#6a4a2a", cloak: "#342414" }, { robe: "#4a2b55", cloak: "#26152e" }, { robe: "#3d5560", cloak: "#1f2e36" }];

const Motes = ({ n = 30 }: { n?: number }) => {
  const f = useCurrentFrame();
  return <Svg>{Array.from({ length: n }, (_, i) => <circle key={i} cx={(random("mx" + i) * 1180 - 50 + f * (0.3 + random("ms" + i))) % 1180} cy={600 + random("my" + i) * 1150 - f * 0.4 * random("mv" + i)} r={2 + random("mr" + i) * 3} fill="#ffe2ad" opacity={0.25 + 0.3 * Math.sin(f / 9 + i)} />)}</Svg>;
};
/** Branches and leaves swaying in the near foreground, for depth. */
const Foreground = () => {
  const { f, d } = useScene();
  return (
    <Svg>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s < 0 ? -30 + (f / d) * -50 : 1110 + (f / d) * 50} 760) scale(${s < 0 ? 1 : -1} 1) rotate(${Math.sin(f / 24 + s) * 3})`}>
          {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={20 + random(`lx${s}${i}`) * 110} cy={random(`ly${s}${i}`) * 420 - 210} rx={44} ry={17} fill="#0b2418" opacity={0.92} transform={`rotate(${random(`lr${s}${i}`) * 140 - 70 + Math.sin(f / 13 + i) * 5})`} />)}
        </g>
      ))}
    </Svg>
  );
};

/** A standing figure that walks from `from` to `x` with a real stride, then stays and gestures. */
const Walker = ({ from, x, y, h, at = [0, 36], face, look, talk = 0, seed = 0, ...p }: { from: number; x: number; y: number; h: number; at?: number[]; face?: 1 | -1; look: { robe: string; cloak: string }; talk?: number; seed?: number; arm?: number; bow?: number; lean?: number; opacity?: number }) => {
  const f = useCurrentFrame();
  const k = c(f, at[0], at[1]);
  const moving = k > 0 && k < 1 && Math.abs(from - x) > 4 ? 1 : 0;
  const g = talk ? NaturalHandGestures(f, seed, talk * c(f, at[1], at[1] + 10)) : {};
  return <Figure x={from + (x - from) * k} y={y} h={h} frame={f + seed * 13} face={face ?? (x >= from ? 1 : -1)} walk={moving} swing={!!moving} {...g} {...p} {...look} />;
};

// ---------------------------------------------------------------- instruments
export const GoldenAstrolabe = ({ x, y, r, spin }: { x: number; y: number; r: number; spin: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 300})`} fill="none" stroke={GOLD} strokeLinecap="round">
    <circle r={300} strokeWidth={22} fill="#0b1426" fillOpacity={0.55} />
    <circle r={272} strokeWidth={3} />
    {Array.from({ length: 72 }, (_, i) => <line key={i} y1={-272} y2={i % 6 ? -256 : -238} strokeWidth={i % 6 ? 2 : 5} transform={`rotate(${i * 5})`} />)}
    <g transform={`rotate(${spin})`}>
      <circle cy={-48} r={172} strokeWidth={9} />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`rotate(${i * 60})`}><path d="M0 0 Q60 -90 16 -228" strokeWidth={6} /><path d="M16 -228 l18 26 l-30 2 Z" fill="#f4d998" stroke="none" /></g>)}
    </g>
    <g transform={`rotate(${-spin * 1.7})`}><path d="M-262 0 L262 0" strokeWidth={14} stroke="#f4d998" /><path d="M262 0 l-30 -16 v32 Z M-262 0 l30 -16 v32 Z" fill="#f4d998" stroke="none" /></g>
    <circle r={24} fill="#f4d998" />
    <path d="M-40 -300 Q0 -372 40 -300" strokeWidth={16} /><circle cy={-362} r={24} strokeWidth={10} />
  </g>
);
/** Extreme close-up that pulls back through the instrument to reveal the university. */
export const Astrolabe = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 6, d));
  return <><Glow x={540} y={1220} r={560} o={1 - k * 0.6} /><Svg><g opacity={1 - c(f, d - 12, d + 6)}><GoldenAstrolabe x={540} y={1220} r={500 - 190 * k + 1100 * ease(c(f, d - 16, d + 14))} spin={f * 1.4} /></g></Svg><Motes /></>;
};

/** Beam balance. tilt in degrees, positive = right pan lower. */
export const PrestigeBalanceScale = ({ tilt, y = 900, arm = 300, left, right }: { tilt: number; y?: number; arm?: number; left: React.ReactNode; right: React.ReactNode }) => {
  const rad = (tilt * Math.PI) / 180;
  const end = (s: number) => ({ x: 540 + s * arm * Math.cos(rad), y: y + s * arm * Math.sin(rad) });
  return (
    <g stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round">
      <path d={`M540 ${y - 20} L540 ${y + 520} M430 ${y + 540} L650 ${y + 540} M470 ${y + 500} L610 ${y + 500}`} strokeWidth={14} />
      <line x1={end(-1).x} y1={end(-1).y} x2={end(1).x} y2={end(1).y} strokeWidth={12} />
      <circle cx={540} cy={y - 8} r={28} fill="#f4d998" />
      {[-1, 1].map((s) => { const p = end(s); return <g key={s}><path d={`M${p.x} ${p.y} L${p.x - 110} ${p.y + 220} M${p.x} ${p.y} L${p.x + 110} ${p.y + 220}`} strokeWidth={3} /><path d={`M${p.x - 135} ${p.y + 220} Q${p.x} ${p.y + 310} ${p.x + 135} ${p.y + 220} Z`} fill="#8a6a35" /><g transform={`translate(${p.x} ${p.y + 190})`} stroke="none">{s < 0 ? left : right}</g></g>; })}
    </g>
  );
};
const Medal = ({ x = 0, y = 0, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-22 -46 L0 -6 L22 -46" stroke="#8d2f24" strokeWidth={14} fill="none" /><circle cy={14} r={32} fill="#f4d998" stroke="#8a6a35" strokeWidth={6} /><path d="M0 -4 L6 10 L20 12 L9 22 L12 36 L0 28 L-12 36 L-9 22 L-20 12 L-6 10 Z" fill="#b88a3a" /></g>;
const Treasure = () => <g>{[-52, -16, 20, 56].map((x, i) => <g key={x}>{Array.from({ length: 2 + (i % 3) }, (_, j) => <ellipse key={j} cx={x} cy={22 - j * 13} rx={24} ry={9} fill="#f4d998" stroke="#8a6a35" strokeWidth={3} />)}</g>)}<Medal x={-6} y={-52} k={0.8} /></g>;
const BookIcon = ({ lit = 0 }) => <g>{lit > 0 && <circle cy={-10} r={90 * lit} fill="#ffdc8a" opacity={0.3} />}<path d="M-90 -40 Q-45 -58 0 -30 Q45 -58 90 -40 L90 26 Q45 8 0 38 Q-45 8 -90 26 Z" fill={IVORY} stroke="#14584a" strokeWidth={8} /><line y1={-30} y2={38} stroke={PAGE} strokeWidth={4} /></g>;

/** The opening question: the two sides of the balance. */
export const StatusScales = () => {
  const { f, d } = useScene();
  const k = c(f, 0, 14);
  return (
    <>
      <Glow x={540} y={1100} r={520} o={0.8} />
      <Svg><g opacity={k}><PrestigeBalanceScale tilt={Math.sin(f / 11) * 8 * (1 - 0.5 * c(f, 0, d))} y={850} arm={270} left={<Medal k={1.3} />} right={<BookIcon />} /></g></Svg>
      <Label x={250} y={690} w={330} ar="المكانة" en="Status" o={c(f, 6, 18)} />
      <Label x={830} y={690} w={330} ar="المسؤولية" en="Responsibility" o={c(f, 14, 26)} />
      <Motes />
    </>
  );
};

// ---------------------------------------------------------------- a civilisation on parchment
/** A parchment map unfolds: a symbolic historical city, drawn, not the Andalusian setting itself. */
export const ByzantineMap = () => {
  const { f, d } = useScene();
  const open = ease(c(f, 0, 24)), line = c(f, 18, d - 10);
  return (
    <>
      <Glow x={540} y={1200} r={560} o={0.7} />
      <Svg>
        <g transform={`translate(540 1200) scale(${open} 1) scale(${1 + 0.05 * c(f, 0, d)})`}>
          <rect x={-470} y={-380} width={940} height={760} fill={IVORY} stroke={PAGE} strokeWidth={8} />
          {[-1, 1].map((s) => <rect key={s} x={s * 470 - 24} y={-404} width={48} height={808} rx={24} fill="#d9c48e" stroke={PAGE} strokeWidth={4} />)}
          <path d="M-440 180 C-300 90 -240 230 -90 170 C60 100 140 250 440 140" fill="none" stroke="#5a8a94" strokeWidth={6} opacity={0.6} />
          {/* domes, aqueduct, columns, ships */}
          <g stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round">
            <path d="M-150 30 V-90 C-150 -230 90 -230 90 -90 V30 M-30 -194 V-240 M-250 30 V-50 C-250 -120 -150 -120 -150 -50 M90 -50 C90 -120 190 -120 190 -50 V30 M-270 30 H210" />
            {[-90, -30, 30].map((x) => <path key={x} d={`M${x - 16} 30 V-30 C${x - 16} -56 ${x + 16} -56 ${x + 16} -30 V30`} />)}
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${230 + i * 40} 30 V-30 C${230 + i * 40} -62 ${270 + i * 40} -62 ${270 + i * 40} -30 V30`} />)}
            <path d="M230 -52 H430 M-420 30 V-110 M-380 30 V-110 M-340 30 V-110 M-435 -112 H-325 L-380 -160 Z" />
            {[-260, 250].map((x) => <path key={x} d={`M${x - 60} ${290 + Math.sin(f / 9 + x) * 6} q60 44 120 0 Z M${x} ${290} v-80 l48 56 h-48`} />)}
          </g>
          {/* instruments */}
          <g stroke={INK} strokeWidth={4} fill="none"><circle cx={-350} cy={-270} r={50} /><path d="M-350 -320 V-220 M-400 -270 H-300 M-385 -305 L-315 -235" /><path d="M330 -330 L290 -220 M330 -330 L370 -220 M304 -258 H356" /></g>
          <path d="M-420 250 C-260 120 -140 320 0 230 C140 140 250 270 410 -250" fill="none" stroke="#c98a1e" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
        </g>
      </Svg>
      <Motes />
    </>
  );
};
/** Under the verse card: the open mushaf on its stand. */
export const VerseStand = () => {
  const { f } = useScene();
  return (
    <>
      <Glow x={540} y={1400} r={460} o={0.8 + Math.sin(f / 20) * 0.1} />
      <Svg>
        <path d="M390 1490 L700 1760 L650 1760 L360 1510 Z M690 1490 L380 1760 L430 1760 L720 1510 Z" fill="#6b4426" stroke={GOLD} strokeWidth={4} />
        <path d="M250 1300 Q400 1250 540 1332 Q680 1250 830 1300 L830 1490 Q680 1450 540 1532 Q400 1450 250 1490 Z" fill={IVORY} stroke="#14584a" strokeWidth={14} />
        <line x1={540} y1={1332} x2={540} y2={1532} stroke={PAGE} strokeWidth={4} />
        {[0, 1, 2].flatMap((i) => [-1, 1].map((s) => <line key={`${i}${s}`} x1={540 + s * 44} y1={1366 + i * 40} x2={540 + s * 236} y2={1338 + i * 40} stroke="#3d2f1c" strokeWidth={5} strokeDasharray="22 7 14 7 36 7" opacity={0.6} />))}
      </Svg>
      <Motes />
    </>
  );
};

// ---------------------------------------------------------------- what makes knowledge useful
/** A scholar at his desk, writing; the lines appear under the moving reed pen. */
export const AnimatedScholarWriting = ({ look = B, x = 540 }: { look?: typeof A; x?: number }) => {
  const { f } = useScene();
  const k = (f % 36) / 36, row = Math.min(Math.floor(f / 36), 3);
  const pen = { x: x - 70 + 190 * k, y: 1492 + row * 20 + Math.sin(f * 1.3) * 4 };
  return (
    <>
      <Glow x={x} y={1300} r={460} o={0.8} />
      <Figure x={x - 190} y={1740} h={760} frame={f} face={1} sit bow={0.55 + 0.08 * Math.sin(f / 18)} lean={9} arm={0.62 + 0.05 * Math.sin(f * 0.9)} {...look} />
      <Desk />
      <Svg>
        <path d={`M${x - 100} 1466 L${x + 170} 1466 L${x + 200} 1580 L${x - 130} 1580 Z`} fill={IVORY} stroke={PAGE} strokeWidth={4} />
        {Array.from({ length: row + 1 }, (_, i) => <line key={i} x1={x - 70} y1={1492 + i * 20} x2={x - 70 + 190 * (i < row ? 1 : k)} y2={1492 + i * 20} stroke={INK} strokeWidth={5} strokeDasharray="16 6 30 6" />)}
        <path d={`M${pen.x} ${pen.y} L${pen.x + 52} ${pen.y - 104}`} stroke="#7a4a22" strokeWidth={10} strokeLinecap="round" />
        <circle cx={pen.x - 4} cy={pen.y - 24} r={20} fill="#c99a72" />
        <path d={`M${x + 250} 1530 q0 40 40 40 q40 0 40 -40 l-14 -26 h-52 Z`} fill="#14584a" stroke={GOLD} strokeWidth={4} />
      </Svg>
    </>
  );
};
export const Writing = () => <><AnimatedScholarWriting look={A} /><Motes /></>;

/** A scholar opens a manuscript and golden light rises from its pages. */
export const OpenLight = () => {
  const { f } = useScene();
  const open = ease(c(f, 8, 34));
  return (
    <>
      <Figure x={180} y={1780} h={760} frame={f} face={1} arm={0.3 + 0.55 * open} bow={0.25 * (1 - c(f, 60, 90))} {...B} />
      <Glow x={580} y={1250} r={180 + 420 * open} o={open} />
      <Svg>{Array.from({ length: 26 }, (_, i) => { const k = ((f * 1.4 + i * 29) % 90) / 90; return <circle key={i} cx={580 + (random("ox" + i) - 0.5) * 420 * (0.3 + k)} cy={1330 - k * 560} r={6 * (1 - k) + 2} fill="#ffe2ad" opacity={open * (1 - k)} />; })}</Svg>
      <Manuscript x={580} y={1420} k={0.55 + 0.55 * open} f={f} />
      <Motes />
    </>
  );
};

/** A golden line that draws itself from one point to another, with a travelling spark. */
export const KnowledgeLightPath = ({ d, k, f, len }: { d: string; k: number; f: number; len?: number }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke="#ffd98a" strokeWidth={16} opacity={0.22} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    <path d={d} stroke="#ffe8b8" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    {k >= 1 && <path d={d} stroke="#fff" strokeWidth={9} pathLength={1} strokeDasharray="0.04 1" strokeDashoffset={-((f % (len ?? 40)) / (len ?? 40))} opacity={0.9} />}
  </g>
);
const Medallion = ({ x, y, o, children }: { x: number; y: number; o: number; children: React.ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * o})`} opacity={o}>
    <path d="M-165 140 V-50 C-165 -200 165 -200 165 -50 V140 Z" fill="#0b1a2c" fillOpacity={0.9} stroke={GOLD} strokeWidth={6} />
    {children}
  </g>
);
/** Light from the book reaches a pupil, a neighbour in need, water for the town and a craftsman. */
export const LightPaths = () => {
  const { f, d } = useScene();
  const at = (i: number) => 8 + i * Math.max(24, (d - 60) / 4);
  const node = [{ x: 260, y: 860 }, { x: 820, y: 860 }, { x: 260, y: 1340 }, { x: 820, y: 1340 }];
  const person = (x: number, h: number, face: 1 | -1, look: typeof A, arm = 0, bow = 0) => <g transform={`translate(${x} 0)`}><svg x={-h / 2} y={135 - h * 0.98} width={h} height={h * 1.1} viewBox="-200 -20 400 440" overflow="visible"><g transform={`scale(${face} 1) rotate(${bow} 0 390)`}><path d="M-34 96 C-58 140 -52 260 -66 392 Q0 405 64 392 C50 260 52 140 32 96 Z" fill={look.robe} stroke={GOLD} strokeWidth={5} /><g transform={`rotate(${-arm * 70} 14 116)`}><path d="M2 108 C24 130 40 178 42 232 L10 236 C10 200 0 160 -8 130 Z" fill={look.cloak} stroke={GOLD} strokeWidth={4} /></g><ellipse cx={2} cy={60} rx={30} ry={34} fill="#10192a" /><path d="M-34 52 C-38 8 38 0 38 44 C40 56 26 58 14 52 C0 46 -16 50 -34 52 Z" fill="#efe3c6" /></g></svg></g>;
  const wave = (i: number) => `M-110 ${70 + i * 24} q28 ${-18 + Math.sin(f / 6 + i) * 8} 55 0 t55 0 t55 0 t55 0`;
  return (
    <>
      <Glow x={540} y={1110} r={420} o={0.9} />
      <Svg>
        {node.map((n, i) => <KnowledgeLightPath key={i} d={`M540 1110 Q${n.x < 540 ? 300 : 780} ${n.y < 1100 ? 1110 : 1100} ${n.x} ${n.y + (n.y < 1100 ? 150 : -170)}`} k={c(f, at(i), at(i) + 18)} f={f + i * 9} />)}
        <g transform="translate(540 1110) scale(0.9)"><BookIcon lit={1} /></g>
        <Medallion x={node[0].x} y={node[0].y} o={c(f, at(0) + 14, at(0) + 26)}>{person(-60, 250, 1, B, 0.8 + 0.1 * Math.sin(f / 8))}{person(70, 170, -1, townsfolk[0] as typeof A)}</Medallion>
        <Medallion x={node[1].x} y={node[1].y} o={c(f, at(1) + 14, at(1) + 26)}>{person(-55, 240, 1, B, 0.9, 6)}{person(60, 220, -1, townsfolk[1] as typeof A, 0.6, 14)}<path d="M112 20 V130" stroke="#8a5f36" strokeWidth={9} strokeLinecap="round" /></Medallion>
        <Medallion x={node[2].x} y={node[2].y} o={c(f, at(2) + 14, at(2) + 26)}><path d="M-120 -20 H20 V10 H-120 Z M-90 10 V100 M-20 10 V100" fill="#8d7f6c" stroke={GOLD} strokeWidth={5} /><path d={`M20 -5 C60 -5 70 30 70 ${60 + Math.sin(f / 4) * 4}`} stroke="#8fd8ff" strokeWidth={12} fill="none" />{[0, 1, 2].map((i) => <path key={i} d={wave(i)} stroke="#8fd8ff" strokeWidth={7} fill="none" />)}</Medallion>
        <Medallion x={node[3].x} y={node[3].y} o={c(f, at(3) + 14, at(3) + 26)}>{person(-55, 240, 1, townsfolk[2] as typeof A, 0.55 + 0.45 * Math.abs(Math.sin(f / 6)))}<path d="M10 70 H130 M30 70 V135 M110 70 V135" stroke="#8a5f36" strokeWidth={14} /><circle cx={70} cy={36} r={32} fill="#a65c3d" stroke={GOLD} strokeWidth={5} /></Medallion>
      </Svg>
      <Label x={540} y={1570} w={520} ar="العلم النافع" en="Beneficial knowledge" o={c(f, 20, 36)} />
    </>
  );
};

// ---------------------------------------------------------------- two scholars
const Certificate = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-64} y={-48} width={128} height={96} fill={IVORY} stroke={GOLD} strokeWidth={8} />{[-22, -4, 14].map((v) => <line key={v} x1={-42} x2={42} y1={v} y2={v} stroke={INK} strokeWidth={5} strokeDasharray="18 6" />)}<circle cx={38} cy={32} r={13} fill="#8d2f24" /></g>;
const ArchFrame = ({ x }: { x: number }) => <path d={`M${x - 235} 1760 V1060 C${x - 300} 900 ${x - 120} 750 ${x} 740 C${x + 120} 750 ${x + 300} 900 ${x + 235} 1060 V1760`} fill="#0b1426" fillOpacity={0.45} stroke={GOLD} strokeWidth={9} />;
/** Matching arches: recognition on one side, teaching and helping on the other. */
export const ParallelStorytelling = () => {
  const { f, d } = useScene();
  const l = c(f, 0, 20), r = c(f, d * 0.3, d * 0.3 + 20);
  return (
    <>
      <Glow x={800} y={1300} r={420} o={r} />
      <Svg>
        <g opacity={l}><ArchFrame x={280} />{[[180, 950], [380, 1000], [280, 870]].map(([x, y], i) => <Certificate key={i} x={x} y={y + Math.sin(f / 14 + i) * 9} k={0.8 * c(f, 8 + i * 10, 22 + i * 10)} />)}{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={330 + i * 24} y={1560 - (i % 2) * 30} width={20} height={200 + (i % 2) * 30} fill={["#8d2f24", "#b88a3a", "#5c1c2b"][i % 3]} stroke={GOLD} strokeWidth={3} />)}</g>
        <g opacity={r}><ArchFrame x={800} /></g>
      </Svg>
      <div style={{ opacity: l }}><Figure x={240} y={1760} h={650} frame={f} face={1} turn={0.3 * Math.sin(f / 30)} arm={0.25 + 0.2 * Math.max(0, Math.sin(f / 22))} lean={-3} {...A} /></div>
      <div style={{ opacity: r }}>
        <Figure x={690} y={1760} h={650} frame={f + 7} face={1} {...NaturalHandGestures(f, 1, r)} {...B} />
        <Figure x={850} y={1760} h={400} frame={f + 21} face={-1} sit bow={0.15} {...(townsfolk[0] as typeof A)} />
        <Figure x={960} y={1770} h={360} frame={f + 33} face={-1} sit {...(townsfolk[1] as typeof A)} />
      </div>
      <Label x={280} y={1650} w={330} ar="مكانة؟" en="Status?" o={c(f, 20, 34)} />
      <Label x={800} y={1650} w={360} ar="مسؤولية؟" en="Responsibility?" o={c(f, d * 0.3 + 14, d * 0.3 + 28)} />
    </>
  );
};

const Balcony = ({ children }: { children?: React.ReactNode }) => (
  <>
    <Svg>
      <path d="M40 1060 V820 C0 720 190 640 290 640 C390 640 580 720 540 820 V1060" fill="#0b1426" fillOpacity={0.5} stroke={GOLD} strokeWidth={10} />
      <rect x={0} y={1060} width={580} height={60} fill="#e9ddc4" stroke={PAGE} strokeWidth={5} />
      <rect x={40} y={1120} width={500} height={700} fill="#241a14" opacity={0.78} />
    </Svg>
    {children}
    <Svg><rect x={0} y={970} width={580} height={20} fill="#e9ddc4" />{Array.from({ length: 13 }, (_, i) => <rect key={i} x={16 + i * 44} y={990} width={14} height={72} rx={7} fill="#e9ddc4" />)}</Svg>
  </>
);
const Crowd = ({ look = 0.9, reach = 0 }: { look?: number; reach?: number }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Figure x={600} y={1790} h={520} frame={f} face={-1} arm={reach * (0.7 + 0.2 * Math.sin(f / 9))} {...(townsfolk[0] as typeof A)} />
      <Figure x={790} y={1780} h={470} frame={f + 17} face={-1} bow={0.35} lean={9} {...(townsfolk[1] as typeof A)} />
      <Figure x={960} y={1800} h={540} frame={f + 31} face={-1} arm={reach * look * 0.5} {...(townsfolk[2] as typeof A)} />
      <Figure x={880} y={1815} h={330} frame={f + 45} face={-1} {...(townsfolk[3] as typeof A)} />
      <Svg><path d="M748 1640 L734 1790" stroke="#8a5f36" strokeWidth={10} strokeLinecap="round" /></Svg>
    </>
  );
};
/** Above on the balcony; below, people waiting. The view slowly pulls back to show the distance. */
export const Distance = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 0, d));
  return (
    <AbsoluteFill style={{ transformOrigin: "290px 760px", transform: `scale(${1.12 - 0.12 * k})` }}>
      <Balcony><Figure x={290} y={1064} h={420} frame={f} face={1} turn={-0.7 * c(f, d * 0.35, d * 0.6)} arm2={0.12} {...A} /></Balcony>
      <Crowd reach={c(f, d * 0.25, d * 0.5)} />
    </AbsoluteFill>
  );
};
/** The other scholar comes down the marble stairs; a golden line joins the university to the town. */
export const CommunityConnection = () => {
  const { f, d } = useScene();
  const k = c(f, 4, d * 0.78);
  const x = 140 + 320 * k, y = 1120 + 660 * k;
  return (
    <>
      <Svg>
        <path d="M0 1120 H170 L520 1790 H0 Z" fill="#cdbb98" opacity={0.95} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${0} ${1120 + i * 74} H${170 + i * 39}`} stroke="#f3e8cf" strokeWidth={12} />)}
        <path d="M0 1120 V860 C0 700 260 700 260 860 V1120" fill="#0b1426" fillOpacity={0.55} stroke={GOLD} strokeWidth={9} />
        <KnowledgeLightPath d="M130 960 C420 1060 420 1450 800 1560" k={c(f, d * 0.4, d * 0.85)} f={f} />
      </Svg>
      <Figure x={x} y={y} h={560} frame={f} face={1} walk={k < 1 ? 1 : 0} swing={k < 1} arm={c(f, d * 0.75, d * 0.95) * 0.8} {...B} />
      <Figure x={760} y={1790} h={520} frame={f + 9} face={-1} arm={c(f, d * 0.6, d * 0.85) * 0.8} {...(townsfolk[0] as typeof A)} />
      <Figure x={940} y={1800} h={470} frame={f + 27} face={-1} bow={0.3} {...(townsfolk[1] as typeof A)} />
    </>
  );
};

// ---------------------------------------------------------------- rankings and service
/** A ranking board drawn inside an old manuscript: symbolic only, no names or numbers. */
export const HistoricalRankingBoard = () => {
  const { f, d } = useScene();
  const rows = [0, 1, 2, 3];
  return (
    <>
      <Glow x={540} y={1200} r={540} o={0.7} />
      <Svg>
        <path d="M70 800 Q300 740 540 812 Q780 740 1010 800 V1600 Q780 1545 540 1618 Q300 1545 70 1600 Z" fill={IVORY} stroke={PAGE} strokeWidth={9} />
        <line x1={540} y1={812} x2={540} y2={1618} stroke={PAGE} strokeWidth={5} />
        {rows.map((i) => {
          const g = ease(c(f, 10 + i * 9, d * 0.55 + i * 12));
          return <g key={i}><rect x={130} y={900 + i * 140} width={60 + (320 - i * 50) * g} height={62} rx={10} fill={["#14584a", "#b88a3a", "#5c1c2b", "#24426e"][i]} />
            <path d={`M${480} ${955 + i * 140 - g * 16} l-22 0 l0 -30 l-14 0 l25 -30 l25 30 l-14 0 l0 30 Z`} fill="#3f8a4a" opacity={g} /></g>;
        })}
        {[0, 1, 2].map((i) => <Medal key={i} x={650 + i * 130} y={920 + Math.sin(f / 10 + i) * 8} k={1.2 * ease(c(f, d * 0.2 + i * 10, d * 0.2 + 14 + i * 10))} />)}
        {[0, 1].map((i) => <Certificate key={i} x={690 + i * 180} y={1120} k={ease(c(f, d * 0.4 + i * 9, d * 0.4 + 16 + i * 9))} />)}
        {[0, 1, 2, 3, 4].map((i) => { const k = ease(c(f, d * 0.55 + i * 8, d * 0.55 + 14 + i * 8)), h = 80 + (i % 3) * 30; return <g key={i} transform={`translate(${640 + i * 82} 1500) scale(${k})`} fill="#f4d998" stroke="#8a6a35" strokeWidth={4}><path d={`M-28 ${-h} h56 q0 46 -28 52 q-28 -6 -28 -52 Z M-6 ${-h + 52} h12 v${h - 66} h-12 Z M-24 -14 h48 v14 h-48 Z`} /></g>; })}
      </Svg>
      <Label x={540} y={1650} w={560} ar="التصنيفات العالمية" en="Global rankings" o={c(f, 14, 28)} />
      <Motes />
    </>
  );
};
/** Outside the walls: the people who need the knowledge. The board shrinks away behind. */
export const ServeSociety = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 0, 30));
  return (
    <>
      <Svg><g transform={`translate(${540 - 330 * k} ${1180 - 420 * k}) scale(${1 - 0.68 * k})`} opacity={1 - 0.35 * k}><rect x={-420} y={-360} width={840} height={720} fill={IVORY} stroke={PAGE} strokeWidth={14} />{[0, 1, 2].map((i) => <Medal key={i} x={-200 + i * 200} y={-60} k={2.4} />)}</g></Svg>
      {/* physician, elderly neighbour, craftsman, child */}
      <Figure x={200} y={1770} h={560} frame={f} face={1} arm={0.65 + 0.15 * Math.sin(f / 10)} {...B} />
      <Figure x={420} y={1780} h={480} frame={f + 11} face={-1} bow={0.4} lean={10} {...(townsfolk[1] as typeof A)} />
      <Figure x={760} y={1770} h={540} frame={f + 23} face={1} lean={14} bow={0.35} arm={0.45 + 0.5 * Math.abs(Math.sin(f / 7))} {...(townsfolk[2] as typeof A)} />
      <Figure x={960} y={1790} h={350} frame={f + 41} face={-1} {...(townsfolk[3] as typeof A)} />
      <Svg>
        <g transform="translate(300 1520)"><path d="M-30 0 H30 Q26 36 0 38 Q-26 36 -30 0 Z" fill="#14584a" stroke={GOLD} strokeWidth={5} /><path d="M6 -4 L34 -40" stroke={GOLD} strokeWidth={9} strokeLinecap="round" /></g>
        <path d="M850 1660 H960 M870 1660 V1780 M940 1660 V1780" stroke="#8a5f36" strokeWidth={16} />
        <path d="M398 1640 L380 1785" stroke="#8a5f36" strokeWidth={10} strokeLinecap="round" />
        <KnowledgeLightPath d="M210 800 C400 1000 260 1200 360 1460" k={c(f, d * 0.35, d * 0.7)} f={f} />
      </Svg>
      <Label x={640} y={880} w={460} ar="خدمة المجتمع" en="Serving society" o={c(f, 16, 30)} />
    </>
  );
};

// ---------------------------------------------------------------- the pull of prestige
const Chair = () => <Svg><path d="M360 1560 H720 V1620 H360 Z M300 1620 H780 V1680 H300 Z M250 1680 H830 V1760 H250 Z" fill="#6b4426" stroke={GOLD} strokeWidth={5} /><path d="M400 1560 V1080 C400 940 680 940 680 1080 V1560" fill="#3a1420" stroke={GOLD} strokeWidth={14} />{[440, 540, 640].map((x) => <circle key={x} cx={x} cy={1050 - (x === 540 ? 40 : 0)} r={16} fill="#f4d998" />)}</Svg>;
/** He walks in, people make room, he takes the raised seat. */
export const Gathering = () => {
  const { f, d } = useScene();
  const seated = f > d * 0.56;
  const part = ease(c(f, 6, d * 0.35));
  return (
    <>
      <Chair />
      {[[330, 180, 1], [170, 90, 1], [750, 900, -1], [910, 990, -1]].map(([from, to, face], i) => <Walker key={i} from={from} x={from + (to - from) * part} y={1780 + (i % 2) * 16} h={480 - (i % 2) * 30} at={[0, d * 0.35]} face={face as 1 | -1} look={townsfolk[i] as typeof A} seed={i} bow={0.3 * c(f, d * 0.3, d * 0.45)} />)}
      {seated ? <Figure x={540} y={1550} h={560} frame={f} face={1} sit {...NaturalHandGestures(f, 1, 1)} {...A} /> : <Walker from={-120} x={520} y={1760} h={580} at={[0, d * 0.54]} look={A} />}
      {[0, 1, 2].map((i) => { const k = c(f, d * 0.6 + i * 12, d * 0.6 + 16 + i * 12); return <Svg key={i}><g opacity={k * (0.75 + 0.25 * Math.sin(f / 8 + i))}><Medal x={340 + i * 200} y={830 + (i === 1 ? -60 : 0) - k * 20} k={1.2} /></g></Svg>; })}
    </>
  );
};
/** Seated with his privileges: a wider place in the gathering. */
export const Privileges = () => {
  const { f } = useScene();
  return (
    <>
      <Chair />
      <Figure x={540} y={1550} h={560} frame={f} face={-1} sit lean={-5} arm={0.3} {...A} />
      {[[170, 1, 0], [330, 1, 1], [760, -1, 2], [920, -1, 3]].map(([x, face, i]) => <Figure key={i} x={x} y={1800} h={430} frame={f + i * 19} face={face as 1 | -1} sit bow={0.2 + 0.1 * Math.sin(f / 16 + i)} {...(townsfolk[i] as typeof A)} />)}
      <Svg>{[0, 1, 2, 3].map((i) => <g key={i} opacity={c(f, i * 12, i * 12 + 14)}>{i % 2 ? <Certificate x={220 + i * 215} y={850 + Math.sin(f / 12 + i) * 10} k={0.9} /> : <Medal x={220 + i * 215} y={850 + Math.sin(f / 12 + i) * 10} k={1.3} />}</g>)}</Svg>
    </>
  );
};
/** The view moves past the back of the chair to an empty classroom and a manuscript left shut. */
export const EmptyClass = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 0, d * 0.7));
  return (
    <>
      <Desk />
      <Svg>
        {[150, 390, 690, 930].map((x, i) => <g key={x}><ellipse cx={x} cy={1760 + (i % 3) * 14} rx={100} ry={24} fill="#4a2418" stroke={GOLD} strokeWidth={3} /></g>)}
        <g transform="translate(540 1500)"><path d="M-190 -30 L190 -30 L190 60 L-190 60 Z" fill="#3a2416" stroke={PAGE} strokeWidth={5} /><path d="M-190 -30 L-160 -62 L220 -62 L190 -30 Z" fill="#5a3820" /><path d="M-60 -30 V60 M60 -30 V60" stroke={PAGE} strokeWidth={4} />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={random("dx" + i) * 380 - 190} cy={-90 + ((random("dy" + i) * 100 + f * 0.7) % 110)} r={2.5} fill="#d9d2c0" opacity={0.45} />)}</g>
        <g transform={`translate(${-900 * k} 0)`}><path d="M300 1920 V900 C300 700 780 700 780 900 V1920 Z" fill="#241016" stroke={GOLD} strokeWidth={14} /></g>
      </Svg>
    </>
  );
};

// ---------------------------------------------------------------- the weight of knowledge
/** The illuminated book settles on one pan against gold and medals; its light reaches the town. */
export const Weight = () => {
  const { f, d } = useScene();
  const fall = ease(c(f, 0, d * 0.35));
  const tilt = -10 + 20 * ease(c(f, d * 0.3, d * 0.7)) + Math.sin(f / 5) * 3 * (1 - c(f, d * 0.6, d));
  const spread = ease(c(f, d * 0.45, d));
  return (
    <>
      <Glow x={790} y={1180} r={200 + 560 * spread} />
      <Svg>
        {/* homes, a garden and pupils lighting up */}
        {[60, 200, 340, 640, 790, 930].map((x, i) => { const on = c(spread, i * 0.12, i * 0.12 + 0.25); return <g key={x}><path d={`M${x} 1780 V1660 L${x + 50} 1610 L${x + 100} 1660 V1780 Z`} fill="#1a2438" stroke={GOLD} strokeWidth={3} /><rect x={x + 34} y={1690} width={32} height={44} rx={14} fill="#ffc86b" opacity={0.15 + 0.85 * on} /></g>; })}
        <PrestigeBalanceScale tilt={tilt} y={920} arm={270} left={<g transform="scale(1.2)"><Treasure /></g>} right={<g transform={`translate(0 ${-260 * (1 - fall)})`}><BookIcon lit={0.5 + spread * 0.8} /></g>} />
      </Svg>
      <Label x={540} y={720} w={520} ar="العلم مسؤولية" en="Knowledge is a responsibility" o={c(f, d * 0.35, d * 0.5)} />
    </>
  );
};
/** One manuscript, unused, loses its light; another is opened for a pupil. */
export const TwoManuscripts = () => {
  const { f, d } = useScene();
  const fade = c(f, 4, d * 0.8);
  return (
    <>
      <Glow x={270} y={1000} r={330} o={1 - fade} />
      <Svg><g opacity={1 - 0.55 * fade} style={{ filter: `grayscale(${fade})` }}><g transform="translate(270 1000) scale(2.2)"><BookIcon lit={1 - fade} /></g></g></Svg>
      <Glow x={700} y={1420} r={420} o={c(f, d * 0.2, d * 0.7)} />
      <Figure x={430} y={1790} h={560} frame={f} face={1} {...NaturalHandGestures(f, 0, 1)} {...B} />
      <Figure x={900} y={1790} h={440} frame={f + 13} face={-1} sit bow={0.18} {...(townsfolk[0] as typeof A)} />
      <Manuscript x={690} y={1500} k={0.5} f={f} />
    </>
  );
};
/** The light returns, for the closing question. */
export const LightReturns = () => {
  const { f, d } = useScene();
  const k = ease(c(f, 0, d * 0.7));
  return (
    <>
      <AfternoonShadows />
      <Glow x={540} y={1560} r={200 + 500 * k} />
      <Manuscript x={540} y={1630} k={0.7} f={f} line={k} />
      <Motes n={46} />
    </>
  );
};
export const Depth = () => <Foreground />;
export const GoldenCompassTransition = () => { const { f } = useScene(); return <div style={{ position: "absolute", left: 370, top: 900 }}><CompassMark size={340} needle={Math.sin(f / 5) * 40 * (1 - c(f, 0, 50))} draw={c(f, 0, 30)} /></div>; };
export const TurningManuscriptPages = ManuscriptPageTurn;
