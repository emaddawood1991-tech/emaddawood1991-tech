import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep43-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { K, sans, pr, ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { ScrTasks, ScrRepo, ScrInstall, ScrHook, ScrPkg, ScrEdit, ScrPlan, ScrViral, ScrVoice, ScrGrid, ScrFinal, LapCmd } from "./screens43";

/** Episode 43 (Style 1 · Episode 07): CLAUDE CODE, YOUR AI YOUTUBE PRODUCTION TEAM. PREVIEW.
 *  Engines: Blender 5.3 (approved office plates, reused unchanged), Remotion (everything else: rainy Downtown Dubai skyline layer, screens, characters, text).
 *  The skyline is a stylised vector illustration clipped to the office window glass; no new Blender render and no 3D Dubai model exists in the repo. */
export const EP43_FRAMES = TL.frames as number;
type Ln = { id: string; who: "A" | "C"; scene: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; who: "A" | "C"; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lipAt = (lip: { fps: number; a: number[] }, f: number) => { const t = (f / 30) * lip.fps; const i = Math.floor(t); const a = lip.a[i] ?? 0, b = lip.a[i + 1] ?? a; return a + (b - a) * (t - i); };
const LA = TL.lipA as { fps: number; a: number[] }, LC = TL.lipC as { fps: number; a: number[] };

/* ============ plates (approved Style 1 office, lamp-fixed plates from Ep34) ============ */
type PK = "A" | "B" | "C";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door" };
const PL: Record<PK, { img: string; fg: string; robot: { cx: number; top: number; w: number }; claude: { xr: [number, number]; feet: number; size: number } }> = {
  A: { img: "ep34/plates_fix/S_A_wide.png", fg: "ep34/plates_fix/S_A_wide_fg.png", robot: { cx: 540, top: 994, w: 270 }, claude: { xr: [380, 745], feet: 1272, size: 147 } },
  B: { img: "ep34/plates_fix/S_B_medium.png", fg: "ep34/plates_fix/S_B_medium_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [600, 756], feet: 1404, size: 265 } },
  C: { img: "ep34/plates_fix/S_C_door.png", fg: "ep34/plates_fix/S_C_door_fg.png", robot: { cx: 480, top: 916, w: 486 }, claude: { xr: [560, 735], feet: 1062, size: 118 } },
};
/** Window layers (same Blender window-glass masks): Dubai skyline behind the glass, rain outside the glass. Switch off with the flags. */
const SKY_ENABLED = true, RAIN_ENABLED = true;
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
};
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam };
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];
const ctr = (pk: PK, n: "screen_mon" | "screen_lap") => { const q = mq(pk, n); return { x: q.reduce((s, p) => s + p[0], 0) / 4, y: q.reduce((s, p) => s + p[1], 0) / 4 }; };
const MA = ctr("A", "screen_mon");
const EV_END = EP43_FRAMES;
const Z = (dx = 0, dy = 0, s = 2.6) => ({ s, ox: MA.x + dx, oy: MA.y + dy });
const BM = (a: Cam, b: Cam) => [a, b] as const;
const SEGS: Seg[] = [
  { a: 0, b: 56, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: 56, b: LN("l03").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.5) },
  { a: LN("l03").sf - 4, b: LN("l04").sf + 40, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l04").sf + 40, b: LN("l06").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l06").sf - 4, b: LN("l07").sf - 4, pk: "B", c0: { s: 1.05, ox: 480, oy: 1250 }, c1: { s: 1.15, ox: 480, oy: 1230 } },
  { a: LN("l07").sf - 4, b: LN("l09").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l09").sf - 4, b: LN("l10").sf + 30, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.12, ox: 480, oy: 1250 } },
  { a: LN("l10").sf + 30, b: LN("l11").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l11").sf - 4, b: LN("l12").sf - 4, pk: "B", c0: { s: 1.0, ox: 480, oy: 1300 }, c1: { s: 1.1, ox: 480, oy: 1250 } },
  { a: LN("l12").sf - 4, b: LN("l13").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l13").sf - 4, b: LN("l14").sf + 30, pk: "C", c0: { s: 1.0, ox: 540, oy: 1100 }, c1: { s: 1.1, ox: 560, oy: 1100 } },
  { a: LN("l14").sf + 30, b: EV_END + 10, pk: "C", c0: { s: 1.1, ox: 560, oy: 1100 }, c1: { s: 1.0, ox: 540, oy: 1100 } },
];
void BM;
/** QC only: lets a still be rendered from a fixed camera (Ep43QC). */
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number }>(null);
const useCam = (f: number) => { const o = React.useContext(CamCtx); return o ?? camAt(f); };
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };

