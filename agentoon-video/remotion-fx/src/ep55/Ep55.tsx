import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep55-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, Glass, Big, MC, SRC_ACAD, SRC_DOCS, HL, OfficialX, ScrPicker, ScrCmd, ModelTag, UsageCard, ModelChips, SupercarCoffee, HaikuDemo, Examples, FableCard, LoopFlow, EffortDial, QuoteBar, CheatSheet, ClassRail55 } from "../ep55/graphics55";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 02 "CHOOSE THE RIGHT CLAUDE MODEL" (repo episode 55). PREVIEW.
 *  Engines: Blender plates (approved Style 1 office, Ep34 lamp-fixed set, unchanged), Remotion (rain + Downtown Dubai skyline clipped to the window glass, screens via homography,
 *  Dawoud 2D rig, graphics, captions). Real material: screenshots of academy.claude.com and code.claude.com (read 2026-12-21). Recreated UI / examples are labelled. */
export const EP55_FRAMES = TL.frames as number;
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
const SEGS: Seg[] = [
  { cam: "C close push (hook)", a: 0, b: LN("l2").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.6, ox: 476, oy: 1020 }, blur: 1.2 },
  { cam: "A wide pull-back (analogy)", a: LN("l2").sf - 4, b: LN("l3").sf - 4, pk: "A", c0: { s: 1.46, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { cam: "E monitor (the guide)", a: LN("l3").sf - 4, b: LN("l4").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 960 }, c1: { s: 1.08, ox: 540, oy: 940 } },
  { cam: "B medium (Haiku)", a: LN("l4").sf - 4, b: LN("l5").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.14, ox: 480, oy: 1250 } },
  { cam: "A insert (Sonnet docs)", a: LN("l5").sf - 4, b: LN("l6").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.2, ox: 300, oy: 1150 } },
  { cam: "E monitor (Opus, violet)", a: LN("l6").sf - 4, b: LN("l7").sf - 4, pk: "M", c0: { s: 1.08, ox: 540, oy: 940 }, c1: { s: 1.0, ox: 540, oy: 960 } },
  { cam: "D three-quarter standing (Fable, loop)", a: LN("l7").sf - 4, b: LN("l9").sf - 4, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.1, ox: 560, oy: 1150 } },
  { cam: "F laptop detail (how)", a: LN("l9").sf - 4, b: LN("l10").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.12, ox: 540, oy: 1000 } },
  { cam: "B medium (cheat sheet)", a: LN("l10").sf - 4, b: LN("l12").sf - 4, pk: "B", c0: { s: 1.04, ox: 480, oy: 1300 }, c1: { s: 1.22, ox: 478, oy: 1230 } },
  { cam: "C close push (teaser)", a: LN("l12").sf - 4, b: LN("l13").sf - 4, pk: "B", c0: { s: 1.5, ox: 476, oy: 1040 }, c1: { s: 1.78, ox: 476, oy: 1020 }, blur: 1.6 },
  { cam: "G final wide (legs)", a: LN("l13").sf - 4, b: EP55_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number; blur: number; b0?: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const o = React.useContext(CamCtx); if (o) return o; const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["question", "point", 40], ["right", "openPalm", 40]], l2: [["supercar", "explain", 44], ["coffee", "openPalm", 36]], l3: [["four", "countThree", 44], ["meet", "openPalm", 36]],
  l4: [["lightest", "openPalm", 40], ["developers", "point", 40]], l5: [["efficient", "explain", 40], ["drafts", "presentChart", 50]], l6: [["start", "point", 40], ["ambiguity", "openPalm", 44], ["fewer", "explain", 40]],
  l7: [["heaviest", "openPalm", 40], ["check", "point", 40]], l8: [["loop", "explain", 40], ["sharpen", "pinch", 36], ["capable", "presentChart", 50]], l8b: [["second", "openPalm", 40], ["stretch", "explain", 40], ["deeper", "presentChart", 44]], l9: [["pick", "point", 40], ["slash", "explain", 40]],
  l10: [["haiku", "openPalm", 30], ["sonnet", "explain", 30], ["opus", "presentChart", 40], ["work", "point", 30]], l11: [["check", "openPalm", 44]], l12: [["right", "openPalm", 44], ["brief", "explain", 40]], l13: [["follow", "point", 50]],
};
const MOOD: Record<string, Partial<ReturnType<typeof dawoudState>>> = {
  l1: { browIn: 0.25, smile: 0.1 }, l2: { smile: 0.5 }, l4: { browIn: 0.1 }, l7: { browIn: 0.15 }, l11: { smile: 0.2 }, l12: { smile: 0.6 }, l13: { smile: 0.9 },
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
type MM = "picker" | "guide" | "docs" | "opus";
const monMode = (f: number): MM => (f >= LN("l6").sf - 4 && f < LN("l7").sf - 4) ? "opus" : (f >= LN("l5").sf - 4 && f < LN("l6").sf - 4) ? "docs" : (f >= LN("l3").sf - 4 && f < LN("l4").sf - 4) ? "guide" : "picker";
const MonInner: React.FC<{ f: number; m: MM }> = ({ f, m }) => {
  if (m === "guide") return <OfficialX f={f} src={SRC_ACAD} view={[40, 140, 800]} l1="REAL SCREENSHOT · academy.claude.com" l2="Choosing a Claude model for work · read 2026-12-21"
    hl={[{ y: 160, h: 52, x: 48, w: 575, a: cue("l3", "guide") - 4, c: S5.amber }, { y: 226, h: 58, x: 48, w: 735, a: cue("l3", "four") - 4, c: S5.cyan }]} />;
  if (m === "docs") return <OfficialX f={f} src={SRC_DOCS} view={[352, 1190, 640]} l1="REAL SCREENSHOT · code.claude.com" l2="Model configuration · read 2026-12-21"
    hl={[{ y: 1330, h: 34, x: 358, w: 520, a: cue("l5", "efficient") - 6, c: MC.sonnet }]} />;
  if (m === "opus") return <OfficialX f={f} src={SRC_ACAD} view={[48, 940, 760]} l1="REAL SCREENSHOT · academy.claude.com" l2="Choosing a Claude model for work · read 2026-12-21"
    hl={[{ y: 1047, h: 30, x: 50, w: 752, a: cue("l6", "start") - 6, c: MC.gold }, { y: 953, h: 30, x: 50, w: 752, a: cue("l6", "ambiguity") - 6, c: MC.opus }, { y: 979, h: 30, x: 50, w: 752, a: cue("l6", "fewer") - 10, c: MC.opus }]} />;
  return <ScrPicker f={f} />;
};
const INSQ: P2[] = [[30, 470], [1050, 470], [1050, 1044], [30, 1044]];
const INSL: P2[] = [[90, 700], [990, 700], [990, 1266], [90, 1266]];
const insAt = (f: number, pk: PK) => {
  const win = (a: number, b: number) => pr(f, a, a + 16) * (1 - pr(f, b - 14, b));
  if (pk === "M") return f < LN("l5").sf ? win(LN("l3").sf - 4, LN("l4").sf - 4) : win(LN("l6").sf - 4, LN("l7").sf - 4);
  if (pk === "A" && f >= LN("l5").sf - 4) return win(LN("l5").sf - 4, LN("l6").sf - 4);
  return 0;
};
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")), ql = xf(mq(pk, "screen_lap")); const ins = insAt(f, pk); const on = pr(f, 0, 14);
  const lapIns = pk === "L" ? pr(f, cam.a, cam.a + 14) * (1 - pr(f, LN("l10").sf - 18, LN("l10").sf - 4)) : 0;
  const qIns = lerpQ(qm, INSQ, ins), qL = lerpQ(ql, INSL, lapIns * 0.92);
  const glow = m === "opus" ? MC.opus : m === "docs" ? MC.sonnet : m === "guide" ? S5.cyan : S5.cyan;
  const swap = pr(f, cam.a, cam.a + 6);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={glow} on={on} z={24} flat={ins > 0.98}><MonInner f={f} m={m} /></ScreenSurface>
    <ScreenSurface quad={qL} w={1500} h={955} glow={S5.cyan} on={on} z={23}><ScrCmd f={f} cues={[cue("l9", "type") - 2, cue("l9", "model", 1) + 4, cue("l9", "change")]} /></ScreenSurface>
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
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a >= LN("l13").sf - 8 ? -1000 : cam.a + 4} /></div>); };
const Lighting: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); const m = monMode(f);
  const spill = m !== "picker" ? 0.16 : 0.07; const violet = pr(f, LN("l6").sf - 4, LN("l6").sf + 12) * (1 - pr(f, LN("l7").sf - 8, LN("l7").sf));
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 22% 68%, rgba(255,170,90,.14) 0%, rgba(255,170,90,0) 42%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,.10) 0%, rgba(80,140,255,0) 44%), radial-gradient(ellipse at 50% 62%, rgba(63,216,255,${spill}) 0%, rgba(63,216,255,0) 40%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 41, pointerEvents: "none", opacity: violet, background: "radial-gradient(ellipse at 50% 58%, rgba(167,139,250,.30) 0%, rgba(167,139,250,0) 55%)" }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,.55) 100%)" }} />
    {cam.pk === "C" ? null : null}</>); };

