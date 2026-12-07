import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2, Walk, walkDistance, NEUTRAL2, Pose2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep36r-timeline.json";
import { K, sans, mono, TOOLS } from "./tokens";
import { E, pr, easeOut, FRAMES, LINES, WORDS, ACC, clamp, Rec, Tag } from "./fx36r";
import { Hook, Playwright, OmniRoute, Headroom, Humanizer, Marketing, Recap } from "./scenes36r";

/** Episode 36 (Style 2 · "Upgrade Bay"): 5 TOOLS EVERY CLAUDE CODE USER SHOULD KNOW. PREVIEW. Engines: Blender 5.3 (rack modules), Remotion (everything else). */
export const EP36R_FRAMES = FRAMES;
const LA = TL.lipA as { fps: number; a: number[] };

type Sc = { id: string; a: number; b: number; tool: number; C: React.FC<{ t: number; S: number }> };
const SC: Sc[] = [
  { id: "hook", a: 0, b: 172, tool: 0, C: Hook },
  { id: "pw", a: 172, b: 574, tool: 1, C: Playwright },
  { id: "om", a: 574, b: 948, tool: 2, C: OmniRoute },
  { id: "hr", a: 948, b: 1426, tool: 3, C: Headroom },
  { id: "hu", a: 1426, b: 1820, tool: 4, C: Humanizer },
  { id: "mk", a: 1820, b: 2220, tool: 5, C: Marketing },
  { id: "recap", a: 2220, b: 2430, tool: 6, C: Recap },
];
const ACT = [179, 581, 954, 1432, 1826]; // module red→green (just after each "power" SFX)
const END = 2430;
const TCOL = ["#32FF8A", ACC.playwright, ACC.omniroute, ACC.headroom, ACC.humanizer, ACC.marketing, K.green];

