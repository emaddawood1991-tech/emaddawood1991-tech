import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep54-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, mono, Official, HL, ScrChatLimit, ScrPrompts, ScrThree, Glass, Tag, LimitCard, Big, RetrySpiral, RuleBar, ClassRail } from "./graphics54";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 01 "STOP WASTING YOUR MONEY ON CLAUDE" (repo episode 54). PREVIEW.
 *  Engines: Blender plates (approved Style 1 office, reused unchanged from Ep34 lamp-fixed set), Remotion (rain + Downtown Dubai skyline clipped to the window glass,
 *  screens via homography, Dawoud 2D rig, graphics, captions). Real material: screenshot of support.claude.com (modified 2026-12-09). Recreated UI/prompts are labelled. */
export const EP54_FRAMES = TL.frames as number;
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
  { cam: "A wide dolly-in", a: 0, b: LN("l2").sf + 8, pk: "A", c0: { s: 1.0, ox: 540, oy: 1280 }, c1: { s: 1.42, ox: 530, oy: 1160 } },
  { cam: "E monitor", a: LN("l2").sf + 8, b: LN("l3").sf - 6, pk: "M", c0: { s: 1.0, ox: 540, oy: 960 }, c1: { s: 1.08, ox: 540, oy: 940 } },
  { cam: "C close push", a: LN("l3").sf - 6, b: LN("l4").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.62, ox: 476, oy: 1020 }, blur: 1.6 },
  { cam: "B medium", a: LN("l4").sf - 4, b: LN("l5").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { cam: "D three-quarter", a: LN("l5").sf - 4, b: LN("l8").sf - 4, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.1, ox: 560, oy: 1150 } },
  { cam: "A insert", a: LN("l8").sf - 4, b: LN("l10").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.22, ox: 300, oy: 1150 } },
  { cam: "E monitor", a: LN("l10").sf - 4, b: LN("l12").sf - 4, pk: "M", c0: { s: 1.08, ox: 540, oy: 940 }, c1: { s: 1.0, ox: 540, oy: 960 } },
  { cam: "C close", a: LN("l12").sf - 4, b: LN("l13").sf - 4, pk: "B", c0: { s: 1.5, ox: 476, oy: 1040 }, c1: { s: 1.75, ox: 476, oy: 1020 }, blur: 1.8 },
  { cam: "F laptop detail", a: LN("l13").sf - 4, b: LN("l14").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.12, ox: 540, oy: 1000 } },
  { cam: "G final wide (legs)", a: LN("l14").sf - 4, b: EP54_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number; blur: number; b0?: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const o = React.useContext(CamCtx); if (o) return o; const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["upgrade", "openPalm", 40], ["really", "point", 40]], l2: [["lists", "presentChart", 60], ["usage", "openPalm", 40]], l3: [["vague", "pinch", 30], ["retry", "explain", 44]],
  l4: [["rule", "point", 40], ["ten", "countThree", 44]], l5: [["ten", "countThree", 34], ["context", "openPalm", 40], ["good", "explain", 40]], l6: [["eighty", "presentChart", 56]],
  l7: [["last", "point", 40], ["yours", "thumbsUp", 40]], l8: [["difference", "explain", 40], ["vague", "pinch", 36]], l9: [["ten", "countThree", 30], ["question", "point", 36]],
  l10: [["planning", "openPalm", 40], ["batch", "explain", 40]], l11: [["project", "presentChart", 44]], l12: [["guarantee", "openPalm", 44], ["avoidable", "explain", 40]],
  l13: [["three", "countThree", 44]], l14: [["eight", "explain", 40], ["context", "openPalm", 44]], l15: [["follow", "point", 50]],
};
const MOOD: Record<string, Partial<ReturnType<typeof dawoudState>>> = {
  l1: { browIn: 0.25, smile: 0.1 }, l3: { browIn: 0.3, smile: -0.05 }, l4: { smile: 0.5 }, l12: { browIn: 0.25, smile: 0.05 }, l13: { smile: 0.55 }, l14: { smile: 0.8 }, l15: { smile: 0.9 },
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
  const f = useCurrentFrame(); const S = SEAT[pk]; const look = (f < LN("l1").sf + 40 || (f > LN("l8").sf - 8 && f < LN("l8").sf + 40)) ? -0.55 : 0;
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
const OFF1: [number, number, number] = [325, 600, 530], OFF2: [number, number, number] = [308, 1135, 545], OFF3: [number, number, number] = [312, 905, 600];
const monMode = (f: number): "chat" | "off1" | "prompts" | "off2" | "off3" => (f >= LN("l11").sf - 6 && f < LN("l12").sf - 4) ? "off3" : (f >= LN("l10").sf - 4 && f < LN("l11").sf - 6) ? "off2" : (f >= LN("l8").sf - 6 && f < LN("l10").sf - 4) ? "prompts" : (f >= LN("l2").sf + 4 && f < LN("l3").sf - 4) ? "off1" : "chat";
const ROW = [633, 664, 696, 727, 758, 789, 821, 852];
const MonInner: React.FC<{ f: number; m: ReturnType<typeof monMode> }> = ({ f, m }) => {
  if (m === "off1") { const w = ["message", "attachments", "chats", "tools", "model", "effort", "artifacts", "multi"]; const hl: HL[] = ROW.map((y, i) => ({ y: y - 15, h: 29, a: cue("l2", w[i]) - 3, c: i % 2 ? S5.cyan : S5.amber, w: [300, 300, 330, 380, 190, 160, 330, 530][i] })); return <Official f={f} view={OFF1} hl={hl} />; }
  if (m === "off2") { const hl: HL[] = [{ y: 1152, h: 24, x: 330, a: cue("l10", "batch") - 6, w: 530, c: S5.cyan }, { y: 1183, h: 24, a: cue("l10", "background") - 8, w: 470, c: S5.amber }, { y: 1220, h: 26, x: 318, a: cue("l10", "reduces") - 14, w: 520, c: S5.emerald }]; return <Official f={f} view={OFF2} hl={hl} />; }
  if (m === "off3") return <Official f={f} view={OFF3} hl={[{ y: 920, h: 26, x: 336, a: cue("l11", "cached") - 8, w: 570, c: S5.emerald }]} />;
  if (m === "prompts") return <ScrPrompts f={f} a={cue("l8", "write") - 4} b={cue("l9", "friendly") - 6} />;
  return <ScrChatLimit f={f} />;
};
const INSQ: P2[] = [[30, 470], [1050, 470], [1050, 1044], [30, 1044]];
const INSL: P2[] = [[90, 700], [990, 700], [990, 1266], [90, 1266]];
const insAt = (f: number, pk: PK) => {
  const win = (a: number, b: number) => pr(f, a, a + 16) * (1 - pr(f, b - 14, b));
  if (pk === "M" && f < LN("l5").sf) return win(LN("l2").sf + 8, LN("l3").sf - 6);
  if (pk === "A" && f >= LN("l8").sf - 4) return win(LN("l8").sf - 4, LN("l10").sf - 4);
  if (pk === "M" && f >= LN("l10").sf - 4) return win(LN("l10").sf - 4, LN("l12").sf - 4);
  return 0;
};
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")), ql = xf(mq(pk, "screen_lap")); const ins = insAt(f, pk); const on = pr(f, 0, 14);
  const lapIns = pk === "L" ? pr(f, cam.a, cam.a + 14) * (1 - pr(f, LN("l14").sf - 18, LN("l14").sf - 4)) : 0;
  const qIns = lerpQ(qm, INSQ, ins), qL = lerpQ(ql, INSL, lapIns * 0.92);
  const glow = m === "prompts" ? S5.emerald : m.startsWith("off") ? S5.amber : S5.cyan;
  const swap = pr(f, cam.a, cam.a + 6);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={glow} on={on} z={24} flat={ins > 0.98}><MonInner f={f} m={m} /></ScreenSurface>
    <ScreenSurface quad={qL} w={1500} h={955} glow={S5.cyan} on={on} z={23}><ScrThree f={f} cues={[cue("l13", "who"), cue("l13", "limits"), cue("l13", "good")]} /></ScreenSurface>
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
  return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><DawoudStanding walkFrom={cam.a + 4} /></div>); };
