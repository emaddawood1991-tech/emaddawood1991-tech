import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep35-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { K, sans, pr, ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { ScrBA, ScrFlow, ScrShot, ScrRec, ScrChecks, ScrCta, LapTerm, LapDiff, LapShot } from "./screens35";

/** Episode 35 (Style 1 · Episode 07): STOP BUILDING GENERIC AI WEBSITES. PREVIEW. Engines: Blender 5.3 office plates (reused from Ep34 plates_fix incl. corrected lamp + rain), Remotion (everything else). */
export const EP35_FRAMES = TL.frames as number;
type Ln = { id: string; who: "A" | "C"; scene: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; who: "A" | "C"; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const POP = { damping: 13, stiffness: 150, mass: 0.8 };
const useSp = (a: number, cfg = POP) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - a, fps, config: cfg }); };
const lipAt = (lip: { fps: number; a: number[] }, f: number) => { const t = (f / 30) * lip.fps; const i = Math.floor(t); const a = lip.a[i] ?? 0, b = lip.a[i + 1] ?? a; return a + (b - a) * (t - i); };
const LA = TL.lipA as { fps: number; a: number[] }, LC = TL.lipC as { fps: number; a: number[] };

/* ============ plates ============ */
type PK = "A" | "B" | "C" | "M" | "L";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door", M: "S_M_monitor", L: "S_L_laptop" };
const PL: Record<PK, { img: string; fg: string; robot: { cx: number; top: number; w: number }; claude: { xr: [number, number]; feet: number; size: number } }> = {
  A: { img: "ep34/plates_fix/S_A_wide.png", fg: "ep34/plates_fix/S_A_wide_fg.png", robot: { cx: 540, top: 994, w: 270 }, claude: { xr: [380, 745], feet: 1272, size: 147 } },
  B: { img: "ep34/plates_fix/S_B_medium.png", fg: "ep34/plates_fix/S_B_medium_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [600, 756], feet: 1404, size: 265 } },
  C: { img: "ep34/plates_fix/S_C_door.png", fg: "ep34/plates_fix/S_C_door_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [560, 735], feet: 1062, size: 118 } },
  M: { img: "ep34/plates_fix/S_M_monitor.png", fg: "ep34/plates_fix/S_M_monitor_fg.png", robot: { cx: 0, top: 0, w: 0 }, claude: { xr: [790, 790], feet: 1640, size: 430 } },
  L: { img: "ep34/plates_fix/S_L_laptop.png", fg: "ep34/plates_fix/S_L_laptop_fg.png", robot: { cx: 0, top: 0, w: 0 }, claude: { xr: [830, 830], feet: 1700, size: 460 } },
};
/** Rain outside the window (visual only). Switch off with RAIN_ENABLED=false; masks come from the Blender window-glass pass (plates_fix/*_glass.png). */
const RAIN_ENABLED = true;
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
  M: { mask: "ep34/plates_fix/S_M_monitor_glass.png", scale: 2.76, seed: 41, box: { x: 323, y: 0, w: 757, h: 980 } },
  L: { mask: "ep34/plates_fix/S_L_laptop_glass.png", scale: 2.94, seed: 53, box: { x: 0, y: 0, w: 1080, h: 787 } },
};
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam };
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];
const ctr = (pk: PK, n: "screen_mon" | "screen_lap") => { const q = mq(pk, n); return { x: q.reduce((s, p) => s + p[0], 0) / 4, y: q.reduce((s, p) => s + p[1], 0) / 4 }; };
const MA = ctr("A", "screen_mon"); const mon = (pk: PK) => ctr(pk, "screen_mon"); void mon;
const EV_END = EP35_FRAMES;
const Z = (dx = 0, dy = 0, s = 2.6) => ({ s, ox: MA.x + dx, oy: MA.y + dy });
const L = (id: string) => LN(id).sf;
const SEGS: Seg[] = [
  { a: 0, b: 70, pk: "M", c0: { s: 1.0, ox: 400, oy: 900 }, c1: { s: 1.18, ox: 330, oy: 860 } },
  { a: 70, b: L("l02") - 2, pk: "A", c0: { s: 2.4, ox: MA.x, oy: MA.y + 60 }, c1: { s: 1.7, ox: 450, oy: 1250 } },
  { a: L("l02") - 2, b: L("l02b") - 2, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: L("l02b") - 2, b: L("l03") - 6, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l03") - 6, b: L("l04") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l04") - 4, b: L("l05") - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: L("l05") - 4, b: L("l06") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l06") - 4, b: L("l07") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l07") - 4, b: L("l07b") - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1250 }, c1: { s: 1.15, ox: 480, oy: 1230 } },
  { a: L("l07b") - 4, b: L("l08") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l08") - 4, b: L("l09") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l09") - 4, b: L("l10") - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: L("l10") - 4, b: L("l11") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l11") - 4, b: L("l11b") - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: L("l11b") - 4, b: L("l12b") - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: L("l12b") - 4, b: L("l13") - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1280 }, c1: { s: 1.15, ox: 480, oy: 1240 } },
  { a: L("l13") - 4, b: EV_END + 10, pk: "C", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.1, ox: 560, oy: 1100 } },
];
/** QC only: lets a still be rendered from a fixed camera (Ep35QC). With no override the video uses the original camAt(f) untouched. */
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number }>(null);
const useCam = (f: number) => { const o = React.useContext(CamCtx); return o ?? camAt(f); };
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };

