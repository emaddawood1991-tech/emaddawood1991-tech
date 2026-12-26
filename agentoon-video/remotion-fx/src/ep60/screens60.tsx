import React from "react";
import { Img, staticFile } from "remotion";
import { K, sans, mono, pr } from "../ep31/screens";
import { MODEL_PICKER, OPUS_OUT, PROMPT } from "./real60";

/** Episode 60 (Style 1 · Episode 08) office-screen content. Monitor 1600x900.
 *  REAL: official changelog capture (claude.com, 2026-12-26), verbatim /model picker from the live Claude Code TUI v2.1.358, verbatim `claude -p` output of claude-opus-5-6, API prices from platform.claude.com docs, our own episode covers.
 *  LABELLED: task-queue, pipeline and "50 videos" visuals are illustrations / a joke, not recordings. */
const ORG = "#D97757", CY = "#38D6F5", AMB = "#FFB454", GRN = "#3DDC97", RED = "#FF5D6C", VIO = "#8B5CF6", LIME = "#C6FF3D";
const bg = "radial-gradient(ellipse at 70% 15%, #1b2440, #060A14)";
const Badge: React.FC<{ text: string; c?: string; x?: number; y?: number; r?: boolean }> = ({ text, c = CY, x = 40, y = 824, r }) => (
  <div style={{ position: "absolute", [r ? "right" : "left"]: x, top: y, fontFamily: sans, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: "#06101c", background: c, padding: "5px 18px", borderRadius: 12, zIndex: 9, whiteSpace: "nowrap" }}>{text}</div>);
