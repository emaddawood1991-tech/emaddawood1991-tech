import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeOutCubic, easeInOutCubic, rng } from "../fx/math";
import { AnimatedCounter } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep62-timeline.json";
import { FONT } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Episode 02-series special "Dubai New Year's Eve 2027 · Before You Leave Home" · PREVIEW.
 * Every city, road, station, beach and Global Village picture is an ILLUSTRATION made of code (no real map data: OSM hosts were unreachable, see data/BLOCKERS.md).
 * Facts: data/SOURCES.md (RTA, Dubai Media Office via Khaleej Times, Time Out Dubai, Global Village). Voices: Chatterbox (Dawoud Studio Voice, robot).
 */
export const EP62_FRAMES = TL.frames;
const MID = "#070d24", GOLD2 = "#E8C36A", RED = "#FF4B4B", AMBER = "#FFA13D", WHITE = "#F6F2E8", ICE = "#9fb4e8";
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };

// ------------------------------------------------------------------ shared drawing
const Tag: React.FC<{ t: string; y?: number; c?: string }> = ({ t, y = 96, c = ICE }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: theme.mono, fontSize: 21, letterSpacing: ".06em", color: c, textShadow: "0 2px 10px #000" }}>{t}</div>
);
const Chip: React.FC<{ x: number; y: number; t: string; c?: string; at: number; size?: number; w?: number; bg?: string; align?: "left" | "center" }> = ({ x, y, t, c = WHITE, at, size = 34, w, bg = "#0b1230ee", align = "center" }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 12);
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 16, width: w, opacity: k, textAlign: align, fontFamily: FONT, fontWeight: 800, fontSize: size, color: c, background: bg, border: `2px solid ${c}55`, borderRadius: 16, padding: "10px 18px", boxShadow: "0 10px 30px #000a", lineHeight: 1.1 }}>{t}</div>;
};
const Sky: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0.5 }) => {
  const r = rng(5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #060a1f 0%, #14103f 38%, #3a2358 62%, ${warm > 0.4 ? "#8a4a62" : "#4a2a62"} 80%, #1b1236 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 70 }, (_, i) => { const x = r() * 1080, y = r() * 760, s = 0.8 + r() * 1.6, tw = 0.5 + 0.5 * Math.sin(f / 14 + i); return <circle key={i} cx={x} cy={y} r={s} fill="#fff" opacity={0.25 + 0.5 * tw} />; })}
      </svg>
    </>
  );
};
/** lit window patterns (3 variants) */
const WinDefs: React.FC = () => (
  <defs>
    {[0, 1, 2].map((v) => (
      <pattern key={v} id={`win${v}`} width={14 + v * 2} height={20} patternUnits="userSpaceOnUse">
        <rect x={2 + v} y={3} width={4} height={6} fill="#ffd98a" opacity={0.9} />
        <rect x={8 + v} y={12} width={4} height={5} fill="#ffe9b8" opacity={0.7} />
        <rect x={9 + v} y={3} width={3} height={4} fill="#ff9d5c" opacity={0.55} />
      </pattern>
    ))}
    <linearGradient id="burj" x1="0" x2="1"><stop offset="0" stopColor="#f6dc9a" /><stop offset="0.55" stopColor="#c8923e" /><stop offset="1" stopColor="#6b4a22" /></linearGradient>
    <linearGradient id="haze" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff9a62" stopOpacity="0.38" /><stop offset="1" stopColor="#ff9a62" stopOpacity="0" /></linearGradient><linearGradient id="tw" x1="0" x2="1"><stop offset="0" stopColor="#2a3b78" /><stop offset="1" stopColor="#0f1740" /></linearGradient>
  </defs>
);
const Towers: React.FC<{ seed: number; n: number; base: number; x0?: number; x1?: number; hMin: number; hMax: number; dim?: number; f?: number }> = ({ seed, n, base, x0 = -40, x1 = 1120, hMin, hMax, dim = 1, f = 0 }) => {
  const r = rng(seed); const out: React.ReactNode[] = []; const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const w = step * (0.8 + r() * 0.5), h = hMin + r() * (hMax - hMin), x = x0 + i * step + r() * 8;
    out.push(<g key={i} opacity={dim}><rect x={x} y={base - h} width={w} height={h} fill="url(#tw)" /><rect x={x} y={base - h} width={w} height={h} fill={`url(#win${i % 3})`} opacity={0.85} />
      {h > hMax * 0.8 && <rect x={x + w / 2 - 1} y={base - h - 22} width={2} height={22} fill="#ff6b6b" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 18 + i))} />}</g>);
  }
  return <>{out}</>;
};
/** Burj-Khalifa-STYLE stepped spire (stylised illustration, not an architectural model) */
const Burj: React.FC<{ cx: number; base: number; H: number; f: number }> = ({ cx, base, H, f }) => {
  const prof: [number, number][] = [[0, 58], [0.22, 58], [0.22, 48], [0.42, 48], [0.42, 38], [0.6, 38], [0.6, 28], [0.74, 28], [0.74, 19], [0.85, 19], [0.85, 11], [0.93, 11], [0.93, 4], [1, 1.5]];
  const left = prof.map(([t, w]) => `${cx - w},${base - t * H}`); const right = [...prof].reverse().map(([t, w]) => `${cx + w},${base - t * H}`);
  const pts = [...left, ...right].join(" ");
  return (
    <g>
      <polygon points={pts} fill="url(#burj)" /><polygon points={pts} fill="url(#win0)" opacity={0.55} />
      <polygon points={[...prof.map(([t, w]) => `${cx},${base - t * H}`), ...[...prof].reverse().map(([t, w]) => `${cx + w},${base - t * H}`)].join(" ")} fill="#2a1a08" opacity={0.28} />
      <circle cx={cx} cy={base - H - 6} r={10 + 4 * Math.sin(f / 9)} fill="#ff3b3b" opacity={0.35} /><circle cx={cx} cy={base - H - 6} r={3.5} fill="#ff6b6b" />
    </g>
  );
};
const Cityscape: React.FC<{ f: number; base?: number; burjH?: number; cx?: number; zoom?: number }> = ({ f, base = 980, burjH = 760, cx = 540, zoom = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <WinDefs />
    <g transform={`translate(540 ${base}) scale(${zoom}) translate(-540 ${-base})`}>
      <Towers seed={11} n={16} base={base} hMin={120} hMax={330} dim={0.55} f={f} />
      <Towers seed={23} n={10} base={base} x0={-20} x1={1100} hMin={180} hMax={470} dim={0.85} f={f} />
      <rect x={-60} y={base - 420} width={1200} height={420} fill="url(#haze)" />
      <Burj cx={cx} base={base} H={burjH} f={f} />
      <Towers seed={41} n={3} base={base} x0={-70} x1={330} hMin={320} hMax={640} dim={1} f={f} />
      <Towers seed={57} n={3} base={base} x0={760} x1={1150} hMin={300} hMax={600} dim={1} f={f} />
      <rect x={-60} y={base - 4} width={1200} height={1300} fill="#0a0e2a" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-60} y={base + 8 + Math.pow(i / 11, 1.7) * 250} width={1200} height={2 + i * 0.6} fill="#ffcf7a" opacity={0.05 + i * 0.012} />)}
      {Array.from({ length: 22 }, (_, i) => { const dir = i % 2 ? 1 : -1; const x = (((i * 197 + f * (2.2 + (i % 4) * 0.9) * dir) % 1300) + 1300) % 1300 - 110; const y = base + 26 + ((i * 41) % 230); return <circle key={i} cx={x} cy={y} r={3 + (y - base) / 70} fill={dir > 0 ? "#ff5b5b" : "#fff2c0"} opacity={0.85} />; })}
    </g>
  </svg>
);
const Fireworks: React.FC<{ f: number; bursts: { at: number; x: number; y: number; c: string; r?: number }[]; sparks?: number }> = ({ f, bursts, sparks = 40 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {bursts.map((b, bi) => {
      const age = f - b.at; if (age < 0 || age > 96) return null; const r = rng(bi * 31 + 7); const R = (b.r ?? 250) * easeOutCubic(age / 36); const fade = clamp(1 - (age - 34) / 60);
      return <g key={bi} opacity={fade}>{Array.from({ length: sparks }, (_, i) => { const a = (i / sparks) * Math.PI * 2 + r() * 0.2, rr = R * (0.7 + 0.3 * r()); const x = b.x + Math.cos(a) * rr, y = b.y + Math.sin(a) * rr + age * age * 0.07;
        return <g key={i}><circle cx={x} cy={y} r={Math.max(1.6, 5.4 - age / 22)} fill={b.c} /><line x1={x} y1={y} x2={x - Math.cos(a) * 26} y2={y - Math.sin(a) * 26 - 2} stroke={b.c} strokeWidth={3.2} opacity={0.55} /></g>; })}
        <circle cx={b.x} cy={b.y} r={90 * (1 - age / 24)} fill={b.c} opacity={age < 16 ? 0.5 : 0} /></g>;
    })}
  </svg>
);
const Push: React.FC<{ len: number; from?: number; to?: number; children: React.ReactNode; ox?: number; oy?: number }> = ({ len, from = 1, to = 1.1, children, ox = 540, oy = 760 }) => {
  const f = useCurrentFrame(); const k = easeInOutCubic(f / len);
  return <AbsoluteFill style={{ transform: `scale(${from + (to - from) * k})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>;
};
const Illus: React.FC<{ t: string }> = ({ t }) => <div style={{ position: "absolute", left: 40, top: 142, fontFamily: theme.mono, fontSize: 19, color: "#ffb86b", background: "#0b1230cc", border: "1px solid #ffb86b66", borderRadius: 10, padding: "4px 12px", letterSpacing: ".06em" }}>{t}</div>;
const Fade: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame(); const k = clamp(1 - f / 8) + clamp((f - (len - 6)) / 6) * 0; return <AbsoluteFill style={{ background: MID, opacity: k, pointerEvents: "none" }} />; };

// ------------------------------------------------------------------ scene 1 : hook
const Road: React.FC<{ f: number; closed?: number; horizon?: number }> = ({ f, closed = 0, horizon = 700 }) => {
  const cars = Array.from({ length: 16 }, (_, i) => ({ lane: [-1.5, -0.5, 0.5, 1.5][i % 4], off: (i * 0.173) % 1, sp: 0.0042 + (i % 3) * 0.0008, col: ["#2a4aa0", "#6b2a2a", "#2b2b34", "#7a7a86"][i % 4] }));
  const bot = 1230; const L = (d: number) => ({ y: horizon + d * (bot - horizon), s: d * 190 + 6 });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <polygon points={`${540 - 24},${horizon} ${540 + 24},${horizon} ${540 + 760},${bot} ${540 - 760},${bot}`} fill="#171a33" />
      <polygon points={`${540 - 24},${horizon} ${540 + 24},${horizon} ${540 + 760},${bot} ${540 - 760},${bot}`} fill="url(#glow)" opacity={0.2} />
      {[-2, 0, 2].map((l) => <line key={l} x1={540 + l * 4} y1={horizon} x2={540 + l * 190 * 1.0} y2={bot} stroke="#e9d9a6" strokeWidth={l === 0 ? 5 : 3} strokeDasharray="22 26" strokeDashoffset={-f * 6} opacity={0.7} />)}
      {cars.map((c, i) => { const u = (c.off + f * c.sp * (c.lane > 0 ? 1 : -1) + 4) % 1; const d = c.lane > 0 ? u * u : (1 - u) * (1 - u); const p = L(d); const x = 540 + c.lane * p.s; const w = p.s * 0.78, h = w * 0.55;
        return <g key={i} opacity={clamp(d * 8)}><rect x={x - w / 2} y={p.y - h} width={w} height={h} rx={w * 0.12} fill={c.col} />
          {c.lane > 0 ? <><rect x={x - w * 0.42} y={p.y - h * 0.5} width={w * 0.22} height={h * 0.2} fill="#ff2d2d" /><rect x={x + w * 0.2} y={p.y - h * 0.5} width={w * 0.22} height={h * 0.2} fill="#ff2d2d" /></>
            : <><circle cx={x - w * 0.3} cy={p.y - h * 0.45} r={w * 0.08} fill="#fff6c8" /><circle cx={x + w * 0.3} cy={p.y - h * 0.45} r={w * 0.08} fill="#fff6c8" /></>}</g>; })}
      <polyline points={`${540 + 14},${horizon + 4} ${540 + 250},${horizon + 220} ${540 + 560},${bot - 20}`} fill="none" stroke={RED} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - closed} opacity={0.9} style={{ filter: "drop-shadow(0 0 16px #ff3b3b)" }} />
    </svg>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s1.len; const k = easeOutCubic((f - 4) / 16);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.12} oy={820}><Sky f={f} /><Cityscape f={f} base={860} burjH={700} /><svg width={0} height={0}><defs><radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" /><stop offset="1" stopColor="#000" /></radialGradient></defs></svg><Road f={f} horizon={860} closed={easeInOutCubic((f - 14) / 60)} /></Push>
      <Tag t="DUBAI · NEW YEAR'S EVE 2027" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 190, textAlign: "center", fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
        <div style={{ fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: WHITE, textShadow: "0 8px 30px #000" }}>DUBAI ROAD<br /><span style={{ color: RED }}>CLOSURES</span></div>
        <div style={{ fontWeight: 800, fontSize: 44, color: GOLD2, marginTop: 18, letterSpacing: ".08em" }}>31 DECEMBER 2026</div></div>
      <Illus t="ILLUSTRATION · NOT LIVE FOOTAGE" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 2 : closure phases
const PHASES = [
  { w: "four", time: "4 PM", c: AMBER, roads: ["Al Asayel Street", "Sheikh Mohammed bin Rashid Boulevard", "Burj Khalifa Street", "Financial Centre Street (lower deck)", "Al Mustaqbal Street (Financial Centre St → Trade Centre St)"] },
  { w: "eight", time: "8 PM", c: "#ff8a4d", roads: ["Al Sukook Street"] },
  { w: "nine", time: "9 PM", c: "#ff6a5d", roads: ["Financial Centre Street (upper deck)"] },
  { w: "eleven", time: "11 PM", c: RED, roads: ["Sheikh Zayed Road — only between Al Meydan Street intersection and Trade Centre Interchange"] },
];
const S2: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s2.len; const r = rng(3);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.06}><Sky f={f} warm={0.2} /><Cityscape f={f} base={760} burjH={560} cx={800} zoom={0.9} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }, (_, i) => { const y = 800 + i * 40, c = 200 + r() * 600; return <path key={i} d={`M -20 ${y} C ${c} ${y - 70}, ${c + 300} ${y + 60}, 1100 ${y - 20}`} fill="none" stroke={PHASES.filter((_, pi) => f > wf("l02", PHASES[pi].w) - 4 && i % 4 === pi).length ? AMBER : "#3b4a86"} strokeWidth={PHASES.filter((_, pi) => f > wf("l02", PHASES[pi].w) - 4 && i % 4 === pi).length ? 6 : 2.5} opacity={0.7} />; })}
        </svg></Push>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,13,36,.78) 0%, rgba(7,13,36,.35) 60%, rgba(7,13,36,.75) 100%)" }} />
      <Tag t="SOURCES · RTA 22 DEC 2026 · KHALEEJ TIMES 30 DEC 2026" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 186, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: WHITE, textShadow: "0 6px 24px #000" }}>ROADS CLOSE IN <span style={{ color: AMBER }}>PHASES</span></div>
      {PHASES.map((p, i) => { const at = wf("l02", p.w) - 8; const ys = [290, 585, 720, 855]; const hs = [280, 120, 120, 200];
        return <PhaseCard key={p.time} {...p} y={ys[i]} h={hs[i]} at={at} />; })}
      <Chip x={60} y={1085} w={960} t="TIMINGS DEPEND ON TRAFFIC AND CROWD DENSITY" c={ICE} at={wf("l02", "Timings") - 4} size={30} />
      <Illus t="SCHEMATIC · NOT A MAP · NOT TO SCALE" />
    </AbsoluteFill>
  );
};
const PhaseCard: React.FC<{ time: string; c: string; roads: string[]; y: number; h: number; at: number }> = ({ time, c, roads, y, h, at }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 14);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y + (1 - k) * 40, height: h, opacity: k, display: "flex", gap: 18, alignItems: "center", fontFamily: FONT, background: "#0b1230ec", border: `2px solid ${c}`, borderRadius: 20, padding: "10px 18px", boxShadow: `0 0 38px ${c}44, 0 16px 40px #000a` }}>
      <div style={{ flex: "none", width: 190, textAlign: "center", fontWeight: 900, fontSize: 58, color: c, lineHeight: 1 }}>{time}</div>
      <div style={{ fontWeight: 700, fontSize: roads.length > 2 ? 27 : 31, color: WHITE, lineHeight: 1.18 }}>{roads.map((r) => <div key={r}>• {r}</div>)}</div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 3 : metro
const Clock: React.FC<{ cx: number; cy: number; r: number; h0: number; h1: number; k: number }> = ({ cx, cy, r, h0, h1, k }) => {
  const hr = h0 + (h1 - h0) * k; const a = (hr % 12) * 30 - 90, m = k * 360 * (h1 - h0) - 90; const P = (deg: number, L: number) => [cx + Math.cos((deg * Math.PI) / 180) * L, cy + Math.sin((deg * Math.PI) / 180) * L];
  return <g><circle cx={cx} cy={cy} r={r} fill="#0b1230" stroke={GOLD2} strokeWidth={7} />{Array.from({ length: 12 }, (_, i) => { const [x1, y1] = P(i * 30 - 90, r - 14), [x2, y2] = P(i * 30 - 90, r - 4); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={WHITE} strokeWidth={4} />; })}
    <line x1={cx} y1={cy} x2={P(a, r * 0.5)[0]} y2={P(a, r * 0.5)[1]} stroke={WHITE} strokeWidth={9} strokeLinecap="round" /><line x1={cx} y1={cy} x2={P(m, r * 0.78)[0]} y2={P(m, r * 0.78)[1]} stroke={GOLD2} strokeWidth={6} strokeLinecap="round" /><circle cx={cx} cy={cy} r={8} fill={RED} /></g>;
};
const S3: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s3.len; const t = easeOutCubic((f - 10) / 54); const five = wf("l04", "five") - 4; const ck = easeInOutCubic((f - five) / 34);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.08} ox={540} oy={820}>
        <Sky f={f} /><Cityscape f={f} base={700} burjH={520} cx={820} zoom={0.9} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <WinDefs />
          <rect x={-20} y={870} width={1120} height={26} fill="#2c2f55" /><rect x={-20} y={896} width={1120} height={8} fill="#7f87c4" opacity={0.6} />
          <path d={`M 60 870 Q 540 610 1020 870 Z`} fill="#c7963f" /><path d={`M 60 870 Q 540 640 1020 870 Z`} fill="url(#win1)" opacity={0.6} />
          <path d={`M 60 870 Q 540 610 1020 870`} fill="none" stroke="#ffe3a3" strokeWidth={8} />
          {[150, 330, 540, 750, 930].map((x) => <rect key={x} x={x - 9} y={850} width={18} height={30} fill="#f3d58a" />)}
          {/* train arrives */}
          <g transform={`translate(${-980 + t * 960} 0)`}>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={i * 250} y={928} width={238} height={86} rx={22} fill="#dfe6f7" /><rect x={i * 250 + 14} y={946} width={210} height={26} rx={8} fill="#ffe29a" opacity={0.9} /><rect x={i * 250} y={1000} width={238} height={14} fill="#c0392b" /></g>)}</g>
          {/* clock + closing sign */}
          <g opacity={clamp((f - five + 6) / 10)}><rect x={150} y={1040} width={780} height={150} rx={24} fill="#1a0f1e" stroke={RED} strokeWidth={4} />
            <Clock cx={262} cy={1115} r={56} h0={4} h1={5} k={ck} />
            <text x={350} y={1108} fontFamily={FONT} fontWeight={900} fontSize={50} fill={WHITE}>5 PM · STATION CLOSES</text><text x={350} y={1156} fontFamily={FONT} fontWeight={700} fontSize={27} fill="#ffb3a8">Burj Khalifa / Dubai Mall — or earlier if full</text></g>
        </svg>
      </Push>
      <Tag t="SOURCES · RTA NOTICE · KHALEEJ TIMES 30 DEC 2026" />
      <Chip x={60} y={190} w={960} t="BURJ KHALIFA / DUBAI MALL METRO STATION" c={GOLD2} at={wf("l03", "Metro") - 4} size={44} />
      <Illus t="ILLUSTRATION · NOT THE REAL STATION" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 4 : alternatives
const STATIONS = ["World Trade Centre", "Emirates Towers", "Financial Centre", "Business Bay"];
const S4: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s4.len; const hi = ["Financial Centre", "Business Bay"];
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.06}><Sky f={f} warm={0.2} /><Cityscape f={f} base={560} burjH={430} cx={880} zoom={0.85} /></Push>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,13,36,.4), rgba(7,13,36,.85) 55%)" }} />
      <Tag t="SOURCES · RTA · KHALEEJ TIMES · LINE ORDER NOT IMPLIED" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 186, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: WHITE, textShadow: "0 6px 24px #000" }}>USE THESE <span style={{ color: "#6fe0a4" }}>STATIONS</span></div>
      {STATIONS.map((s, i) => { const at = wf("l05", i < 2 ? "Business" : "Business") - 6 + i * 14; const k = easeOutCubic((f - at) / 12); const on = hi.includes(s); const x = 60 + (i % 2) * 490, y = 320 + Math.floor(i / 2) * 185;
        return f < at ? null : <div key={s} style={{ position: "absolute", left: x, top: y + (1 - k) * 20, width: 470, height: 160, opacity: k, background: "#0b1230ee", border: `3px solid ${on ? "#6fe0a4" : "#6b78b8"}`, borderRadius: 20, fontFamily: FONT, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", boxShadow: on ? "0 0 36px #6fe0a455" : "none" }}>
          <div style={{ fontWeight: 900, fontSize: 38, color: WHITE }}>{s}</div><div style={{ fontWeight: 700, fontSize: 22, color: on ? "#6fe0a4" : "#9fb4e8" }}>METRO STATION</div></div>; })}
      <Chip x={60} y={715} w={960} t="BURJ KHALIFA / DUBAI MALL — CLOSES 5 PM" c={RED} at={wf("l05", "Use") + 10} size={34} />
      <Chip x={60} y={815} w={470} t="WALK · OFFICIAL ROUTES" c={WHITE} at={wf("l05", "walking") - 4} size={28} />
      <Chip x={550} y={815} w={470} t="FREE SHUTTLE BUSES" c={AMBER} at={wf("l05", "shuttle") - 4} size={28} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 945, textAlign: "center", fontFamily: FONT, opacity: clamp((f - wf("l05", "forty-four") + 8) / 12) }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 12 }}><AnimatedCounter from={0} to={44} start={wf("l05", "forty-four") - 4} dur={36} size={170} /><span style={{ fontWeight: 900, fontSize: 70, color: GOLD2 }}>HOURS</span></div>
        <div style={{ fontWeight: 800, fontSize: 30, color: ICE }}>NONSTOP METRO · THU 31 DEC 5 AM → SAT 2 JAN 1 AM</div></div>
      <Illus t="SCHEMATIC CARDS · NOT A MAP" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 5 : crowds