/* ============ robot ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 3; alt++; } });
  g.push({ type: "point", from: LN("l01").sf + 74, to: LN("l01").ef + 14, hand: "R", angle: -62 });
  g.push({ type: "point", from: LN("l07").sf + 4, to: LN("l07").ef, hand: "R", angle: -58 });
  g.push({ type: "both", from: LN("l12b").sf + 10, to: LN("l12b").ef - 4, hand: "L" });
  return g;
})();
const rp = (f: number, standing = false) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: standing ? [{ type: "present", from: LN("l13").sf, to: LN("l13").ef, hand: "R" }, { type: "explain", from: LN("l14").sf, to: LN("l14").sf + 70 }, { type: "invite", from: LN("l14").sf + 74, to: LN("l14").ef + 40 }] : RGEST, walks: [], seed: 57 });
  const inW = (a: number, b: number) => f >= a && f <= b; const wob = Math.sin(f / 3);
  if (!standing) {
    if (f < 66) { const t = f / 30; p.armL = 28 + 7 * Math.sin(t * 14); p.armR = -(28 + 7 * Math.sin(t * 14 + 2)); p.lookX = -10; p.lookY = 3; p.mouth = "flat"; }
    if (inW(66, LN("l01").sf + 70)) { p.armL = 125 + 8 * wob; p.armR = -(125 + 8 * wob); p.extL = p.extR = 1.1; p.mouth = "worry"; p.lookX = -10; p.head = 6 * Math.sin(f / 5); }
    if (inW(LN("l01").sf + 70, LN("l01").ef)) { p.lookX = 8; p.mouth = "open"; }
    for (const id of ["l02", "l02b", "l03", "l05", "l06", "l07b", "l08", "l10", "l11", "l11b", "l12", "l13b"]) if (inW(LN(id).sf, LN(id).ef + 6)) { p.lookX = 9; p.mouth = "open"; }
    for (const id of ["l04", "l07", "l09", "l12b"]) if (inW(LN(id).sf, LN(id).ef)) p.lookX = -12;
    if (inW(LN("l12b").sf, LN("l12b").ef + 30)) p.happy = true;
    if (inW(LN("l02").sf, LN("l02").ef)) p.mouth = "worry";
  } else { p.lookX = 0; p.lookY = 0; p.happy = true; }
  return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  const lean = ((f >= LN("l01").sf && f <= LN("l01").ef) || (f >= LN("l12b").sf && f <= LN("l12b").ef) ? 4 : 0) + Math.sin(f / 40) * 0.6;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transform: `rotate(${lean}deg)`, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f, true); const rw = 344; const x = 400, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude ============ */
