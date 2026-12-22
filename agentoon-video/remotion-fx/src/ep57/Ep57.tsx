import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep57-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { ScreenSurface, lerpQ, pr, P2 } from "../ep31/screens";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt } from "../style4/dawoud/visemes";
import { S5, serif, sans, Glass, Big, P4, A57, LG, OfficialY, PathBar, Banner, Pile, Network, Steps3, DirPanel, DemoFlow, PermPanel, UseCases, Mcp3D, Shield, ScrPrompt57, ScrConnIdle, ClassRail57 } from "../ep57/graphics57";

/** STYLE 5 · THE DAWOUD MASTERCLASS · CLASS 04 "STOP USING CLAUDE WITHOUT CONNECTORS" (repo episode 57). PREVIEW.
 *  Engines: Blender plates (approved Style 1 office, Ep34 lamp-fixed set, unchanged), Remotion (rain + Downtown Dubai skyline in the glass, screens via homography, Dawoud 2D rig, graphics, captions).
 *  Real material: crops of three official help articles and of the public claude.ai/directory connector pages (support.claude.com / claude.ai, read 2026-12-22). A logged-in claude.ai session was not
 *  available, so connecting, the Drive demo and its response are NOT shown as recordings; recreated screens, illustrations and example prompts are labelled. */
export const EP57_FRAMES = TL.frames as number;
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
const SW = cue("l3", "click", 1) - 4, TRUST = cue("l7", "only", 0) - 6;
const SEGS: Seg[] = [
  { cam: "C close push (hook)", a: 0, b: LN("l2").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1250 }, c1: { s: 1.6, ox: 476, oy: 1020 }, blur: 1.2 },
  { cam: "A wide pull-back (the network)", a: LN("l2").sf - 4, b: LN("l3").sf - 4, pk: "A", c0: { s: 1.46, ox: 530, oy: 1160 }, c1: { s: 1.0, ox: 540, oy: 1280 } },
  { cam: "E monitor (connect steps)", a: LN("l3").sf - 4, b: LN("l3b").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 960 }, c1: { s: 1.1, ox: 540, oy: 940 } },
  { cam: "A insert (use it per chat)", a: LN("l3b").sf - 4, b: LN("l4").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.2, ox: 300, oy: 1150 } },
  { cam: "F laptop detail (the prompt)", a: LN("l4").sf - 4, b: LN("l4b").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.12, ox: 540, oy: 1000 } },
  { cam: "A insert (what it may change)", a: LN("l4b").sf - 4, b: LN("l5").sf - 4, pk: "A", c0: { s: 1.2, ox: 300, oy: 1150 }, c1: { s: 1.0, ox: 300, oy: 1150 } },
  { cam: "B medium (use cases)", a: LN("l5").sf - 4, b: LN("l6").sf - 4, pk: "B", c0: { s: 1.02, ox: 480, oy: 1300 }, c1: { s: 1.16, ox: 480, oy: 1250 } },
  { cam: "E monitor (custom connector)", a: LN("l6").sf - 4, b: LN("l6b").sf - 4, pk: "M", c0: { s: 1.08, ox: 540, oy: 940 }, c1: { s: 1.0, ox: 540, oy: 960 } },
  { cam: "B medium (MCP diagram)", a: LN("l6b").sf - 4, b: LN("l7").sf - 4, pk: "B", c0: { s: 1.04, ox: 480, oy: 1300 }, c1: { s: 1.22, ox: 478, oy: 1230 } },
  { cam: "A insert (security)", a: LN("l7").sf - 4, b: LN("l8").sf - 4, pk: "A", c0: { s: 1.0, ox: 300, oy: 1150 }, c1: { s: 1.2, ox: 300, oy: 1150 } },
  { cam: "G final wide (legs)", a: LN("l8").sf - 4, b: EP57_FRAMES + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.06, ox: 560, oy: 1150 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number; blur: number; b0?: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const o = React.useContext(CamCtx); if (o) return o; const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a, b0: g.b, blur: g.blur ?? 0 }; };

