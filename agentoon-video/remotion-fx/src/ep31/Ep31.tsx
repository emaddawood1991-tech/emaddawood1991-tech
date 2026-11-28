import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep31-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { K, sans, pr, ScreenSurface, lerpQ, P2, ScrHook, ScrBook, ScrCycles, ScrMarket, ScrScore, ScrProject, ScrRoadmap, ScrAssets, ScrFinal, LapLoc, LapFred, LapDash, LapCalc } from "./screens";

/** Episode 31 (Style 1 · Episode 05): THE 150-YEAR-OLD INVESTMENT PREDICTION 2026–2030. PREVIEW.
 *  Engines: Blender 5.3 (office plates with ACTIVE monitor + laptop screen planes, Claude mascot sprites), Remotion (screens, charts, camera, captions, composition).
 *  Screen content is projected onto the physical screen quads (exported from Blender) with a homography. Educational only. */
export const EP31_FRAMES = TL.frames as number;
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
  A: { img: "ep31/plates/S_A_wide.png", fg: "ep31/plates/S_A_wide_fg.png", robot: { cx: 540, top: 994, w: 270 }, claude: { xr: [380, 745], feet: 1272, size: 147 } },
  B: { img: "ep31/plates/S_B_medium.png", fg: "ep31/plates/S_B_medium_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [600, 756], feet: 1404, size: 265 } },
  C: { img: "ep31/plates/S_C_door.png", fg: "ep31/plates/S_C_door_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [560, 735], feet: 1062, size: 118 } },
  M: { img: "ep31/plates/S_M_monitor.png", fg: "ep31/plates/S_M_monitor_fg.png", robot: { cx: 0, top: 0, w: 0 }, claude: { xr: [790, 790], feet: 1640, size: 430 } },
  L: { img: "ep31/plates/S_L_laptop.png", fg: "ep31/plates/S_L_laptop_fg.png", robot: { cx: 0, top: 0, w: 0 }, claude: { xr: [830, 830], feet: 1700, size: 460 } },
};
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam };
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];
const ctr = (pk: PK, n: "screen_mon" | "screen_lap") => { const q = mq(pk, n); return { x: q.reduce((s, p) => s + p[0], 0) / 4, y: q.reduce((s, p) => s + p[1], 0) / 4 }; };
const MA = ctr("A", "screen_mon"); const mon = (pk: PK) => ctr(pk, "screen_mon"); void mon;
const EV_END = EP31_FRAMES;
const SEGS: Seg[] = [
  { a: 0, b: 44, pk: "M", c0: { s: 1.0, ox: 400, oy: 900 }, c1: { s: 1.18, ox: 330, oy: 860 } },
  { a: 44, b: LN("l02").sf - 2, pk: "A", c0: { s: 2.4, ox: MA.x, oy: MA.y + 60 }, c1: { s: 1.7, ox: 450, oy: 1250 } },
  { a: LN("l02").sf - 2, b: LN("l03").sf - 6, pk: "A", c0: { s: 1.7, ox: 450, oy: 1250 }, c1: { s: 1.5, ox: 520, oy: 1250 } },
  { a: LN("l03").sf - 6, b: LN("l04").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.12, ox: 420, oy: 900 } },
  { a: LN("l04").sf - 4, b: LN("l05").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l05").sf - 4, b: LN("l06").sf - 4, pk: "A", c0: { s: 1.5, ox: 520, oy: 1250 }, c1: { s: 2.7, ox: MA.x + 30, oy: MA.y + 120 } },
  { a: LN("l06").sf - 4, b: LN("l07").sf - 4, pk: "A", c0: { s: 2.7, ox: MA.x + 30, oy: MA.y + 120 }, c1: { s: 2.6, ox: MA.x + 60, oy: MA.y + 140 } },
  { a: LN("l07").sf - 4, b: LN("l08").sf - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1250 }, c1: { s: 1.15, ox: 480, oy: 1230 } },
  { a: LN("l08").sf - 4, b: LN("l09").sf + 40, pk: "A", c0: { s: 1.5, ox: 480, oy: 1250 }, c1: { s: 2.7, ox: MA.x + 40, oy: MA.y + 130 } },
  { a: LN("l09").sf + 40, b: LN("l10").sf - 4, pk: "A", c0: { s: 2.7, ox: MA.x + 40, oy: MA.y + 130 }, c1: { s: 2.6, ox: MA.x + 60, oy: MA.y + 140 } },
  { a: LN("l10").sf - 4, b: LN("l11").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l11").sf - 4, b: LN("l11").sf + 95, pk: "L", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.1, ox: 500, oy: 1050 } },
  { a: LN("l11").sf + 95, b: LN("l12").sf - 4, pk: "A", c0: { s: 2.6, ox: MA.x + 40, oy: MA.y + 130 }, c1: { s: 2.6, ox: MA.x + 80, oy: MA.y + 150 } },
  { a: LN("l12").sf - 4, b: LN("l13").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: LN("l13").sf - 4, b: LN("l14").sf - 4, pk: "M", c0: { s: 1.0, ox: 540, oy: 1000 }, c1: { s: 1.15, ox: 420, oy: 900 } },
  { a: LN("l14").sf - 4, b: LN("l15").sf - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1280 }, c1: { s: 1.15, ox: 480, oy: 1240 } },
  { a: LN("l15").sf - 4, b: LN("l16").sf - 4, pk: "A", c0: { s: 1.4, ox: 480, oy: 1250 }, c1: { s: 2.6, ox: MA.x + 50, oy: MA.y + 130 } },
  { a: LN("l16").sf - 4, b: LN("l17").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1240 } },
  { a: LN("l17").sf - 4, b: LN("l18").sf - 4, pk: "A", c0: { s: 2.6, ox: MA.x + 50, oy: MA.y + 130 }, c1: { s: 2.5, ox: MA.x + 70, oy: MA.y + 140 } },
  { a: LN("l18").sf - 4, b: LN("l20").sf - 4, pk: "C", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.12, ox: 560, oy: 1100 } },
  { a: LN("l20").sf - 4, b: EV_END + 10, pk: "C", c0: { s: 1.12, ox: 560, oy: 1100 }, c1: { s: 1.0, ox: 540, oy: 1100 } },
];
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };

