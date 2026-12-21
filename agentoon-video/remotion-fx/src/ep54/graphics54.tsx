import React from "react";
import { Img, staticFile, useCurrentFrame, spring } from "remotion";
import { clamp } from "../fx/math";
import { pr } from "../ep31/screens";

/** STYLE 5 · THE DAWOUD MASTERCLASS design system (Class 01 build).
 *  Palette: midnight navy, graphite, warm amber, ivory, electric cyan, emerald (verified efficiency), restrained red (errors/warnings).
 *  Type: editorial serif headings, clean sans body, mono for commands. */
export const S5 = { navy: "#0A1124", navy2: "#10192F", graphite: "#1B2236", amber: "#FFB347", ivory: "#F6F1E7", cyan: "#3FD8FF", emerald: "#36D399", red: "#FF5D6C", dim: "#9AA7C4", line: "rgba(190,205,240,.22)" };
export const serif = '"DejaVu Serif", Georgia, "Times New Roman", serif';
export const sans = '"Inter","DejaVu Sans",Arial,sans-serif';
export const mono = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace';
export const OFFICIAL_SRC = "ep54/src/official-usage-best-practices.png"; // real screenshot, 1200x1500, support.claude.com, page modified 2026-12-09
export const OW = 1200, OH = 1500;

/** Real source screenshot cropped to the narrated detail, with drawn-on highlights (source pixel coordinates). */
export type HL = { y: number; h: number; x?: number; w?: number; a: number; c?: string };
export const Official: React.FC<{ f: number; view: [number, number, number]; to?: [number, number, number]; t0?: number; t1?: number; hl?: HL[] }> = ({ f, view, to, t0 = 0, t1 = 1, hl = [] }) => {
  const k = to ? pr(f, t0, t1) : 0; const [x, y, w] = to ? [view[0] + (to[0] - view[0]) * k, view[1] + (to[1] - view[1]) * k, view[2] + (to[2] - view[2]) * k] : view;
  const s = 1600 / w;
  return (<div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#FBFAF7" }}>
    <div style={{ position: "absolute", left: -x * s, top: -y * s, width: OW * s, height: OH * s }}>
      <Img src={staticFile(OFFICIAL_SRC)} style={{ position: "absolute", left: 0, top: 0, width: OW * s, height: OH * s }} />
      {hl.map((r, i) => { const p = pr(f, r.a, r.a + 10); const c = r.c ?? S5.amber; const rx = (r.x ?? 336) * s, rw = (r.w ?? 560) * s;
        return <div key={i} style={{ position: "absolute", left: rx - 8, top: r.y * s - 4, width: rw * p + 16, height: r.h * s + 8, borderRadius: 12 * s / 2.5, background: `${c}33`, border: `${Math.max(3, 2 * s)}px solid ${c}`, opacity: p, boxShadow: `0 0 ${24 * s}px ${c}55` }} />; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "rgba(10,17,36,.92)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", fontFamily: sans, fontWeight: 800, fontSize: 25, color: S5.ivory }}>
      <span style={{ color: S5.emerald }}>REAL SCREENSHOT · support.claude.com</span><span style={{ color: S5.dim }}>Usage limit best practices · modified 2026-12-09</span></div>
  </div>);
};

/** Recreated chat UI shown on the monitor before the insert (clearly labelled). */
export const ScrChatLimit: React.FC<{ f: number }> = ({ f }) => {
  const fill = pr(f, 8, 70);
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, fontFamily: sans, color: S5.ivory, padding: 56 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 56, fontWeight: 700 }}>Claude</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 18px" }}>RECREATED UI · ILLUSTRATION</div></div>
    <div style={{ marginTop: 70, fontSize: 40, fontWeight: 700, color: S5.dim }}>SESSION USAGE</div>
    <div style={{ marginTop: 20, height: 56, borderRadius: 28, background: S5.graphite, overflow: "hidden" }}><div style={{ width: `${fill * 100}%`, height: "100%", background: fill > 0.9 ? S5.red : S5.amber, borderRadius: 28 }} /></div>
    <div style={{ marginTop: 34, fontSize: 46, fontWeight: 900, color: fill > 0.9 ? S5.red : S5.ivory }}>{fill > 0.9 ? "Limit reached. Resets in 5 hours." : `${Math.round(fill * 100)}% used`}</div>
    <div style={{ marginTop: 14, fontSize: 28, color: S5.dim }}>Paid plans have a five-hour session limit and weekly limits (official help).</div>
  </div>);
};