/* ---------- background ---------- */
const Bg: React.FC = () => {
  const f = useCurrentFrame(); const cur = SC.find((s) => f >= s.a && f < s.b) ?? SC[SC.length - 1]; const col = TCOL[cur.tool];
  return (<AbsoluteFill style={{ background: K.bg }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${K.line}66 1px, transparent 1px), linear-gradient(90deg, ${K.line}66 1px, transparent 1px)`, backgroundSize: "72px 72px", backgroundPosition: `${(f * 0.35) % 72}px ${(f * 0.2) % 72}px`, maskImage: "radial-gradient(ellipse at 50% 45%, #000 20%, transparent 78%)" }} />
    <div style={{ position: "absolute", left: -250, top: 520, width: 1580, height: 980, background: `radial-gradient(ellipse at 50% 50%, ${col}2e, transparent 62%)` }} />
    <div style={{ position: "absolute", left: 500, top: 1380, width: 800, height: 600, background: `radial-gradient(ellipse, ${K.orange}2a, transparent 66%)` }} />
    {Array.from({ length: 22 }).map((_, i) => { const x = (i * 137.5 + f * (0.25 + (i % 5) * 0.08)) % 1120 - 20; const y = ((i * 311 + 90) % 1900) - ((f * (0.3 + (i % 4) * 0.12)) % 120); return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: 4, background: col, opacity: 0.18 + (i % 4) * 0.06 }} />; })}
  </AbsoluteFill>);
};

/* ---------- captions (word highlight, top) ---------- */
type Ch = { s: number; e: number; ws: { w: string; s: number; e: number }[] };
const CHUNKS: Ch[] = (() => {
  const out: Ch[] = [];
  LINES.forEach((l) => {
    const ws = WORDS.filter((w) => w.line === l.id); let cur: typeof ws = [];
    ws.forEach((w, i) => { cur.push(w); const brk = /[,.:;?!]$/.test(w.w) && cur.length >= 2; if (cur.length >= 4 || brk || i === ws.length - 1) { out.push({ s: cur[0].s, e: 0, ws: cur }); cur = []; } });
  });
  out.forEach((c, i) => { c.e = i + 1 < out.length ? Math.min(out[i + 1].s, c.ws[c.ws.length - 1].e + 18) : c.ws[c.ws.length - 1].e + 18; });
  return out;
})();
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const c = CHUNKS.find((x) => f >= x.s - 1 && f < x.e); if (!c || f >= END) return null;
  const k = easeOut((f - c.s + 1) / 7);
  return (<div style={{ position: "absolute", left: 14, right: 14, top: 150, height: 190, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
    <div style={{ textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 72, lineHeight: 1.04, letterSpacing: 1, textTransform: "uppercase", WebkitTextStroke: "0px", textShadow: "0 6px 0 rgba(0,0,0,.65), 0 0 30px rgba(0,0,0,.6)" }}>
      {c.ws.map((w, i) => { const on = f >= w.s && f <= w.e + 4; const past = f > w.e + 4; return <React.Fragment key={i}>{i ? " " : ""}<span style={{ color: on ? K.green : past ? K.white : "rgba(242,247,245,.55)", display: "inline-block", marginRight: 22, transform: on ? "scale(1.08)" : "none", textShadow: on ? `0 6px 0 rgba(0,0,0,.65), 0 0 40px ${K.green}aa` : undefined }}>{w.w}</span></React.Fragment>; })}
    </div></div>);
};

/* ---------- rack of five modules ---------- */
const RACK_Y = 345, MW = 190;
const Rack: React.FC = () => {
  const f = useCurrentFrame(); const cur = SC.find((s) => f >= s.a && f < s.b) ?? SC[SC.length - 1];
  const sw = (f - cur.a);
  const allOn = f >= 2226; const hookPulse = f >= 241 && f < 285;
  return (<div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, zIndex: 40, pointerEvents: "none" }}>
    {TOOLS.map((T, i) => {
      const x = 40 + i * 196; const g = clamp((f - ACT[i]) / 10); const on = f >= ACT[i]; const active = cur.tool === i + 1;
      const pop = on ? 1 + 0.14 * Math.max(0, 1 - (f - ACT[i]) / 18) * Math.sin(Math.min(1, (f - ACT[i]) / 6) * Math.PI) : 1;
      const celeb = allOn ? 1 + 0.05 * Math.sin((f - 2226) / 5 + i) : 1;
      const flash = on ? Math.max(0, 1 - (f - ACT[i]) / 14) : 0;
      const hp = hookPulse ? 0.5 + 0.5 * Math.sin((f - 241) / 2.2 - i * 0.9) : 0;
      const acc = (ACC as any)[T.id];
      const enter = easeOut((f - 80 - i * 6) / 12); const bobY = Math.sin(f / 14 + i * 1.3) * 3;
      return (<div key={T.id} style={{ position: "absolute", left: x, top: RACK_Y + (1 - enter) * -60 + bobY, width: MW, opacity: enter, transform: `scale(${(active ? 1.06 : 1) * pop * celeb})`, transformOrigin: "50% 80%" }}>
        <div style={{ position: "absolute", left: "6%", right: "6%", top: "62%", bottom: "-4%", borderRadius: "50%", background: `radial-gradient(ellipse, ${on ? K.green : K.red}${on ? "66" : "33"}, transparent 70%)`, filter: "blur(18px)", opacity: 0.8 + hp * 0.5 }} />
        <Img src={staticFile(`ep36/modules/mod${i + 1}_red.png`)} style={{ width: MW, display: "block", position: "absolute", left: 0, top: 0, opacity: 1 - g, filter: `drop-shadow(0 0 ${12 + hp * 20}px ${K.red}88)` }} />
        <Img src={staticFile(`ep36/modules/mod${i + 1}_green.png`)} style={{ width: MW, display: "block", opacity: g, filter: `drop-shadow(0 0 ${22 + (active ? 14 : 0)}px ${K.green}77)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, #fff, transparent 60%)`, opacity: flash * 0.8, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: "50%", top: "34%", width: MW * 0.22, height: MW * 0.22, marginLeft: -MW * 0.11, borderRadius: T.logoKind === "author" ? "50%" : 12, background: "#fff", boxShadow: `0 0 20px ${on ? K.green : K.red}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.55 + 0.45 * g }}><Img src={staticFile(T.logo)} style={{ width: "86%", height: "86%", objectFit: "contain" }} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -4, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: on ? K.green : K.red }}>{String(i + 1).padStart(2, "0")}</div>
        {active ? <div style={{ position: "absolute", left: -6, right: -6, top: -6, bottom: 8, border: `3px solid ${acc}`, borderRadius: 18, opacity: 0.55 + 0.35 * Math.sin(f / 5) }} /> : null}
      </div>);
    })}
    {/* rail + traveling pulse carrier */}
    <div style={{ position: "absolute", left: 40, top: RACK_Y + 282, width: 1000, height: 6, borderRadius: 3, background: K.line, opacity: easeOut((f - 96) / 12) }} />
    {f > 100 && f % 90 < 24 ? <div style={{ position: "absolute", left: 40 + 1000 * E((f % 90) / 24) - 40, top: RACK_Y + 279, width: 80, height: 12, borderRadius: 6, background: `linear-gradient(90deg, transparent, #fff, transparent)`, opacity: 0.45 }} /> : null}
    <div style={{ position: "absolute", left: 40, top: RACK_Y + 282, width: 1000 * clamp(([0, 1, 2, 3, 4, 5].filter((i) => i === 0 || f >= ACT[i - 1]).length) / 5), height: 6, borderRadius: 3, background: K.green, boxShadow: `0 0 18px ${K.green}` }} />
    {sw >= 0 && sw < 20 ? <div style={{ position: "absolute", left: 40 + 1000 * E(sw / 20) - 60, top: RACK_Y + 272, width: 120, height: 26, borderRadius: 13, background: `linear-gradient(90deg, transparent, ${TCOL[cur.tool]}, transparent)`, filter: "blur(2px)", opacity: 0.95 }} /> : null}
    <div style={{ position: "absolute", left: 40, top: RACK_Y + 296, width: 1000, opacity: easeOut((f - 96) / 12), display: "flex", alignItems: "baseline", gap: 14, fontFamily: sans, fontWeight: 900 }}>
      <div style={{ fontSize: 44, color: TCOL[cur.tool], textShadow: `0 0 22px ${TCOL[cur.tool]}77` }}>{allOn ? "05/05" : `${String(Math.min(5, cur.tool)).padStart(2, "0")}/05`}</div>
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 21, color: K.mut, letterSpacing: 3 }}>{cur.tool === 0 ? "UPGRADE BAY · ALL OFFLINE" : allOn ? "UPGRADE BAY · ALL ONLINE" : `UPGRADE BAY · ${TOOLS[Math.min(4, cur.tool - 1)].name} ONLINE`}</div>
    </div>
  </div>);
};

