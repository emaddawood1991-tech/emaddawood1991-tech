import React from "react";
import { Img, staticFile, spring } from "remotion";
import { clamp } from "../fx/math";
import { pr } from "../ep31/screens";
import { S5, serif, sans, mono, Glass, Tag, Big, MC, QuoteBar, HL } from "../ep55/graphics55";
export { S5, serif, sans, mono, Glass, Tag, Big, MC, QuoteBar };
export type { HL };

/** STYLE 5 · CLASS 03 "STOP EXPLAINING YOURSELF TO CLAUDE EVERY TIME" motion-graphics package (memory, projects, instructions).
 *  Colours: memory cyan, projects amber, instructions emerald. Real material = cropped official help-page screenshots (support.claude.com, read 2026-12-22);
 *  everything else is labelled ILLUSTRATION / RECREATED. No real Claude UI recording exists in this build. */
export const P3 = { mem: "#3FD8FF", proj: "#FFB347", ins: "#36D399" };
export const SRC_PRJ = "ep56/src/official-projects-crop.png"; // full-page capture crop: x300-940, y500-1850 of support.claude.com projects article (modified 2026-12-19)
export const SRC_MEM = "ep56/src/official-memory-crop.png";   // crop: x300-940, y4200-5300 of the memory article (modified 2026-12-21)

/** Real screenshot crop with highlights; coordinates are in full-page pixels (ox, oy = crop origin). */
export const OfficialY: React.FC<{ f: number; src: string; ox: number; oy: number; cw: number; ch: number; view: [number, number, number]; hl?: HL[]; l1: string; l2: string }> = ({ f, src, ox, oy, cw, ch, view, hl = [], l1, l2 }) => {
  const [x, y, w] = view; const s = 1600 / w;
  return (<div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#F6F1E7" }}>
    <div style={{ position: "absolute", left: -(x - ox) * s, top: -(y - oy) * s, width: cw * s, height: ch * s }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: cw * s, height: ch * s }} />
      {hl.map((r, i) => { const p = pr(f, r.a, r.a + 10); const c = r.c ?? S5.amber;
        return <div key={i} style={{ position: "absolute", left: ((r.x ?? 323) - ox) * s - 8, top: (r.y - oy) * s - 4, width: (r.w ?? 575) * s * p + 16, height: r.h * s + 8, borderRadius: 10, background: `${c}30`, border: `${Math.max(3, 2 * s)}px solid ${c}`, opacity: p, boxShadow: `0 0 ${22 * s}px ${c}55` }} />; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "rgba(10,17,36,.94)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", fontFamily: sans, fontWeight: 800, fontSize: 25, color: S5.ivory }}>
      <span style={{ color: S5.emerald }}>{l1}</span><span style={{ color: S5.dim }}>{l2}</span></div>
  </div>);
};

