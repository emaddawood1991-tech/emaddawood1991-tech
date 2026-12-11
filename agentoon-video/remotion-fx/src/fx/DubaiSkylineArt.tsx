import React from "react";
/** DubaiSkylineArt: the static vector art of the DubaiSkyline layer, rendered ONCE to transparent PNGs (scripts/render_dubai_skyline.sh) so the video only moves images.
 *  ILLUSTRATIVE: a stylised Downtown Dubai silhouette (Burj Khalifa-style landmark), not a surveyed model. Deterministic (seeded). */
export const VW = 1200, VH = 700, GROUND = 690;
const rng = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

type Win = { x: number; y: number; on: number; warm: boolean };
type Tower = { x: number; w: number; h: number; top: number; wins: Win[]; shade: number };

/** top styles: 0 flat, 1 stepped, 2 pointed, 3 slanted, 4 crown (two-tier) */
const mkTowers = (seed: number, x0: number, x1: number, wmin: number, wmax: number, hmin: number, hmax: number, lit: number, gap: number): Tower[] => {
  const r = rng(seed); const out: Tower[] = []; let x = x0;
  while (x < x1) {
    const w = wmin + r() * (wmax - wmin); const h = hmin + r() * (hmax - hmin); const top = Math.floor(r() * 5);
    const cols = Math.max(2, Math.floor(w / 7)), rows = Math.floor(h / 10); const wins: Win[] = [];
    for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) { const on = r(); if (on < lit) wins.push({ x: 3 + i * 7 + ((w - cols * 7) / 2), y: j * 10, on: 0.5 + r() * 0.5, warm: r() < 0.72 }); }
    out.push({ x, w, h, top, wins, shade: r() }); x += w + gap * (0.4 + r());
  }
  return out;
};

const TowerShape: React.FC<{ t: Tower; fill: string; edge: string; winOp: number; base?: number }> = ({ t, fill, edge, winOp, base = GROUND }) => {
  const y0 = base - t.h; const { x, w } = t;
  let body: React.ReactNode;
  if (t.top === 1) body = <g><rect x={x} y={y0 + 16} width={w} height={t.h - 16} fill={fill} /><rect x={x + w * 0.18} y={y0 + 4} width={w * 0.64} height={14} fill={fill} /><rect x={x + w * 0.42} y={y0 - 12} width={w * 0.16} height={18} fill={fill} /></g>;
  else if (t.top === 2) body = <g><rect x={x} y={y0 + 18} width={w} height={t.h - 18} fill={fill} /><polygon points={`${x},${y0 + 18} ${x + w / 2},${y0 - 14} ${x + w},${y0 + 18}`} fill={fill} /></g>;
  else if (t.top === 3) body = <polygon points={`${x},${base} ${x},${y0 + 24} ${x + w},${y0} ${x + w},${base}`} fill={fill} />;
  else if (t.top === 4) body = <g><rect x={x} y={y0 + 10} width={w} height={t.h - 10} fill={fill} /><rect x={x + w * 0.1} y={y0} width={w * 0.8} height={12} fill={fill} /><rect x={x + w * 0.46} y={y0 - 22} width={w * 0.08} height={24} fill={fill} /></g>;
  else body = <rect x={x} y={y0} width={w} height={t.h} fill={fill} />;
  return (<g>{body}<rect x={x} y={y0 + 18} width={Math.max(1.2, w * 0.1)} height={t.h - 18} fill={edge} opacity={0.5} />
    {t.wins.map((q, i) => (<rect key={i} x={x + q.x} y={y0 + 18 + q.y} width={3} height={4.2} fill={q.warm ? "#ffd9a0" : "#bcd7ff"} opacity={q.on * winOp} />))}</g>);
};

/** Burj Khalifa-style landmark: stepped, tapering, Y-plan suggested by offset tiers and a lit/shade split (stylised, not to scale). */
const Burj: React.FC<{ cx: number; f: number }> = ({ cx, f }) => {
  const tiers: [number, number][] = [[62, 74], [54, 70], [47, 64], [40, 60], [34, 56], [28, 52], [22, 48], [16, 44], [11, 40]];
  let y = GROUND; const els: React.ReactNode[] = [];
  tiers.forEach(([w, h], i) => {
    const off = (i % 2 ? 3 : -3) * (1 - i / tiers.length); const x = cx - w / 2 + off; y -= h;
    els.push(<g key={i}><rect x={x} y={y} width={w} height={h + 1} fill="#222c4a" /><rect x={x + w * 0.55} y={y} width={w * 0.45} height={h + 1} fill="#141b33" />
      <rect x={x + w * 0.5 - 1} y={y} width={2} height={h + 1} fill="#2f3b61" opacity={0.7} />
      {Array.from({ length: Math.floor(h / 6) }, (_, k) => (<rect key={k} x={x + 4 + ((k * 7 + i * 3) % Math.max(1, w - 8))} y={y + 4 + k * 6} width={2.4} height={3} fill={k % 4 === 0 ? "#bcd7ff" : "#ffd9a0"} opacity={0.5 + 0.4 * ((k * 31 + i * 17) % 10) / 10} />))}
      <rect x={x - 3} y={y - 1} width={w + 6} height={3} fill="#2c3a63" /></g>);
  });
  const top = y; const spire = 96;
  els.push(<polygon key="sp" points={`${cx - 4.5},${top + 2} ${cx - 0.9},${top - spire} ${cx + 0.9},${top - spire} ${cx + 4.5},${top + 2}`} fill="#2b375e" />);
  els.push(<rect key="sp2" x={cx - 0.7} y={top - spire - 22} width={1.4} height={26} fill="#3a4872" />);
  const glow = 0.5 + 0.18 * Math.sin(f / 70);
  els.push(<ellipse key="gl" cx={cx} cy={top - spire * 0.6} rx={60} ry={110} fill="url(#burjGlow)" opacity={glow} />);
  return <g>{els}</g>;
};

