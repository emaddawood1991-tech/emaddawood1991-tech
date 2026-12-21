import React from "react";
import { Img, staticFile, spring } from "remotion";
import { clamp } from "../fx/math";
import { pr } from "../ep31/screens";
import { S5, serif, sans, mono, Glass, Tag, Big } from "../ep54/graphics54";
export { S5, serif, sans, mono, Glass, Tag, Big };

/** STYLE 5 · CLASS 02 "CHOOSE THE RIGHT CLAUDE MODEL" motion-graphics package.
 *  Model colours: Haiku cyan, Sonnet amber/white, Opus violet/gold. Real material = cropped official screenshots (academy.claude.com, code.claude.com); everything else is labelled ILLUSTRATION / RECREATED. */
export const MC = { haiku: "#3FD8FF", sonnet: "#FFB347", opus: "#A78BFA", gold: "#F5C86B", fable: "#E8D9A8" };
export const SRC_ACAD = "ep55/src/official-academy-model.png";      // real screenshot 1200x1500, academy.claude.com, read 2026-12-21
export const SRC_DOCS = "ep55/src/official-claude-code-model-config.png"; // real screenshot 1200x1500, code.claude.com, read 2026-12-21

/** Real screenshot cropped to the narrated detail with drawn-on highlights (source pixel coordinates). */
export type HL = { y: number; h: number; x?: number; w?: number; a: number; c?: string };
export const OfficialX: React.FC<{ f: number; src: string; view: [number, number, number]; hl?: HL[]; l1: string; l2: string }> = ({ f, src, view, hl = [], l1, l2 }) => {
  const [x, y, w] = view; const s = 1600 / w;
  return (<div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#EDEAE3" }}>
    <div style={{ position: "absolute", left: -x * s, top: -y * s, width: 1200 * s, height: 1500 * s }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: 1200 * s, height: 1500 * s, filter: src === SRC_ACAD ? "contrast(1.45) brightness(1.22)" : undefined }} />
      {hl.map((r, i) => { const p = pr(f, r.a, r.a + 10); const c = r.c ?? S5.amber; const rx = (r.x ?? 336) * s, rw = (r.w ?? 560) * s;
        return <div key={i} style={{ position: "absolute", left: rx - 8, top: r.y * s - 4, width: rw * p + 16, height: r.h * s + 8, borderRadius: 12 * s / 2.5, background: `${c}33`, border: `${Math.max(3, 2 * s)}px solid ${c}`, opacity: p, boxShadow: `0 0 ${24 * s}px ${c}55` }} />; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "rgba(10,17,36,.92)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", fontFamily: sans, fontWeight: 800, fontSize: 25, color: S5.ivory }}>
      <span style={{ color: S5.emerald }}>{l1}</span><span style={{ color: S5.dim }}>{l2}</span></div>
  </div>);
};

/** Recreated Claude model menu (idle monitor content). Row text is the menu text visible in the official Academy screenshot. */
export const ScrPicker: React.FC<{ f: number }> = ({ f }) => {
  const rows: [string, string, string][] = [["Claude Fable", "For your toughest challenges", MC.fable], ["Claude Opus", "For complex work and everyday tasks", MC.opus], ["Claude Sonnet", "Most efficient for simpler tasks", MC.sonnet]];
  const sel = Math.floor(f / 40) % 3;
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, fontFamily: sans, color: S5.ivory, padding: 50 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 56, fontWeight: 700 }}>Claude</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 18px" }}>RECREATED MENU · ILLUSTRATION</div></div>
    <div style={{ marginTop: 40, fontSize: 30, fontWeight: 800, color: S5.dim, letterSpacing: 3 }}>MODEL MENU · NEXT TO THE SEND BUTTON</div>
    {rows.map(([n, d, c], i) => (<div key={n} style={{ marginTop: 22, padding: "20px 30px", borderRadius: 22, background: i === sel ? `${c}2A` : "rgba(255,255,255,.04)", border: `3px solid ${i === sel ? c : "rgba(255,255,255,.12)"}` }}>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 56, color: c }}>{n}</div><div style={{ fontSize: 34, fontWeight: 700, color: S5.ivory }}>{d}</div></div>))}
    <div style={{ marginTop: 26, fontSize: 32, fontWeight: 800, color: S5.dim }}>More models…</div>
  </div>);
};