/* ============ Dawoud (permanent Style 4 2D rig, teacher in Style 5) ============ */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["copying", "explain", 44], ["smarter", "openPalm", 40], ["directly", "point", 40]], l2: [["connectors", "point", 34], ["drive", "presentChart", 34], ["permissions", "openPalm", 40]], l3: [["open", "point", 36], ["manage", "explain", 40], ["connect", "openPalm", 40]],
  l3b: [["switch", "point", 40]], l4: [["ask", "explain", 40], ["objectives", "countThree", 50], ["modify", "openPalm", 40]], l4b: [["only", "point", 40]], l5: [["gmail", "point", 34], ["unread", "explain", 30], ["start", "openPalm", 40]],
  l6: [["custom", "explain", 40], ["mcp", "point", 40], ["remote", "openPalm", 40]], l6b: [["cloud", "explain", 40], ["free", "point", 40]], l7: [["remember", "point", 30], ["asks", "openPalm", 40], ["trust", "explain", 40], ["check", "point", 44]],
  l8: [["class", "point", 30], ["follow", "point", 50]],
};
const MOOD: Record<string, Partial<ReturnType<typeof dawoudState>>> = {
  l1: { browIn: 0.35, smile: -0.12 }, l2: { smile: 0.4 }, l3: { smile: 0.5 }, l4: { smile: 0.6 }, l7: { browIn: 0.2, smile: 0.05 }, l8: { smile: 0.9 },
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
type MM = "idle" | "chat" | "connect" | "use" | "custom" | "perm" | "approve" | "trust";
const monMode = (f: number): MM => f >= TRUST && f < LN("l8").sf - 4 ? "trust" : f >= LN("l7").sf - 4 && f < TRUST ? "approve" : f >= LN("l6").sf - 4 && f < LN("l6b").sf - 4 ? "custom" : f >= LN("l4b").sf - 4 && f < LN("l5").sf - 4 ? "perm"
  : f >= LN("l3b").sf - 4 && f < LN("l4").sf - 4 ? "use" : f >= SW && f < LN("l3b").sf - 4 ? "connect" : f >= LN("l3").sf - 4 && f < SW ? "chat" : "idle";
const SH = "support.claude.com";
const MonInner: React.FC<{ f: number; m: MM }> = ({ f, m }) => {
  const art = (src: string, ox: number, oy: number, cw: number, ch: number, view: [number, number, number], hl: any[], l2: string) => <OfficialY f={f} src={A57(src)} ox={ox} oy={oy} cw={cw} ch={ch} view={view} hl={hl} l1={"REAL SCREENSHOT · " + SH} l2={l2} />;
  const CN = "Use connectors to extend Claude · updated this week", GW = "Use Google Workspace connectors · updated this week", MS = "Custom connectors using remote MCP · updated this week";
  if (m === "chat") return art("art-conn-a.png", 300, 1300, 700, 830, [324, 1330, 660], [{ y: 1378, h: 24, a: cue("l3", "plus") - 4, c: P4.flow }, { y: 1409, h: 24, a: cue("l3", "hover") - 4, c: S5.amber }, { y: 1440, h: 24, a: cue("l3", "manage") - 4, c: P4.hub }, { y: 1472, h: 24, a: SW + 6, c: P4.ok }], CN);
  if (m === "connect") return art("art-conn-a.png", 300, 1300, 700, 830, [324, 1930, 660], [{ y: 2024, h: 24, a: cue("l3", "connect", 3) - 4, c: P4.flow }, { y: 2055, h: 24, a: cue("l3", "authorization") - 6, c: S5.amber }], CN);
  if (m === "use") return art("art-conn-c.png", 300, 4940, 700, 320, [324, 4960, 660], [{ y: 5139, h: 26, a: cue("l3b", "hover") - 4, c: S5.amber }, { y: 5170, h: 50, a: cue("l3b", "switch") - 4, c: P4.ok }], CN);
  if (m === "custom") return art("art-conn-d.png", 300, 6240, 700, 550, [324, 6290, 660], [{ y: 6335, h: 24, a: cue("l6", "add") - 4, c: P4.flow }, { y: 6366, h: 24, a: cue("l6", "custom", 1) - 4, c: S5.amber }, { y: 6429, h: 24, a: cue("l6", "remote") - 4, c: P4.hub }, { y: 6460, h: 48, a: cue("l6", "sign") - 4, c: P4.ok }], CN);
  if (m === "perm") return art("art-gws-drive.png", 300, 1325, 700, 205, [324, 1337, 660], [{ y: 1397, h: 112, a: cue("l4b", "only") - 8, c: S5.amber }], GW);
  if (m === "approve") return art("art-gws-cite.png", 300, 2190, 700, 320, [324, 2200, 660], [{ y: 2262, h: 52, a: cue("l7", "asks") - 6, c: P4.flow }, { y: 2446, h: 58, a: cue("l7", "check") - 6, c: P4.ok }], GW);
  if (m === "trust") return art("art-mcp-sec.png", 300, 5820, 700, 340, [324, 5830, 660], [{ y: 5846, h: 48, a: cue("l7", "only") - 4, c: P4.violet }, { y: 5901, h: 92, a: cue("l7", "review") - 4, c: S5.amber }, { y: 6001, h: 92, a: cue("l7", "check") - 8, c: P4.warn }], MS);
  return <div style={{ position: "absolute", inset: 0, background: "#FAFAF8" }}><Img src={staticFile(A57("dir-home.png"))} style={{ position: "absolute", left: -10, top: -12, width: 1620, height: 870 }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "rgba(10,17,36,.94)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", fontFamily: sans, fontWeight: 800, fontSize: 25, color: S5.ivory }}><span style={{ color: S5.emerald }}>REAL SCREENSHOT · claude.ai/directory</span><span style={{ color: S5.dim }}>logged out · 2026-12-22</span></div></div>;
};
const INSQ: P2[] = [[30, 470], [1050, 470], [1050, 1044], [30, 1044]];
const INSL: P2[] = [[90, 700], [990, 700], [990, 1266], [90, 1266]];
const insAt = (f: number, pk: PK) => {
  const win = (a: number, b: number) => pr(f, a, a + 16) * (1 - pr(f, b - 14, b));
  if (pk === "M") return Math.max(win(LN("l3").sf - 4, LN("l3b").sf - 4), win(LN("l6").sf - 4, LN("l6b").sf - 4));
  if (pk === "A") return Math.max(win(LN("l3b").sf - 4, LN("l4").sf - 4), win(LN("l4b").sf - 4, LN("l5").sf - 4), win(LN("l7").sf - 4, LN("l8").sf - 4));
  return 0;
};
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const m = monMode(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")), ql = xf(mq(pk, "screen_lap")); const ins = insAt(f, pk); const on = pr(f, 0, 14);
  const lapIns = pk === "L" ? pr(f, cam.a, cam.a + 14) * (1 - pr(f, LN("l4b").sf - 18, LN("l4b").sf - 4)) : 0;
  const qIns = lerpQ(qm, INSQ, ins), qL = lerpQ(ql, INSL, lapIns * 0.92);
  const glow = m === "perm" || m === "approve" ? S5.amber : m === "trust" ? P4.violet : m === "idle" ? S5.cyan : P4.flow;
  const swap = pr(f, cam.a, cam.a + 6); const lapPrompt = f >= LN("l4").sf - 4 && f < LN("l4b").sf + 20;
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={glow} on={on} z={24} flat={ins > 0.98}><MonInner f={f} m={m} /></ScreenSurface>
    <ScreenSurface quad={qL} w={1500} h={955} glow={S5.cyan} on={on} z={23}>{lapPrompt ? <ScrPrompt57 f={f} a={cue("l4", "find")} /> : <ScrConnIdle f={f} />}</ScreenSurface>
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
const Lighting: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); const m = monMode(f);
  const spill = m !== "idle" ? 0.16 : 0.07;
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 22% 68%, rgba(255,170,90,.14) 0%, rgba(255,170,90,0) 42%), radial-gradient(ellipse at 82% 32%, rgba(80,140,255,.10) 0%, rgba(80,140,255,0) 44%), radial-gradient(ellipse at 50% 62%, rgba(63,216,255,${spill}) 0%, rgba(63,216,255,0) 40%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,.55) 100%)" }} />
    {cam.pk === "C" ? null : null}</>); };

