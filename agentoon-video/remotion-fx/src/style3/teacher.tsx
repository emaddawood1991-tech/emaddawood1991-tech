import React from "react";
import { Pose2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep38r-timeline.json";
import OLD from "../../public/data/ep38-timeline.json";
import { SL, slotC, ROBOT, K_, CLIP_BOTTOM, CubeSprite, CubeShadow, clamp, E, lerp } from "./cubes";
import { Arm, Frame, HandPose, REST_HAND, RigSvg, V, mixHand, shoulderU, solve, Side } from "./arms";

/** STYLE 3 · TEACHER: purposeful gestures + physical cube manipulation for the articulated rig (arms.tsx).
 *  Everything is derived from (a) the cube action schedule (ACTS) and (b) narration word anchors (TL.words), so when the voice changes the
 *  timeline is re-anchored automatically (make_ep38_data.py re-times ACTS and the words).
 *  Cube sequence per placement: look -> reach (hand opens, approaches from outside) -> close fingers -> lift -> rotate toward audience ->
 *  carry above the tower -> lower slowly (ease-out) -> contact -> release (fingers open) -> hand withdraws -> rest on the desk. */
export type Act = { slug: string; origin: "bin" | "slot" | "carry"; t0: number; tg: number; tp: number; t1: number; show?: number[] };
export const ACTS = TL.actions as Act[]; export const DONE = TL.towerDone as Record<string, number>;
const WORDS = TL.words as { w: string; line: string; s: number; e: number }[]; const LINES = TL.lines as { id: string; sf: number; ef: number }[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
/** anchor: start (seconds) of the n-th occurrence of a word in a narration line */
export const WS = (line: string, word: string, nth = 0) => { const m = WORDS.filter((w) => w.line === line && norm(w.w) === norm(word))[nth]; if (!m) throw new Error(`anchor ${line}:${word}`); return m.s / 30; };
export const WE = (line: string, word: string, nth = 0) => { const m = WORDS.filter((w) => w.line === line && norm(w.w) === norm(word))[nth]; if (!m) throw new Error(`anchor ${line}:${word}`); return m.e / 30; };
const LS = (id: string) => LINES.find((l) => l.id === id)!.sf / 30, LEND = (id: string) => LINES.find((l) => l.id === id)!.ef / 30;

/* ================= cube state (rev 2): visible emergence, slow lowering, yaw toward the audience ================= */
export const BIN2 = { x: 450, y: 1432 };   // as approved: the cube rises into the waiting hands from behind the desk front edge (clipped at 1445)
type P = { x: number; y: number };
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 2.4);
const seg = (pts: P[], ts: number[], u: number, outLast = false): P => { for (let i = 0; i < ts.length - 1; i++) if (u <= ts[i + 1] || i === ts.length - 2) { const raw = clamp((u - ts[i]) / (ts[i + 1] - ts[i])); const k = outLast && i === ts.length - 2 ? easeOut(raw) : E(raw); return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) }; } return pts[pts.length - 1]; };
export type CS = { x: number; y: number; rotY: number; sc: number; held: boolean; lift: number };
export const cubeState2 = (slug: string, t: number): CS | null => {
  const acts = ACTS.filter((a) => a.slug === slug); const slot = slotC(slug); const first = acts[0];
  if (first.origin !== "carry" && t < first.tg - 0.4) return null;
  if (first.origin !== "carry" && t < first.tg) { const k = E((t - (first.tg - 0.4)) / 0.34); return { x: BIN2.x, y: lerp(1500, BIN2.y, k), rotY: -30, sc: 1, held: false, lift: 0 }; }   // rises from behind the desk edge into the waiting hands
  let cur: Act | null = null; for (const a of acts) if (t >= a.tg) cur = a; if (!cur) return null;
  if (t >= cur.tp) return { x: slot.x, y: slot.y, rotY: 0, sc: 1, held: false, lift: 0 };
  const dur = Math.max(0.001, cur.tp - cur.tg); const u = clamp((t - cur.tg) / dur); let p: P; let rotY = 0; let sc = 1;
  const low = clamp(0.55 / dur, 0.22, 0.42); const clear = SL[slug].level >= 2 ? 42 : 96;   // upper cubes hover lower so the cube does not cover the robot's mouth (lip-sync stays readable)                                   // the lowering phase is always >= 0.55 s (careful placement)
  if (cur.origin === "bin") { p = seg([BIN2, { x: BIN2.x, y: 1318 }, { x: slot.x, y: slot.y - clear }, slot], [0, 0.2, 1 - low, 1], u, true); rotY = -30 * (1 - E(u / 0.42)); }
  else if (cur.origin === "carry") { p = seg([{ x: slot.x + 70, y: slot.y - 170 }, { x: slot.x, y: slot.y - 60 }, slot], [0, 0.55, 1], u, true); }
  else {
    p = seg([slot, { x: 450, y: 1185 }, { x: 450, y: 1185 }, slot], [0, 0.3, 0.74, 1], u, true);
    const s0 = cur.show?.[0] ?? cur.tg, s1 = cur.show?.[1] ?? cur.tp; const q = clamp((t - s0) / Math.max(0.001, s1 - s0));
    rotY = q > 0 && q < 1 ? 26 * Math.sin(q * Math.PI * 2) : 0; sc = 1 + 0.14 * Math.sin(u * Math.PI);
  }
  return { x: p.x, y: p.y, rotY, sc, held: true, lift: Math.max(0, slot.y - p.y) };
};