/* ---------- recreated screens (labelled) ---------- */
export const ScrProjectsIdle: React.FC<{ f: number }> = ({ f }) => {
  const rows: [string, string][] = [["Agentoon Tutorial Demo", P3.proj], ["Client Work", S5.dim], ["Personal", S5.dim]]; const sel = Math.floor(f / 50) % 3;
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, fontFamily: sans, color: S5.ivory, padding: 50 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 56, fontWeight: 700 }}>Projects</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 18px" }}>RECREATED UI · ILLUSTRATION</div></div>
    {rows.map(([n, c], i) => (<div key={n} style={{ marginTop: 26, padding: "26px 32px", borderRadius: 22, background: i === sel ? `${P3.proj}22` : "rgba(255,255,255,.04)", border: `3px solid ${i === sel ? P3.proj : "rgba(255,255,255,.12)"}`, fontFamily: serif, fontWeight: 700, fontSize: 58, color: i === 0 ? P3.proj : S5.ivory }}>{n}</div>))}
  </div>);
};
export const ScrInstr: React.FC<{ f: number; cues: number[] }> = ({ f, cues }) => {
  const L = ["You are my AI tutorial assistant.", "Teach beginners step by step.", "Write in clear, professional English.", "Verify technical claims and use real demonstrations.", "Never invent software features or results."];
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "40px 54px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 52, fontWeight: 700, color: P3.ins }}>Project instructions</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 16px" }}>RECREATED UI</div></div>
    {L.map((t, i) => { const n = Math.max(0, Math.min(t.length, Math.floor((f - cues[i]) * 1.6))); return <div key={i} style={{ marginTop: 22, fontSize: 46, fontWeight: 700, lineHeight: 1.15, minHeight: 53, opacity: f >= cues[i] ? 1 : 0 }}><span style={{ color: P3.ins }}>• </span>{t.slice(0, n)}{n < t.length && f >= cues[i] ? <span style={{ color: S5.amber }}>▌</span> : null}</div>; })}
  </div>);
};
export const ScrPrompt: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const P = "Create a short beginner-friendly tutorial explaining what an MCP server does. Follow our project instructions and brand guidelines."; const n = Math.max(0, Math.min(P.length, Math.floor((f - a) * 1.2)));
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "40px 54px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 46, fontWeight: 700, color: P3.proj }}>Agentoon Tutorial Demo</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 16px" }}>RECREATED UI · PROMPT ONLY</div></div>
    <div style={{ marginTop: 30, fontSize: 30, fontWeight: 800, letterSpacing: 3, color: S5.dim }}>NEW CHAT IN THIS PROJECT</div>
    <div style={{ marginTop: 18, padding: "26px 32px", borderRadius: 22, background: "rgba(255,255,255,.06)", border: `3px solid ${P3.proj}`, fontSize: 54, fontWeight: 700, lineHeight: 1.2 }}>{P.slice(0, n)}<span style={{ color: S5.amber }}>▌</span></div>
    <div style={{ position: "absolute", left: 54, right: 54, bottom: 30, fontSize: 28, fontWeight: 800, color: S5.dim }}>YOUR PROJECT, YOUR RESPONSE · NOT SHOWN HERE</div>
  </div>);
};

/* ---------- screen-space overlays ---------- */
export const PathBar: React.FC<{ f: number; a: number; out: number; parts: string[]; c: string; note?: string }> = ({ f, a, out, parts, c, note }) => {
  const o = pr(f, a, a + 10) * (1 - pr(f, out - 8, out));
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 398, height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", borderRadius: 32, background: "rgba(8,13,28,.94)", border: `3px solid ${c}`, zIndex: 80, opacity: o, transform: `translateX(${(1 - o) * -40}px)`, boxShadow: `0 0 30px ${c}44`, overflow: "hidden" }}>
    {parts.map((p, i) => <React.Fragment key={i}>{i > 0 ? <span style={{ color: c, fontFamily: sans, fontWeight: 900, fontSize: 28 }}>›</span> : null}<span style={{ fontFamily: sans, fontWeight: 900, fontSize: 27, color: i === parts.length - 1 ? c : S5.ivory, whiteSpace: "nowrap" }}>{p}</span></React.Fragment>)}
    {note ? <span style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 700, fontSize: 20, color: S5.dim, whiteSpace: "nowrap" }}>{note}</span> : null}</div>);
};

