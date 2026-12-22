import React from "react";
import { Img, staticFile, spring } from "remotion";
import { clamp } from "../fx/math";
import { pr } from "../ep31/screens";
import { S5, serif, sans, mono, Glass, Tag, Big } from "../ep54/graphics54";
import { OfficialY, PathBar, Banner } from "../ep56/graphics56";
import TRKJ from "../../public/data/ep58-trk.json";
export { S5, serif, sans, Glass, Tag, Big, OfficialY, PathBar, Banner };

/** STYLE 5 · CLASS 05 "STOP CHATTING WITH CLAUDE. START GIVING IT REAL WORK." (repo episode 58) motion-graphics package.
 *  Real material: crops of official Claude help articles + claude.com/download (read 2026-12-22) and two example files (Excel tracker, Word report) that were BUILT LOCALLY by a script from
 *  three fictional demo files (episodes/58-*\/resources/demo). They are NOT Claude Cowork output and every use of them says so. Diagrams and the prompt screen are labelled ILLUSTRATION / RECREATED. */
export const P5 = { hub: "#D97757", flow: "#3FD8FF", ok: "#36D399", warn: "#FF5D6C", amber: "#FFB347", xlsx: "#2E9D5B", docx: "#4C8DF6", sun: "#FFC857", violet: "#A78BFA" };
export const A58 = (n: string) => `ep58/src/${n}`;
const MARK = "ep58/logos/claude-mark.png";
export const TRK = { w: TRKJ.w, h: TRKJ.h, cols: TRKJ.cols, head: TRKJ.head, row0: TRKJ.row0, rowH: TRKJ.rowH };   // tracker.png geometry (native px), detected from the LibreOffice render by scripts/make_ep58_assets.py

export const Hub58: React.FC<{ w?: number; label?: boolean }> = ({ w = 170, label = true }) => (
  <div style={{ width: w, borderRadius: 22, background: "linear-gradient(160deg, rgba(34,48,86,.97), rgba(12,20,42,.96))", border: `3px solid ${P5.hub}`, boxShadow: `0 0 34px ${P5.hub}66, 0 14px 36px rgba(0,0,0,.5)`, padding: "12px 0 10px", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Img src={staticFile(MARK)} style={{ width: w * 0.4, height: w * 0.4 }} />
    {label ? <div style={{ fontFamily: serif, fontWeight: 700, fontSize: w * 0.17, color: S5.ivory, marginTop: 2 }}>Claude</div> : null}</div>);

const SRC = [
  { n: "project_tasks.csv", k: "CSV", c: "#8FA3C7", t: "T-01,Define site structure,Layla,…" },
  { n: "meeting_notes.txt", k: "TXT", c: "#C9B28A", t: "Contact form moves to 2027-01-14" },
  { n: "project_brief.txt", k: "TXT", c: "#B79AD6", t: "Launch (go live): 2027-01-30" },
];
const FileCard: React.FC<{ i: number; w: number; h: number }> = ({ i, w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 16, background: "linear-gradient(160deg, rgba(26,36,66,.97), rgba(12,19,40,.96))", border: `3px solid ${SRC[i].c}`, boxShadow: "0 10px 26px rgba(0,0,0,.45)", padding: "8px 16px", overflow: "hidden" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 18, color: "#0a1124", background: SRC[i].c, borderRadius: 6, padding: "1px 8px" }}>{SRC[i].k}</span>
      <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 25, color: S5.ivory }}>{SRC[i].n}</span></div>
    <div style={{ marginTop: 6, fontFamily: mono, fontSize: 20, color: S5.dim, whiteSpace: "nowrap", overflow: "hidden" }}>{SRC[i].t}</div></div>);