/* ============ captions + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l13").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 58, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => {
  const f = useCurrentFrame(); const L = (n: number) => LN("l" + n); const l13 = L(13);
  return (<>
    <UsageCard f={f} out={cue("l1", "right") - 4} />
    <ModelChips f={f} a={cue("l1", "right") - 8} out={L(2).sf + 8} />
    <Big f={f} a={cue("l1", "right") + 2} out={L(2).sf + 8} text="RIGHT MODEL?" y={640} size={92} c={S5.amber} />
    <SupercarCoffee f={f} cues={{ car: cue("l2", "supercar"), cup: cue("l2", "coffee"), stamp: cue("l2", "necessary") }} out={L(3).sf - 2} />
    <ModelTag f={f} a={cue("l3", "four") - 4} out={L(4).sf} name="FOUR MODELS" line="Fable · Opus · Sonnet · Haiku" c={S5.ivory} />
    <ModelTag f={f} a={L(4).sf + 2} out={L(5).sf - 2} name="HAIKU" line="Lightest usage" c={MC.haiku} />
    <HaikuDemo f={f} cues={{ head: cue("l4", "quick") - 10, email: cue("l4", "quick"), summ: cue("l4", "simple"), sort: cue("l4", "volume"), dev: cue("l4", "developers") }} out={L(5).sf - 2} />
    <ModelTag f={f} a={L(5).sf + 2} out={L(6).sf - 2} name="SONNET" line="Most efficient for simpler tasks" c={MC.sonnet} />
    <Examples f={f} kind="sonnet" cues={[cue("l5", "drafts"), cue("l5", "summaries"), cue("l5", "routine")]} out={L(6).sf - 2} />
    <QuoteBar f={f} items={[{ t: "Most efficient for simpler tasks", a: cue("l5", "efficient") }, { t: "suits lighter, well-scoped tasks", a: cue("l5", "well") }]} out={L(6).sf - 2} c={MC.sonnet} />
    <ModelTag f={f} a={L(6).sf + 2} out={L(7).sf - 2} name="OPUS" line="For complex work" c={MC.opus} />
    <Examples f={f} kind="opus" cues={[cue("l6", "ambiguity") - 14, cue("l6", "ambiguity") + 4, cue("l6", "fewer")]} out={L(7).sf - 2} />
    <QuoteBar f={f} items={[{ t: "we recommend starting with Opus.", a: cue("l6", "start") }, { t: "better at handling ambiguity", a: cue("l6", "ambiguity") }, { t: "often in fewer turns", a: cue("l6", "fewer") }]} out={L(7).sf - 2} c={MC.opus} />
    <FableCard f={f} cues={{ head: cue("l7", "plans") - 12, plans: cue("l7", "plans"), credits: cue("l7", "credits") }} out={L(8).sf - 4} />
    {f >= L(8).sf - 6 && f < LN("l8b").sf - 2 ? <LoopFlow f={f} cues={[cue("l8", "loop"), cue("l8", "model"), Math.round((cue("l8", "fits") + cue("l8", "check")) / 2), cue("l8", "result"), cue("l8", "misses")]} subs={[cue("l8", "sharpen"), cue("l8", "effort"), cue("l8", "capable")]} out={LN("l8b").sf - 2} /> : null}
    <EffortDial f={f} cues={{ head: cue("l8b", "effort"), low: cue("l8b", "low"), medium: cue("l8b", "medium"), stretch: cue("l8b", "stretch"), higher: cue("l8b", "higher"), faster: cue("l8b", "faster") }} out={L(9).sf - 2} />
    <div style={{ position: "absolute", inset: 0, zIndex: 66 }}><Big f={f} a={L(9).sf + 4} out={L(10).sf - 2} text="SWITCH ANY TIME" y={460} size={84} c={S5.amber} sub="CHANGES APPLY FROM THE NEXT RESPONSE" /></div>
    {f >= L(10).sf - 6 && f < L(12).sf - 2 ? <CheatSheet f={f} cues={[cue("l10", "haiku") - 4, cue("l10", "sonnet") - 4, cue("l10", "opus") - 4]} note={L(11).sf + 2} note2={cue("l11", "api")} out={L(12).sf - 2} /> : null}
    <Big f={f} a={cue("l12", "right") - 6} out={cue("l12", "next") - 2} text="THE RIGHT INTELLIGENCE" y={470} size={78} c={S5.ivory} />
    {f >= cue("l12", "next") - 4 && f < l13.sf - 2 ? (<Glass x={50} y={440} w={980} h={196} o={pr(f, cue("l12", "next") - 4, cue("l12", "next") + 8)}><div style={{ padding: "18px 34px" }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>NEXT · CLASS 03</div>
      <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 56, color: S5.ivory, lineHeight: 1.04 }}>HOW TO BRIEF CLAUDE PROPERLY</div></div></Glass>) : null}
    {f > l13.sf - 4 ? (<>
      <Glass x={50} y={440} w={980} h={150} o={pr(f, l13.sf, l13.sf + 12)}><div style={{ padding: "14px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS · CLASS 02 / 08</div>
        <div style={{ marginTop: 8, fontFamily: serif, fontWeight: 700, fontSize: 48, color: S5.ivory, lineHeight: 1.05 }}>WORK SMARTER. SPEND LESS.</div></div></Glass>
      <div style={{ position: "absolute", left: 40, right: 40, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66 }}>
        <div style={{ fontSize: 54, color: S5.emerald, letterSpacing: 2, opacity: pr(f, l13.sf, l13.sf + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>SAVE THIS CLASS</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, l13.sf + 18, l13.sf + 28), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l13.sf + 40, l13.sf + 50), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const show = pk === "M" || pk === "L" || (pk === "A" && f >= LN("l5").sf - 4); if (!show) return null;
  const o = pr(f, cam.a + 4, cam.a + 16) * (1 - pr(f, cam.b0 ?? 1e9, (cam.b0 ?? 1e9) + 6));
  return (<div style={{ position: "absolute", left: 36, top: pk === "L" ? 1300 : 1150, width: 330, zIndex: 70, opacity: o }}>
    <div style={{ width: 330, height: 330, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={330 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 22, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: academy.claude.com · code.claude.com · support.claude.com, read 2026-12-21 | Illustrations labelled | Unofficial · PREVIEW</div>;

/** Gentle parallax drift on the whole room (plates, screens and standing Dawoud together) so every hold keeps moving; 1.2% over-scale hides the edges. */
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%" }}>{children}</div>; };
export const Ep55: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep55-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip />
    <ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail55 f={f} />; };
export const Ep55QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1, ox = 480, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100, blur: 0 }}><Ep55 /></CamCtx.Provider>);

/* ============ cover (1080x1920) ============ */
export const Ep55Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-62} layout="none"><CamCtx.Provider value={{ pk: "B", s: 1.18, ox: 478, oy: 1180, a: -100, blur: 0 }}><AbsoluteFill><WorldBack /><Screens /><Lighting /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.95) 0%, rgba(8,13,28,.7) 40%, rgba(8,13,28,0) 60%, rgba(8,13,28,0) 78%, rgba(8,13,28,.9) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · 02</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 138, lineHeight: 1.0, color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 14 }}>PICK THE<br /><span style={{ color: MC.opus }}>RIGHT</span> MODEL</div></div>
    <div style={{ position: "absolute", inset: 0, zIndex: 70 }}><ModelChips f={100} a={0} out={1e9} y={640} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 100, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.ivory, letterSpacing: 4, zIndex: 70 }}>WORK SMARTER. SPEND LESS.</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Facts: official Anthropic pages, 2026-12-21 · Not an official Anthropic production</div>
  </AbsoluteFill>);