/** Laptop: the Claude Code command, shown (NOT run) with the docs' own wording. */
export const ScrCmd: React.FC<{ f: number; cues: number[] }> = ({ f, cues }) => {
  const cmd = "/model sonnet"; const n = Math.max(0, Math.min(cmd.length, Math.floor((f - cues[0]) / 2.2))); const on = (i: number) => pr(f, cues[i] - 3, cues[i] + 8);
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "42px 54px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: mono, fontSize: 44, fontWeight: 700, color: S5.amber }}>Claude Code</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 16px" }}>COMMAND SHOWN · NOT RUN HERE</div></div>
    <div style={{ marginTop: 34, fontFamily: mono, fontSize: 92, fontWeight: 700, color: S5.ivory }}><span style={{ color: S5.cyan }}>&gt; </span>{cmd.slice(0, n)}<span style={{ color: S5.amber, opacity: n < cmd.length ? 1 : 0.5 }}>▌</span></div>
    <div style={{ marginTop: 34, opacity: on(1), transform: `translateX(${(1 - on(1)) * 40}px)` }}>
      <div style={{ fontFamily: mono, fontSize: 52, color: S5.emerald }}>/model &lt;alias|name&gt;</div><div style={{ fontSize: 40, fontWeight: 700, color: S5.ivory }}>switches immediately</div></div>
    <div style={{ marginTop: 26, opacity: on(2), transform: `translateX(${(1 - on(2)) * 40}px)` }}>
      <div style={{ fontFamily: mono, fontSize: 52, color: S5.emerald }}>/model</div><div style={{ fontSize: 40, fontWeight: 700, color: S5.ivory }}>opens the picker</div></div>
    <div style={{ position: "absolute", left: 54, right: 54, bottom: 34, fontSize: 28, fontWeight: 800, color: S5.dim }}>WORDING FROM code.claude.com · Model configuration · read 2026-12-21</div>
  </div>);
};

/* ---------- screen-space overlays ---------- */
export const ModelTag: React.FC<{ f: number; a: number; out: number; name: string; line: string; c: string }> = ({ f, a, out, name, line, c }) => {
  const o = pr(f, a, a + 10) * (1 - pr(f, out - 8, out));
  return (<div style={{ position: "absolute", left: 40, top: 398, height: 64, display: "flex", alignItems: "center", gap: 16, padding: "0 26px", borderRadius: 32, background: "rgba(8,13,28,.92)", border: `3px solid ${c}`, zIndex: 80, opacity: o, transform: `translateX(${(1 - o) * -40}px)`, boxShadow: `0 0 30px ${c}44` }}>
    <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 40, color: c }}>{name}</span><span style={{ fontFamily: sans, fontWeight: 800, fontSize: 28, color: S5.ivory }}>{line}</span></div>);
};

/** Hook: usage card that drains (illustration). */
export const UsageCard: React.FC<{ f: number; out: number }> = ({ f, out }) => {
  const o = pr(f, 4, 14) * (1 - pr(f, out - 10, out)); const left = 0.92 - 0.64 * pr(f, 12, 90);
  return (<Glass x={70} y={440} w={940} h={190} o={o}>
    <div style={{ padding: "22px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: S5.ivory }}>USAGE LEFT</span><Tag text="ILLUSTRATION" c={S5.amber} size={22} /></div>
      <div style={{ marginTop: 20, height: 50, borderRadius: 25, background: S5.graphite, overflow: "hidden" }}><div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 25, background: left < 0.4 ? S5.red : `linear-gradient(90deg, ${S5.emerald}, ${S5.amber})` }} /></div></div></Glass>);
};

