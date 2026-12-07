import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2, Walk, walkDistance, Pose2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep37-timeline.json";
import { K, sans, mono } from "../ep36/tokens";
import { E, pr, easeOut, clamp, FRAMES, LINES, WORDS, SK, SCENES, ACT, Card, Tag } from "./fx37";
import { Founder, Napkin } from "./scenesA";
import { Ponytail, Mem, Design } from "./scenesB";

/** Episode 37 (Style 2 · "Skill Universe"): 5 CLAUDE CODE SKILLS EVERY BEGINNER SHOULD KNOW. PREVIEW. Engines: Blender 5.3 (3D skill cards), Remotion (everything else). */
export const EP37_FRAMES = FRAMES;
const LA = TL.lipA as { fps: number; a: number[] };
const END = 2336, HOOK_END = 195;
const SCENE_COMP: Record<string, React.FC<{ t: number; S: number }>> = { founder: Founder, napkin: Napkin, ponytail: Ponytail, mem: Mem, design: Design };
const SCOL = ["#32FF8A", ...SK.map((s) => s.color), "#32FF8A"];
const sceneOf = (f: number) => SCENES.find((s) => f >= s.a && f < s.b) ?? SCENES[SCENES.length - 1];

/* ---------- background ---------- */
const Bg: React.FC = () => {
  const f = useCurrentFrame(); const si = SCENES.findIndex((s) => f >= s.a && f < s.b); const col = SCOL[Math.max(0, si)];
  return (<AbsoluteFill style={{ background: "#070a0d" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${K.line}aa 2px, transparent 2px)`, backgroundSize: "64px 64px", backgroundPosition: `${(f * 0.3) % 64}px ${(f * 0.18) % 64}px`, maskImage: "radial-gradient(ellipse at 50% 45%, #000 15%, transparent 75%)" }} />
    <div style={{ position: "absolute", left: -250, top: 500, width: 1580, height: 1000, background: `radial-gradient(ellipse at 50% 50%, ${col}30, transparent 62%)` }} />
    <div style={{ position: "absolute", left: 480, top: 1360, width: 800, height: 600, background: `radial-gradient(ellipse, ${K.orange}2a, transparent 66%)` }} />
    {Array.from({ length: 18 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 151 + f * (0.3 + (i % 5) * 0.09)) % 1100 - 10, top: ((i * 331 + 100) % 1900) - ((f * (0.3 + (i % 4) * 0.1)) % 100), width: 5, height: 5, borderRadius: 3, background: col, opacity: 0.2 }} />)}
  </AbsoluteFill>);
};

/* ---------- captions ---------- */
type Ch = { s: number; e: number; ws: { w: string; s: number; e: number }[] };
const CHUNKS: Ch[] = (() => {
  const out: Ch[] = [];
  LINES.forEach((l) => { const ws = WORDS.filter((w) => w.line === l.id); let cur: typeof ws = [];
    ws.forEach((w, i) => { cur.push(w); const brk = /[,.:;?!]$/.test(w.w) && cur.length >= 2; if (cur.length >= 4 || brk || i === ws.length - 1) { out.push({ s: cur[0].s, e: 0, ws: cur }); cur = []; } }); });
  out.forEach((c, i) => { c.e = i + 1 < out.length ? Math.min(out[i + 1].s, c.ws[c.ws.length - 1].e + 18) : c.ws[c.ws.length - 1].e + 18; });
  return out;
})();
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const c = CHUNKS.find((x) => f >= x.s - 1 && f < x.e); if (!c) return null;
  const k = easeOut((f - c.s + 1) / 7); const col = SCOL[Math.max(0, SCENES.findIndex((s) => f >= s.a && f < s.b))];
  return (<div style={{ position: "absolute", left: 14, right: 14, top: 140, height: 190, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
    <div style={{ textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 72, lineHeight: 1.04, letterSpacing: 1, textTransform: "uppercase", textShadow: "0 6px 0 rgba(0,0,0,.65), 0 0 30px rgba(0,0,0,.6)" }}>
      {c.ws.map((w, i) => { const on = f >= w.s && f <= w.e + 4; const past = f > w.e + 4; return <span key={i} style={{ color: on ? col : past ? K.white : "rgba(242,247,245,.55)", display: "inline-block", marginRight: 22, transform: on ? "scale(1.08)" : "none", textShadow: on ? `0 6px 0 rgba(0,0,0,.65), 0 0 40px ${col}aa` : undefined }}>{w.w}</span>; })}
    </div></div>);
};

/* ---------- progress strip 01/05 .. 05/05 ---------- */
const SX = (i: number) => 150 + i * 195;
const Strip: React.FC = () => {
  const f = useCurrentFrame(); if (f < 168) return null; const k = easeOut((f - 168) / 14); const si = SCENES.findIndex((s) => f >= s.a && f < s.b); const cur = clamp(si, 0, 6); const allOn = f >= END + 30;
  return (<div style={{ position: "absolute", left: 0, top: 338, width: 1080, height: 100, zIndex: 40, opacity: k }}>
    <div style={{ position: "absolute", left: SX(0), top: 46, width: SX(4) - SX(0), height: 6, borderRadius: 3, background: K.line }} />
    <div style={{ position: "absolute", left: SX(0), top: 46, width: (SX(4) - SX(0)) * clamp((ACT.filter((a) => f >= a).length - 1 + (si >= 1 && si <= 5 ? clamp((f - SCENES[si].a) / (SCENES[si].b - SCENES[si].a)) : 1)) / 4), height: 6, borderRadius: 3, background: K.green, boxShadow: `0 0 18px ${K.green}` }} />
    {SK.map((s, i) => { const on = f >= ACT[i]; const active = cur === i + 1; const pop = on ? 1 + 0.25 * Math.max(0, 1 - (f - ACT[i]) / 16) : 1;
      return (<div key={s.id} style={{ position: "absolute", left: SX(i) - 40, top: 0, width: 80, transform: `scale(${(active ? 1.18 : 1) * pop})`, opacity: on ? 1 : 0.5 }}>
        <div style={{ filter: on ? `drop-shadow(0 0 16px ${s.color})` : "grayscale(1)" }}><Card id={s.id} w={80} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 30, color: "#08110c", mixBlendMode: "normal" }}>{i + 1}</div></div>); })}
    <div style={{ position: "absolute", left: 40, top: 56, fontFamily: sans, fontWeight: 900, fontSize: 38, color: SCOL[cur], textShadow: `0 0 20px ${SCOL[cur]}77`, display: "none" }}>{allOn ? "05/05" : ""}</div>
    <div style={{ position: "absolute", right: 30, top: 6, fontFamily: sans, fontWeight: 900, fontSize: 40, color: SCOL[cur], textShadow: `0 0 20px ${SCOL[cur]}77` }}>{allOn ? "05/05" : si >= 1 && si <= 5 ? `${String(si).padStart(2, "0")}/05` : "05/05"}</div>
  </div>);
};

/* ---------- hook: overload -> filter -> five ---------- */
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const NDIM = 38; const FIVE_X = [90, 270, 450, 630, 810];
const Hook: React.FC = () => {
  const f = useCurrentFrame(); if (f > 205) return null; const out = pr(f, 186, 200);
  const beam = clamp((f - 62) / 38); const beamY = 380 + beam * 1060;
  const toStrip = E((f - 150) / 36);
  return (<div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, opacity: 1 - out, perspective: 1300 }}>
    {Array.from({ length: NDIM }).map((_, i) => {
      const x0 = rnd(i, 1) * 960 - 20, y0 = 400 + rnd(i, 2) * 1050, w = 110 + rnd(i, 3) * 120; const z = rnd(i, 4);
      const gone = f > 62 && beamY > y0 ? clamp((beamY - y0) / 60) : 0; if (gone >= 1) return null;
      const dx = Math.sin(f / (40 + z * 40) + i) * 24, dy = Math.cos(f / (50 + z * 30) + i * 2) * 20;
      return (<div key={i} style={{ position: "absolute", left: x0 + dx, top: y0 + dy, width: w, opacity: (0.22 + z * 0.45) * (1 - gone) * (0.5 + 0.5 * easeOut((f - i * 0.8) / 10)), filter: `blur(${gone * 8 + (1 - z) * 1.5}px)`, transform: `rotateY(${Math.sin(f / 30 + i) * 40}deg) rotateX(${Math.cos(f / 36 + i) * 24}deg) rotateZ(${(rnd(i, 5) - 0.5) * 30}deg) scale(${1 - gone * 0.5})` }}><Card id="dim" w={w} /></div>);
    })}
    {/* result chip in the first seconds: a real measured result */}
    <div style={{ position: "absolute", left: 90, right: 90, top: 372, textAlign: "center", opacity: pr(f, 8, 18) * (1 - pr(f, 88, 100)), transform: `translateY(${(1 - pr(f, 8, 22)) * -30}px)` }}>
      <div style={{ display: "inline-block", padding: "12px 24px", borderRadius: 16, background: "rgba(5,9,13,.92)", border: `2px solid ${K.green}`, boxShadow: `0 0 50px ${K.green}55` }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.mut, letterSpacing: 2 }}>OUR REAL RUN · SAME TASK · 8/8 CHECKS PASS</div>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: K.white }}>59 <span style={{ color: K.red }}>→</span> <span style={{ color: K.green }}>{Math.round(59 - 10 * E((f - 24) / 30))}</span> lines</div></div></div>
    {/* filter beam */}
    {f > 60 && f < 108 ? <div style={{ position: "absolute", left: 0, right: 0, top: beamY - 3, height: 6, background: K.green, boxShadow: `0 0 40px 10px ${K.green}88`, opacity: 0.9 }} /> : null}
    {/* five selected cards */}
    {SK.map((s, i) => {
      const x0 = 80 + rnd(i, 9) * 800, y0 = 520 + rnd(i, 8) * 500; const g = E((f - 96) / 30); const rowX = FIVE_X[i], rowY = 1080;
      const sx = SX(i) - 40, sy = 342; const x = (x0 + (rowX - x0) * g) * (1 - toStrip) + sx * toStrip; const y = (y0 + (rowY - y0) * g) * (1 - toStrip) + sy * toStrip;
      const w = (130 + (170 - 130) * g) * (1 - toStrip) + 80 * toStrip; const wob = f < 96 ? Math.sin(f / 22 + i) * 14 : 0;
      return (<div key={s.id} style={{ position: "absolute", left: x, top: y + wob, width: w, transform: `rotateY(${f < 96 ? Math.sin(f / 26 + i) * 30 : Math.sin(f / 30 + i) * 14}deg)`, filter: `drop-shadow(0 0 ${14 + 14 * g}px ${s.color})`, zIndex: 3 }}><Card id={s.id} w={w} />
        <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.25, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: w * 0.3, color: "#08110c" }}>{i + 1}</div></div>);
    })}
    {/* 3D five + title */}
    {f > 104 ? <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", opacity: 1 - toStrip, transform: `translateY(${-toStrip * 20}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 470, lineHeight: 0.9, color: K.green, display: "inline-block", transform: `rotateY(${Math.sin((f - 104) / 20) * 22}deg) scale(${0.6 + 0.4 * easeOut((f - 104) / 12)})`, textShadow: Array.from({ length: 12 }).map((_, d) => `${d * 1.4}px ${d * 1.8}px 0 #0b7a3c`).join(",") + `, 0 0 90px ${K.green}aa` }}>5</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 76, color: K.white, letterSpacing: 2, opacity: pr(f, 120, 132) }}>CLAUDE CODE SKILLS</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 60, color: K.orange, letterSpacing: 6, opacity: pr(f, 134, 146) }}>START HERE</div></div> : null}
  </div>);
};

