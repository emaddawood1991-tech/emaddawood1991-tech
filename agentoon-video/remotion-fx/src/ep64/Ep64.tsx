import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep64-timeline.json";
import REAL from "../../public/data/ep64-real.json";
import QD from "../../public/data/ep31-quads.json";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import type { Wx } from "../fx/weather";
import type { RainPlate } from "../fx/RainWindow";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, mono, Glass } from "../ep54/graphics54";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 07 "STOP WASTING YOUR CLAUDE USAGE" (repo episode 64). PREVIEW.
 *  Concept: THE TOKEN ECONOMY (documents, messages and connector blocks stack inside a glass context window; token particles flow in).
 *  Office: the approved Style 1 office with the Class 05 Blender daylight plates and a bright early-morning Dubai sky with moving clouds (no new Blender render).
 *  REAL material: official help pages (usage best practices, usage and length limits) and the Claude Code sessions docs, read 2027-01-02; real runs of the Claude Code CLI 2.1.358 on this build in a demo project:
 *  the /context category table and the compact_boundary fields of a real /compact. NOT recorded: claude.ai (needs the owner's login): the Usage and chat screens are RECREATED LAYOUTS with no data and are labelled. */
export const EP64_FRAMES = TL.frames as number;
type Ln = { id: string; sf: number; ef: number; text: string };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id && nz(w.w).includes(word.toLowerCase())); return (ws[nth] ?? ws[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const LIP = TL.lipE as number[];
const TERRA = "#D97757", PAPER = "#F6F1E7", INK = "#1d1b19", CODE_BG = "#12100f";

/* ============ early-morning weather: bright Dubai morning, clouds drifting (a pure function of the frame) ============ */
const sm = (u: number, a: number, b: number) => E((u - a) / (b - a));
const wxOf = (f: number): Wx => ({ rain: 0, wet: 0, day: 0.9 + 0.1 * sm(f, 0, 240), sun: 0.5 + 0.5 * sm(f, 0, 420), light: 1, warp: (g: number) => g * 3.4 });
const warmAt = (f: number) => 0.6 * (1 - sm(f, 0, EP64_FRAMES * 0.85));   // early-morning warmth that relaxes over the class

/* ============ plates (approved office) ============ */
type PK = "A" | "B" | "C";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door" };
const PL: Record<PK, { img: string; fg: string; dimg: string; dfg: string }> = Object.fromEntries((["A", "B", "C"] as PK[]).map((k) => [k, { img: `ep34/plates_fix/${QN[k]}.png`, fg: `ep34/plates_fix/${QN[k]}_fg.png`, dimg: `ep58/plates_day/${QN[k]}.png`, dfg: `ep58/plates_day/${QN[k]}_fg.png` }])) as any;
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
};
const monQ = (pk: PK) => (QD as any)[QN[pk]].screens.screen_mon as P2[];

/* ============ virtual camera ============ */
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam; blur?: number };
const SEGS: Seg[] = [
  { a: 0, b: LN("l1b").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.5, ox: 476, oy: 1030 }, blur: 1.2 },
  { a: LN("l1b").sf - 4, b: LN("l3").sf - 4, pk: "A", c0: { s: 1.42, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { a: LN("l3").sf - 4, b: LN("l8").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { a: LN("l8").sf - 4, b: LN("l9").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.16, ox: 478, oy: 1240 } },
  { a: LN("l9").sf - 4, b: EP64_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const camAt = (f: number) => { let g = SEGS[0]; for (const s of SEGS) if (f >= s.a) g = s; const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["wasting", "explain", 40], ["tokens", "point", 34]], l1b: [["six", "openPalm", 40]],
  l2: [["conversation", "explain", 36], ["attachments", "point", 34], ["tools", "openPalm", 34], ["longer", "explain", 40]],
  l3: [["settings", "point", 34], ["usage", "explain", 40], ["weekly", "openPalm", 40]], l3b: [["resets", "openPalm", 40]],
  l4: [["unrelated", "explain", 36], ["new", "point", 34]], l5: [["code", "point", 34], ["context", "openPalm", 40]],
  l6: [["compact", "point", 36], ["summarizes", "explain", 40]], l6b: [["lose", "openPalm", 40]],
  l7: [["save", "explain", 36], ["clear", "point", 34]], l7b: [["delete", "openPalm", 40]],
  l8: [["lower", "explain", 36], ["research", "point", 34]], l9: [["smarter", "openPalm", 40], ["follow", "point", 50]],
};
const MOOD: Record<string, any> = { l1: { browIn: 0.3, smile: 0.0 }, l1b: { smile: 0.5 }, l2: { smile: 0.3 }, l3: { smile: 0.55 }, l4: { smile: 0.5 }, l5: { smile: 0.7 }, l6: { smile: 0.55 }, l7: { smile: 0.6 }, l8: { smile: 0.7 }, l9: { smile: 0.95 } };
const dPose = (f: number, look = 0) => {
  const cur = LINES.find((l) => f >= l.sf - 2 && f <= l.ef + 3); let gesture = "openPalm"; let gT = 0;
  if (cur) for (const [w, g, hold] of KEY[cur.id] ?? []) { const wf = cue(cur.id, w); const d = f - (wf - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.max(0, Math.min(1, Math.min(d / 8, (hold - d) / 10))); } }
  const last = LINES[LINES.length - 1];
  const state: State = !cur ? (f > last.ef ? "smiling" : "idle") : "talking";
  const p: any = dawoudState(state, f, { env: 0, look, gesture, gT, seed: 1 });
  if (cur) { Object.assign(p, mouthAt(cur.text, cur.sf, cur.ef, f, LIP[f] ?? 0)); const m = MOOD[cur.id] ?? MOOD[cur.id.replace(/b$/, "")]; if (m) { Object.assign(p, m); } }
  return p;
};
const SEAT: Record<"A" | "B", { cx: number; top: number; px: number }> = { A: { cx: 544, top: 1017, px: 0.53 }, B: { cx: 476, top: 933, px: 0.95 } };
const DawoudSeated: React.FC<{ pk: "A" | "B" }> = ({ pk }) => {
  const f = useCurrentFrame(); const S = SEAT[pk]; const look = f < LN("l1").sf + 40 ? -0.55 : 0;
  return (<div style={{ position: "absolute", left: S.cx - 200 * S.px, top: S.top, width: 400 * S.px, height: 500 * S.px }}><Dawoud p={dPose(f, look)} view={[0, 20, 400, 500]} px={S.px} style={{ width: "100%", height: "100%" }} /></div>);
};
const STAND = { feet: 1585, px: 0.84, x: 600 };
const DawoudStanding: React.FC<{ walkFrom: number }> = ({ walkFrom }) => {
  const f = useCurrentFrame(); const wk = clamp((f - walkFrom) / 46); const x = -140 + (STAND.x + 140) * E(wk); const walking = wk > 0 && wk < 1;
  const p: any = dPose(f, 0); if (walking) { Object.assign(p, dawoudState("walking", f, { look: 0, seed: 1 })); p.smile = 0.4; }
  const top = STAND.feet - 880 * STAND.px;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}>
    <div style={{ position: "absolute", left: x - 210, top: STAND.feet - 14, width: 420, height: 34, borderRadius: "50%", background: "rgba(0,0,0,.42)", filter: "blur(8px)" }} />
    <div style={{ position: "absolute", left: x - 200 * STAND.px, top, width: 400 * STAND.px, height: 900 * STAND.px }}><Dawoud p={p} view={[0, 20, 400, 900]} px={STAND.px} style={{ width: "100%", height: "100%" }} /></div></div>);
};

