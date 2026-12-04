import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep34-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { K, sans, pr, ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { ScrSubs, ScrGH, ScrImg, ScrVid, ScrAud, ScrFree, ScrInst, ScrFinal, LapSubs, LapRepo, LapTerm } from "./screens34";

/** Episode 34 (Style 1 · Episode 06): OPEN GENERATIVE AI. PREVIEW. Engines: Blender 5.3 (office plates with ACTIVE monitor + laptop screens, Claude accessory sprites), Remotion (everything else). */
export const EP34_FRAMES = TL.frames as number;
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
const EV_END = EP34_FRAMES;
const Z = (dx = 0, dy = 0, s = 2.6) => ({ s, ox: MA.x + dx, oy: MA.y + dy });
const SEGS: Seg[] = [
  { a: 0, b: 44, pk: "M", c0: { s: 1.0, ox: 400, oy: 900 }, c1: { s: 1.18, ox: 330, oy: 860 } },
  { a: 44, b: LN("l02").sf - 2, pk: "A", c0: { s: 2.4, ox: MA.x, oy: MA.y + 60 }, c1: { s: 1.7, ox: 450, oy: 1250 } },
  { a: LN("l02").sf - 2, b: LN("l03").sf - 6, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: LN("l03").sf - 6, b: LN("l05").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l05").sf - 4, b: LN("l06").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l06").sf - 4, b: LN("l07").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l07").sf - 4, b: LN("l08").sf - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1250 }, c1: { s: 1.15, ox: 480, oy: 1230 } },
  { a: LN("l08").sf - 4, b: LN("l09").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l09").sf - 4, b: LN("l10").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: LN("l10").sf - 4, b: LN("l11").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l11").sf - 4, b: LN("l12").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l12").sf - 4, b: LN("l13").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l13").sf - 4, b: LN("l14").sf - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1280 }, c1: { s: 1.15, ox: 480, oy: 1240 } },
  { a: LN("l14").sf - 4, b: LN("l15").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: LN("l15").sf - 4, b: LN("l15").sf + 100, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l15").sf + 100, b: LN("l16").sf - 4, pk: "L", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.1, ox: 500, oy: 1050 } },
  { a: LN("l16").sf - 4, b: LN("l17").sf - 4, pk: "C", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.1, ox: 560, oy: 1100 } },
  { a: LN("l17").sf - 4, b: EV_END + 10, pk: "C", c0: { s: 1.1, ox: 560, oy: 1100 }, c1: { s: 1.0, ox: 540, oy: 1100 } },
];
/** QC only: lets a still be rendered from a fixed camera (Ep34QC). With no override the video uses the original camAt(f) untouched. */
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number }>(null);
const useCam = (f: number) => { const o = React.useContext(CamCtx); return o ?? camAt(f); };
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };

