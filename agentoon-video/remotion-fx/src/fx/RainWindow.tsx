import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

/**
 * RainWindow: reusable, switchable environmental layer (Agentoon.ai Style 1 office).
 * Visual only (no audio). Draws rain OUTSIDE the existing office window: falling rain in three depth layers, small beads on the glass and a few
 * slow sliding drops, all clipped to a per-plate window-glass alpha mask rendered from the Blender office (so frame bars, chair, monitor and lamp stay in front).
 * Mount it between the plate image and the characters. Pass enabled={false} to switch it off. Deterministic (seeded, frame-driven).
 */
export type RainPlate = { mask: string; scale: number; seed: number; box: { x: number; y: number; w: number; h: number } };

const rng = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mod = (v: number, m: number) => ((v % m) + m) % m;

type Streak = { x: number; ph: number; v: number; len: number; w: number; a: number };
const mkStreaks = (n: number, r: () => number, p: RainPlate, vmin: number, vmax: number, lmin: number, lmax: number, w: number, a: number): Streak[] =>
  Array.from({ length: n }, () => ({ x: p.box.x - 0.15 * p.box.h + r() * (p.box.w + 0.3 * p.box.h), ph: r(), v: (vmin + r() * (vmax - vmin)) * p.scale, len: (lmin + r() * (lmax - lmin)) * p.scale, w: w * p.scale, a: a * (0.7 + 0.6 * r()) }));

const StreakLayer: React.FC<{ s: Streak[]; p: RainPlate; f: number; blur: number; slant: number; col: string }> = ({ s, p, f, blur, slant, col }) => (
  <g style={{ filter: blur ? `blur(${blur * p.scale}px)` : undefined }} stroke={col} strokeLinecap="round">
    {s.map((q, i) => { const span = p.box.h + q.len * 2; const y = p.box.y - q.len + mod(q.ph * span + f * q.v, span); const dx = q.len * slant;
      return <line key={i} x1={q.x + dx * 0.5} y1={y - q.len * 0.5} x2={q.x - dx * 0.5} y2={y + q.len * 0.5} strokeWidth={q.w} opacity={q.a} />; })}
  </g>);