/* ============ typed text + small helpers ============ */
const typed = (s: string, f: number, a: number, cps: number) => s.slice(0, Math.max(0, Math.floor(((f - a) * cps) / 30)));
const Caret: React.FC<{ f: number }> = ({ f }) => <span style={{ display: "inline-block", width: 14, height: "1em", verticalAlign: "-0.12em", background: TERRA, marginLeft: 3, opacity: Math.floor(f / 8) % 2 ? 0.2 : 1 }} />;
const Kw: React.FC<{ t: string; c?: string }> = ({ t, c = S5.amber }) => { const parts = t.split(/(social-caption|SKILL\.md|ZIP)/g); return <>{parts.map((p, i) => (i % 2 ? <span key={i} style={{ color: c, fontWeight: 800 }}>{p}</span> : <span key={i}>{p}</span>))}</>; };
const Lbl: React.FC<{ t: string; c: string; x?: number; y?: number; size?: number }> = ({ t, c, x, y, size = 22 }) => <div style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", display: "inline-block", left: x, top: y, padding: "5px 14px", borderRadius: 8, background: `${c}26`, border: `2px solid ${c}`, color: c, fontFamily: sans, fontWeight: 900, fontSize: size, letterSpacing: 2 }}>{t}</div>;

const ZoomCtx = React.createContext<{ s: number; ox: number; oy: number }>({ s: 1, ox: 50, oy: 50 });
const Frame: React.FC<{ title: string; badge: string; bc: string; children: React.ReactNode; dark?: boolean }> = ({ title, badge, bc, children, dark = true }) => { const z = React.useContext(ZoomCtx);
  return (<div style={{ position: "absolute", inset: 0, background: dark ? "#1f1d1b" : PAPER, fontFamily: sans, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, zIndex: 1, transformOrigin: `${z.ox}% ${z.oy}%`, transform: `scale(${z.s})` }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, zIndex: 5, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", background: dark ? "#2a2724" : "#e9e1d2", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
      <Img src={staticFile("ep58/logos/claude-mark.png")} style={{ width: 34, height: 34 }} /><span style={{ fontWeight: 800, fontSize: 26, color: dark ? "#f3ece0" : INK }}>{title}</span>
      <span style={{ marginLeft: "auto", fontWeight: 900, fontSize: 19, letterSpacing: 2, color: bc, border: `2px solid ${bc}`, borderRadius: 8, padding: "3px 10px" }}>{badge}</span></div></div>); };
/* ============ monitor content (native 1020 x 880, shown flat in the insert) ============ */
type Mode = "idle" | "usage" | "chats" | "ctx" | "compact" | "clear";
const monMode = (f: number): Mode => f >= LN("l7").sf - 4 && f < LN("l8").sf - 4 ? "clear" : f >= LN("l6").sf - 4 && f < LN("l7").sf - 4 ? "compact" : f >= LN("l5").sf - 4 && f < LN("l6").sf - 4 ? "ctx"
  : f >= LN("l4").sf - 4 && f < LN("l5").sf - 4 ? "chats" : f >= LN("l3").sf - 4 && f < LN("l4").sf - 4 ? "usage" : "idle";
const OFFICIAL = "#36D399";
const Ring: React.FC<{ f: number; a: number; x: number; y: number; w: number; h: number; c?: string }> = ({ f, a, x, y, w, h, c = S5.amber }) => { const p = pr(f, a, a + 10); return <div style={{ position: "absolute", left: x - 6, top: y - 6, width: w + 12, height: h + 12, borderRadius: 16, border: `4px solid ${c}`, background: `${c}22`, opacity: p, boxShadow: `0 0 22px ${c}66`, transform: `scale(${1.04 - 0.04 * p})` }} />; };
const UsageScreen: React.FC<{ f: number }> = ({ f }) => {
  const c = (id: string, w: string) => cue(id, w);
  const bar = (y: number, title: string, sub: string, a: number) => (<div style={{ position: "absolute", left: 40, right: 40, top: y }}>
    <div style={{ fontWeight: 900, fontSize: 34, color: "#f3ece0" }}>{title}</div><div style={{ fontWeight: 600, fontSize: 25, color: "#b7ad9e", marginTop: 2 }}>{sub}</div>
    <div style={{ marginTop: 12, height: 34, borderRadius: 17, border: "3px dashed #6b6257", background: "repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 14px, rgba(255,255,255,0) 14px 28px)" }} /><Ring f={f} a={a} x={34} y={y - 6} w={912} h={140} /></div>);
  return (<Frame title="Settings › Usage" badge="RECREATED LAYOUT · NO REAL DATA" bc={S5.amber}>
    <div style={{ position: "absolute", left: 40, top: 92, fontWeight: 900, fontSize: 27, letterSpacing: 4, color: S5.amber }}>PLAN USAGE LIMITS</div>
    {bar(140, "Current session", "Five-hour limit · time remaining shown here", c("l3", "session"))}
    {bar(330, "Weekly limits", "All models · next reset time shown here", c("l3", "weekly"))}
    <div style={{ position: "absolute", left: 40, right: 40, top: 540, display: "flex", gap: 14, flexWrap: "wrap", opacity: pr(f, LN("l3b").sf - 2, LN("l3b").sf + 10) }}>
      <Lbl t="SESSION: RESETS 5 HOURS AFTER YOUR FIRST MESSAGE" c={S5.cyan} size={24} /><Lbl t="WEEKLY: RESETS AT A FIXED TIME EACH WEEK" c={S5.cyan} size={24} /></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 690, padding: "14px 20px", borderRadius: 16, background: "#2b2926", border: "2px solid #4b443c" }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 3, color: OFFICIAL }}>OFFICIAL · SUPPORT.CLAUDE.COM</div>
      <div style={{ marginTop: 6, fontWeight: 600, fontSize: 25, color: "#e7dfd1", lineHeight: 1.3 }}>Pro, Max, Ultra, Team and seat-based Enterprise plans can open Settings › Usage to see the session and weekly limits.</div></div></Frame>);
};
const bub = (t: string, me: boolean, o: number) => <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 400, padding: "8px 14px", borderRadius: 16, background: me ? "#3a332c" : "#2a2724", border: `2px solid ${me ? "#5a4d40" : "#3a3530"}`, fontWeight: 600, fontSize: 22, color: "#e7dfd1", opacity: o }}>{t}</div>;
const ChatsScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l4").sf; const newA = cue("l4", "new"); const sw = pr(f, newA - 2, newA + 14);
  const texts: [string, boolean][] = [["Write a launch caption for our new coffee blend", true], ["Here is a draft caption…", false], ["Shorter and friendlier, please", true], ["Revised caption…", false], ["Add three hashtags", true], ["Done: caption with hashtags…", false], ["Now a Python function to parse the CSV", true]];
  return (<Frame title="Claude · two conversations" badge="RECREATED SCREEN · NOT A RECORDING" bc={S5.amber}>
    <div style={{ position: "absolute", left: 44, top: 86, width: 455, height: 720, borderRadius: 20, background: "#262320", border: `3px solid ${S5.red}88`, padding: 16, overflow: "hidden" }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 2, color: S5.red }}>CHAT 1 · MARKETING (LONG)</div>
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>{texts.map(([t, me], i) => bub(t, me, pr(f, a + 4 + i * 6, a + 14 + i * 6)))}</div></div>
    <div style={{ position: "absolute", left: 525, top: 86, width: 455, height: 720, borderRadius: 20, background: "#262320", border: `3px solid ${S5.emerald}88`, padding: 16, opacity: 0.25 + 0.75 * sw, transform: `translateX(${(1 - sw) * 60}px)` }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 2, color: S5.emerald }}>NEW CHAT · CODING TASK</div>
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>{bub("Write a Python function to parse a CSV file", true, pr(f, newA + 16, newA + 28))}{bub("Here is a focused function…", false, pr(f, newA + 34, newA + 46))}</div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>Only what this task needs.</div></div>
    <div style={{ position: "absolute", left: 44, top: 822, padding: "12px 26px", borderRadius: 14, background: S5.amber, color: "#1a1204", fontWeight: 900, fontSize: 28, transform: `scale(${1 + 0.06 * Math.sin((f - newA) / 5) * pr(f, newA - 14, newA)})`, boxShadow: `0 0 ${20 * pr(f, newA - 14, newA)}px ${S5.amber}` }}>+ New chat</div>
    <div style={{ position: "absolute", left: 250, top: 826, right: 44, fontWeight: 700, fontSize: 22, color: "#9c9388" }}>Official tip: in a long chat, start a new conversation when you approach your usage limit.</div></Frame>); };
const CtxScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l5").sf; const cmdA = a + 6; const cmd = "/context"; const tcmd = typed(cmd, f, cmdA, 12); const showA = cue("l5", "shows") - 2; const rows = REAL.before.rows as string[][];
  const hi = (n: string) => n === "Messages" ? pr(f, cue("l5", "occupying") - 2, cue("l5", "occupying") + 8) : n === "Free space" ? pr(f, cue("l5", "window") - 2, cue("l5", "window") + 8) : 0;
  return (<Frame title="Claude Code · terminal" badge="VERBATIM · REAL RUN ON THIS BUILD" bc={S5.emerald}>
    <div style={{ position: "absolute", left: 44, right: 44, top: 84, fontFamily: mono, fontSize: 30, color: "#d9d2c5" }}>
      <div style={{ padding: "10px 16px", borderRadius: 12, background: "#2b2926", border: `2px solid ${S5.amber}` }}><span style={{ color: S5.amber }}>{">"} </span><span style={{ fontWeight: 800 }}>{tcmd}</span>{tcmd.length < cmd.length ? <Caret f={f} /> : null}</div>
      <div style={{ opacity: pr(f, showA, showA + 10), marginTop: 12 }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: "#fff" }}>Context Usage</div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, color: "#b7ad9e" }}>Tokens: {REAL.before.tokens} · demo project</div>
        <div style={{ marginTop: 8 }}>{rows.map(([n, t, p], i) => { const w = Math.max(3, parseFloat(p) * 7.5); const h = hi(n); return (<div key={n} style={{ display: "flex", alignItems: "center", gap: 10, padding: "3px 8px", borderRadius: 8, background: h > 0 ? `rgba(255,179,71,${0.2 * h})` : "transparent", border: h > 0 ? `2px solid rgba(255,179,71,${h})` : "2px solid transparent", opacity: pr(f, showA + i * 3, showA + 10 + i * 3) }}>
          <span style={{ width: 330, fontFamily: sans, fontWeight: 700, fontSize: 24, color: n === "Free space" ? S5.emerald : "#e7dfd1" }}>{n}</span><span style={{ width: 90, textAlign: "right", fontSize: 24 }}>{t}</span>
          <span style={{ width: 90, textAlign: "right", fontSize: 24, color: "#9c9388" }}>{p}</span><span style={{ flex: 1 }}><span style={{ display: "block", height: 14, width: `${Math.min(100, w)}%`, borderRadius: 7, background: n === "Free space" ? S5.emerald : n === "Messages" ? S5.amber : S5.cyan }} /></span></div>); })}</div></div></div>
    <div style={{ position: "absolute", left: 44, right: 44, bottom: 16, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>Real /context output of {REAL.cli} (model shown by this build). The long MCP tool list below the table is not shown.</div></Frame>); };
const CompactScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l6").sf; const cmd = "/compact Keep project decisions, unfinished tasks and test results."; const cmdA = cue("l6", "compact") - 2; const tcmd = typed(cmd, f, cmdA, 34); const doneA = cmdA + Math.ceil((cmd.length * 30) / 34) + 6; const c = REAL.compact as any;
  const fmt = (n: number) => n.toLocaleString("en-US"); const cp = E((f - (doneA + 30)) / 40);
  return (<Frame title="Claude Code · terminal" badge="VERBATIM FIELDS · REAL RUN" bc={S5.emerald}>
    <div style={{ position: "absolute", left: 44, right: 44, top: 84, fontFamily: mono, fontSize: 27, color: "#d9d2c5" }}>
      <div style={{ padding: "10px 16px", borderRadius: 12, background: "#2b2926", border: `2px solid ${S5.amber}`, lineHeight: 1.3 }}><span style={{ color: S5.amber }}>{">"} </span><span style={{ fontWeight: 800 }}>{tcmd}</span>{tcmd.length < cmd.length ? <Caret f={f} /> : null}</div>
      <div style={{ marginTop: 10, opacity: pr(f, doneA, doneA + 8), color: S5.emerald, fontWeight: 800 }}>Compacted</div>
      <div style={{ marginTop: 10, padding: "12px 18px", borderRadius: 14, background: CODE_BG, border: "1px solid #3a3530", opacity: pr(f, doneA + 6, doneA + 18), lineHeight: 1.5 }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.amber }}>COMPACT EVENT (REAL FIELDS)</div>
        <div>trigger: <b>{c.trigger}</b></div><div>context before: <b style={{ color: S5.red }}>{fmt(c.pre_tokens)}</b> tokens</div><div>context after: <b style={{ color: S5.emerald }}>{fmt(c.post_tokens)}</b> tokens</div><div>dropped from context: <b>{fmt(c.cumulative_dropped_tokens)}</b> · {(c.duration_ms / 1000).toFixed(1)} s</div></div></div>
    <div style={{ position: "absolute", left: 44, right: 44, top: 520, height: 250, opacity: pr(f, doneA + 24, doneA + 36) }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.cyan }}>ILLUSTRATION · A LONG CONVERSATION BECOMES A SUMMARY</div>
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, top: 44 + i * 30 * (1 - cp) + cp * 58, height: 24, borderRadius: 8, background: S5.cyan + "66", border: `2px solid ${S5.cyan}`, width: `${(100 - (i % 2) * 6) - cp * 62}%`, opacity: 1 - cp * 0.75 }} />)}
      <div style={{ position: "absolute", left: 0, top: 44, width: "32%", height: 72, borderRadius: 14, background: S5.emerald + "33", border: `3px solid ${S5.emerald}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 26, color: "#e9ffe9", opacity: cp, transform: `scale(${0.85 + 0.15 * cp})` }}>SUMMARY</div></div>
    <div style={{ position: "absolute", left: 44, right: 44, bottom: 18, display: "flex", gap: 12, opacity: pr(f, LN("l6b").sf - 2, LN("l6b").sf + 10) }}><Lbl t="SOME DETAIL CAN BE LOST" c={S5.red} size={26} /><Lbl t="USAGE LIMITS NOT RESTORED" c={S5.amber} size={26} /></div></Frame>); };
const ClearScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l7").sf; const cmd = "/clear"; const cmdA = cue("l7", "clear", 1) - 4; const tcmd = typed(cmd, f, cmdA, 9); const notes = "Decisions: use SQLite for storage; API prefix /v1; tests run with pytest.\nUnfinished: add login rate limiting; write README.".split("\n");
  const it = (t: string, sub: string, c: string, at: number, ok = true) => <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "10px 16px", borderRadius: 14, background: `${c}1f`, border: `2px solid ${c}`, opacity: pr(f, at, at + 10), transform: `translateX(${(1 - pr(f, at, at + 10)) * 30}px)` }}><span style={{ fontSize: 34, color: c, fontWeight: 900 }}>{ok ? "✓" : "✕"}</span><span><div style={{ fontWeight: 800, fontSize: 27, color: "#f3ece0" }}>{t}</div><div style={{ fontWeight: 600, fontSize: 20, color: "#b7ad9e" }}>{sub}</div></span></div>;
  return (<Frame title="Claude Code · terminal" badge="REAL FILE + DOCUMENTED BEHAVIOUR" bc={S5.emerald}>
    <div style={{ position: "absolute", left: 44, right: 44, top: 84 }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.amber, opacity: pr(f, a + 4, a + 14) }}>STEP 1 · SAVE YOUR PROGRESS (NOTES.md OF THE DEMO PROJECT)</div>
      <div style={{ marginTop: 8, padding: "10px 16px", borderRadius: 12, background: CODE_BG, border: "1px solid #3a3530", fontFamily: mono, fontSize: 24, color: "#d9d2c5", lineHeight: 1.4, opacity: pr(f, a + 6, a + 18) }}>{notes.map((l, i) => <div key={i}>{l}</div>)}</div>
      <div style={{ marginTop: 14, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.amber, opacity: pr(f, cmdA - 16, cmdA - 6) }}>STEP 2 · CLEAR THE CONVERSATION</div>
      <div style={{ marginTop: 8, padding: "10px 16px", borderRadius: 12, background: "#2b2926", border: `2px solid ${S5.amber}`, fontFamily: mono, fontSize: 30, color: "#d9d2c5", opacity: pr(f, cmdA - 14, cmdA - 4) }}><span style={{ color: S5.amber }}>{">"} </span><span style={{ fontWeight: 800 }}>{tcmd}</span>{tcmd.length < cmd.length ? <Caret f={f} /> : null}</div>
      <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
        {it("Starts fresh with an empty context", "official: Claude Code sessions docs", S5.emerald, cmdA + 16)}
        {it("Previous session is saved: resume with /resume", "official: Claude Code sessions docs", S5.emerald, cmdA + 34)}
        {it("Your project files stay on disk", "it clears the conversation, not your project", S5.cyan, LN("l7b").sf + 2)}
        {it("Does not reset your usage limits", "they reset on their own schedule (5-hour session, weekly)", S5.amber, cue("l7b", "reset") - 6, false)}</div></div>
    <div style={{ position: "absolute", left: 44, right: 44, bottom: 16, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>/clear printed no output in a headless run, so this card shows the documented behaviour (ILLUSTRATION of the result).</div></Frame>); };
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  if (m === "usage") return <UsageScreen f={f} />; if (m === "chats") return <ChatsScreen f={f} />; if (m === "ctx") return <CtxScreen f={f} />; if (m === "compact") return <CompactScreen f={f} />; if (m === "clear") return <ClearScreen f={f} />;
  return (<Frame title="Claude" badge="STANDBY" bc={S5.dim}><div style={{ position: "absolute", left: 60, right: 60, top: 260, fontFamily: serif, fontWeight: 700, fontSize: 64, color: "#f3ece0", lineHeight: 1.1 }}>What should we work on today?</div></Frame>);
};
/** punch-zooms into the detail being narrated (frame, scale, origin-x %, origin-y %): scaled down 0.4 so text is never clipped */
type ZK = [number, number, number, number];
const ZOOM: Record<Mode, () => ZK[]> = {
  idle: () => [],
  usage: () => [[LN("l3").sf - 4, 1, 50, 30], [cue("l3", "session") - 6, 1.22, 50, 22], [cue("l3", "weekly") - 6, 1.22, 50, 40], [LN("l3b").sf + 4, 1.18, 50, 64], [LN("l4").sf - 6, 1, 50, 50]],
  chats: () => [[LN("l4").sf - 4, 1, 50, 40], [cue("l4", "unrelated") - 6, 1.16, 30, 40], [cue("l4", "new") - 6, 1.2, 40, 90], [cue("l4", "previous") + 4, 1.18, 75, 30], [LN("l5").sf - 6, 1, 50, 50]],
  ctx: () => [[LN("l5").sf - 4, 1, 50, 30], [cue("l5", "code") - 6, 1.2, 50, 10], [cue("l5", "shows") + 6, 1.2, 50, 45], [cue("l5", "occupying") + 6, 1.22, 50, 78], [LN("l6").sf - 6, 1, 50, 50]],
  compact: () => [[LN("l6").sf - 4, 1, 50, 30], [cue("l6", "compact") + 6, 1.2, 50, 12], [cue("l6", "keeping") - 6, 1.22, 50, 32], [cue("l6", "next") + 6, 1.2, 50, 62], [LN("l6b").sf + 6, 1.16, 50, 92], [LN("l7").sf - 6, 1, 50, 50]],
  clear: () => [[LN("l7").sf - 4, 1, 50, 30], [cue("l7", "save") + 4, 1.18, 50, 18], [cue("l7", "clear", 1) - 4, 1.2, 50, 34], [LN("l7b").sf + 2, 1.16, 50, 75], [LN("l8").sf - 6, 1, 50, 50]],
};
const zoomOf = (f: number, m: Mode) => { const r = zoomRaw(f, m); return r; };
const zoomRaw = (f: number, m: Mode) => { const k = ZOOM[m](); if (!k.length) return { s: 1, ox: 50, oy: 50 }; if (f <= k[0][0]) return { s: 1 + (k[0][1] - 1) * 0.3, ox: k[0][2], oy: k[0][3] }; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const t = E((f - k[i - 1][0]) / Math.max(1, k[i][0] - k[i - 1][0])); const a = k[i - 1], b = k[i]; return { s: 1 + (a[1] + (b[1] - a[1]) * t - 1) * 0.3, ox: a[2] + (b[2] - a[2]) * t, oy: a[3] + (b[3] - a[3]) * t }; } const l = k[k.length - 1]; return { s: 1 + (l[1] - 1) * 0.3, ox: l[2], oy: l[3] }; };
const INSQ: P2[] = [[30, 410], [1050, 410], [1050, 1290], [30, 1290]];
const insAt = (f: number, pk: PK) => pk !== "A" ? 0 : pr(f, LN("l3").sf - 4, LN("l3").sf + 12) * (1 - pr(f, LN("l8").sf - 16, LN("l8").sf - 2));
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const ins = insAt(f, pk); const qm = xf(monQ(pk)); const qIns = lerpQ(qm, INSQ, ins); const on = pr(f, 0, 14);
  return (<div style={{ position: "absolute", inset: 0 }}>
    <ScreenSurface quad={qIns} w={1020} h={880} glow={m === "idle" ? S5.cyan : TERRA} on={on} z={24} flat={ins > 0.98}><ZoomCtx.Provider value={zoomOf(f, m)}><MonInner f={f} m={m} /></ZoomCtx.Provider></ScreenSurface>
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.5 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ world: night plate + day plate, bright morning window, Dawoud ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN); const wx = wxOf(f); const w = warmAt(f);
  const grade = `sepia(${0.3 * w}) saturate(${1 + 0.45 * w}) hue-rotate(${-8 * w}deg)`;
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, filter: (cam.blur ? `blur(${cam.blur}px) ` : "") + grade }}>
      <Img src={staticFile(PL[pk].dimg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      <DubaiSkyline key={"s" + pk} plate={RAIN[pk]} wx={wx} /></div>
    {pk === "A" || pk === "B" ? <DawoudSeated pk={pk} /> : null}
    <div style={{ position: "absolute", inset: 0, filter: grade }}>
      <Img src={staticFile(PL[pk].dfg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} /></div>
  </div>);
};
const StandingFront: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); if (cam.pk !== "C") return null;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a + 4} /></div>); };
/** golden sunlight through the window: a warm shaft/patch on the floor and desk that slides as the sun sinks, then fades into the cool evening + screen spill */
const Lighting: React.FC = () => { const f = useCurrentFrame(); const w = warmAt(f); const m = monMode(f);
  const spill = m !== "idle" ? 0.14 : 0.06; const px = 30 + 24 * (f / EP64_FRAMES);
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at ${px}% 78%, rgba(255,214,140,${0.30 * (0.5 + w)}) 0%, rgba(255,200,120,${0.12 * (0.5 + w)}) 30%, rgba(255,200,120,0) 58%), radial-gradient(ellipse at 42% 72%, rgba(63,216,255,${spill}) 0%, rgba(63,216,255,0) 40%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.26) 100%)" }} /></>); };

/* ============ captions + class rail + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (!w0 || f < 3 || f > LN("l8").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 56, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const ClassRail: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 7 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>07 / 08</span></div>);

/** THE TOKEN ECONOMY: blocks (messages, documents, connectors) stack inside a glass context window while token particles flow in. ILLUSTRATION: no numbers. */
const KINDS = [["msg", "You: draft the caption", S5.cyan], ["doc", "brief.pdf", S5.amber], ["msg", "Claude: draft…", S5.cyan], ["conn", "Drive", "#A78BFA"], ["msg", "You: shorter please", S5.cyan], ["doc", "notes.docx", S5.amber], ["conn", "Gmail", "#A78BFA"], ["msg", "Claude: revised…", S5.cyan]] as const;
const VX = 280, VY = 555, VW = 520, VH = 330, BH = 34;
const blockTimes = (): number[] => [LN("l1").sf + 64, LN("l1").sf + 92, LN("l1").sf + 120, LN("l1b").sf + 4, cue("l2", "conversation") + 4, cue("l2", "attachments") + 2, cue("l2", "tools") + 2, cue("l2", "longer") + 2];
const ContextViz: React.FC<{ f: number }> = ({ f }) => { const T = blockTimes(); const out = LN("l3").sf - 6; const a0 = T[0] - 14; if (f < a0 || f > out) return null;
  const o = pr(f, a0, a0 + 10) * (1 - pr(f, out - 10, out)); const n = T.filter((t) => f >= t).length; const fill = n / KINDS.length; const full = pr(f, cue("l2", "consume") - 4, cue("l2", "consume") + 10);
  return (<div style={{ position: "absolute", inset: 0, zIndex: 64, opacity: o }}>
    <div style={{ position: "absolute", left: VX, top: VY - 40, width: VW, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 5, color: S5.ivory }}>CONTEXT WINDOW</div>
    <div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH, borderRadius: 22, background: "linear-gradient(180deg, rgba(10,17,36,.55), rgba(10,17,36,.82))", border: `3px solid ${full > 0.5 ? S5.amber : "rgba(246,241,231,.6)"}`, boxShadow: `0 0 ${20 + 30 * full}px ${full > 0.5 ? S5.amber + "88" : "rgba(63,216,255,.25)"}`, backdropFilter: "blur(4px)" }} />
    {KINDS.map(([k, label, c], i) => { const at = T[i]; if (f < at - 16) return null; const p = E((f - at + 14) / 16); const y = VY + VH - 10 - (i + 1) * (BH + 3); const tilt = k === "doc" ? -3 : 0;
      return <div key={i} style={{ position: "absolute", left: VX + 14, top: y - (1 - p) * 120, width: VW - 28, height: BH, borderRadius: k === "conn" ? 18 : 8, background: `${c}38`, border: `2px solid ${c}`, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", fontFamily: sans, fontWeight: 800, fontSize: 21, color: "#fff", opacity: p, transform: `rotate(${tilt * (1 - p)}deg)` }}>
        <span style={{ color: c, fontWeight: 900, fontSize: 18, letterSpacing: 2 }}>{k === "msg" ? "MSG" : k === "doc" ? "DOC" : "TOOL"}</span><span>{label}</span></div>; })}
    {Array.from({ length: 22 }).map((_, i) => { const at = T[0] - 12 + i * 11; const e = E((f - at) / 26); if (f < at || e >= 1) return null; const sx = 90 + ((i * 73) % 120), sy = VY + 40 + ((i * 131) % 260); const tx = VX + 30 + ((i * 47) % (VW - 60)), ty = VY + VH - 30 - (fill * VH * 0.8); const c = KINDS[i % KINDS.length][2];
      return <div key={i} style={{ position: "absolute", left: sx + (tx - sx) * e, top: sy + (ty - sy) * e - Math.sin(e * Math.PI) * 40, width: 12, height: 12, borderRadius: 4, background: c, opacity: 1 - e * 0.6, boxShadow: `0 0 10px ${c}` }} />; })}
    <div style={{ position: "absolute", left: VX + VW + 24, top: VY, width: 26, height: VH, borderRadius: 13, background: "rgba(255,255,255,.1)", border: "2px solid rgba(255,255,255,.3)", overflow: "hidden" }}><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: full > 0.5 ? `linear-gradient(0deg, ${S5.amber}, ${S5.red})` : `linear-gradient(0deg, ${S5.cyan}, ${S5.emerald})` }} /></div>
    <div style={{ position: "absolute", left: VX, top: VY + VH + 14, width: VW, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 27, color: S5.amber, opacity: full }}>MORE CONTEXT → MORE USAGE</div>
    <div style={{ position: "absolute", left: VX, top: VY + 6, width: VW, textAlign: "center", fontFamily: mono, fontSize: 17, letterSpacing: 2, color: "#ffb86b" }}>ILLUSTRATION · NOT REAL DATA</div></div>); };
const TIPS = ["USAGE", "NEW CHAT", "/context", "/compact", "/clear", "EFFORT"];
const HookCard: React.FC<{ f: number }> = ({ f }) => { const t0 = LN("l1").sf; const out = t0 + 62; if (f > out) return null; const o = pr(f, t0 + 2, t0 + 12) * (1 - pr(f, out - 10, out)); const fill = 0.35 + 0.6 * E((f - t0) / 44);
  const bar = (y: number, l: string, c: string) => <div style={{ position: "absolute", left: 20, right: 20, top: y }}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 26, color: "#f3ece0" }}>{l}</div><div style={{ marginTop: 8, height: 26, borderRadius: 13, background: "rgba(255,255,255,.12)", overflow: "hidden" }}><div style={{ width: `${fill * 100}%`, height: "100%", background: c }} /></div></div>;
  return (<div style={{ position: "absolute", left: 90, top: 520, width: 900, height: 230, zIndex: 64, opacity: o, borderRadius: 22, background: "rgba(26,22,20,.94)", border: `3px solid ${S5.red}`, boxShadow: "0 18px 44px rgba(0,0,0,.5)" }}>
    <div style={{ position: "absolute", left: 20, top: 12, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 4, color: S5.red }}>RUNNING OUT? · USAGE</div>
    {bar(60, "Current session", S5.red)}{bar(140, "Weekly limits", S5.amber)}
    <div style={{ position: "absolute", right: 20, top: 14, fontFamily: mono, fontSize: 19, letterSpacing: 2, color: "#ffb86b" }}>ILLUSTRATION · NOT REAL DATA</div></div>); };
const HookBanner: React.FC<{ f: number }> = ({ f }) => { const out = LN("l1b").sf - 2; if (f > out) return null; const o = pr(f, 4, 16) * (1 - pr(f, out - 10, out));
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 402, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66, opacity: o }}>
    <div style={{ fontSize: 58, color: S5.amber, textShadow: "0 6px 0 rgba(0,0,0,.6)" }}>STOP WASTING CLAUDE USAGE</div><div style={{ marginTop: 2, fontSize: 28, color: S5.ivory, letterSpacing: 6 }}>CLASS 07/08</div></div>); };
const SixChips: React.FC<{ f: number }> = ({ f }) => { const a = LN("l1b").sf; const out = LN("l2").sf + 20; if (f < a || f > out) return null; const o = pr(f, a, a + 8) * (1 - pr(f, out - 10, out));
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 404, display: "flex", gap: 8, zIndex: 66, opacity: o }}>{TIPS.map((t, i) => { const p = E((f - a - 6 - i * 5) / 10); return <div key={t} style={{ flex: 1, padding: "8px 2px", textAlign: "center", borderRadius: 12, background: `${S5.amber}24`, border: `2px solid ${S5.amber}`, fontFamily: sans, fontWeight: 900, fontSize: 19, color: S5.ivory, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}><div style={{ color: S5.amber, fontSize: 17 }}>0{i + 1}</div>{t}</div>; })}</div>); };
const KEYW: Record<Mode, [string, string]> = { idle: ["", ""], usage: ["01 · CHECK YOUR USAGE", "Settings › Usage"], chats: ["02 · NEW TASK, NEW CHAT", "carry less into each task"], ctx: ["03 · /context", "inspect your context window"], compact: ["04 · /compact", "summarize, keep what matters"], clear: ["05 · /clear", "start fresh"] };
const TipRail: React.FC = () => { const f = useCurrentFrame(); const a = LN("l3").sf - 4; const end = LN("l9").sf - 6; if (f < a || f > end) return null; const m = monMode(f); const o = pr(f, a + 6, a + 18) * (1 - pr(f, end - 10, end));
  const cur = f >= LN("l8").sf - 4 ? 5 : f >= LN("l7").sf - 4 ? 4 : f >= LN("l6").sf - 4 ? 3 : f >= LN("l5").sf - 4 ? 2 : f >= LN("l4").sf - 4 ? 1 : 0; const kw = KEYW[m]; const ins = insAt(f, camAt(f).pk as PK) > 0.02;
  return (<div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 70, opacity: o, pointerEvents: "none" }}>
    {ins && kw[0] ? <div style={{ position: "absolute", left: 370, top: 1322, width: 676, padding: "16px 24px", borderRadius: 22, background: "rgba(8,13,28,.92)", border: `2px solid ${S5.amber}`, boxShadow: "0 16px 40px rgba(0,0,0,.5)" }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 5, color: S5.amber }}>THE TOKEN ECONOMY</div>
      <div style={{ marginTop: 6, fontFamily: sans, fontWeight: 900, fontSize: 44, color: "#fff", lineHeight: 1.05 }}>{kw[0]}</div>
      <div style={{ marginTop: 4, fontFamily: sans, fontWeight: 700, fontSize: 26, color: S5.ivory }}>{kw[1]}</div></div> : null}
    <div style={{ position: "absolute", left: 30, right: 30, top: 1676, display: "flex", gap: 8 }}>{TIPS.map((t, i) => <div key={t} style={{ flex: 1, padding: "12px 2px", textAlign: "center", borderRadius: 14, fontFamily: sans, fontWeight: 900, fontSize: 21, background: i === cur ? S5.amber : i < cur ? "rgba(54,211,153,.22)" : "rgba(255,255,255,.07)", color: i === cur ? "#1a1204" : i < cur ? S5.emerald : "#9c9388", border: `2px solid ${i === cur ? S5.amber : i < cur ? S5.emerald : "rgba(255,255,255,.14)"}` }}>{i < cur ? "✓ " : ""}{t}</div>)}</div></div>); };
const Effort: React.FC<{ f: number }> = ({ f }) => { const a = LN("l8").sf; const out = LN("l9").sf - 2; if (f < a - 4 || f > out) return null; const o = pr(f, a - 4, a + 8) * (1 - pr(f, out - 10, out));
  const lowA = cue("l8", "lower"), hiA = cue("l8", "research"), conA = cue("l8", "connected");
  const tog = (on: number, label: string, c: string) => <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}><span style={{ width: 54, height: 28, borderRadius: 14, background: on > 0.5 ? c : "rgba(255,255,255,.2)", position: "relative", display: "inline-block" }}><span style={{ position: "absolute", top: 3, left: 3 + 26 * on, width: 22, height: 22, borderRadius: 11, background: "#fff" }} /></span><span style={{ fontWeight: 700, fontSize: 22, color: on > 0.5 ? "#fff" : "#9c9388" }}>{label}</span></div>;
  const card = (x: number, title: string, sub: string, eff: string, c: string, e: number, tA: number, tB: number, show: number) => <div style={{ position: "absolute", left: x, top: 430, width: 480, padding: "16px 20px", borderRadius: 20, background: "rgba(8,13,28,.92)", border: `3px solid ${c}`, opacity: show, transform: `translateY(${(1 - show) * 24}px)`, boxShadow: "0 14px 36px rgba(0,0,0,.5)" }}>
    <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 27, color: c }}>{title}</div><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 21, color: "#b7ad9e", marginTop: 2 }}>{sub}</div>
    <div style={{ marginTop: 12, fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.ivory }}>EFFORT</div>
    <div style={{ marginTop: 6, height: 20, borderRadius: 10, background: "rgba(255,255,255,.14)", overflow: "hidden" }}><div style={{ width: `${e * 100}%`, height: "100%", background: c }} /></div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 26, color: "#fff", marginTop: 4 }}>{eff}</div>
    {tog(pr(f, tA, tA + 8), "Research", c)}{tog(pr(f, tB, tB + 8), "Connected tools", c)}</div>;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    {card(40, "ROUTINE WRITING", "a short email or a caption", "LOWER EFFORT", S5.emerald, 0.25 * pr(f, lowA - 4, lowA + 14), 99999, 99999, pr(f, a - 2, a + 10))}
    {card(560, "COMPLEX CODE / RESEARCH", "many steps, live sources", "HIGHER EFFORT", S5.amber, 0.95 * pr(f, hiA - 4, hiA + 14), hiA, conA, pr(f, lowA + 10, lowA + 24))}
    <div style={{ position: "absolute", left: 40, right: 40, top: 830, padding: "10px 18px", borderRadius: 16, background: "rgba(8,13,28,.92)", border: `2px solid ${OFFICIAL}`, fontFamily: sans, fontWeight: 700, fontSize: 23, color: "#e7dfd1", opacity: pr(f, hiA + 10, hiA + 24), lineHeight: 1.3 }}><b style={{ color: OFFICIAL }}>OFFICIAL:</b> higher effort uses more tokens. Tools and connectors are token-intensive: turn off what you don't need.</div>
    <div style={{ position: "absolute", left: 40, top: 912, fontFamily: mono, fontSize: 19, letterSpacing: 2, color: "#ffb86b", opacity: pr(f, a, a + 10) }}>ILLUSTRATION · CARDS ARE EXAMPLES, NOT SETTINGS SCREENS</div></div>); };
const Over: React.FC = () => { const f = useCurrentFrame(); const l9 = LN("l9"); const cl = cue("l9", "class", 0) < l9.sf + 10 ? l9.sf + 10 : cue("l9", "class");
  return (<>
    <HookBanner f={f} /><HookCard f={f} /><SixChips f={f} /><ContextViz f={f} /><Effort f={f} />
    {f > l9.sf - 2 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, l9.sf, l9.sf + 12)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 48, color: S5.ivory, lineHeight: 1.06 }}>CLASS 07/08 COMPLETE</div></div></Glass>
      <div style={{ position: "absolute", left: 90, right: 90, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66, padding: "14px 10px 12px", borderRadius: 22, background: "rgba(8,13,28,.74)", border: `2px solid ${S5.line}` }}>
        <div style={{ fontSize: 46, color: S5.emerald, letterSpacing: 2, opacity: pr(f, cue("l9", "smarter"), cue("l9", "smarter") + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>NEXT: THE FINAL CLASS</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, cue("l9", "follow"), cue("l9", "follow") + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l9.ef - 10, l9.ef + 4), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const show = insAt(f, cam.pk as PK) > 0.02; if (!show) return null;
  const o = pr(f, cam.a + 4, cam.a + 16) * (1 - pr(f, LN("l8").sf - 16, LN("l8").sf - 4));
  return (<div style={{ position: "absolute", left: 36, top: 1316, width: 300, zIndex: 70, opacity: o }}>
    <div style={{ width: 300, height: 300, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={300 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 21, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: support.claude.com (Usage limit best practices, How do usage and length limits work), code.claude.com/docs/en/sessions, read 2 Jan 2027 · Real runs: Claude Code CLI 2.1.358 · claude.ai screens RECREATED · Not an official Anthropic production</div>;
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%" }}>{children}</div>; };

export const Ep64: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep64-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip /><TipRail /><ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail f={f} />; };

/* ============ cover (1080x1920): Dawoud beside an animated context gauge in the morning office ============ */
const CoverGauge: React.FC = () => (<div style={{ position: "absolute", right: 40, top: 760, width: 210, height: 640, zIndex: 72 }}>
  <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(180deg, rgba(10,17,36,.55), rgba(10,17,36,.85))", border: `4px solid ${S5.amber}`, boxShadow: `0 0 40px ${S5.amber}88` }} />
  {KINDS.concat(KINDS).slice(0, 12).map(([k, , c], i) => <div key={i} style={{ position: "absolute", left: 14, right: 14, bottom: 14 + i * 47, height: 40, borderRadius: k === "conn" ? 20 : 9, background: `${c}55`, border: `2px solid ${c}`, transform: `rotate(${k === "doc" ? -2 : 0}deg)` }} />)}
  <div style={{ position: "absolute", left: 0, right: 0, top: -46, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 5, color: S5.ivory }}>CONTEXT</div>
  <div style={{ position: "absolute", left: -10, right: -10, bottom: -54, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 26, color: S5.amber }}>FILLING UP</div></div>);
export const Ep64Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-110} layout="none"><AbsoluteFill><WorldBack /><Lighting /></AbsoluteFill></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.94) 0%, rgba(8,13,28,.55) 40%, rgba(8,13,28,0) 58%, rgba(8,13,28,0) 82%, rgba(8,13,28,.85) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · CLASS 07/08</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 92, lineHeight: 1.04, color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 16 }}>STOP WASTING<br />TOKENS</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: S5.amber, textShadow: "0 5px 0 rgba(0,0,0,.6)", marginTop: 18 }}>6 CLAUDE USAGE TIPS</div></div>
    <CoverGauge />
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Facts: official Claude help pages, 2 Jan 2027 · Not an official Anthropic production</div>
  </AbsoluteFill>);
