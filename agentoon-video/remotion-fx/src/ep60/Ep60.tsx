import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep60-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { K, sans, pr, ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { LapCmd } from "../ep43/screens43";
import { ScrTasks, ScrAnn, ScrPipe, ScrFifty, ScrModel, ScrPrice, ScrOut, ScrEnd } from "./screens60";

/** Episode 60 (Style 1 · Episode 08): CLAUDE GOT AN UPGRADE. MY BUDGET DIDN'T! PREVIEW.
 *  Engines: Blender 5.3 plates of the approved office (reused unchanged), Remotion for everything else. Robot voice: local Chatterbox robot voice; Claude mascot voice: Kokoro am_michael (approved mascot voice). */
export const EP60_FRAMES = TL.frames as number;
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
/** Robot sits on the LEFT, Claude on the RIGHT in every plate. */
const PL: Record<PK, { img: string; fg: string; robot: { cx: number; top: number; w: number }; claude: { x: number; feet: number; size: number } }> = {
  A: { img: "ep34/plates_fix/S_A_wide.png", fg: "ep34/plates_fix/S_A_wide_fg.png", robot: { cx: 470, top: 994, w: 270 }, claude: { x: 700, feet: 1272, size: 147 } },
  B: { img: "ep34/plates_fix/S_B_medium.png", fg: "ep34/plates_fix/S_B_medium_fg.png", robot: { cx: 430, top: 916, w: 486 }, claude: { x: 800, feet: 1404, size: 265 } },
  C: { img: "ep34/plates_fix/S_C_door.png", fg: "ep34/plates_fix/S_C_door_fg.png", robot: { cx: 360, top: 916, w: 486 }, claude: { x: 700, feet: 1576, size: 310 } },
};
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
const EV_END = EP60_FRAMES;
const Z = (dx = 0, dy = 0, s = 2.6) => ({ s, ox: MA.x + dx, oy: MA.y + dy });
const SEGS: Seg[] = [
  { a: 0, b: LN("l02").sf - 3, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.16, ox: 520, oy: 1180 } },
  { a: LN("l02").sf - 3, b: LN("l04").sf - 3, pk: "C", c0: { s: 1.5, ox: 520, oy: 1320 }, c1: { s: 1.7, ox: 560, oy: 1310 } },
  { a: LN("l04").sf - 3, b: LN("l05").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.5) },
  { a: LN("l05").sf - 4, b: LN("l06").sf - 4, pk: "C", c0: { s: 1.45, ox: 480, oy: 1310 }, c1: { s: 1.6, ox: 470, oy: 1300 } },
  { a: LN("l06").sf - 4, b: LN("l07").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.6) },
  { a: LN("l07").sf - 4, b: LN("l08").sf - 4, pk: "C", c0: { s: 1.5, ox: 560, oy: 1330 }, c1: { s: 1.66, ox: 580, oy: 1320 } },
  { a: LN("l08").sf - 4, b: LN("l09").sf - 4, pk: "C", c0: { s: 1.75, ox: 430, oy: 1300 }, c1: { s: 1.95, ox: 430, oy: 1290 } },
  { a: LN("l09").sf - 4, b: LN("l11").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(50, 135, 2.55) },
  { a: LN("l11").sf - 4, b: LN("l12").sf - 6, pk: "C", c0: { s: 1.45, ox: 540, oy: 1320 }, c1: { s: 1.6, ox: 540, oy: 1310 } },
  { a: LN("l12").sf - 6, b: EV_END + 10, pk: "C", c0: { s: 1.3, ox: 480, oy: 1300 }, c1: { s: 1.0, ox: 540, oy: 1100 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };
const useCam = (f: number) => { const o = React.useContext(CamCtx); return o ?? camAt(f); };

/* ============ robot (left) ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 3; alt++; } });
  return g;
})();
const rp = (f: number, standing = false) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: RGEST, walks: [], seed: 61 });
  const inW = (a: number, b: number) => f >= a && f <= b;
  const spk = A_LINES.some((l) => f >= l.sf - 2 && f <= l.ef + 4);   // never override the audio-driven mouth while the robot speaks
  p.lookX = 8; p.lookY = 0;
  if (inW(LN("l01").sf - 4, LN("l02").sf)) p.lookY = -4;                                   // watching the task cards
  if (inW(LN("l03").sf - 6, LN("l03").ef + 4)) { p.armL = 100; p.extL = 1.1; }              // "Another upgrade?"
  if (inW(LN("l07").sf, LN("l07").ef)) { p.lookX = 10; if (!spk) p.mouth = "worry"; }
  if (inW(LN("l08").sf - 8, LN("l09").sf - 4)) { p.armL = 125 + 6 * Math.sin(f / 2.5); p.armR = -(125 + 6 * Math.sin(f / 2.5)); p.extL = p.extR = 1.15; if (!spk) p.mouth = "worry"; p.head = 5 * Math.sin(f / 3); }  // shocked by the 50
  if (inW(LN("l10").sf - 4, LN("l12").ef + 40)) p.happy = true;
  if (inW(LN("l12").sf, LN("l12").ef)) { p.lookX = 0; }
  const speakingNow = A_LINES.some((l) => f >= l.sf - 2 && f <= l.ef + 4);
  if (!speakingNow && !inW(LN("l08").sf - 8, LN("l09").sf - 4) && !inW(LN("l03").sf - 6, LN("l03").ef + 4)) {   // listening: nods and small hand sway so the robot never freezes
    p.head = (p.head ?? 0) + 3.5 * Math.sin(f / 9); p.armL = (p.armL ?? 0) + 5 * Math.sin(f / 17); p.armR = (p.armR ?? 0) - 5 * Math.sin(f / 17 + 1);
  }
  void standing; return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
/** Standing robot, full body with both legs and a contact shadow (permanent legs rule). */
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f, true); const rw = 344; const x = PL.C.robot.cx, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude (approved mascot sprites from Ep34, unchanged; four short legs) ============ */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 36, IDLE_laptop: 60, TALK_laptop: 30, WALK_laptop: 36, TALK_clipboard: 30, POINT_clipboard: 36, TALK_lightbulb: 30, IDLE_headphones: 60 };
const accAt = (f: number) => (f < LN("l04").sf - 3 ? "laptop" : f >= LN("l05").sf - 4 && f < LN("l07").sf ? "clipboard" : f >= LN("l09").sf - 4 && f < LN("l09").ef + 8 ? "lightbulb" : "none");
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= LN("l11").sf - 2 && f < LN("l12").sf + 10) return once("CELEBRATE_none", f - (LN("l11").sf - 2));
  if (talk) return loop(T("TALK"), f);
  if (f >= LN("l03").sf && f < LN("l04").sf) return loop("LISTEN_none", f);
  if (f >= LN("l07").ef && f < LN("l09").sf) return loop("LISTEN_none", f);
  return loop(T("IDLE"), f);
};
const ClaudeLayer: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].claude; const c = claudeFrame(f); const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: P.x - P.size / 2, top: P.feet - 0.81 * P.size, width: P.size, height: P.size, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 30 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: P.size, height: P.size, display: "block" }} /></div>);
};