/* ---------- stage ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  return (<div style={{ position: "absolute", left: 40, top: 450, width: 1000, height: 950, zIndex: 30 }}>
    {SCENES.filter((s) => SCENE_COMP[s.id]).map((s) => {
      if (f < s.a - 1 || f > s.b + 12) return null; const C = SCENE_COMP[s.id];
      const t = f - s.a; const enter = easeOut(t / 14); const ex = pr(f, s.b - 2, s.b + 10);
      return (<div key={s.id} style={{ position: "absolute", inset: 0, opacity: enter * (1 - ex), transform: `translateX(${(1 - enter) * 200 - ex * 160}px) rotateY(${(1 - enter) * -14 + ex * 10}deg)`, filter: `blur(${(1 - enter) * 10 + ex * 8}px)` }}><C t={t} S={s.a} /></div>);
    })}</div>);
};

/* ---------- characters ---------- */
const RW = 290, RX = 250, FEET = 1800;
const WALK: Walk = { from: 6, to: 70, ramp: 14, amp: 24, stepsPerSec: 1.9 }; const TOTAL = walkDistance(70, WALK, 30);
const GESTS: Gest2[] = (() => { const g: Gest2[] = []; let alt = 0;
  LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 8) { const len = Math.min(l.ef - t, 40 + (alt % 3) * 10); g.push({ type: (["explain", "both", "present"] as const)[alt % 3], from: t, to: t + len, hand: alt % 2 ? "L" : "R" }); t += len + 6; alt++; } });
  ACT.forEach((a) => g.push({ type: "point", from: a - 6, to: a + 50, hand: "R", angle: -64 })); return g; })();
