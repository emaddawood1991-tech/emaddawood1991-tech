import React from "react";
import { useCurrentFrame } from "remotion";
import { T, prog, eio3 } from "./tokens";

/** OrbitStage: children sit on a 3D stage that orbits (rotateY) by `deg` over `dur`, with perspective. */
export const OrbitStage: React.FC<{ children: React.ReactNode; start?: number; dur?: number; from?: number; to?: number; tilt?: number; persp?: number }> = ({ children, start = 0, dur = 120, from = -35, to = 35, tilt = 8, persp = 1400 }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + dur, (t) => t);
  return <div style={{ perspective: persp, width: "100%", height: "100%", position: "relative" }}><div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateY(${from + (to - from) * p}deg)` }}>{children}</div></div>;
};

/** ExplodedView: stacked slabs (e.g. building floors / layers) separate along Z and fan out vertically with labels. */
export const ExplodedView: React.FC<{ layers: { label: string; color: string; sub?: string }[]; start: number; w?: number; h?: number; gap?: number }> = ({ layers, start, w = 640, h = 120, gap = 150 }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + 40, eio3);
  return <div style={{ perspective: 1600, width: w + 420, height: layers.length * gap + 120, position: "relative" }}>
    <div style={{ position: "absolute", left: 160, top: 40, width: w, height: layers.length * gap, transformStyle: "preserve-3d", transform: "rotateX(58deg) rotateZ(-28deg)" }}>
      {layers.map((l, i) => { const idx = layers.length - 1 - i; const z = idx * (14 + p * 56); const y = i * (h * 0.12) * (1 - p);
        return <div key={i} style={{ position: "absolute", left: 0, top: y + i * 0, width: w, height: h, transform: `translateZ(${z}px)`, background: `${l.color}dd`, border: `3px solid ${l.color}`, borderRadius: 14, boxShadow: "0 0 0 2px rgba(0,0,0,.25)" }} />; })}
    </div>
    {layers.map((l, i) => { const idx = layers.length - 1 - i; const lp = prog(f, start + 16 + i * 4, start + 30 + i * 4);
      return <div key={i} style={{ position: "absolute", right: 0, top: 70 + (layers.length - 1 - idx) * (gap * 0.78) * p + 20, opacity: lp, transform: `translateX(${(1 - lp) * 30}px)`, fontFamily: T.sans }}>
        <div style={{ fontWeight: 900, fontSize: 34, color: l.color }}>{l.label}</div>{l.sub ? <div style={{ fontWeight: 600, fontSize: 22, color: T.ivory }}>{l.sub}</div> : null}</div>; })}
  </div>;
};

/** RackFocus: two layers; focus hands over from `near` to `far` (blur + scale + opacity) at `at`. */
export const RackFocus: React.FC<{ near: React.ReactNode; far: React.ReactNode; at: number; dur?: number; maxBlur?: number }> = ({ near, far, at, dur = 18, maxBlur = 14 }) => {
  const f = useCurrentFrame(); const p = prog(f, at, at + dur, eio3);
  return <div style={{ position: "absolute", inset: 0 }}>
    <div style={{ position: "absolute", inset: 0, filter: `blur(${p * maxBlur}px)`, opacity: 1 - p * 0.65, transform: `scale(${1 + p * 0.06})` }}>{near}</div>
    <div style={{ position: "absolute", inset: 0, filter: `blur(${(1 - p) * maxBlur}px)`, opacity: 0.35 + p * 0.65, transform: `scale(${0.96 + p * 0.04})` }}>{far}</div></div>;
};

/** LightDarkFlip: a purposeful theme change: the `dark` scene is revealed through a diagonal sweep over the `light` scene at `at`. One use per scene. */
export const LightDarkFlip: React.FC<{ light: React.ReactNode; dark: React.ReactNode; at: number; dur?: number }> = ({ light, dark, at, dur = 20 }) => {
  const f = useCurrentFrame(); const p = prog(f, at, at + dur, eio3); const x = -20 + p * 160;
  return <div style={{ position: "absolute", inset: 0 }}><div style={{ position: "absolute", inset: 0 }}>{light}</div>
    <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0 0, ${x}% 0, ${x - 25}% 100%, 0 100%)` }}>{dark}</div></div>;
};

/** MatchCutRing: a ring at (x,y) grows until it fills the frame; the next scene shows through the ring interior. */
export const MatchCutRing: React.FC<{ x: number; y: number; at: number; dur?: number; next: React.ReactNode; color?: string }> = ({ x, y, at, dur = 22, next, color = T.lime }) => {
  const f = useCurrentFrame(); const p = prog(f, at, at + dur, (t) => t * t); const r = 20 + p * 2300;
  if (f < at) return null;
  return <><div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at ${x}px ${y}px)` }}>{next}</div>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${Math.max(2, 10 - p * 8)}px solid ${color}`, opacity: 1 - p * 0.8, pointerEvents: "none" }} /></>;
};