/* ============ robot ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 3; alt++; } });
  g.push({ type: "point", from: LN("l01").sf + 70, to: LN("l01").ef - 6, hand: "R", angle: -62 });
  return g;
})();
const rp = (f: number, standing = false) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: standing ? [{ type: "present", from: LN("l16").sf, to: LN("l16").ef, hand: "R" }, { type: "explain", from: LN("l18").sf, to: LN("l18").ef }, { type: "invite", from: LN("l18").sf + 60, to: LN("l18").ef + 40 }] : RGEST, walks: [], seed: 55 });
  const inW = (a: number, b: number) => f >= a && f <= b; const wob = Math.sin(f / 3);
  if (!standing) {
    if (f < LN("l01").sf - 8) { const t = f / 30; p.armL = 28 + 7 * Math.sin(t * 14); p.armR = -(28 + 7 * Math.sin(t * 14 + 2)); p.lookX = -10; p.lookY = 3; p.mouth = "flat"; }
    if (inW(LN("l01").sf - 8, LN("l01").sf + 66)) { p.armL = 125 + 8 * wob; p.armR = -(125 + 8 * wob); p.extL = p.extR = 1.1; p.mouth = "worry"; p.lookX = -10; p.head = 6 * Math.sin(f / 5); }
    if (inW(LN("l02").sf, LN("l02").ef)) { p.lookX = 8; p.lookY = -2; }
    for (const id of ["l05", "l07", "l09", "l11"]) if (inW(LN(id).sf, LN(id).ef + 6)) { p.lookX = 9; p.mouth = id === "l11" ? "worry" : "open"; }
    for (const id of ["l03", "l06", "l08", "l10", "l12", "l13"]) if (inW(LN(id).sf, LN(id).ef)) p.lookX = -12;
    if (inW(LN("l04").sf, LN("l04").ef)) { p.lookX = -12; p.lookY = -3; }
    if (inW(LN("l14").sf, LN("l14").ef + 8)) { p.lookX = 8; p.lookY = 2; }
    if (inW(LN("l15").sf, LN("l15").ef)) p.lookX = -12;
    if (inW(LN("l06").sf + 100, LN("l06").ef + 20)) p.happy = true;
  } else { p.lookX = 0; p.lookY = 0; if (inW(LN("l18").sf, LN("l18").ef + 40)) p.happy = true; }
  return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  const lean = ((f >= LN("l01").sf && f <= LN("l01").ef) || (f >= LN("l14").sf && f <= LN("l14").ef) ? 4 : 0) + Math.sin(f / 40) * 0.6;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transform: `rotate(${lean}deg)`, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f, true); const rw = 344; const x = 400, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude ============ */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, IDLE_detective: 60, TALK_detective: 30, LISTEN_detective: 60, POINT_detective: 36, THINK_detective: 60, WALK_detective: 36, IDLE_headphones: 60, TALK_headphones: 30, LISTEN_headphones: 60, POINT_headphones: 36, WALK_headphones: 36, TALK_lightbulb: 30, IDLE_laptop: 60, TALK_laptop: 30, WALK_laptop: 36 };