/* ================= re-timing: every second-valued time authored against the approved narration is mapped onto the current narration ================= */
const OLDL = (OLD.lines as { sf: number; ef: number }[]).map((l) => [l.sf / 30, l.ef / 30]); const NEWL = (TL.lines as { sf: number; ef: number }[]).map((l) => [l.sf / 30, l.ef / 30]);
/** RM(t): time in the approved (old) narration -> time in the current narration (identity when the narration is unchanged) */
export const RM = (t: number) => {
  const n = OLDL.length; if (t <= OLDL[0][0]) return t + (NEWL[0][0] - OLDL[0][0]); if (t >= OLDL[n - 1][1]) return t + (NEWL[n - 1][1] - OLDL[n - 1][1]);
  for (let i = 0; i < n; i++) {
    if (t <= OLDL[i][1]) { const k = (t - OLDL[i][0]) / Math.max(1e-6, OLDL[i][1] - OLDL[i][0]); return NEWL[i][0] + k * (NEWL[i][1] - NEWL[i][0]); }
    if (i < n - 1 && t < OLDL[i + 1][0]) { const k = (t - OLDL[i][1]) / Math.max(1e-6, OLDL[i + 1][0] - OLDL[i][1]); return NEWL[i][1] + k * (NEWL[i + 1][0] - NEWL[i][1]); }
  } return t;
};

/* ================= timeline helpers ================= */
const ramp = (t: number, a: number, b: number, c: number, d: number) => (t < a ? 0 : t < b ? E((t - a) / Math.max(0.001, b - a)) : t < c ? 1 : t < d ? 1 - E((t - c) / Math.max(0.001, d - c)) : 0);
const step = (t: number, a: number, d: number) => E((t - a) / d);
const mode = (a: Act): { both: boolean; side: Side } => { const tw = SL[a.slug].tower; return { both: tw === "M", side: tw === "L" ? "L" : "R" }; };
const actW = (a: Act, t: number) => (a.tg === a.t0 && a.origin === "carry" ? (t < a.tp ? 1 : ramp(t, -9, -8, a.t1 + 0.05, a.t1 + 0.5)) : ramp(t, a.t0 - 0.45, a.tg - 0.3, a.t1 + 0.05, a.t1 + 0.5));