/* ============ robot ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 3; alt++; } });
  g.push({ type: "point", from: LN("l04").sf + 4, to: LN("l04").ef - 4, hand: "R", angle: -62 }); g.push({ type: "point", from: LN("l10").sf + 4, to: LN("l10").ef, hand: "R", angle: -62 });
  return g;
})();
const rp = (f: number, standing = false) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: standing ? [{ type: "present", from: LN("l18").sf, to: LN("l18").ef, hand: "R" }, { type: "explain", from: LN("l20").sf, to: LN("l20").ef }, { type: "invite", from: LN("l22").sf, to: LN("l22").ef + 40 }] : RGEST, walks: [], seed: 55 });
  const inW = (a: number, b: number) => f >= a && f <= b; const wob = Math.sin(f / 3);
  if (!standing) {
    if (f < LN("l01").sf - 8) { const t = f / 30; p.armL = 28 + 7 * Math.sin(t * 14); p.armR = -(28 + 7 * Math.sin(t * 14 + 2)); p.lookX = -10; p.lookY = 3; p.mouth = "flat"; }
    if (inW(LN("l01").sf - 8, LN("l01").ef)) { p.armL = 125 + 8 * wob; p.armR = -(125 + 8 * wob); p.extL = p.extR = 1.1; p.mouth = "open"; p.lookX = 0; }
    if (inW(LN("l02").sf, LN("l02").ef)) { p.lookX = 8; }
    if (inW(LN("l03").sf, LN("l03").ef + 10)) { p.lookX = -12; p.lookY = -2; }
    if (inW(LN("l04").sf, LN("l04").ef)) { p.mouth = "worry"; p.lookX = -10; }
    if (inW(LN("l06").sf, LN("l06").ef)) p.lookX = -12;
    if (inW(LN("l09").sf, LN("l09").ef)) p.lookX = -12;
    if (inW(LN("l10").sf - 2, LN("l10").ef + 14)) { p.armL = 120; p.armR = -120; p.extL = p.extR = 1.0; p.mouth = "worry"; }
    if (inW(LN("l11").sf, LN("l11").ef)) { p.lookX = -12; p.mouth = "flat" as any; }
    if (inW(LN("l13").sf + 120, LN("l13").ef)) p.lookX = -12;
    if (inW(LN("l14").sf - 6, LN("l14").ef)) { p.head = 7 * Math.sin(f / 6); p.lookY = -4; }
    if (inW(LN("l17").sf, LN("l17").ef)) p.lookX = -12;
    if (inW(LN("l16").sf, LN("l16").ef)) p.lookY = 2;
  } else { p.lookX = 0; p.lookY = 0; if (inW(LN("l22").sf, LN("l22").ef + 40)) p.happy = true; }
  return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  const lean = ((f >= LN("l01").sf && f <= LN("l01").ef) || (f >= LN("l16").sf && f <= LN("l16").ef) ? 4 : 0) + Math.sin(f / 40) * 0.6;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transform: `rotate(${lean}deg)`, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f, true); const rw = 344; const x = 400, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude ============ */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, IDLE_detective: 60, TALK_detective: 30, LISTEN_detective: 60, POINT_detective: 36, THINK_detective: 60, WALK_detective: 36, IDLE_headphones: 60, TALK_headphones: 30, LISTEN_headphones: 60, POINT_headphones: 36, WALK_headphones: 36, TALK_clipboard: 30, POINT_clipboard: 36 };