const CLIP_N: Record<string, number> = {  IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, IDLE_detective: 60, TALK_detective: 30, LISTEN_detective: 60, POINT_detective: 36, THINK_detective: 60, WALK_detective: 36, IDLE_headphones: 60, TALK_headphones: 30, LISTEN_headphones: 60, POINT_headphones: 36, WALK_headphones: 36, TALK_lightbulb: 30, IDLE_laptop: 60, TALK_laptop: 30, WALK_laptop: 36 };
const accAt = (f: number) => (f < L("l02") - 8 ? "none" : f < L("l03") - 8 ? "lightbulb" : f < L("l06") - 8 ? "detective" : f < L("l09") - 8 ? "laptop" : f < L("l12") - 8 ? "headphones" : "none");
const UK: [number, number][] = [[0, 0], [LN("l01").ef - 24, 0], [LN("l02").sf + 12, 0.9], [LN("l04").ef, 0.9], [LN("l05").sf, 0.55], [LN("l07b").sf, 0.55], [LN("l08").sf, 0.8], [LN("l11").sf, 0.8], [LN("l12").sf + 10, 0.4], [LN("l13").sf, 0.4], [LN("l13b").sf - 8, 0.9], [9999, 0.95]];
const uAt = (f: number) => { for (let i = 0; i < UK.length - 1; i++) { const [a, ua] = UK[i], [b, ub] = UK[i + 1]; if (f >= a && f <= b) return ua + (ub - ua) * E((f - a) / Math.max(1, b - a)); } return 0.95; };
const walking = (f: number) => UK.some((k, i) => i < UK.length - 1 && f >= k[0] && f <= UK[i + 1][0] && UK[i + 1][1] !== k[1] && UK[i + 1][0] - k[0] > 8);
const POINTS: [number, number][] = [[LN("l02b").ef - 10, LN("l02b").ef + 30], [LN("l03").sf + 100, LN("l03").sf + 136], [LN("l05").sf + 50, LN("l05").sf + 86], [LN("l06").sf + 60, LN("l06").sf + 96], [LN("l08").sf + 90, LN("l08").sf + 126], [LN("l10").sf + 20, LN("l10").sf + 56], [LN("l11").sf + 70, LN("l11").sf + 106]];
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= L("l13b") - 6) return talk ? loop("TALK_none", f) : f > LN("l13b").ef ? once("CELEBRATE_none", f - (LN("l13b").ef + 4)) : loop("IDLE_none", f);
  const pw = POINTS.find(([a, b]) => f >= a && f <= b); if (pw && !talk) return once(T("POINT"), f - pw[0]);
  if (!speaking && walking(f)) return loop(T("WALK"), f);
  if (talk) return loop(T("TALK"), f);
  if (f < L("l02") - 2) return loop("IDLE_none", f);
  return loop(has(`LISTEN_${acc}`) ? `LISTEN_${acc}` : T("IDLE"), f);
};
const ClaudeLayer: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].claude; const c = claudeFrame(f); const u = uAt(f); const x = P.xr[0] + (P.xr[1] - P.xr[0]) * u; const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: x - P.size / 2, top: P.feet - 0.81 * P.size, width: P.size, height: P.size, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 30 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: P.size, height: P.size, display: "block" }} /></div>);
};