/** Hook: the same briefing repeats in bubbles, then collapses into one organised project (illustration). */
export const MsgPile: React.FC<{ f: number; cues: number[]; collapse: number; folder: number; out: number }> = ({ f, cues, collapse, folder, out }) => {
  const D: [string, string][] = [["Who is your audience?", "MON"], ["Write in a clear, friendly tone.", "TUE"], ["Never invent features.", "WED"], ["Who is your audience?", "THU"], ["Write in a clear, friendly tone.", "FRI"]];
  const o = 1 - pr(f, out - 10, out); const col = pr(f, collapse, collapse + 14); const fo = pr(f, folder, folder + 14);
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    {D.map(([t, d], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 170, mass: 0.7 } }); const on = clamp((f - cues[i]) / 5);
      const x = 60 + (i % 2) * 70; const y = 436 + i * 56; const tx = 540 - (x + 300); const ty = 520 - y;
      return (<div key={i} style={{ position: "absolute", left: x, top: y, width: 600, height: 48, borderRadius: 24, background: i % 2 ? "rgba(63,216,255,.16)" : "rgba(27,34,54,.96)", border: `2px solid ${i % 2 ? S5.cyan : S5.dim}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", opacity: on * (1 - col), transform: `translate(${tx * col}px, ${ty * col}px) scale(${(0.85 + 0.15 * p) * (1 - 0.6 * col)})` }}>
        <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 27, color: S5.ivory }}>{t}</span><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 20, letterSpacing: 2, color: S5.red }}>{d}</span></div>); })}
    <div style={{ position: "absolute", left: 40, top: 716, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: S5.red, opacity: pr(f, cues[4], cues[4] + 8) * (1 - col) }}>THE SAME BRIEF, AGAIN AND AGAIN</div>
    <div style={{ position: "absolute", left: 50, top: 436, width: 980, height: 250, opacity: fo, transform: `scale(${0.85 + 0.15 * fo})` }}>
      <Glass x={0} y={0} w={980} h={250} o={fo} c={S5.amber}><div style={{ padding: "22px 36px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 50, color: S5.amber }}>▣ ONE PROJECT</span><Tag text="ILLUSTRATION" c={S5.amber} size={20} /></div>
        <div style={{ marginTop: 18, display: "flex", gap: 14 }}>{[["INSTRUCTIONS", P3.ins], ["KNOWLEDGE", P3.proj], ["MEMORY", P3.mem]].map(([t, c], i) => <div key={t} style={{ flex: 1, textAlign: "center", padding: "20px 0", borderRadius: 16, border: `3px solid ${c}`, background: `${c}1F`, fontFamily: sans, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, color: S5.ivory, opacity: pr(f, folder + 6 + i * 6, folder + 16 + i * 6) }}><span style={{ color: c }}>✓ </span>{t}</div>)}</div></div></Glass></div>
  </div>);
};

const IconMem: React.FC<{ c: string; f: number }> = ({ c, f }) => (<svg viewBox="0 0 200 150" width="210" height="158"><g stroke={c} strokeWidth="5" fill="none" strokeLinecap="round">
  {[[40, 40, 100, 70], [100, 70, 160, 35], [100, 70, 80, 120], [160, 35, 165, 105], [80, 120, 165, 105], [40, 40, 80, 120]].map(([a, b, x, y], i) => <line key={i} x1={a} y1={b} x2={x} y2={y} opacity={0.75} strokeDasharray="8 8" strokeDashoffset={-f * 1.2} />)}</g>
  {[[40, 40], [100, 70], [160, 35], [80, 120], [165, 105]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11 + Math.sin((f + i * 9) / 10) * 1.5} fill={`${c}44`} stroke={c} strokeWidth="5" />)}</svg>);
const IconFolder: React.FC<{ c: string }> = ({ c }) => (<svg viewBox="0 0 200 150" width="210" height="158"><path d="M14 40 q0 -14 14 -14 h46 l16 18 h92 q14 0 14 14 v68 q0 14 -14 14 h-154 q-14 0 -14 -14 z" fill={`${c}33`} stroke={c} strokeWidth="6" strokeLinejoin="round" /><rect x="40" y="58" width="120" height="14" rx="5" fill={c} opacity=".5" /><rect x="40" y="82" width="86" height="14" rx="5" fill={c} opacity=".35" /></svg>);
const IconDoc: React.FC<{ c: string }> = ({ c }) => (<svg viewBox="0 0 200 150" width="210" height="158"><path d="M52 12 h70 l34 34 v92 h-104 z" fill={`${c}26`} stroke={c} strokeWidth="6" strokeLinejoin="round" />{[56, 80, 104].map((y, i) => <rect key={y} x="68" y={y} width={[70, 62, 48][i]} height="9" rx="4" fill={c} opacity=".7" />)}<path d="M76 126 l10 10 l22 -22" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>);

/** Three connected 3D-tilted cards: Memory, Projects, Instructions. */
export const ThreeCore: React.FC<{ f: number; cues: number[]; out: number; y?: number; scale?: number }> = ({ f, cues, out, y = 440, scale = 1 }) => {
  const D: [string, string, string, number][] = [["MEMORY", "Remembers useful context", P3.mem, 22], ["PROJECTS", "Separate workspaces", P3.proj, 0], ["INSTRUCTIONS", "Rules for the results", P3.ins, -22]]; const o = 1 - pr(f, out - 10, out);
  return (<div style={{ position: "absolute", left: 0, right: 0, top: y, height: 360, opacity: o, zIndex: 66, perspective: 1100, transform: `scale(${scale})`, transformOrigin: "50% 0" }}>
    <svg viewBox="0 0 1080 360" style={{ position: "absolute", inset: 0 }}>{[[190, 540], [540, 890]].map(([a, b], i) => <line key={i} x1={a} y1="190" x2={b} y2="190" stroke={S5.dim} strokeWidth="5" strokeDasharray="12 10" strokeDashoffset={-f * 2} opacity={pr(f, cues[i + 1] - 6, cues[i + 1] + 8)} />)}</svg>
    {D.map(([n, d, c, rot], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const on = clamp((f - cues[i]) / 6);
      return (<div key={n} style={{ position: "absolute", left: 40 + i * 345, top: 8 + Math.sin((f + i * 24) / 20) * 6, width: 305, height: 332, borderRadius: 30, background: "linear-gradient(160deg, rgba(24,36,68,.95), rgba(10,17,36,.94))", border: `3px solid ${c}`, boxShadow: `0 26px 60px rgba(0,0,0,.55), 0 0 36px ${c}55`, opacity: on, transform: `rotateY(${rot * (1 - 0.35 * p)}deg) translateY(${(1 - p) * 50}px) scale(${0.88 + 0.12 * p})`, padding: "14px 16px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>{i === 0 ? <IconMem c={c} f={f} /> : i === 1 ? <IconFolder c={c} /> : <IconDoc c={c} />}</div>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: n.length > 9 ? 31 : n.length > 8 ? 38 : 48, color: c, marginTop: 4, whiteSpace: "nowrap" }}>{n}</div>
        <div style={{ marginTop: 6, fontFamily: sans, fontWeight: 800, fontSize: 27, lineHeight: 1.15, color: S5.ivory }}>{d}</div></div>); })}
  </div>);
};

/** Memory panel (beside the picture-in-picture): topics move into a memory note (illustration). */
export const MemoryPanel: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out)); const T = ["Audience: beginners", "Tone: clear, professional", "Deadline moved to Friday"];
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.94), rgba(10,17,36,.92))", border: `3px solid ${P3.mem}`, zIndex: 70, opacity: o, boxShadow: `0 0 40px ${P3.mem}44`, padding: "18px 26px", transform: `translateY(${(1 - o) * 24}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 42, color: P3.mem }}>MEMORY NOTES</span><Tag text="ILLUSTRATION" c={S5.amber} size={20} /></div>
    {T.map((t, i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ marginTop: 14, fontFamily: sans, fontWeight: 800, fontSize: 36, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}><span style={{ color: P3.mem }}>● </span>{t}</div>; })}
    <div style={{ position: "absolute", left: 26, right: 26, bottom: 16, fontFamily: sans, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: P3.mem, opacity: pr(f, cues[3], cues[3] + 10) }}>NEXT CHAT ALREADY KNOWS</div>
  </div>);
};