const S5: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s5.len; const r = rng(9);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.1} oy={900}><Sky f={f} /><Cityscape f={f} base={1000} burjH={780} />
        <Fireworks f={f} bursts={[{ at: 18, x: 300, y: 300, c: "#7fe3ff" }, { at: 40, x: 780, y: 250, c: GOLD2 }, { at: 64, x: 540, y: 150, c: "#ff8ad8", r: 230 }]} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 150 }, (_, i) => { const x = r() * 1080, y = 1020 + r() * 200, s = 6 + (y - 1020) / 26, b = Math.sin(f / 10 + i) * 1.5; return <g key={i} opacity={0.85}><circle cx={x} cy={y - s * 2 + b} r={s * 0.55} fill="#0a0e24" /><rect x={x - s * 0.6} y={y - s * 1.5 + b} width={s * 1.2} height={s * 2} rx={s * 0.4} fill="#0a0e24" /></g>; })}</svg></Push>
      <Tag t="REPORTED EXPECTATION (SOCIAL POST) · NOT OFFICIAL" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 230, textAlign: "center", fontFamily: FONT, opacity: clamp((f - 8) / 12) }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline" }}><AnimatedCounter from={0} to={800000} start={10} dur={44} size={150} suffix="+" /></div>
        <div style={{ fontWeight: 900, fontSize: 36, color: GOLD2, marginTop: 6, textShadow: "0 4px 18px #000" }}>EXPECTED DOWNTOWN LAST YEAR</div>
        <div style={{ fontWeight: 800, fontSize: 25, color: "#ff9d8a", marginTop: 6 }}>REPORTED · NOT AN OFFICIAL ATTENDANCE COUNT</div></div>
      <Illus t="ILLUSTRATION · NOT LIVE FOOTAGE" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 6 : Kite Beach