/* ============ screens: modes, inserts ============ */
const cueW = (id: string, word: string) => cue(id, word);
const M0 = { ba: 0, flow: L("l02b") - 6, taste: L("l03") - 6, imp: L("l05") - 6, vgl: L("l06") - 6, ba2: L("l07b") - 6, c21: L("l08") - 6, shd: L("l09") - 6, pw: L("l11") - 6, test: L("l11b") - 6, fin: L("l12b") - 6, cta: L("l14") - 6 };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "ba"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[0, 78], [L("l02b") + 24, L("l03") - 4], [L("l03") + 22, L("l04") - 4], [L("l05") + 10, L("l06") - 4], [L("l06") + 10, L("l07") - 4], [L("l07b") + 8, L("l08") - 4], [L("l08") + 10, L("l09") - 4], [L("l10") + 6, L("l11") - 4], [L("l11") + 10, L("l12b") - 6], [L("l13b") - 2, L("l14") - 2]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 14) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => (<Sequence from={M0[m]} layout="none"><MonInner f={f} m={m} /></Sequence>);
const hl = (a: number, o: Partial<{ x: number; y: number; w: number; h: number; b: number; c: string; label: string }>) => ({ x: 0, y: 0, w: 100, h: 40, a, ...o });
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m];
  switch (m) {
    case "ba": return <ScrBA t={t} a="stage0_d.png" b="stage5_d.png" la="BEFORE · GENERIC" lb="AFTER · DESIGNED" sweep={[6, 56]} note="LOCAL TEST SITE · REAL PLAYWRIGHT CAPTURES" />;
    case "flow": return <ScrFlow t={t} at={[16, 42, 66, 92, 114]} />;
    case "taste": return <ScrShot t={t} img="web_gh_taste.png" badge="REAL GITHUB PAGE · CAPTURED 2026-12-06" zoom={{ at: cueW("l03", "art") - M0.taste - 6, to: cueW("l04", "studies") - M0.taste, ox: 1250, oy: 380, s: 1.9 }} hl={[hl(cueW("l03", "taste") - M0.taste, { x: 190, y: 190, w: 250, h: 34, c: ACC_, label: "taste-skill · MIT" }), hl(cueW("l03", "art") - M0.taste, { x: 1136, y: 298, w: 272, h: 150, c: ORG_, label: "ART DIRECTION" }), hl(cueW("l03", "browser") - M0.taste, { x: 1136, y: 298, w: 272, h: 150, c: GRN_, label: "BROWSER CHECK", b: cueW("l04", "studies") - M0.taste })]} />;
    case "imp": return <ScrShot t={t} img="web_gh_imp.png" badge="REAL GITHUB PAGE · CAPTURED 2026-12-06" zoom={{ at: 40, to: 190, ox: 1250, oy: 380, s: 1.8 }} hl={[hl(8, { x: 1136, y: 298, w: 272, h: 150, c: ORG_, label: "DESIGN VOCABULARY" }), hl(cueW("l05", "twenty") - M0.imp, { x: 1136, y: 534, w: 160, h: 26, c: GRN_, label: "APACHE-2.0" })]} />;
    case "vgl": return <ScrShot t={t} img="web_gh_vercel.png" badge="REAL GITHUB PAGE · vercel-labs/agent-skills" zoom={{ at: 30, to: 170, ox: 800, oy: 600, s: 1.5 }} hl={[hl(cueW("l06", "vercel") - M0.vgl, { x: 192, y: 480, w: 900, h: 34, c: ACC_, label: "skills/ · web-design-guidelines" }), hl(cueW("l06", "audits") - M0.vgl, { x: 1136, y: 560, w: 272, h: 70, c: ORG_, label: "100+ RULES" })]} />;
    case "ba2": return <ScrBA t={t} a="s1_feat_d.png" b="s3_feat_d.png" la="BEFORE POLISH" lb="AFTER POLISH + A11Y" sweep={[10, 60]} note="LOCAL TEST SITE · PLAYWRIGHT SCREENSHOTS" />;
    case "c21": return <ScrShot t={t} img="web_s21.png" badge="REAL 21ST.DEV PAGE · CAPTURED 2026-12-06" zoom={{ at: cueW("l08", "copy") - M0.c21 - 8, to: cueW("l08", "ships") - M0.c21, ox: 800, oy: 560, s: 1.35 }} hl={[hl(cueW("l08", "browse") - M0.c21, { x: 1000, y: 760 > 700 ? 596 : 596, w: 330, h: 60, c: ACC_, label: "COMMUNITY COMPONENTS" })]} />;
    case "shd": return t < 80 ? <ScrShot t={t} img="web_s21_shader.png" badge="REAL 21ST.DEV PAGE · SHADER ANIMATION" hl={[hl(8, { x: 248, y: 448, w: 170, h: 44, c: GRN_, label: "COPY PROMPT" })]} /> : <ScrRec t={t - 80} src="shader_hero.mp4" from={30} badge="OUR OWN SHADER · LOCAL TEST SITE · REAL RECORDING" c={GRN_} />;
    case "pw": return t < 74 ? <ScrShot t={t} img="web_gh_pw.png" badge="REAL GITHUB PAGE · microsoft/playwright-mcp" zoom={{ at: 6, to: 60, ox: 1250, oy: 560, s: 1.7 }} hl={[hl(8, { x: 1136, y: 460, w: 272, h: 40, c: GRN_, label: "APACHE-2.0" }), hl(30, { x: 1136, y: 620, w: 272, h: 40, c: ORG_, label: "40.6k STARS" })]} /> : <ScrRec t={t - 74} src="inspect_run.mp4" from={0} rate={1} badge="REAL PLAYWRIGHT RUN · LOCAL TEST SITE" />;
    case "test": return <ScrChecks t={t} tfix={Math.round(LN("l12").sf - M0.test - 6)} />;
    case "fin": return <ScrRec t={t} src="scroll_stage5.mp4" badge="FINAL SITE · REAL PLAYWRIGHT RECORDING" c={GRN_} />;
    default: return <ScrCta t={t} />;
  }
};
const ACC_ = "#38D6F5", ORG_ = "#FFB454", GRN_ = "#3DDC97";
const LapContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => { const t = f - M0[m];
  if (m === "imp") return <LapTerm t={t} mode="cmd" cmd="npx impeccable install" />;
  if (m === "vgl") return <LapTerm t={t} mode="cmd" cmd="npx skills add vercel-labs/agent-skills" />;
  if (m === "pw") return <LapTerm t={t} mode="run1" />;
  if (m === "test") return t > LN("l12").sf - M0.test - 6 ? <LapTerm t={t - (LN("l12").sf - M0.test - 6)} mode="run2" /> : <LapDiff t={t} />;
  const img: Record<string, string> = { ba: "stage0_d.png", flow: "stage0_d.png", taste: "stage1_d.png", ba2: "s3_feat_d.png", c21: "s4_price_d.png", shd: "stage5_d.png", fin: "stage5_d.png", cta: "stage5_d.png" };
  return <LapShot t={t} img={img[m]} />; };
