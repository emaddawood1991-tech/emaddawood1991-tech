import React from "react";
import { Pose2 } from "../fx/RobotRig2";

/** STYLE 3 · articulated arm + robotic-hand rig for the original Agentoon.ai Robot2 (identity unchanged: teal limbs, light-grey hands, black outline).
 *  Equivalent implementation of a Blender-style IK rig in the project's engine (Remotion/SVG, deterministic):
 *    shoulder joint (follows body lean/bob and shrugs when the arm is raised) -> upper arm -> elbow (analytic two-bone IK, always bends outward/down) ->
 *    forearm -> wrist (independent hand rotation `hr`) -> mechanical hand: palm block + thumb + three two-segment fingers with joint pins.
 *  Reach is clamped to the bone lengths (arms can never stretch). All maths in robot units (the 200x280 viewBox of Robot2); K = px per unit. */
export type Side = "L" | "R";
export const U_LEN = 41, F_LEN = 39;                      // upper arm / forearm (robot units)
export type V = { x: number; y: number };
export type HandPose = { hr: number; curl: [number, number, number]; thumb: number; spread: number };
export type Arm = { side: Side; S: V; E: V; W: V; hand: HandPose; clamped: boolean; elev: number; grip: boolean };
export type Frame = { left: number; top: number; K: number };
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const L = Math.PI / 180;

/** shoulder pivot after the body transform of Robot2 (lean about the hips, bob, squash/stretch, lift) – plus shrug when the arm is raised */
export const shoulderU = (side: Side, p: Pose2, raise = 0): V => {
  let x = side === "L" ? 61 : 139, y = 162; const r = p.lean * L, dx = x - 100, dy = y - 232;
  let x1 = 100 + dx * Math.cos(r) - dy * Math.sin(r), y1 = 232 + dx * Math.sin(r) + dy * Math.cos(r) + p.bob;
  x1 = 100 + (x1 - 100) * p.sx; y1 = 272 + (y1 - 272) * p.sy + p.lift;
  const sh = clamp(raise, 0, 1); return { x: x1 + (side === "L" ? 1.4 : -1.4) * sh, y: y1 - 3.2 * sh };      // shoulder shrug
};

/** analytic two-bone IK; elbow chosen on the outward/down side */
export const solve = (side: Side, S: V, T: V): { E: V; W: V; clamped: boolean } => {
  let dx = T.x - S.x, dy = T.y - S.y; let d = Math.hypot(dx, dy); if (d < 1e-6) { dx = 0; dy = 1; d = 1; }
  const ux = dx / d, uy = dy / d; const dmax = U_LEN + F_LEN - 0.8, dmin = Math.abs(U_LEN - F_LEN) + 5; const dd = clamp(d, dmin, dmax);
  const W = { x: S.x + ux * dd, y: S.y + uy * dd }; const c = clamp((U_LEN * U_LEN + dd * dd - F_LEN * F_LEN) / (2 * U_LEN * dd), -1, 1); const a = Math.acos(c); const base = Math.atan2(uy, ux);
  const cand = [base + a, base - a].map((t) => ({ x: S.x + U_LEN * Math.cos(t), y: S.y + U_LEN * Math.sin(t) }));
  const score = (e: V) => 1.0 * e.y + 0.25 * (side === "L" ? -e.x : e.x); /* elbow hangs down (never up like a chicken wing), slightly outward */ const E = score(cand[0]) >= score(cand[1]) ? cand[0] : cand[1];
  return { E, W, clamped: d > dmax + 0.01 };
};

export const REST_HAND: HandPose = { hr: 0, curl: [0.3, 0.34, 0.38], thumb: 0.3, spread: 0.1 };
export const mixHand = (a: HandPose, b: HandPose, k: number): HandPose => ({ hr: a.hr + (b.hr - a.hr) * k, curl: [0, 1, 2].map((i) => a.curl[i] + (b.curl[i] - a.curl[i]) * k) as [number, number, number], thumb: a.thumb + (b.thumb - a.thumb) * k, spread: a.spread + (b.spread - a.spread) * k });