const Robot: React.FC = () => {
  const f = useCurrentFrame(); if (f >= FRAMES) return null;
  const speaking: [number, number][] = LINES.map((l) => [l.sf, l.ef + 4]);
  const gs = GESTS.filter((g) => (g.type === "point" || !ACT.some((a) => g.from < a + 50 && g.to > a - 6)) && !(g.from < 70 && g.type !== "both"));
  const p = pose2(f, { lip: LA, speaking, gestures: gs, walks: [WALK], seed: 37 });
  const x = RX - (TOTAL - walkDistance(f, WALK, 30)) * RW / 200;
  p.lean = (p.lean ?? 0) + 1.8 * Math.sin(f / 13); p.head = (p.head ?? 0) + 2.2 * Math.sin(f / 10 + 1); p.bob = (p.bob ?? 0) + 1.2 * Math.sin(f / 7);
  if (f >= 14 && f < 64) { p.mouth = "worry"; p.armL = 120 + 6 * Math.sin(f / 2); p.armR = -(120 + 6 * Math.sin(f / 2 + 2)); p.extL = p.extR = 1.1; p.lookX = 8; }
  else if (f >= 100 && f < 130) { p.happy = true; p.mouth = "big"; }
  if (f > END + 40) p.happy = true;
  return (<div style={{ position: "absolute", left: x - RW / 2, top: FEET - RW * 1.4 * (272 / 280), zIndex: 50 }}><Robot2 pose={p as Pose2} width={RW} shadow rim /></div>);
};
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, TALK_none: 30 };
const CS = 330, CX = 815;
const Acc: React.FC<{ id: string; c: string }> = ({ id, c }) => {
  const s: React.CSSProperties = { stroke: c, strokeWidth: 5, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" };
  return (<svg width={130} height={110} viewBox="0 0 130 110" style={{ overflow: "visible", filter: `drop-shadow(0 0 12px ${c}99)` }}>
    {id === "founder" ? <g><circle cx={65} cy={48} r={26} {...s} fill={`${c}33`} /><path d="M54 76h22M58 86h14" {...s} /><path d="M65 10v-8M30 24l-6-6M100 24l6-6" {...s} /></g> : null}
    {id === "founder2" ? <g><path d="M20 70h90M40 70c0-30 50-30 50 0" {...s} fill={`${c}33`} /><path d="M10 78h110" {...s} /></g> : null}
    {id === "napkin" ? <g><rect x={32} y={12} width={66} height={84} rx={6} {...s} fill={`${c}22`} /><path d="M46 36h38M46 52h38M46 68h24" {...s} /></g> : null}
    {id === "ponytail" ? <g><path d="M44 28L18 55l26 27M86 28l26 27-26 27M72 18L58 92" {...s} /></g> : null}
    {id === "mem" ? <g><rect x={20} y={30} width={50} height={36} rx={6} {...s} fill={`${c}22`} /><rect x={44} y={48} width={50} height={36} rx={6} {...s} fill={`${c}33`} /><rect x={68} y={66} width={50} height={36} rx={6} {...s} fill={`${c}44`} /></g> : null}
    {id === "design" ? <g><path d="M65 12C30 12 12 40 20 66c6 22 30 30 40 18 6-8-4-16 6-22 10-6 40 6 46-14C120 28 98 12 65 12z" {...s} fill={`${c}22`} /><circle cx={40} cy={42} r={6} fill={c} /><circle cx={68} cy={30} r={6} fill="#32FF8A" /><circle cx={92} cy={44} r={6} fill="#FFC857" /></g> : null}
  </svg>);
};
const Claude: React.FC = () => {
  const f = useCurrentFrame(); if (f >= FRAMES) return null;
  const loop = (tag: string, k: number) => ({ tag, idx: ((Math.floor(k) % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] });
  const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, Math.floor(k))) });
  let c = loop("LISTEN_none", f); let x = CX; const walkIn = clamp((f - 24) / 56);
  if (f < 80) { x = CX + (1 - E(walkIn)) * 520; c = f < 24 ? loop("IDLE_none", f) : loop("WALK_none", f); }
  else { const hit = ACT.findIndex((a) => f >= a - 30 && f < a + 36);
    if (hit >= 0) { const a = ACT[hit]; c = f < a ? once("POINT_none", (f - (a - 30)) * 1.1) : once("CELEBRATE_none", f - a); }
    else if (f >= END + 30) c = once("CELEBRATE_none", (f - END - 30) % 32);
    else c = (Math.floor(f / 120) % 2) ? loop("LISTEN_none", f) : loop("LOOK_none", f); }
  const si = SCENES.findIndex((s) => f >= s.a && f < s.b); const sk = si >= 1 && si <= 5 ? SK[si - 1] : null;
  const accId = sk ? (sk.id === "founder" && Math.floor(f / 90) % 2 ? "founder2" : sk.id) : "";
  return (<div style={{ position: "absolute", left: x - CS / 2, top: FEET - 0.81 * CS, width: CS, height: CS, transform: `scale(${1 + Math.sin(f / 18) * 0.012})`, transformOrigin: "50% 81%", zIndex: 51 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.45)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: CS, height: CS, display: "block" }} />
    {sk ? <div style={{ position: "absolute", left: CS * 0.5 - 65, top: -34 + Math.sin(f / 12) * 6, transform: `scale(${easeOut((f - SCENES[si].a) / 10)})` }}><Acc id={accId} c={sk.color} /></div> : null}</div>);
};

