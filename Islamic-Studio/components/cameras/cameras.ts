import * as THREE from "three";

export type Shot = { pos: [number, number, number]; look: [number, number, number] };
/** t: 0..1 over the clip. All moves are eased, slow and shake-free. */
export type Move = (t: number) => Shot;

const ease = (t: number) => t * t * (3 - 2 * t) * 0.5 + t * 0.5;
const mix = (a: Shot, b: Shot): Move => (t) => {
  const k = ease(t);
  const v = (p: number[], q: number[]) => p.map((x, i) => THREE.MathUtils.lerp(x, q[i], k)) as [number, number, number];
  return { pos: v(a.pos, b.pos), look: v(a.look, b.look) };
};

export const moves: Record<string, Move> = {
  pushIn: mix({ pos: [0.7, 2.9, 17], look: [0, 4.9, -10] }, { pos: [0, 2.35, 11.2], look: [0, 4.7, -12] }),
  pullBack: mix({ pos: [0, 2.9, 9], look: [0, 3.6, -14] }, { pos: [-0.4, 3.3, 13.5], look: [0, 3.9, -14] }),
  lateral: mix({ pos: [-2.3, 2.5, 14.5], look: [-0.5, 4.3, -12] }, { pos: [2.3, 2.5, 14.5], look: [0.5, 4.3, -12] }),
  elevate: mix({ pos: [0, 1.3, 15], look: [0, 4.2, -12] }, { pos: [0, 3.7, 13.5], look: [0, 4.8, -12] }),
  reveal: mix({ pos: [-4.6, 2.4, 14], look: [-1.5, 4.2, -10] }, { pos: [-0.6, 2.6, 13.5], look: [0, 4.5, -12] }),
  waterLevel: mix({ pos: [1.3, 0.75, 13], look: [0, 3.0, -10] }, { pos: [0.3, 1.0, 8.5], look: [0, 3.2, -12] }),
  souqPush: mix({ pos: [0.3, 2.7, 18.5], look: [0, 3.9, -10] }, { pos: [0, 2.6, 9], look: [0, 3.7, -18] }),
  souqDrift: mix({ pos: [-1.7, 2.7, 8], look: [0.6, 3.4, -14] }, { pos: [1.7, 2.7, 7], look: [-0.6, 3.4, -14] }),
  souqBack: mix({ pos: [0, 2.4, 3], look: [0, 3.2, -16] }, { pos: [0.4, 3.2, 9.5], look: [0, 3.6, -16] }),
  throughArches: mix({ pos: [0, 2.3, 12], look: [0, 3.2, -8] }, { pos: [0, 2.3, 4.5], look: [0, 3.3, -16] }),
  hallWide: mix({ pos: [-2.6, 4.2, 20.5], look: [0, 3.9, -12] }, { pos: [1.4, 3.6, 16.5], look: [0, 4.0, -12] }),
};

/** Seamless loop variant of any move (there and back). */
export const loop = (m: Move): Move => (t) => m(0.5 - 0.5 * Math.cos(t * Math.PI * 2));
