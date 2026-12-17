import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { T, prog } from "./tokens";

/** InvestorCard: implementation of the Figma component "InvestorCard" (1:6): 960x300, r24, navy fill, gold 3px stroke, 220x244 media slot, name 44/800 ivory, role 28/600 gold, figure 24/600 green. `media` is an image path under public/ (a logo or an authorised photo). */
export const InvestorCard: React.FC<{ name: string; role: string; figure: string; media?: string; mediaFit?: "cover" | "contain"; start?: number }> = ({ name, role, figure, media, mediaFit = "contain", start = 0 }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + 20); const q = (a: number) => prog(f, start + a, start + a + 12);
  return <div style={{ width: 960, height: 300, borderRadius: 24, background: T.navy, border: `3px solid ${T.gold}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 28, padding: 28, opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})`, boxShadow: "0 30px 70px rgba(0,0,0,.5)" }}>
    <div style={{ width: 220, height: 244, borderRadius: 16, background: "#fff", border: `2px solid ${T.gold}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{media ? <Img src={staticFile(media)} style={{ width: "100%", height: "100%", objectFit: mediaFit }} /> : null}</div>
    <div style={{ fontFamily: T.sans, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: T.ivory, opacity: q(6), transform: `translateX(${(1 - q(6)) * 30}px)` }}>{name}</div>
      <div style={{ fontSize: 28, fontWeight: 600, color: T.gold, opacity: q(12) }}>{role}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: T.green, opacity: q(18) }}>{figure}</div></div></div>;
};

export type Phase = { label: string; from: number; to: number; color: string; note?: string };
/** ConstructionTimeline: horizontal phase bars on a year axis that fill in order. from/to are years (fractions allowed); `now` marks a year with a vertical line. */
export const ConstructionTimeline: React.FC<{ phases: Phase[]; y0: number; y1: number; start: number; w?: number; now?: number }> = ({ phases, y0, y1, start, w = 900, now }) => {
  const f = useCurrentFrame(); const X = (y: number) => ((y - y0) / (y1 - y0)) * w;
  return <div style={{ position: "relative", width: w, height: phases.length * 96 + 70, fontFamily: T.sans }}>
    {Array.from({ length: Math.floor(y1 - y0) + 1 }, (_, i) => y0 + i).filter((y) => (y - y0) % Math.ceil((y1 - y0) / 6) === 0).map((y) => <div key={y} style={{ position: "absolute", left: X(y), top: 0, color: T.ivory, fontWeight: 700, fontSize: 22, transform: "translateX(-50%)", opacity: 0.8 }}>{y}<div style={{ position: "absolute", left: "50%", top: 30, width: 1, height: phases.length * 96 + 20, background: "rgba(234,229,218,.2)" }} /></div>)}
    {phases.map((ph, i) => { const p = prog(f, start + i * 10, start + i * 10 + 28); const right = X(ph.from) > w * 0.6;
      return <div key={i} style={{ position: "absolute", left: 0, top: 44 + i * 96, width: w, height: 80 }}>
        <div style={{ position: "absolute", [right ? "right" : "left"]: right ? w - X(ph.to) : X(ph.from), top: 0, fontWeight: 800, fontSize: 24, color: T.ivory, whiteSpace: "nowrap", opacity: p > 0.3 ? 1 : 0 } as React.CSSProperties}>{ph.label}</div>
        <div style={{ position: "absolute", left: X(ph.from), width: Math.max(6, (X(ph.to) - X(ph.from)) * p), height: 34, top: 34, borderRadius: 8, background: ph.color }} />
        {ph.note ? <div style={{ position: "absolute", left: X(ph.from), top: 72, fontWeight: 600, fontSize: 20, color: T.ivory, opacity: p > 0.9 ? 1 : 0 }}>{ph.note}</div> : null}</div>; })}
    {now !== undefined ? <div style={{ position: "absolute", left: X(now), top: 28, width: 4, height: phases.length * 96 + 30, background: T.lime, opacity: prog(f, start + 20, start + 32) }} /> : null}</div>;
};

/** ArchAnnotation: a dimension line between two screen points with end ticks and a label; draws on from `start`. */
export const ArchAnnotation: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; start: number; color?: string }> = ({ x1, y1, x2, y2, label, start, color = T.gold }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + 22); const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1), tx = Math.sin(a) * 16, ty = -Math.cos(a) * 16; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 70 }}>
    <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={4} /><line x1={x1 - tx} y1={y1 - ty} x2={x1 + tx} y2={y1 + ty} stroke={color} strokeWidth={4} />
    {p > 0.95 ? <line x1={x2 - tx} y1={y2 - ty} x2={x2 + tx} y2={y2 + ty} stroke={color} strokeWidth={4} /> : null}
    <g opacity={prog(f, start + 14, start + 26)}><rect x={mx - 110} y={my - 54} width={220} height={44} rx={10} fill={T.navy} stroke={color} strokeWidth={2} /><text x={mx} y={my - 22} textAnchor="middle" fill={T.ivory} fontFamily={T.sans} fontWeight={800} fontSize={28}>{label}</text></g></svg>;
};
