import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep65-timeline.json";
import REAL from "../../public/data/ep64-real.json";
import PLANJ from "../../public/data/ep65-plan.json";
import QD from "../../public/data/ep31-quads.json";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import type { Wx } from "../fx/weather";
import type { RainPlate } from "../fx/RainWindow";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { Robot2, pose2 } from "../fx/RobotRig2";
import { S5, serif, sans, mono, Glass } from "../ep54/graphics54";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 08 "MASTER CLAUDE: FROM ONE PROMPT TO A WORKING PROJECT" (repo episode 65, series finale). PREVIEW.
 *  Concept: THE COMPLETE AI WORKFLOW (PLAN > BUILD > TEST > IMPROVE > DELIVER).
 *  REAL material: the expense dashboard was built by Claude Code (CLI 2.1.358) from the exact prompt (plan mode first, then the approved build, then one fix found in testing) and tested in a real Chromium browser with Playwright
 *  (15 checks pass); the screenshots, the plan text and the build summaries are verbatim from those runs. Model names come from the Claude Code docs (read 2027-01-02). Class 07's real /context and /compact numbers are reused.
 *  NOT recorded: the Claude Code terminal as a screen recording (runs were headless) and claude.ai; the screens that show them are RECREATED layouts around the verbatim text and are labelled.
 *  Office: sunset to night (Class 05 daylight plates graded warm, then the night plates and the lit skyline). No new Blender render. */
