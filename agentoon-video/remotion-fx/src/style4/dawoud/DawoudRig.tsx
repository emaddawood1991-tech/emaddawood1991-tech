import React, { useId } from "react";
import { useCharacterOutline, OutlineMode } from "../../fx/outline";

/**
 * STYLE 4 · EMAD 2D VECTOR RIG (permanent reusable character, original design from the owner's photographs).
 * Layers: head+neck, eyes+lids, brows, mouth visemes, beard/moustache, hair, torso, upper/lower arms (analytic two-bone IK),
 * hands with 5 articulated fingers (2 segments each), legs+shoes (stand / walk / sit), watch.
 * ViewBox 400x920, feet at y=900. Nothing here is random: every value comes from the pose object.
 */
export type Hand = { c: [number, number, number, number, number]; spread?: number; rot?: number; fl?: boolean }; // curl 0..1: thumb,index,middle,ring,pinky
export const HANDS: Record<string, Hand> = {
  relaxed: { c: [0.25, 0.35, 0.4, 0.45, 0.5], spread: 0.1 },
  open: { c: [0.05, 0, 0, 0, 0.02], spread: 0.9 },
  point: { c: [0.35, 0, 1, 1, 1], spread: 0 },
  fist: { c: [0.8, 1, 1, 1, 1], spread: 0 },
  pinch: { c: [0.45, 0.55, 0.7, 0.8, 0.85], spread: 0.1 },
  thumbsUp: { c: [-0.55, 1, 1, 1, 1], spread: 0, fl: true, rot: -30 },
  three: { c: [0.9, 0, 0, 0, 1], spread: 0.55 },
  two: { c: [0.9, 0, 0, 1, 1], spread: 0.45 },
  flat: { c: [0.1, 0.02, 0.02, 0.02, 0.04], spread: 0.2 },
};
export type Arm = { t: [number, number]; hand: Hand };
export type Pose = {
  tilt: number; turn: number; hx: number; hy: number; lookX: number; lookY: number; blink: number;
  browL: number; browR: number; browIn: number; smile: number; mouthOpen: number; mouthW: number; teeth: number;
  lean: number; bx: number; by: number; armL: Arm; armR: Arm; legs: "stand" | "walk" | "sit"; phase: number; chair?: boolean; watch?: boolean;
};
export const REST_L: Arm = { t: [112, 430], hand: HANDS.relaxed };
export const REST_R: Arm = { t: [288, 430], hand: HANDS.relaxed };
export const NEUTRAL: Pose = { tilt: 0, turn: 0, hx: 0, hy: 0, lookX: 0, lookY: 0, blink: 0, browL: 0, browR: 0, browIn: 0, smile: 0.1, mouthOpen: 0, mouthW: 0.5, teeth: 0, lean: 0, bx: 0, by: 0, armL: REST_L, armR: REST_R, legs: "stand", phase: 0, watch: true };

const SKIN = "#D3A079", SKIN_D = "#B98159", SKIN_L = "#E4B991", LIP = "#B9705F", HAIR = "#15161a", NAVY = "#1d2d52", NAVY_D = "#14213f", NAVY_L = "#2a3f70", SHIRT = "#bdd7f0", TROUSER = "#262a33", SHOE = "#15151a", EYEBROWN = "#4a2b17";
const ex = (v: number) => Math.min(1, Math.max(0, v));
const R = (n: number) => Math.round(n * 100) / 100;

function ik(S: [number, number], T: [number, number], L1: number, L2: number, side: -1 | 1): { E: [number, number]; W: [number, number] } {
  let dx = T[0] - S[0], dy = T[1] - S[1]; let d = Math.hypot(dx, dy); const max = (L1 + L2) * 0.995, min = Math.abs(L1 - L2) + 4;
  const dd = Math.min(max, Math.max(min, d)); const u = [dx / (d || 1), dy / (d || 1)]; const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd); const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const P: [number, number] = [S[0] + u[0] * a, S[1] + u[1] * a]; const c1: [number, number] = [P[0] - u[1] * h, P[1] + u[0] * h], c2: [number, number] = [P[0] + u[1] * h, P[1] - u[0] * h];
  const out = (c: [number, number]) => (c[0] - S[0]) * side * 0.25 + (c[1] - S[1]) * 1.0; // prefer a low elbow (natural presenting arm)
  const E = out(c1) > out(c2) ? c1 : c2; const W: [number, number] = [S[0] + u[0] * dd, S[1] + u[1] * dd]; return { E, W };
}