/** HOOK (l1): three loose demo files fly into Claude and two finished example files come out. cues = words: asking, questions, finish, entire, job, instead. */
export const HookFiles: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out); const fly = pr(f, cues[2], cues[2] + 18); const outs = pr(f, cues[3], cues[3] + 16); const hubP = spring({ frame: f - cues[2], fps: 30, config: { damping: 12, stiffness: 150, mass: 0.8 } });
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, top: 392, fontFamily: sans, fontWeight: 900, fontSize: 21, letterSpacing: 2.5, color: S5.amber, opacity: pr(f, cues[0], cues[0] + 8) }}>FICTIONAL DEMO FILES · EXAMPLE OUTPUT BUILT LOCALLY</div>
    {SRC.map((s, i) => { const on = clamp((f - (cues[1] + i * 7)) / 7); const e = fly * fly * (3 - 2 * fly); const x = 36 + (440 - 36) * e, y = 444 + i * 100 + (560 - 444 - i * 100) * e;
      return <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin((f + i * 17) / 15) * 4 * (1 - e), opacity: on * (1 - fly), transform: `rotate(${(i - 1) * -3 * (1 - e)}deg) scale(${1 - 0.5 * e})`, transformOrigin: "50% 50%" }}><FileCard i={i} w={370} h={86} /></div>; })}
    <div style={{ position: "absolute", left: 440, top: 515, opacity: clamp((f - cues[2]) / 6), transform: `scale(${0.75 + 0.25 * hubP})` }}><Hub58 w={170} /></div>
    <div style={{ position: "absolute", left: 650, top: 440, width: 394, opacity: outs, transform: `translateX(${(1 - outs) * -60}px)` }}>
      <div style={{ borderRadius: 16, border: `3px solid ${P5.xlsx}`, background: "#FAFAF8", boxShadow: "0 10px 28px rgba(0,0,0,.5)", overflow: "hidden" }}>
        <div style={{ height: 32, background: P5.xlsx, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: sans, fontWeight: 900, fontSize: 20, color: "#fff" }}>Project_Tracker.xlsx</div>
        <Img src={staticFile(A58("tracker.png"))} style={{ width: 394, height: 394 * TRK.h / TRK.w, display: "block" }} /></div></div>
    <div style={{ position: "absolute", left: 650, top: 640, width: 394, opacity: pr(f, cues[3] + 8, cues[3] + 24), transform: `translateX(${(1 - pr(f, cues[3] + 8, cues[3] + 24)) * -60}px)` }}>
      <div style={{ borderRadius: 16, border: `3px solid ${P5.docx}`, background: "#FAFAF8", boxShadow: "0 10px 28px rgba(0,0,0,.5)", overflow: "hidden" }}>
        <div style={{ height: 32, background: P5.docx, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: sans, fontWeight: 900, fontSize: 20, color: "#fff" }}>Progress_Report.docx</div>
        <div style={{ height: 136, overflow: "hidden" }}><Img src={staticFile(A58("report.png"))} style={{ width: 394, height: 394 * 1070 / 970, display: "block" }} /></div></div></div>
  </div>);
};

