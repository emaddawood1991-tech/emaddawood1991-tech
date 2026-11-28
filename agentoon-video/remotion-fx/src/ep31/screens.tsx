import React from "react";
import { Img, OffthreadVideo, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import MK from "../../public/data/ep31-market.json";

/** Reusable animated office-screen system (Style 1): <ScreenSurface> maps any React content onto a physical screen quad with a homography
 *  (correct perspective), glare + light spill; content components below take an absolute frame `f` and a start frame `a`.
 *  Content logical size: monitor 1600x900, laptop 1500x955. */
export type P2 = [number, number];
export const K = { bg: "#060A14", panel: "#0E1626", line: "rgba(160,180,230,.22)", white: "#F2F5FF", dim: "#93A2C4", panic: "#FF5D6C", high: "#FFB454", low: "#38D6F5", lime: "#C6FF3D", green: "#3DDC97", violet: "#8B5CF6", paper: "#E9DDBE" };
export const sans = '"Inter","DejaVu Sans",Arial,sans-serif'; export const mono = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace';
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const pr = (f: number, a: number, b: number) => E((f - a) / (b - a));

/* ---------- homography: unit content rect -> screen quad ---------- */
function solve(A: number[][], b: number[]) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
export const matrix3d = (w: number, h: number, q: P2[]) => {
  const src: P2[] = [[0, 0], [w, 0], [w, h], [0, h]]; const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [X, Y] = q[i]; A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); b.push(X); A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); b.push(Y); }
  const [a, bb, c, d, e, f, g, hh] = solve(A, b); return `matrix3d(${a},${d},0,${g}, ${bb},${e},0,${hh}, 0,0,1,0, ${c},${f},0,1)`;
};
export const lerpQ = (a: P2[], b: P2[], t: number): P2[] => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t] as P2);

export const ScreenSurface: React.FC<{ quad: P2[]; w: number; h: number; glow: string; on?: number; z?: number; flat?: boolean; children: React.ReactNode }> = ({ quad, w, h, glow, on = 1, z = 24, flat, children }) => {
  const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1]); const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; const sz = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return (<>
    {!flat ? <div style={{ position: "absolute", left: cx - sz * 1.1, top: cy - sz * 0.9, width: sz * 2.2, height: sz * 1.8, borderRadius: "50%", background: `radial-gradient(ellipse, ${glow}55 0%, ${glow}18 40%, transparent 70%)`, mixBlendMode: "screen", opacity: on, zIndex: z - 1, pointerEvents: "none" }} /> : null}
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: matrix3d(w, h, quad), zIndex: z, overflow: "hidden", background: K.bg, opacity: 0.15 + 0.85 * on, fontFamily: sans, color: K.white, boxShadow: flat ? "0 0 0 6px rgba(160,180,230,.35)" : undefined, borderRadius: flat ? 18 : 0 }}>
      {children}
      {!flat ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,.17) 0%, rgba(255,255,255,.04) 30%, rgba(255,255,255,0) 44%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.35) 100%)", pointerEvents: "none" }} /> : null}
    </div></>);
};