/** Three floating model cards (Haiku / Sonnet / Opus). */
export const ModelChips: React.FC<{ f: number; a: number; out: number; y?: number; hi?: number }> = ({ f, a, out, y = 430, hi = -1 }) => {
  const D: [string, string, string][] = [["HAIKU", "Lightest usage", MC.haiku], ["SONNET", "Most efficient for simpler tasks", MC.sonnet], ["OPUS", "For complex work", MC.opus]];
  return (<>{D.map(([n, d, c], i) => { const p = spring({ frame: f - a - i * 7, fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const o = clamp((f - a - i * 7) / 6) * (1 - pr(f, out - 8, out)); const on = hi === i;
    return (<div key={n} style={{ position: "absolute", left: 40 + i * 335, top: y + Math.sin((f + i * 20) / 18) * 5, width: 315, height: 176, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.92), rgba(10,17,36,.9))", border: `3px solid ${c}`, boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 ${on ? 50 : 24}px ${c}${on ? "99" : "44"}`, opacity: o, transform: `translateY(${(1 - p) * -70}px) scale(${0.9 + 0.1 * p}) rotate(${(i - 1) * (1 - p) * 8}deg)`, padding: "18px 22px", zIndex: 66 }}>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 52, color: c, letterSpacing: 1 }}>{n}</div>
      <div style={{ marginTop: 8, fontFamily: sans, fontWeight: 800, fontSize: 28, lineHeight: 1.18, color: S5.ivory }}>{d}</div></div>); })}</>);
};

/** Supercar to the coffee shop (illustration). */
export const SupercarCoffee: React.FC<{ f: number; cues: { car: number; cup: number; stamp: number }; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues.car - 12, cues.car) * (1 - pr(f, out - 10, out)); const drive = pr(f, cues.car, cues.cup + 20); const x = -420 + 470 * (1 - Math.pow(1 - drive, 3));
  const cupP = pr(f, cues.cup - 4, cues.cup + 8); const st = pr(f, cues.stamp, cues.stamp + 10);
  return (<Glass x={50} y={430} w={980} h={390} o={o}>
    <div style={{ position: "absolute", right: 24, top: 16 }}><Tag text="ILLUSTRATION" c={S5.amber} size={22} /></div>
    <svg viewBox="0 0 980 390" style={{ position: "absolute", inset: 0 }}>
      <line x1="40" y1="276" x2="940" y2="276" stroke="rgba(190,205,240,.35)" strokeWidth="4" strokeDasharray="22 16" strokeDashoffset={-f * 6} />
      <g transform={`translate(${x + 40}, 100)`}>
        {[0, 1, 2].map((i) => <line key={i} x1={-60 - i * 36} y1={90 + i * 16} x2={-18 - i * 36} y2={90 + i * 16} stroke={MC.opus} strokeWidth="6" strokeLinecap="round" opacity={(1 - drive) * 0.9 + 0.1} />)}
        <path d="M10 150 L40 128 L120 112 L170 90 L250 88 L300 112 L380 122 L402 150 Z" fill={MC.opus} stroke={S5.ivory} strokeWidth="4" strokeLinejoin="round" />
        <path d="M178 96 L244 95 L278 112 L152 112 Z" fill={S5.navy} />
        <circle cx="105" cy="154" r="28" fill="#0b0f1c" stroke={S5.ivory} strokeWidth="5" /><circle cx="325" cy="154" r="28" fill="#0b0f1c" stroke={S5.ivory} strokeWidth="5" />
        <circle cx="105" cy="154" r="9" fill={S5.dim} /><circle cx="325" cy="154" r="9" fill={S5.dim} />
      </g>
      <g transform="translate(790, 140)" opacity={cupP}>
        <path d="M0 40 L110 40 L96 150 L14 150 Z" fill={MC.sonnet} stroke={S5.ivory} strokeWidth="4" strokeLinejoin="round" />
        <path d="M110 62 Q150 66 142 100 Q134 130 100 126" fill="none" stroke={S5.ivory} strokeWidth="6" strokeLinecap="round" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${30 + i * 26} 28 q-12 -22 0 -44 q12 -22 0 -44`} fill="none" stroke={S5.ivory} strokeWidth="5" strokeLinecap="round" opacity={0.7} transform={`translate(0, ${-((f * 0.7 + i * 14) % 22)})`} />)}
      </g>
    </svg>
    <div style={{ position: "absolute", left: 40, top: 292, fontFamily: sans, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: MC.opus }}>MAXIMUM POWER</div>
    <div style={{ position: "absolute", right: 36, top: 292, fontFamily: sans, fontWeight: 900, fontSize: 36, letterSpacing: 3, color: MC.sonnet, textAlign: "right" }}>A CUP OF COFFEE</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 326, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: 44, color: S5.amber, opacity: st, transform: `scale(${0.9 + 0.1 * st})` }}>NOT ALWAYS NECESSARY</div>
  </Glass>);
};

/** Haiku demo: email to one-line summary, then sorting (illustration). */
export const HaikuDemo: React.FC<{ f: number; cues: { head: number; email: number; summ: number; sort: number; dev: number }; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues.head - 6, cues.head + 6) * (1 - pr(f, out - 10, out)); const e = pr(f, cues.email, cues.email + 10), s = pr(f, cues.summ, cues.summ + 10), so = pr(f, cues.sort, cues.sort + 10), dv = pr(f, cues.dev, cues.dev + 10);
  const C = MC.haiku;
  return (<Glass x={50} y={480} w={980} h={410} o={o} c={C}>
    <div style={{ position: "absolute", right: 24, top: 14 }}><Tag text="ILLUSTRATION" c={S5.amber} size={22} /></div>
    <div style={{ position: "absolute", left: 30, top: 36, width: 430, padding: "16px 22px", borderRadius: 18, background: "rgba(255,255,255,.06)", border: "2px solid rgba(255,255,255,.2)", opacity: e, transform: `translateX(${(1 - e) * -40}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 24, color: S5.dim, letterSpacing: 2 }}>EMAIL</div>
      <div style={{ marginTop: 8, fontFamily: sans, fontWeight: 700, fontSize: 31, lineHeight: 1.22, color: S5.ivory }}>Hi team, tomorrow's call moves to 3 PM. Same link. Please confirm.</div></div>
    <div style={{ position: "absolute", left: 478, top: 100, fontFamily: sans, fontWeight: 900, fontSize: 64, color: C, opacity: s }}>→</div>
    <div style={{ position: "absolute", left: 556, top: 52, width: 394, padding: "18px 22px", borderRadius: 18, background: `${C}22`, border: `3px solid ${C}`, opacity: s, transform: `translateX(${(1 - s) * 40}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 24, color: C, letterSpacing: 2 }}>ONE-LINE SUMMARY</div>
      <div style={{ marginTop: 8, fontFamily: sans, fontWeight: 800, fontSize: 36, lineHeight: 1.15, color: S5.ivory }}>Call moved to 3 PM. Confirm.</div></div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 232, display: "flex", gap: 14, opacity: so }}>
      {[["BILLING", S5.red], ["BOOKING", C], ["QUESTION", S5.emerald]].map(([t, c], i) => <div key={t} style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 16, border: `3px solid ${c}`, background: `${c}1F`, fontFamily: sans, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: S5.ivory, transform: `translateY(${(1 - so) * (20 + i * 10)}px)` }}>{t}</div>)}</div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 322, textAlign: "center", opacity: dv, fontFamily: sans, fontWeight: 900, fontSize: 31, color: S5.amber, letterSpacing: 1.5 }}>BUILT MAINLY FOR DEVELOPERS · NOT A DEFAULT · ANTHROPIC</div>
  </Glass>);
};

/** Examples panel beside the picture-in-picture during the Sonnet / Opus inserts (illustration). */
export const Examples: React.FC<{ f: number; kind: "sonnet" | "opus"; cues: number[]; out: number }> = ({ f, kind, cues, out }) => {
  const c = kind === "sonnet" ? MC.sonnet : MC.opus; const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out));
  const rows = ["Drafts", "Summaries", "Routine code"];
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 28, background: "linear-gradient(160deg, rgba(20,30,58,.92), rgba(10,17,36,.9))", border: `3px solid ${c}`, zIndex: 70, opacity: o, boxShadow: `0 0 40px ${c}44`, padding: "20px 28px", transform: `translateY(${(1 - o) * 24}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 44, color: c }}>{kind === "sonnet" ? "SONNET" : "OPUS"}</span><Tag text="ILLUSTRATION" c={S5.amber} size={20} /></div>
    {kind === "sonnet" ? rows.map((r, i) => { const p = pr(f, cues[i], cues[i] + 8); return <div key={r} style={{ marginTop: 16, fontFamily: sans, fontWeight: 800, fontSize: 46, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}><span style={{ color: c }}>✓ </span>{r}</div>; }) : (() => {
      const N: [number, number][] = [[70, 120], [220, 70], [370, 130], [520, 75], [320, 205]]; const E: [number, number][] = [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4]]; const fix = pr(f, cues[2], cues[2] + 14); const bug = pr(f, cues[1], cues[1] + 8);
      return (<svg viewBox="0 0 600 290" style={{ position: "absolute", left: 26, top: 60, width: 600, height: 250 }}>
        {E.map(([a, b], i) => <line key={i} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} stroke={c} strokeWidth="4" opacity={pr(f, cues[0] + i * 3, cues[0] + 10 + i * 3)} />)}
        {N.map(([x, y], i) => { const isBug = i === 2; const col = isBug ? (fix > 0.5 ? S5.emerald : bug > 0.2 ? S5.red : c) : c; const r = 26 + (isBug && bug > 0.2 && fix < 0.5 ? Math.sin(f / 3) * 4 : 0);
          return <circle key={i} cx={x} cy={y} r={r} fill={`${col}33`} stroke={col} strokeWidth="5" opacity={pr(f, cues[0] + i * 3, cues[0] + 8 + i * 3)} />; })}
        <text x="300" y="285" fill={S5.dim} fontFamily={sans} fontWeight="800" fontSize="26" textAnchor="middle">VERIFY THE RESULT</text></svg>);
    })()}
  </div>);
};