const accAt = (f: number) => (f < LN("l03").sf - 8 ? "none" : f < LN("l09").sf - 8 ? "detective" : f < LN("l12").sf - 8 ? "headphones" : f < LN("l14").sf - 8 ? "detective" : f < LN("l16").sf - 8 ? "none" : f < LN("l20").sf - 8 ? "clipboard" : "none");
const UK: [number, number][] = [[0, 1], [LN("l01").sf, 1], [LN("l01").ef - 20, 0.55], [LN("l04").sf, 0.55], [LN("l04").ef, 0.0], [LN("l14").sf, 0.0], [LN("l14").ef, 0.4], [LN("l16").sf, 0.4], [LN("l16").ef, 0.75], [LN("l18").sf, 0.75], [LN("l18").ef, 0.95], [LN("l20").sf, 0.95], [LN("l20").ef, 1], [9999, 1]];
const uAt = (f: number) => { for (let i = 0; i < UK.length - 1; i++) { const [a, ua] = UK[i], [b, ub] = UK[i + 1]; if (f >= a && f <= b) return ua + (ub - ua) * E((f - a) / Math.max(1, b - a)); } return 1; };
const walking = (f: number) => UK.some((k, i) => i < UK.length - 1 && f >= k[0] && f <= UK[i + 1][0] && UK[i + 1][1] !== k[1] && UK[i + 1][0] - k[0] > 8);
const POINTS: [number, number][] = [[LN("l03").ef - 6, LN("l03").ef + 34], [LN("l05").sf + 6, LN("l05").sf + 30], [LN("l09").ef - 4, LN("l09").ef + 30], [LN("l13").ef - 4, LN("l13").ef + 32], [LN("l15").ef - 8, LN("l15").ef + 28], [LN("l17").ef - 6, LN("l17").ef + 30], [LN("l19").ef - 4, LN("l19").ef + 30]];
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= LN("l21").sf && f < LN("l21").ef + 60) return talk ? loop("TALK_none", f) : once("WAVE_none", f - (LN("l21").ef - 6));
  if (f >= LN("l22").sf - 10) return once("CELEBRATE_none", f - (LN("l22").sf + 10));
  const pw = POINTS.find(([a, b]) => f >= a && f <= b); if (pw && !talk) return once(T("POINT"), f - pw[0]);
  if (!speaking && walking(f)) return loop(T("WALK"), f);
  if (talk) return loop(T("TALK"), f);
  if (f < LN("l02").sf - 2) return loop("IDLE_none", f);
  if (acc === "clipboard") return { tag: "TALK_clipboard", idx: 0 };
  return loop(has(`LISTEN_${acc}`) ? `LISTEN_${acc}` : T("IDLE"), f);
};
const ClaudeLayer: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].claude; const c = claudeFrame(f); const u = uAt(f); const x = P.xr[0] + (P.xr[1] - P.xr[0]) * u; const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: x - P.size / 2, top: P.feet - 0.81 * P.size, width: P.size, height: P.size, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 30 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep31/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: P.size, height: P.size, display: "block" }} /></div>);
};

