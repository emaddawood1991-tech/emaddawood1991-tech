// Single source of truth: counter, beads, ring and text pulse all read from here.
import { interpolate, Easing } from "remotion";

export const INTRO = 3; // seconds before counting
export const OUTRO = 3; // seconds after counting

export const timeline = (frame: number, fps: number, total: number, reps: number) => {
  const start = INTRO * fps;
  const perRep = (total - start - OUTRO * fps) / reps;
  const t = Math.min(Math.max((frame - start) / perRep, 0), reps);
  const count = Math.floor(t + 1e-6); // completed repetitions
  const inRep = frame < start || count >= reps ? 0 : t - count; // 0..1 within current repetition
  const sinceTick = count > 0 ? frame - (start + count * perRep) : 999;
  const pop = interpolate(sinceTick, [0, 18], [1, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: Easing.out(Easing.quad) });
  return { count, inRep, progress: t / reps, pop, breath: Math.sin(Math.PI * inRep), done: count >= reps };
};
