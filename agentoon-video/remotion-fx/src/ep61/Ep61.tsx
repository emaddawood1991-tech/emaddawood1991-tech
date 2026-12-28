import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep61-timeline.json";
import QD from "../../public/data/ep31-quads.json";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { wxAt, wxWarp, WX0 } from "../fx/weather";
import type { Wx } from "../fx/weather";
import { K, sans, pr, ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { ScrOff, ScrKiwix, ScrPocket, ScrMaps, ScrTranslate, ScrBitchat, ScrEnd, AppTile, Wifi, APPC, NAME, AppId } from "./screens61";

/** Episode 61 (Style 1 · Episode 09): 5 APPS YOU NEED IF THE INTERNET GOES DOWN. PREVIEW.
 *  Engines: Blender plates of the approved office (night = Ep34 lamp-fixed plates, day = Ep58 Cycles daylight plates, reused unchanged), Remotion for everything else.
 *  Robot voice: local Chatterbox robot voice; Claude mascot voice: Kokoro am_michael (approved mascot voice). Weather: rain eases and sunshine arrives from the "What about AI?" line. */
export const EP61_FRAMES = TL.frames as number;
type Ln = { id: string; who: "A" | "C"; scene: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; who: "A" | "C"; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lipAt = (lip: { fps: number; a: number[] }, f: number) => { const t = (f / 30) * lip.fps; const i = Math.floor(t); const a = lip.a[i] ?? 0, b = lip.a[i + 1] ?? a; return a + (b - a) * (t - i); };
const LA = TL.lipA as { fps: number; a: number[] }, LC = TL.lipC as { fps: number; a: number[] };

/* ============ weather: Ep58 module shifted so the change starts at the robot's "What about AI?" ============ */
const WXS = LN("l06").sf;
const wxAt61 = (f: number): Wx => { const sh = WXS - WX0; const w = wxAt(f - sh); return { ...w, warp: (g: number) => wxWarp(g - sh) + sh }; };

/* ============ plates ============ */
type PK = "A" | "B" | "C";
const QN: Record<PK, string> = { A: "S_A_wide", B: "S_B_medium", C: "S_C_door" };
const PL: Record<PK, { img: string; fg: string; dimg: string; dfg: string; robot: { cx: number; top: number; w: number }; claude: { x: number; feet: number; size: number } }> = {
  A: { img: "ep34/plates_fix/S_A_wide.png", fg: "ep34/plates_fix/S_A_wide_fg.png", dimg: "ep58/plates_day/S_A_wide.png", dfg: "ep58/plates_day/S_A_wide_fg.png", robot: { cx: 470, top: 994, w: 270 }, claude: { x: 700, feet: 1272, size: 147 } },
  B: { img: "ep34/plates_fix/S_B_medium.png", fg: "ep34/plates_fix/S_B_medium_fg.png", dimg: "ep58/plates_day/S_B_medium.png", dfg: "ep58/plates_day/S_B_medium_fg.png", robot: { cx: 430, top: 916, w: 486 }, claude: { x: 800, feet: 1404, size: 265 } },
  C: { img: "ep34/plates_fix/S_C_door.png", fg: "ep34/plates_fix/S_C_door_fg.png", dimg: "ep58/plates_day/S_C_door.png", dfg: "ep58/plates_day/S_C_door_fg.png", robot: { cx: 360, top: 916, w: 486 }, claude: { x: 700, feet: 1576, size: 310 } },
};
const RAIN: Record<PK, RainPlate> = {
  A: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } },
  B: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } },
  C: { mask: "ep34/plates_fix/S_C_door_glass.png", scale: 1.03, seed: 37, box: { x: 610, y: 572, w: 470, h: 404 } },
};
type Cam = { s: number; ox: number; oy: number };
type Seg = { a: number; b: number; pk: PK; c0: Cam; c1: Cam };
const mq = (pk: PK, n: "screen_mon" | "screen_lap") => (QD as any)[QN[pk]].screens[n] as P2[];
const ctr = (pk: PK, n: "screen_mon" | "screen_lap") => { const q = mq(pk, n); return { x: q.reduce((s, p) => s + p[0], 0) / 4, y: q.reduce((s, p) => s + p[1], 0) / 4 }; };
const MA = ctr("A", "screen_mon");
const EV_END = EP61_FRAMES;
const Z = (dx = 0, dy = 0, s = 2.6) => ({ s, ox: MA.x + dx, oy: MA.y + dy });
const SEGS: Seg[] = [
  { a: 0, b: LN("l02").sf - 3, pk: "C", c0: { s: 1.0, ox: 540, oy: 1150 }, c1: { s: 1.16, ox: 520, oy: 1180 } },
  { a: LN("l02").sf - 3, b: LN("l03").sf - 3, pk: "C", c0: { s: 1.3, ox: 580, oy: 1320 }, c1: { s: 1.5, ox: 600, oy: 1310 } },
  { a: LN("l03").sf - 3, b: LN("l04").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(60, 140, 2.5) },
  { a: LN("l04").sf - 4, b: LN("l05").sf - 4, pk: "C", c0: { s: 1.3, ox: 480, oy: 1310 }, c1: { s: 1.42, ox: 470, oy: 1300 } },
  { a: LN("l05").sf - 4, b: LN("l06").sf - 4, pk: "C", c0: { s: 1.4, ox: 620, oy: 1330 }, c1: { s: 1.55, ox: 640, oy: 1320 } },
  { a: LN("l06").sf - 4, b: LN("l07").sf - 4, pk: "C", c0: { s: 1.25, ox: 500, oy: 1250 }, c1: { s: 1.4, ox: 480, oy: 1270 } },
  { a: LN("l07").sf - 4, b: LN("l08").sf - 4, pk: "A", c0: Z(30, 130, 2.6), c1: Z(60, 135, 2.45) },
  { a: LN("l08").sf - 4, b: LN("l09").sf - 4, pk: "C", c0: { s: 1.35, ox: 580, oy: 1330 }, c1: { s: 1.5, ox: 600, oy: 1320 } },
  { a: LN("l09").sf - 4, b: LN("l10").sf - 4, pk: "C", c0: { s: 1.35, ox: 460, oy: 1300 }, c1: { s: 1.5, ox: 460, oy: 1290 } },
  { a: LN("l10").sf - 4, b: LN("l11").sf - 4, pk: "A", c0: Z(30, 130, 2.7), c1: Z(50, 135, 2.55) },
  { a: LN("l11").sf - 4, b: LN("l12").sf - 6, pk: "C", c0: { s: 1.25, ox: 540, oy: 1320 }, c1: { s: 1.4, ox: 540, oy: 1310 } },
  { a: LN("l12").sf - 6, b: EV_END + 10, pk: "C", c0: { s: 1.3, ox: 480, oy: 1300 }, c1: { s: 1.0, ox: 540, oy: 1100 } },
];
const CamCtx = React.createContext<null | { pk: PK; s: number; ox: number; oy: number; a: number }>(null);
const segAt = (f: number) => { let s = SEGS[0]; for (const g of SEGS) if (f >= g.a) s = g; return s; };
const camAt = (f: number) => { const g = segAt(f); const t = E((f - g.a) / Math.max(1, g.b - g.a)); return { s: g.c0.s + (g.c1.s - g.c0.s) * t, ox: g.c0.ox + (g.c1.ox - g.c0.ox) * t, oy: g.c0.oy + (g.c1.oy - g.c0.oy) * t, pk: g.pk, a: g.a }; };
const useCam = (f: number) => { const o = React.useContext(CamCtx); return o ?? camAt(f); };