const S6: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s6.len; const r = rng(21);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.09} oy={860}>
        <Sky f={f} warm={0.9} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#25306e" /><stop offset="1" stopColor="#0a1030" /></linearGradient></defs>
          <rect x={0} y={760} width={1080} height={520} fill="url(#sea)" />
          {Array.from({ length: 26 }, (_, i) => { const y = 780 + (i / 26) * 470, w = 40 + (y - 780) * 0.5, x = r() * 1080, sh = Math.sin(f / 12 + i * 1.7); return <rect key={i} x={x + sh * 20} y={y} width={w} height={3} fill="#9fb4ff" opacity={0.18 + 0.2 * Math.abs(sh)} />; })}
          {/* Burj Al Arab-STYLE sail silhouette (stylised) */}
          <g transform="translate(800 760)"><path d="M 0 0 L 0 -330 Q 120 -170 130 -20 Q 70 -10 0 0 Z" fill="#f4efe0" opacity={0.92} /><path d="M 0 -330 L 14 -330 L 14 0 L 0 0 Z" fill="#9aa6d8" /><rect x={-40} y={-10} width={190} height={14} fill="#c7963f" /></g>
          <rect x={0} y={1230} width={1080} height={100} fill="#3a2f4a" />
        </svg>
        <Fireworks f={f} bursts={[{ at: wf("l08", "Kite") + 20, x: 330, y: 330, c: "#7fe3ff", r: 210 }, { at: wf("l08", "Kite") + 44, x: 600, y: 240, c: GOLD2, r: 240 }, { at: wf("l08", "free") + 30, x: 220, y: 520, c: "#ff8ad8" }, { at: wf("l08", "Countdown") + 6, x: 760, y: 360, c: "#8cff9d" }, { at: wf("l08", "Countdown") + 28, x: 440, y: 180, c: "#ffd98a", r: 250 }]} sparks={34} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 70 }, (_, i) => { const x = r() * 1080, y = 1230 + r() * 70, s = 8 + r() * 6; return <g key={i}><circle cx={x} cy={y - s * 2} r={s * 0.55} fill="#0a0e24" /><rect x={x - s * 0.6} y={y - s * 1.5} width={s * 1.2} height={s * 2} rx={s * 0.4} fill="#0a0e24" /></g>; })}</svg>
      </Push>
      <Tag t="SOURCES · TIME OUT DUBAI 30 DEC · KHALEEJ TIMES" />
      <Chip x={60} y={190} w={960} t="KITE BEACH · FREE VIEWING" c={GOLD2} at={wf("l07", "celebrate") - 2} size={52} />
      <Chip x={60} y={305} w={470} t="FIRST-EVER SHOW" c={WHITE} at={wf("l08", "first") - 4} size={30} />
      <Chip x={550} y={305} w={470} t="4 MIN · 11:59 PM" c={AMBER} at={wf("l08", "Countdown") - 4} size={30} />
      <Chip x={60} y={400} w={960} t="ACCESS SUBJECT TO CAPACITY AND OFFICIAL INSTRUCTIONS" c={ICE} at={wf("l08", "free") + 8} size={24} />
      <Illus t="ILLUSTRATION · NOT LIVE FOOTAGE" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 7 : Global Village