/* ============ captions + overlays ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l8").ef + 12) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 192, height: 190, borderRadius: 28, background: "rgba(8,13,28,.9)", border: `1.5px solid ${S5.line}`, zIndex: 95, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 58, color: "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1;
        return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? S5.amber : "transparent", color: act ? "#1a1204" : chunk + q < lw ? "#fff" : "rgba(255,255,255,.72)", transform: `scale(${act ? 0.94 + 0.06 * p : 1})` }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => {
  const f = useCurrentFrame(); const L = (id: string) => LN(id); const l8 = L("l8"); const cl = cue("l8", "class");
  return (<>
    <Pile f={f} cues={[cue("l1", "emails"), cue("l1", "documents"), cue("l1", "claude"), cue("l1", "smarter"), cue("l1", "connect")]} snap={cue("l1", "connect") - 2} out={L("l2").sf + 6} />
    <Big f={f} a={cue("l1", "copying")} out={L("l2").sf + 6} text="STOP COPYING AND PASTING" y={772} size={50} c={S5.amber} />
    <PathBar f={f} a={cue("l2", "connectors") - 8} out={L("l3").sf - 2} parts={["CLASS 03 ✓", "TODAY: CONNECTORS"]} c={S5.ivory} />
    <Network f={f} cues={[cue("l2", "drive"), cue("l2", "gmail"), cue("l2", "calendar"), cue("l2", "slack"), cue("l2", "notion")]} hub={cue("l2", "connectors")} perm={cue("l2", "permissions")} out={L("l3").sf - 2} />
    <PathBar f={f} a={L("l3").sf + 2} out={SW} parts={["+", "Connectors", "Manage connectors"]} c={P4.flow} />
    <PathBar f={f} a={SW + 2} out={L("l3b").sf - 2} parts={["+ next to Connectors", "Google Drive", "Connect"]} c={P4.hub} />
    <DirPanel f={f} a={SW + 10} out={L("l3b").sf - 2} />
    <Steps3 f={f} a={L("l3").sf + 6} t2={cue("l3", "follow")} t3={L("l3b").sf + 4} out={L("l4").sf - 2} />
    <PathBar f={f} a={L("l3b").sf + 2} out={L("l4").sf - 2} parts={["+", "Connectors", "Drive: ON"]} c={P4.ok} />
    <DemoFlow f={f} find={cue("l4", "find")} slots={[cue("l4", "objectives"), cue("l4", "deadlines"), cue("l4", "deliverables")]} src={cue("l4", "link")} out={L("l4b").sf - 2} />
    <Banner f={f} a={cue("l4", "cited") - 4} out={L("l4b").sf - 2} text="CHECK THE CITED SOURCE" c={P4.ok} y={1056} />
    <PermPanel f={f} cues={[cue("l4b", "search"), cue("l4b", "only"), cue("l4b", "anything")]} out={L("l5").sf - 2} />
    <Banner f={f} a={L("l4b").sf + 6} out={L("l5").sf - 2} text="YOUR ORIGINALS STAY IN YOUR HANDS" c={S5.amber} />
    <UseCases f={f} cues={[cue("l5", "gmail"), cue("l5", "calendar"), cue("l5", "slack")]} out={L("l6").sf - 2} />
    <Banner f={f} a={cue("l5", "start")} out={L("l6").sf - 2} text="START WITH THE APPS YOU USE" c={P4.ok} y={796} />
    <PathBar f={f} a={L("l6").sf + 2} out={L("l6b").sf - 2} parts={["Add", "Custom", "Web", "MCP server URL"]} c={P4.hub} />
    <Banner f={f} a={cue("l6", "custom")} out={L("l6b").sf - 2} text="NOT LISTED? ADD A CUSTOM CONNECTOR" c={P4.hub} />
    <Mcp3D f={f} cues={[cue("l6b", "custom"), cue("l6b", "anthropic"), cue("l6b", "public"), cue("l6b", "public") + 6, cue("l6b", "account"), cue("l6b", "free")]} out={L("l7").sf - 2} />
    <Shield f={f} cues={[cue("l7", "review"), cue("l7", "asks"), cue("l7", "trust"), cue("l7", "check")]} out={L("l8").sf - 2} />
    {f > cl - 6 ? (<>
      <Glass x={50} y={440} w={980} h={176} o={pr(f, cl - 4, cl + 8)}><div style={{ padding: "16px 34px" }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: S5.amber }}>CLAUDE MASTERCLASS · CLASS 04 / 08</div>
        <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 700, fontSize: 44, color: S5.ivory, lineHeight: 1.06 }}>NEXT: CONVERSATIONS → WORKFLOWS</div></div></Glass>
      <div style={{ position: "absolute", left: 40, right: 40, top: 626, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 66 }}>
        <div style={{ fontSize: 54, color: S5.emerald, letterSpacing: 2, opacity: pr(f, cl + 10, cl + 20), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>SAVE THIS CLASS</div>
        <div style={{ marginTop: 10, fontSize: 52, color: S5.amber, opacity: pr(f, cue("l8", "follow"), cue("l8", "follow") + 10), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @agentoon.ai</div>
        <div style={{ marginTop: 8, fontSize: 30, color: S5.ivory, letterSpacing: 2, opacity: pr(f, l8.ef - 10, l8.ef + 4), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div></>) : null}</>);
};
const DawoudPip: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk as PK; const show = pk === "L" || insAt(f, pk) > 0.02; if (!show) return null;
  const o = pr(f, cam.a + 4, cam.a + 16) * (1 - pr(f, cam.b0 ?? 1e9, (cam.b0 ?? 1e9) + 6));
  return (<div style={{ position: "absolute", left: 36, top: pk === "L" ? 1300 : 1150, width: 330, zIndex: 70, opacity: o }}>
    <div style={{ width: 330, height: 330, borderRadius: "50%", overflow: "hidden", border: `4px solid ${S5.amber}`, background: "radial-gradient(circle at 50% 35%, #3a4666, #121a30)", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
      <Dawoud p={dPose(f, -0.35)} view={[60, 6, 280, 290]} px={330 / 290} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ textAlign: "center", marginTop: 8, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: S5.amber }}>DAWOUD</div></div>);
};
const Foot: React.FC = () => <div style={{ position: "absolute", left: 24, right: 24, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 22, color: "rgba(246,241,231,.78)", zIndex: 96 }}>Facts: support.claude.com + claude.ai/directory, read 2026-12-22 | Recreated screens, illustrations and example prompts labelled | Unofficial · PREVIEW</div>;

/** Gentle parallax drift on the whole room (plates, screens and standing Dawoud together) so every hold keeps moving; 1.2% over-scale hides the edges. */
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 6}px, ${Math.cos(f / 67) * 4}px) scale(${1.012 + 0.004 * Math.sin(f / 95)})`, transformOrigin: "50% 58%" }}>{children}</div>; };
export const Ep57: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Audio src={staticFile("audio/ep57-mix.wav")} />
    <Drift><WorldBack /><Screens /><StandingFront /></Drift><Lighting />
    <Over /><DawoudPip />
    <ClassRailF /><Caps /><Foot />
  </AbsoluteFill>
);
const ClassRailF: React.FC = () => { const f = useCurrentFrame(); return <ClassRail57 f={f} />; };
export const Ep57QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1, ox = 480, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100, blur: 0 }}><Ep57 /></CamCtx.Provider>);

/* ============ cover (1080x1920) ============ */
export const Ep57Cover: React.FC = () => (
  <AbsoluteFill style={{ background: S5.navy }}>
    <Sequence from={-62} layout="none"><CamCtx.Provider value={{ pk: "B", s: 1.18, ox: 478, oy: 1180, a: -100, blur: 0 }}><AbsoluteFill><WorldBack /><Screens /><Lighting /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,28,.95) 0%, rgba(8,13,28,.7) 42%, rgba(8,13,28,0) 62%, rgba(8,13,28,0) 78%, rgba(8,13,28,.9) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 80, fontFamily: sans, fontWeight: 900, fontSize: 34, color: S5.ivory, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", zIndex: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: S5.amber, letterSpacing: 8 }}>CLAUDE MASTERCLASS · 04</div>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 74, lineHeight: 1.04, whiteSpace: "nowrap", color: S5.ivory, textShadow: "0 8px 0 rgba(0,0,0,.55)", marginTop: 14 }}>STOP USING CLAUDE<br /><span style={{ color: P4.flow, fontSize: 130 }}>WITHOUT</span><br /><span style={{ color: P4.hub, fontSize: 112 }}>CONNECTORS</span></div></div>
    <div style={{ position: "absolute", inset: 0, zIndex: 70, transform: "translateY(96px)" }}><Network f={200} cues={[0, 0, 0, 0, 0]} hub={0} perm={9999} out={1e9} /></div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 46, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(246,241,231,.7)", zIndex: 70 }}>The Dawoud Masterclass · 8 classes · Facts: official Claude help pages, 2026-12-22 · Not an official Anthropic production</div>
  </AbsoluteFill>);
