import React from "react";
import { Img, OffthreadVideo, staticFile } from "remotion";
import { K, sans, mono, pr } from "../ep31/screens";
import REP from "../../public/data/ep35-reports.json";
import TERM from "../../public/data/ep35-term.json";

/** Episode 35 (Style 1 · Episode 07): STOP BUILDING GENERIC AI WEBSITES. Office-screen content. Monitor 1600x900, laptop 1500x955.
 *  REAL material: Playwright captures of the LOCAL demo site (episodes/35-generic-ai-websites/demo-site), Playwright recordings + verbatim test reports of it,
 *  Playwright screenshots of github.com / 21st.dev (2026-12-06). Labelled: LOCAL TEST SITE, VERBATIM, README COMMAND. */
const ACC = "#38D6F5", ORG = "#FFB454", GRN = "#3DDC97", VIO = "#8B5CF6", RED = "#FF5D6C";
const R = (n: string) => staticFile(`ep35/rec/${n}`);
const roll = (v: number, t: number, a: number, b: number) => Math.round(v * pr(t, a, b));
export const Badge: React.FC<{ text: string; c?: string; x?: number; y?: number; r?: boolean }> = ({ text, c = ACC, x = 40, y = 820, r }) => (<div style={{ position: "absolute", [r ? "right" : "left"]: x, top: y, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, color: c, border: `3px solid ${c}`, borderRadius: 12, padding: "4px 16px", background: "rgba(6,10,20,.92)", zIndex: 40 }}>{text}</div>);
const Box: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; t: number; c?: string; label?: string }> = ({ x, y, w, h, a, b = 9999, t, c = ORG, label }) => { const p = pr(t, a, a + 10) * (1 - pr(t, b, b + 8)); if (p <= 0.01) return null; return (<div style={{ position: "absolute", left: x - 10, top: y - 8, width: w + 20, height: h + 16, border: `5px solid ${c}`, borderRadius: 14, boxShadow: `0 0 32px ${c}99`, opacity: p, transform: `scale(${0.96 + 0.04 * p})`, zIndex: 30 }}>{label ? <div style={{ position: "absolute", left: -4, top: -44, background: c, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 28, padding: "2px 14px", borderRadius: 8, whiteSpace: "nowrap" }}>{label}</div> : null}</div>); };
const Vid: React.FC<{ src: string; from?: number; rate?: number; w?: number; h?: number; fit?: "cover" | "contain" }> = ({ src, from = 0, rate = 1, w = 1600, h = 900, fit = "cover" }) => (<div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}><OffthreadVideo src={R(src)} startFrom={from} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: fit }} /></div>);

/* ---------- before / after slider (real Playwright captures of the local site) ---------- */
export const ScrBA: React.FC<{ t: number; a: string; b: string; la: string; lb: string; sweep?: [number, number]; note?: string; noteC?: string }> = ({ t, a, b, la, lb, sweep = [8, 70], note, noteC = ORG }) => {
  const k = pr(t, sweep[0], sweep[1]); const back = pr(t, sweep[1] + 26, sweep[1] + 70); const idle = Math.sin(t / 34) * 0.03;
  const pos = Math.max(0.02, Math.min(0.98, 0.0 + k * 0.94 - back * 0.44 + (k >= 1 ? idle : 0)));
  const X = pos * 1600;
  return (<div style={{ position: "absolute", inset: 0, background: "#05070e", overflow: "hidden" }}>
    <Img src={R(b)} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900 }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: X, height: 900, overflow: "hidden" }}><Img src={R(a)} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900 }} /></div>
    <div style={{ position: "absolute", left: X - 4, top: 0, width: 8, height: 900, background: "#fff", boxShadow: "0 0 30px rgba(255,255,255,.9)", zIndex: 20 }} />
    <div style={{ position: "absolute", left: X - 44, top: 410, width: 88, height: 88, borderRadius: 44, background: "#fff", color: "#0b1224", fontFamily: sans, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 21, boxShadow: "0 8px 30px rgba(0,0,0,.5)" }}>⇆</div>
    <div style={{ position: "absolute", left: 24, top: 22, background: RED, color: "#fff", fontFamily: sans, fontWeight: 900, fontSize: 38, padding: "4px 20px", borderRadius: 10, zIndex: 22, opacity: X > 260 ? 1 : 0 }}>{la}</div>
    <div style={{ position: "absolute", right: 24, top: 22, background: GRN, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 38, padding: "4px 20px", borderRadius: 10, zIndex: 22, opacity: X < 1340 ? 1 : 0 }}>{lb}</div>
    {note ? <Badge text={note} c={noteC} y={830} x={24} /> : null}</div>);
};