export const EP65_FRAMES = TL.frames as number;
type Ln = { id: string; sf: number; ef: number; text: string };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id && nz(w.w).includes(word.toLowerCase())); return (ws[nth] ?? ws[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const LIP = TL.lipE as number[];
const TERRA = "#D97757", PAPER = "#F6F1E7", INK = "#1d1b19", CODE_BG = "#12100f";

/* ============ environment: golden sunset -> evening -> lit night skyline (a pure function of the frame) ============ */
const sm = (u: number, a: number, b: number) => E((u - a) / (b - a));
const sunAt = (f: number) => { const u = f / EP65_FRAMES; const warm = 1 - sm(u, 0.3, 0.75); const dusk = sm(u, 0, 0.04) * (1 - sm(u, 0.5, 0.82)); const light = 1 - sm(u, 0.22, 0.62); const night = sm(u, 0.5, 0.95); return { warm, dusk, light, night, sunY: 0.56 + 0.22 * sm(u, 0, 0.6), warp: (g: number) => g * 1.8 } as const; };
const wxOf = (f: number): Wx => { const a = sunAt(f); return { rain: 0, wet: 0, day: 0, sun: 0, light: a.light, warp: a.warp, dusk: a.dusk, sunY: a.sunY, night: a.night }; };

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
  { a: 0, b: LN("l2").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { a: LN("l2").sf - 4, b: LN("l4").sf - 4, pk: "A", c0: { s: 1.36, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { a: LN("l4").sf - 4, b: LN("l8").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { a: LN("l8").sf - 4, b: LN("l9").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.14, ox: 478, oy: 1250 } },
  { a: LN("l9").sf - 4, b: EP65_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const camAt = (f: number) => { let g = SEGS[0]; for (const s of SEGS) if (f >= s.a) g = s; const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["everything", "explain", 40], ["real", "point", 34]], l1b: [["browser", "point", 34]],
  l2: [["model", "explain", 36], ["instructions", "point", 34], ["planning", "openPalm", 34], ["verifying", "explain", 40]],
  l3: [["efficient", "explain", 36], ["powerful", "openPalm", 36]], l4: [["objective", "point", 34], ["success", "openPalm", 40]], l4b: [["testing", "explain", 40]],
  l5: [["plan", "point", 34], ["misunderstandings", "explain", 40]], l5b: [["approve", "openPalm", 40]],
  l6: [["skills", "point", 34], ["focused", "openPalm", 40]], l6b: [["context", "explain", 36], ["summarize", "point", 34]],
  l7: [["build", "explain", 36], ["test", "point", 34]], l7b: [["refresh", "openPalm", 40], ["mobile", "point", 34]],
  l8: [["choose", "explain", 36], ["usage", "openPalm", 44]], l9: [["smarter", "openPalm", 40]], l10: [["congratulations", "openPalm", 44], ["masterclass", "point", 50]],
};
const MOOD: Record<string, any> = { l1: { smile: 0.6 }, l1b: { smile: 0.7 }, l2: { smile: 0.4 }, l3: { smile: 0.5 }, l4: { smile: 0.5 }, l5: { smile: 0.5 }, l6: { smile: 0.55 }, l7: { smile: 0.6 }, l8: { smile: 0.75 }, l9: { smile: 0.8 }, l10: { smile: 1.0 } };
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
type Mode = "idle" | "dash" | "prompt" | "plan" | "tools" | "build";
const monMode = (f: number): Mode => f >= LN("l7").sf - 4 && f < LN("l8").sf - 4 ? "build" : f >= LN("l6").sf - 4 && f < LN("l7").sf - 4 ? "tools" : f >= LN("l5").sf - 4 && f < LN("l6").sf - 4 ? "plan"
  : f >= LN("l4").sf - 4 && f < LN("l5").sf - 4 ? "prompt" : f < LN("l2").sf - 4 ? "dash" : "idle";
const OFFICIAL = "#36D399";
const SH = (n: string) => staticFile(`ep65/shots/${n}.png`);
const Ring: React.FC<{ f: number; a: number; x: number; y: number; w: number; h: number; c?: string }> = ({ f, a, x, y, w, h, c = S5.amber }) => { const p = pr(f, a, a + 10); return <div style={{ position: "absolute", left: x - 6, top: y - 6, width: w + 12, height: h + 12, borderRadius: 14, border: `4px solid ${c}`, background: `${c}1c`, opacity: p, boxShadow: `0 0 22px ${c}66`, transform: `scale(${1.04 - 0.04 * p})` }} />; };
/** the real app, as a browser window: screenshot of the tested dashboard scaled into the insert */
const Browser: React.FC<{ src: string; o?: number; children?: React.ReactNode; top?: number; sc?: number }> = ({ src, o = 1, children, top = 70, sc = 0.93 }) => (
  <div style={{ position: "absolute", left: (1020 - 1020 * sc) / 2, top, width: 1020 * sc, height: 880 * sc, opacity: o, borderRadius: 10, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,.5)", background: "#f8fafc" }}>
    <Img src={staticFile(`ep65/shots/${src}.png`)} style={{ width: "100%", height: "100%", display: "block" }} />{children ? <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: "0 0", width: 1020, height: 880 }}>{children}</div> : null}</div>);
const DashScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l1b").sf; const t2 = cue("l1b", "running") - 6; const end = LN("l2").sf;
  const fade = (a0: number, a1: number) => pr(f, a0, a0 + 10) * (1 - pr(f, a1 - 10, a1));
  return (<Frame title="Expense Dashboard · built with Claude Code" badge="REAL APP · TESTED IN CHROMIUM" bc={S5.emerald}>
    <Browser src="s0_initial" o={1 - pr(f, a + 8, a + 20)}><Ring f={f} a={cue("l1", "everything") - 4} x={246} y={230} w={752} h={356} c={S5.emerald} /><Ring f={f} a={cue("l1", "build") - 4} x={20} y={96} w={980} h={112} c={S5.amber} /></Browser>
    <Browser src="s2_added" o={fade(a + 8, a + 60)}><Ring f={f} a={a + 20} x={20} y={96} w={980} h={112} c={S5.cyan} /></Browser>
    <Browser src="s3_filtered" o={pr(f, a + 50, a + 64)}><Ring f={f} a={a + 64} x={246} y={190} w={752} h={396} c={S5.amber} /><Ring f={f} a={a + 70} x={20} y={196} w={204} h={190} c={S5.cyan} /></Browser>
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 12, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>Real screenshots of the app built in this class. Sample data is fictional.</div></Frame>); };
const SEGC = [S5.amber, S5.cyan, "#A78BFA", S5.emerald, "#e7dfd1"];
const PromptScreen: React.FC<{ f: number }> = ({ f }) => { const full = (PLANJ as any).prompt as string; const a = LN("l4").sf + 8; const b = LN("l4b").sf - 2; const n = Math.round(clamp((f - a) / (b - a)) * full.length);
  const show = full.slice(0, n); const hl = pr(f, LN("l4b").sf - 2, LN("l4b").sf + 8);
  const parts: React.ReactNode[] = []; ((PLANJ as any).seg as number[][]).forEach(([x0, x1], i) => { const c = SEGC[i]; const txt = show.slice(x0, Math.min(x1, show.length)); if (txt) parts.push(<span key={i} style={{ color: "#f3ece0", background: hl > 0 ? `${c}${i === 4 ? "00" : "33"}` : "transparent", borderBottom: hl > 0 && i !== 4 ? `4px solid ${c}` : "4px solid transparent", padding: "0 2px" }}>{txt}</span>); });
  const legend: [string, string, number][] = [["OBJECTIVE", S5.amber, cue("l4b", "objective")], ["REQUIREMENTS", S5.cyan, cue("l4b", "requirements")], ["PLANNING", "#A78BFA", cue("l4b", "planning")], ["TESTING", S5.emerald, cue("l4b", "testing")]];
  return (<Frame title="Claude Code · project mission" badge="EXACT PROMPT FROM THE CLASS" bc={S5.amber}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 92, padding: "20px 24px", borderRadius: 20, background: "#2b2926", border: `2px solid ${S5.amber}`, minHeight: 470, fontFamily: mono, fontSize: 31, lineHeight: 1.42, color: "#d9d2c5" }}><span style={{ color: S5.amber }}>{">"} </span>{parts}{n < full.length ? <Caret f={f} /> : null}</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 640, display: "flex", gap: 12, flexWrap: "wrap" }}>{legend.map(([t, c, at]) => <div key={t} style={{ padding: "8px 16px", borderRadius: 12, background: `${c}30`, border: `3px solid ${c}`, color: c, fontFamily: sans, fontWeight: 900, fontSize: 26, opacity: pr(f, at - 4, at + 8), transform: `scale(${0.9 + 0.1 * pr(f, at - 4, at + 8)})` }}>{t}</div>)}</div>
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 16, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>One mission: what to build, what it must do, plan first, test after.</div></Frame>); };
const PlanScreen: React.FC<{ f: number }> = ({ f }) => { const P = PLANJ as any; const a = LN("l5").sf; const ap = cue("l5b", "approve"); const appr = pr(f, ap, ap + 10); const bp = pr(f, cue("l5b", "only") - 2, cue("l5b", "only") + 16);
  const row = (i: number, at: number, ch: React.ReactNode) => <div style={{ opacity: pr(f, at + i * 5, at + 10 + i * 5), transform: `translateX(${(1 - pr(f, at + i * 5, at + 10 + i * 5)) * 24}px)` }}>{ch}</div>;
  return (<Frame title="Claude Code · Plan Mode" badge="VERBATIM EXCERPT · REAL RUN" bc={S5.emerald}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 84, fontFamily: sans, color: "#e7dfd1" }}>
      <div style={{ fontWeight: 900, fontSize: 31, color: "#fff" }}>{P.title}</div>
      <div style={{ marginTop: 6, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.amber }}>ARCHITECTURE: THREE FILES ONLY</div>
      {P.arch.map((t: string, i: number) => row(i, a + 6, <div key={t} style={{ fontFamily: mono, fontSize: 24 }}>• {t}</div>))}
      <div style={{ marginTop: 10, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.cyan }}>KEY COMPONENTS</div>
      {P.components.map(([n, d]: string[], i: number) => row(i, cue("l5", "approach") - 4, <div key={n} style={{ fontSize: 24, lineHeight: 1.3 }}><b style={{ color: "#fff" }}>{n}</b> <span style={{ color: "#b7ad9e" }}>· {d}</span></div>))}
      <div style={{ marginTop: 10, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.emerald }}>VERIFICATION AFTER BUILD</div>
      {P.verify.map((t: string, i: number) => row(i, cue("l5", "misunderstandings") - 6, <div key={t} style={{ fontSize: 24, lineHeight: 1.3 }}>{i + 1}. {t}</div>))}
    </div>
    <div style={{ position: "absolute", left: 40, bottom: 20, padding: "14px 30px", borderRadius: 16, background: appr > 0.5 ? S5.emerald : "#3a3530", color: appr > 0.5 ? "#06281b" : "#e7dfd1", fontFamily: sans, fontWeight: 900, fontSize: 30, boxShadow: `0 0 ${24 * appr}px ${S5.emerald}`, transform: `scale(${1 + 0.05 * Math.sin((f - ap) / 4) * (f > ap && f < ap + 16 ? 1 : 0)})` }}>{appr > 0.5 ? "✓ PLAN APPROVED" : "Approve the plan?"}</div>
    <div style={{ position: "absolute", right: 40, bottom: 16, width: 430, height: 130, opacity: bp }}>
      <div style={{ fontFamily: mono, fontSize: 17, letterSpacing: 2, color: "#ffb86b" }}>ILLUSTRATION · BLUEPRINT → STRUCTURE</div>
      {["index.html", "styles.css", "app.js"].map((t, i) => <div key={t} style={{ position: "absolute", left: i * 146, top: 34 + (1 - bp) * 30, width: 130, height: 70, borderRadius: 10, border: `2px dashed ${S5.cyan}`, background: `${S5.cyan}22`, color: S5.cyan, fontFamily: mono, fontSize: 19, display: "flex", alignItems: "center", justifyContent: "center", opacity: pr(f, cue("l5b", "only") + i * 5, cue("l5b", "only") + 14 + i * 5) }}>{t}</div>)}</div></Frame>); };