/* ============ robot (left) ============ */
const A_LINES = LINES.filter((l) => l.who === "A");
const RGEST: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 34 + (alt % 3) * 10); g.push({ type: alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present", from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 6; alt++; } });
  return g;
})();
const rp = (f: number) => {
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: RGEST, walks: [], seed: 61 });
  const inW = (a: number, b: number) => f >= a && f <= b;
  const spk = A_LINES.some((l) => f >= l.sf - 2 && f <= l.ef + 4);
  p.lookX = 8; p.lookY = 0;
  if (inW(0, LN("l02").sf)) p.lookY = -5;                                                         // eyes on the phone while the Wi-Fi dies
  if (inW(LN("l04").sf - 4, LN("l04").ef + 6)) { p.armL = 108; p.armR = -108; p.extL = p.extR = 1.1; }   // palms up: "Without searching the internet?"
  if (inW(LN("l06").sf - 2, LN("l06").ef + 6)) p.head = 6 + 2 * Math.sin(f / 4);                  // curious head tilt
  if (inW(LN("l09").sf - 2, LN("l09").ef + 6)) { p.head = -6; if (!spk) p.mouth = "worry"; }
  if (inW(LN("l12").sf - 4, EV_END)) p.happy = true;
  const speakingNow = A_LINES.some((l) => f >= l.sf - 2 && f <= l.ef + 4);
  if (!speakingNow && !inW(LN("l04").sf - 4, LN("l04").ef + 6)) { p.head = (p.head ?? 0) + 3.5 * Math.sin(f / 9); p.armL = (p.armL ?? 0) + 5 * Math.sin(f / 17); p.armR = (p.armR ?? 0) - 5 * Math.sin(f / 17 + 1); }
  return p;
};
const RobotSeated: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].robot; const p = rp(f); const rK = P.w / 200;
  return (<div style={{ position: "absolute", left: P.cx - P.w / 2, top: P.top, transformOrigin: "50% 90%" }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={P.w} shadow={false} />
    <div style={{ position: "absolute", left: 60 * rK, top: 220 * rK, width: 80 * rK, height: 10 * rK, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(4px)" }} /></div>);
};
/** Standing robot, full body with both legs and a contact shadow (permanent legs rule). */
const RobotStanding: React.FC = () => { const f = useCurrentFrame(); const p = rp(f); const rw = 344; const x = PL.C.robot.cx, y = 1560;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 25 }}><div style={{ position: "absolute", left: x - rw * 0.6, top: y - 14 * rw / 200, width: rw * 1.2, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: y - rw * 1.4 * (272 / 280) }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ Claude (approved mascot sprites from Ep34, unchanged; four short legs) ============ */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, TALK_none: 30, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 36, IDLE_laptop: 60, TALK_laptop: 30, WALK_laptop: 36, TALK_clipboard: 30, POINT_clipboard: 36, TALK_lightbulb: 30, IDLE_headphones: 60 };
const accAt = (f: number) => (f < LN("l03").sf - 3 ? "laptop" : f >= LN("l07").sf - 4 && f < LN("l08").sf - 4 ? "lightbulb" : f >= LN("l08").sf - 4 && f < LN("l11").sf - 4 ? "clipboard" : "none");
const claudeFrame = (f: number): { tag: string; idx: number } => {
  const cl = LINES.find((l) => l.who === "C" && f >= l.sf - 3 && f <= l.ef + 6); const speaking = !!cl && f >= cl.sf - 2 && f <= cl.ef + 2; const talk = speaking && lipAt(LC, f) > 0.1; const acc = accAt(f);
  const loop = (tag: string, k: number) => ({ tag, idx: ((k % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] }); const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, k)) });
  const has = (t: string) => t in CLIP_N; const T = (st: string) => (has(`${st}_${acc}`) ? `${st}_${acc}` : `${st}_none`);
  if (f >= LN("l12").ef - 20) return once("CELEBRATE_none", f - (LN("l12").ef - 20));
  if (talk) return loop(T("TALK"), f);
  if (A_LINES.some((l) => f >= l.sf - 2 && f <= l.ef + 8)) return loop("LISTEN_none", f);
  return loop(T("IDLE"), f);
};
const ClaudeLayer: React.FC<{ pk: PK }> = ({ pk }) => {
  const f = useCurrentFrame(); const P = PL[pk].claude; const c = claudeFrame(f); const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: P.x - P.size / 2, top: P.feet - 0.81 * P.size, width: P.size, height: P.size, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 30 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.4)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: P.size, height: P.size, display: "block" }} /></div>);
};