/** Fable: the heaviest tier, plan-dependent (official help article, modified 2026-11-09). */
export const FableCard: React.FC<{ f: number; cues: { head: number; plans: number; credits: number }; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues.head - 6, cues.head + 6) * (1 - pr(f, out - 10, out)); const a = pr(f, cues.plans, cues.plans + 10), b = pr(f, cues.credits, cues.credits + 10); const c = MC.fable;
  return (<Glass x={50} y={430} w={980} h={330} o={o} c={c}>
    <div style={{ padding: "18px 34px" }}>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 52, color: c }}>FABLE <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: S5.ivory }}>· HEAVIEST USAGE</span></div>
      <div style={{ marginTop: 14, opacity: a, transform: `translateX(${(1 - a) * 40}px)`, fontFamily: sans, fontWeight: 800, fontSize: 31, color: S5.ivory, lineHeight: 1.2 }}><span style={{ color: S5.emerald }}>MAX · ULTRA · PREMIUM SEATS</span><br />In plan limits, up to 50% of weekly</div>
      <div style={{ marginTop: 12, opacity: b, transform: `translateX(${(1 - b) * 40}px)`, fontFamily: sans, fontWeight: 800, fontSize: 31, color: S5.ivory, lineHeight: 1.2 }}><span style={{ color: S5.amber }}>PRO · STANDARD SEATS</span><br />Usage credits</div>
      <div style={{ marginTop: 10, fontFamily: sans, fontWeight: 700, fontSize: 22, color: S5.dim }}>support.claude.com · Fable models on your plan · modified 2026-11-09</div></div></Glass>);
};