/* ---------- stage with scene switching ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  return (<div style={{ position: "absolute", left: 40, top: 706, width: 1000, height: 700, zIndex: 30 }}>
    {SC.map((s) => {
      if (f < s.a - 1 || f > s.b + 12) return null;
      const t = f - s.a; const enter = easeOut(t / 14); const ex = pr(f, s.b - 2, s.b + 10);
      return (<div key={s.id} style={{ position: "absolute", inset: 0, opacity: enter * (1 - ex), transform: `translateX(${(1 - enter) * 180 - ex * 140}px)`, filter: `blur(${(1 - enter) * 10 + ex * 8}px)` }}><s.C t={t} S={s.a} /></div>);
    })}
  </div>);
};

/* ---------- characters ---------- */
const RW = 290, RX = 250, FEET = 1800;
const WALK: Walk = { from: 6, to: 70, ramp: 14, amp: 24, stepsPerSec: 1.9 };
const TOTAL = walkDistance(70, WALK, 30);
const AL = LINES;
const GESTS: Gest2[] = (() => {
  const g: Gest2[] = []; let alt = 0;
  AL.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 8) { const len = Math.min(l.ef - t, 40 + (alt % 3) * 10); const type = (["explain", "both", "present"] as const)[alt % 3]; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "L" : "R" }); t += len + 6; alt++; } });
  ACT.forEach((a) => g.push({ type: "point", from: a - 34, to: a + 40, hand: "R", angle: -64 }));
  g.push({ type: "both", from: 84, to: 160, hand: "R" });
  return g;
})();
const Robot: React.FC = () => {
  const f = useCurrentFrame();
  const speaking: [number, number][] = LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: GESTS.filter((g) => !(g.type !== "point" && ACT.some((a) => g.from < a + 40 && g.to > a - 34)) && !(g.from < 70 && g.type !== "both")), walks: [WALK], seed: 36 });
  const x = RX - (TOTAL - walkDistance(f, WALK, 30)) * RW / 200;
  if (f >= END) return null;
  const k = f; p.lean = (p.lean ?? 0) + 1.8 * Math.sin(k / 13); p.head = (p.head ?? 0) + 2.2 * Math.sin(k / 10 + 1); p.bob = (p.bob ?? 0) + 1.2 * Math.sin(k / 7);
  if (f >= 20 && f < 52) { p.mouth = "worry"; p.armL = 120 + 6 * Math.sin(f / 2); p.armR = -(120 + 6 * Math.sin(f / 2 + 2)); p.extL = p.extR = 1.1; p.lookX = 8; }
  else if (f >= 52 && f < 70) { p.happy = true; p.mouth = "big"; }
  if (f > 2226) p.happy = true;
  return (<div style={{ position: "absolute", left: x - RW / 2, top: FEET - RW * 1.4 * (272 / 280), zIndex: 50 }}><Robot2 pose={p as Pose2} width={RW} shadow rim /></div>);
};
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, WAVE_none: 48, POINT_none: 36, LOOK_none: 60, BOUNCE_none: 24, WALK_none: 36, CELEBRATE_none: 32, TALK_none: 30 };
const CS = 330, CX = 815;
const Claude: React.FC = () => {
  const f = useCurrentFrame(); if (f >= END) return null;
  const loop = (tag: string, k: number) => ({ tag, idx: ((Math.floor(k) % CLIP_N[tag]) + CLIP_N[tag]) % CLIP_N[tag] });
  const once = (tag: string, k: number) => ({ tag, idx: Math.max(0, Math.min(CLIP_N[tag] - 1, Math.floor(k))) });
  let c = loop("LISTEN_none", f); let x = CX;
  const walkIn = clamp((f - 24) / 56);
  if (f < 80) { x = CX + (1 - E(walkIn)) * 520; c = f < 24 ? loop("IDLE_none", f) : loop("WALK_none", f); }
  else {
    const hit = ACT.findIndex((a) => f >= a - 38 && f < a + 36);
    if (hit >= 0) { const a = ACT[hit]; c = f < a ? once("POINT_none", (f - (a - 38)) * 1.1) : once("CELEBRATE_none", f - a); }
    else if (f >= 2226 && f < 2420) c = once("CELEBRATE_none", f - 2226);
    else c = (Math.floor(f / 120) % 2) ? loop("LISTEN_none", f) : loop("LOOK_none", f);
  }
  const bob = Math.sin(f / 18) * 0.012;
  return (<div style={{ position: "absolute", left: x - CS / 2, top: FEET - 0.81 * CS, width: CS, height: CS, transform: `scale(${1 + bob})`, transformOrigin: "50% 81%", zIndex: 51 }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", top: "76%", height: "9%", borderRadius: "50%", background: "rgba(0,0,0,.45)", filter: "blur(6px)", zIndex: -1 }} />
    <Img src={staticFile(`ep34/claude/${c.tag}/${String(c.idx).padStart(3, "0")}.png`)} style={{ width: CS, height: CS, display: "block" }} /></div>);
};

/* ---------- end card ---------- */
const HookFull: React.FC = () => {
  const f = useCurrentFrame(); if (f > 90) return null;
  const k = easeOut(f / 10), o = pr(f, 66, 86);
  const fixed = f >= 54;
  const click = f >= 21; const err = f >= 24 && f < 44; const diff = f >= 44 && f < 56;
  return (<div style={{ position: "absolute", left: 0, top: 330, width: 1080, height: 1030, zIndex: 45, opacity: k * (1 - o), transform: `translateX(${-o * 140}px) scale(${0.9 + 0.1 * k})`, filter: `blur(${o * 8}px)` }}>
    <div style={{ position: "absolute", left: 260, top: 20, width: 560, height: 996, borderRadius: 28, overflow: "hidden", border: `5px solid ${fixed ? K.green : K.red}`, boxShadow: `0 0 80px ${fixed ? K.green : K.red}66`, background: "#05080b" }}>
      {!fixed ? <Sequence from={0} layout="none"><Rec src="ep36/rec/site_bugged.mp4" w={560} h={996} style={{ objectPosition: "top" }} rate={1} /></Sequence> : <Sequence from={54} layout="none"><Rec src="ep36/rec/site_fixed.mp4" w={560} h={996} /></Sequence>}
      <div style={{ position: "absolute", left: 14, bottom: 14 }}><Tag color={fixed ? K.green : K.red}>{fixed ? "AFTER · FIXED" : "LOCAL TEST APP · BEFORE"}</Tag></div>
      {click && !fixed ? <div style={{ position: "absolute", left: 255, top: 22, width: 90, height: 56, borderRadius: 12, border: `4px solid ${K.amber}`, opacity: Math.max(0, 1 - (f - 21) / 16) }} /> : null}
    </div>
    {err ? <div style={{ position: "absolute", left: 150, right: 150, top: 300, padding: 22, borderRadius: 18, background: "rgba(24,6,9,.96)", border: `3px solid ${K.red}`, boxShadow: `0 0 70px ${K.red}77`, transform: `translateX(${Math.sin(f * 2.6) * 8 * Math.max(0, 1 - (f - 24) / 14)}px) scale(${0.85 + 0.15 * easeOut((f - 24) / 5)})` }}>
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.red, letterSpacing: 2 }}>CONSOLE · ERROR</div>
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 31, color: "#ff9aa2", lineHeight: 1.25, marginTop: 6 }}>TypeError: Cannot read properties of null (reading ‘classList’)</div></div> : null}
    {diff ? <div style={{ position: "absolute", left: 120, right: 120, top: 330, borderRadius: 16, overflow: "hidden", border: `2px solid ${K.line}`, fontFamily: mono, fontWeight: 800, fontSize: 25, transform: `scale(${0.9 + 0.1 * easeOut((f - 44) / 5)})` }}>
      <div style={{ padding: "16px", background: "#2a0c10", color: "#ff9aa2" }}>- id="panel-pricing<span style={{ background: K.red, color: "#000" }}>-plan</span>"</div>
      <div style={{ padding: "16px", background: "#0b2a18", color: "#8dffbd" }}>+ id="panel-pricing"</div></div> : null}
    {fixed ? <div style={{ position: "absolute", left: 190, right: 190, top: 820, textAlign: "center", padding: "14px 10px", borderRadius: 16, background: K.green, color: "#05080b", fontFamily: sans, fontWeight: 900, fontSize: 46, letterSpacing: 2, transform: `scale(${0.8 + 0.2 * easeOut((f - 56) / 6)})`, boxShadow: `0 0 60px ${K.green}` }}>✓ RETEST PASSED</div> : null}
  </div>);
};
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const t = f - END; if (t < -2) return null;
  const k = easeOut(t / 14);
  const pose = pose2(f, { lip: LA, speaking: [], gestures: [{ type: "invite", from: END + 20, to: END + 120, hand: "R" }], walks: [], seed: 9 }) as Pose2;
  pose.happy = true;
  return (<AbsoluteFill style={{ zIndex: 80, opacity: k, background: `radial-gradient(ellipse at 50% 35%, #0e2418, ${K.bg} 70%)` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", gap: 6 }}>
      {TOOLS.map((T, i) => { const kk = easeOut((t - 6 - i * 5) / 12); return <Img key={T.id} src={staticFile(`ep36/modules/mod${i + 1}_green.png`)} style={{ width: 190, opacity: kk, transform: `translateY(${(1 - kk) * 60}px) scale(${1 + 0.04 * Math.sin(t / 6 + i)})`, filter: `drop-shadow(0 0 26px ${K.green}77)`, marginLeft: i ? -34 : 0 }} />; })}
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 560, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, opacity: pr(t, 22, 36), transform: `translateY(${(1 - pr(t, 22, 36)) * 40}px)` }}>
      <div style={{ fontSize: 86, lineHeight: 1.02, letterSpacing: 2 }}>5 TOOLS.</div>
      <div style={{ fontSize: 86, lineHeight: 1.02, letterSpacing: 2, color: K.green, textShadow: `0 0 46px ${K.green}88` }}>ONE POWERFUL WORKFLOW.</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", gap: 20, opacity: pr(t, 40, 54) }}>
      <div style={{ padding: "12px 30px", borderRadius: 16, background: K.green, color: "#05080b", fontFamily: sans, fontWeight: 900, fontSize: 46, letterSpacing: 2 }}>SAVE THIS VIDEO</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 968, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 54, color: K.white, letterSpacing: 3, opacity: pr(t, 52, 66) }}>FOLLOW <span style={{ color: K.orange }}>@AGENTOON.AI</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", fontFamily: sans, fontWeight: 900, letterSpacing: 2, opacity: pr(t, 64, 78) }}>
      <span style={{ fontSize: 78, color: "#fff" }}>agentoon</span><span style={{ fontSize: 78, color: "#60CDFF" }}>.ai</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1196, textAlign: "center", fontFamily: mono, fontWeight: 800, fontSize: 28, color: K.mut, letterSpacing: 3, opacity: pr(t, 74, 88) }}>REAL AI TOOLS • SKILLS • AUTOMATION</div>
    <div style={{ position: "absolute", left: 360, top: 1330 }}><Robot2 pose={pose} width={360} shadow rim /></div>
    <Img src={staticFile(`ep34/claude/WAVE_none/${String(Math.max(0, Math.floor(t * 0.9)) % 48).padStart(3, "0")}.png`)} style={{ position: "absolute", left: 40, top: 1400, width: 330 }} />
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 18, color: "rgba(242,247,245,.55)" }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
  </AbsoluteFill>);
};

export const Ep36R: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg, fontFamily: sans }}>
    <Audio src={staticFile("audio/ep36r-mix.wav")} />
    <Bg />
    <div style={{ position: "absolute", left: 44, top: 74, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 4, zIndex: 61 }}>AGENTOON<span style={{ color: K.green }}>.AI</span></div>
    <Caps />
    <HookFull />
    <Rack />
    <Stage />
    <Robot />
    <Claude />
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 44, textAlign: "center", fontWeight: 700, fontSize: 17, color: "rgba(242,247,245,.5)", zIndex: 52 }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
    <EndCard />
  </AbsoluteFill>
);
void NEUTRAL2; void Sequence;
