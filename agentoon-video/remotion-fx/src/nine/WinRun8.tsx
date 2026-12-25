import React from "react";
import { AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2, Walk, walkDistance } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/win8-timeline.json";

/** Episode 59: WIN + R Part 8, commands 56-60. PREVIEW.
 *  IMPORTANT HONESTY: no Windows PC was available (Linux cloud container). Every Windows window below is an ORIGINAL ILLUSTRATION drawn in Remotion (no Microsoft assets, no Windows logo, generic sample text only, no real results),
 *  labelled on screen "ILLUSTRATION · NOT A REAL WINDOWS RECORDING". Same pipeline as Part 7; the real-recording list is in data/MUST-RECORD.md. Battery/network numbers shown are EXAMPLE values only. */
export const WIN8_FRAMES = TL.frames as number;
type Ln = { id: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const IDS = ["hook", "c56", "c57", "c58", "c59", "c60", "close"] as const; type Id = (typeof IDS)[number];
const PAD = 60;
const S0 = (id: Id) => (id === "hook" ? 0 : id === "close" ? LN(id).sf - 6 : LN(id).sf - PAD);
const S1 = (id: Id) => { const i = IDS.indexOf(id); return i === IDS.length - 1 ? WIN8_FRAMES : S0(IDS[i + 1]); };
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const tc = (id: Id, word: string, nth = 0) => cue(id, word, nth) - S0(id);
const K = { bg: "#05080E", panel: "rgba(13,20,33,.92)", line: "rgba(255,255,255,.14)", green: "#3DDC97", cyan: "#38D6F5", orange: "#FF9A3C", white: "#F4F7FB", dim: "#8A97AD", red: "#FF5D6C" };
const ACC: Record<Id, string> = { hook: K.cyan, c56: K.green, c57: K.cyan, c58: K.orange, c59: "#B07CFF", c60: K.orange, close: K.green };
const sans = '"Inter","DejaVu Sans",Arial,sans-serif'; const mono = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace'; const seg = '"Segoe UI","Inter","DejaVu Sans",Arial,sans-serif';
const POP = { damping: 13, stiffness: 150, mass: 0.8 }; const SOFT = { damping: 22, stiffness: 100, mass: 1 };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const pr = (f: number, a: number, b: number) => E((f - a) / (b - a));
const useSp = (a: number, cfg = POP) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - a, fps, config: cfg }); };

/* ============ robot ============ */
const RW = 340, RK = RW / 200, FLOORY = 1630; const ROBOT_TOP = FLOORY - RW * 1.4 * (272 / 280);
const LEFT = 30, RIGHT = 700, CENTER = 370;
const SIDE: Record<Id, number> = { hook: CENTER, c56: LEFT, c57: RIGHT, c58: LEFT, c59: RIGHT, c60: LEFT, close: RIGHT };
type WSeg = { w: Walk; dir: 1 | -1; x0: number; x1: number };
const fitWalk = (from: number, need: number): Walk => { let to = from + 24; const mk = (): Walk => ({ from, to, ramp: 12, amp: 30, stepsPerSec: 2.5 }); while (walkDistance(to, mk()) * RK < need) to++; return mk(); };
const WSEGS: WSeg[] = (() => { const out: WSeg[] = []; let x = -RW - 20; IDS.forEach((id) => { const target = SIDE[id]; const need = Math.abs(target - x); const from = id === "hook" ? 4 : S0(id) + 3; if (need < 6 && id !== "hook") return; const w = fitWalk(from, need); const d = walkDistance(w.to, w) * RK * (target >= x ? 1 : -1); out.push({ w, dir: target >= x ? 1 : -1, x0: x, x1: x + d }); x += d; }); return out; })();
const robotX = (f: number) => { let x = WSEGS[0].x0; for (const s of WSEGS) { if (f < s.w.from) return x; if (f >= s.w.to) { x = s.x1; continue; } return s.x0 + s.dir * walkDistance(f, s.w) * RK; } return x; };
const facing = (f: number) => { for (const s of WSEGS) if (f >= s.w.from && f <= s.w.to + 2) return s.dir; return 1; };
const POINTS: Partial<Record<Id, string[]>> = { hook: ["battery", "network", "five"], c56: ["healthy", "report", "divide"], c57: ["programs", "process", "applications"], c58: ["copied", "history", "items"], c59: ["dark", "colors", "wizard"], c60: ["software", "unfamiliar", "remove"], close: ["sixty", "save", "follow"] };
const GESTS: Gest2[] = (() => {
  const gs: Gest2[] = []; let alt = 0;
  IDS.forEach((id) => {
    const a = S0(id), b = S1(id), side = SIDE[id]; const hand: "L" | "R" = side >= RIGHT ? "L" : "R"; const ang = side >= RIGHT ? 74 : -72;
    const walkEnd = WSEGS.filter((s) => s.w.from >= a - 2 && s.w.from < b).reduce((m, s) => Math.max(m, s.w.to), a);
    let cur = walkEnd + 4; const pts = (POINTS[id] ?? []).map((w) => cue(id === "hook" ? "hook" : id, w) - 6).filter((t) => t > cur).sort((p, q) => p - q);
    const fill = (from: number, to: number) => { let t = from; while (t < to - 14) { const len = Math.min(to - t, 40 + (alt % 3) * 14); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "present" : "both"; gs.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 2; alt++; } };
    for (const p of pts) { if (p - cur > 16) fill(cur, p - 2); const to = Math.min(b, p + 44); if (to - p > 10) gs.push({ type: "point", from: p, to, hand, angle: ang }); cur = Math.max(cur, to + 2); }
    if (id === "close") { gs.push({ type: "invite", from: Math.max(cur, b - 70), to: b }); fill(cur, b - 72); } else fill(cur, b);
  });
  return gs;
})();
const LIPA = TL.lip as { fps: number; a: number[] };
const RobotLayer: React.FC = () => {
  const f = useCurrentFrame(); const x = robotX(f); const speaking: [number, number][] = []; /* Dawoud voices the narration; the robot has no spoken lines in this brief, so its mouth stays closed (gestures only) */
  const p = pose2(f, { lip: LIPA, speaking, gestures: GESTS, walks: WSEGS.map((s) => s.w), seed: 7 });
  return (<>
    <div style={{ position: "absolute", left: x - 40, top: FLOORY - 56, width: RW + 80, height: 110, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(56,214,245,.28) 0%, rgba(56,214,245,0) 70%)", zIndex: 58 }} />
    <div style={{ position: "absolute", left: x, top: ROBOT_TOP, zIndex: 60 }}><Robot2 pose={p} width={RW} shadow={false} flip={facing(f) === -1} rim /></div></>);
};

/* ============ chrome ============ */
const Background: React.FC = () => {
  const f = useCurrentFrame(); const idx = IDS.findIndex((id) => f >= S0(id) && f < S1(id)); const acc = ACC[IDS[Math.max(0, idx)]]; const off = (f * 0.9) % 60;
  return (<AbsoluteFill style={{ background: `radial-gradient(1100px 900px at 50% 24%, #101d33 0%, #070c15 58%, ${K.bg} 100%)` }}>
    <div style={{ position: "absolute", left: -200, top: 120, width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, ${acc}33 0%, ${acc}00 66%)`, transform: `translate(${Math.sin(f / 90) * 40}px,${Math.cos(f / 110) * 30}px)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 14 }, (_, i) => { const y = 1420 + Math.pow((i * 60 + off) / 840, 1.8) * 500; return <line key={"h" + i} x1={0} x2={1080} y1={y} y2={y} stroke="rgba(56,214,245,.12)" strokeWidth={1.5} />; })}
      {Array.from({ length: 17 }, (_, i) => { const x0 = 540 + (i - 8) * 120; return <line key={"v" + i} x1={540 + (x0 - 540) * 0.18} y1={1420} x2={540 + (x0 - 540) * 3.2} y2={1920} stroke="rgba(56,214,245,.1)" strokeWidth={1.5} />; })}
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 197) % 1080 + Math.sin(f / 40 + i) * 20} cy={200 + ((i * 331) % 1400) - ((f * (0.2 + (i % 5) * 0.08)) % 120)} r={1 + (i % 3)} fill={i % 4 ? K.cyan : K.orange} opacity={0.3 + 0.3 * Math.sin(f / 18 + i)} />)}
    </svg></AbsoluteFill>);
};
const Header: React.FC = () => {
  const f = useCurrentFrame(); const i = IDS.findIndex((id) => f >= S0(id) && f < S1(id)); const k = Math.max(0, i); const acc = ACC[IDS[k]];
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 86, height: 100, zIndex: 96, fontFamily: sans }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ fontWeight: 900, fontSize: 38, color: K.white, letterSpacing: 2 }}>WIN + R</div><div style={{ fontWeight: 800, fontSize: 24, color: acc, letterSpacing: 2 }}>PART 8</div>
      <div style={{ marginLeft: "auto", fontWeight: 800, fontSize: 24, color: K.dim, letterSpacing: 2 }}>AGENTOON<span style={{ color: K.cyan }}>.AI</span></div></div>
    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>{Array.from({ length: 5 }, (_, j) => <div key={j} style={{ height: 7, flex: 1, borderRadius: 4, background: k - 1 >= j ? acc : "rgba(255,255,255,.14)" }} />)}</div></div>);
};
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5); const k = IDS.indexOf(w0.line as Id); const acc = ACC[IDS[k < 0 ? 0 : k]];
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: "rgba(5,8,14,.84)", border: `1.5px solid ${K.line}`, zIndex: 95, padding: "22px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontFamily: sans, fontWeight: 900, fontSize: 54, color: "#fff", lineHeight: 1.1 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 10px", borderRadius: 10, background: act ? acc : "transparent", color: act ? K.bg : "#fff", transform: `scale(${act ? 0.92 + 0.08 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};
const Stage: React.FC<{ id: Id; children: React.ReactNode; full?: boolean }> = ({ id, children, full }) => {
  const f = useCurrentFrame(); const a = S0(id), b = S1(id); const p = E(f / 14), q = E((f - (b - a)) / 12); const sc = 1 + 0.03 * clamp(f / (b - a));
  const dx = (1 - p) * 110 - q * 110; const blur = (1 - p) * 10 + q * 10; const op = clamp(p * 1.4) * (1 - q);
  return (<div style={{ position: "absolute", left: 0, top: full ? 0 : 430, width: 1080, height: full ? 1920 : 720, transform: `translateX(${dx}px) scale(${sc})`, transformOrigin: "50% 50%", filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: op, zIndex: 40 }}>{children}</div>);
};
const Panel: React.FC<{ x: number; y: number; w: number; h: number; a?: number; acc?: string; children?: React.ReactNode; pad?: number }> = ({ x, y, w, h, a = 0, acc = K.line, children, pad = 16 }) => { const f = useCurrentFrame(); const s = useSp(a, SOFT); return (<div style={{ position: "absolute", left: x, top: y + Math.sin((f + x) / 40) * 3, width: w, height: h, opacity: clamp(s * 1.6), transform: `translateY(${(1 - s) * 30}px)`, borderRadius: 22, background: K.panel, border: `2px solid ${acc}`, boxShadow: "0 18px 40px rgba(0,0,0,.45)", padding: pad, fontFamily: sans, color: K.white, overflow: "hidden" }}>{children}</div>); };