/* ---------- workflow roadmap (builds on the words) ---------- */
const STEPS: [string, string, string][] = [["REFERENCES", "Taste Skill", ORG], ["DESIGN SKILLS", "Impeccable · Vercel", VIO], ["COMPONENTS", "21st.dev", ACC], ["MOTION", "Shader", GRN], ["BROWSER CHECK", "Playwright MCP", RED]];
export const ScrFlow: React.FC<{ t: number; at: number[] }> = ({ t, at }) => (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, #1b2440, #060A14)" }}>
  <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 60, letterSpacing: 3, color: K.white }}>THE DESIGN WORKFLOW</div>
  {STEPS.map(([a, b, c], i) => { const p = pr(t, at[i], at[i] + 14); const x = 60 + i * 300; return (<div key={a} style={{ position: "absolute", left: x, top: 230 + (i % 2) * 90, width: 270, height: 330, borderRadius: 24, border: `5px solid ${c}`, background: "rgba(12,18,34,.95)", padding: 22, opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + 0.1 * p})`, boxShadow: `0 0 36px ${c}55` }}>
    <div style={{ fontFamily: mono, fontWeight: 900, fontSize: 64, color: c }}>{i + 1}</div><div style={{ marginTop: 6, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, lineHeight: 1.1 }}>{a}</div><div style={{ marginTop: 14, fontFamily: sans, fontWeight: 700, fontSize: 28, color: K.dim }}>{b}</div></div>); })}
  <svg width={1600} height={900} style={{ position: "absolute", left: 0, top: 0 }}>{STEPS.slice(1).map((_, i) => { const p = pr(t, at[i + 1], at[i + 1] + 12); const x1 = 60 + i * 300 + 270, x2 = 60 + (i + 1) * 300; const y1 = 395 + (i % 2) * 90, y2 = 395 + ((i + 1) % 2) * 90; return <path key={i} d={`M${x1} ${y1} L${x1 + (x2 - x1) * p} ${y1 + (y2 - y1) * p}`} stroke={K.white} strokeWidth={5} strokeDasharray="10 8" opacity={0.8} />; })}</svg>
  <Badge text="CONCEPT GRAPHIC · WORKFLOW FROM THE REFERENCE VIDEO" c={ORG} y={820} /></div>);

/* ---------- real GitHub / 21st.dev capture with highlights ---------- */
export type Hl = { x: number; y: number; w: number; h: number; a: number; b?: number; c?: string; label?: string };
export const ScrShot: React.FC<{ t: number; img: string; hl: Hl[]; zoom?: { at: number; to: number; ox: number; oy: number; s?: number }; badge: string }> = ({ t, img, hl, zoom, badge }) => {
  const z = zoom ? 1 + ((zoom.s ?? 1.7) - 1) * pr(t, zoom.at, zoom.at + 20) * (1 - pr(t, zoom.to, zoom.to + 18)) : 1; const drift = 1 + 0.02 * pr(t, 0, 200);
  return (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${z * drift})`, transformOrigin: `${zoom?.ox ?? 800}px ${zoom?.oy ?? 450}px` }}>
      <Img src={R(img)} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900 }} />
      {hl.map((h, i) => <Box key={i} x={h.x} y={h.y} w={h.w} h={h.h} a={h.a} b={h.b} t={t} c={h.c} label={h.label} />)}</div>
    <Badge text={badge} c={ACC} x={30} y={20} r /></div>);
};

/* ---------- real Playwright recording ---------- */
export const ScrRec: React.FC<{ t: number; src: string; badge: string; from?: number; rate?: number; c?: string; w?: number; h?: number }> = ({ t, src, badge, from = 0, rate = 1, c = ACC, w = 1600, h = 900 }) => (<div style={{ position: "absolute", inset: 0, background: "#05070e" }}><Vid src={src} from={from} rate={rate} w={w} h={h} /><Badge text={badge} c={c} x={24} y={820} /></div>);

/* ---------- real test report ---------- */
export const ScrChecks: React.FC<{ t: number; tfix: number }> = ({ t, tfix }) => {
  const fx = pr(t, tfix, tfix + 14); const rep = fx > 0.5 ? REP["after-fix"] : REP["before-fix"]; const nums = roll(rep.passed, t, 0, 1);
  return (<div style={{ position: "absolute", inset: 0, background: "#0b0f19", padding: "34px 50px", fontFamily: sans }}>
    <div style={{ fontWeight: 900, fontSize: 48, letterSpacing: 2, color: K.white }}>PLAYWRIGHT INSPECTION <span style={{ color: fx > 0.5 ? GRN : RED }}>{fx > 0.5 ? "AFTER FIX" : "BEFORE FIX"}</span></div>
    <div style={{ position: "absolute", right: 50, top: 22, fontFamily: mono, fontWeight: 900, fontSize: 96, color: fx > 0.5 ? GRN : ORG }}>{rep.passed}/{rep.total}</div>
    {rep.checks.map((c, i) => { const p = pr(t, 6 + i * 5, 16 + i * 5); const bad = !c.pass; return (<div key={c.name} style={{ marginTop: i === 0 ? 30 : 10, height: 54, borderRadius: 12, border: `3px solid ${bad ? RED : "#233052"}`, background: bad ? "rgba(255,93,108,.12)" : "rgba(61,220,151,.06)", display: "flex", alignItems: "center", gap: 18, padding: "0 20px", opacity: p, transform: `translateX(${(1 - p) * -60}px)`, fontWeight: 800, fontSize: 28, color: K.white }}><span style={{ color: bad ? RED : GRN, fontFamily: mono, width: 76 }}>{bad ? "FAIL" : "PASS"}</span><span>{c.name}</span></div>); })}
    <Badge text="VERBATIM · tests/inspect.cjs · LOCAL TEST SITE" c={ORG} y={830} /></div>);
};

