import React from "react";
import { C, E, EO, clamp, lerp, mono, sans, pr } from "./kit";
import { LOGO_PATH } from "./logos";

/** THE WORLD: one persistent scene (animated storefront above ground, digital roots in the soil, five discovery nodes).
 *  Roots are drawn on in code (cubic Bezier subdivision), so each platform "grows" a root to the business on its narrated word. 1080 x 800 local units. */
export type NodeId = "google" | "apple" | "bing" | "yelp" | "bbb";
export const NODE: Record<NodeId, { x: number; y: number; name: string; c: string }> = {
  google: { x: 540, y: 478, name: "GOOGLE", c: "#4285F4" }, apple: { x: 140, y: 600, name: "APPLE", c: "#111318" }, bing: { x: 390, y: 706, name: "BING", c: "#00809D" },
  yelp: { x: 690, y: 706, name: "YELP", c: "#D32323" }, bbb: { x: 940, y: 600, name: "BBB", c: "#00608A" } };
type P = [number, number]; type Cub = [P, P, P, P];
const ROOT: Record<NodeId, Cub> = {
  google: [[540, 340], [540, 390], [540, 430], [540, 478]],
  apple: [[540, 478], [430, 470], [300, 520], [140, 600]], bing: [[540, 478], [500, 570], [450, 650], [390, 706]],
  yelp: [[540, 478], [580, 570], [630, 650], [690, 706]], bbb: [[540, 478], [650, 470], [790, 520], [940, 600]] };
const TWIG: Record<NodeId, { c: Cub; at: number }[]> = {
  google: [{ c: [[540, 380], [500, 392], [470, 400], [440, 420]], at: .5 }, { c: [[540, 400], [575, 410], [600, 420], [628, 444]], at: .6 }],
  apple: [{ c: [[420, 490], [400, 530], [380, 545], [350, 575]], at: .3 }, { c: [[300, 520], [270, 545], [250, 548], [225, 560]], at: .55 }, { c: [[240, 560], [235, 600], [225, 622], [205, 650]], at: .75 }],
  bing: [{ c: [[500, 560], [470, 575], [450, 580], [425, 600]], at: .35 }, { c: [[470, 620], [440, 635], [420, 640], [400, 655]], at: .65 }, { c: [[430, 670], [455, 690], [470, 700], [495, 720]], at: .85 }],
  yelp: [{ c: [[580, 560], [610, 575], [630, 580], [655, 600]], at: .35 }, { c: [[610, 620], [640, 635], [660, 640], [680, 655]], at: .65 }, { c: [[650, 670], [625, 690], [610, 700], [585, 720]], at: .85 }],
  bbb: [{ c: [[650, 470], [680, 500], [700, 505], [730, 520]], at: .3 }, { c: [[800, 520], [830, 545], [850, 548], [875, 562]], at: .55 }, { c: [[850, 560], [858, 600], [868, 622], [888, 650]], at: .75 }] };
const bez = (c: Cub, t: number): P => { const u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; };
const sub = (c: Cub, t0: number, t1: number): Cub => { const N = 40; const pts: P[] = []; for (let i = 0; i <= N; i++) pts.push(bez(c, lerp(t0, t1, i / N))); return [pts[0], pts[Math.round(N / 3)], pts[Math.round((2 * N) / 3)], pts[N]]; };   // sampled sub-curve (visually exact for smooth roots)
const dOf = (c: Cub) => `M${c[0][0]} ${c[0][1]} C${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]} ${c[3][0]} ${c[3][1]}`;
const poly = (c: Cub, t0: number, t1: number) => { const N = 28; let d = ""; for (let i = 0; i <= N; i++) { const p = bez(c, lerp(t0, t1, i / N)); d += (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); } return d; };

