import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import TL from "../../public/data/ep38v-timeline.json";
import EX from "../../public/data/ep38-extra.json";
import { CubeLayer, ROBOT, applyTasks, clamp, E, lerp, DONE, slotC } from "../style3/cubesV";
import { RM } from "../style3/cubesV";

/** STYLE 3 · CREATOR GROWTH ACADEMY · EPISODE 01 — HOW TO TURN VIEWS INTO BUYERS (repo episode 38). PREVIEW.
 *  Engines: Blender 5.3 (approved Style 1 office, desk cleared; physical cube sprites + three-quarter overhead shot rendered from the real 3D cubes),
 *  Remotion (original Robot2 teacher, two-hand grip IK, camera, typography, overlays, composition). Original Agentoon.ai robot only. */
export const EP38V_FRAMES = TL.frames as number;
const FPS = 30;
const sans = "Inter, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif";
const Y = "#F2C94C", G = "#1B9B54", GL = "#3CFF8C", INK = "#15110A", W = "#FFFFFF";
const LINES = TL.lines as { id: string; scene: string; sf: number; ef: number }[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const pr = (t: number, a: number, b: number) => E((t - a) / (b - a));

/* ================= camera =================  (t seconds, scale, centre x, centre y) – the centre maps to screen (540,1330) */
type Key = [number, number, number, number];
const CAMB0: Key[] = [[0, 1.55, 360, 1235], [1.7, 1.45, 380, 1230], [2.8, 1.3, 450, 1210], [4.3, 1.3, 450, 1210], [5.0, 2.6, 420, 1195], [6.6, 2.6, 440, 1185], [7.3, 1.5, 360, 1250], [9.6, 1.4, 400, 1245], [11.6, 1.9, 300, 1235], [12.5, 1.9, 300, 1235], [13.4, 1.3, 450, 1210],
  [14.0, 1.45, 450, 1250], [20.0, 1.7, 450, 1235], [20.6, 1.45, 540, 1230], [21.0, 1.45, 560, 1215], [31.7, 1.8, 620, 1125], [33.7, 1.8, 620, 1120], [38.2, 1.2, 450, 1200], [40.6, 1.3, 400, 1185], [42.4, 1.25, 500, 1195], [44.5, 1.2, 450, 1200], [45.2, 1.6, 450, 1040], [47.3, 1.72, 475, 1020], [49.4, 1.6, 440, 1040]];
const CAMB: Key[] = CAMB0.map((k) => [RM(k[0]), k[1], k[2], k[3]] as Key);
const camAt = (t: number, keys: Key[]) => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b[0] === a[0] ? 1 : E((t - a[0]) / (b[0] - a[0])); return { s: lerp(a[1], b[1], k), cx: lerp(a[2], b[2], k), cy: lerp(a[3], b[3], k) }; };
type PlateK = "B" | "T" | "A";
const PLATES: { a: number; b: number; p: PlateK }[] = [{ a: RM(1.7), b: RM(2.8), p: "T" }, { a: RM(34.1), b: RM(38.2), p: "T" }, { a: RM(49.8), b: 99, p: "A" }];
const plateAt = (t: number): PlateK => PLATES.find((s) => t >= s.a && t < s.b)?.p ?? "B";
const cutAge = (t: number) => { let m = 9; for (const s of PLATES) { m = Math.min(m, Math.abs(t - s.a) < 0.001 ? 0 : t >= s.a ? t - s.a : 9, t >= s.b && s.b < 90 ? t - s.b : 9); } return m; };