const GV: [string, string][] = [["8 PM", "Philippines"], ["9 PM", "Thailand"], ["10 PM", "Bangladesh"], ["10:30 PM", "India"], ["11 PM", "Pakistan"], ["12 AM", "UAE"], ["1 AM", "Turkey"]];
const S7: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s7.len; const sev = wf("l09", "seven");
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.07} oy={700}><Sky f={f} warm={0.9} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M 80 760 Q 540 380 1000 760 L 1000 800 L 80 800 Z" fill="#7a4fb4" /><path d="M 80 760 Q 540 380 1000 760" fill="none" stroke="#ffe3a3" strokeWidth={7} />
          {Array.from({ length: 34 }, (_, i) => { const t = i / 33, x = 80 + t * 920, y = 760 - Math.sin(t * Math.PI) * 300 + (Math.sin(t * Math.PI) > 0 ? 0 : 0); return <circle key={i} cx={x} cy={y + 760 - 760 - 0} r={7} fill={["#ffd98a", "#ff8ad8", "#7fe3ff", "#8cff9d"][i % 4]} opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} />; })}
          {[230, 540, 850].map((x, i) => <g key={x}><rect x={x - 70} y={560 + (i === 1 ? -80 : 0)} width={140} height={240 + (i === 1 ? 80 : 0)} fill="#e9d9ff" /><ellipse cx={x} cy={560 + (i === 1 ? -80 : 0)} rx={80} ry={64} fill={["#c06fd0", "#e58ab8", "#8ab0e5"][i]} /><rect x={x - 28} y={700} width={56} height={100} rx={28} fill="#ffcf6a" opacity={0.9} /></g>)}
          <rect x={0} y={800} width={1080} height={420} fill="#1b1236" />
        </svg>
        <Fireworks f={f} bursts={[{ at: sev + 22, x: 280, y: 260, c: "#ff8ad8" }, { at: sev + 40, x: 780, y: 220, c: "#7fe3ff" }, { at: sev + 70, x: 520, y: 150, c: GOLD2, r: 230 }]} sparks={32} />
      </Push>
      <Tag t="SOURCE · GLOBALVILLAGE.AE EVENT PAGE · 31 DEC 2026" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 186, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1, color: WHITE, textShadow: "0 6px 24px #000", opacity: clamp(f / 10) }}><span style={{ color: GOLD2 }}>7</span> COUNTDOWNS<div style={{ fontSize: 40, color: "#ffb86b", marginTop: 8 }}>STARTING 8 PM</div></div>
      {GV.map(([t, c], i) => { const at = sev + 14 + i * 7; const k = easeOutCubic((f - at) / 10); const x = 50 + (i % 2) * 495, y = 880 + Math.floor(i / 2) * 78;
        return f < at ? null : <div key={t} style={{ position: "absolute", left: x, top: y + (1 - k) * 12, width: 480, opacity: k, background: "#0b1230ee", border: `2px solid ${i === 5 ? GOLD2 : "#6b78b8"}`, borderRadius: 14, padding: "6px 14px", fontFamily: FONT, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 28 }}><span style={{ color: i === 5 ? GOLD2 : WHITE }}>{t}</span><span style={{ color: "#c9d6f0" }}>{c}</span></div>; })}
      <Chip x={60} y={1135} w={960} t="ENTRY TICKET REQUIRED" c={AMBER} at={wf("l09", "ticket") - 4} size={36} />
      <Illus t="STYLISED ILLUSTRATION · NOT THE REAL ENTRANCE" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 8 : ending