/** Memory controls: review, pause, reset, one chat off, with an honesty tag. */
export const ControlsPanel: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out)); const C: [string, string][] = [["REVIEW", S5.cyan], ["PAUSE", S5.amber], ["RESET", S5.red], ["THIS CHAT: OFF", P3.ins]];
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.94), rgba(10,17,36,.92))", border: `3px solid ${S5.amber}`, zIndex: 70, opacity: o, padding: "16px 22px", transform: `translateY(${(1 - o) * 24}px)` }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>{C.map(([t, c], i) => { const p = pr(f, cues[i], cues[i] + 8); return <div key={t} style={{ width: 292, boxSizing: "border-box", textAlign: "center", padding: "22px 0", borderRadius: 18, border: `3px solid ${c}`, background: `${c}22`, fontFamily: sans, fontWeight: 900, fontSize: t.length > 8 ? 29 : 36, letterSpacing: 1.5, color: S5.ivory, opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>{t}</div>; })}</div>
    <div style={{ marginTop: 14, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.red, letterSpacing: 1.5, opacity: pr(f, cues[4], cues[4] + 10) }}>NOT PERFECT RECALL · CHECK IT</div>
  </div>);
};

/** Three project folders (screen space). The first one is the demonstration project. */
export const FoldersRow: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const D: [string, string, string, string][] = [["AGENTOON", "TUTORIAL DEMO", P3.proj, "brand-guidelines (fictional)"], ["CLIENT", "WORK", S5.cyan, "client-brief"], ["PERSONAL", "PROJECT", P3.ins, "notes"]]; const o = 1 - pr(f, out - 10, out);
  return (<div style={{ position: "absolute", left: 0, right: 0, top: 436, height: 380, opacity: o, zIndex: 66, perspective: 1200 }}>
    {D.map(([a, b, c, doc], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 140, mass: 0.9 } }); const on = clamp((f - cues[i]) / 6); const open = i === 0 ? pr(f, cues[3], cues[3] + 12) : 0;
      return (<div key={a} style={{ position: "absolute", left: 40 + i * 345, top: 0, width: 305, height: 370, opacity: on, transform: `rotateY(${(i - 1) * 14 * (1 - 0.4 * p)}deg) translateY(${(1 - p) * 60}px)` }}>
        <div style={{ position: "absolute", left: 22, right: 22, top: 56 - open * 36, height: 140, borderRadius: 14, background: "#F6F1E7", transform: "rotate(-3deg)", boxShadow: "0 10px 24px rgba(0,0,0,.4)", padding: "16px 18px" }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 21, color: "#1a1204" }}>{doc.toUpperCase()}</div>{[0, 1, 2].map((k) => <div key={k} style={{ marginTop: 10, height: 9, width: `${[90, 70, 80][k]}%`, background: "#c9c1ae", borderRadius: 5 }} />)}</div>
        <svg viewBox="0 0 305 230" style={{ position: "absolute", left: 0, top: 96, width: 305, height: 230 }}><path d="M10 40 q0 -22 22 -22 h74 l24 26 h143 q22 0 22 22 v118 q0 22 -22 22 h-241 q-22 0 -22 -22 z" fill={`${c}30`} stroke={c} strokeWidth="6" strokeLinejoin="round" /><path d="M10 78 h285" stroke={c} strokeWidth="4" opacity=".6" /></svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 31, lineHeight: 1.1, letterSpacing: 1.5, color: i === 0 ? c : S5.ivory }}>{a}<br />{b}</div></div>); })}
    <div style={{ position: "absolute", left: 40, top: 352, fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: S5.amber, opacity: pr(f, cues[3], cues[3] + 10) }}>ILLUSTRATION · FICTIONAL SAMPLE DOCUMENT</div>
  </div>);
};