/* ---------- laptop (1500x955) ---------- */
const TERMF = (k: "before-fix" | "after-fix") => (TERM as any)[k] as string[];
export const LapTerm: React.FC<{ t: number; mode: "run1" | "run2" | "cmd"; cmd?: string; note?: string }> = ({ t, mode, cmd = "", note = "README COMMAND · TYPED FOR THE VIDEO" }) => {
  if (mode === "cmd") { const n = Math.floor(Math.min(1, t / 70) * cmd.length); return (<div style={{ position: "absolute", inset: 0, background: "#0b0f19", padding: 44, fontFamily: mono, fontSize: 40, color: "#d7e3ff", lineHeight: 1.5 }}><div style={{ color: GRN }}>~/my-website</div><div><span style={{ color: ORG }}>$ </span>{cmd.slice(0, n)}<span style={{ opacity: Math.floor(t / 7) % 2 }}>▌</span></div>
    <div style={{ position: "absolute", left: 44, bottom: 30, fontSize: 24, color: ORG, fontFamily: sans, fontWeight: 800 }}>{note}</div></div>); }
  const lines = TERMF(mode === "run1" ? "before-fix" : "after-fix"); const shown = Math.floor(Math.min(1, t / 80) * lines.length);
  return (<div style={{ position: "absolute", inset: 0, background: "#0b0f19", padding: "34px 40px", fontFamily: mono, fontSize: 25, color: "#d7e3ff", lineHeight: 1.42, overflow: "hidden" }}>
    <div style={{ color: GRN }}>~/demo-site</div><div><span style={{ color: ORG }}>$ </span>node tests/inspect.cjs {mode === "run1" ? "before-fix" : "after-fix"} 5</div>
    {lines.slice(0, shown).map((l, i) => <div key={i} style={{ color: l.startsWith("FAIL") ? RED : l.startsWith("PASS") ? GRN : K.white, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l}</div>)}
    <div style={{ position: "absolute", left: 40, bottom: 26, fontSize: 24, color: ORG, fontFamily: sans, fontWeight: 800 }}>VERBATIM OUTPUT · LOCAL TEST SITE</div></div>);
};
export const LapDiff: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "#0b0f19", padding: "34px 36px", fontFamily: mono, fontSize: 21, lineHeight: 1.5, overflow: "hidden" }}>
  <div style={{ color: GRN, fontSize: 26 }}>$ diff -U0 style-before-fix.css style.css</div>
  {(TERM as any).diff.slice(0, 12).map((l: string, i: number) => { const p = pr(t, 8 + i * 5, 16 + i * 5); return <div key={i} style={{ marginTop: 6, color: l[0] === "+" ? GRN : RED, opacity: p, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.slice(0, 92)}</div>; })}
  <div style={{ position: "absolute", left: 36, bottom: 26, fontSize: 24, color: ORG, fontFamily: sans, fontWeight: 800 }}>REAL DIFF · FIXES FOUND BY PLAYWRIGHT</div></div>);
export const LapShot: React.FC<{ t: number; img: string; badge?: string }> = ({ t, img }) => (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}><Img src={R(img)} style={{ position: "absolute", left: -50, top: -14 - 14 * Math.sin(t / 60), width: 1600, height: 900 }} /></div>);

/* ---------- logo CTA screen ---------- */
export const ScrCta: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 20%, #1b2440, #060A14)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: sans, fontWeight: 900 }}>
  <div style={{ fontSize: 130, letterSpacing: 4, color: K.white, opacity: pr(t, 4, 18), transform: `scale(${0.8 + 0.2 * pr(t, 4, 18)})` }}>AGENTOON<span style={{ color: ACC }}>.AI</span></div>
  <div style={{ marginTop: 20, fontSize: 44, letterSpacing: 5, color: ORG, opacity: pr(t, 24, 38) }}>REAL AI TOOLS • SKILLS • AUTOMATION</div></div>);