const Box: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; t: number; c?: string; label?: string }> = ({ x, y, w, h, a, b = 9999, t, c = AMB, label }) => {
  const p = pr(t, a, a + 10) * (1 - pr(t, b, b + 8));
  return (<div style={{ position: "absolute", left: x - 8, top: y - 8, width: w + 16, height: h + 16, border: `5px solid ${c}`, borderRadius: 12, boxShadow: `0 0 28px ${c}aa`, opacity: p, transform: `scale(${0.94 + 0.06 * p})`, zIndex: 8 }}>
    {label ? <div style={{ position: "absolute", left: -5, top: -40, background: c, color: "#06101c", fontFamily: sans, fontWeight: 900, fontSize: 24, padding: "2px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>{label}</div> : null}</div>);
};
const Title: React.FC<{ text: string; c?: string }> = ({ text, c = K.white }) => (<div style={{ position: "absolute", left: 50, top: 24, fontFamily: sans, fontWeight: 900, fontSize: 46, letterSpacing: 2, color: c }}>{text}</div>);

/* ---------- 1 · five tasks running at once (illustration) ---------- */
const TASKS: [string, string, number][] = [["RESEARCH", CY, 1.0], ["SCRIPTS", AMB, 0.8], ["STORYBOARDS", VIO, 1.25], ["CAPTIONS", GRN, 0.9], ["RENDER QUEUE", RED, 0.7]];
export const ScrTasks: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
    <Title text="CLAUDE · 5 TASKS AT ONCE" />
    {TASKS.map(([n, c, sp], i) => { const p = Math.min(1, ((t * 0.011 * sp) + i * 0.13) % 1.12); const x0 = 70, y = 150 + i * 128;
      return (<div key={n} style={{ position: "absolute", left: x0, top: y, width: 1460, height: 104, borderRadius: 20, border: `4px solid ${c}`, background: "rgba(10,16,32,.94)", opacity: pr(t, i * 4, i * 4 + 10), transform: `translateX(${(1 - pr(t, i * 4, i * 4 + 12)) * 120}px)` }}>
        <div style={{ position: "absolute", left: 28, top: 26, fontFamily: sans, fontWeight: 900, fontSize: 40, color: c, letterSpacing: 2 }}>{n}</div>
        <div style={{ position: "absolute", left: 470, top: 38, width: 800, height: 28, borderRadius: 14, background: "rgba(255,255,255,.1)", overflow: "hidden" }}><div style={{ width: `${Math.min(1, p) * 100}%`, height: "100%", background: c, borderRadius: 14 }} /></div>
        <div style={{ position: "absolute", right: 30, top: 26, fontFamily: mono, fontWeight: 800, fontSize: 38, color: p >= 1 ? GRN : K.dim }}>{p >= 1 ? "DONE ✓" : `${Math.round(Math.min(1, p) * 100)}%`}</div></div>); })}
    <Badge text="ILLUSTRATION · PARALLEL TASKS" c={AMB} y={824} /></div>);

/* ---------- 2 · the real official announcement (changelog capture) ---------- */
export const ScrAnn: React.FC<{ t: number; tc: { date: number; hours: number; vision: number } }> = ({ t, tc }) => {
  const z1 = pr(t, tc.hours - 8, tc.hours + 14) * (1 - pr(t, tc.vision + 60, tc.vision + 80));
  return (<div style={{ position: "absolute", inset: 0, background: "#faf9f5", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "1170px 760px", transform: `scale(${1 + 0.5 * z1})` }}>
      <Img src={staticFile("ep60/changelog.png")} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900 }} />
      <Box x={78} y={196} w={232} h={26} a={tc.date - 6} b={tc.date + 90} t={t} c={ORG} label="GENERALLY AVAILABLE · DEC 21, 2026" />
      <Box x={816} y={697} w={704} h={26} a={tc.hours} b={tc.hours + 90} t={t} c={GRN} label="WORKS FOR HOURS, LITTLE STEERING" />
      <Box x={816} y={754} w={520} h={26} a={tc.vision} b={tc.vision + 80} t={t} c={CY} label="CHARTS · DIAGRAMS · 3D DESIGNS" /></div>
    <Badge text="REAL PAGE · claude.com/changelog · 2026-12-26" c={ORG} x={24} y={20} r /></div>);
};

/* ---------- 3 · our configured production workflow ---------- */
const STAGES: [string, string][] = [["RESEARCH", CY], ["SCRIPT", AMB], ["STORYBOARD", VIO], ["ANIMATION", GRN], ["REVIEW", RED]];
export const ScrPipe: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
    <Title text="AGENTOON VIDEO WORKFLOW" />
    {STAGES.map(([n, c], i) => { const x = 50 + i * 300; const on = pr(t, 6 + i * 12, 16 + i * 12);
      return (<React.Fragment key={n}>
        <div style={{ position: "absolute", left: x, top: 130, width: 270, height: 96, borderRadius: 18, border: `5px solid ${c}`, background: "rgba(10,16,32,.95)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 36, color: c, opacity: on, transform: `translateY(${(1 - on) * -30}px)` }}>{n}</div>
        {i < 4 ? <div style={{ position: "absolute", left: x + 270, top: 170, width: 30, height: 8, background: K.dim, opacity: on, borderRadius: 4 }} /> : null}</React.Fragment>); })}
    {[0, 1, 2, 3, 4, 5].map((i) => { const start = 40 + i * 20; const p = pr(t, start, start + 150); const x = 50 + p * 4 * 300 + 40; const y = 280 + (i % 2) * 20;
      return (<Img key={i} src={staticFile(`ep60/th${i + 1}.jpg`)} style={{ position: "absolute", left: x, top: y, width: 195, height: 347, objectFit: "cover", borderRadius: 14, border: `4px solid ${STAGES[Math.min(4, Math.floor(p * 4.99))][1]}`, opacity: pr(t, start, start + 8) * (1 - pr(t, start + 150, start + 162)), boxShadow: "0 10px 30px rgba(0,0,0,.5)", transform: `rotate(${(i % 2 ? 1 : -1) * 3}deg)` }} />); })}
    <Badge text="OUR OWN WORKFLOW · NOT A BUILT-IN VIDEO MAKER" c={AMB} y={824} /></div>);

/* ---------- 4 · the joke: 50 ---------- */
export const ScrFifty: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.round(50 * pr(t, 8, 40)); const slam = 1 + 0.35 * Math.max(0, 1 - pr(t, 40, 52));
  return (<div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
    <Title text="QUEUE: ?? VIDEOS" c={K.dim} />
    <div style={{ position: "absolute", left: 60, top: 140, width: 1480, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
      {Array.from({ length: 50 }).map((_, i) => (<div key={i} style={{ height: 70, borderRadius: 10, border: `3px solid ${i < n ? ORG : "rgba(160,180,230,.25)"}`, background: i < n ? "rgba(217,119,87,.22)" : "transparent", opacity: i < n ? 1 : 0.5, fontFamily: sans, fontWeight: 900, fontSize: 28, color: ORG, display: "flex", alignItems: "center", justifyContent: "center" }}>{i < n ? i + 1 : ""}</div>))}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 360, lineHeight: 1, color: n >= 50 ? RED : K.white, transform: `scale(${slam})`, textShadow: `0 0 80px ${RED}77` }}>{n}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 6, opacity: pr(t, 44, 52) }}>VIDEOS?!</div>
    <Badge text="JOKE · NO 50 VIDEOS WERE MADE" c={RED} y={824} /></div>);
};