/* ================= robot ================= */
const RAINB: RainPlate = { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } };
const RAINA: RainPlate = { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } };
const SPEAK: [number, number][] = LINES.map((l) => [l.sf, l.ef + 4]);
const IDLE: Gest2[] = (() => { const g: Gest2[] = []; let alt = 0; LINES.forEach((l) => { let t = l.sf + 6; while (t < l.ef - 8) { const len = Math.min(l.ef - t, 40 + (alt % 3) * 10); g.push({ type: alt % 3 === 1 ? "both" : "explain", from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 4; alt++; } }); return g; })();
const RobotSeat: React.FC<{ f: number; mode: "B" | "A" }> = ({ f, mode }) => {
  const t = f / FPS; const base = pose2(f, { lip: TL.lipA, speaking: SPEAK, gestures: IDLE, seed: 9 });
  if (mode === "A") { const p = { ...base, legL: 0, legR: 0, armL: 8 + 4 * Math.sin(f / 9), armR: -8 - 3 * Math.sin(f / 11) }; return <div style={{ position: "absolute", left: 540 - 135, top: 972 }}><Robot2 pose={p} width={270} shadow={false} /></div>; }
  const { pose, slide } = applyTasks({ ...base, legL: 0, legR: 0 }, t);
  const happy = t > RM(32.0) && t < RM(33.8); const p = { ...pose, happy };
  return <div style={{ position: "absolute", left: ROBOT.cx + slide - ROBOT.w / 2, top: ROBOT.top }}><Robot2 pose={p} width={ROBOT.w} shadow={false} /></div>;
};

/* ================= captions & overlays ================= */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l6").ef + 10) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 232, minHeight: 130, borderRadius: 30, background: "rgba(255,255,255,.94)", zIndex: 95, padding: "16px 24px", boxShadow: "0 14px 36px rgba(0,0,0,.4)", display: "flex", flexWrap: "wrap", gap: "2px 12px", alignItems: "center", justifyContent: "center" }}>
    {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: FPS, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, lineHeight: 1.12, padding: "0 10px", borderRadius: 12, background: act ? Y : "transparent", color: INK, transform: `scale(${act ? 0.92 + 0.08 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div>);
};
const Kin: React.FC<{ text: string; a: number; b: number; y: number; size: number; c?: string }> = ({ text, a, b, y, size, c = W }) => { const f = useCurrentFrame(); if (f < a || f > b + 8) return null; const o = 1 - pr(f, b, b + 8);
  return (<div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: size, color: c, letterSpacing: 1, zIndex: 80, opacity: o, textShadow: "0 6px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.5)" }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 0.9, fps: FPS, config: { damping: 10, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>{ch}</span>; })}</div>); };
const Badge: React.FC<{ n: string; text: string; a: number; b: number }> = ({ n, text, a, b }) => { const f = useCurrentFrame(); if (f < a || f > b + 10) return null; const s = spring({ frame: f - a, fps: FPS, config: { damping: 12, stiffness: 160, mass: 0.8 } }); const o = 1 - pr(f, b, b + 10);
  return (<div style={{ position: "absolute", left: 40, top: 392, zIndex: 90, display: "flex", alignItems: "center", gap: 14, transform: `translateX(${(1 - s) * -420}px)`, opacity: o }}>
    <div style={{ background: G, color: W, fontFamily: sans, fontWeight: 900, fontSize: 52, padding: "6px 22px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>{n}</div>
    <div style={{ background: Y, color: INK, fontFamily: sans, fontWeight: 900, fontSize: 46, padding: "8px 24px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>{text}</div></div>); };
/* small inline icons (original, simple) */
const Eye: React.FC<{ s: number }> = ({ s }) => (<svg width={s} height={s * 0.64} viewBox="0 0 100 64"><path d="M4 32 Q50 -8 96 32 Q50 72 4 32 Z" fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={50} cy={32} r={15} fill={G} stroke={INK} strokeWidth={4} /><circle cx={50} cy={32} r={6} fill={INK} /></svg>);
const Bulb: React.FC<{ s: number }> = ({ s }) => (<svg width={s} height={s * 1.2} viewBox="0 0 80 96"><path d="M40 6 C16 6 8 26 18 42 C24 52 26 56 26 66 L54 66 C54 56 56 52 62 42 C72 26 64 6 40 6Z" fill={Y} stroke={INK} strokeWidth={5} /><rect x={28} y={70} width={24} height={9} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={31} y={82} width={18} height={8} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /></svg>);
const Heart: React.FC<{ s: number }> = ({ s }) => (<svg width={s} height={s * 0.92} viewBox="0 0 100 92"><path d="M50 88 C10 56 0 36 0 24 C0 10 12 0 26 0 C36 0 46 6 50 16 C54 6 64 0 74 0 C88 0 100 10 100 24 C100 36 90 56 50 88Z" fill="#FF4B6E" stroke={INK} strokeWidth={5} /></svg>);
const Person: React.FC<{ s: number }> = ({ s }) => (<svg width={s} height={s} viewBox="0 0 100 100"><circle cx={42} cy={32} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M8 92 C8 62 76 62 76 92Z" fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={80} cy={28} r={16} fill={GL} stroke={INK} strokeWidth={4} /><path d="M80 20 V36 M72 28 H88" stroke={INK} strokeWidth={5} strokeLinecap="round" /></svg>);
const Pop: React.FC<{ a: number; b: number; x: number; y: number; children: React.ReactNode; rise?: number }> = ({ a, b, x, y, children, rise = 40 }) => { const f = useCurrentFrame(); if (f < a || f > b + 10) return null; const s = spring({ frame: f - a, fps: FPS, config: { damping: 9, stiffness: 170, mass: 0.7 } }); const o = (1 - pr(f, b, b + 10)) * clamp(s * 2);
  return <div style={{ position: "absolute", left: x, top: y - (f - a) * (rise / 90), zIndex: 70, transform: `scale(${s})`, opacity: o, filter: "drop-shadow(0 6px 0 rgba(0,0,0,.35))" }}>{children}</div>; };
const sec = (t: number) => Math.round(RM(t) * FPS);
const ViewBars: React.FC<{ a: number; b: number }> = ({ a, b }) => { const f = useCurrentFrame(); if (f < a || f > b + 10) return null; const o = 1 - pr(f, b, b + 10);
  return (<div style={{ position: "absolute", left: 40, top: 760, zIndex: 70, opacity: o, display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>{[0.3, 0.45, 0.4, 0.7, 0.6, 0.95].map((h, i) => <div key={i} style={{ width: 22, height: 120 * h * pr(f, a + 8 + i * 5, a + 30 + i * 5), background: GL, borderRadius: 6, border: `3px solid ${INK}` }} />)}</div>); };
const StoryCards: React.FC<{ a: number; b: number }> = ({ a, b }) => { const f = useCurrentFrame(); if (f < a || f > b + 10) return null; const o = 1 - pr(f, b, b + 10); const T = ["PROJECT", "MISTAKE", "WIN", "LESSON"];
  return (<div style={{ position: "absolute", right: 36, top: 700, zIndex: 70, opacity: o, display: "flex", flexDirection: "column", gap: 10 }}>{T.map((s, i) => { const k = spring({ frame: f - a - i * 16, fps: FPS, config: { damping: 11, stiffness: 150, mass: 0.8 } }); return <div key={s} style={{ transform: `translateX(${(1 - k) * 380}px)`, background: W, color: INK, fontFamily: sans, fontWeight: 900, fontSize: 30, padding: "8px 22px", borderRadius: 14, border: `3px solid ${INK}`, boxShadow: "0 6px 0 rgba(0,0,0,.35)" }}>{s}</div>; })}</div>); };
const FrameworkLabels: React.FC<{ plate: "T" | "A"; a: number[] }> = ({ plate, a }) => { const f = useCurrentFrame(); const E_ = (EX as any)[plate]; const tows: ("L" | "M" | "R")[] = ["L", "M", "R"]; const names = ["VISIBILITY", "VALUE", "TRUST"];
  return (<>{tows.map((t, i) => { const p = E_[t].top; const s = spring({ frame: f - a[i], fps: FPS, config: { damping: 11, stiffness: 170, mass: 0.7 } }); if (f < a[i]) return null; return (
    <div key={t} style={{ position: "absolute", left: p[0] - 200, width: 400, top: p[1] - 150 - 30 * (1 - s), textAlign: "center", zIndex: 75, opacity: clamp(s * 2), transform: `scale(${0.7 + 0.3 * s})` }}>
      <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 900, fontSize: plate === "T" ? 28 : 44, color: INK, background: Y, padding: "6px 18px", borderRadius: 16, border: `4px solid ${INK}`, boxShadow: "0 8px 0 rgba(0,0,0,.4)" }}>{names[i]}</div>
      <div style={{ width: 6, height: 40, background: W, margin: "6px auto 0", borderRadius: 3, boxShadow: "0 0 10px rgba(0,0,0,.6)" }} /></div>); })}</>); };

/* ================= world ================= */
const World: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; const pl = plateAt(t); const cam = camAt(t, CAMB);
  const age = cutAge(t); const fade = pl === "B" && age < 0.2 ? 0.55 + 0.45 * (age / 0.2) : 1; const blur = age < 0.15 ? (1 - age / 0.15) * 7 : 0;
  const { arms } = applyTasks({ ...pose2(f, { lip: TL.lipA, speaking: SPEAK, gestures: IDLE, seed: 9 }), legL: 0, legR: 0 }, t);
  const gl = (["L", "M", "R"] as const).map((k) => { const top = k === "L" ? "views" : k === "M" ? "followers" : "buyers"; const d = (DONE as any)[k]; return { slug: top, k: t >= d && t < d + 1.1 ? Math.sin(((t - d) / 1.1) * Math.PI) : 0 }; }).find((g) => g.k > 0) ?? null;
  const T = pl === "T"; const A = pl === "A"; const q = T ? (t - PLATES[t < RM(20) ? 0 : 1].a) / (t < RM(20) ? RM(2.8) - RM(1.7) : RM(38.2) - RM(34.1)) : 0; const dolly = T ? 1 + 0.28 * E(q) : 1; const pan = T ? (t < RM(20) ? 0 : -50 * E(q) + 25) : 0;
  if (T) return (<div style={{ position: "absolute", inset: 0, transform: `translateX(${pan}px) scale(${1.4 * dolly})`, transformOrigin: "50% 52%", filter: blur ? `blur(${blur}px)` : undefined }}><Img src={staticFile("ep38/T_towers.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />{t > RM(30) ? <FrameworkLabels plate="T" a={[sec(34.7), sec(36.9), sec(38.0)]} /> : null}</div>);
  if (A) { const k = 1 + 0.14 * E((t - RM(49.8)) / (RM(53.1) - RM(49.8))); return (<div style={{ position: "absolute", inset: 0, transform: `scale(${k})`, transformOrigin: "50% 60%", filter: blur ? `blur(${blur}px)` : undefined }}><Img src={staticFile("ep38/A_towers.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /><RainWindow plate={RAINA} /><RobotSeat f={f} mode="A" /><Img src={staticFile("ep38/A_towers_fg.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /></div>); }
  return (<div style={{ position: "absolute", inset: 0, opacity: fade, filter: blur ? `blur(${blur}px)` : undefined, transform: `translate(${540 - cam.cx * cam.s}px, ${1330 - cam.cy * cam.s}px) scale(${cam.s})`, transformOrigin: "0 0" }}>
    <Img src={staticFile("ep38/B_clear.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <RainWindow plate={RAINB} />
    <RobotSeat f={f} mode="B" />
    <Img src={staticFile("ep38/B_clear_fg.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <CubeLayer t={t} arms={arms} glow={gl} /></div>);
};

export const Ep38V: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; const pl = plateAt(t);
  return (
    <AbsoluteFill style={{ background: "#0b0b10" }}>
      <Audio src={staticFile("audio/ep38v-mix.wav")} />
      <World />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 58%, rgba(0,0,0,0) 50%, rgba(0,0,0,.45) 100%)", zIndex: 50, pointerEvents: "none" }} />
      <Kin text="VIEWS ARE ONLY" a={sec(0.2)} b={sec(1.65)} y={430} size={76} /><Kin text="THE BEGINNING" a={sec(0.35)} b={sec(1.65)} y={520} size={92} c={Y} />
      <Kin text="VIEWS ARE ONLY THE BEGINNING" a={sec(2.9)} b={sec(4.1)} y={560} size={44} />
      <Badge n="01" text="GET DISCOVERED" a={sec(9.0)} b={sec(13.7)} />
      <Pop a={sec(11.75)} b={sec(13.7)} x={40} y={760}><Eye s={150} /></Pop><ViewBars a={sec(11.9)} b={sec(13.7)} />
      <Badge n="02" text="GIVE PEOPLE VALUE" a={sec(15.9)} b={sec(21.4)} />
      <Pop a={sec(17.9)} b={sec(21.4)} x={820} y={700}><Bulb s={110} /></Pop><Pop a={sec(20.2)} b={sec(21.4)} x={850} y={940}><Person s={130} /></Pop>
      <Badge n="03" text="BUILD TRUST" a={sec(24.9)} b={sec(34.0)} /><StoryCards a={sec(25.4)} b={sec(32.0)} />
      <Pop a={sec(32.1)} b={sec(34.0)} x={50} y={780}><Heart s={120} /></Pop><Pop a={sec(32.4)} b={sec(34.0)} x={850} y={860}><Person s={130} /></Pop>
      {pl === "B" && t > 38.3 && t < 49.8 ? null : null}
      <Kin text="VISIBILITY • VALUE • TRUST" a={sec(41.6)} b={sec(44.4)} y={470} size={60} c={Y} />
      {t > RM(45.2) ? <div style={{ position: "absolute", left: 40, right: 40, top: 430, zIndex: 85, textAlign: "center", opacity: pr(f, sec(45.4), sec(46.0)) * (1 - pr(f, sec(49.4), sec(49.8))) }}>
        <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 900, fontSize: 56, color: INK, background: Y, padding: "6px 26px", borderRadius: 16, border: `4px solid ${INK}` }}>CREATOR GROWTH ACADEMY</div></div> : null}
      {t > RM(49.8) ? <div style={{ position: "absolute", left: 40, right: 40, top: 430, zIndex: 85, textAlign: "center", opacity: pr(f, sec(49.9), sec(50.5)) }}>
        <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 900, fontSize: 60, color: INK, background: Y, padding: "6px 26px", borderRadius: 16, border: `4px solid ${INK}` }}>CREATOR GROWTH ACADEMY</div>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: W, marginTop: 16, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>EPISODE 01</div>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 64, color: GL, marginTop: 10, textShadow: "0 5px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div></div> : null}
      <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: W, letterSpacing: 3, textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>AGENTOON<span style={{ color: Y }}>.AI</span></div>
      <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: Y, letterSpacing: 2, textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>STYLE 3 · EP 01</div>
      <Caps />
      <div style={{ position: "absolute", left: 30, right: 30, top: 1840, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 19, color: "rgba(255,255,255,.8)", zIndex: 96, textShadow: "0 2px 0 rgba(0,0,0,.7)" }}>A strategy framework, not a promise: results vary and nothing here guarantees growth or sales.</div>
    </AbsoluteFill>);
};
void Sequence; void slotC;
