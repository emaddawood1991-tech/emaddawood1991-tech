import React from "react";
import { AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2, Walk, walkDistance } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/win7-timeline.json";

/** Episode 45: WIN + R Part 7, commands 51-55. PREVIEW.
 *  IMPORTANT HONESTY: no Windows PC was available (Linux cloud container). Every Windows window below is an ORIGINAL ILLUSTRATION drawn in Remotion (no Microsoft assets, no Windows logo, generic sample text only, no real results),
 *  labelled on screen "ILLUSTRATION · NOT A REAL WINDOWS RECORDING". Part 6 follows the Part 9 (Ep26) pipeline; the real-recording list is in data/MUST-RECORD.md. */
export const WIN7_FRAMES = TL.frames as number;
type Ln = { id: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const IDS = ["hook", "c51", "c52", "c53", "c54", "c55", "close"] as const; type Id = (typeof IDS)[number];
const PAD = 60;
const S0 = (id: Id) => (id === "hook" ? 0 : id === "close" ? LN(id).sf - 6 : LN(id).sf - PAD);
const S1 = (id: Id) => { const i = IDS.indexOf(id); return i === IDS.length - 1 ? WIN7_FRAMES : S0(IDS[i + 1]); };
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const tc = (id: Id, word: string, nth = 0) => cue(id, word, nth) - S0(id);
const K = { bg: "#05080E", panel: "rgba(13,20,33,.92)", line: "rgba(255,255,255,.14)", green: "#3DDC97", cyan: "#38D6F5", orange: "#FF9A3C", white: "#F4F7FB", dim: "#8A97AD", red: "#FF5D6C" };
const ACC: Record<Id, string> = { hook: K.cyan, c51: K.orange, c52: K.cyan, c53: K.green, c54: K.orange, c55: K.cyan, close: K.green };
const sans = '"Inter","DejaVu Sans",Arial,sans-serif'; const mono = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace'; const seg = '"Segoe UI","Inter","DejaVu Sans",Arial,sans-serif';
const POP = { damping: 13, stiffness: 150, mass: 0.8 }; const SOFT = { damping: 22, stiffness: 100, mass: 1 };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const pr = (f: number, a: number, b: number) => E((f - a) / (b - a));
const useSp = (a: number, cfg = POP) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - a, fps, config: cfg }); };

/* ============ robot ============ */
const RW = 340, RK = RW / 200, FLOORY = 1630; const ROBOT_TOP = FLOORY - RW * 1.4 * (272 / 280);
const LEFT = 30, RIGHT = 700, CENTER = 370;
const SIDE: Record<Id, number> = { hook: CENTER, c51: LEFT, c52: RIGHT, c53: LEFT, c54: RIGHT, c55: LEFT, close: RIGHT };
type WSeg = { w: Walk; dir: 1 | -1; x0: number; x1: number };
const fitWalk = (from: number, need: number): Walk => { let to = from + 24; const mk = (): Walk => ({ from, to, ramp: 12, amp: 30, stepsPerSec: 2.5 }); while (walkDistance(to, mk()) * RK < need) to++; return mk(); };
const WSEGS: WSeg[] = (() => { const out: WSeg[] = []; let x = -RW - 20; IDS.forEach((id) => { const target = SIDE[id]; const need = Math.abs(target - x); const from = id === "hook" ? 4 : S0(id) + 3; if (need < 6 && id !== "hook") return; const w = fitWalk(from, need); const d = walkDistance(w.to, w) * RK * (target >= x ? 1 : -1); out.push({ w, dir: target >= x ? 1 : -1, x0: x, x1: x + d }); x += d; }); return out; })();
const robotX = (f: number) => { let x = WSEGS[0].x0; for (const s of WSEGS) { if (f < s.w.from) return x; if (f >= s.w.to) { x = s.x1; continue; } return s.x0 + s.dir * walkDistance(f, s.w) * RK; } return x; };
const facing = (f: number) => { for (const s of WSEGS) if (f >= s.w.from && f <= s.w.to + 2) return s.dir; return 1; };
const POINTS: Partial<Record<Id, string[]>> = { hook: ["five", "commands", "hours"], c51: ["recovery", "advanced", "reset"], c52: ["cache", "connection", "administrator"], c53: ["shortcuts", "recently", "deleted"], c54: ["protection", "security", "off"], c55: ["symbol", "special", "documents"], close: ["55", "save", "follow"] };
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
  const f = useCurrentFrame(); const x = robotX(f); const speaking: [number, number][] = LINES.map((l) => [l.sf, l.ef + 4]);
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
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ fontWeight: 900, fontSize: 38, color: K.white, letterSpacing: 2 }}>WIN + R</div><div style={{ fontWeight: 800, fontSize: 24, color: acc, letterSpacing: 2 }}>PART 7</div>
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
const Desktop: React.FC<{ id: Id; cmd: string; zoom?: { f: number; cx: number; cy: number; s: number }[]; children: React.ReactNode; clicks?: number[]; curs?: [number, number, number][] }> = ({ id, cmd, zoom = [{ f: 0, cx: 500, cy: 280, s: 1 }], children, clicks = [], curs }) => {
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
      {curs ? <Cursor keys={curs} clicks={clicks} /> : null}
    </Zoom></div>);
};