/* ============ screens: modes + inserts ============ */
const M0 = { tasks: 0, ann: LN("l04").sf - 6, pipe: LN("l06").sf - 6, fifty: LN("l07").sf - 6, model: LN("l09").sf - 6, price: cue("l09", "ones") + 8, out: LN("l09").ef + 10, end: LN("l11").sf };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "tasks"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[LN("l04").sf + 10, LN("l05").sf - 4], [LN("l06").sf + 10, LN("l07").sf - 4], [LN("l07").sf + 6, LN("l08").sf - 4], [LN("l09").sf + 4, LN("l11").sf - 4]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m];
  switch (m) {
    case "tasks": return <ScrTasks t={t} />;
    case "ann": return <ScrAnn t={t} tc={{ date: cue("l04", "opus") - M0.ann, hours: cue("l04", "long") - M0.ann - 8, vision: cue("l04", "visual") - M0.ann }} />;
    case "pipe": return <ScrPipe t={t} />;
    case "fifty": return <ScrFifty t={t} />;
    case "model": return <ScrModel t={t} tc={{ sonnet: cue("l09", "sonnet") - M0.model - 4, opus: cue("l09", "opus") - M0.model - 4 }} />;
    case "price": return <ScrPrice t={t} />;
    case "out": return <ScrOut t={t} tOut={LN("l10").sf - M0.out - 4} />;
    default: return <ScrEnd t={t} />;
  }
};
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => (<Sequence from={M0[m]} layout="none"><div style={{ position: "absolute", inset: 0, transformOrigin: "50% 45%", transform: `scale(${1 + Math.min(0.035, 0.00035 * Math.max(0, f - M0[m]))})` }}><MonInner f={f} m={m} /></div></Sequence>);
const LAP: Record<Mode, [string, string, string]> = { tasks: ["claude", "Five tasks. One screen.", "#38D6F5"], ann: ["claude --model opus", "Opus 5.6", "#D97757"], pipe: ["research → script → review", "Our workflow.", "#FFB454"], fifty: ["plan 50 videos", "Budget check?", "#FF5D6C"], model: ["/model", "Pick the model.", "#3DDC97"], price: ["API prices", "Per million tokens.", "#38D6F5"], out: ["3 ideas · nothing published", "Real output.", "#3DDC97"], end: ["claude", "Right model. Right job.", "#C6FF3D"] };
const LapContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => { const [c, s, col] = LAP[m]; return <LapCmd t={f - M0[m]} cmd={c} sub={s} c={col} />; };
const GLOW: Record<Mode, string> = { tasks: "#FFB454", ann: "#D97757", pipe: "#FFB454", fifty: "#FF5D6C", model: "#3DDC97", price: "#38D6F5", out: "#3DDC97", end: "#C6FF3D" };
const Screens: React.FC<{ noIns?: boolean }> = ({ noIns }) => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = noIns ? 0 : insAt(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")); const ql = xf(mq(pk, "screen_lap")); const on = pr(f, 0, 14); const qIns = lerpQ(qm, INSQ, ins);
  const swap = pr(f, cam.a, cam.a + 8);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={GLOW[m]} on={on} z={24} flat={ins > 0.98}>
      {blend < 1 && m !== prev ? <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}><MonContent f={f} m={prev} /></div> : null}<div style={{ position: "absolute", inset: 0, opacity: m === prev ? 1 : blend }}><MonContent f={f} m={m} /></div></ScreenSurface>
    <ScreenSurface quad={ql} w={1500} h={955} glow="#7EA8FF" on={on} z={23}><LapContent f={f} m={m} /></ScreenSurface>
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.45 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/** Reaction window under the monitor inserts: the same office (plate B) with both characters reacting, so they act in every scene and the lower frame is never empty. */
const PIP_INS = [0, 1, 3];
const pipAt = (f: number) => { let p = 0; for (const i of PIP_INS) { const [a, b] = INS[i]; p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); } return p; };
const pipStart = (f: number) => { let a = INS[PIP_INS[0]][0]; for (const i of PIP_INS) if (f >= INS[i][0] - 16) a = INS[i][0]; return a; };
const Pip: React.FC = () => { const f = useCurrentFrame(); const p = pipAt(f); if (p < 0.02) return null; const k = 1.2 + Math.min(0.12, 0.0007 * Math.max(0, f - pipStart(f))); const tx = 510 - k * 575, ty = 305 - k * 1330;
  return (<div style={{ position: "absolute", left: 30, top: 1128, width: 1020, height: 610, borderRadius: 26, overflow: "hidden", border: `3px solid ${K.line}`, zIndex: 58, opacity: p, transform: `translateY(${(1 - p) * 70}px)`, boxShadow: "0 18px 44px rgba(0,0,0,.55)", background: "#06080f" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})` }}><CamCtx.Provider value={{ pk: "C", s: 1, ox: 540, oy: 960, a: -100 }}><WorldBack /><Screens noIns /><WorldFront /></CamCtx.Provider></div></div>); };

/* ============ overlays: task cards, calculator, kinetic type, captions ============ */
const Kin: React.FC<{ text: string; a: number; y: number; size?: number; c?: string; out?: number }> = ({ text, a, y, size = 96, c = K.white, out }) => { const f = useCurrentFrame(); const o = out ? 1 - pr(f, out, out + 8) : 1; return (<div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: size, color: c, letterSpacing: 2, zIndex: 66, opacity: o, textShadow: `0 0 40px ${K.high}88, 0 5px 0 rgba(0,0,0,.55)` }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 1.2, fps: 30, config: { damping: 10, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>{ch}</span>; })}</div>); };
const CARDS: [string, string][] = [["RESEARCH", "#38D6F5"], ["SCRIPTS", "#FFB454"], ["STORYBOARDS", "#8B5CF6"], ["CAPTIONS", "#3DDC97"], ["RENDER", "#FF5D6C"]];
const TaskCards: React.FC = () => { const f = useCurrentFrame(); const a = LN("l01").sf + 14, b = LN("l03").sf + 28; if (f < a || f > b + 12) return null;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 62, pointerEvents: "none" }}>{CARDS.map(([n, c], i) => { const p = pr(f, a + i * 5, a + i * 5 + 12) * (1 - pr(f, b, b + 10)); const x = 70 + (i % 3) * 330 + (i > 2 ? 160 : 0), y = 470 + Math.floor(i / 3) * 150 + Math.sin(f / 14 + i) * 10; const prog = Math.min(1, ((f - a) * 0.02 * (0.8 + i * 0.12)) % 1.1);
    return (<div key={n} style={{ position: "absolute", left: x, top: y, width: 300, height: 118, borderRadius: 18, border: `4px solid ${c}`, background: "rgba(8,12,24,.88)", opacity: p, transform: `perspective(900px) rotateY(${-18 + i * 4}deg) scale(${0.85 + 0.15 * p})`, boxShadow: `0 14px 36px rgba(0,0,0,.5), 0 0 24px ${c}55` }}>
      <div style={{ position: "absolute", left: 18, top: 12, fontFamily: sans, fontWeight: 900, fontSize: 30, color: c, letterSpacing: 2 }}>{n}</div>
      <div style={{ position: "absolute", left: 18, right: 18, top: 70, height: 16, borderRadius: 8, background: "rgba(255,255,255,.12)", overflow: "hidden" }}><div style={{ width: `${Math.min(1, prog) * 100}%`, height: "100%", background: c }} /></div>
      <div style={{ position: "absolute", right: 16, top: 14, fontFamily: sans, fontWeight: 900, fontSize: 26, color: prog >= 1 ? "#3DDC97" : "#93A2C4" }}>{prog >= 1 ? "✓" : "…"}</div></div>); })}</div>); };
/** Illustrative calculator the robot opens at the "fifty" line (joke prop, labelled). */
const Calc: React.FC = () => { const f = useCurrentFrame(); const a = LN("l08").sf - 6, b = LN("l09").sf + 4; if (f < a || f > b + 6) return null; const p = spring({ frame: f - a, fps: 30, config: { damping: 11, stiffness: 190, mass: 0.7 } }) * (1 - pr(f, b, b + 6));
  const shake = f > LN("l08").ef ? Math.sin(f * 1.9) * 4 : 0; const disp = f < LN("l08").sf + 26 ? "50×" : f < LN("l08").ef + 4 ? "50×???" : "ERROR";
  return (<div style={{ position: "absolute", left: 336 + shake, top: 1300 - 50 * (1 - p), width: 160, height: 166, borderRadius: 14, background: "#202838", border: "5px solid #8795b5", transform: `scale(${p}) rotate(-5deg)`, zIndex: 28, boxShadow: "0 18px 30px rgba(0,0,0,.55)" }}>
    <div style={{ margin: 8, height: 36, borderRadius: 7, background: "#b7f7c8", color: "#0a1a10", fontFamily: sans, fontWeight: 900, fontSize: 22, textAlign: "right", padding: "6px 8px", letterSpacing: 1, whiteSpace: "nowrap", overflow: "hidden" }}>{disp}</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 5, padding: "0 9px" }}>{Array.from({ length: 12 }).map((_, i) => (<div key={i} style={{ height: 22, borderRadius: 8, background: i % 4 === 3 ? "#d97757" : "#3a4660" }} />))}</div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 2, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 10, color: "#93A2C4" }}>ILLUSTRATIVE PROP</div></div>); };
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l12").ef + 14) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5); const col = w0.who === "C" ? "#D97757" : "#38D6F5";
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: "rgba(8,12,24,.9)", border: `1.5px solid ${K.line}`, zIndex: 95, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}>
    <div style={{ display: "inline-block", background: col, color: w0.who === "C" ? "#fff" : "#04202a", fontFamily: sans, fontWeight: 900, fontSize: 24, padding: "2px 16px", borderRadius: 10, letterSpacing: 2 }}>{w0.who === "C" ? "CLAUDE" : "AGENTOON"}</div>
    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: sans, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.1 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? "#FFB454" : "transparent", color: act ? "#101828" : "#fff", transform: `scale(${act ? 0.9 + 0.1 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => { const f = useCurrentFrame(); const Y = 1034; const W = (i: number) => ({ a: INS[i][0] + 4, out: INS[i][1] - 4 }); return (<>
  <Kin text="CLAUDE JUST GOT SMARTER!" a={LN("l02").sf} y={820} size={58} c={K.white} out={LN("l03").ef + 2} />
  <Kin text="OPUS 5.6 · DEC 21, 2026" a={W(0).a} y={Y} size={56} c={K.high} out={W(0).out} />
  <Kin text="OUR WORKFLOW" a={W(1).a} y={Y} size={64} c={K.low} out={W(1).out} />
  <Kin text="50?!" a={W(2).a} y={Y} size={90} c={K.panic} out={W(2).out} />
  <Kin text="RIGHT MODEL. RIGHT JOB." a={W(3).a} y={Y} size={56} c={K.lime} out={LN("l10").sf - 6} />
  {f > LN("l12").sf - 8 ? (<div style={{ position: "absolute", left: 560, top: 1090, width: 480, zIndex: 66, fontFamily: sans, fontWeight: 900, textAlign: "right" }}>
    <div style={{ fontSize: 46, color: K.lime, letterSpacing: 2, opacity: pr(f, LN("l12").sf, LN("l12").sf + 10), transform: `translateY(${(1 - pr(f, LN("l12").sf, LN("l12").sf + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>SMARTER SPENDING</div>
    <div style={{ marginTop: 10, fontSize: 42, color: K.high, opacity: pr(f, LN("l12").sf + 40, LN("l12").sf + 50), transform: `translateY(${(1 - pr(f, LN("l12").sf + 40, LN("l12").sf + 50)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div>
    <div style={{ marginTop: 14, fontSize: 28, color: K.low, opacity: pr(f, LN("l12").sf + 70, LN("l12").sf + 80), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div>) : null}</>); };

/* ============ world ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <DubaiSkyline key={"s" + pk} plate={RAIN[pk]}><RainWindow key={pk} plate={RAIN[pk]} unmasked /></DubaiSkyline>
    {pk === "A" || pk === "B" ? <RobotSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
    {pk === "C" ? <><RobotStanding /><Calc /></> : null}</div>);
};
const WorldFront: React.FC = () => { const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><ClaudeLayer pk={pk} /></div>); };

export const Ep60: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep60-mix.wav")} />
    <WorldBack /><Screens /><WorldFront />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)", zIndex: 50, pointerEvents: "none" }} />
    <TaskCards />
    <Pip />
    <Sequence from={0} durationInFrames={EP60_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 08</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1820, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 19, color: "rgba(242,245,255,.78)", zIndex: 96 }}>Facts, prices, page capture, /model text and Opus output are real (2026-12-26) · task cards, workflow, "50 videos" and calculator are illustrations · Dubai skyline is stylised · Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>
);
export const Ep60QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1.2, ox = 560, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100 }}><Ep60 /></CamCtx.Provider>);

/* ============ Instagram / TikTok cover (1080x1920): standing wide shot, both legs visible ============ */
export const Ep60Cover: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Sequence from={-100} layout="none"><CamCtx.Provider value={{ pk: "C", s: 1.22, ox: 520, oy: 1250, a: -100 }}><AbsoluteFill><WorldBack /><Screens /><WorldFront /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.94) 0%, rgba(6,10,20,.62) 38%, rgba(6,10,20,0) 58%, rgba(6,10,20,0) 82%, rgba(6,10,20,.85) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, zIndex: 70 }}>
      <div style={{ fontSize: 64, color: "#D97757", letterSpacing: 6 }}>OPUS 5.6 IS HERE</div>
      <div style={{ fontSize: 118, lineHeight: 1.02, letterSpacing: 2, textShadow: `0 0 50px ${K.low}66, 0 8px 0 rgba(0,0,0,.5)` }}>CLAUDE GOT AN UPGRADE.</div>
      <div style={{ fontSize: 118, lineHeight: 1.02, color: K.lime, letterSpacing: 2, textShadow: `0 0 50px ${K.lime}66, 0 8px 0 rgba(0,0,0,.5)` }}>MY BUDGET DIDN'T!</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4, zIndex: 70 }}>PICK THE RIGHT MODEL · EP. 08</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.65)", zIndex: 70 }}>Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>);