/* ================= gestures (purposeful, anchored to narration) ================= */
type Gest = { k: "point" | "open" | "count" | "both" | "present" | "wave"; hand?: Side; slug?: string; a: number; b: number; times?: number[] };
const nods: number[] = [], gests: Gest[] = [];
const safe = (f: () => void) => { try { f(); } catch { /* anchor missing in a re-timed script: skip that gesture */ } };
safe(() => nods.push(WE("l1", "views?") - 0.1));
safe(() => gests.push({ k: "open", hand: "R", a: WS("l1", "customers.") - 0.2, b: LEND("l1") + 0.5 }));                                  // palm up to the audience: "customers"
safe(() => gests.push({ k: "point", hand: "L", slug: "views", a: WS("l2", "visibility") - 0.15, b: WE("l2", "starts.") + 0.3 }));            // "that's how visibility starts" -> top of the left tower
safe(() => nods.push(WE("l3", "followers.") + 0.05));
safe(() => nods.push(WS("l4", "expertise")));
safe(() => gests.push({ k: "open", hand: "L", a: WS("l4", "trust") - 0.2, b: WE("l4", "journey.") + 0.2 }));                                // "people trust expertise ... your journey"
safe(() => gests.push({ k: "open", hand: "L", a: WS("l4", "potential") - 0.1, b: LEND("l4") + 0.4 }));                                     // "potential customers"
safe(() => gests.push({ k: "point", hand: "R", slug: "buyers", a: WS("l5", "story") - 0.25, b: WE("l5", "trust.") + 0.25 }));              // "your story builds trust" -> right tower
safe(() => gests.push({ k: "count", hand: "L", a: WS("l5", "Put") - 0.25, b: WE("l5", "together,") + 0.3, times: [WS("l5", "Put"), WS("l5", "all"), WS("l5", "three")] }));   // counts the three levels with its fingers
safe(() => gests.push({ k: "both", a: WS("l5", "and") - 0.1, b: LEND("l5") + 0.3 }));                                                       // "more than an audience": both hands compare the outer towers
safe(() => gests.push({ k: "present", a: WS("l6", "Save") - 0.1, b: WE("l6", "framework") + 0.3 }));                                         // "save this framework": both palms present the towers
safe(() => gests.push({ k: "wave", hand: "R", a: WS("l6", "follow") - 0.15, b: WE("l6", "Agentoon.ai.") + 0.2 }));                            // "follow Agentoon.ai"
safe(() => nods.push(WE("l6", "Agentoon.ai.") - 0.2));
export const NODS = nods; export const GESTS = gests;
const leanWin: [number, number][] = []; safe(() => leanWin.push([WS("l5", "more"), WE("l5", "audience.")])); safe(() => leanWin.push([WS("l6", "Save"), WE("l6", "framework")]));

/* ================= hand targets (plate px) ================= */
const HL = 22 * K_;                                         // wrist -> fingertip length in px
const OPEN: HandPose = { hr: 0, curl: [0.05, 0.05, 0.05], thumb: 0.1, spread: 0.7 };
const CLOSED: HandPose = { hr: 0, curl: [0.58, 0.6, 0.62], thumb: 0.85, spread: 0 };
type Tgt = { x: number; y: number; hand: HandPose; w: number; grip: boolean; raise?: number };
const rest = (side: Side, cx: number, f: number): Tgt => { const s = side === "L" ? -1 : 1; return { x: (side === "L" ? 352 : 548) + 0 * cx, y: 1402 + 1.6 * Math.sin(f / 37 + (s > 0 ? 1.7 : 0)), hand: { ...REST_HAND, hr: -s * 84, curl: [0.3, 0.34, 0.4] }, w: 1, grip: false }; };
const pointTgt = (side: Side, slug: string, cx: number): Tgt => { const c = slotC(slug); const s = SL[slug]; const out = side === "L" ? -1 : 1; const tipX = c.x + out * (s.w / 2 + 16), tipY = c.y - s.h * 0.1; const hr = -out * 62; const dx = Math.sin((hr * Math.PI) / 180), dy = -Math.cos((hr * Math.PI) / 180);
  void cx; return { x: tipX - dx * HL, y: tipY - dy * HL, hand: { hr, curl: [0.04, 0.92, 0.95], thumb: 0.9, spread: 0 }, w: 1, grip: false, raise: 1 }; };

const gestTgt = (g: Gest, side: Side, t: number, cx: number): Tgt | null => {
  const s = side === "L" ? -1 : 1; const sw = Math.sin(t * 1.7);
  if (g.k === "point" && g.slug) return pointTgt(side, g.slug, cx);
  if (g.k === "open") return { x: cx + s * 124, y: 1236 + 5 * sw, hand: { ...OPEN, hr: -s * 22 }, w: 1, grip: false, raise: 1 };
  if (g.k === "count") { const ts = g.times ?? []; const n = ts.map((x) => step(t, x, 0.16)); const cu = (i: number) => lerp(0.93, 0.04, n[i] ?? 0); return { x: cx + s * 128, y: 1216, hand: { hr: -s * 8, curl: [cu(0), cu(1), cu(2)], thumb: 0.92, spread: 0.2 * (n[2] ?? 0) }, w: 1, grip: false, raise: 1 }; }
  if (g.k === "both") return { x: cx + s * (306 + 12 * sw), y: 1252 - 6 * sw, hand: { ...OPEN, hr: -s * 28 }, w: 1, grip: false, raise: 0.7 };
  if (g.k === "present") return { x: cx + s * 296, y: 1268 + 4 * sw, hand: { ...OPEN, hr: -s * 34, spread: 0.5 }, w: 1, grip: false, raise: 0.7 };
  if (g.k === "wave") { const sh = Math.sin(t * 9); return { x: cx + s * 282 + 8 * sh, y: 1150, hand: { ...OPEN, hr: -s * (14 + 14 * sh) }, w: 1, grip: false, raise: 1 }; }
  return null;
};