const Row: React.FC<{ cols: string[]; widths: number[]; sel?: boolean; hdr?: boolean; y?: number }> = ({ cols, widths, sel, hdr }) => (<div style={{ display: "flex", height: 30, alignItems: "center", background: sel ? W.sel : "transparent", borderBottom: `1px solid ${W.line}`, fontSize: hdr ? 12 : 13, color: hdr ? W.sub : W.ink, fontWeight: hdr ? 600 : 400 }}>{cols.map((c, i) => <div key={i} style={{ width: widths[i], padding: "0 10px", whiteSpace: "nowrap", overflow: "hidden" }}>{c}</div>)}</div>);

/* ===== 51 Recovery settings ===== */
type WinP = { id: Id; o: number; hl?: boolean };
const Settings2: React.FC<{ o: number; title: string; side: string[]; children: React.ReactNode }> = ({ o, title, side, children }) => (<Win x={60} y={14} w={880} h={500} title="Settings" open={o}><div style={{ display: "flex", height: "100%" }}><div style={{ width: 210, padding: 12, fontSize: 13, lineHeight: "30px", color: W.sub, background: "#EDEDED" }}>{side.map((x) => <div key={x} style={{ color: x === title ? W.blue : W.sub, fontWeight: x === title ? 700 : 400 }}>{x}</div>)}</div><div style={{ flex: 1, padding: "14px 20px" }}><div style={{ fontSize: 24, fontWeight: 600 }}>{title}</div>{children}</div></div></Win>);
const Win51: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "recovery", o), t2 = T_(id, "advanced", o), t3 = T_(id, "reset", o);
  const cards: [string, string, string?][] = [["Fix problems using Windows Update", "Reinstall the current version of Windows"], ["Reset this PC", "NOT clicked in this video", "warn"], ["Go back", "Return to a previous version"], ["Advanced startup", "Restart now  ·  NOT clicked", "adv"]];
  return (<><Settings2 o={o} title="Recovery" side={["System", "Display", "Sound", "Storage", "Recovery"]}>
    <div style={{ marginTop: 6, fontSize: 13, color: W.sub }}>Recovery options</div>
    {cards.map(([a, b, k], i) => <div key={a} style={{ marginTop: 8, height: 56, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 6, padding: "8px 14px", opacity: pr(f, o + 8 + i * 7, o + 20 + i * 7), display: "flex", alignItems: "center" }}><div><div style={{ fontSize: 15, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 12, color: k === "warn" ? "#C42B1C" : W.sub }}>{b}</div></div><div style={{ marginLeft: "auto", width: 90, height: 28, borderRadius: 4, border: `1px solid ${W.line}`, background: "#F3F3F3", fontSize: 12, textAlign: "center", lineHeight: "28px", color: W.sub }}>{k === "adv" ? "Restart now" : k === "warn" ? "Reset PC" : "Open"}</div></div>)}
    <div style={{ marginTop: 8, fontSize: 12, color: W.sub }}>Look only. Nothing is reset, restarted or changed here.</div></Settings2>
    {hl && <><Hi x={282} y={96} w={640} h={262} a={t1} b={t2} c={K.cyan} /><Hi x={282} y={298} w={640} h={62} a={t2} b={t3} c={K.orange} /><Hi x={282} y={170} w={640} h={62} a={t3} c={K.red} /></>}</>);
};
/* ===== 52 Command Prompt ===== */
const Win52: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "cache", o), t2 = T_(id, "connection", o), t3 = T_(id, "administrator", o);
  const L = ["Windows IP Configuration", "", "Successfully flushed the DNS Resolver Cache.", "", "C:\\Users\\demo>"];
  return (<><Win x={90} y={24} w={820} h={470} title="Command Prompt" open={o}>
    <div style={{ position: "absolute", inset: 0, background: "#0C0C0C", padding: "16px 22px", fontFamily: mono, fontSize: 22, lineHeight: "34px", color: "#CCCCCC" }}>
      {L.map((l, i) => <div key={i} style={{ opacity: pr(f, o + 10 + i * 10, o + 18 + i * 10), whiteSpace: "pre" }}>{l}{i === 4 ? <span style={{ opacity: Math.floor(f / 7) % 2 }}>▌</span> : null}</div>)}
      <div style={{ marginTop: 22, display: "flex", gap: 14, alignItems: "center", opacity: pr(f, t3 - 6, t3 + 8), fontFamily: seg, fontSize: 16, lineHeight: "22px" }}><div style={{ background: "#2B2B2B", border: "1px solid #555", borderRadius: 6, padding: "8px 14px", color: "#fff" }}>Command Prompt ▸ <b>Run as administrator</b></div><div style={{ color: "#FFB454" }}>only if Windows says the action needs elevation</div></div>
      <div style={{ marginTop: 14, fontFamily: seg, fontSize: 14, color: "#8a8a8a", opacity: pr(f, o + 60, o + 74) }}>Typical message — your PC's wording may differ. This is a drawing, not a recording.</div></div></Win>
    {hl && <><Hi x={102} y={62} w={640} h={42} a={t1} b={t2} c={K.cyan} /><Hi x={102} y={130} w={760} h={42} a={t2} b={t3} c={K.green} /><Hi x={102} y={240} w={780} h={64} a={t3} c={K.orange} /></>}</>);
};
/* ===== 53 Recent files ===== */
const Win53: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "shortcuts", o), t2 = T_(id, "recently", o), t3 = T_(id, "deleted", o);
  const rows: [string, string, string][] = [["Demo report", "Shortcut", K.cyan], ["Holiday plan", "Shortcut", K.orange], ["Photo demo", "Shortcut", K.green], ["Notes demo", "Shortcut", "#8B5CF6"]];
  return (<><Win x={50} y={24} w={900} h={470} title="Recent" open={o}>
    <div style={{ display: "flex", height: "100%", flexDirection: "column" }}>
      <div style={{ height: 38, borderBottom: `1px solid ${W.line}`, display: "flex", alignItems: "center", padding: "0 14px", gap: 10, fontSize: 13, background: "#fff" }}><span style={{ color: W.sub }}>←  →  ↑</span><div style={{ flex: 1, height: 26, border: `1px solid ${W.line}`, borderRadius: 4, padding: "3px 10px", color: W.sub }}>… › Windows › Recent  <span style={{ color: W.ink }}>(your user profile)</span></div></div>
      <div style={{ display: "flex", flex: 1 }}><div style={{ width: 190, borderRight: `1px solid ${W.line}`, padding: 12, fontSize: 13, lineHeight: "28px", color: W.sub }}><div>Home</div><div>Desktop</div><div>Documents</div><div style={{ background: W.sel, color: W.blue, fontWeight: 600, paddingLeft: 6, borderRadius: 4 }}>Recent</div></div>
        <div style={{ flex: 1, padding: 18 }}><div style={{ display: "flex", gap: 8, fontSize: 12, color: W.sub, borderBottom: `1px solid ${W.line}`, paddingBottom: 6 }}><div style={{ width: 300 }}>Name</div><div style={{ width: 180 }}>Type</div></div>
          {rows.map(([n, ty, c], i) => <div key={n} style={{ display: "flex", gap: 8, height: 40, alignItems: "center", fontSize: 14, opacity: pr(f, o + 10 + i * 8, o + 20 + i * 8), transform: `translateY(${Math.sin((f + i * 11) / 18) * 2}px)` }}><div style={{ width: 300, display: "flex", alignItems: "center", gap: 10 }}><div style={{ width: 22, height: 26, borderRadius: 4, background: c }} />{n}</div><div style={{ width: 180, color: W.sub }}>{ty}</div></div>)}
          <div style={{ marginTop: 26, fontSize: 13, color: W.sub, lineHeight: "20px" }}>Shortcuts to files you opened recently. Not a complete activity history, and not a way to recover deleted files.</div></div></div></div></Win>
    {hl && <><Hi x={250} y={128} w={640} h={174} a={t1} b={t2} c={K.cyan} /><Hi x={250} y={136} w={640} h={44} a={t2} b={t3} c={K.green} /><Hi x={250} y={318} w={660} h={52} a={t3} c={K.orange} /></>}</>);
};
/* ===== 54 Windows Security ===== */
const Win54: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "protection", o), t2 = T_(id, "security", o), t3 = T_(id, "off", o);
  const cards: [string, string][] = [["Virus & threat protection", "Sample view"], ["Account protection", "Sample view"], ["Firewall & network protection", "Sample view"], ["Device security", "Sample view"]];
  return (<><Win x={120} y={20} w={760} h={480} title="Windows Security" open={o}>
    <div style={{ display: "flex", height: "100%" }}><div style={{ width: 200, background: "#EDEDED", padding: 12, fontSize: 13, lineHeight: "32px", color: W.sub }}><div style={{ color: W.blue, fontWeight: 700 }}>Home</div><div>Virus & threat</div><div>Account protection</div><div>Firewall & network</div><div>App & browser</div><div>Device security</div></div>
      <div style={{ flex: 1, padding: "14px 18px" }}><div style={{ fontSize: 22, fontWeight: 600 }}>Security at a glance</div><div style={{ fontSize: 12, color: W.sub }}>Your own PC shows its own status here</div>
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 12 }}>{cards.map(([a, b], i) => <div key={a} style={{ width: 250, height: 118, background: "#fff", border: `1px solid ${W.line}`, borderRadius: 8, padding: "12px 14px", opacity: pr(f, o + 8 + i * 8, o + 22 + i * 8), transform: `scale(${0.94 + 0.06 * pr(f, o + 8 + i * 8, o + 22 + i * 8)})` }}><div style={{ width: 34, height: 34, borderRadius: "50%", background: "#E6F4EA", color: "#107C10", fontSize: 20, textAlign: "center", lineHeight: "34px", fontWeight: 700 }}>✓</div><div style={{ marginTop: 8, fontSize: 14, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 12, color: W.sub }}>{b}</div></div>)}</div>
        <div style={{ marginTop: 12, fontSize: 12, color: W.sub }}>View only. No protection is turned off in this video.</div></div></div></Win>
    {hl && <><Hi x={332} y={116} w={520} h={254} a={t1} b={t2} c={K.cyan} /><Hi x={332} y={58} w={300} h={40} a={t2} b={t3} c={K.orange} /><Hi x={332} y={380} w={440} h={36} a={t3} c={K.green} /></>}</>);
};
/* ===== 55 Character Map + Notepad ===== */
const CH = ["©", "®", "™", "€", "£", "¥", "§", "¶", "°", "±", "×", "÷", "∞", "≠", "≈", "♥", "★", "☺", "✓", "♪", "←", "→", "↑", "↓", "Ω", "π", "Σ", "µ", "ß", "ñ", "é", "ü", "ç", "å", "Æ", "ø", "¿", "¡", "«", "»", "α", "β", "γ", "δ", "λ", "Δ", "√", "∑", "∫", "¢"];
const Win55: React.FC<WinP> = ({ id, o, hl = true }) => {
  const f = useCurrentFrame(); const t1 = T_(id, "symbol", o), t2 = T_(id, "special", o), t3 = T_(id, "documents", o); const sel = pr(f, t2, t2 + 8); const pasted = f > t3 + 10;
  return (<><Win x={30} y={20} w={520} h={470} title="Character Map" open={o}>
    <div style={{ position: "absolute", left: 20, top: 12, fontSize: 14, color: W.sub }}>Font:  <span style={{ color: W.ink, border: `1px solid ${W.line}`, background: "#fff", padding: "2px 10px" }}>Sample font ▾</span></div>
    <div style={{ position: "absolute", left: 20, top: 50, width: 480, display: "flex", flexWrap: "wrap" }}>{CH.map((c, i) => <div key={i} style={{ width: 48, height: 44, border: `1px solid ${W.line}`, background: i === 0 && sel > 0.5 ? W.sel : "#fff", fontSize: 24, textAlign: "center", lineHeight: "42px", opacity: pr(f, o + 4 + (i % 10) * 2 + Math.floor(i / 10) * 3, o + 14 + (i % 10) * 2 + Math.floor(i / 10) * 3), transform: `translateY(${Math.sin((f + i * 7) / 20) * 1.5}px)` }}>{c}</div>)}</div>
    <div style={{ position: "absolute", left: 20, top: 292, fontSize: 13, color: W.sub }}>Characters to copy:</div><div style={{ position: "absolute", left: 20, top: 312, width: 300, height: 34, border: `1px solid ${W.line}`, background: "#fff", fontSize: 22, padding: "2px 10px" }}>{sel > 0.5 ? "©" : ""}</div>
    <div style={{ position: "absolute", left: 20, top: 360, width: 86, height: 32, border: `1px solid ${W.line}`, background: sel > 0.5 ? W.sel : "#F3F3F3", borderRadius: 4, textAlign: "center", lineHeight: "32px", fontSize: 14 }}>Select</div><div style={{ position: "absolute", left: 118, top: 360, width: 86, height: 32, border: `1px solid ${W.line}`, background: f > t2 + 14 && f < t2 + 30 ? W.sel : "#F3F3F3", borderRadius: 4, textAlign: "center", lineHeight: "32px", fontSize: 14 }}>Copy</div>
    <div style={{ position: "absolute", left: 20, top: 404, fontSize: 12, color: W.sub }}>Sample symbols only.</div></Win>
    <Win x={570} y={150} w={400} h={230} title="Untitled - Notepad" open={o + 6}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", padding: "14px 16px", fontSize: 22 }}>Demo text {pasted ? <span style={{ background: W.sel, padding: "0 4px", borderRadius: 3 }}>©</span> : null}<span style={{ opacity: Math.floor(f / 7) % 2 }}>|</span><div style={{ marginTop: 18, fontSize: 12, color: W.sub }}>Paste with Ctrl + V</div></div></Win>
    {f > t2 + 16 && f < t3 + 14 ? <div style={{ position: "absolute", left: 230 + (pr(f, t2 + 16, t3 + 10)) * 360, top: 376 - pr(f, t2 + 16, t3 + 10) * 120, width: 26, height: 26, borderRadius: 13, background: K.orange, boxShadow: `0 0 16px ${K.orange}`, zIndex: 35 }} /> : null}
    {hl && <><Hi x={46} y={100} w={490} h={236} a={t1} b={t2} c={K.cyan} /><Hi x={46} y={100} w={50} h={46} a={t2} b={t3} c={K.orange} /><Hi x={578} y={188} w={382} h={80} a={t3} c={K.green} /></>}</>);
};