const accAt = (f: number) => (f < LN("l02").sf - 8 ? "none" : f < LN("l03").sf - 8 ? "lightbulb" : f < LN("l05").sf - 8 ? "detective" : f < LN("l09").sf - 8 ? "none" : f < LN("l11").sf - 8 ? "headphones" : f < LN("l14").sf - 8 ? "none" : f < LN("l16").sf - 8 ? "laptop" : "none");
const UK: [number, number][] = [[0, 0], [LN("l01").ef - 24, 0], [LN("l02").sf + 12, 0.9], [LN("l04").ef, 0.9], [LN("l06").ef, 0.55], [LN("l08").sf, 0.55], [LN("l09").ef, 0.8], [LN("l11").sf, 0.8], [LN("l12").sf + 10, 0.4], [LN("l14").ef, 0.4], [LN("l15").sf - 8, 0.9], [LN("l16").sf, 0.9], [LN("l17").sf, 0.95], [9999, 0.95]];
const uAt = (f: number) => { for (let i = 0; i < UK.length - 1; i++) { const [a, ua] = UK[i], [b, ub] = UK[i + 1]; if (f >= a && f <= b) return ua + (ub - ua) * E((f - a) / Math.max(1, b - a)); } return 0.95; };
const walking = (f: number) => UK.some((k, i) => i < UK.length - 1 && f >= k[0] && f <= UK[i + 1][0] && UK[i + 1][1] !== k[1] && UK[i + 1][0] - k[0] > 8);
const POINTS: [number, number][] = [[LN("l02").ef - 10, LN("l02").ef + 30], [LN("l03").ef - 6, LN("l03").ef + 34], [LN("l06").sf + 8, LN("l06").sf + 34], [LN("l08").ef - 4, LN("l08").ef + 28], [LN("l10").ef - 4, LN("l10").ef + 30], [LN("l13").sf + 8, LN("l13").sf + 34], [LN("l15").ef - 4, LN("l15").ef + 30]];
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= LN("l17").sf - 6) return talk ? loop("TALK_none", f) : (f > LN("l17").ef ? once("CELEBRATE_none", f - (LN("l17").ef + 6)) : loop("IDLE_none", f));
  const pw = POINTS.find(([a, b]) => f >= a && f <= b); if (pw && !talk) return once(T("POINT"), f - pw[0]);
  if (!speaking && walking(f)) return loop(T("WALK"), f);
  if (talk) return loop(T("TALK"), f);
  if (f < LN("l02").sf - 2) return loop("IDLE_none", f);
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
const M0 = { subs: 0, gh: LN("l03").sf - 6, img: LN("l06").sf - 8, vid: LN("l07").sf - 6, aud: LN("l09").sf - 6, free: LN("l11").sf - 6, inst: LN("l14").sf - 6, final: LN("l16").sf - 6 };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "subs"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[LN("l03").sf + 30, LN("l05").sf - 4], [LN("l06").sf + 8, LN("l07").sf - 6], [LN("l08").sf + 8, LN("l09").sf - 6], [LN("l10").sf + 8, LN("l11").sf - 6], [LN("l12").sf + 10, LN("l14").sf - 6], [LN("l15").sf + 6, LN("l15").sf + 98], [LN("l17").sf, EV_END + 20]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => (<Sequence from={M0[m]} layout="none"><MonInner f={f} m={m} /></Sequence>);
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m];
  switch (m) {
    case "subs": return <ScrSubs t={t} />;
    case "gh": return <ScrGH t={t} tc={{ dev: cueW("l03", "created") - M0.gh, stars: cueW("l04", "thirty") - M0.gh, mit: cueW("l04", "mit") - M0.gh, readme: LN("l04").ef - M0.gh + 2 }} />;
    case "img": return <ScrImg t={t} tcut={Math.round(31.7 * 30) - M0.img} />;
    case "vid": return <ScrVid t={t} tcon={118} />;
    case "aud": return <ScrAud t={t} tlip={120} />;
    case "free": return <ScrFree t={t} tc={{ os: cueW("l12", "software") - M0.free, local: cueW("l12", "compatible") - M0.free, cloud: cueW("l12", "commercial") - M0.free, note: cueW("l13", "right") - M0.free, gpu: cueW("l13", "gpu") - M0.free }} />;
    case "inst": return <ScrInst t={t} tc={{ rel: 0, dl: cueW("l15", "download") - M0.inst, safe: LN("l15").sf + 70 - M0.inst }} />;
    default: return <ScrFinal t={t} />;
  }
};
const LapContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => { const t = f - M0[m]; return m === "subs" ? <LapSubs t={t} /> : m === "inst" ? <LapTerm t={t} tt={LN("l15").sf + 104 - M0.inst} /> : <LapRepo t={t} />; };
const GLOW: Record<Mode, string> = { subs: "#FF5D6C", gh: "#6EA8FF", img: "#FFB454", vid: "#38D6F5", aud: "#3DDC97", free: "#8B5CF6", inst: "#3DDC97", final: "#C6FF3D" };
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = insAt(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")); const ql = xf(mq(pk, "screen_lap")); const on = pr(f, 0, 14); const qIns = lerpQ(qm, INSQ, ins);
  const swap = pr(f, cam.a, cam.a + 8);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * swap }}>
    {pk !== "L" || ins > 0 ? (<ScreenSurface quad={qIns} w={1600} h={900} glow={GLOW[m]} on={on} z={24} flat={ins > 0.98}>
      {blend < 1 && m !== prev ? <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}><MonContent f={f} m={prev} /></div> : null}<div style={{ position: "absolute", inset: 0, opacity: m === prev ? 1 : blend }}><MonContent f={f} m={m} /></div></ScreenSurface>) : null}
    {pk !== "C" || true ? <ScreenSurface quad={ql} w={1500} h={955} glow="#7EA8FF" on={on} z={23}><LapContent f={f} m={m} /></ScreenSurface> : null}
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.45 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/* ============ overlays + captions ============ */
const Kin: React.FC<{ text: string; a: number; y: number; size?: number; c?: string; out?: number }> = ({ text, a, y, size = 96, c = K.white, out }) => { const f = useCurrentFrame(); const o = out ? 1 - pr(f, out, out + 8) : 1; return (<div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: size, color: c, letterSpacing: 2, zIndex: 66, opacity: o, textShadow: `0 0 40px ${K.high}88, 0 5px 0 rgba(0,0,0,.55)` }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 1.2, fps: 30, config: { damping: 10, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>{ch}</span>; })}</div>); };
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l18").ef + 14) return null;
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