/** Instruction lines turn into rules connected to the project (illustration of the owner's demo text). */
export const RulesPanel: React.FC<{ f: number; cues: number[]; link: number; out: number }> = ({ f, cues, link, out }) => {
  const L = ["You are my AI tutorial assistant.", "Teach beginners step by step.", "Write in clear, professional English.", "Verify technical claims and use real demonstrations.", "Never invent software features or results."];
  const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out)); const lk = pr(f, link, link + 14);
  return (<div style={{ position: "absolute", left: 392, top: 1060, width: 650, height: 440, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.95), rgba(10,17,36,.93))", border: `3px solid ${P3.ins}`, zIndex: 70, opacity: o, boxShadow: `0 0 40px ${P3.ins}44`, padding: "14px 24px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 38, color: P3.ins }}>RULES</span><Tag text="DEMO TEXT" c={S5.amber} size={20} /></div>
    {L.map((t, i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ marginTop: 9, display: "flex", gap: 10, alignItems: "flex-start", fontFamily: sans, fontWeight: 800, fontSize: 30, lineHeight: 1.12, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}><span style={{ color: P3.ins }}>✓</span><span>{t}</span></div>; })}
    <div style={{ position: "absolute", left: 24, right: 24, bottom: 12, textAlign: "center", padding: "8px 0", borderRadius: 14, border: `3px solid ${S5.amber}`, background: `${S5.amber}22`, fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 1.5, color: S5.ivory, opacity: lk, transform: `scale(${0.92 + 0.08 * lk})` }}>→ EVERY CHAT IN THE PROJECT</div>
  </div>);
};