/* ================= drawing ================= */
const C = { line: "#0B0F1A", teal: "#19B5A5", tealD: "#128F83", hand: "#E9EDF2", handD: "#B9C2CF", pin: "#14234B" };
const rot = (p: V, deg: number): V => ({ x: p.x * Math.cos(deg * L) - p.y * Math.sin(deg * L), y: p.x * Math.sin(deg * L) + p.y * Math.cos(deg * L) });

const Bone: React.FC<{ a: V; b: V; w: number; fill: string }> = ({ a, b, w, fill }) => (
  <g strokeLinecap="round"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.line} strokeWidth={w + 7} /><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={fill} strokeWidth={w} /></g>);

/** arm segments + joints (drawn under the held cube) */
export const ArmPart: React.FC<{ arm: Arm }> = ({ arm }) => {
  const { S, E, W } = arm; const ang = (Math.atan2(W.y - E.y, W.x - E.x) * 180) / Math.PI - 90;
  return (
    <g>
      <Bone a={E} b={W} w={11.5} fill={C.teal} />
      <Bone a={S} b={E} w={13.5} fill={C.teal} />
      <circle cx={E.x} cy={E.y} r={8.2} fill={C.tealD} stroke={C.line} strokeWidth={3.4} /><circle cx={E.x} cy={E.y} r={2.6} fill={C.pin} />
      <circle cx={S.x} cy={S.y} r={9.6} fill={C.teal} stroke={C.line} strokeWidth={3.6} /><circle cx={S.x} cy={S.y} r={3} fill={C.tealD} />
      <g transform={`translate(${W.x},${W.y}) rotate(${ang})`}><rect x={-7.2} y={-5.6} width={14.4} height={7.4} rx={3} fill={C.hand} stroke={C.line} strokeWidth={3} /><line x1={-5} y1={-1.9} x2={5} y2={-1.9} stroke={C.handD} strokeWidth={1.6} strokeLinecap="round" /></g>
    </g>);
};