const Mark: React.FC<{ id: NodeId; s: number; gray?: boolean }> = ({ id, s, gray }) => {
  const col = gray ? "#A9A296" : NODE[id].c;
  if (id === "bing") return <text x={0} y={s * 0.12} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={s * 0.62} fill={col}>Bing</text>;
  if (id === "bbb") return <text x={0} y={s * 0.2} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={s * 0.72} fill={col} letterSpacing={-2}>BBB</text>;
  return <g transform={`translate(${-s / 2},${-s / 2}) scale(${s / 24})`}><path d={LOGO_PATH[id]} fill={col} /></g>;
};
export const PlatformNode: React.FC<{ id: NodeId; live: number; pulse?: number; mini?: boolean; label?: boolean }> = ({ id, live, pulse = 0, mini, label = true }) => {
  const n = NODE[id]; const r = 56 + pulse * 6; const on = live > 0.5;
  return (
    <g transform={`translate(${n.x},${n.y})`}>
      {pulse > 0 && <circle r={r + 10 + pulse * 14} fill="none" stroke={n.c} strokeWidth={4} opacity={0.35 * (1 - pulse)} />}
      <circle r={r} fill="#fff" stroke={on ? n.c : "#B5ADA0"} strokeWidth={on ? 7 : 5} strokeDasharray={on ? undefined : "9 9"} style={{ filter: "drop-shadow(0 6px 10px rgba(60,40,10,.22))" }} />
      <Mark id={id} s={52} gray={!on} />
      {!on && id !== "google" && <g transform="translate(40,-40)"><circle r={15} fill="#B5ADA0" /><text y={7} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={22} fill="#fff">?</text></g>}
      {on && <g transform="translate(40,-40)"><circle r={16} fill={C.green} stroke="#fff" strokeWidth={3} /><path d="M-7 0 L-2 6 L8 -6" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></g>}
      {label && !mini && <text y={r + 34} textAnchor="middle" fontFamily={mono} fontSize={22} letterSpacing={2} fill={C.ink} opacity={0.75}>{n.name}</text>}
    </g>);
};