const HandSvg: React.FC<{ W: [number, number]; ang: number; h: Hand; flip: boolean }> = ({ W, ang, h, flip }) => {
  const seg = (b: [number, number], a0: number, curl: number, l1: number, l2: number, w: number) => {
    const a1 = a0 + curl * 1.35, a2 = a1 + curl * 1.5; const p1: [number, number] = [b[0] + Math.cos(a0) * l1, b[1] + Math.sin(a0) * l1];
    const p2: [number, number] = [p1[0] + Math.cos(a1) * l2 * 0.9, p1[1] + Math.sin(a1) * l2 * 0.9]; const p3: [number, number] = [p2[0] + Math.cos(a2) * l2 * 0.55, p2[1] + Math.sin(a2) * l2 * 0.55];
    return <g><polyline points={`${R(b[0])},${R(b[1])} ${R(p1[0])},${R(p1[1])} ${R(p2[0])},${R(p2[1])} ${R(p3[0])},${R(p3[1])}`} fill="none" stroke={SKIN_D} strokeWidth={w + 2.2} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={`${R(b[0])},${R(b[1])} ${R(p1[0])},${R(p1[1])} ${R(p2[0])},${R(p2[1])} ${R(p3[0])},${R(p3[1])}`} fill="none" stroke={SKIN} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>;
  };
  const sp = h.spread ?? 0; const ys = [-12, -4, 4, 12]; const base = [-0.0, -0.0, 0.0, 0.0]; const lens = [[16, 15], [18, 16], [17, 15], [14, 12]];
  return (
    <g transform={`translate(${R(W[0])},${R(W[1])}) rotate(${R((ang * 180) / Math.PI + (h.rot ?? 0))}) ${flip ? "scale(1,-1)" : ""}`}>
      {seg([6, -15], -0.9 - 0.2 * sp, h.c[0], 15, 13, 8.5)}
      <rect x={-2} y={-17} width={36} height={34} rx={13} fill={SKIN} stroke={SKIN_D} strokeWidth={1.4} />
      {[1, 2, 3, 4].map((k) => seg([34, ys[k - 1]], (k - 2.5) * 0.3 * sp + base[k - 1], h.c[k], lens[k - 1][0], lens[k - 1][1], 7.6))}
      <path d="M 6 -8 Q 20 -14 30 -8" stroke={SKIN_D} strokeWidth={1} fill="none" opacity={0.5} />
    </g>);
};

const Mouth: React.FC<{ open: number; w: number; smile: number; teeth: number }> = ({ open, w, smile, teeth }) => {
  const hw = 12 + 10 * w + 4 * Math.max(0, smile), up = -smile * 5.5, h = open * 15;
  const outer = `M ${-hw},${up} Q ${-hw / 2},${-4 + up * 0.2} 0,${-3.2} Q ${hw / 2},${-4 + up * 0.2} ${hw},${up} Q ${hw * 0.6},${h + 6 + smile * 2} 0,${h + 6.5} Q ${-hw * 0.6},${h + 6 + smile * 2} ${-hw},${up} Z`;
  const inner = `M ${-hw * 0.82},${up * 0.9 + 0.5} Q 0,${-2.2 + h * 0.02} ${hw * 0.82},${up * 0.9 + 0.5} Q ${hw * 0.5},${h + 3.2} 0,${h + 3.6} Q ${-hw * 0.5},${h + 3.2} ${-hw * 0.82},${up * 0.9 + 0.5} Z`;
  const show = open > 0.08 || teeth > 0.1; const id = useId().replace(/:/g, "");
  return (
    <g transform="translate(0,55)">
      <path d={outer} fill={LIP} />
      {show && <><clipPath id={`m${id}`}><path d={inner} /></clipPath><path d={inner} fill="#3a1717" />
        <g clipPath={`url(#m${id})`}><rect x={-hw} y={-4} width={hw * 2} height={Math.max(4, 3 + h * 0.4 + teeth * 3)} fill="#f3efe8" />{open > 0.4 && <ellipse cx={0} cy={h + 3} rx={hw * 0.5} ry={h * 0.35 + 1} fill="#a24a4a" />}</g></>}
      <path d={`M ${-hw},${up} Q 0,${-0.5 + h * 0.1} ${hw},${up}`} stroke="#7e4034" strokeWidth={1.1} fill="none" opacity={0.7} />
    </g>);
};