/* ============ monitor modes + inserts ============ */
const M0 = { off: 0, kiwix: LN("l03").sf - 6, pocket: LN("l06").sf - 4, maps: LN("l08").sf - 6, translate: LN("l09").sf - 6, bitchat: LN("l11").sf - 6, end: LN("l12").sf - 4 };
type Mode = keyof typeof M0; const MODES = Object.keys(M0) as Mode[];
const modeAt = (f: number): Mode => { let m: Mode = "off"; for (const k of MODES) if (f >= M0[k]) m = k; return m; };
const INS: [number, number][] = [[LN("l03").sf + 8, LN("l06").sf - 6], [LN("l07").sf + 2, LN("l08").sf - 4], [LN("l08").sf + 4, LN("l09").sf - 4], [LN("l10").sf - 2, LN("l11").sf - 6], [LN("l11").sf + 2, LN("l12").sf - 6], [LN("l12").sf - 2, LN("l12").ef + 24]];
const insAt = (f: number) => { let p = 0; for (const [a, b] of INS) p = Math.max(p, pr(f, a, a + 16) * (1 - pr(f, b - 12, b))); return p; };
const INSQ: P2[] = [[30, 442], [1050, 442], [1050, 1016], [30, 1016]];
const MonInner: React.FC<{ f: number; m: Mode }> = ({ f, m }) => {
  const t = f - M0[m]; const mm = M0[m];
  switch (m) {
    case "off": return <ScrOff t={t} tc={{ tiles: LN("l02").sf - mm }} />;
    case "kiwix": return <ScrKiwix t={t} tc={{ rows: cue("l03", "wikipedia") - mm - 4, dl: cue("l03", "carry") - mm, hl: cue("l03", "download") - mm }} />;
    case "pocket": return <ScrPocket t={t} tc={{ l1: cue("l07", "runs") - mm - 2, l2: cue("l07", "download") - mm - 4, l3: cue("l07", "airplane") - mm - 6, caution: cue("l07", "airplane") - mm + 10 }} />;
    case "maps": return <ScrMaps t={t} tc={{ real: cue("l08", "tap") - mm - 10, profile: cue("l08", "profile") - mm - 2, offline: cue("l08", "offline") - mm - 2, download: cue("l08", "download") - mm - 2, lim: cue("l08", "area") - mm }} />;
    case "translate": return <ScrTranslate t={t} tc={{ steps: cue("l10", "download") - mm - 14, dl: cue("l10", "download") - mm, lim: cue("l10", "offline") - mm }} />;
    case "bitchat": return <ScrBitchat t={t} tc={{ hop: cue("l11", "mesh") - mm - 6, chips: cue("l11", "bluetooth") - mm }} />;
    default: return <ScrEnd t={t} />;
  }
};
const MonContent: React.FC<{ f: number; m: Mode }> = ({ f, m }) => (<Sequence from={M0[m]} layout="none"><div style={{ position: "absolute", inset: 0, transformOrigin: "50% 45%", transform: `scale(${1 + Math.min(0.035, 0.00035 * Math.max(0, f - M0[m]))})` }}><MonInner f={f} m={m} /></div></Sequence>);
const GLOW: Record<Mode, string> = { off: "#FF5D6C", kiwix: APPC.kiwix, pocket: APPC.pocket, maps: APPC.maps, translate: APPC.translate, bitchat: APPC.bitchat, end: "#C6FF3D" };
const LAPT: Record<Mode, string> = { off: "OFFLINE", kiwix: "KIWIX", pocket: "POCKETPAL", maps: "MAPS", translate: "TRANSLATE", bitchat: "BITCHAT", end: "5 / 5" };
const Screens: React.FC<{ noIns?: boolean }> = ({ noIns }) => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const m = modeAt(f); const prev = MODES[Math.max(0, MODES.indexOf(m) - 1)]; const blend = pr(f, M0[m], M0[m] + 10); const ins = noIns ? 0 : insAt(f);
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qm = xf(mq(pk, "screen_mon")); const ql = xf(mq(pk, "screen_lap")); const on = pr(f, 0, 14); const qIns = lerpQ(qm, INSQ, ins); const swap = pr(f, cam.a, cam.a + 8);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * swap }}>
    <ScreenSurface quad={qIns} w={1600} h={900} glow={GLOW[m]} on={on} z={24} flat={ins > 0.98}>
      {blend < 1 && m !== prev ? <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}><MonContent f={f} m={prev} /></div> : null}<div style={{ position: "absolute", inset: 0, opacity: m === prev ? 1 : blend }}><MonContent f={f} m={m} /></div></ScreenSurface>
    <div style={{ position: "absolute", inset: 0, zIndex: 23, opacity: 1 - ins }}><ScreenSurface quad={ql} w={1500} h={955} glow="#7EA8FF" on={on} z={1}><div style={{ position: "absolute", inset: 0, background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 150, letterSpacing: 6, color: GLOW[m] }}>{LAPT[m]}</div></ScreenSurface></div>
    {ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.45 * ins})`, zIndex: 22 }} /> : null}</div>);
};

/** Reaction window under every monitor insert: the same office (plate C) with both characters standing, so both react in every scene and their legs stay visible. */
const pipAt = (f: number) => insAt(f);
const pipStart = (f: number) => { let a = INS[0][0]; for (const [x] of INS) if (f >= x - 16) a = x; return a; };
const Pip: React.FC = () => { const f = useCurrentFrame(); const p = pipAt(f); if (p < 0.02) return null; const k = 1.2 + Math.min(0.12, 0.0007 * Math.max(0, f - pipStart(f))); const tx = 510 - k * 575, ty = 305 - k * 1330;
  return (<div style={{ position: "absolute", left: 30, top: 1128, width: 1020, height: 610, borderRadius: 26, overflow: "hidden", border: `3px solid ${K.line}`, zIndex: 58, opacity: Math.min(1, p * 4), transform: `translateY(${(1 - p) * 70}px)`, boxShadow: "0 18px 44px rgba(0,0,0,.55)", background: "#06080f" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})` }}><CamCtx.Provider value={{ pk: "C", s: 1, ox: 540, oy: 960, a: -100 }}><WorldBack /><Screens noIns /><WorldFront /></CamCtx.Provider></div></div>); };