/** Two prompt panels: vague vs the ten-percent version (recreated, labelled). */
export const ScrPrompts: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const pa = pr(f, a, a + 14), pb = pr(f, b, b + 14);
  const Card: React.FC<{ title: string; text: string; c: string; p: number; x: number; stack: number }> = ({ title, text, c, p, x, stack }) => (
    <div style={{ position: "absolute", left: x, top: 130, width: 700, height: 680, borderRadius: 26, background: S5.navy2, border: `3px solid ${c}`, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, padding: 34, boxShadow: `0 0 50px ${c}33` }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: c }}>{title}</div>
      <div style={{ marginTop: 22, fontFamily: sans, fontWeight: 800, fontSize: 54, lineHeight: 1.2, color: S5.ivory }}>{text}</div>
      <div style={{ position: "absolute", left: 34, right: 34, bottom: 30 }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 26, color: S5.dim, letterSpacing: 2, marginBottom: 10 }}>RETRIES · ILLUSTRATION ONLY</div>
        <div style={{ display: "flex", gap: 10 }}>{Array.from({ length: stack }).map((_, i) => <div key={i} style={{ width: 54, height: 34, borderRadius: 10, background: c, opacity: 0.35 + 0.65 * pr(f, (stack === 1 ? b : a) + 30 + i * 8, (stack === 1 ? b : a) + 40 + i * 8) }} />)}</div></div></div>);
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy}, #0D1630)` }}>
    <div style={{ position: "absolute", left: 50, top: 40, fontFamily: sans, fontWeight: 800, fontSize: 30, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 16px" }}>RECREATED PROMPTS · OWN EXAMPLE</div>
    <Card title="VAGUE" c={S5.red} p={pa} x={40} stack={5} text="Write a post about my new coffee machine." />
    <Card title="THE 10% VERSION" c={S5.emerald} p={pb} x={860} stack={1} text="Write a friendly LinkedIn post for small cafe owners about my new espresso machine. Under 100 words. End with one question." />
  </div>);
};

/** Laptop notes: the three context lines typed on their words. */
export const ScrThree: React.FC<{ f: number; cues: number[] }> = ({ f, cues }) => {
  const L = [["WHO IT'S FOR", "small cafe owners"], ["WHAT LIMITS APPLY", "under 100 words, plain language"], ["WHAT GOOD LOOKS LIKE", "one clear question at the end"]];
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "70px 60px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ fontFamily: serif, fontSize: 64, fontWeight: 700 }}>Before I send it</div>
    <div style={{ marginTop: 14, fontSize: 28, fontWeight: 800, color: S5.amber }}>RECREATED NOTE · THREE LINES OF CONTEXT</div>
    {L.map(([k, v], i) => { const t = (f - cues[i]) ; const n = Math.max(0, Math.min(v.length, Math.floor(t / 1.6))); const on = pr(f, cues[i] - 4, cues[i] + 6);
      return <div key={i} style={{ marginTop: 52, opacity: on, transform: `translateX(${(1 - on) * 50}px)` }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 3, color: S5.cyan }}>{String(i + 1).padStart(2, "0")} · {k}</div>
        <div style={{ marginTop: 10, fontFamily: mono, fontSize: 60, color: S5.ivory }}>{v.slice(0, n)}<span style={{ opacity: n < v.length ? 1 : 0, color: S5.amber }}>▌</span>{n >= v.length ? <span style={{ color: S5.emerald, marginLeft: 18 }}>✓</span> : null}</div></div>; })}
  </div>);
};

/* ---------- screen-space overlays (not on a physical screen) ---------- */
export const Glass: React.FC<{ x: number; y: number; w: number; h: number; o?: number; children?: React.ReactNode; c?: string }> = ({ x, y, w, h, o = 1, children, c = S5.line }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, background: "linear-gradient(160deg, rgba(20,30,58,.82), rgba(10,17,36,.78))", border: `2px solid ${c}`, boxShadow: "0 24px 60px rgba(0,0,0,.45)", backdropFilter: "blur(6px)", opacity: o, transform: `translateY(${(1 - o) * 26}px)`, overflow: "hidden" }}>{children}</div>);

export const Tag: React.FC<{ text: string; c: string; size?: number }> = ({ text, c, size = 24 }) => (<span style={{ display: "inline-block", fontFamily: sans, fontWeight: 900, fontSize: size, letterSpacing: 2.5, color: c, border: `2px solid ${c}`, borderRadius: 10, padding: "2px 12px" }}>{text}</span>);