const Eye: React.FC<{ cx: number; side: 1 | -1; lookX: number; lookY: number; blink: number; wide: number; id: string }> = ({ cx, side, lookX, lookY, blink, wide, id }) => {
  const open = ex(1 - blink) * Math.min(1, 0.94 + 0.06 * wide);
  return (
    <g transform={`translate(${cx},0)`}>
      <clipPath id={`e${id}${side}`}><path d="M -15,3 C -9,-8 9,-8 15,3 C 9,10 -9,10 -15,3 Z" /></clipPath>
      <path d="M -15,3 C -9,-8 9,-8 15,3 C 9,10 -9,10 -15,3 Z" fill="#f4efe8" />
      <g clipPath={`url(#e${id}${side})`}>
        <circle cx={lookX * 4.5} cy={1.5 + lookY * 3} r={6.8} fill="#4a2a14" /><circle cx={lookX * 4.5} cy={1.5 + lookY * 3} r={5} fill="#2d1608" /><circle cx={lookX * 4.5 - 2} cy={-0.5 + lookY * 3} r={1.8} fill="#fff" opacity={0.9} />
        <rect x={-18} y={-14} width={36} height={R(6.5 + (1 - open) * 17)} fill={SKIN} />
        
      </g>
      <path d={`M -16,3 C -9,${R(-9 + (1 - open) * 12)} 9,${R(-9 + (1 - open) * 12)} 16,3`} stroke="#2a1a12" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M -13,6.5 C -7,9.5 7,9.5 13,6.5" stroke={SKIN_D} strokeWidth={1} fill="none" opacity={0.7} />
    </g>);
};

const Leg: React.FC<{ hip: [number, number]; ang: number; knee: number; side: 1 | -1; sit?: boolean }> = ({ hip, ang, knee, side, sit }) => {
  const L1 = 215, L2 = 215; const a1 = ang, a2 = ang - knee; const K: [number, number] = [hip[0] + Math.sin(a1) * L1, hip[1] + Math.cos(a1) * L1]; const A: [number, number] = [K[0] + Math.sin(a2) * L2, K[1] + Math.cos(a2) * L2];
  const shoe = sit ? `M ${A[0] - 12},${A[1] - 6} L ${A[0] + 44},${A[1] - 2} Q ${A[0] + 54},${A[1] + 6} ${A[0] + 44},${A[1] + 12} L ${A[0] - 14},${A[1] + 12} Z`
    : `M ${A[0] - 16},${A[1] - 8} L ${A[0] + 16},${A[1] - 8} L ${A[0] + 20 * side + 12},${A[1] + 10} Q ${A[0] + 32 * side},${A[1] + 18} ${A[0] + 20 * side},${A[1] + 20} L ${A[0] - 18},${A[1] + 20} Q ${A[0] - 24},${A[1] + 8} ${A[0] - 16},${A[1] - 8} Z`;
  return (<g>
    <path d={`M ${hip[0]},${hip[1]} L ${K[0]},${K[1]}`} stroke={TROUSER} strokeWidth={58} strokeLinecap="round" />
    <path d={`M ${K[0]},${K[1]} L ${A[0]},${A[1]}`} stroke={TROUSER} strokeWidth={46} strokeLinecap="round" />
    <path d={`M ${K[0]},${K[1]} L ${A[0]},${A[1]}`} stroke="#1b1e26" strokeWidth={3} strokeLinecap="round" opacity={0.5} transform={`translate(${-9 * side},0)`} />
    <path d={shoe} fill={SHOE} stroke="#000" strokeWidth={1} /></g>);
};