const Lighting: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const spill = m.startsWith("off") || m === "prompts" ? 0.16 : 0.07;
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 22% 68%, rgba(255,170,90,.14) 0%, rgba(255,170,90,0) 42%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,.10) 0%, rgba(80,140,255,0) 44%), radial-gradient(ellipse at 50% 62%, rgba(63,216,255,${spill}) 0%, rgba(63,216,255,0) 40%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,.55) 100%)" }} />
    {pk === "C" ? null : null}</>); };

/* ============ captions + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l15").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 58, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => {
  const f = useCurrentFrame(); const l1 = LN("l1"), l2 = LN("l2"), l3 = LN("l3"), l4 = LN("l4"), l5 = LN("l5"), l7 = LN("l7"), l12 = LN("l12"), l14 = LN("l14"), l15 = LN("l15");
  return (<>
    <LimitCard f={f} out={l2.sf + 10} />
    <Big f={f} a={l1.sf + 74} out={l2.sf + 8} text="WHAT USES IT UP?" y={800} size={70} c={S5.amber} />
    {f >= l3.sf - 6 && f < l4.sf ? <RetrySpiral f={f} cues={[cue("l3", "vague"), cue("l3", "so-so"), cue("l3", "no"), cue("l3", "try"), cue("l3", "uses")]} out={l4.sf} /> : null}
    <Big f={f} a={l4.sf + 20} out={l5.sf - 2} text="10 · 80 · 10" y={470} size={150} c={S5.ivory} sub="A FRAMING FROM IMAN GADZHI'S CLAUDE VIDEO" />
    {f >= l5.sf - 4 && f < LN("l8").sf - 6 ? <RuleBar f={f} cues={[cue("l5", "ten"), cue("l6", "eighty"), cue("l7", "ten")]} out={LN("l8").sf - 6} /> : null}
    <Big f={f} a={l12.sf + cue("l12", "no") - l12.sf} out={l12.ef + 6} text="NO GUARANTEES" y={470} size={92} c={S5.red} sub="PLAN · MODEL · HEAVY TASKS STILL MATTER" />
    {f > l14.sf - 4 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, l14.sf, l14.sf + 12)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS · CLASS 01 / 08</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 46, color: S5.ivory, lineHeight: 1.06 }}>NEXT: 3 WAYS TO GIVE CLAUDE CONTEXT</div></div></Glass>
      <div style={{ position: "absolute", left: 40, right: 40, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66 }}>
        <div style={{ fontSize: 54, color: S5.emerald, letterSpacing: 2, opacity: pr(f, l15.sf, l15.sf + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>SAVE THIS CLASS</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, l15.sf + 24, l15.sf + 34), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l15.sf + 50, l15.sf + 60), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}
    {f >= l7.ef + 4 && f < LN("l8").sf ? null : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const show = pk === "M" || pk === "L" || (pk === "A" && f >= LN("l8").sf - 4); if (!show) return null;
  const o = pr(f, cam.a + 4, cam.a + 16) * (1 - pr(f, cam.b0 ?? 1e9, (cam.b0 ?? 1e9) + 6));
  return (<div style={{ position: "absolute", left: 36, top: 1150, width: 330, zIndex: 70, opacity: o }}>
    <div style={{ width: 330, height: 330, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={330 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 22, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Idea: 10-80-10 · Iman Gadzhi | Facts: support.claude.com, 2026-12-21 | Unofficial · PREVIEW</div>;

export const Ep54: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep54-mix.wav")} />
    <WorldBack /><Screens /><StandingFront /><Lighting />
    <Over /><DawoudPip />
    <ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail f={f} n={1} />; };
export const Ep54QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1, ox = 480, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100, blur: 0 }}><Ep54 /></CamCtx.Provider>);

/* ============ cover (1080x1920) ============ */
export const Ep54Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-62} layout="none"><CamCtx.Provider value={{ pk: "B", s: 1.18, ox: 478, oy: 1180, a: -100, blur: 0 }}><AbsoluteFill><WorldBack /><Screens /><Lighting /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.95) 0%, rgba(8,13,28,.65) 34%, rgba(8,13,28,0) 56%, rgba(8,13,28,0) 76%, rgba(8,13,28,.9) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · 01</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 142, lineHeight: 1.0, color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 16 }}>STOP<br />WASTING<br /><span style={{ color: S5.red }}>YOUR LIMIT</span></div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 100, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: S5.ivory, letterSpacing: 4, zIndex: 70 }}>WORK SMARTER. SPEND LESS.</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Idea credit: Iman Gadzhi · Not an official Anthropic production</div>
  </AbsoluteFill>);