/* ---------- 5 · VERBATIM /model picker from the real Claude Code TUI ---------- */
export const ScrModel: React.FC<{ t: number; tc: { sonnet: number; opus: number } }> = ({ t, tc }) => {
  const typed = "/model"; const nT = Math.min(typed.length, Math.floor(Math.max(0, t - 4) / 3)); const show = pr(t, 24, 30);
  const hiIdx = t < tc.sonnet ? -1 : t < tc.opus ? 2 : 1;   /* highlight added in post: Sonnet 5.6 row, then Opus 5.6 row */
  const rows = MODEL_PICKER.options;
  return (<div style={{ position: "absolute", inset: 0, background: "#0d0f14" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, background: "#1a1d26", borderBottom: `2px solid ${K.line}`, fontFamily: sans, fontWeight: 800, fontSize: 26, color: K.dim, display: "flex", alignItems: "center", paddingLeft: 26 }}>Claude Code {MODEL_PICKER.version}</div>
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: mono, fontSize: 40, color: "#d8e4ff" }}><span style={{ color: ORG }}>{"> "}</span>{typed.slice(0, nT)}{nT < typed.length || t % 20 < 10 ? <span style={{ color: ORG }}>▍</span> : null}</div>
    <div style={{ position: "absolute", left: 40, top: 150, right: 40, fontFamily: mono, color: "#d8e4ff", opacity: show }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: K.white }}>{MODEL_PICKER.title}</div>
      <div style={{ fontSize: 28, color: K.dim, marginBottom: 12 }}>{MODEL_PICKER.sub}</div>
      {rows.map((r, i) => { const hi = i === hiIdx; return (<div key={i} style={{ fontSize: 40, lineHeight: 1.4, whiteSpace: "pre", background: hi ? "rgba(217,119,87,.25)" : "transparent", borderLeft: `6px solid ${hi ? ORG : "transparent"}`, paddingLeft: 12, color: hi ? K.white : "#b9c6e6" }}><span style={{ display: "inline-block", width: 70 }}>{r.n}.</span><span style={{ display: "inline-block", width: 570, fontWeight: hi ? 900 : 700, fontSize: 40 }}>{r.name}</span><span style={{ fontSize: 30, color: hi ? "#ffd9c9" : K.dim }}>{r.desc}</span></div>); })}
      <div style={{ fontSize: 28, color: K.dim, marginTop: 10 }}>{MODEL_PICKER.footer}</div></div>
    <Badge text={`VERBATIM TEXT · REAL CLAUDE CODE ${MODEL_PICKER.version} · HIGHLIGHT ADDED`} c={GRN} y={824} /></div>);
};