const S8: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s8.len; const sig = easeOutCubic((f - (len - 90)) / 18); const wel = easeOutCubic((f - 6) / 16);
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Push len={len} from={1.0} to={1.12} oy={700}><Sky f={f} /><Cityscape f={f} base={1000} burjH={800} />
        <Fireworks f={f} bursts={[{ at: 10, x: 300, y: 330, c: "#7fe3ff", r: 230 }, { at: 24, x: 790, y: 280, c: GOLD2, r: 250 }, { at: 40, x: 540, y: 170, c: "#ff8ad8", r: 260 }, { at: 70, x: 200, y: 560, c: "#8cff9d" }, { at: 86, x: 880, y: 540, c: "#ffd98a" }, { at: 110, x: 520, y: 330, c: "#ff6b6b", r: 280 }, { at: 140, x: 330, y: 200, c: "#7fe3ff" }, { at: 160, x: 760, y: 160, c: GOLD2, r: 250 }]} /></Push>
      <div style={{ position: "absolute", left: 40, right: 40, top: 190, textAlign: "center", fontFamily: FONT, opacity: wel, transform: `translateY(${(1 - wel) * 30}px)` }}>
        <div style={{ fontWeight: 900, fontSize: 98, lineHeight: 0.98, color: WHITE, textShadow: "0 8px 30px #000" }}>WELCOME<br /><span style={{ color: GOLD2 }}>2027</span></div></div>
      <AbsoluteFill style={{ opacity: sig, background: "radial-gradient(circle at 50% 40%, rgba(18,28,70,.0) 0%, rgba(6,10,26,.72) 70%)" }}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 520, textAlign: "center", fontFamily: FONT, color: WHITE }}>
          <div style={{ fontSize: 34, fontWeight: 800, color: GOLD2, letterSpacing: ".14em" }}>DAWOUD & AGENTOON</div>
          <div style={{ fontSize: 66, fontWeight: 900, marginTop: 10, textShadow: "0 6px 24px #000" }}>FOLLOW <span style={{ color: "#6fe0a4" }}>@agentoon.ai</span></div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#c9d6f0", marginTop: 8 }}>Real AI Tools • Skills • Automation</div></div>
        <div style={{ position: "absolute", left: 50, right: 50, top: 1075, fontFamily: FONT, fontSize: 21, lineHeight: 1.3, color: "#9fb4e8", textAlign: "center" }}>Check RTA and Dubai Police for live updates; timings can change. Sources: RTA (22 Dec 2026), Dubai Media Office via Khaleej Times (30 Dec), Time Out Dubai (30 Dec), Global Village. City pictures are illustrations.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };

// ------------------------------------------------------------------ presenters (full body, legs visible, outline automatic)
const KEY: Record<string, [string, string, number][]> = {
  l01: [["Burj", "pointUp", 40], ["Check", "openPalm", 40]], l02: [["four", "openPalm", 34], ["eleven", "pointUp", 40], ["Timings", "explain", 44]], l04: [["Yes", "openPalm", 30], ["five", "pointUp", 40]],
  l05: [["Business", "explain", 40], ["walking", "openPalm", 34], ["forty-four", "pointUp", 40]], l06: [["eight", "openPalm", 44]], l08: [["Kite", "pointUp", 36], ["free", "openPalm", 36]],
  l09: [["seven", "pointUp", 40], ["ticket", "openPalm", 36]], l11: [["Share", "openPalm", 44], ["Happy", "explain", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = { l03: [["Metro", "point", 40]], l07: [["celebrate", "present", 40]], l10: [["better", "present", 46]] };
const LAYOUT: Record<string, { dx: number; rx: number; sc: number }> = { s1: { dx: 40, rx: 830, sc: 1 }, s2: { dx: 24, rx: 850, sc: 1 }, s3: { dx: 60, rx: 560, sc: 1 }, s4: { dx: 24, rx: 850, sc: 1 }, s5: { dx: 60, rx: 800, sc: 1 }, s6: { dx: 24, rx: 540, sc: 1 }, s7: { dx: 60, rx: 850, sc: 1 }, s8: { dx: 150, rx: 640, sc: 1.1 } };
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1]; const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)?.id ?? "s8";
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  let state: State = "idle"; let gesture = "openPalm"; let gT = 0; let look = 0.35; let mouth: any = {};
  if (cur?.who === "D") {
    state = "talking"; look = 0.55; mouth = mouthAt(cur.text, cur.sf, cur.ef, f, TL.lipE[f] ?? 0);
    for (const [w, g, hold] of KEY[cur.id] ?? []) { const wi = wordIndex(cur.text, w); if (wi < 0) continue; const wfr = wordFrame(cur.text, cur.sf, cur.ef, wi); const d = f - (wfr - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.min(1, d / 8, (hold - d) / 8); } }
  } else if (cur?.who === "A") { state = "listening"; look = 0.95; }
  if (f > last.ef - 30) state = "smiling";
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env: 0, look, gesture, gT: Math.max(0, gT), seed: 1 }); Object.assign(p, mouth); p.hy += nod;
  const aLines = TL.lines.filter((l) => l.who === "A");
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => { const wi = Math.max(0, wordIndex(l.text, w)); const a = wordFrame(l.text, l.sf, l.ef, wi) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  rp.lookX = cur?.who === "D" ? -5 : rp.lookX;
  const L = LAYOUT[sc]; const EH = 430 * L.sc, EW = (EH * 400) / 900, FEET = 1636, RW = 190 * L.sc;
  const fade = clamp((f - SC[sc].start) / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 540, background: "linear-gradient(180deg, rgba(7,13,36,0), rgba(7,13,36,.82) 50%)" }} />
      <div style={{ position: "absolute", left: L.dx, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: L.rx, top: FEET - 262 * (RW / 200) }}><Robot2 pose={rp} width={RW} shadow /></div>
    </AbsoluteFill>
  );
};
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? GOLD2 : "#6fe0a4";
  const parts = (l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]); const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1700, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 32, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 24, letterSpacing: ".1em", marginRight: 10 }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span>{cur.trim()}</div>;
};