/* ============ robot ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const MONITOR_POINT: [string, number][] = [["l04", 60], ["l05", 20], ["l07", 20], ["l08", 20], ["l09", 24], ["l10", 20], ["l12", 20]];
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 3; alt++; } });
  MONITOR_POINT.forEach(([id, off]) => g.push({ type: "point", from: LN(id).sf + off, to: LN(id).sf + off + 40, hand: "R", angle: -62 }));
  return g;
})();
const rp = (f: number, standing = false) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: standing ? [{ type: "present", from: LN("l13").sf, to: LN("l13").ef, hand: "R" }, { type: "explain", from: LN("l14").sf, to: LN("l14").ef }, { type: "invite", from: LN("l14").sf + 120, to: LN("l14").ef + 40 }] : RGEST, walks: [], seed: 55 });
  const inW = (a: number, b: number) => f >= a && f <= b;
  if (!standing) {
    p.lookX = -12; p.lookY = 0;
    if (f < LN("l01").sf + 70) { p.lookX = -10; p.lookY = 3; p.head = 4 * Math.sin(f / 7); }
    if (inW(LN("l01").sf + 10, LN("l01").sf + 60)) { p.armL = 120 + 8 * Math.sin(f / 3); p.armR = -(120 + 8 * Math.sin(f / 3)); p.extL = p.extR = 1.1; p.mouth = "open"; }
    if (inW(LN("l03").sf - 4, LN("l04").sf + 52)) { p.lookX = 9; p.lookY = -2; }
    if (inW(LN("l06").sf, LN("l06").ef)) { p.lookX = 8; p.mouth = "worry"; }
    if (inW(LN("l13").sf - 2, LN("l13").ef + 10)) { p.lookX = 9; p.happy = true; }
    if (inW(LN("l05").sf + 120, LN("l05").ef)) p.mouth = "worry";
  } else { p.lookX = 0; p.lookY = 0; p.happy = inW(LN("l14").sf, LN("l14").ef + 40); }
  return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  const lean = ((f >= LN("l01").sf && f <= LN("l01").ef) ? 4 : 0) + Math.sin(f / 40) * 0.6;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transform: `rotate(${lean}deg)`, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f, true); const rw = 344; const x = 400, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude (approved mascot sprites from Ep34, unchanged) ============ */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, IDLE_detective: 60, TALK_detective: 30, LISTEN_detective: 60, POINT_detective: 36, THINK_detective: 60, WALK_detective: 36, TALK_clipboard: 30, POINT_clipboard: 36 };
const accAt = (f: number) => (f >= LN("l10").sf - 8 && f < LN("l11").sf - 8 ? "detective" : "none");
const UK: [number, number][] = [[0, 0], [LN("l02").ef - 36, 0], [LN("l03").sf - 6, 0.9], [LN("l12").ef, 0.9], [LN("l13").sf - 6, 0.5]];
const uAt = (f: number) => { for (let i = 0; i < UK.length - 1; i++) { const [a, ua] = UK[i], [b, ub] = UK[i + 1]; if (f >= a && f <= b) return ua + (ub - ua) * E((f - a) / Math.max(1, b - a)); } return f < UK[0][0] ? 0 : 0.9; };
const walking = (f: number) => UK.some((k, i) => i < UK.length - 1 && f >= k[0] && f <= UK[i + 1][0] && UK[i + 1][1] !== k[1] && UK[i + 1][0] - k[0] > 8);
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= LN("l14").sf - 6) return f > LN("l14").ef - 70 ? once("CELEBRATE_none", f - (LN("l14").ef - 70)) : loop("IDLE_none", f);
  if (talk) return loop(T("TALK"), f);
  if (!speaking && walking(f)) return loop(T("WALK"), f);
  if (f >= LN("l10").sf - 8 && f < LN("l10").sf + 70) return loop("THINK_detective", f);
  if (f < LN("l02").ef - 38) return loop("IDLE_none", f);
  return loop(has(`LISTEN_${acc}`) ? `LISTEN_${acc}` : T("IDLE"), f);
};
const ClaudeLayer: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const floor = pk === "C" && f >= LN("l13").sf - 8; const P = floor ? { xr: [650, 650] as [number, number], feet: 1572, size: 250 } : PL[pk].claude; const c = claudeFrame(f); const u = uAt(f); const x = P.xr[0] + (P.xr[1] - P.xr[0]) * u; const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: x - P.size / 2, top: P.feet - 0.81 * P.size, width: P.size, height: P.size, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 30, opacity: floor ? pr(f, LN("l13").sf - 8, LN("l13").sf) : f < UK[1][0] - 20 ? 0 : 1 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: P.size, height: P.size, display: "block" }} /></div>);
};