/* ============ command scene frame ============ */
type Cfg = { id: Id; num: string; name: string; sub: string; cmd: string; Window: React.FC<WinP>; pts: [number, number][] };
const mkZoom = (o: number, pts: [number, number][]) => [{ f: 0, cx: 500, cy: 300, s: 1 }, { f: o - 4, cx: 500, cy: 300, s: 1 }, ...pts.map(([cx, cy], i) => ({ f: o + 50 + i * 90, cx, cy, s: 1.4 })), { f: o + 50 + pts.length * 90 + 60, cx: 500, cy: 280, s: 1 }];
const mkCurs = (o: number, pts: [number, number][], enterAt: number): [number, number, number][] => [[0, 120, 470], [enterAt - 16, 300, 420], [enterAt + 6, 320, 410], ...pts.map(([cx, cy], i) => [o + 40 + i * 90, cx - 40, cy] as [number, number, number]), [o + 40 + pts.length * 90 + 60, 500, 300]];
const CFG: Cfg[] = [
  { id: "c51", num: "51", name: "WINDOWS RECOVERY", sub: "Advanced startup and recovery options", cmd: "ms-settings:recovery", Window: Win51, pts: [[560, 200], [560, 330], [560, 200]] },
  { id: "c52", num: "52", name: "CLEAR DNS CACHE", sub: "A fix to try for connection problems", cmd: "cmd /k ipconfig /flushdns", Window: Win52, pts: [[400, 84], [400, 150], [420, 270]] },
  { id: "c53", num: "53", name: "RECENT FILES", sub: "Shortcuts to files you opened", cmd: "shell:recent", Window: Win53, pts: [[520, 215], [470, 158], [500, 345]] },
  { id: "c54", num: "54", name: "WINDOWS SECURITY", sub: "Check your protection settings", cmd: "ms-settings:windowsdefender", Window: Win54, pts: [[590, 245], [480, 78], [560, 398]] },
  { id: "c55", num: "55", name: "HIDDEN SYMBOLS", sub: "Find and copy special characters", cmd: "charmap", Window: Win55, pts: [[290, 220], [70, 124], [770, 270]] },
];