/** Hook card: a session-limit bar that fills and turns red (illustration). */
export const LimitCard: React.FC<{ f: number; out: number }> = ({ f, out }) => {
  const o = pr(f, 4, 14) * (1 - pr(f, out - 10, out)); const fill = pr(f, 10, 64);
  return (<Glass x={70} y={470} w={940} h={300} o={o}>
    <div style={{ padding: "26px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: S5.ivory }}>SESSION LIMIT</span><Tag text="ILLUSTRATION" c={S5.amber} size={22} /></div>
      <div style={{ marginTop: 26, height: 54, borderRadius: 27, background: S5.graphite, overflow: "hidden" }}><div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 27, background: fill > 0.92 ? S5.red : `linear-gradient(90deg, ${S5.emerald}, ${S5.amber})` }} /></div>
      <div style={{ marginTop: 22, fontFamily: serif, fontWeight: 700, fontSize: 52, color: fill > 0.92 ? S5.red : S5.ivory }}>{fill > 0.92 ? "Used up. Resets in 5 hours." : "Using it up…"}</div></div></Glass>);
};

export const Big: React.FC<{ f: number; a: number; out: number; text: string; y: number; c?: string; size?: number; sub?: string }> = ({ f, a, out, text, y, c = S5.ivory, size = 104, sub }) => {
  const p = spring({ frame: f - a, fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const o = clamp((f - a) / 6) * (1 - pr(f, out - 8, out));
  return (<div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", opacity: o, transform: `scale(${0.88 + 0.12 * p})` }}>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: c, textShadow: "0 6px 0 rgba(0,0,0,.55), 0 0 60px rgba(63,216,255,.25)" }}>{text}</div>
    {sub ? <div style={{ marginTop: 14, fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: S5.dim }}>{sub}</div> : null}</div>);
};

/** Retry spiral: chat bubbles build on the narrated words (illustration, labelled). */
export const RetrySpiral: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const items: [string, string, string][] = [["YOU", "Write me a post.", S5.cyan], ["CLAUDE", "Here is a generic post…", S5.dim], ["YOU", "No, not like that.", S5.red], ["YOU", "Try again.", S5.red]];
  const bar = pr(f, cues[0], cues[4] + 20); const o = 1 - pr(f, out - 10, out);
  return (<div style={{ position: "absolute", left: 60, right: 60, top: 430, opacity: o }}>
    {items.map(([who, t, c], i) => { const p = pr(f, cues[i], cues[i] + 10); const right = who === "YOU";
      return <div key={i} style={{ display: "flex", justifyContent: right ? "flex-end" : "flex-start", marginBottom: 14, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        <div style={{ maxWidth: 620, padding: "14px 26px", borderRadius: 26, background: right ? "rgba(63,216,255,.14)" : "rgba(27,34,54,.92)", border: `2px solid ${c}`, fontFamily: sans, fontWeight: 800, fontSize: 38, color: S5.ivory }}><span style={{ color: c, fontSize: 22, letterSpacing: 2, marginRight: 12 }}>{who}</span>{t}</div></div>; })}
    <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 18 }}><Tag text="ILLUSTRATION" c={S5.amber} size={20} />
      <div style={{ flex: 1, height: 22, borderRadius: 11, background: S5.graphite, overflow: "hidden" }}><div style={{ width: `${bar * 100}%`, height: "100%", background: `linear-gradient(90deg, ${S5.amber}, ${S5.red})` }} /></div>
      <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 26, color: S5.red, opacity: pr(f, cues[4], cues[4] + 10) }}>MORE LIMIT USED</span></div></div>);
};

/** 10-80-10 segmented bar. */
export const RuleBar: React.FC<{ f: number; cues: [number, number, number]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out); const S = [["10", "YOU", "CONTEXT", S5.cyan, 0.2], ["80", "CLAUDE", "THE WORK", S5.amber, 0.6], ["10", "YOU", "FINISH", S5.emerald, 0.2]] as const;
  return (<Glass x={50} y={430} w={980} h={330} o={o}>
    <div style={{ display: "flex", height: "100%", padding: 26, gap: 14, alignItems: "stretch" }}>
      {S.map(([n, who, what, c, fl], i) => { const p = pr(f, cues[i], cues[i] + 12); return (
        <div key={i} style={{ flex: fl * 10, borderRadius: 22, background: `${c}22`, border: `3px solid ${c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: p, transform: `scaleY(${0.7 + 0.3 * p})` }}>
          <div style={{ fontFamily: serif, fontWeight: 700, fontSize: i === 1 ? 150 : 96, lineHeight: 1, color: c }}>{n}%</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: i === 1 ? 34 : 24, letterSpacing: 3, color: S5.ivory, marginTop: 8 }}>{who}</div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: i === 1 ? 28 : 20, letterSpacing: 2, color: S5.dim }}>{what}</div></div>); })}</div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 20, color: S5.dim, letterSpacing: 2 }}>A TEACHING DEVICE, NOT A MEASURED SPLIT · FRAMING: IMAN GADZHI</div>
  </Glass>);
};

/** Series card + class progress rail. */
export const ClassRail: React.FC<{ f: number; n?: number }> = ({ f, n = 1 }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < n ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>01 / 08</span></div>);