const Node: React.FC<{ x: number; y: number; w: number; h: number; text: string; sub?: string; c: string; on: number; f: number; k: number }> = ({ x, y, w, h, text, sub, c, on, f, k }) => {
  const p = spring({ frame: f - on, fps: 30, config: { damping: 12, stiffness: 160, mass: 0.7 } }); const o = clamp((f - on) / 6);
  return (<div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, transform: `scale(${0.72 + 0.28 * p}) translateY(${Math.sin((f + k * 11) / 16) * 3}px)`, borderRadius: 20, background: `linear-gradient(160deg, ${c}38, rgba(10,17,36,.94))`, border: `4px solid ${c}`, boxShadow: `0 0 26px ${c}55, 0 10px 26px rgba(0,0,0,.5)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.ivory, letterSpacing: 1.5, textAlign: "center", lineHeight: 1.05 }}>{text}</div>
    {sub ? <div style={{ marginTop: 5, fontFamily: sans, fontWeight: 800, fontSize: 21, color: c, letterSpacing: 1 }}>{sub}</div> : null}</div>);
};
const Arrow: React.FC<{ x1: number; x2: number; y: number; a: number; f: number; c: string }> = ({ x1, x2, y, a, f, c }) => {
  const p = pr(f, a, a + 10);
  return (<svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920, pointerEvents: "none" }}><line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={c} strokeWidth={6} strokeDasharray="12 8" strokeDashoffset={-f * 2.4} strokeLinecap="round" opacity={p} />
    <polygon points={`${x2},${y} ${x2 - 16},${y - 11} ${x2 - 16},${y + 11}`} fill={c} opacity={pr(f, a + 8, a + 12)} /></svg>);
};

/** l2b: chat is question -> answer; Cowork is goal -> plan -> do the work -> deliver files. cues: chat, answer, cowork, goal, plan, work, delivers. */
export const ChatVsCowork: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out);
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 44, top: 428, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: P5.flow, opacity: pr(f, cues[0], cues[0] + 6) }}>CHAT</div>
    <Node x={44} y={466} w={380} h={92} text="QUESTION" c={P5.flow} on={cues[0] + 2} f={f} k={0} />
    <Arrow x1={430} x2={606} y={512} a={cues[1] - 4} f={f} c={P5.flow} />
    <Node x={620} y={466} w={380} h={92} text="ANSWER" c={P5.flow} on={cues[1]} f={f} k={1} />
    <div style={{ position: "absolute", left: 44, top: 590, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: P5.hub, opacity: pr(f, cues[2], cues[2] + 6) }}>COWORK</div>
    {[["GOAL", cues[3]], ["PLAN", cues[4]], ["DO THE WORK", cues[5]], ["DELIVER FILES", cues[6]]].map(([t, a], i) => (
      <React.Fragment key={t as string}>
        <Node x={44 + i * 246} y={628} w={216} h={104} text={t as string} c={i === 3 ? P5.ok : P5.hub} on={a as number} f={f} k={i + 2} />
        {i < 3 ? <Arrow x1={44 + i * 246 + 220} x2={44 + (i + 1) * 246 - 4} y={680} a={(a as number) + 6} f={f} c={P5.hub} /> : null}</React.Fragment>))}
  </div>);
};

/** l3: how to get in. cues: open(web), desktop, paid, select, describe. */
export const AccessChips: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out);
  const R: [string, string, string][] = [["claude.ai", "WEB, IN YOUR BROWSER", P5.flow], ["DESKTOP APP", "NEEDED FOR LOCAL FOLDERS", P5.violet], ["PAID PLAN REQUIRED", "PRO · MAX · ULTRA · TEAM · ENTERPRISE", P5.amber], ["MESSAGE BOX", "SELECT COWORK, OR JUST DESCRIBE THE TASK", P5.ok]];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    {R.slice(0, cues.length).map(([t, s, c], i) => { const a = cues[i]; const p = pr(f, a, a + 9);
      return (<div key={t} style={{ position: "absolute", left: 44, right: 44, top: 436 + i * 88, height: 78, borderRadius: 18, border: `4px solid ${c}`, background: `linear-gradient(90deg, ${c}30, rgba(10,17,36,.94))`, opacity: p, transform: `translateX(${(1 - p) * -70}px)`, boxShadow: `0 0 24px ${c}44`, display: "flex", alignItems: "center", gap: 18, padding: "0 26px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 33, color: S5.ivory, letterSpacing: 1, whiteSpace: "nowrap" }}>{t}</div><div style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 800, fontSize: 20, color: c, letterSpacing: 1.5, textAlign: "right" }}>{s}</div></div>); })}
  </div>);
};

/** l4: three demo files feed one assignment; two finished files are requested. cues: assignment, tasks, meeting, brief, two, files. */
export const DemoFiles: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out); const hp = spring({ frame: f - cues[0], fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } });
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, top: 392, fontFamily: sans, fontWeight: 900, fontSize: 21, letterSpacing: 2.5, color: S5.amber, opacity: pr(f, cues[0], cues[0] + 8) }}>DEMO FILES · FICTIONAL PROJECT · HARBOR LANE BAKERY WEBSITE</div>
    {SRC.map((s, i) => { const a = cues[i + 1]; const p = pr(f, a, a + 9); return <div key={i} style={{ position: "absolute", left: 36 + (1 - p) * -80, top: 440 + i * 106, opacity: p }}><FileCard i={i} w={430} h={92} /></div>; })}
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>{[0, 1, 2].map((i) => { const p = pr(f, cues[i + 1] + 4, cues[i + 1] + 16); const y = 486 + i * 106; return <path key={i} d={`M 470 ${y} C 520 ${y}, 520 ${586}, 560 ${586}`} stroke={P5.flow} strokeWidth={5} fill="none" strokeDasharray="12 8" strokeDashoffset={-f * 2.4} opacity={p} strokeLinecap="round" />; })}</svg>
    <div style={{ position: "absolute", left: 556, top: 520, opacity: clamp((f - cues[0]) / 6), transform: `scale(${0.72 + 0.28 * hp})` }}><Hub58 w={150} /></div>
    {[["XLSX TRACKER", "owners · deadlines · priority · status", P5.xlsx, 446], ["DOCX REPORT", "one page · professional", P5.docx, 596]].map(([t, s, c, y], i) => { const p = pr(f, cues[4 + i], cues[4 + i] + 10);
      return (<div key={t as string} style={{ position: "absolute", left: 726, top: y as number, width: 316, height: 120, borderRadius: 18, border: `4px dashed ${c}`, background: `${c}22`, opacity: p, transform: `translateX(${(1 - p) * 50}px)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.ivory, letterSpacing: 1.5 }}>{t}</div><div style={{ marginTop: 4, fontFamily: sans, fontWeight: 800, fontSize: 18, color: c as string }}>{s}</div>
        <div style={{ position: "absolute", top: -17, left: 20, fontFamily: sans, fontWeight: 900, fontSize: 15, letterSpacing: 2, color: "#0a1124", background: c as string, borderRadius: 6, padding: "1px 9px" }}>REQUESTED</div></div>); })}
  </div>);
};

