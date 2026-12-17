import React from "react";
import { useCurrentFrame } from "remotion";
import { T, prog, clamp01, eio3 } from "./tokens";

/** BrowserWindow: window chrome with a URL that types itself. Children render in the page area. */
export const BrowserWindow: React.FC<{ url: string; w?: number; h?: number; typeStart?: number; cps?: number; children?: React.ReactNode; accent?: string; label?: string }> = ({ url, w = 900, h = 560, typeStart = 0, cps = 28, children, accent = T.lime, label }) => {
  const f = useCurrentFrame(); const n = Math.floor(Math.max(0, f - typeStart) * cps / 30);
  return <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", background: "#0B0F16", border: `2px solid ${accent}55`, boxShadow: "0 40px 90px rgba(0,0,0,.55)", position: "relative", fontFamily: T.sans }}>
    <div style={{ height: 62, background: "#1A2030", display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <i key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <div style={{ marginLeft: 16, flex: 1, height: 36, borderRadius: 18, background: "#0B0F16", color: T.ivory, fontFamily: T.mono, fontSize: 22, display: "flex", alignItems: "center", padding: "0 18px" }}>{url.slice(0, n)}<span style={{ opacity: Math.floor(f / 8) % 2 && n < url.length ? 1 : 0, color: accent }}>|</span></div>
      {label ? <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: 2, color: accent }}>{label}</span> : null}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 62, bottom: 0 }}>{children}</div></div>;
};

export type TermLine = { text: string; at: number; cps?: number; prompt?: string; color?: string };
/** TerminalType: lines typed character by character from frame `at`; deterministic (no timers). Output lines use prompt="" . */
export const TerminalType: React.FC<{ lines: TermLine[]; w?: number; h?: number; size?: number; style?: React.CSSProperties }> = ({ lines, w = 860, h = 460, size = 30, style }) => {
  const f = useCurrentFrame();
  let lastTyping = -1; lines.forEach((l, i) => { if (f >= l.at) lastTyping = i; });
  return <div style={{ width: w, height: h, background: "#0A0E14", padding: 28, boxSizing: "border-box", fontFamily: T.mono, fontSize: size, lineHeight: 1.5, color: T.ivory, overflow: "hidden", ...style }}>
    {lines.map((l, i) => { if (f < l.at) return null; const n = Math.floor((f - l.at) * (l.cps ?? 30) / 30); const shown = l.text.slice(0, n); const typing = n < l.text.length;
      return <div key={i} style={{ color: l.color ?? T.ivory, whiteSpace: "pre-wrap" }}><span style={{ color: T.lime }}>{l.prompt ?? "$ "}</span>{shown}{(typing || i === lastTyping) && Math.floor(f / 8) % 2 === 0 ? <span style={{ background: T.lime, color: T.lime }}>_</span> : null}</div>; })}
  </div>;
};

export type CursorKey = { x: number; y: number; t: number; click?: boolean };
/** CursorClick: an arrow cursor that glides through keyframes (frame t, x, y); a ripple ring marks each click. */
export const CursorClick: React.FC<{ keys: CursorKey[]; color?: string }> = ({ keys, color = T.lime }) => {
  const f = useCurrentFrame(); if (f < keys[0].t) return null;
  let i = 0; while (i < keys.length - 2 && f > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = eio3(clamp01((f - a.t) / Math.max(1, b.t - a.t)));
  const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
  const ripples = keys.filter((c) => c.click && f >= c.t && f < c.t + 18);
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 90 }}>
    {ripples.map((c, j) => { const p = (f - c.t) / 18; return <div key={j} style={{ position: "absolute", left: c.x - 40 * p - 6, top: c.y - 40 * p - 6, width: 12 + 80 * p, height: 12 + 80 * p, borderRadius: "50%", border: `4px solid ${color}`, opacity: 1 - p }} />; })}
    <svg width={60} height={60} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 4, top: y - 2, filter: "drop-shadow(0 4px 6px rgba(0,0,0,.5))" }}><path d="M3 2l15 9-6.5 1.6L8.5 19z" fill="#fff" stroke="#000" strokeWidth={1.2} /></svg></div>;
};

/** BeforeAfter: vertical split wipe; `before` is left until the handle passes it. Props: start, dur. */
export const BeforeAfter: React.FC<{ before: React.ReactNode; after: React.ReactNode; w: number; h: number; start: number; dur?: number; labels?: [string, string] }> = ({ before, after, w, h, start, dur = 40, labels = ["BEFORE", "AFTER"] }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + dur, eio3); const x = p * w;
  return <div style={{ position: "relative", width: w, height: h, overflow: "hidden", borderRadius: 20 }}>
    <div style={{ position: "absolute", inset: 0 }}>{before}</div>
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${w - x}px 0 0)` }}>{after}</div>
    <div style={{ position: "absolute", left: x - 2, top: 0, width: 4, height: h, background: T.lime }} />
    <div style={{ position: "absolute", left: 14, top: 12, fontFamily: T.sans, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: p > 0.05 ? T.green : T.red }}>{p > 0.05 ? labels[1] : labels[0]}</div></div>;
};

export type TreeItem = { depth: number; name: string; at: number; file?: boolean; hot?: boolean };
/** FileTree: folder structure that builds item by item. */
export const FileTree: React.FC<{ items: TreeItem[]; size?: number }> = ({ items, size = 34 }) => {
  const f = useCurrentFrame();
  return <div style={{ fontFamily: T.mono, fontSize: size, lineHeight: 1.55, color: T.ivory }}>{items.map((it, i) => { const p = prog(f, it.at, it.at + 10);
    return <div key={i} style={{ paddingLeft: it.depth * 34, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, color: it.hot ? T.lime : T.ivory, fontWeight: it.hot ? 800 : 500 }}>{it.file ? "▪ " : "▸ "}{it.name}</div>; })}</div>;
};