/* ---------- 6 · API prices (docs) ---------- */
export const ScrPrice: React.FC<{ t: number }> = ({ t }) => {
  const roll = (v: number, a: number) => Math.round(v * pr(t, a, a + 22));
  const Card = (name: string, c: string, i: number, o: number, x: number, a: number) => (
    <div style={{ position: "absolute", left: x, top: 90, width: 700, height: 470, borderRadius: 28, border: `6px solid ${c}`, background: "rgba(10,16,32,.95)", opacity: pr(t, a, a + 10), transform: `translateY(${(1 - pr(t, a, a + 12)) * 60}px)` }}>
      <div style={{ position: "absolute", left: 40, top: 18, fontFamily: sans, fontWeight: 900, fontSize: 58, color: c, letterSpacing: 2 }}>{name}</div>
      <div style={{ position: "absolute", left: 40, top: 100, fontFamily: sans, fontWeight: 800, fontSize: 30, color: K.dim }}>INPUT</div>
      <div style={{ position: "absolute", left: 40, top: 130, fontFamily: sans, fontWeight: 900, fontSize: 120, color: K.white, lineHeight: 1 }}>${roll(i, a + 6)}<span style={{ fontSize: 36, color: K.dim }}> / 1M tokens</span></div>
      <div style={{ position: "absolute", left: 40, top: 268, fontFamily: sans, fontWeight: 800, fontSize: 30, color: K.dim }}>OUTPUT</div>
      <div style={{ position: "absolute", left: 40, top: 298, fontFamily: sans, fontWeight: 900, fontSize: 120, color: K.white, lineHeight: 1 }}>${roll(o, a + 12)}<span style={{ fontSize: 36, color: K.dim }}> / 1M tokens</span></div></div>);
  const bar = (label: string, c: string, w: number, y: number, a: number) => (<div style={{ position: "absolute", left: 60, top: y, opacity: pr(t, a, a + 8) }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 230, fontFamily: sans, fontWeight: 900, fontSize: 30, color: c, lineHeight: "40px" }}>{label}</div>
    <div style={{ position: "absolute", left: 240, top: 4, width: 1180 * w * pr(t, a, a + 26), height: 32, borderRadius: 16, background: c }} /></div>);
  return (<div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
    {Card("OPUS 5.6", ORG, 4, 20, 50, 4)}{Card("SONNET 5.6", CY, 2, 10, 850, 22)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 575, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 38, color: AMB, letterSpacing: 2, opacity: pr(t, 40, 50) }}>API TOKEN PRICES · NOT A MONTHLY SUBSCRIPTION</div>
    {bar("OPUS 5.6", ORG, 1.0, 640, 52)}{bar("SONNET 5.6", CY, 0.5, 690, 62)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 738, padding: "0 60px", textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 32, lineHeight: 1.15, color: K.white, opacity: pr(t, 70, 82) }}>Per token, Opus 5.6 costs 2× Sonnet 5.6 (calculated from these prices); tokens used per task vary</div>
    <Badge text="SOURCE · platform.claude.com/docs · 2026-12-26" c={GRN} y={824} /></div>);
};

/* ---------- 7 · real prompt + verbatim output ---------- */
export const ScrOut: React.FC<{ t: number; tOut: number }> = ({ t, tOut }) => {
  const nT = Math.min(PROMPT.length, Math.floor(Math.max(0, t - 3) * 5)); const show = pr(t, tOut, tOut + 12);
  return (<div style={{ position: "absolute", inset: 0, background: "#0d0f14", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, background: "#1a1d26", borderBottom: `2px solid ${K.line}`, fontFamily: sans, fontWeight: 800, fontSize: 26, color: K.dim, display: "flex", alignItems: "center", paddingLeft: 26 }}>Claude Code · claude-opus-5-6</div>
    <div style={{ position: "absolute", left: 40, top: 78, right: 40, fontFamily: mono, fontSize: 31, lineHeight: 1.38, color: "#d8e4ff", opacity: 1 - 0.55 * show, height: 180, overflow: "hidden" }}><span style={{ color: ORG }}>{"> "}</span>{PROMPT.slice(0, nT)}{nT < PROMPT.length ? <span style={{ color: ORG }}>▍</span> : null}</div>
    <div style={{ position: "absolute", left: 40, top: 262, right: 40, opacity: show, transform: `translateY(${(1 - show) * 30}px)` }}>
      {OPUS_OUT.map((o, i) => (<div key={i} style={{ marginBottom: 12, borderRadius: 18, border: `4px solid ${[ORG, CY, GRN][i]}`, background: "rgba(10,16,32,.95)", padding: "10px 24px", opacity: pr(t, tOut + i * 12, tOut + i * 12 + 10), transform: `translateX(${(1 - pr(t, tOut + i * 12, tOut + i * 12 + 12)) * 80}px)` }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: [ORG, CY, GRN][i] }}>{i + 1}. {o.title}</div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 32, color: "#e8eefc", lineHeight: 1.2, marginTop: 2 }}>“{o.hook}”</div></div>))}</div>
    <Badge text="VERBATIM · REAL claude-opus-5-6 OUTPUT · NOTHING PUBLISHED" c={GRN} y={824} /></div>);
};

/* ---------- 8 · end card on the monitor ---------- */
export const ScrEnd: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, #2a1a14, #060A14)", textAlign: "center", fontFamily: sans, fontWeight: 900 }}>
    <div style={{ marginTop: 190, fontSize: 120, color: K.white, letterSpacing: 4, opacity: pr(t, 0, 12) }}>BETTER AI.</div>
    <div style={{ fontSize: 120, color: ORG, letterSpacing: 4, opacity: pr(t, 14, 26) }}>SMARTER SPENDING.</div>
    <div style={{ marginTop: 40, fontSize: 52, color: LIME, letterSpacing: 6, opacity: pr(t, 40, 52) }}>RIGHT MODEL · RIGHT JOB</div></div>);