/** the three clauses that make the brief safe (l4b). cues: plan, missing, modify. */
export const PromptChips: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out); const R: [string, string][] = [["1  SHOW A PLAN FIRST", P5.amber], ["2  FLAG MISSING INFORMATION", P5.flow], ["3  NEVER MODIFY THE ORIGINALS", P5.ok]];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    {R.map(([t, c], i) => { const p = pr(f, cues[i], cues[i] + 9);
      return <div key={t} style={{ position: "absolute", left: 44, right: 44, top: 430 + i * 82, height: 68, borderRadius: 16, border: `4px solid ${c}`, background: `${c}26`, opacity: p, transform: `translateX(${(1 - p) * 60}px)`, boxShadow: `0 0 22px ${c}44`, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 1.5, whiteSpace: "nowrap" }}>{t}</div>; })}
  </div>);
};

const PROMPT: [string, string | null][] = [
  ["Review the three attached project files. Create an Excel project tracker containing task owners, deadlines, priorities and status. Then create a professional one-page Word progress report. ", null],
  ["Identify missing information instead of inventing it. ", "missing"], ["Show your plan before making the files. ", "plan"], ["Do not modify the original documents.", "modify"],
];
/** recreated laptop screen: attachments + the exact prompt typed in; clause highlights follow the narration. NO response is shown. */
export const ScrPrompt58: React.FC<{ f: number; a: number; hl: { missing: number; plan: number; modify: number } }> = ({ f, a, hl }) => {
  const full = PROMPT.map((p) => p[0]).join(""); const n = Math.max(0, Math.min(full.length, Math.floor((f - a) * 3.2))); let used = 0;
  const col: Record<string, string> = { missing: P5.flow, plan: P5.amber, modify: P5.ok };
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "30px 46px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 44, fontWeight: 700, color: P5.hub }}>New task</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 14px" }}>RECREATED UI · PROMPT ONLY</div></div>
    <div style={{ marginTop: 14, display: "flex", gap: 12 }}>{SRC.map((s, i) => <span key={i} style={{ fontFamily: mono, fontSize: 25, fontWeight: 700, padding: "6px 14px", borderRadius: 12, border: `2px solid ${s.c}`, background: `${s.c}22` }}>📎 {s.n}</span>)}</div>
    <div style={{ marginTop: 16, padding: "20px 26px", borderRadius: 20, background: "rgba(255,255,255,.06)", border: `3px solid ${P5.flow}`, fontSize: 45, fontWeight: 700, lineHeight: 1.2, minHeight: 470 }}>
      {PROMPT.map(([t, k], i) => { const s = used; used += t.length; const shown = t.slice(0, Math.max(0, n - s)); const on = k ? f >= hl[k as "missing" | "plan" | "modify"] : false;
        return <span key={i} style={{ background: on ? `${col[k as string]}55` : "transparent", borderRadius: 8, boxShadow: on ? `0 0 0 3px ${col[k as string]}` : undefined, padding: on ? "0 4px" : 0 }}>{shown}</span>; })}
      <span style={{ color: S5.amber }}>▌</span></div>
    <div style={{ position: "absolute", left: 46, right: 46, bottom: 20, fontSize: 25, fontWeight: 800, color: S5.dim }}>YOUR ACCOUNT, YOUR RESULT · THIS PROMPT WAS NOT RUN IN THIS VIDEO</div>
  </div>);
};
export const ScrIdle58: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "30px 46px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 52, fontWeight: 700, color: P5.hub }}>New task</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 14px" }}>RECREATED UI · ILLUSTRATION</div></div>
    <div style={{ marginTop: 30, fontSize: 40, fontWeight: 700, color: S5.dim }}>Describe the outcome you want, the format, and the files to use.</div>
    <div style={{ marginTop: 26, display: "flex", gap: 14, flexWrap: "wrap" }}>{SRC.map((s, i) => <span key={i} style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, padding: "8px 16px", borderRadius: 12, border: `2px solid ${s.c}`, background: `${s.c}22`, opacity: pr(f, 10 + i * 12, 20 + i * 12) }}>📎 {s.n}</span>)}</div>
  </div>);