/** Knowledge panel: a fictional brand-guidelines file enters the project knowledge. */
export const KnowledgePanel: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out)); const d = pr(f, cues[0], cues[1]); const k = pr(f, cues[1], cues[1] + 10);
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.94), rgba(10,17,36,.92))", border: `3px solid ${P3.proj}`, zIndex: 70, opacity: o, boxShadow: `0 0 40px ${P3.proj}44`, padding: "16px 26px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 40, color: P3.proj }}>PROJECT KNOWLEDGE</span><Tag text="ILLUSTRATION" c={S5.amber} size={20} /></div>
    <div style={{ position: "absolute", left: 26, top: 96 + (1 - d) * -10, width: 230, padding: "12px 14px", borderRadius: 16, background: "#F6F1E7", color: "#1a1204", fontFamily: sans, fontWeight: 900, fontSize: 22, transform: `translateX(${d * 358}px)`, opacity: 1 - k }}>brand-guidelines.pdf<div style={{ fontSize: 18, fontWeight: 700, color: "#6b6350" }}>FICTIONAL SAMPLE DOCUMENT</div></div>
    <div style={{ position: "absolute", right: 26, top: 90, width: 250, height: 170, borderRadius: 18, border: `3px dashed ${P3.proj}`, background: `${P3.proj}1A`, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, paddingTop: 50 }}>{k > 0.5 ? <><span style={{ color: P3.ins, fontSize: 44 }}>✓</span><br />IN THE PROJECT</> : "DROP FILES"}</div>
    <div style={{ position: "absolute", left: 26, right: 26, bottom: 14, fontFamily: sans, fontWeight: 800, fontSize: 24, color: S5.dim }}>USED ACROSS ALL CHATS IN THE PROJECT</div>
  </div>);
};

/** Catch: context is not shared between chats unless it is in the project knowledge (official note). */
export const CatchCard: React.FC<{ f: number; cues: { head: number; no: number; yes: number }; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues.head - 6, cues.head + 6) * (1 - pr(f, out - 10, out)); const no = pr(f, cues.no, cues.no + 10), yes = pr(f, cues.yes, cues.yes + 10);
  return (<Glass x={50} y={430} w={980} h={340} o={o} c={S5.red}>
    <div style={{ padding: "16px 30px" }}>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 46, color: S5.red }}>ONE CATCH</div>
      <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 16, opacity: no }}>
        <div style={{ padding: "16px 24px", borderRadius: 16, border: `3px solid ${S5.dim}`, fontFamily: sans, fontWeight: 900, fontSize: 32, color: S5.ivory }}>CHAT A</div><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: S5.red }}>✗</span>
        <div style={{ padding: "16px 24px", borderRadius: 16, border: `3px solid ${S5.dim}`, fontFamily: sans, fontWeight: 900, fontSize: 32, color: S5.ivory }}>CHAT B</div>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 31, color: S5.red, lineHeight: 1.1 }}>NOT SHARED<br />BY DEFAULT</div></div>
      <div style={{ marginTop: 16, padding: "14px 22px", borderRadius: 16, border: `3px solid ${P3.ins}`, background: `${P3.ins}1F`, fontFamily: sans, fontWeight: 900, fontSize: 32, color: S5.ivory, opacity: yes, transform: `translateY(${(1 - yes) * 20}px)` }}><span style={{ color: P3.ins }}>✓ </span>PUT IT IN THE PROJECT KNOWLEDGE</div>
      <div style={{ marginTop: 10, fontFamily: sans, fontWeight: 700, fontSize: 21, color: S5.dim }}>support.claude.com · How can I create and manage projects? · modified 2026-12-19</div></div></Glass>);
};

/** Ordinary chat vs project chat (above the laptop insert). */
export const CompareCards: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 8, out); const a = pr(f, cues[0], cues[0] + 10), b = pr(f, cues[1], cues[1] + 10);
  const Card: React.FC<{ x: number; title: string; lines: string[]; foot: string; c: string; p: number }> = ({ x, title, lines, foot, c, p }) => (
    <div style={{ position: "absolute", left: x, top: 436, width: 480, height: 250, borderRadius: 24, background: "linear-gradient(160deg, rgba(20,30,58,.95), rgba(10,17,36,.93))", border: `3px solid ${c}`, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, padding: "14px 20px", boxShadow: `0 0 30px ${c}44` }}>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 36, color: c }}>{title}</div>
      {lines.map((t) => <div key={t} style={{ marginTop: 8, fontFamily: sans, fontWeight: 800, fontSize: 29, color: S5.ivory }}>{t}</div>)}
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 12, fontFamily: sans, fontWeight: 900, fontSize: 25, letterSpacing: 1, color: c }}>{foot}</div></div>);
  return (<div style={{ position: "absolute", inset: 0, opacity: o, zIndex: 66 }}>
    <Card x={40} title="ORDINARY CHAT" lines={["audience?", "tone?", "rules? files?"]} foot="YOU PASTE IT EVERY TIME" c={S5.red} p={a} />
    <Card x={560} title="PROJECT CHAT" lines={["✓ saved instructions", "✓ project knowledge"]} foot="READY BEFORE YOU TYPE" c={P3.ins} p={b} />
  </div>);
};

