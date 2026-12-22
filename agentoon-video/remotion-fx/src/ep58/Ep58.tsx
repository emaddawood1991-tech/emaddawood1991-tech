import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep58-timeline.json";
import FACTS from "../../public/data/ep58-facts.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { wxAt } from "../fx/weather";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, Glass, Big, P5, A58, OfficialY, PathBar, Banner, HookFiles, ChatVsCowork, AccessChips, DemoFiles, PromptChips, ScrPrompt58, ScrIdle58, FlowStrip, RealPanel, FilesViewer, SafeChips, ClassRail58 } from "./graphics58";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 05 "STOP CHATTING WITH CLAUDE. START GIVING IT REAL WORK." (Claude Cowork; repo episode 58). PREVIEW.
 *  Engines: Blender (approved Style 1 office, same geometry and cameras: night plates from Ep34 + NEW daylight plates rendered in Blender Cycles with a sun lamp, assets/office/blender/build_office_day.py),
 *  Remotion (weather change at exactly 20.0 s: rain -> sunny morning in the window, plate cross-fade, screens via homography, Dawoud 2D rig, graphics, captions).
 *  Real material: crops of the official Cowork help articles and claude.com/download (read 2026-12-22). A logged-in Claude/Cowork session was not available: the task, its progress and its result are NOT shown as recordings.
 *  The Excel tracker and Word report are EXAMPLE files built locally by a script from three fictional demo files (resources/demo); they are labelled as such. */
export const EP58_FRAMES = TL.frames as number;
type Ln = { id: string; scene: string; sf: number; ef: number; text: string };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id && nz(w.w).includes(word.toLowerCase())); return (ws[nth] ?? ws[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const LIP = TL.lipE as number[];

/* ============ plates: approved Style 1 office. Night = Ep34 lamp-fixed plates; Day = Blender Cycles daylight render of the SAME scene (sun lamp through the window) ============ */
type PK = "A" | "B" | "C" | "M" | "L";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door", M: "S_M_monitor", L: "S_L_laptop" };
const PL: Record<PK, { img: string; fg: string; dimg: string; dfg: string }> = Object.fromEntries((["A", "B", "C", "M", "L"] as PK[]).map((k) => [k, { img: `ep34/plates_fix/${QN[k]}.png`, fg: `ep34/plates_fix/${QN[k]}_fg.png`, dimg: `ep58/plates_day/${QN[k]}.png`, dfg: `ep58/plates_day/${QN[k]}_fg.png` }])) as any;
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
  M: { mask: "ep34/plates_fix/S_M_monitor_glass.png", scale: 2.76, seed: 41, box: { x: 323, y: 0, w: 757, h: 980 } },
  L: { mask: "ep34/plates_fix/S_L_laptop_glass.png", scale: 2.94, seed: 53, box: { x: 0, y: 0, w: 1080, h: 787 } },
};
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];