/* ---------- end recap + logo ---------- */
const ROWS = [["FOUNDER SKILL", "Business decisions"], ["NAPKIN", "Lessons and corrections"], ["PONYTAIL", "Simpler development"], ["CLAUDE-MEM", "Project continuity"], ["AWESOME DESIGN MD", "Design direction"]];
const End: React.FC = () => {
  const f = useCurrentFrame(); const t = f - END; if (t < -2) return null; const k = easeOut(t / 14);
  return (<AbsoluteFill style={{ zIndex: 35, opacity: k, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 40, top: 450, width: 1000, height: 880 }}>
      <div style={{ position: "absolute", left: 60, top: 40, width: 6, height: 640, background: K.line, borderRadius: 3 }} />
      {ROWS.map((r, i) => { const a = easeOut((t - 8 - i * 8) / 12); const c = SK[i].color; const pk = (t * 0.02 + i * 0.2) % 1;
        return (<div key={i} style={{ position: "absolute", left: 0, top: i * 126, width: 1000, opacity: a, transform: `translateX(${(1 - a) * -120}px)`, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ filter: `drop-shadow(0 0 16px ${c})` }}><Card id={SK[i].id} w={84} /></div>
          <div style={{ flex: 1, padding: "10px 22px", borderRadius: 16, border: `2px solid ${c}`, background: "rgba(0,0,0,.6)" }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 38, color: c, letterSpacing: 1 }}>{r[0]}</span><span style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, color: K.white }}> — {r[1]}</span></div>
          <div style={{ position: "absolute", left: 960, top: 52, width: 24, height: 12, borderRadius: 6, background: c, boxShadow: `0 0 14px ${c}`, opacity: pk < 0.5 ? 1 : 0, transform: `translateX(${-pk * 100}px)` }} /></div>); })}
      <div style={{ position: "absolute", left: 0, top: 650, width: 1000, textAlign: "center", opacity: pr(t, 54, 66) }}>
        <div style={{ display: "inline-block", padding: "14px 34px", borderRadius: 18, background: "#0b1218", border: `2px solid ${K.green}`, fontFamily: mono, fontWeight: 800, fontSize: 40, color: K.green, boxShadow: `0 0 40px ${K.green}55` }}>{">_ CLAUDE CODE"}</div></div>
      <div style={{ position: "absolute", left: 0, top: 740, width: 1000, textAlign: "center", fontFamily: sans, fontWeight: 900, opacity: pr(t, 120, 134) }}>
        <div style={{ fontSize: 62, color: K.white, letterSpacing: 2 }}>BUILD SMARTER WITH <span style={{ color: K.green }}>CLAUDE CODE</span></div>
        <div style={{ fontSize: 44, color: K.orange, letterSpacing: 6, marginTop: 6 }}>SAVE • LEARN • FOLLOW</div>
        <div style={{ fontSize: 54, color: K.white, letterSpacing: 3, marginTop: 8 }}>@AGENTOON.AI</div></div></div>
    {t > 214 ? <AbsoluteFill style={{ background: `rgba(5,8,11,${0.82 * pr(t, 214, 226)})`, zIndex: 5 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: sans, fontWeight: 900, letterSpacing: 2, opacity: pr(t, 218, 236), transform: `scale(${0.85 + 0.15 * easeOut((t - 218) / 16)})` }}>
        <span style={{ fontSize: 150, color: "#fff" }}>agentoon</span><span style={{ fontSize: 150, color: "#60CDFF" }}>.ai</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontFamily: mono, fontWeight: 800, fontSize: 30, color: K.mut, letterSpacing: 3, opacity: pr(t, 232, 246) }}>REAL AI TOOLS • SKILLS • AUTOMATION</div></AbsoluteFill> : null}
  </AbsoluteFill>);
};

export const Ep37: React.FC = () => (
  <AbsoluteFill style={{ background: "#070a0d", fontFamily: sans }}>
    <Audio src={staticFile("audio/ep37-mix.wav")} />
    <Bg />
    <div style={{ position: "absolute", left: 44, top: 74, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 4, zIndex: 61 }}>AGENTOON<span style={{ color: K.green }}>.AI</span></div>
    <Caps />
    <Hook />
    <Strip />
    <Stage />
    <End />
    <Robot />
    <Claude />
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 44, textAlign: "center", fontWeight: 700, fontSize: 17, color: "rgba(242,247,245,.5)", zIndex: 52 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>
);
void SCOL; void sceneOf; void Tag;