/** one two-segment finger: root at (x0,y0) pointing along local up (-y); curl bends toward `d` (+1 = +x) */
const Finger: React.FC<{ x0: number; y0: number; l1: number; l2: number; w: number; c: number; d: number; base: number }> = ({ x0, y0, l1, l2, w, c, d, base }) => {
  const a1 = d * c * 66 + base, a2 = d * c * 78;
  return (
    <g transform={`translate(${x0},${y0}) rotate(${a1})`}>
      <g transform={`translate(0,${-l1}) rotate(${a2})`}><rect x={-w / 2 + 0.2} y={-l2} width={w - 0.4} height={l2 + 1.2} rx={w / 2.4} fill={C.hand} stroke={C.line} strokeWidth={2.8} /></g>
      <rect x={-w / 2} y={-l1 - 0.6} width={w} height={l1 + 1.2} rx={w / 2.3} fill={C.hand} stroke={C.line} strokeWidth={2.8} />
      <circle cx={0} cy={-l1} r={1.7} fill={C.pin} />
    </g>);
};
/** mechanical hand (palm block, thumb, three fingers) – local frame: origin = wrist, up = -y, palm side = d */
/** gripping hand: vertical palm plate pressed on the cube side + three finger pads that close over the cube's front edge (top pad tilts down, bottom pad tilts up = pinch) */
const PinchHand: React.FC<{ arm: Arm }> = ({ arm }) => {
  const d = arm.side === "L" ? 1 : -1; const c = clamp(arm.hand.curl[0] / 0.58, 0, 1); const ext = 0.45 + 0.55 * c; const ys = [-23, -14.5, -6], dir = [1, 0, -1], l1 = 3.3 * ext, l2 = 3.0 * ext;
  return (
    <g transform={`translate(${arm.W.x},${arm.W.y}) rotate(${arm.hand.hr}) scale(${d},1)`}>
      {ys.map((y, i) => (
        <g key={i} transform={`translate(4.2,${y}) rotate(${dir[i] * c * 9})`}>
          <g transform={`translate(${l1},0) rotate(${dir[i] * c * 36})`}><rect x={-0.6} y={-2.6} width={l2 + 0.6} height={5.2} rx={2.5} fill={C.hand} stroke={C.line} strokeWidth={2.6} /></g>
          <rect x={-0.4} y={-2.8} width={l1 + 0.8} height={5.6} rx={2.6} fill={C.hand} stroke={C.line} strokeWidth={2.6} /><circle cx={l1} cy={0} r={1.35} fill={C.pin} />
        </g>))}
      <rect x={-8.2} y={-29.5} width={13} height={31} rx={4.4} fill={C.hand} stroke={C.line} strokeWidth={3.2} />
      <rect x={-5.6} y={-23} width={3.2} height={17} rx={1.6} fill={C.teal} /><circle cx={0.6} cy={-26} r={1.2} fill={C.pin} /><circle cx={0.6} cy={-3} r={1.2} fill={C.pin} />
    </g>);
};
export const HandPart: React.FC<{ arm: Arm; layer: "back" | "front" }> = ({ arm, layer }) => {
  const { W, hand, side } = arm; const d = side === "L" ? 1 : -1; const h = hand;
  const fx = [d * 5.6, 0, -d * 5.6], l1 = [8.6, 9.8, 8.0], l2 = [7.2, 8.4, 6.6]; const sp = [d * h.spread * 15, 0, -d * h.spread * 15];
  /* gripping: the fingers wrap round the BACK of the cube (drawn under it), the palm and thumb press on the visible side and front face */
  if (arm.grip) return layer === "front" ? <PinchHand arm={arm} /> : null;
  const fingers = !arm.grip; const palm = layer === "front";
  void layer;
  return (
    <g transform={`translate(${W.x},${W.y}) rotate(${h.hr})`}>
      {fingers && [2, 1, 0].map((i) => <Finger key={i} x0={fx[i]} y0={-12} l1={l1[i]} l2={l2[i]} w={5.2} c={h.curl[i]} d={d} base={sp[i]} />)}
      {palm && <>
        <rect x={-8.6} y={-14} width={17.2} height={15.6} rx={5.4} fill={C.hand} stroke={C.line} strokeWidth={3.2} />
        <rect x={-6} y={-12.4} width={12} height={3.2} rx={1.6} fill={C.handD} /><circle cx={-3.2} cy={-10.8} r={1.1} fill={C.pin} /><circle cx={3.2} cy={-10.8} r={1.1} fill={C.pin} />
        <rect x={-5.4} y={-3.4} width={10.8} height={2.6} rx={1.3} fill={C.teal} />
        <g transform={`translate(${d * 4.6},-5) rotate(${d * (14 + h.thumb * 62)})`}>
          <g transform={`translate(0,-6.4) rotate(${d * h.thumb * 40})`}><rect x={-2.5} y={-6.2} width={5} height={7} rx={2.1} fill={C.hand} stroke={C.line} strokeWidth={2.6} /></g>
          <rect x={-2.9} y={-6.8} width={5.8} height={7.4} rx={2.3} fill={C.hand} stroke={C.line} strokeWidth={2.6} /><circle cx={0} cy={-6.4} r={1.4} fill={C.pin} />
        </g></>}
    </g>);
};

/** one pass of the rig in plate pixels (K = px per unit): "arm" = limbs/joints/cuffs, "back" = fingers wrapped behind a held cube, "front" = palm + thumb (or whole hand when not gripping) */
export const RigSvg: React.FC<{ frame: Frame; arms: Arm[]; part: "arm" | "back" | "front"; clip?: string }> = ({ frame, arms, part, clip }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", clipPath: clip }}>
    <g transform={`translate(${frame.left},${frame.top}) scale(${frame.K})`}>{arms.map((a) => (part === "arm" ? <ArmPart key={a.side} arm={a} /> : <HandPart key={a.side} arm={a} layer={part} />))}</g>
  </svg>);

export { rot };
