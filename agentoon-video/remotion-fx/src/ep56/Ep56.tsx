import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep56-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, Glass, Big, QuoteBar, P3, SRC_PRJ, SRC_MEM, OfficialY, ScrProjectsIdle, ScrInstr, ScrPrompt, PathBar, MsgPile, ThreeCore, MemoryPanel, ControlsPanel, FoldersRow, RulesPanel, KnowledgePanel, CatchCard, CompareCards, CheckCard, Assemble, Banner, ClassRail56 } from "../ep56/graphics56";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 03 "STOP EXPLAINING YOURSELF TO CLAUDE EVERY TIME" (repo episode 56). PREVIEW.
 *  Engines: Blender plates (approved Style 1 office, Ep34 lamp-fixed set, unchanged), Remotion (rain + Downtown Dubai skyline clipped to the window glass, screens via homography,
 *  Dawoud 2D rig, graphics, captions). Real material: cropped screenshots of two official help articles (support.claude.com, read 2026-12-22). claude.ai itself needs a login,
 *  so no real app recording exists: recreated screens and illustrations are labelled. */
export const EP56_FRAMES = TL.frames as number;
type Ln = { id: string; scene: string; sf: number; ef: number; text: string };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id && nz(w.w).includes(word.toLowerCase())); return (ws[nth] ?? ws[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const LIP = TL.lipE as number[];

/* ============ plates: approved Style 1 office (Ep34 lamp-fixed plates) ============ */
type PK = "A" | "B" | "C" | "M" | "L";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door", M: "S_M_monitor", L: "S_L_laptop" };
const PL: Record<PK, { img: string; fg: string }> = Object.fromEntries((["A", "B", "C", "M", "L"] as PK[]).map((k) => [k, { img: `ep34/plates_fix/${QN[k]}.png`, fg: `ep34/plates_fix/${QN[k]}_fg.png` }])) as any;
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
  M: { mask: "ep34/plates_fix/S_M_monitor_glass.png", scale: 2.76, seed: 41, box: { x: 323, y: 0, w: 757, h: 980 } },
  L: { mask: "ep34/plates_fix/S_L_laptop_glass.png", scale: 2.94, seed: 53, box: { x: 0, y: 0, w: 1080, h: 787 } },
};
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];

/* ============ virtual cameras (A wide, B medium, C close, D three-quarter = plate C, E monitor = plate M, F detail = plate L, G final) ============ */
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam; blur?: number; cam: string };
const KEEP = cue("l4", "keep") - 4, ADD = cue("l4", "add") - 4, SINGLE = cue("l3b", "single") - 6;
const SEGS: Seg[] = [
  { cam: "C close push (hook)", a: 0, b: LN("l2").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.6, ox: 476, oy: 1020 }, blur: 1.2 },
  { cam: "A wide pull-back (three features)", a: LN("l2").sf - 4, b: LN("l3").sf - 4, pk: "A", c0: { s: 1.46, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { cam: "E monitor (memory settings)", a: LN("l3").sf - 4, b: LN("l3b").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 960 }, c1: { s: 1.08, ox: 540, oy: 940 } },
  { cam: "A insert (memory controls)", a: LN("l3b").sf - 4, b: LN("l4").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.2, ox: 300, oy: 1150 } },
  { cam: "E monitor (create a project)", a: LN("l4").sf - 4, b: KEEP, pk: "M", c0: { s: 1.08, ox: 540, oy: 940 }, c1: { s: 1.0, ox: 540, oy: 960 } },
  { cam: "B medium (project folders)", a: KEEP, b: ADD, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.16, ox: 480, oy: 1250 } },
  { cam: "A insert (project knowledge)", a: ADD, b: LN("l5").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.2, ox: 300, oy: 1150 } },
  { cam: "E monitor (instructions)", a: LN("l5").sf - 4, b: LN("l5b").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 960 }, c1: { s: 1.1, ox: 540, oy: 940 } },
  { cam: "D three-quarter standing (the catch)", a: LN("l5b").sf - 4, b: LN("l6").sf - 4, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.1, ox: 560, oy: 1150 } },
  { cam: "F laptop detail (the prompt)", a: LN("l6").sf - 4, b: LN("l6b").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.12, ox: 540, oy: 1000 } },
  { cam: "B medium (review)", a: LN("l6b").sf - 4, b: LN("l7").sf - 4, pk: "B", c0: { s: 1.04, ox: 480, oy: 1300 }, c1: { s: 1.22, ox: 478, oy: 1230 } },
  { cam: "G final wide (legs)", a: LN("l7").sf - 4, b: EP56_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number; blur: number; b0?: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const o = React.useContext(CamCtx); if (o) return o; const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["explaining", "explain", 44], ["better", "openPalm", 40]], l2: [["three", "countThree", 50], ["memory", "point", 34], ["instructions", "presentChart", 44]], l3: [["first", "point", 36], ["settings", "explain", 40], ["saves", "openPalm", 40]],
  l3b: [["control", "openPalm", 40], ["perfect", "explain", 44]], l4: [["projects", "point", 36], ["separate", "countThree", 44], ["documents", "presentChart", 44]], l5: [["instructions", "point", 40], ["audience", "explain", 40], ["rules", "openPalm", 40]],
  l5b: [["catch", "point", 40], ["knowledge", "openPalm", 44]], l6: [["difference", "explain", 40], ["tutorial", "point", 40]], l6b: [["check", "openPalm", 44], ["invented", "explain", 40]], l7: [["memory", "point", 30], ["projects", "explain", 30], ["instructions", "presentChart", 40], ["follow", "point", 50]],
};
const MOOD: Record<string, Partial<ReturnType<typeof dawoudState>>> = {
  l1: { browIn: 0.35, smile: -0.12 }, l2: { smile: 0.5 }, l3b: { browIn: 0.12 }, l5b: { browIn: 0.25 }, l6b: { smile: 0.3 }, l7: { smile: 0.9 },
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
    <div style={{ position: "absolute", left: x - 210, top: STAND.feet - 14, width: 420, height: 34, borderRadius: "50%", background: "rgba(0,0,0,.5)", filter: "blur(8px)" }} />
    <div style={{ position: "absolute", left: x - 200 * STAND.px, top, width: 400 * STAND.px, height: 900 * STAND.px }}><Dawoud p={p} view={[0, 20, 400, 900]} px={STAND.px} style={{ width: "100%", height: "100%" }} /></div></div>);
};

