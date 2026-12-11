import React from "react";
import { rng } from "../../fx/math";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Dubai investment studio (layered 2D vector, 1080x1920).
 * Layers (back→front): night sky → skyline (3 depth layers, lit windows, Burj Khalifa-style spire) → window frame + glass reflections → wall + brand → analysis screens (animated) →
 * floor with reflections → holographic presentation table → presentation desk. Illustrative: the skyline is a stylised Dubai-like silhouette, NOT a surveyed map.
 */
const W = 1080, H = 1920;
const Tower: React.FC<{ x: number; w: number; h: number; base: number; fill: string; win: string; seed: number; f: number; lit: number }> = ({ x, w, h, base, fill, win, seed, f, lit }) => {
  const r = rng(seed); const cols = Math.max(2, Math.floor(w / 9)), rows = Math.floor(h / 13); const dots: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = r() < lit; const flick = (Math.sin(f / 40 + i * 1.7 + j * 0.9 + seed) > 0.985) ? 0.2 : 1; if (on) dots.push(<rect key={`${i}-${j}`} x={x + 4 + i * 9} y={base - h + 6 + j * 13} width={4} height={6} fill={win} opacity={0.55 * flick} />); }
  return <g><rect x={x} y={base - h} width={w} height={h} fill={fill} />{dots}</g>;
};
export const Studio: React.FC<{ f: number; chartA?: number; chartB?: number; floorOnly?: boolean }> = ({ f, chartA = 0, chartB = 0, floorOnly = false }) => {
  const sky: React.ReactNode[] = []; const far = rng(5), mid = rng(9), near = rng(13);
  const WIN = { x: 40, y: 120, w: 1000, h: 730 }; const base = WIN.y + WIN.h - 20;
  let x = WIN.x; while (x < WIN.x + WIN.w) { const w = 26 + far() * 40, h = 90 + far() * 190; sky.push(<Tower key={`f${x}`} x={x} w={w} h={h} base={base} fill="#1d2a52" win="#7f95d6" seed={Math.floor(x)} f={f} lit={0.25} />); x += w + 2; }
  x = WIN.x - 10; while (x < WIN.x + WIN.w) { const w = 34 + mid() * 50, h = 140 + mid() * 260; sky.push(<Tower key={`m${x}`} x={x} w={w} h={h} base={base} fill="#121c3d" win="#ffd89a" seed={Math.floor(x) + 7} f={f} lit={0.38} />); x += w + 6 + mid() * 14; }
  const nearT: React.ReactNode[] = []; x = WIN.x - 20; while (x < WIN.x + WIN.w) { const w = 50 + near() * 70, h = 60 + near() * 150; nearT.push(<Tower key={`n${x}`} x={x} w={w} h={h} base={base + 10} fill="#0a1128" win="#ffcf80" seed={Math.floor(x) + 3} f={f} lit={0.3} />); x += w + 10 + near() * 20; }
  const bx = 760, spireTop = base - 640; // Burj Khalifa-style stepped spire (stylised landmark)
  const burj = [[0, 38, 120], [-6, 30, 150], [-12, 22, 150], [-17, 14, 130], [-20, 9, 100]];
  let cy = base; const burjEls: React.ReactNode[] = [];
  burj.forEach(([dx, w, h], i) => { burjEls.push(<rect key={i} x={bx + dx - w / 2} y={cy - h} width={w} height={h} fill={i % 2 ? "#17224a" : "#1c2a58"} />); for (let k = 0; k < Math.floor(h / 14); k++) burjEls.push(<rect key={`w${i}-${k}`} x={bx + dx - w / 2 + 4} y={cy - h + 4 + k * 14} width={w - 8} height={3} fill="#9fb4ff" opacity={0.28} />); cy -= h - 8; });
  burjEls.push(<polygon key="sp" points={`${bx - 22},${cy + 8} ${bx - 21},${spireTop + 8} ${bx - 19},${cy + 8}`} fill="#222f62" />);
  burjEls.push(<rect key="spire" x={bx - 21.5} y={spireTop} width={3} height={cy - spireTop + 8} fill="#27366f" />);
  const blink = Math.sin(f / 12) > 0.4 ? 1 : 0.15;
  const bars = Array.from({ length: 9 }, (_, i) => { const t = Math.min(1, Math.max(0, chartA * 9 - i)); return 30 + i * 6 + Math.sin(i * 1.7) * 14 + 40 * t; });
  const line = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return `${(i === 0 ? "M" : "L")}${60 + t * 320},${150 - (Math.sin(t * 5) * 14 + t * 62) * Math.min(1, chartB * 1.2)}`; }).join(" ");
  const ringO = 0.35 + 0.25 * Math.sin(f / 18);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050a1c" /><stop offset="0.55" stopColor="#14214d" /><stop offset="0.85" stopColor="#4a3a62" /><stop offset="1" stopColor="#c07a58" /></linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1226" /><stop offset="1" stopColor="#0f1a36" /></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1631" /><stop offset="1" stopColor="#04070f" /></linearGradient>
        <linearGradient id="glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.16" /><stop offset="0.5" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
        <radialGradient id="holo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#c8f031" stopOpacity="0.55" /><stop offset="1" stopColor="#c8f031" stopOpacity="0" /></radialGradient>
        <clipPath id="win"><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} /></clipPath>
      </defs>
      {!floorOnly && <g>
      <rect width={W} height={H} fill="url(#wall)" />
      {/* ceiling light strips */}
      {[0, 1, 2].map((i) => <rect key={i} x={140 + i * 300} y={34 + i * 0} width={240} height={6} rx={3} fill="#ffd9a0" opacity={0.55} />)}
      <rect x={0} y={0} width={W} height={110} fill="#08101f" opacity={0.7} />
      {/* panoramic window */}
      <g clipPath="url(#win)"><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="url(#sk)" />
        <ellipse cx={560} cy={base - 20} rx={520} ry={90} fill="#e9a36b" opacity={0.18} />
        <g>{sky}</g><g>{burjEls}<circle cx={bx - 20} cy={spireTop - 2} r={3.5} fill="#ff4a3a" opacity={blink} /></g><g>{nearT}</g>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="url(#glare)" />
        <polygon points={`${WIN.x + 120},${WIN.y} ${WIN.x + 220},${WIN.y} ${WIN.x + 40},${WIN.y + WIN.h} ${WIN.x - 60},${WIN.y + WIN.h}`} fill="#fff" opacity={0.035} />
      </g>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={WIN.x + i * 250 - 4} y={WIN.y} width={8} height={WIN.h} fill="#05070f" />)}
      <rect x={WIN.x - 8} y={WIN.y - 8} width={WIN.w + 16} height={WIN.h + 16} fill="none" stroke="#1b2748" strokeWidth={10} />
      <rect x={WIN.x - 8} y={WIN.y + WIN.h} width={WIN.w + 16} height={14} fill="#0b1226" />
      {/* wall panels + brand */}
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 170} y={900} width={150} height={170} fill="#101b38" stroke="#18264a" />)}
      <text x={540} y={92} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={22} letterSpacing={9} fill="#C8F031" opacity={0.8}>AGENTOON.AI · INVESTMENT STUDIO</text>
      {/* analysis screens */}
      <g transform="translate(60,872)"><rect width={430} height={180} rx={10} fill="#050a18" stroke="#2c4a8a" strokeWidth={3} />
        <text x={16} y={26} fontFamily="Inter, Arial, sans-serif" fontSize={16} fontWeight={700} fill="#8ea8e0">ILLUSTRATIVE · MARKET ANALYSIS</text>
        <path d={line} fill="none" stroke="#C8F031" strokeWidth={3} strokeLinejoin="round" transform="translate(0,16)" />
        {bars.map((h, i) => <rect key={i} x={60 + i * 36} y={170 - h * 0.55} width={20} height={h * 0.55} fill={i % 3 === 0 ? "#C9A24B" : "#3f78ff"} opacity={0.85} />)}</g>
      <g transform="translate(590,872)"><rect width={430} height={180} rx={10} fill="#050a18" stroke="#2c4a8a" strokeWidth={3} />
        <text x={16} y={26} fontFamily="Inter, Arial, sans-serif" fontSize={16} fontWeight={700} fill="#8ea8e0">ILLUSTRATIVE · PORTFOLIO VIEW</text>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={30 + (i % 5) * 76} y={50 + Math.floor(i / 5) * 62} width={60} height={46} rx={6} fill={i === 3 && f > 120 ? "#7a2630" : "#14305f"} stroke={i === 3 && f > 120 ? "#ff5a4d" : "#C8F031"} strokeWidth={1.5} opacity={0.9} />)}</g>
      </g>}
      {/* floor */}
      <rect x={0} y={1480} width={W} height={440} fill="url(#floor)" />
      <rect x={0} y={1478} width={W} height={3} fill="#C8F031" opacity={0.35} />
      {[160, 420, 700, 930].map((px, i) => <rect key={i} x={px} y={1484} width={6} height={340} fill="#ffd9a0" opacity={0.06} />)}
      {/* holographic presentation table */}
      <g transform="translate(540,1640)">
        <ellipse rx={250} ry={52} fill="#0a1226" stroke="#1d2f5e" strokeWidth={3} />
        <ellipse rx={226} ry={44} fill="none" stroke="#C8F031" strokeWidth={2} opacity={ringO + 0.2} />
        <ellipse rx={170} ry={32} fill="none" stroke="#C8F031" strokeWidth={1.5} opacity={ringO} />
        <ellipse cy={-6} rx={190} ry={40} fill="url(#holo)" />
        {[-120, -70, -20, 40, 90, 130].map((bx2, i) => { const hh = 40 + ((i * 37) % 60) + 18 * Math.sin(f / 22 + i); return <g key={i}><rect x={bx2} y={-hh - 6} width={22} height={hh} fill="#C8F031" opacity={0.28} /><rect x={bx2} y={-hh - 6} width={22} height={4} fill="#C8F031" opacity={0.8} /></g>; })}
        
      </g>
      {/* presentation desk (back right) */}
      <g transform="translate(700,1540)"><rect width={340} height={14} rx={5} fill="#4a3826" /><rect x={14} y={14} width={10} height={86} fill="#2a2018" /><rect x={316} y={14} width={10} height={86} fill="#2a2018" />
        <rect x={40} y={-44} width={96} height={44} rx={4} fill="#050a18" stroke="#2c4a8a" /><path d="M 52,-12 L 72,-26 L 92,-18 L 120,-34" stroke="#C8F031" strokeWidth={2.5} fill="none" /></g>
    </svg>);
};
export const StudioPreview: React.FC = () => <div style={{ position: "absolute", inset: 0 }}><Studio f={90} chartA={1} chartB={1} /></div>;