const ToolsScreen: React.FC<{ f: number }> = ({ f }) => { const on = (id: string, w: string) => pr(f, cue(id, w) - 6, cue(id, w) + 8); const rows = (REAL.before.rows as string[][]).filter((r) => r[0] === "Messages" || r[0] === "Free space"); const c = REAL.compact as any;
  const card = (x: number, y: number, title: string, c1: string, o: number, body: React.ReactNode) => <div style={{ position: "absolute", left: x, top: y, width: 470, height: 350, padding: "14px 18px", borderRadius: 20, background: "#262320", border: `3px solid ${o > 0.5 ? c1 : "#3a3530"}`, boxShadow: o > 0.5 ? `0 0 ${26}px ${c1}55` : "none", opacity: 0.55 + 0.45 * o }}><div style={{ fontWeight: 900, fontSize: 25, letterSpacing: 2, color: c1 }}>{title}</div>{body}</div>;
  const lines = "Plain HTML, CSS and JavaScript only. No frameworks, no build step, no npm dependencies.|Keep everything in three files: index.html, styles.css, app.js.|All sample data is fictional and must be labelled \"Sample data\".|Store data in localStorage. Never call the network.|Mobile first: the layout must work at 390 px wide.".split("|");
  return (<Frame title="Tools you already have" badge="REAL FILES + LABELLED CALLBACKS" bc={S5.emerald}>
    {card(24, 84, "CLAUDE.md · PROJECT INSTRUCTIONS", S5.amber, on("l6", "focused"), <div style={{ marginTop: 6, fontFamily: mono, fontSize: 19, color: "#d9d2c5", lineHeight: 1.35 }}>{lines.map((l, i) => <div key={i}>- {l}</div>)}</div>)}
    {card(526, 84, "SKILL · CLASS 06", S5.cyan, on("l6", "skills"), <div style={{ marginTop: 6, fontFamily: mono, fontSize: 21, color: "#d9d2c5", lineHeight: 1.4 }}><div style={{ color: "#8b8378" }}>---</div><div><span style={{ color: S5.cyan }}>name:</span> social-caption</div><div><span style={{ color: S5.cyan }}>description:</span> Generate professional Instagram and TikTok captions…</div><div style={{ color: "#8b8378" }}>---</div><div style={{ marginTop: 14, fontFamily: sans, fontWeight: 800, fontSize: 24, color: S5.amber }}>/social-caption</div><div style={{ fontFamily: sans, fontSize: 20, color: "#b7ad9e" }}>Reuse it. Don't rewrite the prompt.</div></div>)}
    {card(24, 450, "CONNECTORS · ONLY WHEN NEEDED", "#A78BFA", on("l6", "external"), <div style={{ marginTop: 8 }}><div style={{ fontFamily: sans, fontWeight: 700, fontSize: 23, color: "#e7dfd1", lineHeight: 1.3 }}>Official: tools and connectors are token-intensive. Turn off what you don't need.</div><div style={{ marginTop: 14, display: "flex", gap: 10 }}>{["Drive", "Gmail", "Calendar"].map((t) => <span key={t} style={{ padding: "6px 14px", borderRadius: 16, border: "2px solid #A78BFA", color: "#cdbbff", fontFamily: sans, fontWeight: 800, fontSize: 21 }}>{t}</span>)}</div><div style={{ marginTop: 10, fontFamily: mono, fontSize: 17, color: "#ffb86b" }}>ILLUSTRATION · EXAMPLES</div></div>)}
    {card(526, 450, "CONTEXT · /context  /compact", S5.emerald, Math.max(on("l6b", "context"), on("l6b", "summarize")), <div style={{ marginTop: 6, fontFamily: mono, fontSize: 21, color: "#d9d2c5", lineHeight: 1.45 }}><div style={{ fontFamily: sans, fontWeight: 700, fontSize: 19, color: "#b7ad9e" }}>Real runs from Class 07 (demo project)</div>{rows.map(([n, t, p]) => <div key={n}>{n}: <b>{t}</b> ({p})</div>)}<div style={{ marginTop: 8 }}>/compact: <b style={{ color: S5.red }}>{c.pre_tokens.toLocaleString("en-US")}</b> → <b style={{ color: S5.emerald }}>{c.post_tokens.toLocaleString("en-US")}</b> tokens</div></div>)}
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 14, fontWeight: 700, fontSize: 21, color: "#9c9388" }}>Callbacks to Classes 03 to 07: no new install steps here.</div></Frame>); };
const CHECKS: [string, string, string][] = [["ADD", "add", "s2_added"], ["TOTAL", "total", "s2_added"], ["FILTER", "filter", "s3_filtered"], ["DELETE", "delete", "s4_deleted"], ["REFRESH", "refresh", "s5_after_reload"], ["MOBILE", "mobile", "s6_mobile_full"]];
const BuildScreen: React.FC<{ f: number }> = ({ f }) => { const a = LN("l7").sf; const tA = cue("l7", "test") - 4; const bsum = 1 - pr(f, tA, tA + 10); const cues = CHECKS.map(([, w]) => cue("l7b", w)); const cur = cues.filter((c) => f >= c - 4).length - 1;
  const img = cur < 0 ? "s0_initial" : cur === 0 ? "s1_form" : cur === 1 ? "s2_added" : cur === 2 ? "s3_filtered" : cur === 3 ? (f < cues[3] + 20 ? "s4a_before_delete" : "s4_deleted") : "s5_after_reload";
  const mob = cur >= 5; const scroll = clamp((f - cues[5]) / 90);
  return (<Frame title="Real browser test (Playwright · Chromium)" badge="REAL TEST RESULTS" bc={S5.emerald}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 84, opacity: bsum, fontFamily: sans, color: "#e7dfd1" }}>
      <div style={{ fontWeight: 900, fontSize: 22, letterSpacing: 3, color: S5.amber }}>CLAUDE CODE · BUILD RESULT (VERBATIM EXCERPT)</div>
      <div style={{ marginTop: 10, padding: "14px 18px", borderRadius: 14, background: CODE_BG, border: "1px solid #3a3530", fontFamily: mono, fontSize: 24, lineHeight: 1.5 }}><div>index.html · 135 lines</div><div>styles.css · 493 lines</div><div>app.js · 508 lines</div></div>
      <div style={{ marginTop: 12, fontFamily: sans, fontWeight: 700, fontSize: 25, lineHeight: 1.4 }}>Data persistence (localStorage) · sample data with a "Sample data" badge · category filter · add and delete · bar chart · responsive, mobile first</div>
      <div style={{ marginTop: 12, fontWeight: 900, fontSize: 26, color: S5.cyan }}>Next: test it in a real browser.</div></div>
    {!mob ? <div style={{ opacity: 1 - bsum }}><Browser src={img} top={70} sc={0.86} />
      <div style={{ position: "absolute", left: 20, right: 20, top: 832 - 6, display: "flex", gap: 7 }}>{CHECKS.map(([t], i) => { const ok = f >= cues[i] + 14; return <div key={t} style={{ flex: 1, textAlign: "center", padding: "7px 0", borderRadius: 10, fontFamily: sans, fontWeight: 900, fontSize: 20, background: ok ? "rgba(54,211,153,.25)" : "rgba(255,255,255,.07)", color: ok ? S5.emerald : "#9c9388", border: `2px solid ${ok ? S5.emerald : "rgba(255,255,255,.14)"}` }}>{ok ? "✓ " : ""}{t}</div>; })}</div></div> : (
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, bottom: 0, background: "#1f1d1b" }}>
        <div style={{ position: "absolute", left: 370, top: 24, width: 280, height: 690, borderRadius: 40, background: "#0d0d0d", border: "4px solid #444", padding: "14px 8px", boxShadow: "0 18px 50px rgba(0,0,0,.6)" }}><div style={{ width: 264, height: 662, borderRadius: 26, overflow: "hidden", background: "#f8fafc", position: "relative" }}><Img src={SH("s6_mobile_full")} style={{ position: "absolute", left: 0, top: -scroll * 1500 * (264 / 390), width: 264 }} /></div></div>
        <div style={{ position: "absolute", left: 24, top: 80, width: 330, fontFamily: sans, fontWeight: 900, fontSize: 30, color: S5.emerald }}>390 px WIDE<div style={{ fontWeight: 700, fontSize: 24, color: "#e7dfd1", marginTop: 6 }}>No horizontal overflow (measured: 0 px)</div></div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 742, display: "flex", gap: 7 }}>{CHECKS.map(([t], i) => <div key={t} style={{ flex: 1, textAlign: "center", padding: "7px 0", borderRadius: 10, fontFamily: sans, fontWeight: 900, fontSize: 20, background: "rgba(54,211,153,.25)", color: S5.emerald, border: `2px solid ${S5.emerald}` }}>✓ {t}</div>)}</div></div>)}
    {cur >= 2 && !mob ? <div style={{ position: "absolute", left: 40, right: 40, top: 640, textAlign: "center", padding: "10px 16px", borderRadius: 12, background: "rgba(8,13,28,.94)", border: `3px solid ${S5.amber}`, fontFamily: sans, fontWeight: 900, fontSize: 21, color: S5.amber, opacity: pr(f, cues[2], cues[2] + 10) }}>IMPROVE · FOUND IN TESTING, FIXED BY CLAUDE: FILTERED TOTAL</div> : null}</Frame>); };
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  if (m === "dash") return <DashScreen f={f} />; if (m === "prompt") return <PromptScreen f={f} />; if (m === "plan") return <PlanScreen f={f} />; if (m === "tools") return <ToolsScreen f={f} />; if (m === "build") return <BuildScreen f={f} />;
  return (<Frame title="Claude" badge="STANDBY" bc={S5.dim}><div style={{ position: "absolute", left: 60, right: 60, top: 260, fontFamily: serif, fontWeight: 700, fontSize: 64, color: "#f3ece0", lineHeight: 1.1 }}>What should we build today?</div></Frame>);
};
/** punch-zooms into the detail being narrated (frame, scale, origin-x %, origin-y %): scaled down 0.4 so text is never clipped */
type ZK = [number, number, number, number];
const ZOOM: Record<Mode, () => ZK[]> = {
  idle: () => [],
  dash: () => [[0, 1, 50, 50], [cue("l1", "everything") - 6, 1.16, 60, 40], [LN("l1b").sf, 1.14, 50, 45], [LN("l2").sf - 6, 1, 50, 50]],
  prompt: () => [[LN("l4").sf - 4, 1, 50, 30], [LN("l4").sf + 40, 1.14, 50, 35], [LN("l4b").sf, 1.1, 50, 55], [LN("l5").sf - 6, 1, 50, 50]],
  plan: () => [[LN("l5").sf - 4, 1, 50, 20], [cue("l5", "approach") + 4, 1.16, 50, 40], [cue("l5", "misunderstandings"), 1.16, 50, 70], [cue("l5b", "approve"), 1.14, 30, 92], [LN("l6").sf - 6, 1, 50, 50]],
  tools: () => [[LN("l6").sf - 4, 1, 50, 25], [cue("l6", "skills"), 1.14, 70, 25], [cue("l6", "external"), 1.14, 30, 65], [cue("l6b", "context"), 1.14, 70, 65], [LN("l7").sf - 6, 1, 50, 50]],
  build: () => [[LN("l7").sf - 4, 1, 50, 30], [cue("l7", "test") + 4, 1.1, 50, 45], [cue("l7b", "filter"), 1.14, 35, 40], [cue("l7b", "refresh"), 1.1, 50, 50], [LN("l8").sf - 6, 1, 50, 50]],
};
const zoomOf = (f: number, m: Mode) => { const r = zoomRaw(f, m); return r; };
const zoomRaw = (f: number, m: Mode) => { const k = ZOOM[m](); if (!k.length) return { s: 1, ox: 50, oy: 50 }; if (f <= k[0][0]) return { s: 1 + (k[0][1] - 1) * 0.3, ox: k[0][2], oy: k[0][3] }; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const t = E((f - k[i - 1][0]) / Math.max(1, k[i][0] - k[i - 1][0])); const a = k[i - 1], b = k[i]; return { s: 1 + (a[1] + (b[1] - a[1]) * t - 1) * 0.3, ox: a[2] + (b[2] - a[2]) * t, oy: a[3] + (b[3] - a[3]) * t }; } const l = k[k.length - 1]; return { s: 1 + (l[1] - 1) * 0.3, ox: l[2], oy: l[3] }; };
const INSQ: P2[] = [[30, 410], [1050, 410], [1050, 1290], [30, 1290]];
const insAt = (f: number, pk: PK) => pk !== "A" ? 0 : Math.max(1 - pr(f, LN("l2").sf - 14, LN("l2").sf - 2), pr(f, LN("l4").sf - 4, LN("l4").sf + 12) * (1 - pr(f, LN("l8").sf - 16, LN("l8").sf - 2)));
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const ins = insAt(f, pk); const qm = xf(monQ(pk)); const qIns = lerpQ(qm, INSQ, ins); const on = pr(f, 0, 14);
  return (<div style={{ position: "absolute", inset: 0 }}>
    <ScreenSurface quad={qIns} w={1020} h={880} glow={m === "idle" ? S5.cyan : TERRA} on={on} z={24} flat={ins > 0.98}><ZoomCtx.Provider value={zoomOf(f, m)}><MonInner f={f} m={m} /></ZoomCtx.Provider></ScreenSurface>
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.5 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ world: day plate -> night plate, sunset window, Dawoud ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN); const wx = wxOf(f); const a = sunAt(f);
  const grade = `sepia(${0.35 * a.warm}) saturate(${1 + 0.5 * a.warm}) hue-rotate(${-9 * a.warm}deg) brightness(${1 - 0.04 * a.night})`;
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, filter: (cam.blur ? `blur(${cam.blur}px) ` : "") + grade }}>
      <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      {wx.light > 0 ? <Img src={staticFile(PL[pk].dimg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: wx.light }} /> : null}
      <DubaiSkyline key={"s" + pk} plate={RAIN[pk]} wx={wx} /></div>
    {pk === "A" || pk === "B" ? <DawoudSeated pk={pk} /> : null}
    <div style={{ position: "absolute", inset: 0, filter: grade }}>
      <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: 1 - wx.light * 0.6 }} />
      {wx.light > 0 ? <Img src={staticFile(PL[pk].dfg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: wx.light }} /> : null}</div>
  </div>);
};
const StandingFront: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); if (cam.pk !== "C") return null;
  const l10 = LN("l10"); const rp = pose2(f, { speaking: [], gestures: [{ type: "present", from: LN("l9").sf, to: l10.sf - 2, hand: "R" }, { type: "both", from: l10.sf, to: l10.ef + 20 }], seed: 3 });
  const ro = pr(f, cam.a + 20, cam.a + 40);
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a + 4} />
    <div style={{ position: "absolute", left: 150, top: 1585 - 262 * (230 / 200), opacity: ro, transform: `translateX(${(1 - ro) * -60}px)` }}><Robot2 pose={rp} width={230} shadow /></div></div>); };