/** l5 side panel (below the monitor insert): what happens during a task (ILLUSTRATION). cues: steps, reads, organizes, builds, steer. */
export const FlowStrip: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 12, cues[0]) * (1 - pr(f, out - 10, out)); const R: [string, string][] = [["1  PLAN", P5.amber], ["2  BREAK INTO STEPS", P5.flow], ["3  READ THE FILES", P5.violet], ["4  ORGANISE THE DATA", P5.hub], ["5  BUILD THE FILES", P5.ok]]; const A = [cues[0], cues[0] + 8, cues[1], cues[2], cues[3]];
  return (<div style={{ position: "absolute", left: 392, top: 1110, width: 650, height: 330, borderRadius: 24, background: "linear-gradient(160deg, rgba(24,36,68,.96), rgba(10,17,36,.94))", border: `3px solid ${P5.flow}`, zIndex: 70, opacity: o, boxShadow: `0 0 36px ${P5.flow}44` }}>
    <div style={{ position: "absolute", left: 22, top: 10, fontFamily: serif, fontWeight: 700, fontSize: 29, color: P5.flow, whiteSpace: "nowrap" }}>WHAT HAPPENS · ILLUSTRATION</div>
    {R.map(([t, c], i) => { const p = pr(f, A[i], A[i] + 9); return <div key={t} style={{ position: "absolute", left: 22, top: 56 + i * 52, width: 606, height: 46, borderRadius: 12, border: `3px solid ${c}`, background: `${c}20`, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: sans, fontWeight: 900, fontSize: 27, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}>{t}</div>; })}
    <div style={{ position: "absolute", right: 22, top: 12, fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: P5.ok, border: `2px solid ${P5.ok}`, borderRadius: 10, padding: "1px 10px", opacity: pr(f, cues[4], cues[4] + 8) }}>↺ YOU CAN STEER</div></div>);
};