export const Dawoud: React.FC<{ p: Pose; view?: [number, number, number, number]; style?: React.CSSProperties; uid?: string; outline?: boolean | OutlineMode; px?: number }> = ({ p, view = [0, 0, 400, 920], style, uid, outline, px }) => {
  // px = screen pixels per viewBox unit (default from a numeric style.height, else 0.47 ~ full body at 430 px tall)
  const scale = px ?? (typeof style?.height === "number" ? style.height / view[3] : 0.47);
  const ol = useCharacterOutline(outline, 1 / scale);
  const rid = useId().replace(/:/g, ""); const id = uid ?? rid;
  const SL: [number, number] = [141 + p.bx + p.lean * 0.18, 238 + p.by], SR: [number, number] = [259 + p.bx + p.lean * 0.18, 238 + p.by];
  const toB = (t: [number, number]): [number, number] => [t[0] + p.bx + p.lean * 0.4, t[1] + p.by];
  const aL = ik(SL, toB(p.armL.t), 108, 102, -1), aR = ik(SR, toB(p.armR.t), 108, 102, 1);
  const angL = Math.atan2(aL.W[1] - aL.E[1], aL.W[0] - aL.E[0]), angR = Math.atan2(aR.W[1] - aR.E[1], aR.W[0] - aR.E[0]);
  const t = p.turn; const fx = t * 15; const sw = 1 - Math.abs(t) * 0.07;
  const smile = p.smile; const hipY = p.legs === "sit" ? 560 : 478; const ph = p.phase;
  const cx = 200 + p.bx;
  const ArmSvg = (S: [number, number], E: [number, number], W: [number, number], watch: boolean) => (
    <g>
      <path d={`M ${S[0]},${S[1]} L ${E[0]},${E[1]}`} stroke={NAVY} strokeWidth={42} strokeLinecap="round" /><path d={`M ${S[0]},${S[1]} L ${E[0]},${E[1]}`} stroke={NAVY_L} strokeWidth={3} strokeLinecap="round" opacity={0.4} transform="translate(-9,-2)" />
      <path d={`M ${E[0]},${E[1]} L ${W[0]},${W[1]}`} stroke={NAVY} strokeWidth={36} strokeLinecap="round" />
      <circle cx={E[0]} cy={E[1]} r={19} fill={NAVY} />
      {(() => { const dx = W[0] - E[0], dy = W[1] - E[1], l = Math.hypot(dx, dy) || 1; const ux = dx / l, uy = dy / l; const c: [number, number] = [W[0] - ux * 10, W[1] - uy * 10];
        return <g><path d={`M ${c[0] - uy * 18},${c[1] + ux * 18} L ${c[0] + uy * 18},${c[1] - ux * 18}`} stroke={SHIRT} strokeWidth={9} strokeLinecap="butt" />{watch && <path d={`M ${W[0] - ux * 2 - uy * 14},${W[1] - uy * 2 + ux * 14} L ${W[0] - ux * 2 + uy * 14},${W[1] - uy * 2 - ux * 14}`} stroke="#3a2a1a" strokeWidth={8} />}</g>; })()}
    </g>);
  return (
    <svg viewBox={view.join(" ")} style={style} xmlns="http://www.w3.org/2000/svg">
      {ol.defs}
      <g transform={`translate(${p.bx},${p.by})`}>
        {p.chair && <g><rect x={96} y={560} width={250} height={16} rx={7} fill="#3b3f4a" /><rect x={104} y={560} width={14} height={320} fill="#2c2f38" /><rect x={322} y={576} width={14} height={300} fill="#2c2f38" /><rect x={84} y={340} width={22} height={236} rx={9} fill="#3b3f4a" /></g>}
        <g filter={ol.filter}>{/* character only (the chair stays unoutlined) */}
        {/* legs */}
        {p.legs === "stand" && <><Leg hip={[166, hipY]} ang={-0.05} knee={0.0} side={-1} /><Leg hip={[234, hipY]} ang={0.05} knee={0.0} side={1} /></>}
        {p.legs === "walk" && (() => { const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI); return <><Leg hip={[166, hipY]} ang={-0.05 + s * 0.14} knee={Math.max(0, -s) * 0.5} side={-1} /><Leg hip={[234, hipY]} ang={0.05 + s2 * 0.14} knee={Math.max(0, -s2) * 0.5} side={1} /></>; })()}
        {p.legs === "sit" && <><Leg hip={[190, 560]} ang={1.5} knee={1.45} side={1} sit /><Leg hip={[214, 566]} ang={1.42} knee={1.42} side={1} sit /></>}
        {/* torso */}
        <g transform={`rotate(${p.lean * 0.12} 200 470)`}>
          <path d={`M 150,216 C 120,226 108,258 110,312 L 118,${hipY + 10} L 282,${hipY + 10} L 290,312 C 292,258 280,226 250,216 L 226,204 L 174,204 Z`} fill={NAVY} />
          <path d="M 176,200 L 224,200 L 200,318 Z" fill={SHIRT} /><path d="M 176,200 L 224,200 L 210,236 L 190,236 Z" fill="#a9c7e6" opacity={0.5} />
          <path d="M 176,203 L 156,292 L 182,328 L 200,300 L 188,250 Z" fill={NAVY_D} /><path d="M 224,203 L 244,292 L 218,328 L 200,300 L 212,250 Z" fill={NAVY_D} />
          <path d="M 174,202 L 150,262 L 160,292" stroke={NAVY_L} strokeWidth={2} fill="none" opacity={0.7} /><path d="M 226,202 L 250,262 L 240,292" stroke={NAVY_L} strokeWidth={2} fill="none" opacity={0.7} />
          <circle cx={200} cy={384} r={5} fill="#0c1428" /><circle cx={200} cy={430} r={5} fill="#0c1428" />
          <path d="M 200,318 L 200,470" stroke={NAVY_D} strokeWidth={2} opacity={0.8} />
          <path d="M 236,372 L 262,372" stroke={NAVY_D} strokeWidth={3} opacity={0.8} />
        </g>
        {/* neck + shirt collar */}
        <path d="M 178,160 L 178,206 Q 200,222 222,206 L 222,160 Z" fill={SKIN_D} />
        <path d="M 176,200 L 190,236 L 200,214 L 210,236 L 224,200 L 214,196 L 200,212 L 186,196 Z" fill="#e6f0fb" opacity={0.95} />
        {/* arms (drawn over torso) */}
        {ArmSvg(SL, aL.E, aL.W, !!p.watch)}{ArmSvg(SR, aR.E, aR.W, false)}
        <HandSvg W={aL.W} ang={angL} h={p.armL.hand} flip={!!p.armL.hand.fl} /><HandSvg W={aR.W} ang={angR} h={p.armR.hand} flip={!p.armR.hand.fl} />
        {/* head */}
        <g transform={`translate(${cx + p.hx + p.lean * 0.2 + t * 5},${112 + p.hy}) rotate(${p.tilt} 0 60)`}>
          {t > -0.4 ? <ellipse cx={-60 * sw} cy={-2} rx={8} ry={15} fill={SKIN_D} /> : null}
          {t < 0.4 ? <ellipse cx={60 * sw} cy={-2} rx={8} ry={15} fill={SKIN_D} /> : null}
          <path d={`M -59,-22 C -61,-62 -36,-78 0,-78 C 36,-78 61,-62 59,-22 C 59,18 52,48 40,63 C 27,76 12,80 0,80 C -12,80 -27,76 -40,63 C -52,48 -60,18 -59,-22 Z`} fill={SKIN} transform={`scale(${sw},1)`} />
          <path d={`M 59,-22 C 60,18 54,50 42,68 C 28,86 12,90 0,90 C 20,84 34,66 40,44 C 48,18 52,-6 52,-30 Z`} fill={SKIN_D} opacity={0.28} transform={`scale(${sw},1)`} />
          <ellipse cx={0} cy={-52} rx={34} ry={14} fill={SKIN_L} opacity={0.35} />
          {/* features shift with head turn */}
          <g transform={`translate(${fx * 0.55},0) scale(${1 - Math.abs(t) * 0.1},1)`}>
            <Eye cx={-28} side={-1} lookX={p.lookX} lookY={p.lookY} blink={p.blink} wide={Math.max(0, p.browL + p.browIn)} id={id} />
            <Eye cx={28} side={1} lookX={p.lookX} lookY={p.lookY} blink={p.blink} wide={Math.max(0, p.browR + p.browIn)} id={id} />
            {/* brows */}
            <path d={`M -49,${R(-12 - p.browL * 8 + p.browIn * 3)} C -40,${R(-25 - p.browL * 9)} -20,${R(-27 - p.browL * 9)} -7,${R(-17 - p.browL * 6 - p.browIn * 6)} L -8,${R(-12 - p.browL * 6 - p.browIn * 4)} C -20,${R(-19 - p.browL * 8)} -36,${R(-17 - p.browL * 6)} -48,${R(-6 - p.browL * 4)} Z`} fill={HAIR} />
            <path d={`M 49,${R(-12 - p.browR * 8 + p.browIn * 3)} C 40,${R(-25 - p.browR * 9)} 20,${R(-27 - p.browR * 9)} 7,${R(-17 - p.browR * 6 - p.browIn * 6)} L 8,${R(-12 - p.browR * 6 - p.browIn * 4)} C 20,${R(-19 - p.browR * 8)} 36,${R(-17 - p.browR * 6)} 48,${R(-6 - p.browR * 4)} Z`} fill={HAIR} />
            {/* nose */}
            <path d="M -4,-6 C -8,10 -10,22 -13,30 C -13,38 -5,42 0,42 C 5,42 13,38 13,30 C 10,26 8,24 7,22 C 6,10 5,2 4,-6" fill={SKIN_L} opacity={0.55} />
            <path d="M 7,0 C 9,12 12,22 13,31 C 11,40 5,43 0,43 C 8,40 12,34 9,22 C 8,12 6,4 5,-2 Z" fill={SKIN_D} opacity={0.55} />
            <ellipse cx={-7} cy={36} rx={3.4} ry={2} fill="#6a3f2a" opacity={0.75} /><ellipse cx={7} cy={36} rx={3.4} ry={2} fill="#6a3f2a" opacity={0.75} />
            <path d="M -17,-2 C -20,4 -18,10 -14,12" stroke={SKIN_D} strokeWidth={1.4} fill="none" opacity={0.6} />
            {/* beard */}
            <clipPath id={`face${id}`}><path d="M -60,-24 C -62,-62 -37,-79 0,-79 C 37,-79 62,-62 60,-24 C 61,18 53,48 41,64 C 28,78 12,82 0,82 C -12,82 -28,78 -41,64 C -53,48 -61,18 -60,-24 Z" transform={`scale(${sw},1)`} /></clipPath>
            <g clipPath={`url(#face${id})`}><g transform={`translate(${fx * 0.3},0) scale(${sw},1)`}><path d={`M -57,-20 C -58,-6 -60,8 -57,20 C -55,44 -46,62 -32,73 C -20,81 20,81 32,73 C 46,62 55,44 57,20 C 60,8 58,-6 57,-20 L 54,-18 C 54,-2 53,10 49,19 C 43,29 35,35 26,39 C 16,35 8,39 0,37 C -8,39 -16,35 -26,39 C -35,35 -43,29 -49,19 C -53,10 -54,-2 -54,-18 Z`} fill={HAIR} />
            <path d="M -28,67 C -12,75 12,75 28,67" stroke="#34353c" strokeWidth={2} fill="none" opacity={0.7} /><path d="M -46,36 C -42,52 -32,66 -18,73" stroke="#2a2b31" strokeWidth={2} fill="none" opacity={0.7} /><path d="M 46,36 C 42,52 32,66 18,73" stroke="#2a2b31" strokeWidth={2} fill="none" opacity={0.7} /></g></g>
            {[[-8, 76], [4, 78], [-16, 72], [14, 74], [0, 66], [-22, 64], [22, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.3} fill="#8d8f96" opacity={0.7} />)}
            <path d="M -27,41 C -17,34 -7,40 0,37 C 7,40 17,34 27,41 C 19,51 7,47 0,47 C -7,47 -19,51 -27,41 Z" fill={HAIR} />
            <ellipse cx={0} cy={44} rx={22} ry={10} fill={SKIN_D} opacity={0.0} />
            <path d={`M -23,34 C -12,38 -6,42 0,41 C 6,42 12,38 23,34 C 22,50 12,58 0,58 C -12,58 -22,50 -23,34 Z`} fill={HAIR} opacity={0} />
            <Mouth open={p.mouthOpen} w={p.mouthW} smile={smile} teeth={p.teeth} />
          </g>
          {/* hair: short trimmed sides, receding temples, natural side-swept top */}
          <clipPath id={`hair${id}`}><path d="M -64,-6 C -68,-56 -44,-90 0,-92 C 44,-90 68,-56 64,-6 L 58,-4 L 0,-20 L -58,-4 Z" transform={`scale(${sw},1)`} /></clipPath>
          <g clipPath={`url(#hair${id})`} transform={`translate(${fx * 0.12},0)`}>
            <path d="M -58,-8 C -62,-50 -42,-80 0,-82 C 42,-80 62,-50 58,-8 L 54,-26 C 52,-34 46,-42 38,-48 C 28,-56 14,-58 -4,-56 C -22,-54 -38,-48 -48,-36 C -52,-30 -54,-20 -54,-12 Z" fill={HAIR} />
            <path d="M -40,-66 C -20,-78 14,-80 38,-70 M -48,-52 C -30,-68 2,-72 30,-64 M -52,-40 C -38,-56 -10,-62 18,-58" stroke="#33343b" strokeWidth={2} fill="none" opacity={0.85} />
            <path d="M -50,-40 C -30,-58 -4,-62 22,-57" stroke="#000" strokeWidth={3} fill="none" opacity={0.5} />
          </g>
        </g>
        </g>
      </g>
    </svg>);
};
