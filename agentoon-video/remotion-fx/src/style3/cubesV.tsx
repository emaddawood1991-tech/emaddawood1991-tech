import React from "react";
import { useCharacterOutline } from "../fx/outline";
import { Img, staticFile } from "remotion";
import { Pose2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep38v-timeline.json";
import OLDTL from "../../public/data/ep38-timeline.json";
/** v1 time -> time on the new narration (piecewise-linear between the six line anchors) */
const OLL = (OLDTL.lines as { sf: number; ef: number }[]).map((l) => [l.sf / 30, l.ef / 30]); const NLL = (TL.lines as { sf: number; ef: number }[]).map((l) => [l.sf / 30, l.ef / 30]);
export const RM = (t: number): number => { if (t <= OLL[0][0]) return t + NLL[0][0] - OLL[0][0]; if (t >= OLL[OLL.length - 1][1]) return t + NLL[NLL.length - 1][1] - OLL[OLL.length - 1][1];
  for (let k = 0; k < OLL.length; k++) { if (t <= OLL[k][1]) return NLL[k][0] + ((t - OLL[k][0]) / (OLL[k][1] - OLL[k][0])) * (NLL[k][1] - NLL[k][0]); if (k < OLL.length - 1 && t < OLL[k + 1][0]) return NLL[k][1] + ((t - OLL[k][1]) / (OLL[k + 1][0] - OLL[k][1])) * (NLL[k + 1][0] - NLL[k][1]); } return t; };

/** STYLE 3 · reusable physical-cube library (Blender-rendered sprites + deterministic motion + two-hand grip IK for the original Robot2 rig).
 *  Colour language: YELLOW actions/habits, GREEN positive outcomes, RED mistakes/problems, BLUE analytics/measurement, PURPLE strategy/advanced.
 *  Cubes are solid: they follow the hands while gripped, are placed on the exact tower slot computed from the 3D scene, stack on the cube below,
 *  never pass through the desk (the bin sits below the desk front edge and is clipped there) and carry a contact shadow. */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Act = { slug: string; origin: "bin" | "slot" | "carry"; t0: number; tg: number; tp: number; t1: number; show?: number[] };
export const ACTS = TL.actions as Act[];
export const SL = TL.slots as Record<string, { tower: string; level: number; center: number[]; w: number; h: number }>;
export const SPR = TL.sprites as Record<string, { x: number; y: number; w: number; h: number }>;
export const DONE = TL.towerDone as Record<string, number>;
export const ROBOT = { cx: 450, top: 745, w: 580 };
export const K_ = ROBOT.w / 200;
export const BIN = { x: 450, y: 1432 };       // cube front-face centre while waiting below the desk front edge (clipped there)
export const CARRY = { x: 450, y: 1185 };    // chest-height presentation point
export const CLIP_BOTTOM = 1445;             // desk front edge: everything of the cube layer below this is hidden by the desk
export const slotC = (s: string) => ({ x: SL[s].center[0], y: SL[s].center[1] });

type P = { x: number; y: number };
const seg = (pts: P[], ts: number[], u: number): P => { for (let i = 0; i < ts.length - 1; i++) if (u <= ts[i + 1] || i === ts.length - 2) { const k = E((u - ts[i]) / (ts[i + 1] - ts[i])); return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) }; } return pts[pts.length - 1]; };

/** state of one cube at time t (seconds): null = not yet visible */
export const cubeState = (slug: string, t: number): { x: number; y: number; rotY: number; sc: number; held: boolean; lift: number } | null => {
  const acts = ACTS.filter((a) => a.slug === slug); const slot = slotC(slug); const first = acts[0];
  if (t < first.tg - 0.0001 && first.origin !== "carry") return null;
  let cur: Act | null = null; for (const a of acts) if (t >= a.tg) cur = a;
  if (!cur) return null;
  if (t >= cur.tp) return { x: slot.x, y: slot.y, rotY: 0, sc: 1, held: false, lift: 0 };
  const u = clamp((t - cur.tg) / Math.max(0.001, cur.tp - cur.tg)); let p: P; let rotY = 0; let sc = 1;
  if (cur.origin === "bin") p = seg([BIN, { x: BIN.x, y: 1255 }, { x: slot.x, y: slot.y - 100 }, slot], [0, 0.26, 0.8, 1], u);
  else if (cur.origin === "carry") p = seg([{ x: slot.x + 70, y: slot.y - 170 }, { x: slot.x, y: slot.y - 60 }, slot], [0, 0.55, 1], u);
  else {
    p = seg([slot, CARRY, CARRY, slot], [0, 0.3, 0.74, 1], u);
    const s0 = cur.show?.[0] ?? cur.tg, s1 = cur.show?.[1] ?? cur.tp; const q = clamp((t - s0) / Math.max(0.001, s1 - s0));
    rotY = q > 0 && q < 1 ? 26 * Math.sin(q * Math.PI * 2) : 0; sc = 1 + 0.14 * Math.sin(clamp((t - cur.tg) / (cur.tp - cur.tg)) * Math.PI);
  }
  return { x: p.x, y: p.y, rotY, sc, held: true, lift: Math.max(0, slot.y - p.y) };
};