/* ============ screens: modes, inserts ============ */
const M0 = { tasks: 0, repo: LN("l02").sf - 4, install: LN("l04").sf - 6, hook: LN("l05").sf - 6, pkg: LN("l07").sf - 6, edit: LN("l08").sf - 6, plan: LN("l09").sf - 6, viral: LN("l10").sf - 6, voice: LN("l11").sf - 6, grid: LN("l12").sf - 6, final: LN("l13").sf - 6 };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "tasks"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[LN("l02").sf + 40, LN("l03").sf + 6], [LN("l04").sf + 10, LN("l05").sf - 4], [LN("l05").sf + 10, LN("l07").sf - 4], [LN("l07").sf + 10, LN("l08").sf - 4], [LN("l08").sf + 10, LN("l09").sf - 4], [LN("l09").sf + 10, LN("l10").sf - 4], [LN("l10").sf + 10, LN("l11").sf - 4], [LN("l11").sf + 8, LN("l12").sf - 4], [LN("l12").sf + 8, LN("l13").sf - 4]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m];
  switch (m) {
    case "tasks": return <ScrTasks t={t} />;
    case "repo": return <ScrRepo t={t} tc={{ dev: cue("l02", "developer") - M0.repo, mit: cue("l02", "mit") - M0.repo, third: LN("l03").sf - M0.repo }} />;
    case "install": return <ScrInstall t={t} />;
    case "hook": return <ScrHook t={t} tc={{ score: cue("l05", "forty") - M0.hook, why: cue("l05", "stakes") - M0.hook - 20 }} />;
    case "pkg": return <ScrPkg t={t} />;
    case "edit": return <ScrEdit t={t} />;
    case "plan": return <ScrPlan t={t} />;
    case "viral": return <ScrViral t={t} />;
    case "voice": return <ScrVoice t={t} />;
    case "grid": return <ScrGrid t={t} />;
    default: return <ScrFinal t={t} />;
  }
};
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => (<Sequence from={M0[m]} layout="none"><MonInner f={f} m={m} /></Sequence>);
const LAP: Record<Mode, [string, string, string]> = { tasks: ["claude", "One channel. Eleven skills.", "#38D6F5"], repo: ["/plugin marketplace add Jakeschincariol/youtube-agent-skill", "Plugin route, from the README.", "#FFB454"], install: ["/plugin install youtube-agent", "Or copy the skills folder.", "#3DDC97"], hook: ["/yt-script", "Five hooks. Scored.", "#FFB454"], pkg: ["/yt-package", "Title + thumbnail as one pairing.", "#38D6F5"], edit: ["/yt-edit", "Edit decision list from a transcript.", "#FF5D6C"], plan: ["/yt-plan", "A week that fits your hours.", "#3DDC97"], viral: ["/yt-viral", "What's working in a niche.", "#8B5CF6"], voice: ["voice.md", "Scripts that sound like you.", "#C6FF3D"], grid: ["/yt-audit", "Eleven skills. One workflow.", "#38D6F5"], final: ["/yt-script", "Build it once.", "#C6FF3D"] };
const LapContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => { const [c, s, col] = LAP[m]; return <LapCmd t={f - M0[m]} cmd={c} sub={s} c={col} />; };
const GLOW: Record<Mode, string> = { tasks: "#FFB454", repo: "#6EA8FF", install: "#3DDC97", hook: "#FFB454", pkg: "#38D6F5", edit: "#FF5D6C", plan: "#3DDC97", viral: "#8B5CF6", voice: "#C6FF3D", grid: "#38D6F5", final: "#C6FF3D" };
const Screens: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = insAt(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")); const ql = xf(mq(pk, "screen_lap")); const on = pr(f, 0, 14); const qIns = lerpQ(qm, INSQ, ins);
  const swap = pr(f, cam.a, cam.a + 8);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={GLOW[m]} on={on} z={24} flat={ins > 0.98}>
      {blend < 1 && m !== prev ? <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}><MonContent f={f} m={prev} /></div> : null}<div style={{ position: "absolute", inset: 0, opacity: m === prev ? 1 : blend }}><MonContent f={f} m={m} /></div></ScreenSurface>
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
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? "#FFB454" : "transparent", color: act ? "#101828" : "#fff", transform: `scale(${act ? 0.9 + 0.1 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => { const f = useCurrentFrame(); const W = (i: number) => ({ a: INS[i][0] + 4, out: INS[i][1] - 4 }); const Y = 1034; return (<>
  <Kin text="11 SKILLS. ONE TEAM." a={LN("l01").sf + 50} y={450} size={78} c={K.white} out={LN("l02").sf - 6} />
  <Kin text="FREE · MIT · THIRD-PARTY" a={W(0).a} y={Y} size={62} c={K.low} out={W(0).out} />
  <Kin text="INSTALL" a={W(1).a} y={Y} size={72} c={K.green} out={W(1).out} />
  <Kin text="21 HOOK FORMULAS" a={W(2).a} y={Y} size={66} c={K.high} out={W(2).out} />
  <Kin text="TITLE + THUMBNAIL" a={W(3).a} y={Y} size={64} c={K.low} out={W(3).out} />
  <Kin text="EDIT DECISION LIST" a={W(4).a} y={Y} size={62} c={K.panic} out={W(4).out} />
  <Kin text="A WEEK, NOT A MONTH" a={W(5).a} y={Y} size={62} c={K.green} out={W(5).out} />
  <Kin text="LEARN. DON'T COPY." a={W(6).a} y={Y} size={64} c={K.violet} out={W(6).out} />
  <Kin text="YOUR VOICE FIRST" a={W(7).a} y={Y} size={64} c={K.lime} out={W(7).out} />
  <Kin text="NOTHING PUBLISHES ITSELF" a={W(8).a} y={Y} size={56} c={K.lime} out={W(8).out} />
  {f > LN("l13").sf - 4 ? (<div style={{ position: "absolute", left: 590, top: 1090, width: 450, zIndex: 66, fontFamily: sans, fontWeight: 900, textAlign: "right" }}>
    <div style={{ fontSize: 46, color: K.lime, letterSpacing: 2, opacity: pr(f, LN("l14").sf, LN("l14").sf + 10), transform: `translateY(${(1 - pr(f, LN("l14").sf, LN("l14").sf + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>SAVE THIS VIDEO</div>
    <div style={{ marginTop: 10, fontSize: 42, color: K.high, opacity: pr(f, LN("l14").sf + 70, LN("l14").sf + 80), transform: `translateY(${(1 - pr(f, LN("l14").sf + 70, LN("l14").sf + 80)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div>
    <div style={{ marginTop: 14, fontSize: 30, color: K.low, opacity: pr(f, LN("l14").sf + 130, LN("l14").sf + 140), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>BUILD IT ONCE. REUSE IT.</div></div>) : null}</>); };

/* ============ world ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    {SKY_ENABLED ? <DubaiSkyline key={"s" + pk} plate={RAIN[pk]}>{RAIN_ENABLED ? <RainWindow key={pk} plate={RAIN[pk]} unmasked /> : null}</DubaiSkyline> : RAIN_ENABLED ? <RainWindow key={pk} plate={RAIN[pk]} /> : null}
    {pk === "A" || pk === "B" ? <RobotSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
    {pk === "C" ? <RobotStanding /> : null}</div>);
};
const WorldFront: React.FC = () => { const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><ClaudeLayer pk={pk} /></div>); };

export const Ep43: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep43-mix.wav")} />
    <WorldBack /><Screens /><WorldFront />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)", zIndex: 50, pointerEvents: "none" }} />
    <Sequence from={0} durationInFrames={EP43_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 07</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1820, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.72)", zIndex: 96 }}>Third-party skills by Jakeschincariol (MIT), not a Claude Code feature · GitHub capture and tool output are real; diagrams labelled · Dubai skyline is a stylised illustration · Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>
);
export const Ep43QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "A", s = 1.7, ox = 450, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100 }}><Ep43 /></CamCtx.Provider>);

/* ============ Instagram / TikTok cover (1080x1920) ============ */
export const Ep43Cover: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Sequence from={-100} layout="none"><CamCtx.Provider value={{ pk: "A", s: 1.55, ox: 520, oy: 1220, a: -100 }}><AbsoluteFill><WorldBack /><Screens /><WorldFront /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.94) 0%, rgba(6,10,20,.62) 36%, rgba(6,10,20,0) 56%, rgba(6,10,20,0) 80%, rgba(6,10,20,.85) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, zIndex: 70 }}>
      <div style={{ fontSize: 60, color: K.high, letterSpacing: 6 }}>CLAUDE CODE</div>
      <div style={{ fontSize: 150, lineHeight: 1.0, letterSpacing: 2, textShadow: `0 0 50px ${K.low}66, 0 8px 0 rgba(0,0,0,.5)` }}>YOUR AI</div>
      <div style={{ fontSize: 150, lineHeight: 1.0, color: K.lime, letterSpacing: 2, textShadow: `0 0 50px ${K.lime}66, 0 8px 0 rgba(0,0,0,.5)` }}>YOUTUBE TEAM</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4, zIndex: 70 }}>11 FREE THIRD-PARTY SKILLS · EP. 07</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.65)", zIndex: 70 }}>Skills by Jakeschincariol (MIT), not a Claude Code feature · Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>);