const Person: React.FC<{ x: number; f: number; k: number; col: string; dir: number }> = ({ x, f, k, col, dir }) => {
  const bob = Math.abs(Math.sin(f / 6 + k)) * 3; const sw = Math.sin(f / 6 + k) * 6;
  return (<g transform={`translate(${x},${338 - bob}) scale(${dir},1)`}><rect x={-4} y={-14} width={8} height={14} rx={3} fill="#3A3128" transform={`rotate(${sw} 0 -14)`} /><rect x={-14} y={-52} width={28} height={42} rx={12} fill={col} stroke={C.ink} strokeWidth={3.5} /><circle cx={0} cy={-66} r={11} fill="#F2CDA6" stroke={C.ink} strokeWidth={3.5} /></g>);
};
export const Storefront: React.FC<{ f: number }> = ({ f }) => {
  const blink = Math.floor(f / 18) % 4 !== 3; const stripes = []; for (let i = 0; i < 10; i++) stripes.push(<path key={i} d={`M${330 + i * 40} 132 L${370 + i * 40} 132 L${370 + i * 40} 168 Q${350 + i * 40} 186 ${330 + i * 40} 168 Z`} fill={i % 2 ? "#FFF4DE" : C.red} stroke={C.ink} strokeWidth={3.5} />);
  return (
    <g>
      <polygon points="730,132 792,152 792,338 730,338" fill="#E4D6BA" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <polygon points="330,132 730,132 792,152 392,152" fill="#C9B995" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <rect x={330} y={132} width={400} height={206} fill="#FFF8EA" stroke={C.ink} strokeWidth={5} />
      <rect x={380} y={62} width={300} height={58} rx={10} fill={C.ink} /><text x={530} y={102} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={30} letterSpacing={2} fill="#FFF4DE">YOUR BUSINESS</text>
      <rect x={360} y={196} width={176} height={110} rx={8} fill="#BFE4EE" stroke={C.ink} strokeWidth={4.5} /><path d="M372 296 L420 206 M410 296 L470 206" stroke="#fff" strokeWidth={9} opacity={0.45} />
      <rect x={565} y={196} width={92} height={142} rx={6} fill="#8A5A34" stroke={C.ink} strokeWidth={4.5} /><circle cx={640} cy={272} r={5} fill="#F2C94C" />
      <g transform="translate(448,262)"><rect x={-44} y={-16} width={88} height={32} rx={8} fill={C.ink} /><text y={8} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={22} fill={blink ? "#3CFF8C" : "#1E5C38"}>OPEN</text></g>
      {stripes}
      <ellipse cx={690} cy={330} rx={22} ry={9} fill="#00000022" /><rect x={676} y={296} width={28} height={36} rx={5} fill="#B8643A" stroke={C.ink} strokeWidth={3.5} /><circle cx={690} cy={286} r={16} fill="#3E9B4F" stroke={C.ink} strokeWidth={3.5} />
    </g>);
};
export type Grow = { google: number; apple: number; bing: number; yelp: number; bbb: number };
export const World: React.FC<{ f: number; grow: Grow; ghost: number; active?: NodeId | null; pulse?: number; mini?: boolean; showLabels?: boolean; liveG?: boolean; glow?: number }> = ({ f, grow, ghost, active, pulse = 0, mini, showLabels = true, liveG = true, glow = 0 }) => {
  const dots: React.ReactNode[] = []; for (let i = 0; i < 70; i++) { const x = (i * 157) % 1000 + 40; const y = 360 + ((i * 89) % 420); dots.push(<circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill={C.soil2} opacity={0.7} />); }
  const ids: NodeId[] = ["apple", "bing", "yelp", "bbb"];
  return (
    <svg width={1080} height={800} viewBox="0 0 1080 800" style={{ overflow: "visible" }}>
      <rect x={20} y={338} width={1040} height={462} rx={34} fill={C.soil} stroke={C.ink} strokeWidth={5} /><rect x={20} y={332} width={1040} height={14} rx={7} fill="#6FB36B" stroke={C.ink} strokeWidth={4} />{dots}
      <Person x={120 + ((f * 0.8) % 180)} f={f} k={0} col={C.orange} dir={1} /><Person x={960 - ((f * 0.6) % 150)} f={f} k={2} col="#5B8DEF" dir={-1} />
      <Storefront f={f} />
      {ids.map((id) => { const g = clamp(grow[id]); const gh = clamp(ghost) * (1 - g); return gh > 0.01 ? (<g key={"gh" + id}><path d={poly(ROOT[id], 1, 1 - 0.42 * gh)} fill="none" stroke="#9A8F7E" strokeWidth={5} strokeDasharray="4 11" strokeLinecap="round" /><g transform={`translate(${bez(ROOT[id], 1 - 0.42 * gh)[0]},${bez(ROOT[id], 1 - 0.42 * gh)[1]})`}><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={C.red} strokeWidth={5} strokeLinecap="round" /></g></g>) : null; })}
      {(() => { const g = clamp(grow.google); return g > 0 ? <path d={poly(ROOT.google, 0, g)} fill="none" stroke={C.root} strokeWidth={10} strokeLinecap="round" /> : null; })()}
      {TWIG.google.map((tw, i) => (grow.google > tw.at ? <path key={i} d={poly(tw.c, 0, EO((grow.google - tw.at) / 0.4))} fill="none" stroke={C.rootL} strokeWidth={4} strokeLinecap="round" /> : null))}
      {ids.map((id) => { const g = clamp(grow[id]); if (g <= 0) return null; const tip = bez(ROOT[id], g); return (
        <g key={id}><path d={poly(ROOT[id], 0, g)} fill="none" stroke={glow > 0 ? "#F2A24A" : C.root} strokeWidth={8} strokeLinecap="round" /><path d={poly(ROOT[id], 0, g)} fill="none" stroke={C.rootL} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          {TWIG[id].map((tw, i) => (g > tw.at ? <path key={i} d={poly(tw.c, 0, EO((g - tw.at) / 0.35))} fill="none" stroke={C.rootL} strokeWidth={4} strokeLinecap="round" /> : null))}
          {g < 0.98 && <circle cx={tip[0]} cy={tip[1]} r={9} fill={C.orange} stroke="#fff" strokeWidth={3} />}</g>); })}
      <PlatformNode id="google" live={liveG ? 1 : 0} mini={mini} label={showLabels} />
      {ids.map((id) => <PlatformNode key={id} id={id} live={clamp(grow[id]) > 0.98 ? 1 : 0} pulse={active === id ? pulse : 0} mini={mini} label={showLabels} />)}
    </svg>);
};