/* ============ 3D phone prop (CSS 3D, real thickness layers) for the hook and the cover ============ */
export const PhoneBody: React.FC<{ f: number; arcs: number; lost: number; tiles: number; rotY: number; w?: number }> = ({ f, arcs, lost, tiles, rotY, w = 330 }) => {
  const h = w * 2.06; const ids = Object.keys(APPC) as AppId[];
  return (<div style={{ width: w, height: h, perspective: 1500 }}>
    <div style={{ position: "relative", width: w, height: h, transformStyle: "preserve-3d", transform: `rotateY(${rotY}deg) rotateX(6deg)` }}>
      {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", inset: 0, borderRadius: 52, background: i % 2 ? "#161b2b" : "#10131f", border: "2px solid #2a3350", transform: `translateZ(${-(i + 1) * 3}px)` }} />)}
      <div style={{ position: "absolute", inset: 0, borderRadius: 52, background: "#0b0e17", border: "3px solid #3a4670", boxShadow: "0 40px 80px rgba(0,0,0,.65)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 12, borderRadius: 42, background: "radial-gradient(ellipse at 50% 30%, #14203c, #050810 75%)", overflow: "hidden", fontFamily: sans }}>
          <div style={{ position: "absolute", left: "50%", top: 12, width: w * 0.26, height: 22, marginLeft: -w * 0.13, borderRadius: 12, background: "#000" }} />
          <div style={{ position: "absolute", left: 26, top: 16, fontWeight: 800, fontSize: 22, color: K.white }}>9:41</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.1, display: "flex", justifyContent: "center" }}><Wifi size={w * 0.5} arcs={arcs} c={arcs > 0.05 ? K.white : "#46506b"} slash={lost} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.3, textAlign: "center", fontWeight: 900, fontSize: w * 0.105, letterSpacing: 2, color: K.panic, opacity: lost }}>NO INTERNET</div>
          <div style={{ position: "absolute", left: 16, right: 16, top: h * 0.44, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>{ids.map((id, i) => { const o = pr(tiles, i * 5, i * 5 + 10); return <div key={id} style={{ opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}><AppTile id={id} s={w * 0.25} /></div>; })}</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontWeight: 800, fontSize: 22, letterSpacing: 3, color: K.dim, opacity: pr(tiles, 30, 42) }}>{Math.round(pr(tiles, 30, 42)) ? "STILL USEFUL?" : ""}</div></div></div></div></div>);
};
const HookPhone: React.FC = () => {
  const f = useCurrentFrame(); const a = 4, b = LN("l03").sf + 4; if (f < a || f > b + 16) return null;
  const inn = spring({ frame: f - a, fps: 30, config: { damping: 14, stiffness: 110, mass: 0.9 } }); const out = pr(f, b, b + 14); const w0 = cue("l01", "losing"); const arcs = 3 - Math.min(3, Math.max(0, (f - w0) / 9)); const lost = pr(f, w0 + 24, w0 + 40);
  return (<div style={{ position: "absolute", left: 540 - 165 * (1 - 0.45 * out), top: 432 + (1 - inn) * 760 - out * 120, zIndex: 64, transform: `scale(${0.9 - 0.45 * out})`, transformOrigin: "50% 0%", opacity: 1 - out }}>
    <PhoneBody f={f} arcs={arcs} lost={lost} tiles={f - LN("l02").sf} rotY={-22 + 15 * Math.sin(f / 26) + 24 * out} /></div>);
};

/* ============ overlays: kinetic type, captions ============ */
const Kin: React.FC<{ text: string; a: number; y: number; size?: number; c?: string; out?: number }> = ({ text, a, y, size = 60, c = K.white, out }) => { const f = useCurrentFrame(); if (f < a) return null; const p = pr(f, a, a + 12); const o = out ? 1 - pr(f, out, out + 8) : 1;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y + (1 - p) * 34, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: size, letterSpacing: 3, color: c, opacity: p * o, zIndex: 66, textShadow: "0 5px 0 rgba(0,0,0,.65)" }}>{text}</div>; };
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l12").ef + 14) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5); const col = w0.who === "C" ? "#D97757" : "#38D6F5";
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: "rgba(8,12,24,.9)", border: `1.5px solid ${K.line}`, zIndex: 95, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}>
    <div style={{ display: "inline-block", background: col, color: w0.who === "C" ? "#fff" : "#04202a", fontFamily: sans, fontWeight: 900, fontSize: 24, padding: "2px 16px", borderRadius: 10, letterSpacing: 2 }}>{w0.who === "C" ? "CLAUDE" : "AGENTOON"}</div>
    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: sans, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.1 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? "#FFB454" : "transparent", color: act ? "#101828" : "#fff", transform: `scale(${act ? 0.94 + 0.06 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};
const Over: React.FC = () => { const f = useCurrentFrame(); const Y = 1034; const W = (i: number) => ({ a: INS[i][0] + 4, out: INS[i][1] - 4 });
  const T: [string, AppId | "end"][] = [["01 — OFFLINE KNOWLEDGE", "kiwix"], ["02 — OFFLINE AI", "pocket"], ["03 — OFFLINE NAVIGATION", "maps"], ["04 — OFFLINE TRANSLATION", "translate"], ["05 — OFFLINE MESSAGING", "bitchat"]];
  const fa = LN("l12").ef + 26;
  return (<>
    {T.map(([s, id], i) => <Kin key={s} text={s} a={W(i).a} y={Y} size={s.length > 22 ? 50 : 56} c={APPC[id as AppId]} out={W(i).out} />)}
    <Kin text="5 APPS · SET UP FIRST" a={W(5).a} y={Y} size={56} c={K.lime} out={W(5).out} />
    {f > fa - 6 ? (<div style={{ position: "absolute", left: 500, top: 1050, width: 540, zIndex: 66, fontFamily: sans, fontWeight: 900, textAlign: "right" }}>
      <div style={{ fontSize: 46, color: K.lime, letterSpacing: 2, opacity: pr(f, fa, fa + 10), transform: `translateY(${(1 - pr(f, fa, fa + 10)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>SAVE THIS FIRST</div>
      <div style={{ marginTop: 10, fontSize: 42, color: K.high, opacity: pr(f, fa + 26, fa + 36), transform: `translateY(${(1 - pr(f, fa + 26, fa + 36)) * 30}px)`, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>FOLLOW @AGENTOON.AI</div>
      <div style={{ marginTop: 12, fontSize: 25, color: K.low, opacity: pr(f, fa + 46, fa + 56), textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>Real AI Tools • Skills • Automation</div></div>) : null}</>); };

/* ============ world: night plate + Blender daylight plate cross-fade, weather window ============ */
const WorldBack: React.FC = () => {
  const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; const lf = f - cam.a; const IN = 8; const tin = E(lf / IN); const wx = wxAt61(f);
  return (<div style={{ position: "absolute", inset: 0, opacity: 0.6 + 0.4 * tin, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: lf < IN && f > 10 ? `blur(${(1 - tin) * 6}px)` : undefined }}>
    <Img src={staticFile(PL[pk].img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    {wx.light > 0 ? <Img src={staticFile(PL[pk].dimg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: wx.light }} /> : null}
    <DubaiSkyline key={"s" + pk} plate={RAIN[pk]} wx={wx}><RainWindow key={pk} plate={RAIN[pk]} unmasked intensity={wx.rain} wet={wx.wet} /></DubaiSkyline>
    {pk === "A" || pk === "B" ? <RobotSeated pk={pk} /> : null}
    <Img src={staticFile(PL[pk].fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: 1 - wx.light * 0.6 }} />
    {wx.light > 0 ? <Img src={staticFile(PL[pk].dfg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: wx.light }} /> : null}
    {pk === "C" ? <RobotStanding /> : null}</div>);
};
const WorldFront: React.FC = () => { const f = useCurrentFrame(); const cam = useCam(f); const pk = cam.pk; return (<div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `scale(${cam.s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, pointerEvents: "none" }}><ClaudeLayer pk={pk} /></div>); };
const Grade: React.FC = () => { const f = useCurrentFrame(); const w = wxAt61(f); const d = w.day;
  return (<><div style={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none", background: `radial-gradient(ellipse at 84% 28%, rgba(255,222,160,${0.2 * w.sun}) 0%, rgba(255,222,160,0) 50%), radial-gradient(ellipse at 22% 68%, rgba(255,170,90,${0.12 * (1 - 0.5 * d)}) 0%, rgba(255,170,90,0) 42%)` }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 46%, rgba(0,0,0,${0.55 - 0.22 * d}) 100%)` }} /></>); };
const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => { const f = useCurrentFrame(); const d = wxAt61(f).day;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 52) * 5}px, ${Math.cos(f / 67) * 3}px)`, filter: d > 0 ? `brightness(${1 + 0.05 * d}) saturate(${1 + 0.06 * d})` : undefined }}>{children}</div>; };

export const Ep61: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio src={staticFile("audio/ep61-mix.wav")} />
    <Drift><WorldBack /><Screens /><WorldFront /></Drift><Grade />
    <HookPhone />
    <Pip />
    <Sequence from={0} durationInFrames={EP61_FRAMES} layout="none"><Over /></Sequence>
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 98, zIndex: 96, fontFamily: sans, fontWeight: 800, fontSize: 22, color: K.high, letterSpacing: 2 }}>STYLE 1 · EP 09</div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1794, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 19, lineHeight: 1.25, color: "rgba(242,245,255,.8)", zIndex: 96 }}>Official pages captured 2026-12-28 · Kiwix sizes are real · phone, 3D city, chip, mesh and progress bars are illustrations (no app recording yet) · Dubai skyline is stylised · Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>
);
export const Ep61QC: React.FC<{ pk?: PK; s?: number; ox?: number; oy?: number }> = ({ pk = "B", s = 1.2, ox = 560, oy = 1250 }) => (<CamCtx.Provider value={{ pk, s, ox, oy, a: -100 }}><Ep61 /></CamCtx.Provider>);

/* ============ Instagram / TikTok cover (1080x1920): standing wide shot, both legs visible ============ */
export const Ep61Cover: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Sequence from={-100} layout="none"><CamCtx.Provider value={{ pk: "C", s: 1.22, ox: 520, oy: 1250, a: -100 }}><AbsoluteFill><WorldBack /><Screens noIns /><WorldFront /></AbsoluteFill></CamCtx.Provider></Sequence>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,20,.94) 0%, rgba(6,10,20,.6) 36%, rgba(6,10,20,0) 56%, rgba(6,10,20,0) 84%, rgba(6,10,20,.85) 100%)", zIndex: 60 }} />
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3, zIndex: 70 }}>AGENTOON<span style={{ color: K.low }}>.AI</span></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 140, textAlign: "center", fontFamily: sans, fontWeight: 900, zIndex: 70 }}>
      <div style={{ fontSize: 132, lineHeight: 1, whiteSpace: "nowrap", color: K.panic, letterSpacing: 2, textShadow: "0 8px 0 rgba(0,0,0,.55)" }}>NO INTERNET?</div>
      <div style={{ marginTop: 14, whiteSpace: "nowrap", fontSize: 88, color: K.white, letterSpacing: 4, textShadow: "0 6px 0 rgba(0,0,0,.55)" }}>5 APPS YOU NEED</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 20, zIndex: 70 }}>{(Object.keys(APPC) as AppId[]).map((id) => <AppTile key={id} id={id} s={150} />)}</div>
    <div style={{ position: "absolute", left: 600, top: 690, zIndex: 70 }}><PhoneBody f={0} arcs={0} lost={1} tiles={0} rotY={-24} w={300} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4, zIndex: 70 }}>SAVE THIS BEFORE YOU NEED IT</div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 17, color: "rgba(242,245,255,.65)", zIndex: 70 }}>Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production</div>
  </AbsoluteFill>);