const Lighting: React.FC = () => { const f = useCurrentFrame(); const a = sunAt(f); const m = monMode(f);
  const spill = m !== "idle" ? 0.16 : 0.07; const px = 32 + 26 * (f / EP65_FRAMES);
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at ${px}% 78%, rgba(255,150,60,${0.34 * a.warm}) 0%, rgba(255,120,40,${0.14 * a.warm}) 30%, rgba(255,120,40,0) 58%), radial-gradient(ellipse at 50% 30%, rgba(255,170,90,${0.16 * a.dusk}) 0%, rgba(255,170,90,0) 60%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,${0.10 * a.night}) 0%, rgba(80,140,255,0) 46%), radial-gradient(ellipse at 40% 72%, rgba(63,216,255,${spill * (0.4 + 0.6 * a.night)}) 0%, rgba(63,216,255,0) 40%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,${0.3 + 0.28 * a.night}) 100%)` }} /></>); };

/* ============ captions + class rail + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (!w0 || f < 3 || f > LN("l10").ef + 8) return null;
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
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 8 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>08 / 08</span></div>);

const STAGES = ["PLAN", "BUILD", "TEST", "IMPROVE", "DELIVER"];
const SUBS = ["clear brief", "Claude builds", "real checks", "fix the gaps", "ship it"];
/** THE COMPLETE AI WORKFLOW: five stages connected by flowing lines (l2) */
const Workflow: React.FC<{ f: number }> = ({ f }) => { const a = LN("l2").sf; const b = LN("l2").ef; const out = LN("l3").sf - 6; if (f < a - 6 || f > out) return null; const o = pr(f, a - 6, a + 6) * (1 - pr(f, out - 12, out)); const seg = (b - a) / 5;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 412, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.amber, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>THE COMPLETE AI WORKFLOW</div>
    <div style={{ position: "absolute", left: 30, top: 490, width: 1020, height: 260, perspective: 1300 }}><div style={{ width: "100%", height: "100%", transform: "rotateX(14deg)", transformStyle: "preserve-3d" }}>
      {STAGES.map((t, i) => { const at = a + i * seg; const p = E((f - at) / 14); const x = i * 206; const act = f >= at;
        return (<React.Fragment key={t}>
          {i > 0 ? <div style={{ position: "absolute", left: x - 34, top: 104, width: 44, height: 6, borderRadius: 3, background: `${S5.amber}33`, overflow: "hidden" }}><div style={{ width: `${pr(f, at - 8, at + 6) * 100}%`, height: "100%", background: S5.amber }} /><div style={{ position: "absolute", top: -2, left: `${((f * 3) % 44)}px`, width: 8, height: 10, borderRadius: 5, background: "#fff", opacity: pr(f, at - 8, at + 6) }} /></div> : null}
          <div style={{ position: "absolute", left: x, top: 40, width: 172, height: 150, borderRadius: 20, background: act ? "linear-gradient(180deg, rgba(255,179,71,.3), rgba(255,179,71,.12))" : "rgba(10,17,36,.75)", border: `3px solid ${act ? S5.amber : "rgba(255,255,255,.28)"}`, boxShadow: act ? `0 0 ${26 * p}px ${S5.amber}88` : "none", transform: `translateZ(${30 * p}px) scale(${0.92 + 0.08 * p})`, textAlign: "center", padding: "20px 4px" }}>
            <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 22, color: S5.amber }}>0{i + 1}</div><div style={{ marginTop: 4, fontFamily: sans, fontWeight: 900, fontSize: 31, color: "#fff" }}>{t}</div><div style={{ marginTop: 6, fontFamily: sans, fontWeight: 700, fontSize: 19, color: "#d8d0c3" }}>{SUBS[i]}</div></div></React.Fragment>); })}</div></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 780, textAlign: "center", fontFamily: mono, fontSize: 18, letterSpacing: 2, color: "#ffb86b" }}>ILLUSTRATION · THE METHOD, NOT A RESULT</div></div>); };
const MODELS: [string, string, string, string][] = [["HAIKU", "fast and efficient, simple tasks", S5.emerald, "efficient"], ["SONNET", "lighter, well-scoped tasks", S5.cyan, "everyday"], ["OPUS", "most coding and complex, multi-step work", S5.amber, "reasoning"], ["FABLE", "hardest, longest-running tasks", "#A78BFA", "powerful"]];
const Models: React.FC<{ f: number }> = ({ f }) => { const a = LN("l3").sf; const out = LN("l4").sf - 6; if (f < a - 6 || f > out) return null; const o = pr(f, a - 6, a + 8) * (1 - pr(f, out - 12, out));
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 412, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 38, color: S5.amber, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>CHOOSE THE RIGHT MODEL</div>
    {MODELS.map(([n, d, c, w], i) => { const on = pr(f, cue("l3", w) - 6, cue("l3", w) + 8); const x = 40 + (i % 2) * 505, y = 480 + Math.floor(i / 2) * 190; const p = E((f - a - i * 4) / 12);
      return <div key={n} style={{ position: "absolute", left: x, top: y, width: 485, height: 170, padding: "16px 20px", borderRadius: 22, background: "rgba(8,13,28,.92)", border: `3px solid ${on > 0.4 ? c : "rgba(255,255,255,.25)"}`, boxShadow: on > 0.4 ? `0 0 28px ${c}66` : "none", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: c }}>{n}</div><div style={{ marginTop: 4, fontFamily: sans, fontWeight: 700, fontSize: 26, color: "#f3ece0", lineHeight: 1.2 }}>{d}</div><div style={{ marginTop: 6, fontFamily: mono, fontSize: 19, color: "#9c9388" }}>/model {n.toLowerCase()}</div></div>; })}
    <div style={{ position: "absolute", left: 40, right: 40, top: 880, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 21, color: "#e7dfd1" }}>Model aliases and descriptions from the Claude Code docs (model-config, read 2 Jan 2027) · no speed, quality or price claims</div></div>); };
const CLASSES = ["01 · THE 80% RULE", "02 · PICK THE MODEL", "03 · MEMORY + PROJECTS", "04 · CONNECTORS", "05 · COWORK", "06 · SKILLS", "07 · USAGE", "08 · BUILD THE APP"];
const Recap: React.FC<{ f: number }> = ({ f }) => { const a = LN("l8").sf; const out = LN("l9").sf - 4; if (f < a - 4 || f > out) return null; const o = pr(f, a - 4, a + 8) * (1 - pr(f, out - 12, out));
  const at = (i: number) => a + 6 + i * ((LN("l8").ef - a - 20) / 8); const done = CLASSES.filter((_, i) => f >= at(i) + 10).length; const all = pr(f, LN("l8").ef - 16, LN("l8").ef - 2);
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 404, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.amber, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>THE MASTERCLASS RECAP</div>
    {CLASSES.map((t, i) => { const p = E((f - at(i)) / 12); const x = 30 + (i % 4) * 250, y = 470 + Math.floor(i / 4) * 405; const last = i === 7;
      return <div key={t} style={{ position: "absolute", left: x, top: y, width: 232, height: 390, borderRadius: 18, overflow: "hidden", border: `3px solid ${p > 0.5 ? S5.amber : "rgba(255,255,255,.2)"}`, background: "#0a1124", opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})`, boxShadow: "0 12px 30px rgba(0,0,0,.5)" }}>
        {last ? <Img src={SH("s0_initial")} style={{ position: "absolute", left: -380, top: 60, height: 260 }} /> : <Img src={staticFile(`ep65/recap/c${i + 1}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "10px 8px", background: "linear-gradient(0deg, rgba(8,13,28,.95), rgba(8,13,28,.7))", fontFamily: sans, fontWeight: 900, fontSize: 19, color: "#fff", textAlign: "center" }}>{t}</div>
        {p > 0.7 ? <div style={{ position: "absolute", right: 8, top: 8, width: 34, height: 34, borderRadius: 17, background: S5.emerald, color: "#06281b", fontWeight: 900, fontSize: 22, textAlign: "center", lineHeight: "34px" }}>✓</div> : null}</div>; })}
    <div style={{ position: "absolute", left: 40, right: 40, top: 1296, height: 22, borderRadius: 11, background: "rgba(255,255,255,.14)", overflow: "hidden" }}><div style={{ width: `${(done / 8) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${S5.amber}, ${S5.emerald})` }} /></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1326, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 44, color: all > 0.5 ? S5.emerald : S5.ivory, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>{done}/8 CLASSES COMPLETED</div></div>); };
const KEYW: Record<Mode, [string, string]> = { idle: ["", ""], dash: ["FROM ONE PROMPT TO A WORKING APP", "CLASS 08/08 · a real app, tested in a browser"], prompt: ["ONE CLEAR MISSION", "objective · requirements · planning · testing"], plan: ["PLAN FIRST. BUILD SECOND.", "review the approach before it edits"], tools: ["SKILLS · TOOLS · INSTRUCTIONS", "reuse, don't rebuild"], build: ["BUILD → TEST → VERIFY", "six real checks in a real browser"] };
const WorkRail: React.FC = () => { const f = useCurrentFrame(); const a = LN("l2").sf - 4; const end = LN("l9").sf - 6; const ins = insAt(f, camAt(f).pk as PK) > 0.02; if (f < (ins ? 0 : a) || f > end) return null; const m = monMode(f); const o = Math.min(1, pr(f, 2, 14)) * (1 - pr(f, end - 10, end));
  const cur = f >= LN("l8").sf - 4 ? 4 : f >= cue("l7b", "filter") - 6 ? 3 : f >= LN("l7b").sf - 4 ? 2 : f >= LN("l6").sf - 4 ? 1 : 0; const kw = KEYW[m];
  return (<div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 70, opacity: o, pointerEvents: "none" }}>
    {ins && kw[0] ? <div style={{ position: "absolute", left: 370, top: 1322, width: 676, padding: "14px 22px", borderRadius: 22, background: "rgba(8,13,28,.92)", border: `2px solid ${S5.amber}`, boxShadow: "0 16px 40px rgba(0,0,0,.5)" }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: 5, color: S5.amber }}>THE COMPLETE AI WORKFLOW</div>
      <div style={{ marginTop: 5, fontFamily: sans, fontWeight: 900, fontSize: 38, color: "#fff", lineHeight: 1.05 }}>{kw[0]}</div>
      <div style={{ marginTop: 4, fontFamily: sans, fontWeight: 700, fontSize: 24, color: S5.ivory }}>{kw[1]}</div></div> : null}
    <div style={{ position: "absolute", left: 30, right: 30, top: 1676, display: "flex", gap: 8 }}>{STAGES.map((t, i) => <div key={t} style={{ flex: 1, padding: "12px 2px", textAlign: "center", borderRadius: 14, fontFamily: sans, fontWeight: 900, fontSize: 22, background: i === cur ? S5.amber : i < cur ? "rgba(54,211,153,.22)" : "rgba(255,255,255,.07)", color: i === cur ? "#1a1204" : i < cur ? S5.emerald : "#9c9388", border: `2px solid ${i === cur ? S5.amber : i < cur ? S5.emerald : "rgba(255,255,255,.14)"}` }}>{i < cur ? "✓ " : ""}{t}</div>)}</div></div>); };
const Over: React.FC = () => { const f = useCurrentFrame(); const l9 = LN("l9"); const l10 = LN("l10");
  return (<>
    <Workflow f={f} /><Models f={f} /><Recap f={f} />
    {f > l9.sf - 2 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, l9.sf, l9.sf + 12)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 52, color: S5.ivory, lineHeight: 1.06 }}>8/8 COMPLETED</div></div></Glass>
      <div style={{ position: "absolute", left: 90, right: 90, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66, padding: "14px 10px 12px", borderRadius: 22, background: "rgba(8,13,28,.74)", border: `2px solid ${S5.line}` }}>
        <div style={{ fontSize: 44, color: S5.emerald, letterSpacing: 2, opacity: pr(f, l10.sf, l10.sf + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>CONGRATULATIONS · COMPLETED</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, l10.ef - 40, l10.ef - 30), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l10.ef - 20, l10.ef - 8), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const v = Math.max(insAt(f, cam.pk as PK), pr(f, LN("l8").sf - 4, LN("l8").sf + 10) * (1 - pr(f, LN("l9").sf - 12, LN("l9").sf - 4))); if (v < 0.02) return null;
  return (<div style={{ position: "absolute", left: 36, top: 1316, width: 300, zIndex: 70, opacity: v }}>
    <div style={{ width: 300, height: 300, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={300 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 21, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: code.claude.com/docs (model-config, sessions, common-workflows, skills), support.claude.com usage pages, read 2 Jan 2027 · Real: Claude Code CLI 2.1.358 runs + Chromium tests · terminal and claude.ai screens RECREATED · Not an official Anthropic production</div>;
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%" }}>{children}</div>; };

export const Ep65: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep65-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip /><WorkRail /><ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail f={f} />; };

/* ============ cover (1080x1920): Dawoud, a computer showing the finished app, the lit Dubai skyline ============ */
export const Ep65Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-Math.round(EP65_FRAMES * 0.93)} layout="none"><AbsoluteFill><WorldBack /><StandingFront /><Lighting /></AbsoluteFill></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.94) 0%, rgba(8,13,28,.55) 38%, rgba(8,13,28,0) 56%, rgba(8,13,28,0) 82%, rgba(8,13,28,.88) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 36, color: S5.amber, letterSpacing: 5 }}>CLAUDE MASTERCLASS · CLASS 08/08</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 104, lineHeight: 1.02, color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 16 }}>MASTER<br />CLAUDE</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: S5.amber, textShadow: "0 5px 0 rgba(0,0,0,.6)", marginTop: 16 }}>FROM PROMPT TO PRODUCT</div></div>
    <div style={{ position: "absolute", right: 6, top: 1000, width: 330, zIndex: 72, transform: "perspective(1200px) rotateY(-14deg)" }}>
      <div style={{ borderRadius: 16, padding: 12, background: "#0d0d0d", border: "3px solid #444", boxShadow: "0 24px 60px rgba(0,0,0,.6)" }}><Img src={SH("s0_initial")} style={{ width: "100%", display: "block", borderRadius: 6 }} /></div>
      <div style={{ margin: "0 auto", width: 70, height: 46, background: "#2a2a2a" }} /><div style={{ margin: "0 auto", width: 220, height: 12, borderRadius: 6, background: "#3a3a3a" }} /></div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Real app built with Claude Code and tested in a browser · Not an official Anthropic production</div>
  </AbsoluteFill>);