/** one hand task: hand ("L" = screen-left arm) reaches (x,y) with weight w */
export type HandT = { x: number; y: number; w: number; grip: boolean };
const ramp = (t: number, a: number, b: number, c: number, d: number) => (t < a ? 0 : t < b ? E((t - a) / Math.max(0.001, b - a)) : t < c ? 1 : t < d ? 1 - E((t - c) / Math.max(0.001, d - c)) : 0);
const POINTS0: { hand: "L" | "R"; a: number; b: number; tower: "L" | "M" | "R" }[] = [
  { hand: "L", a: 12.0, b: 13.7, tower: "L" }, { hand: "R", a: 26.2, b: 29.0, tower: "R" },
  { hand: "R", a: 38.2, b: 39.8, tower: "M" }, { hand: "R", a: 39.9, b: 41.5, tower: "R" },
  { hand: "L", a: 41.7, b: 44.4, tower: "L" }, { hand: "R", a: 41.7, b: 44.4, tower: "R" },
];
export const POINTS = POINTS0.map((p) => ({ ...p, a: RM(p.a), b: RM(p.b) }));
const TOP: Record<string, string> = { L: "views", M: "followers", R: "buyers" };
export const handTasks = (t: number): { L: HandT | null; R: HandT | null; wGrip: number; cx: number } => {
  let L: HandT | null = null, R: HandT | null = null; let wGrip = 0; let cx = ROBOT.cx;
  for (const a of ACTS) {
    const w = a.t0 === a.tg && a.origin === "carry" ? (t < a.tp ? 1 : t < a.t1 ? 1 - E((t - a.tp) / (a.t1 - a.tp)) : 0) : ramp(t, a.t0 - 0.05, a.tg, a.tp, a.t1);
    if (w <= 0.001 || w < wGrip) continue; const c = cubeState(a.slug, Math.max(t, a.tg));
    const o = c ?? { x: BIN.x, y: BIN.y }; const cw = SL[a.slug].w; wGrip = w; cx = o.x;
    L = { x: o.x - cw / 2 - 30, y: o.y - 2, w, grip: true }; R = { x: o.x + cw / 2 + 30, y: o.y - 2, w, grip: true };
  }
  for (const p of POINTS) {
    const w = ramp(t, p.a - 0.2, p.a + 0.2, p.b - 0.2, p.b + 0.25); if (w <= 0.001) continue;
    const s = slotC(TOP[p.tower]); const out = p.tower === "L" ? -1 : p.tower === "R" ? 1 : 1; const tgt = { x: s.x + out * 62, y: s.y - 52, w, grip: false };
    if (p.hand === "L") { if (!L || L.w < w) L = tgt; } else if (!R || R.w < w) R = tgt;
  }
  return { L, R, wGrip, cx };
};
export const shoulder = (side: "L" | "R", slide: number) => ({ x: ROBOT.cx + slide - ROBOT.w / 2 + (side === "L" ? 61 : 139) * K_, y: ROBOT.top + 162 * K_ });
export const ik = (side: "L" | "R", slide: number, tx: number, ty: number) => {
  const s = shoulder(side, slide); const vx = tx - s.x, vy = ty - s.y; const d = Math.hypot(vx, vy);
  const ext = clamp(d / (52 * K_), 0.35, 1.7); const ang = (Math.atan2(-vx, vy) * 180) / Math.PI; return { ang, ext, s, tip: { x: s.x - Math.sin((ang * Math.PI) / 180) * 52 * ext * K_, y: s.y + Math.cos((ang * Math.PI) / 180) * 52 * ext * K_ } };
};
/** apply the grip/point tasks on top of a gesture pose: returns pose + robot slide + overlay arm geometry */
export const applyTasks = (p: Pose2, t: number) => {
  const { L, R, wGrip, cx } = handTasks(t); const slide = clamp((cx - ROBOT.cx) * 0.28, -55, 55) * wGrip; const arms: { side: "L" | "R"; ang: number; ext: number; s: P; tip: P; w: number }[] = [];
  const out: Pose2 = { ...p };
  for (const [side, h] of [["L", L], ["R", R]] as const) {
    if (!h) continue; const r = ik(side, slide, h.x, h.y); const w = h.w;
    if (side === "L") { out.armL = lerp(p.armL, r.ang, w); out.extL = lerp(p.extL, r.ext, w); out.handL = lerp(p.handL, 0, w); } else { out.armR = lerp(p.armR, r.ang, w); out.extR = lerp(p.extR, r.ext, w); out.handR = lerp(p.handR, 0, w); }
    arms.push({ side, ang: r.ang, ext: r.ext, s: r.s, tip: r.tip, w });
  }
  const wm = Math.max(wGrip, ...[L, R].map((h) => (h ? h.w * 0.6 : 0)));
  out.lean = p.lean * (1 - wm); out.bob = p.bob * (1 - wm);
  if (wGrip > 0.05) { out.lookX = clamp((cx - ROBOT.cx) / 30, -9, 9) * wGrip; out.lookY = 5 * wGrip; out.head = clamp((cx - ROBOT.cx) / 70, -5, 5) * wGrip; }
  return { pose: out, slide, arms, wGrip };
};