/** TASK → SELECT MODEL → EXECUTE → VERIFY → ESCALATE IF NEEDED, building on the words. */
export const LoopFlow: React.FC<{ f: number; cues: number[]; subs: number[]; out: number }> = ({ f, cues, subs, out }) => {
  const o = 1 - pr(f, out - 10, out); const steps: [string, string, number, number, number][] = [["TASK", S5.ivory, 40, 440, 250], ["SELECT MODEL", MC.sonnet, 310, 440, 410], ["EXECUTE", S5.cyan, 740, 440, 300], ["VERIFY", S5.emerald, 40, 560, 470], ["ESCALATE IF NEEDED", MC.opus, 530, 560, 480]];
  const SUB = ["BETTER PROMPT", "EFFORT LEVEL", "STRONGER MODEL"];
  return (<div style={{ position: "absolute", inset: 0, opacity: o, zIndex: 66 }}>
    {steps.map(([t, c, x, y, w], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 160, mass: 0.7 } }); const on = clamp((f - cues[i]) / 5);
      return (<div key={t} style={{ position: "absolute", left: x, top: y, width: w, height: 102, borderRadius: 24, background: "linear-gradient(160deg, rgba(20,30,58,.94), rgba(10,17,36,.92))", border: `3px solid ${c}`, boxShadow: `0 0 30px ${c}44, 0 16px 40px rgba(0,0,0,.45)`, opacity: on, transform: `scale(${0.85 + 0.15 * p})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 44, color: c }}>{i + 1}</span><span style={{ fontFamily: sans, fontWeight: 900, fontSize: t.length > 12 ? 31 : 38, letterSpacing: 1.2, color: S5.ivory, whiteSpace: "nowrap" }}>{t}</span></div>); })}
    {SUB.map((t, i) => { const p = pr(f, subs[i], subs[i] + 9); return <div key={t} style={{ position: "absolute", left: 40 + i * 335, top: 686, width: 315, height: 72, borderRadius: 18, border: `3px solid ${MC.opus}`, background: `${MC.opus}26`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 1.5, color: S5.ivory, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>{t}</div>; })}
    <div style={{ position: "absolute", left: 40, top: 770, fontFamily: sans, fontWeight: 800, fontSize: 24, color: S5.dim, opacity: pr(f, subs[0], subs[0] + 12) }}>THEN CHECK AGAIN</div>
  </div>);
};

/** Final cheat sheet. */
export const CheatSheet: React.FC<{ f: number; cues: number[]; note: number; note2?: number; out: number }> = ({ f, cues, note, note2 = 1e9, out }) => {
  const o = 1 - pr(f, out - 10, out); const R: [string, string, string][] = [["HAIKU", "QUICK, SIMPLE JOBS", MC.haiku], ["SONNET", "EFFICIENT EVERYDAY WORK", MC.sonnet], ["OPUS", "COMPLEX REASONING", MC.opus]];
  return (<div style={{ position: "absolute", inset: 0, opacity: o, zIndex: 66 }}>
    {R.map(([n, d, c], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const on = clamp((f - cues[i]) / 6);
      return (<div key={n} style={{ position: "absolute", left: 50, right: 50, top: 430 + i * 118, height: 104, borderRadius: 26, background: "linear-gradient(160deg, rgba(20,30,58,.94), rgba(10,17,36,.92))", border: `3px solid ${c}`, boxShadow: `0 0 34px ${c}44, 0 16px 40px rgba(0,0,0,.45)`, opacity: on, transform: `translateX(${(1 - p) * 120}px)`, display: "flex", alignItems: "center", padding: "0 34px", gap: 26 }}>
        <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 48, color: c, width: 280 }}>{n}</span><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 33, letterSpacing: 1, color: S5.ivory, whiteSpace: "nowrap" }}>{d}</span></div>); })}
    <div style={{ position: "absolute", left: 50, right: 50, top: 784, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 26, color: S5.dim, opacity: pr(f, note, note + 12) }}>Model capabilities, availability and usage limits may change.</div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 820, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.amber, opacity: pr(f, note2, note2 + 12), letterSpacing: 1 }}>PLAN USAGE LIMITS ≠ API PRICING</div>
  </div>);
};

/** Class progress rail 02/08. */
export const ClassRail55: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 2 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>02 / 08</span></div>);

/** Effort ladder: low and medium stretch usage, higher effort uses more (official help article wording). */
export const EffortDial: React.FC<{ f: number; cues: { head: number; low: number; medium: number; stretch: number; higher: number; faster: number }; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues.head - 6, cues.head + 6) * (1 - pr(f, out - 10, out)); const P = ["LOW", "MEDIUM", "HIGH", "X-HIGH", "MAX"]; const at = [cues.low, cues.medium, cues.higher, cues.higher + 6, cues.higher + 12];
  const st = pr(f, cues.stretch, cues.stretch + 10), hi = pr(f, cues.higher, cues.higher + 10), fa = pr(f, cues.faster - 6, cues.faster + 6);
  return (<Glass x={50} y={430} w={980} h={350} o={o} c={MC.sonnet}>
    <div style={{ padding: "16px 28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: serif, fontWeight: 700, fontSize: 46, color: S5.amber }}>EFFORT <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: S5.ivory }}>· THE SECOND DIAL</span></span></div>
      <div style={{ marginTop: 18, display: "flex", gap: 10 }}>{P.map((t, i) => { const on = pr(f, at[i] - 4, at[i] + 6); const c = i < 2 ? S5.emerald : i === 2 ? S5.amber : i === 3 ? "#FF9A5A" : S5.red;
        return <div key={t} style={{ flex: 1, textAlign: "center", padding: "20px 0", borderRadius: 18, border: `3px solid ${on > 0.5 ? c : "rgba(255,255,255,.2)"}`, background: on > 0.5 ? `${c}26` : "rgba(255,255,255,.04)", fontFamily: sans, fontWeight: 900, fontSize: 31, letterSpacing: 1, color: on > 0.5 ? S5.ivory : S5.dim, transform: `translateY(${(1 - on) * 8}px)` }}>{t}</div>; })}</div>
      <div style={{ marginTop: 22, display: "flex", gap: 10, fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 1.2 }}>
        <div style={{ flex: 2, textAlign: "center", padding: "12px 0", borderRadius: 14, background: `${S5.emerald}22`, color: S5.emerald, opacity: st }}>STRETCHES YOUR USAGE</div>
        <div style={{ flex: 3, textAlign: "center", padding: "12px 0", borderRadius: 14, background: `${S5.amber}22`, color: S5.amber, opacity: hi }}>DEEPER · USES MORE</div></div>
      <div style={{ marginTop: 14, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.red, opacity: fa }}>YOU REACH YOUR LIMITS FASTER</div>
      <div style={{ marginTop: 10, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 21, color: S5.dim }}>support.claude.com · Change the model, effort and thinking settings · read 2026-12-21</div></div></Glass>);
};

/** Large pull-quote of the exact words highlighted on the real page (legibility on phones). Words are verbatim from the official page. */
export const QuoteBar: React.FC<{ f: number; items: { t: string; a: number }[]; out: number; c: string }> = ({ f, items, out, c }) => {
  const a0 = items[0].a - 8; const o = pr(f, a0, a0 + 10) * (1 - pr(f, out - 8, out)); let cur = 0; items.forEach((it, i) => { if (f >= it.a - 4) cur = i; });
  const p = pr(f, items[cur].a - 6, items[cur].a + 6);
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 1056, height: 84, zIndex: 72, opacity: o, borderRadius: 22, background: "rgba(8,13,28,.95)", border: `3px solid ${c}`, display: "flex", alignItems: "center", padding: "0 26px", boxShadow: `0 0 30px ${c}44` }}>
    <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 40, color: S5.ivory, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, whiteSpace: "nowrap" }}><span style={{ color: c }}>“</span>{items[cur].t}<span style={{ color: c }}>”</span></span></div>);
};
