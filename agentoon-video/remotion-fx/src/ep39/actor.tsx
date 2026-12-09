import React from "react";
import { Robot2, pose2, walkDistance, Walk, Pose2 } from "../fx/RobotRig2";
import { RigSvg, shoulderU, solve, Arm, HandPose, mixHand, REST_HAND, Side } from "../style3/arms";
import TL from "../../public/data/ep39-timeline.json";
import { LINES, clamp, E, lerp } from "./kit";

/** Original Agentoon.ai robot, FULL BODY (legs, walk cycle) + the articulated arm rig (shoulder, two-bone IK elbow, wrist, 3-finger mechanical hand + thumb).
 *  Reach is clamped to the bone lengths (arms never stretch); pointing is a straight arm along the target direction. */
export type Pt = { x: number; y: number };
export type Cmd = { side: Side; tgt: Pt; w: number; hand: "point" | "open" | "wave" | "relax"; t?: number };
const SPEAK = LINES.map((l) => [l.sf, l.ef] as [number, number]);
const HP: Record<string, HandPose> = { point: { hr: 0, curl: [0.95, 0, 0.95], thumb: 0.55, spread: 0.05 }, open: { hr: 0, curl: [0.02, 0.02, 0.02], thumb: 0.1, spread: 0.7 }, relax: REST_HAND, wave: { hr: 0, curl: [0.04, 0.04, 0.04], thumb: 0.15, spread: 0.9 } };
export const ramp = (f: number, a: number, b: number, c: number, d: number) => E((f - a) / Math.max(1, b - a)) * (1 - E((f - c) / Math.max(1, d - c)));
export const robotX = (x0: number, w: Walk | undefined, K: number, f: number) => x0 + (w ? walkDistance(f, w) * K : 0);

export const RobotActor: React.FC<{ f: number; x: number; feetY: number; w: number; walks?: Walk[]; cmds?: Cmd[]; look?: Pt; seed?: number; shadow?: boolean }> = ({ f, x, feetY, w, walks, cmds = [], look, seed = 3, shadow = true }) => {
  const K = w / 200; const walk = walks?.[0]; const xc = robotX(x, walk, K, f); const left = xc - 100 * K, top = feetY - 262 * K;
  const p0: Pose2 = pose2(f, { lip: TL.lipA, speaking: SPEAK, walks, gestures: [], seed });
  const pose: Pose2 = { ...p0, lookX: look ? clamp((look.x - xc) / 70, -8, 8) : p0.lookX, lookY: look ? clamp((look.y - (top + 90 * K)) / 90, -6, 6) : p0.lookY, head: look ? clamp((look.x - xc) / 110, -7, 7) : p0.head };
  const arms: Arm[] = (["L", "R"] as Side[]).map((side) => {
    const c = cmds.find((q) => q.side === side); const wt = c ? clamp(c.w) : 0; const sw = walk && f >= walk.from && f <= walk.to ? 1 : 0;
    const S = shoulderU(side, pose, wt); const rest = { x: side === "L" ? 47 : 153, y: 238 + 1.5 * Math.sin(f / 21 + (side === "L" ? 0 : 2)) };
    const swing = sw * 14 * Math.sin((Math.PI * 1.9 * (f - (walk?.from ?? 0))) / 30 + (side === "L" ? 0 : Math.PI)); rest.x += (side === "L" ? 1 : -1) * 2; rest.y += swing * 0.5;
    const tg = c ? { x: (c.tgt.x - left) / K, y: (c.tgt.y - top) / K } : rest; const T = { x: lerp(rest.x, tg.x, wt), y: lerp(rest.y, tg.y, wt) };
    const s = solve(side, S, T); const hp = c ? mixHand(REST_HAND, HP[c.hand], wt) : REST_HAND;
    const D = { x: s.W.x - s.E.x, y: s.W.y - s.E.y }; const hr = (Math.atan2(D.x, -D.y) * 180) / Math.PI + (c && c.hand === "wave" ? 14 * Math.sin((f - (c.t ?? 0)) / 3.2) * wt : 0);
    return { side, S, E: s.E, W: s.W, hand: { ...hp, hr }, clamped: s.clamped, elev: 0, grip: false };
  });
  const frame = { left, top, K };
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left, top }}><Robot2 pose={pose} width={w} shadow={shadow} hideArms /></div>
      <RigSvg frame={frame} arms={arms} part="arm" /><RigSvg frame={frame} arms={arms} part="front" />
    </div>);
};
export const tipOf = (f: number, x: number, feetY: number, w: number, walks: Walk[] | undefined, side: Side): Pt => { const K = w / 200; return { x: robotX(x, walks?.[0], K, f) + (side === "L" ? -39 : 39) * K, y: feetY - 262 * K + 210 * K }; };