/* per-command visual identity cards (side, opposite the robot) */
const Ident: React.FC<{ id: Id }> = ({ id }) => {
  const f = useCurrentFrame(); const acc = ACC[id]; const left = SIDE[id] <= LEFT; const x = left ? 410 : 40; const s = useSp(PAD + 40, SOFT);
  const dots = (x1: number, y1: number, x2: number, y2: number, c: string, n = 4) => Array.from({ length: n }, (_, i) => { const t = (((f * 0.012 + i / n) % 1) + 1) % 1; return <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={7} fill={c} opacity={Math.sin(Math.PI * t)} style={{ filter: `drop-shadow(0 0 6px ${c})` }} />; });
  const shield = (cx: number, cy: number, sc: number, c: string, fill: string) => <path transform={`translate(${cx},${cy}) scale(${sc})`} d="M0 -62 L62 -38 V18 C62 58 30 80 0 94 C-30 80 -62 58 -62 18 V-38 Z" fill={fill} stroke={c} strokeWidth={5 / sc} style={{ filter: `drop-shadow(0 0 12px ${c}99)` }} />;
  const cap = (t: string) => <text x={300} y={248} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={21} fill={K.dim}>{t}</text>;
  let body: React.ReactNode = null; let label = "";
  if (id === "c51") { label = "RECOVERY · ADVANCED STARTUP"; const pulse = 1 + 0.04 * Math.sin(f / 9); body = <g>{shield(300, 112, 1.12 * pulse, K.cyan, "rgba(56,214,245,.14)")}<g transform="translate(300,112)"><path d="M-22 4 L-6 22 L26 -18" fill="none" stroke={K.green} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - pr(f, PAD + 40, PAD + 64)} /></g>{[0, 1, 2].map((i) => { const a = f / 40 + i * 2.09; return <text key={i} x={300 + Math.cos(a) * 190} y={118 + Math.sin(a) * 52} textAnchor="middle" fontFamily={sans} fontSize={38} fill={[K.orange, K.cyan, K.green][i]}>{["↻", "⚙", "⏻"][i]}</text>; })}{cap("look, don't reset — nothing is changed")}</g>; }
  if (id === "c52") { label = "DNS CACHE → CLEARED"; const clear = pr(f, PAD + 60, PAD + 110); body = <g>{[[60, 60], [60, 190], [540, 60], [540, 190]].map(([nx, ny], i) => <g key={i}><line x1={nx} y1={ny} x2={300} y2={125} stroke="rgba(255,255,255,.25)" strokeWidth={3} /><circle cx={nx} cy={ny} r={18} fill={K.panel as string} stroke={[K.cyan, K.orange, K.green, K.cyan][i]} strokeWidth={4} />{dots(nx, ny, 300, 125, [K.cyan, K.orange, K.green, K.cyan][i], 3)}</g>)}<rect x={236} y={72} width={128} height={106} rx={14} fill={K.panel as string} stroke={K.cyan} strokeWidth={3} />{[0, 1, 2, 3].map((i) => <rect key={i} x={252} y={86 + i * 21} width={Math.max(0, (96 - i * 16) * (1 - clear))} height={11} rx={5} fill={[K.cyan, K.orange, K.green, K.cyan][i]} />)}{clear > 0.95 ? <text x={300} y={132} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={24} fill={K.green}>CLEAN</text> : null}{cap("may help some connection problems — no guarantee")}</g>; }
  if (id === "c53") { label = "RECENT FILE SHORTCUTS"; body = <g>{[0, 1, 2, 3].map((i) => { const bx = 70 + i * 120, by = 70 + Math.sin(f / 16 + i * 1.7) * 10; return <g key={i} transform={`translate(${bx},${by}) rotate(${Math.sin(f / 30 + i) * 5})`} opacity={pr(f, PAD + 40 + i * 8, PAD + 56 + i * 8)}><rect width={86} height={110} rx={10} fill="#fff" /><rect width={86} height={24} rx={10} fill={[K.cyan, K.orange, K.green, "#8B5CF6"][i]} />{[0, 1, 2].map((k) => <rect key={k} x={12} y={40 + k * 20} width={62 - k * 10} height={8} rx={4} fill="#b8c0cf" />)}</g>; })}{cap("not a full history — deleted files stay deleted")}</g>; }
  if (id === "c54") { label = "SECURITY · VIEW ONLY"; const scan = pr(f, PAD + 40, PAD + 100); body = <g>{shield(300, 112, 1.1, K.orange, "rgba(255,154,60,.12)")}<clipPath id="shc"><rect x={230} y={48} width={140} height={150} /></clipPath><rect x={230} y={48 + 140 * scan} width={140} height={5} fill={K.cyan} opacity={scan > 0 && scan < 1 ? 0.9 : 0} clipPath="url(#shc)" />{scan >= 1 ? <path d="M274 116 L294 138 L330 92" fill="none" stroke={K.green} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /> : null}<g fontFamily={sans} fontWeight={800} fontSize={20} fill={K.white}><g transform="translate(34,84)"><rect width={150} height={50} rx={12} fill={K.panel as string} stroke={K.cyan} strokeWidth={3} /><text x={75} y={32} textAnchor="middle">Antivirus</text></g><g transform="translate(416,84)"><rect width={150} height={50} rx={12} fill={K.panel as string} stroke={K.green} strokeWidth={3} /><text x={75} y={32} textAnchor="middle">Firewall</text></g></g>{cap("never switch protection off for a demo")}</g>; }
  if (id === "c55") { label = "SYMBOLS NOT ON YOUR KEYBOARD"; body = <g>{["©", "®", "™", "€", "Ω", "♥", "∞", "π"].map((c, i) => { const cx = 60 + i * 68, cy = 120 + Math.sin(f / 14 + i * 0.9) * 34; return <text key={i} x={cx} y={cy} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={54} fill={[K.cyan, K.orange, K.green][i % 3]} opacity={pr(f, PAD + 36 + i * 5, PAD + 50 + i * 5)} style={{ filter: `drop-shadow(0 0 10px ${[K.cyan, K.orange, K.green][i % 3]}88)` }}>{c}</text>; })}{cap("find · copy · paste into your document")}</g>; }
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
    <Desktop id={c.id} cmd={c.cmd} zoom={mkZoom(o, c.pts)} curs={mkCurs(o, c.pts, enterAt)} clicks={[enterAt, o + 40]}><W_ id={c.id} o={o} /></Desktop>
    <div style={{ position: "absolute", left: 40, top: 704, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 19, color: K.dim, letterSpacing: 1 }}>ILLUSTRATION · NOT A REAL WINDOWS RECORDING · sample text only</div>
  </Stage>);
};

