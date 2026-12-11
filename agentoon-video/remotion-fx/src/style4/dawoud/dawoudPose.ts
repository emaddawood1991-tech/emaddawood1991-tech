import { Pose, NEUTRAL, HANDS, REST_L, REST_R, Arm } from "./DawoudRig";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const P = (o: Partial<Pose> = {}): Pose => ({ ...NEUTRAL, ...o });

/** Six facial expressions (face only). */
export const EXPR: Record<string, Partial<Pose>> = {
  neutral: { smile: 0.1, browL: 0, browR: 0 },
  smile: { smile: 0.95, teeth: 1, browL: 0.15, browR: 0.15, mouthOpen: 0.12, mouthW: 0.8 },
  laugh: { smile: 1, teeth: 1, mouthOpen: 0.55, mouthW: 0.9, browL: 0.3, browR: 0.3, blink: 0.35 },
  thinking: { smile: -0.1, browL: 0.7, browR: 0.05, browIn: 0.2, lookX: -0.8, lookY: -0.8, tilt: -4, mouthW: 0.2 },
  surprised: { smile: 0.0, mouthOpen: 0.7, mouthW: 0.1, browL: 0.9, browR: 0.9, browIn: 0.3 },
  serious: { smile: -0.35, browL: -0.3, browR: -0.3, browIn: -0.5, mouthW: 0.4 },
};

/** Six hand gestures (arm targets in rig space + hand shape). */
export const GEST: Record<string, { L?: Arm; R?: Arm; tilt?: number }> = {
  point: { R: { t: [352, 214], hand: HANDS.point } },
  openPalm: { R: { t: [330, 318], hand: HANDS.open } },
  explain: { L: { t: [104, 320], hand: HANDS.open }, R: { t: [296, 320], hand: HANDS.open } },
  pinch: { R: { t: [306, 262], hand: HANDS.pinch } },
  thumbsUp: { R: { t: [316, 292], hand: HANDS.thumbsUp } },
  countThree: { R: { t: [322, 238], hand: HANDS.three } },
  pointUp: { L: { t: [60, 160], hand: HANDS.point } },
  presentChart: { R: { t: [352, 168], hand: HANDS.flat } },
};
export const withGesture = (g: string, base: Pose = P()): Pose => ({ ...base, armL: GEST[g].L ?? base.armL, armR: GEST[g].R ?? base.armR });

/** Viseme from the loudness envelope: deterministic variety of mouth shapes while speaking. */
export const viseme = (env: number, f: number): Partial<Pose> => {
  if (env < 0.1) return { mouthOpen: 0, mouthW: 0.45, teeth: 0 };
  const shapes: [number, number][] = [[0.55, 0.6], [0.9, 0.5], [0.45, 0.15], [0.7, 0.8], [0.3, 0.9], [0.8, 0.25]];
  const s = shapes[Math.floor(f / 4) % shapes.length]; const k = clamp(env * 1.15);
  return { mouthOpen: s[0] * k, mouthW: s[1], teeth: env > 0.35 ? 0.6 : 0 };
};
export const blinkAt = (f: number, seed = 0) => { const c = (f + seed * 23) % 96; return c < 4 ? Math.sin((c / 4) * Math.PI) : 0; };

export type State = "idle" | "talking" | "listening" | "thinking" | "smiling" | "pointing" | "explaining" | "sitting" | "walking" | "presenting" | "reacting";

/** Reusable animation states. `env` = speech loudness 0..1 (talking states), `look` = -1 (toward left of frame) .. 1 (toward right). */
export function dawoudState(state: State, f: number, o: { env?: number; look?: number; seed?: number; gesture?: string; gT?: number } = {}): Pose {
  const env = o.env ?? 0, look = o.look ?? 0, seed = o.seed ?? 0; const br = Math.sin(f / 31 + seed) * 1.0; const bob = Math.sin(f / 26 + seed) * 1.6;
  let p = P({ blink: blinkAt(f, seed), hy: bob * 0.5, by: bob * 0.3, lookX: look * 0.9, turn: look * 0.18, tilt: Math.sin(f / 47 + seed) * 1.4 });
  const sp = viseme(env, f);
  const gt = o.gT ?? 1; // gesture blend 0..1
  const blendArm = (a: Arm, rest: Arm, k: number): Arm => ({ t: [rest.t[0] + (a.t[0] - rest.t[0]) * k, rest.t[1] + (a.t[1] - rest.t[1]) * k], hand: k > 0.15 ? a.hand : rest.hand });
  const G = (name: string) => { const g = GEST[name]; return { armL: blendArm(g.L ?? { t: REST_L.t, hand: REST_L.hand }, REST_L, g.L ? gt : 0), armR: blendArm(g.R ?? { t: REST_R.t, hand: REST_R.hand }, REST_R, g.R ? gt : 0) }; };
  switch (state) {
    case "idle": p = { ...p, ...EXPR.neutral, smile: 0.2 + 0.1 * br }; break;
    case "talking": p = { ...p, ...EXPR.neutral, smile: 0.35, ...sp, browL: 0.15 * env, browR: 0.15 * env, hy: p.hy - env * 1.5, ...G(o.gesture ?? "openPalm") }; break;
    case "listening": p = { ...p, ...EXPR.neutral, smile: 0.25, browIn: 0.15, tilt: 3 + Math.sin(f / 18) * 1.2, turn: look * 0.35, lookX: look }; break;
    case "thinking": p = { ...p, ...EXPR.thinking, armR: { t: [236, 138], hand: HANDS.fist } }; break;
    case "smiling": p = { ...p, ...EXPR.smile }; break;
    case "pointing": p = { ...p, ...EXPR.neutral, smile: 0.4, ...sp, ...G("point"), lean: 8, turn: look * 0.3 }; break;
    case "explaining": p = { ...p, ...EXPR.neutral, smile: 0.4, ...sp, ...G("explain") }; break;
    case "presenting": p = { ...p, ...EXPR.neutral, smile: 0.45, ...sp, ...G("presentChart"), lean: 6, turn: look * 0.3 }; break;
    case "sitting": p = { ...p, ...EXPR.neutral, smile: 0.4, ...sp, legs: "sit", chair: true, by: 0, armL: { t: [196, 440], hand: HANDS.relaxed }, armR: { t: [222, 444], hand: HANDS.relaxed } }; break;
    case "walking": { const ph = f / 6.5; p = { ...p, ...EXPR.neutral, smile: 0.3, legs: "walk", phase: ph, by: Math.abs(Math.sin(ph)) * -4, armL: { t: [124 + Math.sin(ph) * 10, 424 - Math.cos(ph) * 6], hand: HANDS.relaxed }, armR: { t: [276 - Math.sin(ph) * 10, 424 + Math.cos(ph) * 6], hand: HANDS.relaxed } }; break; }
    case "reacting": p = { ...p, ...EXPR.surprised, mouthOpen: 0.35, browL: 0.55, browR: 0.55, smile: 0.5, turn: look * 0.4, lookX: look, tilt: 3, ...G("openPalm") }; break;
  }
  void ease;
  return p;
}