/** real-source panel on the overlay band: a cropped official article image with drawn-on highlights. */
export const RealPanel: React.FC<{ f: number; src: string; nw: number; nh: number; x?: number; y?: number; w?: number; hl: { y: number; h: number; a: number; c: string; x?: number; w?: number }[]; label: string; a: number; out: number; clip?: number }> = ({ f, src, nw, nh, x = 40, y = 430, w = 1000, hl, label, a, out, clip }) => {
  const s = w / nw; const o = pr(f, a, a + 10) * (1 - pr(f, out - 10, out));
  return (<div style={{ position: "absolute", left: x, top: y, width: w, zIndex: 66, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, borderRadius: 20, overflow: "hidden", border: `3px solid ${S5.amber}`, boxShadow: "0 18px 44px rgba(0,0,0,.55)", background: "#F6F1E7" }}>
    <div style={{ position: "relative", width: w, height: (clip ?? nh) * s, overflow: "hidden" }}>
      <Img src={staticFile(A58(src))} style={{ width: w, height: nh * s, display: "block" }} />
      {hl.map((r, i) => { const p = pr(f, r.a, r.a + 10); return <div key={i} style={{ position: "absolute", left: ((r.x ?? 0) * s) - 4, top: r.y * s - 4, width: (r.w ?? nw) * s * p + 8, height: r.h * s + 8, borderRadius: 8, background: `${r.c}30`, border: `4px solid ${r.c}`, opacity: p, boxShadow: `0 0 20px ${r.c}66` }} />; })}</div>
    <div style={{ height: 44, background: "rgba(10,17,36,.95)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", fontFamily: sans, fontWeight: 800, fontSize: 21 }}><span style={{ color: S5.emerald }}>REAL SCREENSHOT · support.claude.com</span><span style={{ color: S5.dim }}>{label}</span></div></div>);
};

/** l6: the two example files (built locally from the demo data): Excel, then Word, then the Excel check. cues: excel, word, date, owner, status, fix. */
export const FilesViewer: React.FC<{ f: number; cues: number[]; out: number; facts: { tasks: number; done: number; in_progress: number; not_started: number } }> = ({ f, cues, out, facts }) => {
  const o = pr(f, cues[0] - 8, cues[0]) * (1 - pr(f, out - 10, out)); const W = 960, s = W / TRK.w; const stage = f < cues[1] ? 0 : f < cues[2] - 8 ? 1 : 2;
  const colBox = (c0: number, c1: number) => ({ x: TRK.cols[c0] * s, w: (TRK.cols[c1] - TRK.cols[c0]) * s });
  const rows = (i: number) => (TRK.row0 + TRK.rowH * i) * s;
  const Excel = (<div style={{ position: "absolute", left: 60, top: 432, width: W, opacity: pr(f, cues[0], cues[0] + 8) * (stage === 1 ? 0 : 1) }}>
    <div style={{ borderRadius: 16, border: `4px solid ${P5.xlsx}`, background: "#FAFAF8", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,.55)" }}>
      <div style={{ height: 40, background: P5.xlsx, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: sans, fontWeight: 900, fontSize: 24, color: "#fff" }}>Project_Tracker.xlsx</div>
      <div style={{ position: "relative", width: W, height: TRK.h * s }}>
        <Img src={staticFile(A58("tracker.png"))} style={{ width: W, height: TRK.h * s, display: "block" }} />
        {stage === 2 ? [[3, 4, cues[2], P5.flow], [2, 3, cues[3], P5.amber], [5, 6, cues[4], P5.ok]].map(([c0, c1, a, c], i) => { const b = colBox(c0 as number, c1 as number); const p = pr(f, a as number, (a as number) + 9);
          return <div key={i} style={{ position: "absolute", left: b.x, top: (TRK.head[0]) * s, width: b.w, height: (TRK.row0 + TRK.rowH * 11 - TRK.head[0]) * s * p, background: `${c}22`, border: `4px solid ${c}`, borderRadius: 8, boxShadow: `0 0 18px ${c}66` }} />; }) : null}
        {stage === 2 ? [4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, top: rows(i), width: W, height: TRK.rowH * s, background: `${P5.warn}30`, border: `4px solid ${P5.warn}`, borderRadius: 6, opacity: pr(f, cues[5], cues[5] + 9) }} />) : null}
      </div></div></div>);
  const Word = (<div style={{ position: "absolute", left: 60, top: 432, width: W, opacity: stage === 1 ? pr(f, cues[1], cues[1] + 8) : 0 }}>
    <div style={{ display: "flex", gap: 22 }}>
      <div style={{ width: 440, borderRadius: 16, border: `4px solid ${P5.docx}`, background: "#FAFAF8", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,.55)" }}>
        <div style={{ height: 40, background: P5.docx, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: sans, fontWeight: 900, fontSize: 24, color: "#fff" }}>Progress_Report.docx</div>
        <div style={{ height: 470, overflow: "hidden" }}><Img src={staticFile(A58("report.png"))} style={{ width: 440, height: 440 * 1070 / 970, display: "block" }} /></div></div>
      <div style={{ flex: 1, borderRadius: 16, border: `3px solid ${S5.line}`, background: "rgba(10,17,36,.94)", padding: "20px 24px", fontFamily: sans, color: S5.ivory }}>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 32, color: S5.amber }}>WHAT IT SAYS</div>
        {[[`${facts.tasks} tasks`, S5.ivory], [`${facts.done} done`, P5.ok], [`${facts.in_progress} in progress`, S5.amber], [`${facts.not_started} not started`, S5.dim]].map(([t, c], i) => <div key={i} style={{ marginTop: 12, fontWeight: 900, fontSize: 36, color: c as string, opacity: pr(f, cues[1] + 6 + i * 6, cues[1] + 14 + i * 6) }}>{t}</div>)}
        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 24, color: P5.flow }}>LAUNCH · 2027-01-30</div></div></div></div>);
  const chips: [string, number, string][] = [["DATES ✓", cues[2], P5.flow], ["OWNERS ✓", cues[3], S5.amber], ["STATUS ✓", cues[4], P5.ok]];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, top: 398, fontFamily: sans, fontWeight: 900, fontSize: 21, letterSpacing: 2, color: S5.amber }}>EXAMPLE FILES · BUILT LOCALLY FROM THE DEMO DATA · NOT CLAUDE'S OUTPUT</div>
    {Excel}{Word}
    {stage === 2 ? <>{chips.map(([t, a, c], i) => { const p = pr(f, a, a + 9) * (1 - pr(f, cues[5] - 2, cues[5] + 4)); return <div key={t} style={{ position: "absolute", left: 60 + i * 330, top: 980, width: 300, height: 50, borderRadius: 16, border: `4px solid ${c}`, background: `${c}26`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>{t}</div>; })}
      <div style={{ position: "absolute", left: 60, top: 980, width: 960, height: 50, borderRadius: 16, border: `4px solid ${P5.warn}`, background: `${P5.warn}26`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 26, color: S5.ivory, opacity: pr(f, cues[5], cues[5] + 9) }}>FIX THE GAPS: T-05 OWNER · T-06 DATE · BUDGET</div></> : null}
  </div>);
};