export const Ep62: React.FC = () => (
  <AbsoluteFill style={{ background: MID }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /><Fade len={s.len} /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep62-mix.wav")} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ Reel cover (illustration; the red road is a stylised highlight, not a surveyed route)
export const Ep62Cover: React.FC = () => {
  const f = 40; const p = dawoudState("smiling", f, { env: 0, look: 0.5, gesture: "pointUp", gT: 1, seed: 1 });
  const rp = pose2(f, { speaking: [], gestures: [{ type: "point", from: 0, to: 200, hand: "R" }], seed: 3 });
  return (
    <AbsoluteFill style={{ background: MID }}>
      <Sky f={f} /><Cityscape f={f} base={900} burjH={760} />
      <svg width={0} height={0}><defs><radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" /><stop offset="1" stopColor="#000" /></radialGradient></defs></svg>
      <Road f={f} horizon={900} closed={1} />
      <Fireworks f={f + 20} bursts={[{ at: 20, x: 250, y: 330, c: "#7fe3ff", r: 230 }, { at: 24, x: 820, y: 260, c: GOLD2, r: 250 }, { at: 30, x: 540, y: 140, c: "#ff8ad8", r: 240 }]} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,10,26,.55) 0%, rgba(6,10,26,0) 34%, rgba(6,10,26,0) 62%, rgba(6,10,26,.9) 100%)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: GOLD2, letterSpacing: ".18em" }}>31 DEC 2026</div>
        <div style={{ fontWeight: 900, fontSize: 132, lineHeight: 0.95, color: WHITE, textShadow: "0 10px 36px #000", marginTop: 8 }}>DUBAI<br />TONIGHT</div>
        <div style={{ fontWeight: 900, fontSize: 56, color: RED, marginTop: 18, textShadow: "0 6px 24px #000" }}>ROAD CLOSURES<br />YOU MUST KNOW</div></div>
      <div style={{ position: "absolute", left: 40, top: 1210, width: 215, height: 484 }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 800, top: 1700 - 262 * (210 / 200) }}><Robot2 pose={rp} width={210} shadow /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1760, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 36, color: WHITE }}>DAWOUD & AGENTOON · <span style={{ color: "#6fe0a4" }}>@agentoon.ai</span></div>
      <Illus t="ILLUSTRATION" />
    </AbsoluteFill>
  );
};