const Over: React.FC = () => { const f = useCurrentFrame(); const W = (i: number) => ({ a: INS[i][0] + 4, out: INS[i][1] - 4 }); const Y = 1034; return (<>
  <Kin text="ANOTHER SUBSCRIPTION?" a={1} y={450} size={74} c={K.white} out={LN("l02").sf - 4} />
  <Kin text="AN OPEN-SOURCE AI STUDIO?" a={LN("l02").sf + 4} y={450} size={60} c={K.high} out={LN("l03").sf - 4} />
  {f >= W(0).a - 2 && f <= W(0).out + 10 ? <div style={{ position: "absolute", left: 0, right: 0, top: Y, textAlign: "center", zIndex: 66, opacity: pr(f, W(0).a, W(0).a + 8) * (1 - pr(f, W(0).out, W(0).out + 8)) }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 60, color: K.white, letterSpacing: 2, textShadow: "0 5px 0 rgba(0,0,0,.55)" }}>OPEN GENERATIVE AI</div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 38, color: K.lime, letterSpacing: 4 }}>OPEN-SOURCE • MIT LICENSE</div></div> : null}
  <Kin text="IMAGE STUDIO" a={W(1).a} y={Y} size={70} c={K.high} out={W(1).out} />
  <Kin text="VIDEO STUDIO" a={W(2).a} y={Y} size={70} c={K.low} out={W(2).out} />
  <Kin text="AUDIO + LIP SYNC" a={W(3).a} y={Y} size={68} c={K.green} out={W(3).out} />
  <Kin text="HOW TO START" a={W(5).a - 40} y={Y} size={70} c={K.green} out={W(5).out} />
  {f > LN("l16").sf - 4 ? (<div style={{ position: "absolute", left: 590, top: 1090, width: 450, zIndex: 66, fontFamily: sans, fontWeight: 900, textAlign: "right" }}>
    <div style={{ fontSize: 46, color: K.lime, letterSpacing: 2, opacity: pr(f, LN("l18").sf, LN("l18").sf + 10), transform: `translateY(${(1 - pr(f, LN("l18").sf, LN("l18").sf + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>SAVE THIS PROJECT</div>
    <div style={{ marginTop: 10, fontSize: 42, color: K.high, opacity: pr(f, LN("l18").sf + 36, LN("l18").sf + 46), transform: `translateY(${(1 - pr(f, LN("l18").sf + 36, LN("l18").sf + 46)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div>
    <div style={{ marginTop: 14, fontSize: 30, color: K.low, opacity: pr(f, LN("l18").sf + 90, LN("l18").sf + 100), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>WOULD YOU RUN YOUR OWN AI STUDIO?</div></div>) : null}</>); };

export const Ep34: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep34-mix.wav")} />
    <WorldBack /><Screens /><WorldFront />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)", zIndex: 50, pointerEvents: "none" }} />
    <Sequence from={0} durationInFrames={EP34_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 06</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1820, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(242,245,255,.72)", zIndex: 96 }}>Screens: real GitHub + studio captures; project demo footage; labelled concept graphics. Prices: approximate README ranges. Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>
);

export const Ep34QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "A", s = 1.7, ox = 450, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100 }}><Ep34 /></CamCtx.Provider>);

/* ============ Instagram cover (1080x1920) ============ */
const CF = 884;
const CoverRobot: React.FC = () => { const f = useCurrentFrame(); const P = PL.A.robot; const p = rp(f); p.mouth = "open"; p.lookX = 9; p.lookY = -2; p.armL = 118; p.armR = -118; p.extL = p.extR = 1.05;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} /></div>); };
const Ic: React.FC<{ x: number; y: number; c: string; d: string; r: number }> = ({ x, y, c, d, r }) => (<div style={{ position: "absolute", left: x, top: y, width: 150, height: 150, borderRadius: 36, border: `5px solid ${c}`, background: "rgba(8,12,24,.88)", boxShadow: `0 0 40px ${c}88`, transform: `rotate(${r}deg)`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 70 }}><svg width={84} height={84} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></div>);
export const Ep34Cover: React.FC = () => {
  const cam = { s: 1.55, ox: 520, oy: 1220 }; const qm = (QD as any).S_A_wide.screens.screen_mon as P2[]; const ql = (QD as any).S_A_wide.screens.screen_lap as P2[];
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  return (<AbsoluteFill style={{ background: K.bg }}><Sequence from={-CF} layout="none"><AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px` }}>
      <Img src={staticFile(PL.A.img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} /><CoverRobot />
      <Img src={staticFile(PL.A.fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} /></div>
    <ScreenSurface quad={xf(qm)} w={1600} h={900} glow="#38D6F5" z={24}><ScrImg t={100} tcut={9999} /></ScreenSurface>
    <ScreenSurface quad={xf(ql)} w={1500} h={955} glow="#7EA8FF" z={23}><LapRepo t={20} /></ScreenSurface>
    <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px` }}><ClaudeLayer pk="A" /></div></AbsoluteFill></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.94) 0%, rgba(6,10,20,.6) 36%, rgba(6,10,20,0) 56%, rgba(6,10,20,0) 80%, rgba(6,10,20,.85) 100%)", zIndex: 40 }} />
    <div style={{ position: "absolute", left: 50, top: 1390, width: 520, height: 293, borderRadius: 22, overflow: "hidden", border: `5px solid ${K.low}`, boxShadow: `0 0 50px ${K.low}77`, transform: "rotate(-4deg)", zIndex: 70 }}><Img src={staticFile("ep34/rec/st_image_prompt.png")} style={{ width: 520, height: 293 }} /><div style={{ position: "absolute", left: 0, top: 0, background: K.low, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 22, padding: "2px 12px" }}>REAL STUDIO UI</div></div>
    <div style={{ position: "absolute", left: 500, top: 1450, width: 520, height: 293, borderRadius: 22, overflow: "hidden", border: `5px solid ${K.high}`, boxShadow: `0 0 50px ${K.high}77`, transform: "rotate(4deg)", zIndex: 71 }}><Img src={staticFile("ep34/rec/gh_top.png")} style={{ width: 520, height: 293 }} /><div style={{ position: "absolute", left: 0, top: 0, background: K.high, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 22, padding: "2px 12px" }}>REAL GITHUB · ★ 37.6k</div></div>
    <Ic x={60} y={560} c="#FFB454" d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6" r={-8} /><Ic x={880} y={520} c="#38D6F5" d="M4 5h12v14H4zM16 10l5-3v10l-5-3z" r={7} /><Ic x={880} y={1010} c="#3DDC97" d="M3 12v0M7 8v8M11 5v14M15 9v6M19 11v2" r={6} />
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 50 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, zIndex: 50 }}>
      <div style={{ fontSize: 56, color: K.high, letterSpacing: 6 }}>OPEN-SOURCE AI</div><div style={{ fontSize: 128, lineHeight: 1.0, letterSpacing: 2, textShadow: `0 0 50px ${K.low}66, 0 8px 0 rgba(0,0,0,.5)` }}>YOUR OWN</div><div style={{ fontSize: 150, lineHeight: 1.0, color: K.low, textShadow: "0 8px 0 rgba(0,0,0,.5)" }}>AI STUDIO?</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4, zIndex: 50 }}>AGENTOON.AI | EP. 06</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.65)", zIndex: 50 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>);
};