/* ============ illustration desktop + Windows-style windows (ORIGINAL drawings) ============ */
const W = { bg: "#F3F3F3", card: "#FFFFFF", ink: "#1B1B1B", sub: "#616161", line: "#D9D9D9", blue: "#0067C0", sel: "#CCE4F7" };
const DESK_W = 1000, DESK_H = 560;
const Hi: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; c?: string }> = ({ x, y, w, h, a, b = 9999, c = K.orange }) => { const f = useCurrentFrame(); const p = pr(f, a, a + 12) * (1 - pr(f, b, b + 8)); if (p <= 0) return null; return (<svg width={w + 20} height={h + 20} style={{ position: "absolute", left: x - 10, top: y - 10, overflow: "visible", zIndex: 30, pointerEvents: "none" }}><rect x={10} y={10} width={w} height={h} rx={8} fill="none" stroke={c} strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 8px ${c})` }} opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 9))} /></svg>); };
const Cursor: React.FC<{ keys: [number, number, number][]; clicks?: number[] }> = ({ keys, clicks = [] }) => {
  const f = useCurrentFrame(); let x = keys[0][1], y = keys[0][2]; for (let i = 0; i < keys.length - 1; i++) { const [f0, x0, y0] = keys[i], [f1, x1, y1] = keys[i + 1]; if (f >= f0 && f <= f1) { const t = E((f - f0) / (f1 - f0)); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t; } else if (f > f1) { x = x1; y = y1; } }
  return (<div style={{ position: "absolute", left: 0, top: 0, zIndex: 40, pointerEvents: "none" }}>{clicks.map((c, i) => { const p = clamp((f - c) / 14); return p > 0 && p < 1 ? <div key={i} style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: "50%", border: `3px solid ${K.orange}`, transform: `scale(${0.3 + p})`, opacity: 1 - p }} /> : null; })}
    <svg width={28} height={34} style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 2px 3px rgba(0,0,0,.5))" }}><path d="M2 2 L2 26 L8 20 L12 30 L17 28 L13 18 L22 18 Z" fill="#fff" stroke="#000" strokeWidth={2} strokeLinejoin="round" /></svg></div>);
};
const Win: React.FC<{ x: number; y: number; w: number; h: number; title: string; open: number; children: React.ReactNode; dark?: boolean }> = ({ x, y, w, h, title, open, children }) => {
  const f = useCurrentFrame(); const s = useSp(open, { damping: 16, stiffness: 170, mass: 0.7 }); if (f < open) return null;
  return (<div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${0.88 + 0.12 * s})`, transformOrigin: "50% 60%", opacity: clamp(s * 2), borderRadius: 10, background: W.bg, boxShadow: "0 24px 60px rgba(0,0,0,.55), 0 0 0 1px rgba(0,0,0,.3)", overflow: "hidden", fontFamily: seg, color: W.ink }}>
    <div style={{ height: 34, background: W.card, borderBottom: `1px solid ${W.line}`, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 14, color: W.ink }}><div style={{ width: 14, height: 14, borderRadius: 3, background: W.blue, marginRight: 10 }} />{title}<div style={{ marginLeft: "auto", letterSpacing: 18, color: W.sub }}>—▢✕</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 34, bottom: 0 }}>{children}</div></div>);
};
const Zoom: React.FC<{ keys: { f: number; cx: number; cy: number; s: number }[]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame(); let s = keys[0].s, cx = keys[0].cx, cy = keys[0].cy; for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (f >= a.f && f <= b.f) { const t = E((f - a.f) / (b.f - a.f)); s = a.s + (b.s - a.s) * t; cx = a.cx + (b.cx - a.cx) * t; cy = a.cy + (b.cy - a.cy) * t; } else if (f > b.f) { s = b.s; cx = b.cx; cy = b.cy; } }
  const tx = Math.min(0, Math.max(DESK_W - DESK_W * s, DESK_W / 2 - cx * s)), ty = Math.min(0, Math.max(DESK_H - DESK_H * s, DESK_H / 2 - cy * s));
  return <div style={{ position: "absolute", left: 0, top: 0, width: DESK_W, height: DESK_H, transformOrigin: "0 0", transform: `translate(${tx}px,${ty}px) scale(${s})` }}>{children}</div>;
};