/* ---------- chart helpers ---------- */
const MON = MK.monthly as number[][]; const FRW = MK.fredWeekly as [string, number][];
const sub = (a: number, b: number) => MON.filter((p) => p[0] >= a && p[0] <= b);
const Chart: React.FC<{ x0: number; x1: number; y0: number; y1: number; w: number; h: number; data: number[][]; prog: number; color?: string; log?: boolean; sw?: number; children?: (X: (x: number) => number, Y: (y: number) => number) => React.ReactNode; grid?: number[]; yTicks?: number[] }> = ({ x0, x1, y0, y1, w, h, data, prog, color = "#EAF1FF", log, sw = 4, children, grid = [], yTicks = [] }) => {
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w; const L = (v: number) => (log ? Math.log(v) : v); const Y = (y: number) => h - ((L(y) - L(y0)) / (L(y1) - L(y0))) * h;
  const d = data.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
  return (<svg width={w} height={h} style={{ position: "absolute", overflow: "visible" }}>
    {grid.map((g) => <g key={g}><line x1={X(g)} y1={0} x2={X(g)} y2={h} stroke="rgba(160,180,230,.14)" /><text x={X(g)} y={h + 26} fill={K.dim} fontSize={22} textAnchor="middle" fontFamily={sans}>{g}</text></g>)}
    {yTicks.map((g) => <g key={g}><line x1={0} y1={Y(g)} x2={w} y2={Y(g)} stroke="rgba(160,180,230,.12)" /><text x={-8} y={Y(g) + 7} fill={K.dim} fontSize={20} textAnchor="end" fontFamily={sans}>{g.toLocaleString()}</text></g>)}
    <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
    {children ? children(X, Y) : null}</svg>);
};
const Tag: React.FC<{ x: number; y: number; text: string; c: string; o?: number; dash?: boolean; size?: number }> = ({ x, y, text, c, o = 1, dash, size = 26 }) => (<div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", opacity: o, padding: "4px 12px", borderRadius: 10, border: `3px ${dash ? "dashed" : "solid"} ${c}`, background: "rgba(6,10,20,.88)", color: c, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", fontFamily: sans }}>{text}</div>);
const Head: React.FC<{ title: string; sub?: string; badge?: string; bc?: string }> = ({ title, sub: s, badge, bc = K.high }) => (<div style={{ position: "absolute", left: 40, right: 40, top: 22, display: "flex", alignItems: "baseline", gap: 18, fontFamily: sans }}><div style={{ fontWeight: 900, fontSize: 40, letterSpacing: 2 }}>{title}</div>{s ? <div style={{ fontSize: 24, color: K.dim, fontWeight: 600 }}>{s}</div> : null}{badge ? <div style={{ marginLeft: "auto", fontWeight: 900, fontSize: 22, color: bc, border: `2px solid ${bc}`, borderRadius: 8, padding: "2px 12px", letterSpacing: 1 }}>{badge}</div> : null}</div>);
const Foot: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 40, right: 40, bottom: 14, fontSize: 20, color: K.dim, fontFamily: sans, fontWeight: 600 }}>{text}</div>;

/* ---------- MONITOR CONTENT (1600x900) ---------- */
export const ScrHook: React.FC<{ t: number }> = ({ t }) => {
  const W = 1500, H = 560; const prog = pr(t, 0, 34); const yr = Math.round(1871 + 155 * prog); const zoom = 1 + 1.9 * pr(t, 36, 56); const pulse = 0.5 + 0.5 * Math.sin(t / 4);
  const data = MON.filter((p) => p[0] >= 1871); const x2026 = ((2026.5 - 1871) / (2036 - 1871)) * W;
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="S&P 500 · MONTHLY · 1871–2026" badge="HISTORICAL DATA" bc={K.low} />
    <div style={{ position: "absolute", right: 60, top: 80, fontWeight: 900, fontSize: 140, color: K.white, fontFamily: sans, opacity: 0.9 }}>{yr}</div>
    <div style={{ position: "absolute", left: 50, top: 230, width: W, height: H, transformOrigin: `${x2026}px ${H * 0.35}px`, transform: `scale(${zoom})` }}>
      <Chart x0={1871} x1={2036} y0={3} y1={9000} w={W} h={H} data={data} prog={prog} log sw={4 / Math.sqrt(zoom)} grid={[1900, 1950, 2000]}>{(X) => (<>
        <rect x={X(2026) - 10} y={0} width={20} height={H} fill={`rgba(255,180,84,${0.15 + 0.2 * pulse})`} />
        <line x1={X(2026)} y1={0} x2={X(2026)} y2={H} stroke={K.high} strokeWidth={3} strokeDasharray="10 8" opacity={pr(t, 34, 44)} /></>)}</Chart>
      <Tag x={x2026 - 70} y={-8} text="2026 ?" c={K.high} o={pr(t, 40, 52)} size={38} dash /></div>
    <Foot text="Monthly S&P composite (Shiller dataset, log scale) · latest close via FRED SP500, retrieved 2026-11-28" /></div>);
};