/** unmasked: the caller already clips this layer with the same glass mask (e.g. DubaiSkyline children), so skip the per-layer mask (faster). Default false = unchanged behaviour. */
/** intensity (0..1, default 1): fraction of the streaks drawn; wet (0..1, default 1): fraction of glass beads / sliding drops (both used by the Class 05 weather change; defaults leave older episodes unchanged). */
export const RainWindow: React.FC<{ plate: RainPlate; enabled?: boolean; unmasked?: boolean; intensity?: number; wet?: number }> = ({ plate, enabled = true, unmasked = false, intensity = 1, wet = 1 }) => {
  const f = useCurrentFrame(); const [ready, setReady] = useState(false); const [h] = useState(() => delayRender("rain-mask"));
  useEffect(() => { const im = new Image(); im.onload = () => { setReady(true); continueRender(h); }; im.onerror = () => continueRender(h); im.src = staticFile(plate.mask); }, [plate.mask, h]);
  const model = React.useMemo(() => {
    const r = rng(plate.seed); const area = (plate.box.w * plate.box.h) / (plate.scale * plate.scale);
    const far = mkStreaks(Math.round(area / 1500), r, plate, 16, 24, 10, 20, 1.0, 0.2);
    const mid = mkStreaks(Math.round(area / 3400), r, plate, 30, 44, 20, 36, 1.5, 0.3);
    const near = mkStreaks(Math.round(area / 10500), r, plate, 60, 84, 40, 66, 2.2, 0.38);
    const beads = Array.from({ length: Math.round(area / 5600) }, () => ({ x: plate.box.x + r() * plate.box.w, y: plate.box.y + r() * plate.box.h, rx: (1.6 + r() * 3.4) * plate.scale, k: 1.15 + 0.35 * r(), a: 0.6 + 0.4 * r() }));
    const slide = Array.from({ length: 8 }, () => ({ x: plate.box.x + 0.06 * plate.box.w + r() * 0.88 * plate.box.w, per: 520 + r() * 520, off: r() * 1000, rx: (3.6 + r() * 2.6) * plate.scale, wob: r() * 6.28 }));
    return { far, mid, near, beads, slide };
  }, [plate]);
  if (!enabled || !ready || (intensity <= 0.001 && wet <= 0.001)) return null;
  const { box, scale: S } = plate; const sl = <T,>(a: T[], k: number) => a.slice(0, Math.ceil(a.length * Math.max(0, Math.min(1, k)))); const rk = Math.min(1, intensity * 1.35); const url = `url(${staticFile(plate.mask)})`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", ...(unmasked ? {} : { WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "1080px 1920px", maskSize: "1080px 1920px", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }) }}>
      {/* soft reflection of the existing exterior (orange sky / window light) on the glass: very subtle, never darkens or recolours the scene */}
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, mixBlendMode: "screen", opacity: 0.55, background: "linear-gradient(104deg, rgba(255,170,110,0) 12%, rgba(255,176,120,.10) 34%, rgba(255,200,150,.05) 44%, rgba(255,170,110,0) 60%), linear-gradient(180deg, rgba(255,200,160,.06), rgba(255,200,160,0) 40%)" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="bead" cx="50%" cy="58%" r="55%"><stop offset="0%" stopColor="#ffd9b0" stopOpacity={0.16} /><stop offset="70%" stopColor="#ffffff" stopOpacity={0.05} /><stop offset="100%" stopColor="#3a2418" stopOpacity={0.42} /></radialGradient>
          <linearGradient id="trail" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffe9d2" stopOpacity={0} /><stop offset="100%" stopColor="#ffe9d2" stopOpacity={0.34} /></linearGradient>
        </defs>
        {/* depth: far rain (small, soft, slow) -> mid -> near streaks (longer, faster, motion-blurred) */}
        <g opacity={rk}><StreakLayer s={sl(model.far, intensity)} p={plate} f={f} blur={0.7} slant={0.1} col="#dfe8ff" /></g>
        <g opacity={rk}><StreakLayer s={sl(model.mid, intensity)} p={plate} f={f} blur={0.35} slant={0.12} col="#eef2ff" /></g>
        <g opacity={rk}><StreakLayer s={sl(model.near, intensity)} p={plate} f={f} blur={0.9} slant={0.14} col="#fff4ea" /></g>
        {/* beads of water on the exterior glass: tiny lens-like droplets with a bright top-left glint and a warm bottom reflection */}
        {sl(model.beads, wet).map((b, i) => (<g key={i} opacity={b.a * Math.min(1, wet * 2)}>
          <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.rx * b.k} fill="url(#bead)" stroke="rgba(255,232,205,.45)" strokeWidth={0.55 * S} />
          <circle cx={b.x - b.rx * 0.32} cy={b.y - b.rx * b.k * 0.38} r={b.rx * 0.26} fill="#fff" opacity={0.85} />
          <ellipse cx={b.x + b.rx * 0.1} cy={b.y + b.rx * b.k * 0.5} rx={b.rx * 0.5} ry={b.rx * 0.16} fill="#ffb27a" opacity={0.38} /></g>))}
        {/* occasional drops slowly sliding down the glass, leaving a thin wet trail */}
        {sl(model.slide, wet).map((d, i) => { const p = mod((f + d.off) / d.per, 1); const vis = Math.min(1, p * 9) * Math.min(1, (1 - p) * 9); const y = box.y + 0.04 * box.h + 0.9 * box.h * Math.pow(p, 1.35); const x = d.x + Math.sin(p * 22 + d.wob) * 1.1 * S; const tl = Math.min(y - box.y, 130 * S * (0.5 + p));
          return (<g key={i} opacity={vis * 0.95}>
            <rect x={x - 0.7 * S} y={y - tl} width={1.4 * S} height={tl} fill="url(#trail)" />
            <ellipse cx={x} cy={y} rx={d.rx} ry={d.rx * 1.45} fill="url(#bead)" stroke="rgba(255,232,205,.55)" strokeWidth={0.6 * S} />
            <circle cx={x - d.rx * 0.3} cy={y - d.rx * 0.55} r={d.rx * 0.27} fill="#fff" opacity={0.9} />
            <ellipse cx={x} cy={y + d.rx * 0.8} rx={d.rx * 0.5} ry={d.rx * 0.17} fill="#ffb27a" opacity={0.4} /></g>); })}
      </svg>
    </div>);
};