export type Plan = { pose: Pose2; slide: number; frame: Frame; arms: Arm[] };
/** whole-body + both-arms plan for the front (B) camera at time t (seconds) */
export const planB = (t: number, base: Pose2, f: number): Plan => {
  const out: Pose2 = { ...base, legL: 0, legR: 0 };
  /* --- primary act (weight, cube, side(s)) --- */
  let best: { a: Act; w: number } | null = null; for (const a of ACTS) { const w = actW(a, t); if (w > 0.001 && (!best || w >= best.w)) best = { a, w }; }
  let cxCube = ROBOT.cx; let wAct = 0; if (best) { const cs = cubeState2(best.a.slug, Math.max(t, best.a.tg)); cxCube = cs ? cs.x : BIN2.x; wAct = best.w; }
  const slide = clamp((cxCube - ROBOT.cx) * 0.28, -55, 55) * wAct;
  const frame: Frame = { left: ROBOT.cx + slide - ROBOT.w / 2, top: ROBOT.top, K: K_ }; const cx = ROBOT.cx + slide;
  /* --- body: look at the cube, lean toward it, nod, lean forward to emphasise --- */
  let look = 0; for (const a of ACTS) look = Math.max(look, ramp(t, a.t0 - 0.5, a.t0 - 0.15, a.tp + 0.1, a.t1 + 0.35));
  let nod = 0; for (const n of nods) { const u = (t - n) / 0.6; if (u > 0 && u < 1) nod = Math.max(nod, Math.abs(Math.sin(u * Math.PI * 2)) * Math.sin(u * Math.PI)); }
  let fwd = 0; for (const [a, b] of leanWin) fwd = Math.max(fwd, ramp(t, a - 0.3, a + 0.2, b, b + 0.4));
  out.lean = (base.lean ?? 0) * (1 - look) + clamp((cxCube - ROBOT.cx) / 200, -1, 1) * 5 * wAct; out.bob = (base.bob ?? 0) * (1 - 0.5 * look) + 3.2 * nod + 1.8 * look + 1.2 * fwd;
  out.sx = 1 + 0.028 * fwd; out.sy = 1 + 0.028 * fwd;
  out.lookX = clamp((cxCube - ROBOT.cx) / 30, -9, 9) * look; out.lookY = 5 * look + 3.4 * nod; out.head = (base.head ?? 0) * (1 - look) + clamp((cxCube - ROBOT.cx) / 70, -5, 5) * look + 1.4 * fwd;
  /* --- hand targets: rest -> gesture -> grip --- */
  const arms: Arm[] = [];
  for (const side of ["L", "R"] as Side[]) {
    let tg: Tgt = rest(side, cx, f);
    for (const g of gests) { if (g.hand && g.hand !== side) continue; const w = ramp(t, g.a, g.a + 0.4, g.b - 0.1, g.b + 0.4); if (w <= 0.001) continue; const gt = gestTgt(g, side, t, cx); if (!gt) continue;
      tg = { x: lerp(tg.x, gt.x, w), y: lerp(tg.y, gt.y, w), hand: mixHand(tg.hand, gt.hand, w), w: 1, grip: false, raise: (gt.raise ?? 0) * w }; }
    for (const a of ACTS) {
      const w = actW(a, t); if (w <= 0.001) continue; const m = mode(a); if (!m.both && m.side !== side) continue;
      const cs = cubeState2(a.slug, Math.max(t, a.tg - 0.4)); if (!cs) continue; const sl = SL[a.slug]; const s = side === "L" ? -1 : 1;
      const tClose = a.tg - 0.3;
      const ox = t < tClose ? 46 : t < a.tg - 0.02 ? lerp(46, 0, E((t - tClose) / 0.28)) : t < a.tp + 0.12 ? 0 : lerp(0, 46, E((t - a.tp - 0.12) / (a.t1 + 0.25 - a.tp - 0.12)));
      const c = t < a.tg - 0.14 ? 0.05 : t < a.tg ? lerp(0.05, 0.58, E((t - a.tg + 0.14) / 0.14)) : t < a.tp + 0.02 ? 0.58 : lerp(0.58, 0.05, E((t - a.tp - 0.02) / 0.18));
      const hold = clamp(1 - Math.max(0, (t - a.tp - 0.2) / 0.3));
      const gx = cs.x + s * ((sl.w / 2) * cs.sc + 11.6 + ox), gy = cs.y + 39 * cs.sc;
      const hand: HandPose = { hr: -s * (3 + 5 * hold), curl: [c, c * 1.04, c * 1.08], thumb: lerp(0.15, 0.85, c / 0.58), spread: lerp(0.7, 0, c / 0.58) };
      void CLOSED; const inGrip = t > a.tg - 0.3 && t < a.tp + 0.25;
      tg = { x: lerp(tg.x, gx, w), y: lerp(tg.y, gy, w), hand: mixHand(tg.hand, hand, w), w: 1, grip: inGrip && w > 0.5, raise: 0 };
    }
    // shoulder with shrug, two-bone IK, one refinement pass for the shrug
    const Tu: V = { x: (tg.x - frame.left) / K_, y: (tg.y - frame.top) / K_ };
    let S = shoulderU(side, out, 0); let r = solve(side, S, Tu); const raise = clamp((S.y - r.W.y) / 22, 0, 1) * 0.6 + (tg.raise ?? 0) * 0.5; S = shoulderU(side, out, raise); r = solve(side, S, Tu);
    arms.push({ side, S, E: r.E, W: r.W, hand: tg.hand, clamped: r.clamped, elev: raise, grip: tg.grip });
  }
  return { pose: out, slide, frame, arms };
};