/** Review checklist (what to look for in the result; not a claim about any result). */
export const CheckCard: React.FC<{ f: number; cues: number[]; head: number; out: number }> = ({ f, cues, head, out }) => {
  const o = pr(f, head - 6, head + 6) * (1 - pr(f, out - 10, out)); const R = ["YOUR AUDIENCE", "YOUR TONE", "NO INVENTED FEATURES"];
  return (<Glass x={50} y={430} w={980} h={330} o={o} c={P3.ins}><div style={{ padding: "16px 30px" }}>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 46, color: P3.ins }}>REVIEW THE RESULT</div>
    {R.map((t, i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 20, fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.ivory }}><div style={{ width: 54, height: 54, borderRadius: 12, border: `4px solid ${P3.ins}`, textAlign: "center", fontSize: 44, lineHeight: "52px", color: P3.ins }}>{p > 0.5 ? "✓" : ""}</div>{t}</div>; })}</div></Glass>);
};

/** Finale: the three components assemble into one organised workflow. */
export const Assemble: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 5, out); const D: [string, string][] = [["MEMORY", P3.mem], ["PROJECTS", P3.proj], ["INSTRUCTIONS", P3.ins]]; const w = pr(f, cues[3], cues[3] + 14);
  return (<div style={{ position: "absolute", inset: 0, opacity: o, zIndex: 66 }}>
    <svg viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 430, width: 1080, height: 400 }}>{D.map(([, c], i) => { const x = 190 + i * 350; return <path key={i} d={`M${x} 110 C ${x} 190 540 150 540 230`} fill="none" stroke={c} strokeWidth="6" strokeDasharray="14 10" strokeDashoffset={-f * 2.2} opacity={pr(f, cues[i] + 6, cues[i] + 18)} />; })}</svg>
    {D.map(([n, c], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const on = clamp((f - cues[i]) / 6);
      return <div key={n} style={{ position: "absolute", left: 40 + i * 345, top: 436, width: 305, height: 104, borderRadius: 24, border: `3px solid ${c}`, background: "linear-gradient(160deg, rgba(24,36,68,.95), rgba(10,17,36,.94))", boxShadow: `0 0 30px ${c}55`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: serif, fontWeight: 700, fontSize: n.length > 8 ? 36 : 44, color: c, opacity: on, transform: `translateY(${(1 - p) * -40}px) scale(${0.9 + 0.1 * p})` }}>{n}</div>; })}
    <div style={{ position: "absolute", left: 120, right: 120, top: 640, height: 110, borderRadius: 28, border: `3px solid ${S5.ivory}`, background: "linear-gradient(160deg, rgba(34,48,86,.96), rgba(12,20,42,.95))", boxShadow: `0 0 50px ${S5.amber}55`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: S5.ivory, opacity: w, transform: `scale(${0.9 + 0.1 * w})` }}>ONE ORGANISED WORKFLOW</div>
  </div>);
};

export const ClassRail56: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 3 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>03 / 08</span></div>);

/** Slim banner for the on-screen scene titles (below the insert). */
export const Banner: React.FC<{ f: number; a: number; out: number; text: string; c: string; y?: number }> = ({ f, a, out, text, c, y = 1056 }) => {
  const o = pr(f, a, a + 10) * (1 - pr(f, out - 8, out));
  return (<div style={{ position: "absolute", left: 40, right: 40, top: y, height: 84, zIndex: 72, opacity: o, borderRadius: 22, background: "rgba(8,13,28,.95)", border: `3px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${c}44`, transform: `translateY(${(1 - o) * 14}px)` }}>
    <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 40, color: c, letterSpacing: 1, whiteSpace: "nowrap" }}>{text}</span></div>);
};