export const ScrBook: React.FC<{ t: number; tc: { pan: number; cop: number; ed: number } }> = ({ t, tc }) => {
  const pages = [["cover", "ep31/loc/cover.jpg", 0], ["title", "ep31/loc/title.jpg", 64], ["pred", "ep31/loc/pred.jpg", 150]] as const; const cur = t >= 150 ? 2 : t >= 64 ? 1 : 0;
  return (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 40%, #1b2440, #060A14)" }}><Head title="BENNER’S PROPHECIES · 1876" badge="LIBRARY OF CONGRESS · PUBLIC DOMAIN" bc={K.green} />
    {pages.map(([n, src, st], i) => { const p = pr(t, st, st + 26); const out = i < cur ? 1 : 0; const fold = (1 - p) * -90; return (<div key={n} style={{ position: "absolute", left: 80, top: 100, width: 620, height: 770, opacity: out ? 0 : 1, perspective: 1600 }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${i === 0 ? 0 : fold}deg)`, boxShadow: "0 24px 60px rgba(0,0,0,.6)", background: K.paper, overflow: "hidden", borderRadius: 6 }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {n === "pred" ? <div style={{ position: "absolute", left: "3%", right: "3%", top: "26%", height: "17%", border: `5px solid ${K.panic}`, borderRadius: 6, opacity: pr(t, 190, 205), boxShadow: `0 0 24px ${K.panic}88` }} /> : null}</div></div>); })}
    <div style={{ position: "absolute", left: 760, top: 110, width: 780, fontFamily: sans }}>
      <div style={{ fontSize: 30, color: K.dim, fontWeight: 700, opacity: pr(t, 10, 24) }}>Samuel Benner · “An Ohio Farmer” · Cincinnati, 1876</div>
      {[["1873", "FINANCIAL PANIC", tc.pan, K.panic], ["1875", "COPYRIGHT", tc.cop, K.high], ["1876", "FIRST EDITION", tc.ed, K.low]].map(([y, l, at, c]: any, i) => { const p = pr(t, at, at + 14); return (<div key={y} style={{ marginTop: 26, padding: "14px 22px", borderRadius: 16, border: `3px solid ${c}`, background: "rgba(10,16,32,.9)", opacity: p, transform: `translateX(${(1 - p) * 60}px)`, display: "flex", alignItems: "baseline", gap: 22 }}><span style={{ fontWeight: 900, fontSize: 72, color: c }}>{y}</span><span style={{ fontWeight: 900, fontSize: 38, letterSpacing: 2 }}>{l}</span></div>); })}
      <div style={{ marginTop: 28, fontSize: 25, color: "#CBD6F2", fontWeight: 600, lineHeight: 1.35, opacity: pr(t, 200, 214) }}>The 1876 book predicts price swings for pig-iron, hogs and corn through 1881 and “a financial crisis in the year 1891”. It makes no prediction for the 2020s.</div></div>
    <Foot text="Source: loc.gov/item/07031877 · Benner’s Prophecies of Future Ups and Downs in Prices (HB3711 .B43 1876) · scans from tile.loc.gov" /></div>);
};

const ROWS: { k: string; name: string; c: string; yrs: number[]; gaps: string }[] = [
  { k: "A", name: "PANIC YEARS", c: K.panic, yrs: [1999, 2019, 2035], gaps: "16 · 18 · 20 yr rhythm" }, { k: "B", name: "HIGH-PRICE YEARS", c: K.high, yrs: [2007, 2016, 2026, 2034], gaps: "8 · 9 · 10 yr rhythm" }, { k: "C", name: "LOW-PRICE YEARS", c: K.low, yrs: [2005, 2012, 2023, 2032], gaps: "7 · 9 · 11 yr rhythm" }];
export const ScrCycles: React.FC<{ t: number; tr: number[] }> = ({ t, tr }) => {
  const W = 1380, x0 = 1995, x1 = 2037; const X = (y: number) => ((y - x0) / (x1 - x0)) * W;
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="THE THREE CYCLE ROWS" sub="extended Benner chart" badge="CYCLE PROJECTION ≠ MARKET PRICES" bc={K.high} />
    <div style={{ position: "absolute", left: 130, top: 190, width: W, height: 560 }}>
      {[2000, 2010, 2020, 2030].map((g) => <div key={g} style={{ position: "absolute", left: X(g), top: 0, height: 560, borderLeft: "1px solid rgba(160,180,230,.16)" }}><span style={{ position: "absolute", top: 566, left: -26, color: K.dim, fontSize: 24, fontFamily: sans }}>{g}</span></div>)}
      <div style={{ position: "absolute", left: X(2026.5), top: -10, height: 580, borderLeft: `3px dashed ${K.white}`, opacity: 0.45 }}><span style={{ position: "absolute", top: -34, left: -34, color: K.white, fontSize: 22, fontWeight: 800 }}>NOW</span></div>
      {ROWS.map((r, ri) => { const rp = pr(t, tr[ri], tr[ri] + 16); return (<div key={r.k} style={{ position: "absolute", left: 0, top: ri * 185, width: W, height: 150, opacity: rp }}>
        <div style={{ position: "absolute", left: -110, top: 0, fontWeight: 900, fontSize: 30, color: r.c, width: 120, textAlign: "center", lineHeight: 1.05 }}>ROW {r.k}<div style={{ fontSize: 17, color: K.dim, fontWeight: 700, marginTop: 4 }}>{r.name}</div></div>
        <div style={{ position: "absolute", left: 0, top: 70, width: W, borderTop: `3px solid ${r.c}55` }} />
        {r.yrs.map((y, i) => { const p = pr(t, tr[ri] + 12 + i * 12, tr[ri] + 24 + i * 12); const fut = y >= 2026; const gap = i ? y - r.yrs[i - 1] : 0; return (<React.Fragment key={y}>
          {i ? <div style={{ position: "absolute", left: X(r.yrs[i - 1]) + 20, top: 40, width: Math.max(0, (X(y) - X(r.yrs[i - 1])) - 40) * p, borderTop: `4px ${fut ? "dotted" : "solid"} ${r.c}`, opacity: 0.9 }}><span style={{ position: "absolute", left: "50%", top: -36, transform: "translateX(-50%)", color: r.c, fontWeight: 900, fontSize: 28, background: K.bg, padding: "0 8px" }}>{gap}</span></div> : null}
          <div style={{ position: "absolute", left: X(y) - 17, top: 53, width: 34, height: 34, borderRadius: "50%", background: fut ? K.bg : r.c, border: `5px ${fut ? "dashed" : "solid"} ${r.c}`, transform: `scale(${0.3 + 0.7 * p})`, opacity: p }} />
          <div style={{ position: "absolute", left: X(y) - 40, top: 94, width: 80, textAlign: "center", color: "#fff", fontWeight: 800, fontSize: 28, opacity: p }}>{y}</div></React.Fragment>); })}
        <div style={{ position: "absolute", right: 4, top: -8, color: K.dim, fontSize: 22, fontWeight: 700 }}>{r.gaps}</div></div>); })}</div>
    <Foot text="Solid = years before 2026 · dashed/hollow = years after 2026 extended by the interval rule (not data) · years as published in secondary sources" /></div>);
};

export const ScrMarket: React.FC<{ t: number; tg: number; t99: number; t07: number; t23: number }> = ({ t, tg, t99, t07, t23 }) => {
  const W = 1380, H = 500; const prog = pr(t, 0, 50); const d = sub(1995, 2026.9); const GF = MK.facts.gfc, L22 = MK.facts.low2022, LT = MK.facts.latest;
  const pct = pr(t, tg, tg + 26); const shown = (GF.pct * pct).toFixed(1);
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="WHEN THE CHART LOOKED RIGHT" badge="VERIFIED HISTORICAL DATA" bc={K.green} />
    <div style={{ position: "absolute", left: 130, top: 150, width: W, height: H }}>
      <Chart x0={1995} x1={2027} y0={500} y1={8200} w={W} h={H} data={d} prog={prog} sw={5} grid={[2000, 2005, 2010, 2015, 2020, 2025]} yTicks={[2000, 4000, 6000, 8000]}>{(X, Y) => (<>
        <rect x={X(2007.8)} y={0} width={X(2009.2) - X(2007.8)} height={H} fill={`rgba(255,93,108,${0.22 * pr(t, tg - 10, tg)})`} />
        <circle cx={X(1999.5)} cy={Y(1330)} r={16} fill="none" stroke={K.panic} strokeWidth={5} opacity={pr(t, t99, t99 + 10)} /><circle cx={X(2007.8)} cy={Y(1500)} r={16} fill="none" stroke={K.high} strokeWidth={5} opacity={pr(t, t07, t07 + 10)} /><circle cx={X(2022.8)} cy={Y(3900)} r={16} fill="none" stroke={K.low} strokeWidth={5} opacity={pr(t, t23, t23 + 12)} />
        {pr(t, tg + 50, tg + 70) > 0 ? <path d={`M${X(2009.2)} ${Y(780)} Q ${X(2016)} ${Y(1500)} ${X(2022.8)} ${Y(3577)}`} fill="none" stroke={K.lime} strokeWidth={4} strokeDasharray="12 8" opacity={pr(t, tg + 50, tg + 70)} /> : null}</>)}</Chart>
      <Tag x={(1999.5 - 1995) / 32 * W} y={-26} text="1999 · PANIC YEAR" c={K.panic} o={pr(t, t99, t99 + 10)} size={22} /><Tag x={(2007.8 - 1995) / 32 * W} y={30} text="2007 · HIGH-PRICE YEAR" c={K.high} o={pr(t, t07, t07 + 10)} size={22} /><Tag x={(2022.8 - 1995) / 32 * W} y={280} text="2023 · LOW-PRICE YEAR" c={K.low} o={pr(t, t23, t23 + 12)} size={22} /></div>
    <div style={{ position: "absolute", left: 140, top: 680, display: "flex", gap: 28, fontFamily: sans, alignItems: "center", opacity: pr(t, tg - 6, tg + 6) }}>
      <div style={{ fontWeight: 900, fontSize: 110, color: K.panic }}>{shown}%</div>
      <div style={{ fontSize: 26, color: "#DCE6FF", fontWeight: 700, lineHeight: 1.3 }}>S&P 500 closing values<br /><b>{GF.peakClose.toLocaleString()}</b> (Oct 9, 2007) → <b>{GF.lowClose.toLocaleString()}</b> (Mar 9, 2009)</div>
      <div style={{ marginLeft: 30, fontSize: 26, color: "#DCE6FF", fontWeight: 700, lineHeight: 1.3, opacity: pr(t, tg + 56, tg + 70) }}><span style={{ color: K.lime }}>RECOVERY</span> · 2022 low <b>{L22.close.toLocaleString()}</b> (Oct 12, 2022)<br />→ latest <b>{LT.close.toLocaleString()}</b> (Nov 25, 2026) · about {LT.vsLow2022x.toFixed(1)}×</div></div>
    <Foot text="Chart: monthly averages (Shiller dataset). Closes: S&P 500 official closes per Atlanta Fed / Wikipedia table; 2022–2026 values: FRED SP500, retrieved 2026-11-28" /></div>);
};

export const ScrScore: React.FC<{ t: number; tm: number }> = ({ t, tm }) => {
  const Col = (x: number, title: string, c: string, items: [string, string][], st: number) => (<div style={{ position: "absolute", left: x, top: 130, width: 720 }}>
    <div style={{ fontWeight: 900, fontSize: 38, color: c, letterSpacing: 2 }}>{title}</div>
    {items.map(([y, s], i) => { const p = pr(t, st + i * 16, st + 16 + i * 16); return (<div key={y} style={{ marginTop: 18, padding: "14px 20px", borderRadius: 16, border: `3px solid ${c}`, background: "rgba(10,16,32,.9)", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, display: "flex", gap: 20, alignItems: "baseline" }}><span style={{ fontWeight: 900, fontSize: 56, color: c }}>{y}</span><span style={{ fontSize: 25, color: "#DCE6FF", fontWeight: 700, lineHeight: 1.25 }}>{s}</span></div>); })}</div>);
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="CLOSE MATCHES vs MISSED PREDICTIONS" badge="NO ACCURACY % SHOWN" bc={K.high} />
    {Col(40, "CLOSE MATCHES", K.green, [["2007", "high-price year · S&P 500 peaked Oct 9, 2007"], ["2023", "low-price year · market low was Oct 2022, then recovery"], ["1999", "panic year · dot-com peak followed in 2000"]], 10)}
    {Col(830, "MISSED / MISTIMED", K.panic, [["1911", "panic year · no major panic"], ["1965", "panic year · no major panic"], ["2019", "panic year · COVID crash came in Feb–Mar 2020"]], tm)}
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 70, padding: "14px 22px", borderRadius: 16, background: "rgba(255,180,84,.12)", border: `3px solid ${K.high}`, fontSize: 28, fontWeight: 800, color: "#FFE3B8", opacity: pr(t, tm + 60, tm + 76) }}>Showing only the hits can look impressive. A fair test counts the misses too.</div>
    <Foot text="Hits/misses as reported in secondary analyses; the 1876 book itself predicts only 1876–1891. Not a complete or statistical record." /></div>);
};

export const ScrProject: React.FC<{ t: number }> = ({ t }) => {
  const Y = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]; const sig: Record<number, [string, string]> = { 2026: ["PROJECTED HIGH", K.high], 2032: ["PROJECTED LOW", K.low], 2034: ["PROJECTED HIGH", K.high], 2035: ["PROJECTED PANIC", K.panic] }; const LT = MK.facts.latest, RC = MK.facts.record;
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="2026 → 2035 · WHAT THE CYCLE MARKS" badge="HISTORICAL PATTERN · NOT A FORECAST" bc={K.high} />
    <div style={{ position: "absolute", left: 60, top: 160, width: 1480, height: 330 }}>
      <svg width={1480} height={330} style={{ position: "absolute" }}><line x1={70} y1={140} x2={70 + 1340 * pr(t, 6, 60)} y2={140} stroke="rgba(190,205,240,.7)" strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" /></svg>
      {Y.map((y, i) => { const s = sig[y]; const p = pr(t, 10 + i * 6, 22 + i * 6); const x = 70 + (i * 1340) / 9; return (<React.Fragment key={y}>
        <div style={{ position: "absolute", left: x - 22, top: 118, width: 44, height: 44, borderRadius: "50%", border: `5px dashed ${s ? s[1] : "#7C8BB0"}`, background: s ? s[1] + "33" : K.bg, opacity: p, transform: `scale(${0.3 + 0.7 * p})` }} />
        <div style={{ position: "absolute", left: x - 50, top: 176, width: 100, textAlign: "center", fontWeight: 900, fontSize: 32, color: "#fff", opacity: p }}>{y}</div>
        {s ? <div style={{ position: "absolute", left: x - 80, top: y === 2026 || y === 2034 ? 40 : y === 2032 ? 230 : 40, width: 160, textAlign: "center", fontWeight: 900, fontSize: 21, color: s[1], opacity: p, lineHeight: 1.1 }}>{s[0]}</div> : <div style={{ position: "absolute", left: x - 60, top: 230, width: 120, textAlign: "center", fontWeight: 700, fontSize: 18, color: "#7C8BB0", opacity: p }}>no signal</div>}</React.Fragment>); })}</div>
    <div style={{ position: "absolute", left: 60, top: 530, width: 1480, padding: "20px 28px", borderRadius: 20, border: `3px solid ${K.green}`, background: "rgba(61,220,151,.07)", opacity: pr(t, 70, 90), fontFamily: sans }}>
      <div style={{ fontWeight: 900, fontSize: 24, color: K.green, letterSpacing: 2 }}>CURRENT VERIFIED DATA (FRED · S&P 500 · retrieved 2026-11-28)</div>
      <div style={{ display: "flex", gap: 40, marginTop: 10, fontSize: 30, fontWeight: 800 }}><span>Latest close <b style={{ color: K.white }}>{LT.close.toLocaleString()}</b> <span style={{ color: K.dim, fontSize: 20 }}>· {LT.date}</span></span><span>Record close <b>{RC.close.toLocaleString()}</b> <span style={{ color: K.dim, fontSize: 20 }}>· {RC.date}</span></span><span>vs record <b>{LT.belowRecordPct}%</b></span></div></div>
    <Foot text="Dotted = projected by the rule, never data. Current figures are separate from the historical cycle pattern." /></div>);
};

export const ScrRoadmap: React.FC<{ t: number; tr: number[]; hot: number }> = ({ t, tr, hot }) => {
  const R = [["2026", "REVIEW RISK", "Portfolio concentration, valuations, debt, emergency savings."], ["2027", "INVEST SYSTEMATICALLY", "Consider diversified long-term investing if suitable for your circumstances."], ["2028", "RESEARCH OPPORTUNITIES", "Earnings, valuations, interest rates, economic conditions."], ["2029", "REBALANCE", "Review allocations; avoid excessive exposure to one asset."], ["2030", "REVIEW LONG-TERM GOALS", "Liquidity needs, investment progress, market conditions."]];
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="2026–2030 · PLANNING ROADMAP" badge="ILLUSTRATIVE · NOT BENNER SIGNALS" bc={K.violet} />
    {R.map(([y, h, s], i) => { const p = pr(t, tr[i], tr[i] + 16); const on = hot === i; const sg = y === "2026"; return (<div key={y} style={{ position: "absolute", left: 40, top: 100 + i * 134, width: 1520, height: 118, borderRadius: 18, border: `3px solid ${on ? K.lime : "rgba(160,180,230,.4)"}`, background: on ? "rgba(198,255,61,.10)" : "rgba(14,22,38,.95)", opacity: p, transform: `translateX(${(1 - p) * 80}px) perspective(900px) rotateY(${(1 - p) * -12}deg)`, display: "flex", alignItems: "center", gap: 26, padding: "0 26px" }}>
      <div style={{ fontWeight: 900, fontSize: 64, color: on ? K.lime : "#fff", width: 170 }}>{y}</div>
      <div style={{ flex: 1 }}><div style={{ fontWeight: 900, fontSize: 34, letterSpacing: 1 }}>{h}</div><div style={{ fontSize: 24, color: "#C2CFEE", marginTop: 4, fontWeight: 600 }}>{s}</div></div>
      <div style={{ width: 300, textAlign: "center", padding: "8px 10px", borderRadius: 12, border: `3px ${sg ? "dashed" : "dotted"} ${sg ? K.high : "#7C8BB0"}`, color: sg ? K.high : "#9FB0D6", fontWeight: 900, fontSize: 22 }}>{sg ? "BENNER: HIGH-PRICE YEAR" : "BENNER: NO CYCLE SIGNAL"}</div></div>); })}
    <Foot text="The original cycle contains no specific turning points for 2027–2030. These are generic planning activities, not predictions or advice." /></div>);
};

export const ScrAssets: React.FC<{ t: number }> = ({ t }) => {
  const A: [string, string, number, string][] = [["DIVERSIFIED STOCK ETFs", "Market-wide swings; broad diversification", 2, "#8B5CF6"], ["INDIVIDUAL STOCKS", "Company-specific risk; needs valuation work", 3, "#38D6F5"], ["AI & SEMICONDUCTOR", "Valuation and sentiment risk · e.g. NVDA, MSFT, GOOGL, AMZN are examples of technology exposure", 3, "#C6FF3D"], ["GOVERNMENT & CORPORATE BONDS", "Interest-rate and credit risk", 1, "#3DDC97"], ["GOLD", "Price swings; no income", 2, "#FFB454"], ["REAL ESTATE", "Illiquid; rates and leverage matter", 2, "#FF9F6B"], ["CRYPTOCURRENCY", "Very high volatility", 3, "#FF5D6C"]];
  return (<div style={{ position: "absolute", inset: 0 }}><Head title="WHERE COULD PEOPLE INVEST?" badge="QUALITATIVE RISK · NO RETURN FORECASTS" bc={K.violet} />
    {A.map(([n, d, r, c], i) => { const p = pr(t, 8 + i * 9, 22 + i * 9); const col = i % 4, row = Math.floor(i / 4); return (<div key={n} style={{ position: "absolute", left: 40 + col * 385, top: 120 + row * 330, width: 365, height: 300, borderRadius: 22, border: `3px solid ${c}`, background: "rgba(14,22,38,.96)", padding: 20, opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * 40}deg) translateY(${(1 - p) * 40}px)`, fontFamily: sans }}>
      <div style={{ fontWeight: 900, fontSize: 28, color: c, lineHeight: 1.1, letterSpacing: 1 }}>{n}</div><div style={{ fontSize: 22, color: "#C8D3F0", marginTop: 10, fontWeight: 600, lineHeight: 1.25 }}>{d}</div>
      <div style={{ position: "absolute", left: 20, bottom: 18, fontSize: 22, fontWeight: 800, color: "#fff" }}>RELATIVE RISK {[0, 1, 2].map((k) => <span key={k} style={{ display: "inline-block", width: 22, height: 22, marginLeft: 6, borderRadius: "50%", background: k < r ? c : "transparent", border: `3px solid ${c}`, verticalAlign: "middle" }} />)}</div></div>); })}
    <div style={{ position: "absolute", left: 1195, top: 450, width: 365, height: 300, padding: 18, borderRadius: 22, border: `3px dashed ${K.high}`, color: "#FFE3B8", fontSize: 25, fontWeight: 800, lineHeight: 1.3, opacity: pr(t, 80, 96), fontFamily: sans }}>Research the fundamentals.<br />Diversify.<br />Avoid investing money you will need soon.<br /><span style={{ fontSize: 19, color: K.dim, fontWeight: 600 }}>Not a recommendation to buy any asset.</span></div></div>);
};