const KEYROWS = [["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="], ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"], ["Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"], ["Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"], ["Ctrl", "WIN", "Alt", "Space", "Alt", "Ctrl"]];
const Hook: React.FC = () => {
  const f = useCurrentFrame(); const tH = 72, tR = 90; const KW = 66, G = 6; const winDown = pr(f, tH - 4, tH + 4) * (1 - pr(f, 150, 156)); const rDown = pr(f, tR - 4, tR + 3) * (1 - pr(f, 150, 156));
  const mont = [[Win51, "c51"], [Win52, "c52"], [Win54, "c54"], [Win53, "c53"], [Win55, "c55"]] as const; const mi = Math.floor(f / 9); const showM = f < 45; const kb = pr(f, 40, 56);
  return (<Stage id="hook" full>
    {showM && (() => { const [C_, id] = mont[Math.min(4, mi)]; const t = (f % 9) / 9; return <div style={{ position: "absolute", left: 40, top: 660, transform: `scale(${0.78 + t * 0.04})`, transformOrigin: "50% 0%", opacity: 1 - (f > 40 ? pr(f, 40, 46) : 0) }}><div style={{ position: "relative", width: DESK_W, height: DESK_H, borderRadius: 18, overflow: "hidden", background: "radial-gradient(900px 600px at 70% 30%, #6AA8FF 0%, #2B4FD8 38%, #0F1C5C 80%)", boxShadow: "0 30px 70px rgba(0,0,0,.6)" }}><C_ id={id as Id} o={0} hl={false} /></div></div>; })()}
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 130, color: K.white, letterSpacing: 4, opacity: pr(f, 4, 16), textShadow: `0 0 40px ${K.cyan}aa`, transform: `scale(${0.85 + 0.15 * pr(f, 4, 18)})` }}>WIN + R</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 36, color: K.cyan, opacity: pr(f, 10, 24) * (showM ? 1 : 1) }}>5 WINDOWS COMMANDS YOU NEED</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 634, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 28, color: K.orange, letterSpacing: 4, opacity: pr(f, 16, 30) }}>PART 7 — 51–55</div>
    <div style={{ position: "absolute", left: 0, top: 700, width: 1080, perspective: 1200, opacity: kb }}>
      <div style={{ margin: "0 auto", width: 1000, transform: `rotateX(38deg) rotateZ(${Math.sin(f / 50) * 1.5}deg) translateY(${(1 - kb) * 60}px)`, transformStyle: "preserve-3d" }}>
        {KEYROWS.map((row, ri) => <div key={ri} style={{ display: "flex", gap: G, marginBottom: G, justifyContent: "center" }}>{row.map((k, ki) => { const isW = k === "WIN", isR = k === "R" && ri === 1; const down = isW ? winDown : isR ? rDown : 0; const w = k === "Space" ? 360 : k === "Tab" || k === "Caps" || k === "Shift" ? 100 : k === "Ctrl" || k === "Alt" || k === "WIN" ? 86 : KW; const glow = (isW || isR) ? K.cyan : undefined; return <div key={ki} style={{ width: w, height: KW, borderRadius: 12, background: glow ? `linear-gradient(180deg, ${K.cyan}, #1c8fb0)` : "linear-gradient(180deg,#2a3448,#161c2b)", border: `2px solid ${glow ?? "rgba(255,255,255,.18)"}`, boxShadow: glow ? `0 0 ${24 + 20 * down}px ${K.cyan}, 0 ${6 - 5 * down}px 0 #0d4a5e` : "0 6px 0 #0b0f18", transform: `translateY(${down * 6}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: k.length > 2 ? 20 : 28, color: glow ? "#021" : "#c7d2e6" }}>{k === "Space" ? "" : k}</div>; })}</div>)}
        {[["WIN", 0.5, tH], ["R", 0.62, tR]].map(([k, px, tt], i) => { const d = pr(f, (tt as number) - 22, (tt as number) - 4); return <div key={i} style={{ position: "absolute", left: i === 0 ? 245 : 400, top: i === 0 ? 4 * (KW + G) - 70 + (1 - d) * -150 : 1 * (KW + G) - 70 + (1 - d) * -150, width: 54, height: 150, borderRadius: 30, background: "linear-gradient(90deg,#f0c8a8,#d8a07c)", opacity: clamp(d * 2) * (1 - pr(f, 148, 156)), boxShadow: "0 12px 20px rgba(0,0,0,.45)" }} />; })}
      </div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 24, color: K.dim, opacity: kb }}>keyboard shown is a graphic · windows shown are illustrations</div>
  </Stage>);
};

const Close: React.FC = () => {
  const f = useCurrentFrame(); const items = [["51", "ms-settings:recovery", K.orange], ["52", "cmd /k ipconfig /flushdns", K.cyan], ["53", "shell:recent", K.green], ["54", "ms-settings:windowsdefender", K.orange], ["55", "charmap", K.cyan]] as const; const tf = tc("close", "save");
  return (<Stage id="close">
    <div style={{ position: "absolute", left: 0, right: 0, top: -8, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 48, color: K.white, letterSpacing: 2, textShadow: `0 0 30px ${K.green}88` }}>55 WINDOWS COMMANDS UNLOCKED</div>
    <div style={{ position: "absolute", left: 300, top: 60, width: 740, display: "flex", flexDirection: "column", gap: 8 }}>{items.map(([n, c, col], i) => { const s = spring({ frame: f - 8 - i * 14, fps: 30, config: POP }); return <div key={n} style={{ height: 78, borderRadius: 18, background: K.panel as string, border: `3px solid ${col}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", opacity: clamp(s * 1.6), transform: `translateX(${(1 - s) * 140}px)`, boxShadow: `0 0 24px ${col}33` }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 50, color: col, width: 70 }}>{n}</div><div style={{ fontFamily: mono, fontWeight: 700, fontSize: c.length > 24 ? 26 : 32, color: K.white }}>{c}</div></div>; })}</div>
    <div style={{ position: "absolute", left: 20, top: 90, width: 270, height: 200, opacity: pr(f, 6, 22), transform: `perspective(900px) rotateY(18deg)` }}><div style={{ position: "absolute", left: 20, top: 0, width: 230, height: 140, borderRadius: 12, background: "linear-gradient(135deg,#1c2f66,#2B4FD8)", border: "5px solid #2a3448", boxShadow: `0 0 30px ${K.cyan}55` }} /><div style={{ position: "absolute", left: 0, top: 142, width: 270, height: 26, borderRadius: "0 0 18px 18px", background: "linear-gradient(180deg,#39445c,#1b2234)" }} /><div style={{ position: "absolute", left: 0, top: 176, width: 270, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.dim }}>laptop (graphic)</div></div>
    <div style={{ position: "absolute", left: 40, top: 494, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 38, color: K.orange, letterSpacing: 4, opacity: pr(f, tf - 20, tf - 6) }}>NEXT: PART 8</div>
    <div style={{ position: "absolute", left: 40, top: 548, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 52, color: K.green, letterSpacing: 6, opacity: pr(f, tf - 4, tf + 10) }}>SAVE • SHARE • FOLLOW</div>
    <div style={{ position: "absolute", left: 40, top: 626, width: 1000, height: 84, borderRadius: 45, background: `linear-gradient(90deg, ${K.cyan}, ${K.green})`, opacity: pr(f, tf + 10, tf + 24), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.bg }}>@agentoon.ai</div>
    <div style={{ position: "absolute", left: 40, top: 722, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.dim, letterSpacing: 2, opacity: pr(f, tf + 20, tf + 32) }}>PART 7 — WINDOWS SHORTCUTS · Real AI Tools • Skills • Automation</div>
  </Stage>);
};

export const WinRun7: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/win7-mix.wav")} />
    <Background />
    <Sequence from={S0("hook")} durationInFrames={S1("hook") - S0("hook") + 14} layout="none"><Hook /></Sequence>
    {CFG.map((c) => <Sequence key={c.id} from={S0(c.id)} durationInFrames={S1(c.id) - S0(c.id) + 14} layout="none"><CommandScene c={c} /><Ident id={c.id} /></Sequence>)}
    <Sequence from={S0("close")} durationInFrames={S1("close") - S0("close")} layout="none"><Close /></Sequence>
    <Header /><Caps /><RobotLayer />
  </AbsoluteFill>
);