/* ============ screens: modes, inserts ============ */
const M0 = { hook: 0, book: LN("l03").sf - 6, cycles: LN("l06").sf - 6, market: LN("l09").sf - 6, score: LN("l12").sf - 6, proj: LN("l14").sf - 6, roadmap: LN("l16").sf - 6, assets: LN("l18").sf - 6, final: LN("l20").sf - 6 };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "hook"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[LN("l03").sf + 62, LN("l04").sf - 4], [LN("l06").sf + 14, LN("l08").ef], [LN("l09").sf + 40, LN("l11").sf - 4], [LN("l11").sf + 95, LN("l12").sf - 6], [LN("l13").sf + 30, LN("l14").sf - 8], [LN("l15").sf + 6, LN("l16").sf - 8], [LN("l17").sf + 6, LN("l18").sf - 8], [LN("l19").sf + 6, LN("l20").sf - 8], [LN("l21").sf, EV_END + 20]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m];
  switch (m) {
    case "hook": return <ScrHook t={t} />;
    case "book": return <ScrBook t={t} tc={{ pan: cue("l03", "panic") - M0.book, cop: LN("l04").sf - 6 - M0.book, ed: LN("l05").sf - 8 - M0.book }} />;
    case "cycles": return <ScrCycles t={t} tr={[cue("l06", "panics") - M0.cycles, cue("l06", "high") - M0.cycles, cue("l06", "low") - M0.cycles]} />;
    case "market": return <ScrMarket t={t} tg={cue("l11", "fell") - M0.market} t99={LN("l09").sf - M0.market + 6} t07={cue("l09", "2007") - M0.market} t23={cue("l09", "2023") - M0.market} />;
    case "score": return <ScrScore t={t} tm={cue("l13", "arrived") - M0.score - 40} />;
    case "proj": return <ScrProject t={t} />;
    case "roadmap": { const ts = ["review", "systematically", "research", "rebalance", "prepare"].map((w) => cue("l17", w) - M0.roadmap); const hot = ts.reduce((h, a, i) => (t >= a ? i : h), -1); return <ScrRoadmap t={t} tr={ts.map((a) => a - 8)} hot={hot} />; }
    case "assets": return <ScrAssets t={t} />;
    default: return <ScrFinal t={t} />;
  }
};
const lapMode = (m: Mode) => (m === "book" ? "loc" : m === "market" || m === "proj" || m === "final" ? "fred" : m === "score" ? "calc" : "dash");
const LapContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => { const t = f - M0[m]; const k = lapMode(m); return k === "loc" ? <LapLoc t={t} /> : k === "fred" ? <LapFred t={t} /> : k === "calc" ? <LapCalc t={t} /> : <LapDash t={t} />; };
const GLOW: Record<Mode, string> = { hook: "#6EA8FF", book: "#E6C98A", cycles: "#FFB454", market: "#7CE6B0", score: "#FF8A8A", proj: "#FFB454", roadmap: "#8B5CF6", assets: "#8B5CF6", final: "#C6FF3D" };
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = insAt(f);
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
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l22").ef + 14) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5); const col = w0.who === "C" ? "#D97757" : "#38D6F5";
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: "rgba(8,12,24,.9)", border: `1.5px solid ${K.line}`, zIndex: 95, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}>
    <div style={{ display: "inline-block", background: col, color: w0.who === "C" ? "#fff" : "#04202a", fontFamily: sans, fontWeight: 900, fontSize: 24, padding: "2px 16px", borderRadius: 10, letterSpacing: 2 }}>{w0.who === "C" ? "CLAUDE" : "AGENTOON"}</div>
    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: sans, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.1 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? col : "transparent", color: act ? (w0.who === "C" ? "#fff" : "#04202a") : "#fff", transform: `scale(${act ? 0.92 + 0.08 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};

/* ============ world ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    {pk === "A" || pk === "B" ? <RobotSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
    {pk === "C" ? <RobotStanding /> : null}</div>);
};
const WorldFront: React.FC = () => { const f = useCurrentFrame(); const cam = camAt(f); const pk = cam.pk; return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><ClaudeLayer pk={pk} /></div>); };

const Over: React.FC = () => { const f = useCurrentFrame(); const t2 = LN("l01").sf; return (<>
  <Kin text="AN 1875 MARKET PREDICTION." a={1} y={450} size={62} c={K.white} out={LN("l02").sf + 60} />
  <Kin text="WHAT ABOUT 2026?" a={10} y={540} size={84} c={K.high} out={LN("l02").sf + 60} />
  {f > LN("l03").sf - 8 && f < LN("l03").sf + 30 ? <div style={{ position: "absolute", left: 40, top: 430, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.low, letterSpacing: 3, opacity: pr(f, LN("l03").sf, LN("l03").sf + 8) * (1 - pr(f, LN("l03").sf + 22, LN("l03").sf + 30)), zIndex: 66 }}>WHO WAS SAMUEL BENNER?</div> : null}
  {void t2}</>); };

export const Ep31: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep31-mix.wav")} />
    <WorldBack /><Screens /><WorldFront />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)", zIndex: 50, pointerEvents: "none" }} />
    <Sequence from={0} durationInFrames={EP31_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 05</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1810, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 19, color: "rgba(242,245,255,.78)", zIndex: 96 }}>For educational purposes only. Historical patterns do not guarantee future results.</div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 1846, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 14, color: "rgba(242,245,255,.5)", zIndex: 96 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production · not financial advice</div>
  </AbsoluteFill>
);
export const Ep31Cover: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Img src={staticFile("ep31/plates/S_M_monitor.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <ScreenSurface quad={(QD as any).S_M_monitor.screens.screen_mon as P2[]} w={1600} h={900} glow="#6EA8FF" z={24}><ScrHook t={70} /></ScreenSurface>
    <Img src={staticFile("ep31/plates/S_M_monitor_fg.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.92) 0%, rgba(6,10,20,.55) 42%, rgba(6,10,20,0) 62%)", zIndex: 40 }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, letterSpacing: 2, zIndex: 50 }}>
      <div style={{ fontSize: 60, color: K.high }}>A 150-YEAR-OLD</div><div style={{ fontSize: 92, lineHeight: 1.05 }}>INVESTMENT PREDICTION</div><div style={{ fontSize: 150, color: K.low, lineHeight: 1.05 }}>2026?</div></div>
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 50 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 32, color: K.dim, zIndex: 50 }}>The Benner Cycle · what history can — and can’t — tell us</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 70, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 20, color: "rgba(242,245,255,.7)", zIndex: 50 }}>For educational purposes only. Historical patterns do not guarantee future results.</div>
  </AbsoluteFill>);