const C = { line: "#0B0F1A", teal: "#19B5A5", hand: "#E9EDF2" };
/** arm pills redrawn above the desk surface (cube drawn over them) and hands drawn on top of the cube, so the cube is clearly gripped between two hands */
type ArmG = { side: "L" | "R"; ang: number; ext: number; s: P; w: number };
const OV: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
export const ArmOverlay: React.FC<{ arms: ArmG[]; part: "arm" | "hand" }> = ({ arms, part }) => { const ol = useCharacterOutline(undefined, 1); return (
  <svg width={1080} height={1920} style={{ ...OV, clipPath: `inset(1230px 0 ${1920 - CLIP_BOTTOM}px 0)` }}>
    {ol.defs}
    {arms.map((a) => (
      <g key={a.side} filter={ol.filter} transform={`translate(${a.s.x},${a.s.y}) rotate(${a.ang})`} opacity={clamp(a.w * 3)}>
        {part === "arm" ? <rect x={-9 * K_} y={-6 * K_} width={18 * K_} height={52 * a.ext * K_} rx={9 * K_} fill={C.teal} stroke={C.line} strokeWidth={4 * K_} strokeLinejoin="round" />
          : <circle cx={0} cy={52 * a.ext * K_} r={(11 + (a.ext > 1.1 ? 1.5 : 0)) * K_} fill={C.hand} stroke={C.line} strokeWidth={4 * K_} />}
      </g>))}
  </svg>
); };

export const CubeSprite: React.FC<{ slug: string; st: NonNullable<ReturnType<typeof cubeState>> }> = ({ slug, st }) => {
  const sp = SPR[slug]; const sl = slotC(slug);
  return (
    <div style={{ position: "absolute", left: sp.x + (st.x - sl.x), top: sp.y + (st.y - sl.y), width: sp.w, height: sp.h, transform: `perspective(700px) rotateY(${st.rotY}deg) scale(${st.sc})`, transformOrigin: "50% 55%" }}>
      <Img src={staticFile(`ep38/cubes/${slug}.png`)} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>);
};
/** contact shadow on the desk (or on the cube below) – grows sharper as the cube lowers onto its slot */
export const CubeShadow: React.FC<{ slug: string; st: NonNullable<ReturnType<typeof cubeState>> }> = ({ slug, st }) => {
  const s = SL[slug]; const c = slotC(slug); const k = clamp(1 - st.lift / 170); const base = s.level === 0;
  if (!base && st.lift === 0) return <div style={{ position: "absolute", left: c.x - s.w * 0.5, top: c.y + s.h * 0.5 - 6, width: s.w, height: 9, background: "linear-gradient(180deg, rgba(0,0,0,.45), rgba(0,0,0,0))", borderRadius: 4, filter: "blur(2px)" }} />;
  if (!base) return null;
  return <div style={{ position: "absolute", left: c.x - s.w * 0.62, top: c.y + s.h * 0.5 - 12, width: s.w * 1.24, height: 24, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,0,0,.62) 0%, rgba(0,0,0,.28) 55%, rgba(0,0,0,0) 75%)", opacity: 0.35 + 0.65 * k, transform: `scale(${0.8 + 0.2 * k})`, filter: "blur(1.5px)" }} />;
};
export const CubeLayer: React.FC<{ t: number; arms: ArmG[]; glow?: { slug: string; k: number } | null }> = ({ t, arms, glow }) => {
  const slugs = Object.keys(SL);
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${1920 - CLIP_BOTTOM}px 0)` }}>
      {slugs.map((s) => { const st = cubeState(s, t); return st ? <CubeShadow key={"sh" + s} slug={s} st={st} /> : null; })}
      {glow && glow.k > 0 ? (() => { const c = slotC(glow.slug); return <div style={{ position: "absolute", left: c.x - 150, top: c.y - 150, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(60,255,140,.55) 0%, rgba(60,255,140,0) 68%)", opacity: glow.k }} />; })() : null}
      <ArmOverlay arms={arms} part="arm" />
      {slugs.map((s) => { const st = cubeState(s, t); return st ? <CubeSprite key={s} slug={s} st={st} /> : null; })}
      <ArmOverlay arms={arms} part="hand" />
    </div>);
};