/** l6b usage chips under the monitor insert. cues: plan(uses), deleting, stop. */
export const SafeChips: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 12, cues[0]) * (1 - pr(f, out - 10, out)); const R: [string, string][] = [["LONGER TASKS USE MORE OF YOUR PLAN", P5.amber], ["ASKS BEFORE PERMANENT DELETES", P5.flow], ["STOP OR REDIRECT ANYTIME", P5.ok]];
  return (<div style={{ position: "absolute", left: 392, top: 1110, width: 650, height: 330, borderRadius: 24, background: "linear-gradient(160deg, rgba(24,36,68,.96), rgba(10,17,36,.94))", border: `3px solid ${S5.amber}`, zIndex: 70, opacity: o, boxShadow: `0 0 36px ${S5.amber}44` }}>
    <div style={{ position: "absolute", left: 22, top: 12, fontFamily: serif, fontWeight: 700, fontSize: 31, color: S5.amber, whiteSpace: "nowrap" }}>BEFORE YOU HAND OVER WORK</div>
    {R.map(([t, c], i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ position: "absolute", left: 22, top: 70 + i * 82, width: 606, height: 68, borderRadius: 14, border: `3px solid ${c}`, background: `${c}20`, display: "flex", alignItems: "center", padding: "0 18px", fontFamily: sans, fontWeight: 900, fontSize: 27, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}>{t}</div>; })}</div>);
};

export const ClassRail58: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 5 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>05 / 08</span></div>);