export const ScrFinal: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, #1d2750, #060A14)", textAlign: "center", fontFamily: sans }}>
  <div style={{ position: "absolute", left: 0, right: 0, top: 110, fontWeight: 900, fontSize: 120, letterSpacing: 3, opacity: pr(t, 0, 14) }}>STUDY HISTORY.</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, fontWeight: 900, fontSize: 120, letterSpacing: 3, color: K.lime, opacity: pr(t, 16, 30) }}>INVEST WITH EVIDENCE.</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 440, fontWeight: 800, fontSize: 52, color: K.high, opacity: pr(t, 50, 64) }}>FOLLOW @AGENTOON.AI</div>
  <div style={{ position: "absolute", left: 100, right: 100, top: 560, fontWeight: 800, fontSize: 40, color: "#DCE6FF", opacity: pr(t, 80, 94) }}>Do you think the Benner Cycle will be right again?</div>
  <div style={{ position: "absolute", left: 80, right: 80, bottom: 40, fontWeight: 600, fontSize: 25, color: K.dim, opacity: pr(t, 30, 44) }}>For educational purposes only. Historical patterns do not guarantee future results.</div></div>);

/* ---------- LAPTOP CONTENT (1500x955) ---------- */
const Browser: React.FC<{ url: string; label: string; children: React.ReactNode }> = ({ url, label, children }) => (<div style={{ position: "absolute", inset: 0, background: "#EEF1F7", fontFamily: sans }}><div style={{ height: 70, background: "#DDE3F0", display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}><div style={{ display: "flex", gap: 8 }}>{["#ff6b6b", "#ffcb6b", "#6bd68a"].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: "50%", background: c }} />)}</div><div style={{ flex: 1, background: "#fff", borderRadius: 18, padding: "8px 18px", fontSize: 26, color: "#3B4670", fontFamily: mono }}>{url}</div><div style={{ fontSize: 20, fontWeight: 900, color: "#B5530F", border: "2px solid #B5530F", borderRadius: 8, padding: "2px 10px" }}>{label}</div></div>{children}</div>);
export const LapLoc: React.FC<{ t: number }> = ({ t }) => (<Browser url="loc.gov/item/07031877" label="LOC RECORD + SCAN"><div style={{ position: "absolute", left: 40, top: 100, width: 520, height: 820, boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}><Img src={staticFile("ep31/loc/title.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
  <div style={{ position: "absolute", left: 610, top: 110, width: 850, color: "#18203F", fontSize: 38, lineHeight: 1.35 }}><b style={{ fontSize: 46 }}>Benner’s prophecies of future ups and downs in prices</b><div style={{ marginTop: 16, opacity: pr(t, 10, 24) }}>Contributor: Benner, Samuel · Cincinnati, The author, 1876</div><div style={{ opacity: pr(t, 24, 38) }}>Call number: HB3711 .B43 1876</div><div style={{ opacity: pr(t, 38, 52), marginTop: 14, color: "#1B6B3A", fontWeight: 800 }}>Rights: public domain — free to use and reuse</div><div style={{ opacity: pr(t, 52, 66), marginTop: 20, fontSize: 28, color: "#53608A" }}>Record data from the Library of Congress item API; page image from tile.loc.gov</div></div></Browser>);
export const LapFred: React.FC<{ t: number }> = ({ t }) => { const LT = MK.facts.latest, RC = MK.facts.record; return (<Browser url="fred.stlouisfed.org/series/SP500" label="REAL PAGE CAPTURE · 2026-11-28"><Img src={staticFile("ep31-fred.png")} style={{ position: "absolute", left: 0, top: 70, width: 1500, height: 885, objectFit: "cover", objectPosition: "top" }} />
  <div style={{ position: "absolute", right: 30, bottom: 30, width: 600, padding: "18px 22px", background: "rgba(10,16,32,.94)", borderRadius: 16, border: `3px solid ${K.green}`, color: "#fff", fontSize: 28, fontWeight: 700, lineHeight: 1.4, opacity: pr(t, 14, 30) }}><span style={{ color: K.green, fontWeight: 900 }}>CALCULATION</span><br />{LT.close.toLocaleString()} ÷ {RC.close.toLocaleString()} − 1 = <b>{LT.belowRecordPct}%</b></div></Browser>); };
export const LapDash: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "#0B0714" }}><OffthreadVideo src={staticFile("ep31-dashboard.mp4")} startFrom={Math.round(t % 480)} muted style={{ width: 1500, height: 955, objectFit: "cover" }} /><div style={{ position: "absolute", left: 14, bottom: 12, fontWeight: 900, fontSize: 22, color: "#C6FF3D", background: "rgba(0,0,0,.7)", padding: "2px 12px", borderRadius: 8, fontFamily: sans }}>REAL LOCAL DASHBOARD RECORDING (localhost)</div></div>);
export const LapCalc: React.FC<{ t: number }> = ({ t }) => { const G = MK.facts.gfc; const rows: [string, string][] = [[`${G.lowClose} ÷ ${G.peakClose} − 1`, `${G.pct.toFixed(2)}%`], ["3,577.03 → 7,182.78", "×2.01"], ["7,182.78 ÷ 7,818.93 − 1", "−8.1%"]]; return (<div style={{ position: "absolute", inset: 0, background: "#0B1020", padding: 50, fontFamily: mono, color: "#DCE6FF" }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.low, letterSpacing: 2 }}>CALCULATIONS · SOURCE-DATED</div>{rows.map(([a, b], i) => <div key={a} style={{ marginTop: 40, fontSize: 46, opacity: pr(t, 10 + i * 18, 24 + i * 18) }}>{a} <span style={{ color: K.lime, fontWeight: 900 }}>= {b}</span></div>)}<div style={{ position: "absolute", bottom: 40, left: 50, fontSize: 24, color: K.dim, fontFamily: sans }}>Closes: Atlanta Fed / Wikipedia table · FRED SP500 (retrieved 2026-11-28)</div></div>); };