const Cloud: React.FC<{ x: number; y: number; w: number; h: number; c: string; o: number }> = ({ x, y, w, h, c, o }) => (<g opacity={o} fill={c}><ellipse cx={x} cy={y} rx={w * 0.5} ry={h * 0.5} /><ellipse cx={x - w * 0.28} cy={y + h * 0.1} rx={w * 0.34} ry={h * 0.42} /><ellipse cx={x + w * 0.3} cy={y + h * 0.08} rx={w * 0.36} ry={h * 0.4} /></g>);


const Defs: React.FC = () => (<defs>
  <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1424" /><stop offset="0.38" stopColor="#1d2840" /><stop offset="0.7" stopColor="#4a4560" /><stop offset="0.9" stopColor="#c47e55" /><stop offset="1" stopColor="#e9a26b" /></linearGradient>
  <radialGradient id="burjGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb98a" stopOpacity="0.34" /><stop offset="1" stopColor="#ffb98a" stopOpacity="0" /></radialGradient>
  <filter id="cblur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
  <filter id="cblur2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10" /></filter></defs>);
export const SKY_W = 1200, SKY_H = 700, TOW_X0 = -160, TOW_W = 1520, CLOUD_W = 1500;
const DATA = (() => {
  const far = mkTowers(101, -120, VW + 120, 22, 44, 170, 330, 0.22, 4);
  const mid = mkTowers(202, -120, VW + 120, 28, 56, 150, 290, 0.3, 8).filter((t) => t.x < 690 || t.x > 840);
  const near = mkTowers(303, -140, VW + 140, 46, 92, 90, 210, 0.34, 14);
  const clouds = Array.from({ length: 9 }, (_, i) => { const r = rng(900 + i); return { x: r() * 1500, y: 60 + r() * 230, w: 260 + r() * 300, h: 50 + r() * 60, o: 0.35 + r() * 0.3 }; });
  const clouds2 = Array.from({ length: 7 }, (_, i) => { const r = rng(700 + i); return { x: r() * 1500, y: 20 + r() * 170, w: 340 + r() * 340, h: 60 + r() * 70, o: 0.4 + r() * 0.3 }; });
  return { far, mid, near, clouds, clouds2 };
})();
/** layer: sky | far | mid | near | cloudsA | cloudsB */
export const SkyArt: React.FC<{ layer: "sky" | "far" | "mid" | "near" | "cloudsA" | "cloudsB" }> = ({ layer }) => {
  if (layer === "sky") return (<svg width={SKY_W * 2} height={SKY_H * 2} viewBox={`0 0 ${SKY_W} ${SKY_H}`} style={{ display: "block" }}><Defs /><rect width={VW} height={VH} fill="url(#dsky)" /><ellipse cx={600} cy={GROUND - 40} rx={720} ry={150} fill="#ffa869" opacity={0.2} /></svg>);
  if (layer === "cloudsA" || layer === "cloudsB") { const B = layer === "cloudsB";
    return (<svg width={CLOUD_W * 2} height={SKY_H * 2} viewBox={`0 0 ${CLOUD_W} ${SKY_H}`} style={{ display: "block" }}><Defs />
      {B ? <g filter="url(#cblur)">{DATA.clouds2.map((c, i) => <Cloud key={i} {...c} c="#2a3350" />)}</g>
        : <g filter="url(#cblur2)">{DATA.clouds.map((c, i) => <Cloud key={i} {...c} c="#3c4260" />)}{DATA.clouds.slice(0, 5).map((c, i) => <ellipse key={"u" + i} cx={c.x} cy={c.y + c.h * 0.42} rx={c.w * 0.34} ry={c.h * 0.16} fill="#e59a68" opacity={0.28} />)}</g>}</svg>); }
  return (<svg width={TOW_W * 2} height={SKY_H * 2} viewBox={`${TOW_X0} 0 ${TOW_W} ${SKY_H}`} style={{ display: "block" }}><Defs />
    {layer === "far" ? DATA.far.map((t, i) => <TowerShape key={i} t={t} fill="#69678a" edge="#8a86a8" winOp={0.55} />) : null}
    {layer === "mid" ? <g>{DATA.mid.map((t, i) => <TowerShape key={i} t={t} fill="#3a3f63" edge="#59608a" winOp={0.8} />)}<Burj cx={760} f={0} /></g> : null}
    {layer === "near" ? DATA.near.map((t, i) => <TowerShape key={i} t={t} fill="#1b1f38" edge="#2f3558" winOp={1} />) : null}</svg>);
};