/* ============ screens: modes + inserts ============ */
type MM = "idle" | "mem" | "memctl" | "memchat" | "create" | "know" | "instr";
const monMode = (f: number): MM => f >= LN("l5").sf - 4 && f < LN("l5b").sf - 4 ? "instr" : f >= ADD && f < LN("l5").sf - 4 ? "know" : f >= LN("l4").sf - 4 && f < KEEP ? "create"
  : f >= SINGLE && f < LN("l4").sf - 4 ? "memchat" : f >= LN("l3b").sf - 4 && f < SINGLE ? "memctl" : f >= LN("l3").sf - 4 && f < LN("l3b").sf - 4 ? "mem" : "idle";
const SH = "support.claude.com";
const MonInner: React.FC<{ f: number; m: MM }> = ({ f, m }) => {
  const mem = (view: [number, number, number], hl: any[]) => <OfficialY f={f} src={SRC_MEM} ox={300} oy={4200} cw={640} ch={1100} view={view} hl={hl} l1={"REAL SCREENSHOT · " + SH} l2="Chat search and memory · modified 2026-12-21" />;
  const prj = (view: [number, number, number], hl: any[]) => <OfficialY f={f} src={SRC_PRJ} ox={300} oy={500} cw={640} ch={1350} view={view} hl={hl} l1={"REAL SCREENSHOT · " + SH} l2="Create and manage projects · modified 2026-12-19" />;
  if (m === "mem") return mem([320, 4290, 590], [{ y: 4334, h: 76, x: 322, w: 575, a: cue("l3", "settings") - 6, c: P3.mem }, { y: 4382, h: 28, x: 322, w: 150, a: cue("l3", "generate") - 4, c: S5.amber }]);
  if (m === "memctl") return mem([320, 4440, 590], [{ y: 4490, h: 122, x: 322, w: 575, a: cue("l3b", "pause") - 6, c: S5.amber }, { y: 4618, h: 118, x: 322, w: 575, a: cue("l3b", "reset") - 6, c: S5.red }]);
  if (m === "memchat") return mem([320, 4930, 590], [{ y: 5148, h: 104, x: 322, w: 575, a: SINGLE + 4, c: P3.ins }]);
  if (m === "create") return prj([323, 545, 590], [{ y: 636, h: 28, x: 335, w: 330, a: cue("l4", "projects") - 4, c: P3.proj }, { y: 674, h: 48, x: 340, w: 550, a: cue("l4", "create") - 2, c: S5.cyan }]);
  if (m === "know") return prj([323, 1105, 590], [{ y: 1148, h: 56, x: 323, w: 575, a: cue("l4", "documents") - 4, c: P3.proj }, { y: 1276, h: 26, x: 335, w: 400, a: cue("l4", "uploading") - 6, c: S5.cyan }]);
  if (m === "instr") return prj([323, 1470, 590], [{ y: 1514, h: 26, x: 335, w: 380, a: cue("l5", "instructions") - 4, c: P3.ins }, { y: 1548, h: 50, x: 335, w: 550, a: cue("l5", "audience") - 6, c: S5.amber }, { y: 1600, h: 26, x: 335, w: 520, a: cue("l5", "uses") - 4, c: S5.cyan }]);
  return <ScrProjectsIdle f={f} />;
};
const INSQ: P2[] = [[30, 470], [1050, 470], [1050, 1044], [30, 1044]];
const INSL: P2[] = [[90, 700], [990, 700], [990, 1266], [90, 1266]];
const insAt = (f: number, pk: PK) => {
  const win = (a: number, b: number) => pr(f, a, a + 16) * (1 - pr(f, b - 14, b));
  if (pk === "M") return Math.max(win(LN("l3").sf - 4, LN("l3b").sf - 4), win(LN("l4").sf - 4, KEEP), win(LN("l5").sf - 4, LN("l5b").sf - 4));
  if (pk === "A") return Math.max(win(LN("l3b").sf - 4, LN("l4").sf - 4), win(ADD, LN("l5").sf - 4));
  return 0;
};
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")), ql = xf(mq(pk, "screen_lap")); const ins = insAt(f, pk); const on = pr(f, 0, 14);
  const lapIns = pk === "L" ? pr(f, cam.a, cam.a + 14) * (1 - pr(f, LN("l6b").sf - 18, LN("l6b").sf - 4)) : 0;
  const qIns = lerpQ(qm, INSQ, ins), qL = lerpQ(ql, INSL, lapIns * 0.92);
  const glow = m === "mem" || m === "memctl" || m === "memchat" ? P3.mem : m === "instr" ? P3.ins : m === "know" || m === "create" ? P3.proj : S5.cyan;
  const swap = pr(f, cam.a, cam.a + 6); const lapPrompt = f >= LN("l6").sf - 4 && f < LN("l6b").sf + 20;
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={glow} on={on} z={24} flat={ins > 0.98}><MonInner f={f} m={m} /></ScreenSurface>
    <ScreenSurface quad={qL} w={1500} h={955} glow={S5.cyan} on={on} z={23}>{lapPrompt ? <ScrPrompt f={f} a={cue("l6", "create")} /> : <ScrInstr f={f} cues={[cue("l5", "instructions"), cue("l5", "audience"), cue("l5", "communicate"), cue("l5", "rules"), cue("l5", "follow")]} />}</ScreenSurface>
    {ins > 0.02 || lapIns > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.5 * Math.max(ins, lapIns)})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ world ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, filter: cam.blur ? `blur(${cam.blur}px)` : undefined }}>
      <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      <DubaiSkyline key={"s" + pk} plate={RAIN[pk]}><RainWindow key={pk} plate={RAIN[pk]} unmasked /></DubaiSkyline></div>
    {pk === "A" || pk === "B" ? <DawoudSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
  </div>);
};
/** Standing Dawoud is drawn ABOVE the screen layer (he stands in front of the desk, so he must occlude the laptop screen). */
const StandingFront: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); if (cam.pk !== "C") return null;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a >= LN("l7").sf - 8 ? -1000 : cam.a + 4} /></div>); };
const Lighting: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); const m = monMode(f);
  const spill = m !== "idle" ? 0.16 : 0.07;
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 22% 68%, rgba(255,170,90,.14) 0%, rgba(255,170,90,0) 42%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,.10) 0%, rgba(80,140,255,0) 44%), radial-gradient(ellipse at 50% 62%, rgba(63,216,255,${spill}) 0%, rgba(63,216,255,0) 40%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,.55) 100%)" }} />
    {cam.pk === "C" ? null : null}</>); };