/* ============ illustration desktop (original drawing): Win+R key press -> Run dialog -> typed command -> Enter ============ */
const TYPE_FR = 2.2; const TYP0 = 34;
const typedEnd = (cmd: string) => TYP0 + Math.ceil(cmd.length * TYPE_FR);
const openFrame = (cmd: string) => typedEnd(cmd) + 14;
const T_ = (id: Id, w: string, o: number) => Math.max(tc(id, w), o + 8);
const Keycap: React.FC<{ label: string; x: number; down: number; w?: number }> = ({ label, x, down, w = 130 }) => (<div style={{ position: "absolute", left: x, top: 170, width: w, height: 130, borderRadius: 22, background: `linear-gradient(180deg, ${K.cyan}, #1c8fb0)`, border: `3px solid ${K.cyan}`, boxShadow: `0 0 ${26 + 24 * down}px ${K.cyan}, 0 ${10 - 8 * down}px 0 #0d4a5e`, transform: `translateY(${down * 10}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: label.length > 2 ? 40 : 64, color: "#021" }}>{label}</div>);
const Desktop: React.FC<{ id: Id; admin?: boolean; cmd: string; zoom?: { f: number; cx: number; cy: number; s: number }[]; children: React.ReactNode; clicks?: number[]; curs?: [number, number, number][] }> = ({ id, cmd, zoom = [{ f: 0, cx: 500, cy: 280, s: 1 }], children, clicks = [], curs, admin }) => {
  const f = useCurrentFrame(); const n = cmd.length; const typed = Math.floor(clamp((f - TYP0) / (n * TYPE_FR)) * n); const te = typedEnd(cmd); const enterAt = te + 8;
  const run = pr(f, 26, 34) * (1 - pr(f, enterAt + 3, enterAt + 9)); const winDown = pr(f, 6, 10) * (1 - pr(f, 22, 26)); const rDown = pr(f, 13, 17) * (1 - pr(f, 22, 26)); const keysShow = pr(f, 0, 5) * (1 - pr(f, 24, 30));
  return (<div style={{ position: "absolute", left: 40, top: 140, width: DESK_W, height: DESK_H, borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,.6), 0 0 0 3px rgba(255,255,255,.12)", background: "radial-gradient(900px 600px at 70% 30%, #6AA8FF 0%, #2B4FD8 38%, #0F1C5C 80%)", zIndex: 5 }}>
    <Zoom keys={zoom}>
      <div style={{ position: "absolute", left: 0, top: 0, width: DESK_W, height: DESK_H - 44 }}>{[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 24, top: 24 + i * 84, width: 56, height: 56, borderRadius: 12, background: "rgba(255,255,255,.18)" }} />)}</div>
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 44, background: "rgba(243,243,243,.86)", borderTop: "1px solid rgba(0,0,0,.15)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ width: 24, height: 24, borderRadius: 6, background: i === 0 ? W.blue : "rgba(0,0,0,.25)" }} />)}<div style={{ position: "absolute", right: 18, fontFamily: seg, fontSize: 13, color: W.ink }}>12:00</div></div>
      {keysShow > 0.02 && (<div style={{ position: "absolute", inset: 0, background: `rgba(3,8,20,${0.55 * keysShow})`, zIndex: 25 }}><div style={{ opacity: keysShow }}><Keycap label="WIN" x={300} down={winDown} /><div style={{ position: "absolute", left: 452, top: 206, fontFamily: sans, fontWeight: 900, fontSize: 52, color: K.white }}>+</div><Keycap label="R" x={520} down={rDown} w={130} /><div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 26, color: K.cyan, letterSpacing: 3 }}>HOLD WINDOWS KEY · PRESS R</div></div></div>)}
      {run > 0 && (<div style={{ position: "absolute", left: 16, bottom: 62, width: 400, height: 176, borderRadius: 10, background: W.bg, boxShadow: "0 20px 50px rgba(0,0,0,.55)", opacity: run, transform: `translateY(${(1 - run) * 20}px)`, fontFamily: seg, color: W.ink, zIndex: 20, overflow: "hidden" }}>
        <div style={{ height: 30, background: W.card, borderBottom: `1px solid ${W.line}`, padding: "6px 12px", fontSize: 13 }}>Run</div>
        <div style={{ padding: "14px 16px", fontSize: 13, color: W.sub }}>Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.</div>
        <div style={{ margin: "0 16px", display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}><span>Open:</span><div style={{ flex: 1, height: 28, border: `1.5px solid ${W.blue}`, background: "#fff", padding: "4px 8px", fontFamily: mono, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" }}>{cmd.slice(0, typed)}<span style={{ opacity: Math.floor(f / 7) % 2 }}>|</span></div></div>
        <div style={{ position: "absolute", right: 16, bottom: 12, display: "flex", gap: 8 }}><div style={{ width: 74, height: 26, borderRadius: 4, background: f > enterAt ? W.blue : "#fff", color: f > enterAt ? "#fff" : W.ink, border: `1px solid ${W.line}`, fontSize: 13, textAlign: "center", lineHeight: "26px", outline: f > enterAt - 3 && f < enterAt + 9 ? `3px solid ${K.orange}` : "none" }}>OK</div><div style={{ width: 74, height: 26, borderRadius: 4, background: "#fff", border: `1px solid ${W.line}`, fontSize: 13, textAlign: "center", lineHeight: "26px" }}>Cancel</div></div></div>)}
      {admin && f > te - 4 && f < te + 46 ? <div style={{ position: "absolute", left: 16, bottom: 244, zIndex: 26, display: "flex", gap: 8, alignItems: "center", fontFamily: sans, opacity: pr(f, te - 4, te + 4) * (1 - pr(f, te + 38, te + 46)) }}>{["CTRL", "SHIFT", "ENTER"].map((k, i) => <div key={k} style={{ padding: "6px 14px", borderRadius: 10, background: "rgba(5,8,14,.92)", border: `3px solid ${K.orange}`, color: K.orange, fontWeight: 900, fontSize: 20, boxShadow: `0 0 16px ${K.orange}66`, transform: `translateY(${f > te + 2 + i * 2 ? 5 : 0}px)` }}>{k}</div>)}<div style={{ marginLeft: 6, fontWeight: 800, fontSize: 16, color: K.white, background: "rgba(5,8,14,.9)", padding: "6px 10px", borderRadius: 8 }}>asks for administrator permission → choose Yes</div></div> : null}
      {curs ? <Cursor keys={curs} clicks={clicks} /> : null}
    </Zoom></div>);
};

const Row: React.FC<{ cols: string[]; widths: number[]; sel?: boolean; hdr?: boolean; y?: number }> = ({ cols, widths, sel, hdr }) => (<div style={{ display: "flex", height: 30, alignItems: "center", background: sel ? W.sel : "transparent", borderBottom: `1px solid ${W.line}`, fontSize: hdr ? 12 : 13, color: hdr ? W.sub : W.ink, fontWeight: hdr ? 600 : 400 }}>{cols.map((c, i) => <div key={i} style={{ width: widths[i], padding: "0 10px", whiteSpace: "nowrap", overflow: "hidden" }}>{c}</div>)}</div>);

/* ===== shared: window pieces for Part 8 (ORIGINAL drawings, sample values only) ===== */
type WinP = { id: Id; o: number; hl?: boolean };
const SB = ({ items, active }: { items: string[]; active: string }) => (<div style={{ width: 210, padding: 12, fontSize: 13, lineHeight: "30px", color: W.sub, background: "#EDEDED", height: "100%" }}>{items.map((x) => <div key={x} style={{ color: x === active ? W.blue : W.sub, fontWeight: x === active ? 700 : 400 }}>{x}</div>)}</div>);
const Chip: React.FC<{ x: number; y: number; t: string; c?: string; a: number; b?: number; w?: number }> = ({ x, y, t, c = K.orange, a, b = 99999, w }) => { const f = useCurrentFrame(); const p = pr(f, a, a + 10) * (1 - pr(f, b, b + 8)); if (p <= 0) return null; return <div style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, background: "rgba(5,8,14,.9)", border: `2px solid ${c}`, color: c, borderRadius: 10, padding: "6px 12px", fontFamily: sans, fontWeight: 900, fontSize: 17, letterSpacing: 1, zIndex: 32, textAlign: "center", boxShadow: `0 0 16px ${c}55` }}>{t}</div>; };
/* ===== 56 Battery report (cmd output, then browser report) ===== */
const BReport: React.FC<{ o: number; hl?: boolean; id?: Id; tDes?: number; tFull?: number; tDiv?: number }> = ({ o, hl = true, tDes = 9999, tFull = 9999, tDiv = 9999 }) => {
  const f = useCurrentFrame(); const rows: [string, string, string?][] = [["NAME", "Sample battery"], ["MANUFACTURER", "Sample"], ["CHEMISTRY", "LION"], ["DESIGN CAPACITY", "50,000 mWh", "d"], ["FULL CHARGE CAPACITY", "41,000 mWh", "f"], ["CYCLE COUNT", "212  (if your PC reports it)"]];
  const hist: [string, string, string][] = [["Oct 2026", "41,600 mWh", "50,000 mWh"], ["Nov 2026", "41,300 mWh", "50,000 mWh"], ["Dec 2026", "41,000 mWh", "50,000 mWh"]];
  const calc = pr(f, tDiv, tDiv + 14);
  return (<>
    <Win x={60} y={14} w={880} h={500} title="battery-report.html" open={o}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", fontFamily: seg, color: W.ink }}>
        <div style={{ position: "absolute", left: 24, top: 12, fontSize: 28, fontWeight: 600 }}>Battery report</div>
        <div style={{ position: "absolute", left: 24, top: 50, fontSize: 13, color: W.sub }}>COMPUTER NAME  SAMPLE-PC  ·  EXAMPLE VALUES — your report will show your own numbers</div>
        <div style={{ position: "absolute", left: 24, top: 82, fontSize: 16, fontWeight: 700 }}>Installed batteries</div>
        {rows.map(([a, b], i) => <div key={a} style={{ position: "absolute", left: 24, top: 110 + i * 30, width: 600, height: 30, borderBottom: `1px solid ${W.line}`, display: "flex", alignItems: "center", fontSize: 14, opacity: pr(f, o + 6 + i * 4, o + 16 + i * 4) }}><div style={{ width: 300, color: W.sub, fontWeight: 600 }}>{a}</div><div>{b}</div></div>)}
        <div style={{ position: "absolute", left: 24, top: 304, fontSize: 16, fontWeight: 700 }}>Battery capacity history</div>
        <div style={{ position: "absolute", left: 24, top: 332, width: 700, display: "flex", fontSize: 12, color: W.sub, fontWeight: 700, borderBottom: `1px solid ${W.line}`, paddingBottom: 4 }}><div style={{ width: 200 }}>PERIOD</div><div style={{ width: 250 }}>FULL CHARGE CAPACITY</div><div>DESIGN CAPACITY</div></div>
        {hist.map(([a, b, c], i) => <div key={a} style={{ position: "absolute", left: 24, top: 358 + i * 26, width: 700, display: "flex", fontSize: 13, opacity: pr(f, o + 28 + i * 5, o + 38 + i * 5) }}><div style={{ width: 200 }}>{a}</div><div style={{ width: 250 }}>{b}</div><div>{c}</div></div>)}
        <div style={{ position: "absolute", left: 650, top: 100, width: 206, height: 190, borderRadius: 12, background: "#F3F8FF", border: `2px solid ${W.blue}`, padding: "12px 12px", opacity: calc, transform: `scale(${0.9 + 0.1 * calc})`, fontSize: 13, color: W.ink }}>
          <div style={{ fontWeight: 800, color: W.blue }}>ESTIMATE (EXAMPLE)</div><div style={{ marginTop: 6, color: W.sub }}>Full charge ÷ Design × 100</div>
          <div style={{ marginTop: 10, fontFamily: mono, fontSize: 15 }}>41,000 ÷ 50,000</div><div style={{ fontFamily: mono, fontSize: 15 }}>× 100</div><div style={{ marginTop: 8, fontSize: 40, fontWeight: 900, color: "#0A7B3E" }}>= 82%</div></div>
      </div></Win>
    {hl && <><Hi x={78} y={246} w={620} h={34} a={tDes} b={tFull} c={K.cyan} /><Hi x={78} y={276} w={620} h={34} a={tFull} b={tDiv} c={K.orange} /><Hi x={700} y={138} w={226} h={210} a={tDiv} c={K.green} /></>}</>);
};
const b56 = (o: number) => { const tB = Math.max(tc("c56", "report", 0) - 8, o + 60); const tDes = T_("c56", "original", tB + 22), tFull = T_("c56", "full", tDes + 20), tDiv = T_("c56", "divide", tFull + 24); return { tB, tDes, tFull, tDiv }; };
const Win56: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const { tB, tDes, tFull, tDiv } = b56(o);
  return (<>
    <Win x={90} y={40} w={820} h={420} title="Command Prompt" open={o}>
      <div style={{ position: "absolute", inset: 0, background: "#0C0C0C", padding: "16px 22px", fontFamily: mono, fontSize: 19, lineHeight: "30px", color: "#CCCCCC" }}>
        <div style={{ opacity: pr(f, o + 8, o + 18) }}>Battery life report saved to file path</div>
        <div style={{ opacity: pr(f, o + 14, o + 24), whiteSpace: "pre" }}>C:\Users\demo\battery-report.html.</div>
        <div style={{ marginTop: 18, opacity: pr(f, o + 24, o + 34) }}>C:\Users\demo&gt;<span style={{ opacity: Math.floor(f / 7) % 2 }}>▌</span></div>
        <div style={{ marginTop: 22, fontFamily: seg, fontSize: 15, color: "#8a8a8a", opacity: pr(f, o + 34, o + 46) }}>Typical message · the path on your PC will differ · open that file in your browser</div></div></Win>
    {f >= tB && <BReport o={tB} hl={hl} tDes={tDes} tFull={tFull} tDiv={tDiv} />}
    {hl && <Hi x={100} y={86} w={560} h={68} a={o + 12} b={tB} c={K.cyan} />}</>);
};
/* ===== 57 netstat (Command Prompt, administrator) ===== */
const Win57: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "connections", o + 6), t2 = T_(id, "process", t1 + 12), t3 = T_(id, "applications", t2 + 12);
  const COL = { proto: 20, local: 100, foreign: 360, state: 600, pid: 790 };
  const rows: [string, string, string, string, string, string][] = [["TCP", "192.0.2.10:49701", "203.0.113.7:443", "ESTABLISHED", "4120", "[browser.exe]"], ["TCP", "192.0.2.10:49755", "198.51.100.20:443", "ESTABLISHED", "7712", "[sample-app.exe]"], ["TCP", "0.0.0.0:135", "0.0.0.0:0", "LISTENING", "1008", "[svchost.exe]"], ["TCP", "127.0.0.1:50210", "127.0.0.1:50211", "ESTABLISHED", "9240", "[sample-tool.exe]"]];
  const cell = (x: number, y: number, t: string, blur?: boolean, c = "#CCCCCC") => <div style={{ position: "absolute", left: x, top: y, whiteSpace: "pre", color: c, filter: blur ? "blur(4.5px)" : undefined }}>{t}</div>;
  return (<>
    <Win x={40} y={18} w={920} h={490} title="Administrator: Command Prompt" open={o}>
      <div style={{ position: "absolute", inset: 0, background: "#0C0C0C", fontFamily: mono, fontSize: 17.5, lineHeight: "28px" }}>
        {cell(20, 10, "Active Connections", false, "#E6E6E6")}
        <div style={{ opacity: pr(f, o + 6, o + 16) }}>{cell(COL.proto, 52, "Proto", false, "#F0C75E")}{cell(COL.local, 52, "Local Address", false, "#F0C75E")}{cell(COL.foreign, 52, "Foreign Address", false, "#F0C75E")}{cell(COL.state, 52, "State", false, "#F0C75E")}{cell(COL.pid, 52, "PID", false, "#F0C75E")}</div>
        {rows.map(([p, l, fa, s, pid, ex], i) => { const y = 84 + i * 56; const op = pr(f, o + 12 + i * 7, o + 22 + i * 7); return (<div key={i} style={{ opacity: op }}>{cell(COL.proto, y, p)}{cell(COL.local, y, l, true)}{cell(COL.foreign, y, fa, true)}{cell(COL.state, y, s, false, s === "LISTENING" ? "#7FD6A0" : "#CCCCCC")}{cell(COL.pid, y, pid)}{cell(COL.proto + 6, y + 28, ex, false, "#7FB8FF")}</div>); })}
        <div style={{ position: "absolute", left: 20, bottom: 56, fontFamily: seg, fontSize: 14, color: "#8a8a8a", opacity: pr(f, o + 50, o + 62) }}>EXAMPLE ROWS · sample addresses, blurred · unfamiliar names are not automatically a threat</div></div></Win>
    {hl && <><Hi x={130} y={100} w={460} h={262} a={t1} b={t2} c={K.cyan} /><Hi x={820} y={100} w={90} h={262} a={t2} b={t3} c={K.orange} /><Hi x={52} y={160} w={250} h={32} a={t3} c={K.green} /><Hi x={52} y={216} w={290} h={32} a={t3 + 8} c={K.green} /></>}</>);
};
/* ===== 58 Clipboard history ===== */
const Win58: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "settings", o + 6), t2 = T_(id, "history", t1 + 10), t3 = T_(id, "plus", t2 + 16), t4 = T_(id, "items", t3 + 20); const pop = useSp(t3, SOFT);
  const items = ["Demo text 1", "Demo text 2", "Demo text 3"];
  return (<>
    <Win x={60} y={14} w={880} h={500} title="Settings" open={o}><div style={{ display: "flex", height: "100%" }}><SB items={["System", "Display", "Sound", "Storage", "Clipboard"]} active="Clipboard" />
      <div style={{ position: "relative", flex: 1 }}>
        <div style={{ position: "absolute", left: 20, top: 14, fontSize: 24, fontWeight: 600 }}>Clipboard</div>
        <div style={{ position: "absolute", left: 20, top: 66, width: 620, height: 92, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 8, padding: "14px 18px", opacity: pr(f, o + 8, o + 20) }}><div style={{ fontSize: 16, fontWeight: 600 }}>Clipboard history</div><div style={{ fontSize: 12.5, color: W.sub, marginTop: 4, width: 460, lineHeight: "17px" }}>Save multiple items to the clipboard to use later. Press Windows logo key + V to view your history and paste from it.</div>
          <div style={{ position: "absolute", right: 20, top: 34, display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>On<div style={{ width: 46, height: 24, borderRadius: 12, background: W.blue, position: "relative" }}><div style={{ position: "absolute", right: 4, top: 4, width: 16, height: 16, borderRadius: 8, background: "#fff" }} /></div></div></div>
        <div style={{ position: "absolute", left: 20, top: 172, width: 620, height: 64, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 8, padding: "12px 18px", opacity: pr(f, o + 14, o + 26) }}><div style={{ fontSize: 16, fontWeight: 600 }}>Sync across your devices</div><div style={{ fontSize: 12.5, color: W.sub }}>Off · optional</div></div>
        <div style={{ position: "absolute", left: 20, top: 250, width: 620, height: 64, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 8, padding: "12px 18px", opacity: pr(f, o + 20, o + 32) }}><div style={{ fontSize: 16, fontWeight: 600 }}>Clear clipboard data</div><div style={{ fontSize: 12.5, color: W.sub }}>Not clicked in this video</div></div>
        <div style={{ position: "absolute", left: 20, top: 330, fontSize: 12, color: W.sub }}>Demonstration text only · never copy passwords or personal information</div></div></div></Win>
    {f >= t3 && (<div style={{ position: "absolute", left: 590, top: 150, width: 340, height: 300, borderRadius: 12, background: "#F7F7F7", boxShadow: "0 22px 50px rgba(0,0,0,.6), 0 0 0 1px rgba(0,0,0,.25)", opacity: clamp(pop * 1.6), transform: `translateY(${(1 - pop) * 24}px)`, fontFamily: seg, color: W.ink, padding: 14, zIndex: 20 }}>
      <div style={{ fontSize: 13, color: W.sub, fontWeight: 700, marginBottom: 8 }}>Clipboard history</div>
      {items.map((t, i) => <div key={t} style={{ height: 62, marginBottom: 10, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 8, padding: "10px 12px", fontSize: 16, opacity: pr(f, t3 + 6 + i * 7, t3 + 16 + i * 7), display: "flex", justifyContent: "space-between" }}><span>{t}</span><span style={{ color: W.sub }}>📌</span></div>)}</div>)}
    <Chip x={620} y={112} t="WIN + V" c={K.cyan} a={t3 - 2} />
    {hl && <><Hi x={282} y={108} w={636} h={104} a={t2} b={t3} c={K.cyan} /><Hi x={582} y={142} w={356} h={316} a={t4} c={K.green} /><Hi x={66} y={176} w={196} h={32} a={t1} b={t2} c={K.orange} /></>}</>);
};
/* ===== 59 dccw wizard ===== */
const Win59: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const tB = T_(id, "dark", o + 40), tC = Math.max(T_(id, "inaccurate", tB + 20), tB + 30), tK = Math.max(T_(id, "colors", tC + 20), tC + 30), tW = T_(id, "wizard", tK + 20), tX = T_(id, "cancel", tW + 20); const tG = o + 34;
  const page = f < tG ? 0 : f < tB ? 1 : f < tC ? 2 : f < tK ? 3 : 4; const names = ["Welcome", "Gamma", "Brightness", "Contrast", "Color balance"];
  const dots = (cx: number, cy: number, r: number, dark: number) => <g><circle cx={cx} cy={cy} r={r} fill="#fff" stroke="#999" strokeWidth={1.5} />{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={cx + Math.cos(i * 0.9) * r * 0.55 * ((i % 4) / 3)} cy={cy + Math.sin(i * 0.9) * r * 0.55 * ((i % 4) / 3)} r={3} fill={`rgba(0,0,0,${0.25 + dark})`} />)}</g>;
  return (<>
    <Win x={170} y={24} w={660} h={470} title="Display Color Calibration" open={o}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", fontFamily: seg, color: W.ink }}>
        <div style={{ position: "absolute", left: 24, top: 14, fontSize: 22, fontWeight: 600, color: W.blue }}>{page === 0 ? "Welcome to Display Color Calibration" : `${names[page]}`}</div>
        <div style={{ position: "absolute", left: 24, top: 50, fontSize: 13, color: W.sub, width: 600 }}>{["Adjust your display so images look their best. You can stop at any time.", "Gamma defines how red, green and blue values map to light output.", "Brightness controls how dark colors appear on your display.", "Contrast controls the level and brightness of the lightest colors.", "Color balance sets the red, green and blue levels for neutral grays."][page]}</div>
        <svg width={612} height={300} style={{ position: "absolute", left: 24, top: 100 }}>
          {page === 0 && <g><rect x={190} y={30} width={230} height={150} rx={8} fill="#1c2f66" stroke="#555" strokeWidth={6} /><rect x={285} y={184} width={40} height={18} fill="#666" /><rect x={250} y={202} width={110} height={8} rx={4} fill="#888" /></g>}
          {page === 1 && <g>{dots(110, 130, 70, 0.1)}{dots(306, 130, 70, 0.35)}{dots(502, 130, 70, 0.6)}<text x={110} y={246} textAnchor="middle" fontSize={14} fill={W.sub}>Too light</text><text x={306} y={246} textAnchor="middle" fontSize={14} fill={W.blue} fontWeight={700}>Good</text><text x={502} y={246} textAnchor="middle" fontSize={14} fill={W.sub}>Too dark</text></g>}
          {page === 2 && <g><rect x={170} y={10} width={270} height={220} rx={8} fill="#0e1117" /><path d="M255 230 L270 120 Q305 90 340 120 L355 230 Z" fill="#161a22" /><circle cx={305} cy={86} r={30} fill="#171b24" /><text x={305} y={262} textAnchor="middle" fontSize={14} fill={W.sub}>You should see the shape, not pure black</text></g>}
          {page === 3 && <g><rect x={170} y={10} width={270} height={220} rx={8} fill="#f4f4f6" /><path d="M255 230 L270 120 Q305 90 340 120 L355 230 Z" fill="#e9e9ee" /><circle cx={305} cy={86} r={30} fill="#ececf1" /><text x={305} y={262} textAnchor="middle" fontSize={14} fill={W.sub}>Keep the light details visible</text></g>}
          {page === 4 && <g>{[["Red", "#e02020", 0.46], ["Green", "#20a040", 0.52], ["Blue", "#2060e0", 0.5]].map(([n, c, v], i) => <g key={n as string}><text x={60} y={50 + i * 64} fontSize={15} fill={W.ink}>{n as string}</text><rect x={130} y={34 + i * 64} width={380} height={8} rx={4} fill="#ddd" /><rect x={130} y={34 + i * 64} width={380 * (v as number)} height={8} rx={4} fill={c as string} /><circle cx={130 + 380 * (v as number)} cy={38 + i * 64} r={11} fill="#fff" stroke={c as string} strokeWidth={3} /></g>)}<rect x={180} y={226} width={300} height={34} fill="linear-gradient(90deg,#222,#ddd)" /><rect x={180} y={226} width={300} height={34} fill="#9a9a9a" /></g>}
        </svg>
        <div style={{ position: "absolute", right: 20, bottom: 14, display: "flex", gap: 10, fontSize: 14 }}>{["< Back", "Next >", "Cancel"].map((b) => <div key={b} style={{ width: 84, height: 30, border: `1px solid ${W.line}`, borderRadius: 4, background: b === "Cancel" && f > tX ? W.sel : "#F3F3F3", textAlign: "center", lineHeight: "28px" }}>{b}</div>)}</div>
        <div style={{ position: "absolute", left: 24, bottom: 18, fontSize: 12, color: W.sub }}>Original drawing · nothing is changed unless you finish the wizard</div>
        <div style={{ position: "absolute", left: 24, top: 74, display: "flex", gap: 8 }}>{[1, 2, 3, 4].map((n) => <div key={n} style={{ width: 26, height: 26, borderRadius: 13, background: page >= n ? W.blue : "#ddd", color: "#fff", fontSize: 13, textAlign: "center", lineHeight: "26px", opacity: page > 0 ? 1 : 0.3 }}>{n}</div>)}</div></div></Win>
    {hl && <><Hi x={186} y={66} w={628} h={58} a={tW} b={tX} c={K.cyan} /><Hi x={720} y={446} w={96} h={38} a={tX} c={K.orange} /></>}
    <Chip x={380} y={400} t="CANCEL KEEPS YOUR SETTINGS" c={K.green} a={tX + 6} /></>);
};
/* ===== 60 Installed apps ===== */
const APPS: [string, string, string, string][] = [["Sample Photo Editor", "210 MB", "12/01/2026", "#8B5CF6"], ["Sample Notes", "64 MB", "11/20/2026", "#FF9A3C"], ["Sample Media Player", "128 MB", "11/02/2026", "#38D6F5"], ["Sample Game Launcher", "1.2 GB", "10/15/2026", "#3DDC97"], ["Sample Browser", "320 MB", "09/30/2026", "#FF5D6C"]];
const Win60: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "installed", o + 8), t2 = Math.max(T_(id, "unfamiliar", t1 + 14), t1 + 24), t3 = Math.max(T_(id, "remove", t2 + 30), t2 + 40); const q = "Sample"; const typed = Math.floor(clamp((f - t2) / 22) * q.length); const menu = pr(f, t3 - 6, t3 + 6);
  return (<>
    <Win x={60} y={14} w={880} h={500} title="Settings" open={o}><div style={{ display: "flex", height: "100%" }}><SB items={["Apps", "Installed apps", "Default apps", "Startup", "Advanced app settings"]} active="Installed apps" />
      <div style={{ position: "relative", flex: 1 }}>
        <div style={{ position: "absolute", left: 20, top: 12, fontSize: 24, fontWeight: 600 }}>Installed apps</div>
        <div style={{ position: "absolute", left: 20, top: 58, width: 600, height: 34, border: `1.5px solid ${f > t2 ? W.blue : W.line}`, borderRadius: 6, background: "#fff", padding: "6px 12px", fontSize: 15, color: typed ? W.ink : W.sub, opacity: pr(f, o + 6, o + 16) }}>{typed ? q.slice(0, typed) : "Search apps"}{f > t2 && f < t3 + 30 ? <span style={{ opacity: Math.floor(f / 7) % 2 }}>|</span> : null}</div>
        <div style={{ position: "absolute", left: 20, top: 104, fontSize: 12, color: W.sub }}>App list · sorted by name</div>
        {APPS.map(([n, s, d, c], i) => { const y = 128 + i * 60; const sel = i === 1; return (<div key={n} style={{ position: "absolute", left: 20, top: y, width: 620, height: 54, background: sel && f > t3 - 6 ? W.sel : "#fff", border: `1px solid ${W.line}`, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 14px", gap: 14, opacity: pr(f, o + 10 + i * 6, o + 22 + i * 6), transform: `translateY(${(1 - pr(f, o + 10 + i * 6, o + 22 + i * 6)) * 10}px)` }}><div style={{ width: 34, height: 34, borderRadius: 8, background: c }} /><div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 600 }}>{n}</div><div style={{ fontSize: 12, color: W.sub }}>{s} · {d}</div></div><div style={{ fontSize: 20, color: W.sub, letterSpacing: 2 }}>⋯</div></div>); })}
        <div style={{ position: "absolute", left: 20, top: 432, fontSize: 12, color: W.sub }}>Sample app names only · nothing is removed in this video</div>
        {f >= t3 - 6 && (<div style={{ position: "absolute", left: 470, top: 200, width: 180, background: "#fff", borderRadius: 8, boxShadow: "0 14px 34px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.2)", opacity: menu, transform: `scale(${0.92 + 0.08 * menu})`, transformOrigin: "100% 0", padding: "6px 0", fontSize: 14, zIndex: 15 }}>{["Advanced options", "Move", "Uninstall"].map((m) => <div key={m} style={{ height: 34, lineHeight: "34px", padding: "0 14px", color: m === "Uninstall" ? "#C42B1C" : W.ink, fontWeight: m === "Uninstall" ? 700 : 400 }}>{m}</div>)}</div>)}</div></div></Win>
    <Chip x={700} y={206} t="LOOK ONLY · NOT CLICKED" c={K.red} a={t3 + 8} />
    {hl && <><Hi x={282} y={170} w={636} h={310} a={t1} b={t2} c={K.cyan} /><Hi x={282} y={100} w={616} h={46} a={t2} b={t3} c={K.orange} /><Hi x={736} y={318} w={190} h={40} a={t3 + 4} c={K.red} /></>}</>);
};

/* ============ command scene frame ============ */
type Cfg = { id: Id; num: string; name: string; sub: string; cmd: string; Window: React.FC<WinP>; pts: [number, number][]; admin?: boolean; zs?: number; zf?: (o: number) => { f: number; cx: number; cy: number; s: number }[] };
const mkZoom = (o: number, pts: [number, number][], sc = 1.4) => [{ f: 0, cx: 500, cy: 300, s: 1 }, { f: o - 4, cx: 500, cy: 300, s: 1 }, ...pts.map(([cx, cy], i) => ({ f: o + 50 + i * 90, cx, cy, s: sc })), { f: o + 50 + pts.length * 90 + 60, cx: 500, cy: 280, s: 1 }];
const zoom56 = (o: number) => { const b = b56(o); return [{ f: 0, cx: 500, cy: 300, s: 1 }, { f: o - 4, cx: 500, cy: 300, s: 1 }, { f: o + 30, cx: 380, cy: 130, s: 1.35 }, { f: b.tB + 8, cx: 500, cy: 280, s: 1 }, { f: b.tDes - 12, cx: 380, cy: 262, s: 1.4 }, { f: b.tDiv - 8, cx: 640, cy: 230, s: 1.4 }, { f: b.tDiv + 90, cx: 500, cy: 280, s: 1 }]; };
const mkCurs = (o: number, pts: [number, number][], enterAt: number): [number, number, number][] => [[0, 120, 470], [enterAt - 16, 300, 420], [enterAt + 6, 320, 410], ...pts.map(([cx, cy], i) => [o + 40 + i * 90, cx - 40, cy] as [number, number, number]), [o + 40 + pts.length * 90 + 60, 500, 300]];
const CFG: Cfg[] = [
  { id: "c56", num: "56", name: "BATTERY HEALTH", sub: "Design vs full charge capacity", cmd: "cmd /k powercfg /batteryreport", Window: Win56, pts: [[380, 262], [740, 230]], zf: zoom56 },
  { id: "c57", num: "57", name: "NETWORK INSPECTOR", sub: "Connections, PIDs and programs", cmd: "cmd /k netstat -abno", Window: Win57, admin: true, pts: [[360, 220], [840, 220], [160, 150]] },
  { id: "c58", num: "58", name: "CLIPBOARD HISTORY", sub: "Windows + V remembers what you copied", cmd: "ms-settings:clipboard", Window: Win58, pts: [[560, 140], [560, 160], [760, 290]] },
  { id: "c59", num: "59", name: "DISPLAY CALIBRATION", sub: "Gamma, brightness, contrast, color", cmd: "dccw", Window: Win59, zs: 1.18, pts: [[500, 260], [500, 270], [500, 300]] },
  { id: "c60", num: "60", name: "INSTALLED APPS", sub: "Review software before you remove it", cmd: "ms-settings:appsfeatures", Window: Win60, pts: [[560, 330], [520, 120], [820, 280]] },
];

/* per-command visual identity cards (side, opposite the robot) */
const Ident: React.FC<{ id: Id }> = ({ id }) => {
  const f = useCurrentFrame(); const acc = ACC[id]; const left = SIDE[id] <= LEFT; const x = left ? 410 : 40; const s = useSp(PAD + 40, SOFT);
  const dots = (x1: number, y1: number, x2: number, y2: number, c: string, n = 4) => Array.from({ length: n }, (_, i) => { const t = (((f * 0.012 + i / n) % 1) + 1) % 1; return <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={6} fill={c} opacity={Math.sin(Math.PI * t)} style={{ filter: `drop-shadow(0 0 6px ${c})` }} />; });
  const keycap = (cx: number, cy: number, t: string, c: string, w = 70) => <g><rect x={cx - w / 2} y={cy - 24} width={w} height={48} rx={10} fill="rgba(13,20,33,.95)" stroke={c} strokeWidth={3} /><text x={cx} y={cy + 8} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={22} fill={c}>{t}</text></g>;
  let body: React.ReactNode = null; let label = "";
  if (id === "c56") { label = "DESIGN vs FULL CHARGE · EXAMPLE"; const fill = pr(f, PAD + 44, PAD + 120) * 0.82; const bat = (cx: number, c: string, lv: number, t: string) => <g><rect x={cx - 85} y={50} width={170} height={96} rx={14} fill="rgba(255,255,255,.04)" stroke={c} strokeWidth={5} /><rect x={cx + 85} y={82} width={14} height={32} rx={4} fill={c} /><rect x={cx - 78} y={57} width={156 * lv} height={82} rx={9} fill={c} opacity={0.85} /><text x={cx} y={186} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={20} fill={K.white}>{t}</text></g>;
    body = <g>{bat(150, K.cyan, 1, "DESIGN · 100%")}{bat(440, K.orange, fill, "NOW · " + Math.round(fill * 100) + "%")}<text x={300} y={104} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={34} fill={K.dim}>→</text><text x={300} y={236} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={19} fill={K.dim}>example numbers, yours will differ</text></g>; }
  if (id === "c57") { label = "CONNECTIONS ↔ PROCESS IDs · EXAMPLE"; const ns: [number, number, string, string][] = [[70, 54, "browser.exe", "PID 4120"], [530, 54, "sample-app.exe", "PID 7712"], [70, 196, "svchost.exe", "PID 1008"], [530, 196, "sample-tool.exe", "PID 9240"]]; body = <g>{ns.map(([nx, ny, n, p], i) => <g key={i} opacity={pr(f, PAD + 40 + i * 8, PAD + 58 + i * 8)}><line x1={nx} y1={ny} x2={300} y2={125} stroke="rgba(255,255,255,.25)" strokeWidth={3} /><circle cx={nx} cy={ny} r={22} fill="rgba(13,20,33,.95)" stroke={[K.cyan, K.orange, K.green, K.cyan][i]} strokeWidth={4} />{dots(nx, ny, 300, 125, [K.cyan, K.orange, K.green, K.cyan][i], 3)}<text x={nx} y={ny + (ny < 100 ? -34 : 50)} textAnchor="middle" fontFamily={mono} fontWeight={800} fontSize={16} fill={K.white}>{n}</text><text x={nx} y={ny + (ny < 100 ? -16 : 68)} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={14} fill={K.dim}>{p}</text></g>)}<circle cx={300} cy={125} r={36} fill="rgba(13,20,33,.98)" stroke={K.white} strokeWidth={4} /><text x={300} y={131} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={16} fill={K.white}>YOUR PC</text></g>; }
  if (id === "c58") { label = "CLIPBOARD HISTORY · DEMO TEXT"; body = <g>{[0, 1, 2].map((i) => { const yy = 44 + i * 62 + Math.sin(f / 16 + i * 1.6) * 5; const xx = 40 + i * 26; return <g key={i} transform={`translate(${xx},${yy})`} opacity={pr(f, PAD + 40 + i * 9, PAD + 58 + i * 9)}><rect width={300} height={52} rx={12} fill="#fff" /><rect width={8} height={52} rx={4} fill={[K.cyan, K.orange, K.green][i]} /><text x={24} y={33} fontFamily={seg} fontWeight={700} fontSize={19} fill="#1B1B1B">Demo text {i + 1}</text><text x={274} y={33} fontSize={18} textAnchor="middle">📌</text></g>; })}{keycap(470, 70, "WIN", K.cyan, 90)}<text x={520} y={78} fontFamily={sans} fontWeight={900} fontSize={30} fill={K.white}>+</text>{keycap(560, 70, "V", K.cyan, 60)}<text x={500} y={170} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={18} fill={K.dim}>paste from history</text></g>; }
  if (id === "c59") { label = "DISPLAY TUNING · SAMPLE SLIDERS"; const sl = (yy: number, grad: string, v: number, t: string) => <g><text x={0} y={yy + 6} fontFamily={sans} fontWeight={800} fontSize={17} fill={K.dim}>{t}</text><rect x={130} y={yy - 8} width={440} height={20} rx={10} fill={grad} /><circle cx={130 + 440 * (0.5 + 0.38 * Math.sin(f / 26 + v))} cy={yy + 2} r={14} fill="#fff" stroke="#111" strokeWidth={3} /></g>; body = <g transform="translate(10,36)">{sl(20, "url(#gG)", 0, "GAMMA")}{sl(76, "url(#gG)", 1.3, "BRIGHT")}{sl(132, "url(#gG)", 2.1, "CONTRAST")}{sl(188, "url(#gC)", 3, "COLOR")}<defs><linearGradient id="gG" x1="0" x2="1"><stop offset="0" stopColor="#050505" /><stop offset="1" stopColor="#f5f5f5" /></linearGradient><linearGradient id="gC" x1="0" x2="1"><stop offset="0" stopColor="#ff4040" /><stop offset=".5" stopColor="#40e070" /><stop offset="1" stopColor="#4070ff" /></linearGradient></defs></g>; }
  if (id === "c60") { label = "INSTALLED APPS · SAMPLE ICONS"; const cols = [K.cyan, K.orange, K.green, "#8B5CF6", K.red, K.cyan, K.orange, K.green]; const hop = Math.floor(f / 24) % 8; body = <g>{cols.map((c, i) => { const cx = 50 + (i % 4) * 140, cy = 30 + Math.floor(i / 4) * 100 + Math.sin(f / 18 + i) * 4; return <g key={i} opacity={pr(f, PAD + 38 + i * 5, PAD + 52 + i * 5)}><rect x={cx} y={cy} width={80} height={80} rx={20} fill={c} opacity={0.92} />{hop === i ? <rect x={cx - 8} y={cy - 8} width={96} height={96} rx={26} fill="none" stroke={K.white} strokeWidth={4} /> : null}</g>; })}<text x={300} y={248} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={18} fill={K.dim}>unfamiliar ≠ dangerous · check first</text></g>; }
  return (<div style={{ position: "absolute", left: x, top: 1180, width: 630, height: 330, zIndex: 70, opacity: clamp(s * 1.6), transform: `translateX(${(1 - s) * (left ? 80 : -80)}px)`, borderRadius: 24, background: K.panel as string, border: `1.5px solid ${acc}88`, boxShadow: `0 0 40px ${acc}22, 0 18px 40px rgba(0,0,0,.5)`, fontFamily: sans, padding: "16px 22px" }}>
    <div style={{ fontWeight: 800, fontSize: 22, color: acc, letterSpacing: 3 }}>{label}</div>
    <svg width={586} height={260} style={{ marginTop: 4, overflow: "visible" }}>{body}</svg></div>);
};

const CommandScene: React.FC<{ c: Cfg }> = ({ c }) => {
  const f = useCurrentFrame(); const s = useSp(2); const W_ = c.Window; const o = openFrame(c.cmd); const enterAt = typedEnd(c.cmd) + 8;
  return (<Stage id={c.id}>
    <div style={{ position: "absolute", left: 40, top: 0, display: "flex", alignItems: "center", gap: 20, fontFamily: sans, opacity: clamp(s * 1.6), transform: `translateX(${(1 - s) * -60}px)` }}>
      <div style={{ fontWeight: 900, fontSize: 118, color: ACC[c.id], lineHeight: 1, textShadow: `0 0 30px ${ACC[c.id]}88, 0 6px 0 ${ACC[c.id]}44`, transform: `perspective(600px) rotateY(${Math.sin(f / 30) * 10}deg)` }}>{c.num}</div>
      <div><div style={{ fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 2 }}>{c.name}</div><div style={{ fontWeight: 700, fontSize: 26, color: K.dim }}>{c.sub}</div></div></div>
    <Desktop id={c.id} cmd={c.cmd} admin={c.admin} zoom={c.zf ? c.zf(o) : mkZoom(o, c.pts, c.zs)} curs={mkCurs(o, c.pts, enterAt)} clicks={[enterAt, o + 40]}><W_ id={c.id} o={o} /></Desktop>
    <div style={{ position: "absolute", left: 40, top: 704, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 19, color: K.dim, letterSpacing: 1 }}>ILLUSTRATION · NOT A REAL WINDOWS RECORDING · sample text only</div>
  </Stage>);
};

const KEYROWS = [["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="], ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"], ["Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"], ["Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"], ["Ctrl", "WIN", "Alt", "Space", "Alt", "Ctrl"]];
const Hook: React.FC = () => {
  const f = useCurrentFrame(); const tH = 78, tR = 96; const KW = 66, G = 6; const winDown = pr(f, tH - 4, tH + 4) * (1 - pr(f, 160, 166)); const rDown = pr(f, tR - 4, tR + 3) * (1 - pr(f, 160, 166));
  const showM = f < 50; const kb = pr(f, 44, 60); const zs = 0.86 + 0.3 * pr(f, 0, 42);
  return (<Stage id="hook" full>
    {showM && <div style={{ position: "absolute", left: 40, top: 690, opacity: 1 - pr(f, 42, 50), transform: `scale(${zs})`, transformOrigin: "380px 0px" }}><div style={{ position: "relative", width: DESK_W, height: DESK_H, borderRadius: 18, overflow: "hidden", background: "radial-gradient(900px 600px at 70% 30%, #6AA8FF 0%, #2B4FD8 38%, #0F1C5C 80%)", boxShadow: "0 30px 70px rgba(0,0,0,.6)" }}><BReport o={0} tDes={22} tFull={38} tDiv={9999} /></div></div>}
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 130, color: K.white, letterSpacing: 4, opacity: pr(f, 4, 16), textShadow: `0 0 40px ${K.cyan}aa`, transform: `scale(${0.85 + 0.15 * pr(f, 4, 18)})` }}>WIN + R</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 36, color: K.cyan, opacity: pr(f, 10, 24) }}>5 POWERFUL WINDOWS SHORTCUTS</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 634, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 28, color: K.orange, letterSpacing: 4, opacity: pr(f, 16, 30) }}>PART 8 — 56–60</div>
    <div style={{ position: "absolute", left: 0, top: 700, width: 1080, perspective: 1200, opacity: kb }}>
      <div style={{ margin: "0 auto", width: 1000, transform: `rotateX(38deg) rotateZ(${Math.sin(f / 50) * 1.5}deg) translateY(${(1 - kb) * 60}px)`, transformStyle: "preserve-3d" }}>
        {KEYROWS.map((row, ri) => <div key={ri} style={{ display: "flex", gap: G, marginBottom: G, justifyContent: "center" }}>{row.map((k, ki) => { const isW = k === "WIN", isR = k === "R" && ri === 1; const down = isW ? winDown : isR ? rDown : 0; const w = k === "Space" ? 360 : k === "Tab" || k === "Caps" || k === "Shift" ? 100 : k === "Ctrl" || k === "Alt" || k === "WIN" ? 86 : KW; const glow = (isW || isR) ? K.cyan : undefined; return <div key={ki} style={{ width: w, height: KW, borderRadius: 12, background: glow ? `linear-gradient(180deg, ${K.cyan}, #1c8fb0)` : "linear-gradient(180deg,#2a3448,#161c2b)", border: `2px solid ${glow ?? "rgba(255,255,255,.18)"}`, boxShadow: glow ? `0 0 ${24 + 20 * down}px ${K.cyan}, 0 ${6 - 5 * down}px 0 #0d4a5e` : "0 6px 0 #0b0f18", transform: `translateY(${down * 6}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: k.length > 2 ? 20 : 28, color: glow ? "#021" : "#c7d2e6" }}>{k === "Space" ? "" : k}</div>; })}</div>)}
        {[["WIN", 0.5, tH], ["R", 0.62, tR]].map(([k, px, tt], i) => { const d = pr(f, (tt as number) - 22, (tt as number) - 4); return <div key={i} style={{ position: "absolute", left: i === 0 ? 245 : 400, top: i === 0 ? 4 * (KW + G) - 70 + (1 - d) * -150 : 1 * (KW + G) - 70 + (1 - d) * -150, width: 54, height: 150, borderRadius: 30, background: "linear-gradient(90deg,#f0c8a8,#d8a07c)", opacity: clamp(d * 2) * (1 - pr(f, 158, 166)), boxShadow: "0 12px 20px rgba(0,0,0,.45)" }} />; })}
      </div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 24, color: K.dim, opacity: kb }}>keyboard shown is a graphic · windows shown are illustrations</div>
    {showM && <div style={{ position: "absolute", left: 40, right: 40, top: 1236, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 20, color: K.dim, opacity: 1 - pr(f, 42, 50) }}>EXAMPLE VALUES · NOT A REAL BATTERY REPORT</div>}
  </Stage>);
};