const GLOW: Record<Mode, string> = { ba: "#FF5D6C", flow: "#FFB454", taste: "#FFB454", imp: "#8B5CF6", vgl: "#6EA8FF", ba2: "#3DDC97", c21: "#38D6F5", shd: "#3DDC97", pw: "#3DDC97", test: "#FF5D6C", fin: "#C6FF3D", cta: "#38D6F5" };
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = insAt(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")); const ql = xf(mq(pk, "screen_lap")); const on = pr(f, 0, 14); const qIns = lerpQ(qm, INSQ, ins);
  const swap = pr(f, cam.a, cam.a + 8);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * swap }}>
    {pk !== "L" || ins > 0 ? (<ScreenSurface quad={qIns} w={1600} h={900} glow={GLOW[m]} on={on} z={24} flat={ins > 0.98}>
      {blend < 1 && m !== prev ? <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}><MonContent f={f} m={prev} /></div> : null}<div style={{ position: "absolute", inset: 0, opacity: m === prev ? 1 : blend }}><MonContent f={f} m={m} /></div></ScreenSurface>) : null}
    <ScreenSurface quad={ql} w={1500} h={955} glow="#7EA8FF" on={on} z={23}><LapContent f={f} m={m} /></ScreenSurface>
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.45 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ overlays + captions ============ */
const Kin: React.FC<{ text: string; a: number; y: number; size?: number; c?: string; out?: number }> = ({ text, a, y, size = 96, c = K.white, out }) => { const f = useCurrentFrame(); const o = out ? 1 - pr(f, out, out + 8) : 1; return (<div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: size, color: c, letterSpacing: 2, zIndex: 66, opacity: o, textShadow: `0 0 40px ${K.high}88, 0 5px 0 rgba(0,0,0,.55)` }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 1.2, fps: 30, config: { damping: 10, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>{ch}</span>; })}</div>); };
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l14").ef + 14) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5); const col = w0.who === "C" ? "#D97757" : "#38D6F5";
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: "rgba(8,12,24,.9)", border: `1.5px solid ${K.line}`, zIndex: 95, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}>
    <div style={{ display: "inline-block", background: col, color: w0.who === "C" ? "#fff" : "#04202a", fontFamily: sans, fontWeight: 900, fontSize: 24, padding: "2px 16px", borderRadius: 10, letterSpacing: 2 }}>{w0.who === "C" ? "CLAUDE" : "AGENTOON"}</div>
    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: sans, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.1 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? col : "transparent", color: act ? (w0.who === "C" ? "#fff" : "#04202a") : "#fff", transform: `scale(${act ? 0.92 + 0.08 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};

/* ============ world ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    {RAIN_ENABLED ? <RainWindow key={pk} plate={RAIN[pk]} /> : null}
    {pk === "A" || pk === "B" ? <RobotSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
    {pk === "C" ? <RobotStanding /> : null}</div>);
};
const WorldFront: React.FC = () => { const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><ClaudeLayer pk={pk} /></div>); };

const Over: React.FC = () => { const f = useCurrentFrame(); const W = (i: number) => ({ a: INS[i][0] + 4, out: INS[i][1] - 4 }); const Y = 1034; const sub = (text: string, a: number, out: number, c = K.lime) => { const p = pr(f, a, a + 8) * (1 - pr(f, out, out + 8)); return p > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: Y + 86, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 32, color: c, letterSpacing: 2, zIndex: 66, opacity: p }}>{text}</div> : null; };
  const kw = (id: string, w: string) => cue(id, w); const bi = [kw("l12", "build"), kw("l12", "inspect"), kw("l12", "fix"), kw("l12", "test")];
  return (<>
  <Kin text="YOUR AI WEBSITE" a={1} y={Y - 26} size={72} c={K.white} out={74} />
  <Kin text="LOOKS GENERIC?" a={8} y={Y + 56} size={84} c={K.low} out={74} />
  <Kin text="BETTER DESIGN CONTEXT" a={W(1).a} y={Y} size={62} c={K.high} out={W(1).out} />
  <Kin text="TASTE SKILL" a={W(2).a} y={Y} size={74} c={K.high} out={W(2).out} />{sub("ART DIRECTION · BROWSER CHECK", W(2).a + 18, W(2).out, "#FFB454")}
  <Kin text="IMPECCABLE" a={W(3).a} y={Y} size={74} c="#B79CFF" out={W(3).out} />{sub("24 COMMANDS · CRITIQUE · AUDIT", W(3).a + 18, W(3).out, "#B79CFF")}
  <Kin text="VERCEL WEB GUIDELINES" a={W(4).a} y={Y} size={58} c="#6EA8FF" out={W(4).out} />{sub("ACCESSIBILITY · FOCUS · MOTION", W(4).a + 18, W(4).out, "#6EA8FF")}
  <Kin text="SPACING • TYPE • CONTRAST" a={W(5).a} y={Y} size={54} c={K.green} out={W(5).out} />
  <Kin text="21ST.DEV COMPONENTS" a={W(6).a} y={Y} size={62} c={K.low} out={W(6).out} />{sub("COPY THE PROMPT · SHIP UI", W(6).a + 18, W(6).out, K.low)}
  <Kin text="MOTION WITH PURPOSE" a={W(7).a} y={Y} size={64} c={K.green} out={W(7).out} />{sub("SHADER · REDUCED-MOTION SAFE", W(7).a + 18, W(7).out, K.green)}
  <Kin text="PLAYWRIGHT MCP" a={W(8).a} y={Y} size={72} c={K.green} out={bi[0] - 4} />
  {f >= bi[0] - 2 && f <= W(8).out + 10 ? <div style={{ position: "absolute", left: 0, right: 0, top: Y - 6, textAlign: "center", zIndex: 66, fontFamily: sans, fontWeight: 900, fontSize: 68, letterSpacing: 2, opacity: 1 - pr(f, W(8).out, W(8).out + 8), textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>
    {["BUILD", "INSPECT", "FIX", "TEST"].map((w, i) => { const p = pr(f, bi[i], bi[i] + 6); return <span key={w} style={{ display: "inline-block", margin: "0 12px", color: [K.white, "#FFB454", "#FF5D6C", K.green][i], opacity: p, transform: `scale(${0.8 + 0.2 * p}) translateY(${(1 - p) * 24}px)` }}>{w}{i < 3 ? <span style={{ color: K.dim }}> →</span> : null}</span>; })}</div> : null}
  <Kin text="FROM GENERIC TO DESIGNED" a={W(9).a} y={Y} size={58} c={K.lime} out={W(9).out} />
  {f > LN("l14").sf - 4 ? (<div style={{ position: "absolute", left: 540, top: 1070, width: 500, zIndex: 66, fontFamily: sans, fontWeight: 900, textAlign: "right" }}>
    <div style={{ fontSize: 44, color: K.lime, lineHeight: 1.05, letterSpacing: 1, opacity: pr(f, LN("l14").sf, LN("l14").sf + 10), transform: `translateY(${(1 - pr(f, LN("l14").sf, LN("l14").sf + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>STOP BUILDING<br />GENERIC WEBSITES</div>
    <div style={{ marginTop: 14, fontSize: 44, color: K.high, opacity: pr(f, kw("l14", "follow"), kw("l14", "follow") + 10), transform: `translateY(${(1 - pr(f, kw("l14", "follow"), kw("l14", "follow") + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div>
    <div style={{ marginTop: 12, fontSize: 24, color: K.low, letterSpacing: 2, opacity: pr(f, LN("l14").ef - 20, LN("l14").ef - 8), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>REAL AI TOOLS • SKILLS • AUTOMATION</div></div>) : null}</>); };

export const Ep35: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep35-mix.wav")} />
    <WorldBack /><Screens /><WorldFront />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)", zIndex: 50, pointerEvents: "none" }} />
    <Sequence from={0} durationInFrames={EP35_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 07</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1820, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(242,245,255,.72)", zIndex: 96 }}>Screens: real Playwright captures of a LOCAL TEST SITE; real github.com + 21st.dev captures (2026-12-06); verbatim test output. Stars/licences read from the pages. Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>
);

export const Ep35QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "A", s = 1.7, ox = 450, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100 }}><Ep35 /></CamCtx.Provider>);

/* ============ Instagram cover (1080x1920) ============ */
const CF = LN("l03").sf + 112;
const CoverRobot: React.FC = () => { const P = PL.A.robot; const f = useCurrentFrame(); const p = rp(f); p.mouth = "worry"; p.lookX = 9; p.lookY = 2; p.armL = 70; p.armR = -70; p.extL = p.extR = 1.0; p.head = -5;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} /></div>); };
export const Ep35Cover: React.FC = () => {
  const cam = { s: 1.55, ox: 520, oy: 1220 }; const qm = (QD as any).S_A_wide.screens.screen_mon as P2[]; const ql = (QD as any).S_A_wide.screens.screen_lap as P2[];
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const tag = (t: string, c: string, tc: string) => <div style={{ position: "absolute", left: 0, top: 0, background: c, color: tc, fontFamily: sans, fontWeight: 900, fontSize: 26, padding: "2px 14px" }}>{t}</div>;
  return (<AbsoluteFill style={{ background: K.bg }}><Sequence from={-CF} layout="none"><AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px` }}>
      <Img src={staticFile(PL.A.img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} /><CoverRobot />
      <Img src={staticFile(PL.A.fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} /></div>
    <ScreenSurface quad={xf(qm)} w={1600} h={900} glow="#38D6F5" z={24}><ScrBA t={400} a="stage0_d.png" b="stage5_d.png" la="BEFORE" lb="AFTER" sweep={[0, 1]} /></ScreenSurface>
    <ScreenSurface quad={xf(ql)} w={1500} h={955} glow="#7EA8FF" z={23}><LapShot t={20} img="stage5_d.png" /></ScreenSurface>
    <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px` }}><ClaudeLayer pk="A" /></div></AbsoluteFill></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.94) 0%, rgba(6,10,20,.6) 36%, rgba(6,10,20,0) 56%, rgba(6,10,20,0) 80%, rgba(6,10,20,.85) 100%)", zIndex: 40 }} />
    <div style={{ position: "absolute", left: 40, top: 1390, width: 500, height: 281, borderRadius: 22, overflow: "hidden", border: `5px solid ${K.low}`, boxShadow: `0 0 50px ${K.low}77`, transform: "rotate(-4deg)", zIndex: 70 }}><Img src={staticFile("ep35/rec/stage0_d.png")} style={{ width: 500, height: 281 }} />{tag("BEFORE · GENERIC", "#FF5D6C", "#fff")}</div>
    <div style={{ position: "absolute", left: 520, top: 1450, width: 500, height: 281, borderRadius: 22, overflow: "hidden", border: `5px solid ${K.green}`, boxShadow: `0 0 50px ${K.green}77`, transform: "rotate(4deg)", zIndex: 71 }}><Img src={staticFile("ep35/rec/stage5_d.png")} style={{ width: 500, height: 281 }} />{tag("AFTER · DESIGNED", "#3DDC97", "#04141c")}</div>
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 50 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 140, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, zIndex: 50 }}>
      <div style={{ fontSize: 86, lineHeight: 1.0, letterSpacing: 1, textShadow: `0 0 50px ${K.low}66, 0 8px 0 rgba(0,0,0,.5)` }}>YOUR AI WEBSITE</div><div style={{ fontSize: 112, lineHeight: 1.0, color: K.low, textShadow: "0 8px 0 rgba(0,0,0,.5)" }}>LOOKS GENERIC?</div>
      <div style={{ marginTop: 20, fontSize: 52, color: K.high, letterSpacing: 4 }}>FIX IT WITH THESE TOOLS</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4, zIndex: 50 }}>AGENTOON.AI | EP. 07</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.65)", zIndex: 50 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>);
};