/* ============ captions + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l7").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 58, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => {
  const f = useCurrentFrame(); const L = (id: string) => LN(id); const l7 = L("l7"); const beyond = cue("l7", "beyond");
  return (<>
    <MsgPile f={f} cues={[cue("l1", "explaining"), cue("l1", "same"), cue("l1", "every"), cue("l1", "single"), cue("l1", "day")]} collapse={cue("l1", "better") - 6} folder={cue("l1", "better") + 4} out={L("l2").sf + 6} />
    <Big f={f} a={cue("l1", "wasting")} out={L("l2").sf + 6} text="STOP REPEATING YOURSELF" y={758} size={56} c={S5.amber} />
    <PathBar f={f} a={cue("l2", "today")} out={L("l3").sf - 2} parts={["CLASS 02 ✓", "TODAY: MEMORY · PROJECTS · INSTRUCTIONS"]} c={S5.ivory} />
    <ThreeCore f={f} cues={[cue("l2", "memory"), cue("l2", "projects"), cue("l2", "instructions")]} out={L("l3").sf - 2} y={490} scale={0.92} />
    <PathBar f={f} a={L("l3").sf + 2} out={L("l3b").sf - 2} parts={["Settings", "Your Claude", "Generate memory from chats"]} c={P3.mem} />
    <MemoryPanel f={f} cues={[cue("l3", "saves"), cue("l3", "useful"), cue("l3", "future"), cue("l3", "future") + 16]} out={L("l3b").sf - 2} />
    <Banner f={f} a={cue("l3", "first")} out={L("l3b").sf - 2} text="MEMORY — REMEMBER YOUR CONTEXT" c={P3.mem} />
    <ControlsPanel f={f} cues={[cue("l3b", "review"), cue("l3b", "pause"), cue("l3b", "reset"), cue("l3b", "single"), cue("l3b", "perfect")]} out={L("l4").sf - 2} />
    <Banner f={f} a={L("l3b").sf + 4} out={L("l4").sf - 2} text="YOU STAY IN CONTROL" c={S5.amber} />
    <PathBar f={f} a={L("l4").sf + 2} out={KEEP + 2} parts={["claude.ai/projects", "+ New Project"]} c={P3.proj} />
    <FoldersRow f={f} cues={[cue("l4", "business"), cue("l4", "client"), cue("l4", "personal"), cue("l4", "separate")]} out={ADD + 4} />
    <KnowledgePanel f={f} cues={[cue("l4", "documents"), cue("l4", "knowledge")]} out={L("l5").sf - 2} />
    <Banner f={f} a={ADD + 6} out={L("l5").sf - 2} text="ONE PROJECT. ONE WORKSPACE." c={P3.proj} />
    <PathBar f={f} a={L("l5").sf + 2} out={L("l5b").sf - 2} parts={["Project", "Set project instructions", "Save instructions"]} c={P3.ins} />
    <RulesPanel f={f} cues={[cue("l5", "instructions"), cue("l5", "audience"), cue("l5", "communicate"), cue("l5", "rules"), cue("l5", "follow")]} link={cue("l5", "inside")} out={L("l5b").sf - 2} />
    <CatchCard f={f} cues={{ head: L("l5b").sf + 2, no: cue("l5b", "shared"), yes: cue("l5b", "put") }} out={L("l6").sf - 2} />
    <CompareCards f={f} cues={[cue("l6", "difference"), cue("l6", "open")]} out={L("l6b").sf - 2} />
    <CheckCard f={f} head={L("l6b").sf + 2} cues={[cue("l6b", "audience"), cue("l6b", "tone"), cue("l6b", "invented")]} out={l7.sf - 2} />
    {f < beyond - 2 ? <Assemble f={f} cues={[cue("l7", "memory"), cue("l7", "projects"), cue("l7", "instructions"), cue("l7", "instructions") + 14]} out={beyond - 2} /> : null}
    {f > beyond - 6 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, beyond - 4, beyond + 8)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS · CLASS 03 / 08</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 46, color: S5.ivory, lineHeight: 1.06 }}>NEXT: BEYOND THE CHAT</div></div></Glass>
      <div style={{ position: "absolute", left: 40, right: 40, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66 }}>
        <div style={{ fontSize: 54, color: S5.emerald, letterSpacing: 2, opacity: pr(f, beyond + 10, beyond + 20), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>SAVE THIS CLASS</div>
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
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 22, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: support.claude.com help articles, read 2026-12-22 | Recreated screens and illustrations labelled | Unofficial · PREVIEW</div>;

/** Gentle parallax drift on the whole room (plates, screens and standing Dawoud together) so every hold keeps moving; 1.2% over-scale hides the edges. */
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%" }}>{children}</div>; };
export const Ep56: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep56-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip />
    <ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail56 f={f} />; };
export const Ep56QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1, ox = 480, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100, blur: 0 }}><Ep56 /></CamCtx.Provider>);

/* ============ cover (1080x1920) ============ */
export const Ep56Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-62} layout="none"><CamCtx.Provider value={{ pk: "B", s: 1.18, ox: 478, oy: 1180, a: -100, blur: 0 }}><AbsoluteFill><WorldBack /><Screens /><Lighting /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.95) 0%, rgba(8,13,28,.7) 42%, rgba(8,13,28,0) 62%, rgba(8,13,28,0) 78%, rgba(8,13,28,.9) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · 03</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 128, lineHeight: 1.0, color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 14 }}>STOP<br />EXPLAINING<br /><span style={{ color: P3.mem }}>YOURSELF</span></div></div>
    <div style={{ position: "absolute", inset: 0, zIndex: 70 }}><ThreeCore f={100} cues={[0, 0, 0]} out={1e9} y={618} scale={0.72} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 100, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.ivory, letterSpacing: 4, zIndex: 70 }}>MEMORY · PROJECTS · INSTRUCTIONS</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Facts: official Claude help pages, 2026-12-22 · Not an official Anthropic production</div>
  </AbsoluteFill>);