/** wide camera (plate A): seated, hands resting on the desk with natural micro-motion; small nod; open-palm invitation on "follow" */
export const planA = (t: number, base: Pose2, f: number, left: number, top: number, K: number): Plan => {
  const out: Pose2 = { ...base, legL: 0, legR: 0, lean: 0 }; const frame: Frame = { left, top, K };
  let nod = 0; for (const n of nods) { const u = (t - n) / 0.6; if (u > 0 && u < 1) nod = Math.max(nod, Math.abs(Math.sin(u * Math.PI * 2)) * Math.sin(u * Math.PI)); }
  out.bob = (base.bob ?? 0) + 2 * nod; out.lookY = 3 * nod;
  const arms: Arm[] = (["L", "R"] as Side[]).map((side) => { const s = side === "L" ? -1 : 1; const S = shoulderU(side, out, 0);
    const Wt: V = { x: 100 + s * 60, y: 222 + 0.5 * Math.sin(f / 41 + (s > 0 ? 1.4 : 0)) }; const r = solve(side, S, Wt);
    return { side, S, E: r.E, W: r.W, hand: { ...REST_HAND, hr: -s * 84, curl: [0.3, 0.34, 0.4] }, clamped: r.clamped, elev: 0, grip: false }; });
  return { pose: out, slide: 0, frame, arms };
};

/** cube layer for the rev-2 rig: shadows, glow, limbs, fingers wrapped behind the cube, the cube, palms + thumbs in front */
export const CubeLayer2: React.FC<{ t: number; plan: Plan; glow?: { slug: string; k: number } | null }> = ({ t, plan, glow }) => {
  const slugs = Object.keys(SL); const sts = slugs.map((s) => [s, cubeState2(s, t)] as const).filter((x) => x[1]) as [string, CS][];
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${1920 - CLIP_BOTTOM}px 0)` }}>
      {sts.map(([s, st]) => <CubeShadow key={"sh" + s} slug={s} st={st} />)}
      {glow && glow.k > 0 ? (() => { const c = slotC(glow.slug); return <div style={{ position: "absolute", left: c.x - 150, top: c.y - 150, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(60,255,140,.55) 0%, rgba(60,255,140,0) 68%)", opacity: glow.k }} />; })() : null}
      <RigSvg frame={plan.frame} arms={plan.arms} part="arm" />
      <RigSvg frame={plan.frame} arms={plan.arms} part="back" />
      {sts.map(([s, st]) => <CubeSprite key={s} slug={s} st={st} />)}
      <RigSvg frame={plan.frame} arms={plan.arms} part="front" />
    </div>);
};