/* ============ virtual cameras ============ */
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam; blur?: number; cam: string };
const AC = cue("l3", "paid") - 8;               // monitor insert opens on "paid plan"
const SEGS: Seg[] = [
  { cam: "C close push (hook)", a: 0, b: LN("l2").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.6, ox: 476, oy: 1020 }, blur: 1.2 },
  { cam: "A wide pull-back (recap)", a: LN("l2").sf - 4, b: LN("l2b").sf - 4, pk: "A", c0: { s: 1.46, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { cam: "A wide (chat vs Cowork; the weather starts at 20 s)", a: LN("l2b").sf - 4, b: LN("l3").sf - 4, pk: "A", c0: { s: 1.0, ox: 540, oy: 1280 }, c1: { s: 1.08, ox: 540, oy: 1200 } },
  { cam: "A wide (access) then monitor insert", a: LN("l3").sf - 4, b: LN("l4").sf - 4, pk: "A", c0: { s: 1.08, ox: 540, oy: 1200 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { cam: "B medium push (the three files)", a: LN("l4").sf - 4, b: LN("l4b").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.18, ox: 478, oy: 1230 } },
  { cam: "F laptop detail (the prompt)", a: LN("l4b").sf - 4, b: LN("l5").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.1, ox: 540, oy: 1000 } },
  { cam: "A insert (how a task runs)", a: LN("l5").sf - 4, b: LN("l5b").sf - 4, pk: "A", c0: { s: 1.1, ox: 300, oy: 1150 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { cam: "B medium (brief it)", a: LN("l5b").sf - 4, b: LN("l6").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.14, ox: 480, oy: 1250 } },
  { cam: "A wide (the example files, sunny)", a: LN("l6").sf - 4, b: LN("l6b").sf - 4, pk: "A", c0: { s: 1.0, ox: 540, oy: 1280 }, c1: { s: 1.07, ox: 540, oy: 1230 } },
  { cam: "A insert (usage and safety)", a: LN("l6b").sf - 4, b: LN("l7").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.18, ox: 300, oy: 1150 } },
  { cam: "G final wide (legs, sunlit)", a: LN("l7").sf - 4, b: EP58_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number; blur: number; b0?: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const o = React.useContext(CamCtx); if (o) return o; const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["asking", "explain", 40], ["finish", "openPalm", 44], ["entire", "presentChart", 44]], l2: [["further", "openPalm", 36], ["plan", "point", 30], ["deliverables", "presentChart", 44]],
  l2b: [["chat", "point", 30], ["cowork", "explain", 36], ["delivers", "openPalm", 40]], l3: [["open", "point", 36], ["desktop", "explain", 36], ["paid", "point", 36], ["select", "openPalm", 36]],
  l4: [["assignment", "explain", 40], ["tasks", "countThree", 60], ["two", "point", 36]], l4b: [["plan", "point", 36], ["missing", "explain", 36], ["modifies", "openPalm", 44]],
  l5: [["steps", "explain", 40], ["builds", "point", 36], ["steer", "openPalm", 44]], l5b: [["goal", "point", 34], ["format", "explain", 30], ["files", "openPalm", 44]],
  l6: [["excel", "point", 36], ["date", "explain", 36], ["fix", "openPalm", 44]], l6b: [["plan", "explain", 36], ["stop", "point", 40]], l7: [["difference", "openPalm", 44], ["delegating", "point", 40], ["follow", "point", 50]],
};
const MOOD: Record<string, Partial<ReturnType<typeof dawoudState>>> = {
  l1: { browIn: 0.3, smile: -0.1 }, l2: { smile: 0.4 }, l2b: { smile: 0.5 }, l3: { smile: 0.5 }, l4: { smile: 0.6 }, l5: { smile: 0.5 }, l6: { smile: 0.95 }, l6b: { browIn: 0.15, smile: 0.1 }, l7: { smile: 0.9 },
};
const dPose = (f: number, look = 0) => {
  const cur = LINES.find((l) => f >= l.sf - 2 && f <= l.ef + 3); let gesture = "openPalm"; let gT = 0;
  if (cur) for (const [w, g, hold] of KEY[cur.id] ?? []) { const wf = cue(cur.id, w); const d = f - (wf - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.max(0, Math.min(1, Math.min(d / 8, (hold - d) / 10))); } }
  const last = LINES[LINES.length - 1];
  const state: State = !cur ? (f > last.ef ? "smiling" : "idle") : "talking";
  const p: any = dawoudState(state, f, { env: 0, look, gesture, gT, seed: 1 });
  if (cur) { Object.assign(p, mouthAt(cur.text, cur.sf, cur.ef, f, LIP[f] ?? 0), MOOD[cur.id] ?? {}); const m = MOOD[cur.id]; if (m?.smile !== undefined && p.mouthOpen < 0.2) p.smile = m.smile; }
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

/* ============ screens: modes + inserts ============ */
type MM = "idle" | "access" | "note" | "runs" | "usage" | "del" | "steer";
const monMode = (f: number): MM => f >= cue("l6b", "stop") - 6 && f < LN("l7").sf - 4 ? "steer" : f >= cue("l6b", "asks") - 6 && f < LN("l7").sf - 4 ? "del" : f >= LN("l6b").sf - 4 && f < LN("l7").sf - 4 ? "usage"
  : f >= LN("l5").sf - 4 && f < LN("l5b").sf - 4 ? "runs" : f >= cue("l3", "select") - 6 && f < LN("l4").sf - 4 ? "note" : f >= AC && f < LN("l4").sf - 4 ? "access" : "idle";
const SH = "support.claude.com";
const MonInner: React.FC<{ f: number; m: MM }> = ({ f, m }) => {
  const art = (src: string, nw: number, nh: number, y0: number, hl: any[], l2: string) => <OfficialY f={f} src={A58(src)} ox={0} oy={0} cw={nw} ch={nh} view={[0, y0, nw]} hl={hl.map((h) => ({ x: 0, w: nw, ...h }))} l1={"REAL SCREENSHOT · " + SH} l2={l2} />;
  if (m === "access") return art("art-avail.png", 570, 400, 0, [{ y: 36, h: 36, a: cue("l3", "paid") - 4, c: S5.amber }, { y: 84, h: 52, a: cue("l3", "paid") + 14, c: P5.violet }], "Get started with Claude Cowork · read this week");
  if (m === "note") return art("art-note.png", 570, 155, 0, [{ y: 36, h: 114, a: cue("l3", "select") - 2, c: P5.ok }], "Get started with Claude Cowork · read this week");
  if (m === "runs") return art("art-runs.png", 570, 510, 215, [{ y: 246, h: 28, a: cue("l5", "steps") - 6, c: S5.amber }, { y: 278, h: 28, a: cue("l5", "steps") + 6, c: P5.flow }, { y: 310, h: 48, a: cue("l5", "reads") - 4, c: P5.violet }, { y: 364, h: 28, a: cue("l5", "organizes") - 4, c: P5.hub }, { y: 396, h: 48, a: cue("l5", "builds") - 4, c: P5.ok }, { y: 458, h: 50, a: cue("l5", "steer") - 4, c: P5.flow }], "How Claude Cowork runs your tasks");
  if (m === "usage") return art("art-usage.png", 570, 205, 0, [{ y: 56, h: 60, a: LN("l6b").sf + 8, c: S5.amber }], "Claude Cowork and chat are one Claude · read this week");
  if (m === "del") return art("art-del.png", 570, 135, 0, [{ y: 40, h: 50, a: cue("l6b", "deleting") - 6, c: P5.flow }], "Claude Cowork and chat are one Claude · read this week");
  if (m === "steer") return art("art-steer.png", 570, 365, 150, [{ y: 268, h: 92, a: cue("l6b", "stop") - 4, c: P5.ok }], "Claude Cowork and chat are one Claude · read this week");
  return art("art-download.png", 540, 617, 120, [{ y: 180, h: 142, a: 12, c: P5.flow }], "claude.com/download · read this week");
};
const INSQ: P2[] = [[30, 470], [1050, 470], [1050, 1044], [30, 1044]];
const INSL: P2[] = [[90, 700], [990, 700], [990, 1266], [90, 1266]];
const insAt = (f: number, pk: PK) => {
  const win = (a: number, b: number) => pr(f, a, a + 16) * (1 - pr(f, b - 14, b));
  if (pk === "A") return Math.max(win(AC, LN("l4").sf - 4), win(LN("l5").sf - 4, LN("l5b").sf - 4), win(LN("l6b").sf - 4, LN("l7").sf - 4));
  return 0;
};
const TP = LN("l4b").sf - 4 + 6;
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")), ql = xf(mq(pk, "screen_lap")); const ins = insAt(f, pk); const on = pr(f, 0, 14);
  const lapIns = pk === "L" ? pr(f, cam.a, cam.a + 14) * (1 - pr(f, LN("l5").sf - 18, LN("l5").sf - 4)) : 0;
  const qIns = lerpQ(qm, INSQ, ins), qL = lerpQ(ql, INSL, lapIns * 0.92);
  const glow = m === "access" || m === "note" ? S5.amber : m === "idle" ? S5.cyan : P5.flow;
  const swap = pr(f, cam.a, cam.a + 6); const lapPrompt = f >= LN("l4b").sf - 4 && f < LN("l5").sf + 20;
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={glow} on={on} z={24} flat={ins > 0.98}><MonInner f={f} m={m} /></ScreenSurface>
    <ScreenSurface quad={qL} w={1500} h={955} glow={S5.cyan} on={on} z={23}>{lapPrompt ? <ScrPrompt58 f={f} a={TP} hl={{ missing: cue("l4b", "missing") - 4, plan: cue("l4b", "plan") - 4, modify: cue("l4b", "modifies") - 4 }} /> : <ScrIdle58 f={f} />}</ScreenSurface>
    {ins > 0.02 || lapIns > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.5 * Math.max(ins, lapIns)})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ world: night plate + Blender daylight plate cross-fade, weather window, Dawoud ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN); const wx = wxAt(f);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, filter: cam.blur ? `blur(${cam.blur}px)` : undefined }}>
      <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      {wx.light > 0 ? <Img src={staticFile(PL[pk].dimg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: wx.light }} /> : null}
      <DubaiSkyline key={"s" + pk} plate={RAIN[pk]} wx={wx}><RainWindow key={pk} plate={RAIN[pk]} unmasked intensity={wx.rain} wet={wx.wet} /></DubaiSkyline></div>
    {pk === "A" || pk === "B" ? <DawoudSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: 1 - wx.light * 0.6 }} />
    {wx.light > 0 ? <Img src={staticFile(PL[pk].dfg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: wx.light }} /> : null}
  </div>);
};
/** Standing Dawoud is drawn ABOVE the screen layer (he stands in front of the desk, so he must occlude the laptop screen). */
const StandingFront: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); if (cam.pk !== "C") return null;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a + 4} /></div>); };
const Lighting: React.FC = () => { const f = useCurrentFrame(); const m = monMode(f); const w = wxAt(f); const d = w.day;
  const spill = m !== "idle" ? 0.16 : 0.07;
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 22% 68%, rgba(255,170,90,${0.14 * (1 - 0.5 * d)}) 0%, rgba(255,170,90,0) 42%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,${0.10 * (1 - d)}) 0%, rgba(80,140,255,0) 46%), radial-gradient(ellipse at 84% 28%, rgba(255,222,160,${0.2 * w.sun}) 0%, rgba(255,222,160,0) 50%), radial-gradient(ellipse at 40% 60%, rgba(63,216,255,${spill * (1 - 0.4 * d)}) 0%, rgba(63,216,255,0) 38%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,${0.55 - 0.24 * d}) 100%)` }} /></>); };

/* ============ captions + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (!w0 || f < 3 || f > LN("l7").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 58, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => {
  const f = useCurrentFrame(); const L = (id: string) => LN(id); const l7 = L("l7"); const cl = cue("l7", "class");
  return (<>
    <HookFiles f={f} cues={[cue("l1", "asking"), cue("l1", "questions"), cue("l1", "finish"), cue("l1", "entire"), cue("l1", "job"), cue("l1", "instead")]} out={L("l2").sf + 6} />
    <Big f={f} a={cue("l1", "finish")} out={L("l2").sf + 6} text="STOP ASKING. START DELEGATING." y={772} size={50} c={S5.amber} />
    <PathBar f={f} a={L("l2").sf + 6} out={L("l2b").sf - 2} parts={["CLASS 04 ✓ CONNECTORS", "TODAY: COWORK"]} c={S5.ivory} />
    <Banner f={f} a={cue("l2", "deliverables") - 10} out={L("l2b").sf - 2} text="FROM ADVICE TO FINISHED FILES" c={P5.hub} y={796} />
    <ChatVsCowork f={f} cues={[cue("l2b", "chat"), cue("l2b", "answer"), cue("l2b", "cowork"), cue("l2b", "goal"), cue("l2b", "plan"), cue("l2b", "work", 1), cue("l2b", "delivers")]} out={L("l3").sf - 2} />
    <AccessChips f={f} cues={[cue("l3", "open"), cue("l3", "desktop")]} out={AC + 4} />
    <Banner f={f} a={cue("l3", "paid") - 4} out={cue("l3", "select") - 4} text="COWORK NEEDS A PAID PLAN" c={S5.amber} y={1056} />
    <Banner f={f} a={cue("l3", "select") - 2} out={L("l4").sf - 2} text="SELECT COWORK · OR JUST DESCRIBE THE TASK" c={P5.ok} y={1056} />
    <DemoFiles f={f} cues={[cue("l4", "assignment"), cue("l4", "tasks"), cue("l4", "meeting"), cue("l4", "brief"), cue("l4", "two"), cue("l4", "files", 1)]} out={L("l4b").sf - 2} />
    <PromptChips f={f} cues={[cue("l4b", "plan"), cue("l4b", "missing"), cue("l4b", "modifies")]} out={L("l5").sf - 2} />
    <PathBar f={f} a={L("l5").sf + 2} out={L("l5b").sf - 2} parts={["TASK", "PLAN", "STEPS", "FILES"]} c={P5.flow} />
    <FlowStrip f={f} cues={[cue("l5", "steps"), cue("l5", "reads"), cue("l5", "organizes"), cue("l5", "builds"), cue("l5", "steer")]} out={L("l5b").sf - 2} />
    <RealPanel f={f} src="art-brief.png" nw={570} nh={245} hl={[{ y: 104, h: 48, a: cue("l5b", "goal") - 4, c: S5.amber, x: 16, w: 548 }, { y: 158, h: 50, a: cue("l5b", "format") - 4, c: P5.flow, x: 16, w: 548 }, { y: 212, h: 30, a: cue("l5b", "inputs") - 4, c: P5.ok, x: 16, w: 548 }]} label="Claude Cowork and chat are one Claude · read this week" a={L("l5b").sf + 4} out={L("l6").sf - 2} />
    <FilesViewer f={f} cues={[cue("l6", "excel"), cue("l6", "word"), cue("l6", "date"), cue("l6", "owner"), cue("l6", "status"), cue("l6", "fix")]} out={L("l6b").sf - 2} facts={FACTS} />
    <SafeChips f={f} cues={[cue("l6b", "plan"), cue("l6b", "deleting"), cue("l6b", "stop")]} out={L("l7").sf - 2} />
    {f > cl - 6 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, cl - 4, cl + 8)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS · CLASS 05 / 08</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 44, color: S5.ivory, lineHeight: 1.06 }}>NEXT: REUSABLE SKILLS</div></div></Glass>
      <div style={{ position: "absolute", left: 40, right: 40, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66 }}>
        <div style={{ fontSize: 54, color: S5.emerald, letterSpacing: 2, opacity: pr(f, cl + 10, cl + 20), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>SAVE THIS CLASS</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, cue("l7", "follow"), cue("l7", "follow") + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l7.ef - 10, l7.ef + 4), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const show = pk === "L" || insAt(f, pk) > 0.02; if (!show) return null;
  const o = pr(f, cam.a + 4, cam.a + 16) * (1 - pr(f, cam.b0 ?? 1e9, (cam.b0 ?? 1e9) + 6));
  return (<div style={{ position: "absolute", left: 36, top: pk === "L" ? 1300 : 1150, width: 330, zIndex: 70, opacity: o }}>
    <div style={{ width: 330, height: 330, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={330 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 22, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: support.claude.com + claude.com/download, read 2026-12-22 | Example files built locally; recreated screens and illustrations labelled | Unofficial · PREVIEW</div>;

/** Gentle parallax drift on the whole room so every hold keeps moving; the morning grade (slightly brighter, warmer) follows the weather change. */
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame(); const d = wxAt(f).day;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%", filter: d > 0 ? `brightness(${1 + 0.05 * d}) saturate(${1 + 0.06 * d})` : undefined }}>{children}</div>; };
export const Ep58: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep58-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip />
    <ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail58 f={f} />; };
export const Ep58QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1, ox = 480, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100, blur: 0 }}><Ep58 /></CamCtx.Provider>);

/* ============ cover (1080x1920): the sunny office (frame 1200 of the weather timeline) + the two example files ============ */
export const Ep58Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-1200} layout="none"><CamCtx.Provider value={{ pk: "B", s: 1.18, ox: 478, oy: 1180, a: -100, blur: 0 }}><AbsoluteFill><WorldBack /><Screens /><Lighting /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.92) 0%, rgba(8,13,28,.6) 42%, rgba(8,13,28,0) 62%, rgba(8,13,28,0) 80%, rgba(8,13,28,.88) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · 05</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 82, lineHeight: 1.04, whiteSpace: "nowrap", color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 14 }}>STOP CHATTING<br />WITH CLAUDE.<br /><span style={{ color: P5.sun, fontSize: 104 }}>START GIVING IT</span><br /><span style={{ color: P5.hub, fontSize: 132 }}>REAL WORK</span></div></div>
    <div style={{ position: "absolute", inset: 0, zIndex: 70, transform: "translateY(190px)" }}><HookFiles f={400} cues={[0, 0, 0, 0, 0, 0]} out={1e9} /></div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Facts: official Claude help pages, 2026-12-22 · Example files built locally · Not an official Anthropic production</div>
  </AbsoluteFill>);