const Close: React.FC = () => {
  const f = useCurrentFrame(); const items = [["56", "cmd /k powercfg /batteryreport", K.green], ["57", "cmd /k netstat -abno", K.cyan], ["58", "ms-settings:clipboard", K.orange], ["59", "dccw", "#B07CFF"], ["60", "ms-settings:appsfeatures", K.orange]] as const; const tf = tc("close", "save");
  return (<Stage id="close">
    <div style={{ position: "absolute", left: 0, right: 0, top: -8, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 48, color: K.white, letterSpacing: 2, textShadow: `0 0 30px ${K.green}88` }}>60 WINDOWS COMMANDS UNLOCKED</div>
    <div style={{ position: "absolute", left: 300, top: 60, width: 740, display: "flex", flexDirection: "column", gap: 8 }}>{items.map(([n, c, col], i) => { const s = spring({ frame: f - 8 - i * 14, fps: 30, config: POP }); return <div key={n} style={{ height: 78, borderRadius: 18, background: K.panel as string, border: `3px solid ${col}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", opacity: clamp(s * 1.6), transform: `translateX(${(1 - s) * 140}px)`, boxShadow: `0 0 24px ${col}33` }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 50, color: col, width: 70 }}>{n}</div><div style={{ fontFamily: mono, fontWeight: 700, fontSize: c.length > 24 ? 26 : 32, color: K.white }}>{c}</div></div>; })}</div>
    <div style={{ position: "absolute", left: 20, top: 90, width: 270, height: 200, opacity: pr(f, 6, 22), transform: `perspective(900px) rotateY(18deg)` }}><div style={{ position: "absolute", left: 20, top: 0, width: 230, height: 140, borderRadius: 12, background: "linear-gradient(135deg,#1c2f66,#2B4FD8)", border: "5px solid #2a3448", boxShadow: `0 0 30px ${K.cyan}55` }} /><div style={{ position: "absolute", left: 0, top: 142, width: 270, height: 26, borderRadius: "0 0 18px 18px", background: "linear-gradient(180deg,#39445c,#1b2234)" }} /><div style={{ position: "absolute", left: 0, top: 176, width: 270, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.dim }}>laptop (graphic)</div></div>
    <div style={{ position: "absolute", left: 40, top: 548, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 52, color: K.green, letterSpacing: 6, opacity: pr(f, tf - 4, tf + 10) }}>SAVE • SHARE • FOLLOW</div>
    <div style={{ position: "absolute", left: 40, top: 626, width: 1000, height: 84, borderRadius: 45, background: `linear-gradient(90deg, ${K.cyan}, ${K.green})`, opacity: pr(f, tf + 10, tf + 24), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.bg }}>@agentoon.ai</div>
    <div style={{ position: "absolute", left: 40, top: 722, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.dim, letterSpacing: 2, opacity: pr(f, tf + 20, tf + 32) }}>PART 8 — 56–60 · WINDOWS SHORTCUTS · Real AI Tools • Skills • Automation</div>
  </Stage>);
};

export const WinRun8: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/win8-mix.wav")} />
    <Background />
    <Sequence from={S0("hook")} durationInFrames={S1("hook") - S0("hook") + 14} layout="none"><Hook /></Sequence>
    {CFG.map((c) => <Sequence key={c.id} from={S0(c.id)} durationInFrames={S1(c.id) - S0(c.id) + 14} layout="none"><CommandScene c={c} /><Ident id={c.id} /></Sequence>)}
    <Sequence from={S0("close")} durationInFrames={S1("close") - S0("close")} layout="none"><Close /></Sequence>
    <Header /><Caps /><RobotLayer />
  </AbsoluteFill>
);

/* social cover (still) */
export const WinRun8Cover: React.FC = () => {
  const p = pose2(40, { lip: LIPA, speaking: [], gestures: [{ type: "present", from: 0, to: 200, hand: "R" }], walks: [], seed: 7 });
  return (<AbsoluteFill style={{ background: K.bg }}>
    <Background />
    <div style={{ position: "absolute", left: 40, top: 96, fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.dim, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.cyan }}>.AI</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 168, color: K.white, letterSpacing: 4, textShadow: `0 0 50px ${K.cyan}aa` }}>WIN + R</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 386, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 64, color: K.cyan, lineHeight: 1.05 }}>5 POWERFUL<br />WINDOWS SHORTCUTS</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 46, color: K.orange, letterSpacing: 6 }}>PART 8 · 56–60</div>
    <div style={{ position: "absolute", left: 40, top: 690, width: DESK_W, height: DESK_H, borderRadius: 18, overflow: "hidden", background: "radial-gradient(900px 600px at 70% 30%, #6AA8FF 0%, #2B4FD8 38%, #0F1C5C 80%)", boxShadow: "0 30px 70px rgba(0,0,0,.6)" }}><BReport o={-60} tDes={-40} tFull={60} tDiv={-10} /></div>
    <div style={{ position: "absolute", left: 470, top: 1290, width: 560, fontFamily: sans, fontWeight: 900, fontSize: 40, lineHeight: "62px", color: K.white }}>{[["56", "BATTERY HEALTH", K.green], ["57", "NETWORK INSPECTOR", K.cyan], ["58", "CLIPBOARD HISTORY", K.orange], ["59", "DISPLAY CALIBRATION", "#B07CFF"], ["60", "INSTALLED APPS", K.orange]].map(([n, t, c]) => <div key={n}><span style={{ color: c as string, marginRight: 14 }}>{n}</span>{t}</div>)}</div>
    <div style={{ position: "absolute", left: 60, top: ROBOT_TOP + 90, zIndex: 60 }}><Robot2 pose={p} width={RW} shadow={false} rim /></div>
    <div style={{ position: "absolute", left: 40, bottom: 96, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.green, letterSpacing: 4 }}>@agentoon.ai · SAVE • SHARE • FOLLOW</div>
    <div style={{ position: "absolute", left: 40, bottom: 52, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 20, color: K.dim }}>Example values · illustrations, not a real Windows recording</div>
  </AbsoluteFill>);
};
