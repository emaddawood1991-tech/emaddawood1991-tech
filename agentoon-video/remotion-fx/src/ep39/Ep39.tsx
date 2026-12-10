import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, E, EO, FPS, FRAMES, LINES, WORDS, SC, SceneId, clamp, lerp, mono, sans, serif, pr, sceneAt, WA, WF, LN, Tag } from "./kit";
import { World, NODE, NodeId, Grow } from "./world";
import { RobotActor, Cmd, ramp, robotX, Pt } from "./actor";
import { walkDistance, Walk } from "../fx/RobotRig2";
import { Card, Label, GoogleProfileCard, SearchCard, AIDiagram, PhoneMap, Browser, YelpCard, BbbCard, NapCards, Brand } from "./cards";

/** STYLE 2 · EPISODE 39 (repo) — "Google Alone Is Not Enough: 4 Business Discovery Platforms". PREVIEW.
 *  Engine: Remotion. Original Agentoon.ai robot (full body, articulated hands). Hero technique: digital roots that grow from the storefront to each platform on its narrated word.
 *  Everything is a pure function of the frame; every time is anchored to the narration timeline JSON (a new voice only re-times that JSON). */
export const EP39_FRAMES = FRAMES;
type Cam = { s: number; x: number; y: number; o: number };
const CAMK: { f: number; c: Cam }[] = (() => {
  const big: Cam = { s: 0.86, x: 76, y: 560, o: 1 }; const eco: Cam = { s: 0.55, x: 470, y: 1040, o: 1 }; const mini: Cam = { s: 0.48, x: 24, y: 1128, o: 1 }; const hid: Cam = { s: 0.48, x: 24, y: 1128, o: 0 };
  return [{ f: 0, c: big }, { f: SC("eco").a - 6, c: big }, { f: SC("eco").a + 18, c: eco }, { f: SC("apple").a - 10, c: eco }, { f: SC("apple").a + 26, c: mini }, { f: SC("nap").a - 10, c: mini }, { f: SC("nap").a + 10, c: hid }, { f: SC("cta").a - 16, c: hid }, { f: SC("cta").a + 22, c: { s: 0.84, x: 90, y: 524, o: 1 } }];
})();
const camAt = (f: number): Cam => { let i = 0; while (i < CAMK.length - 1 && f > CAMK[i + 1].f) i++; const a = CAMK[i], b = CAMK[Math.min(i + 1, CAMK.length - 1)]; const k = b.f === a.f ? 1 : E((f - a.f) / (b.f - a.f)); return { s: lerp(a.c.s, b.c.s, k), x: lerp(a.c.x, b.c.x, k), y: lerp(a.c.y, b.c.y, k), o: lerp(a.c.o, b.c.o, k) }; };
const toScreen = (id: NodeId, f: number): Pt => { const c = camAt(f); return { x: c.x + NODE[id].x * c.s, y: c.y + NODE[id].y * c.s }; };
const GROWS: Record<Exclude<NodeId, "google">, { a: number; d: number }> = { apple: { a: WA("s3a", 3) - 4, d: 44 }, bing: { a: WA("s4a", 1) - 4, d: 44 }, yelp: { a: WA("s5a", 1) - 4, d: 44 }, bbb: { a: WA("s6a", 2) - 4, d: 46 } };
const growAt = (f: number): Grow => ({ google: pr(f, 2, 18), apple: pr(f, GROWS.apple.a, GROWS.apple.a + GROWS.apple.d), bing: pr(f, GROWS.bing.a, GROWS.bing.a + GROWS.bing.d), yelp: pr(f, GROWS.yelp.a, GROWS.yelp.a + GROWS.yelp.d), bbb: pr(f, GROWS.bbb.a, GROWS.bbb.a + GROWS.bbb.d) });

/* ---------- background ---------- */
const Bg: React.FC<{ f: number }> = ({ f }) => {
  const d: React.ReactNode[] = []; for (let i = 0; i < 90; i++) d.push(<circle key={i} cx={(i * 211) % 1080} cy={((i * 337) % 1920) + ((f * 0.12 * (1 + (i % 3))) % 40)} r={2.2} fill="#D8CDB6" />);
  return (<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${C.cream} 0%, ${C.cream2} 100%)` }}><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{d}</svg></AbsoluteFill>);
};
/* ---------- captions (word-timed, top safe band) ---------- */
const chunks = (() => { const out: { a: number; b: number; ws: typeof WORDS }[] = []; LINES.forEach((l) => { const ws = WORDS.filter((w) => w.line === l.id); let cur: typeof ws = []; ws.forEach((w, i) => { cur.push(w); const end = /[.,?!:]$/.test(w.w) || cur.length >= 6 || i === ws.length - 1; if (end && !(cur.length < 2 && i < ws.length - 1 && !/[.?!]$/.test(w.w))) { out.push({ a: cur[0].s - 3, b: cur[cur.length - 1].e + 8, ws: cur }); cur = []; } }); }); return out; })();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const ch = [...chunks].reverse().find((c) => f >= c.a && f <= c.b); if (!ch) return null; const k = EO((f - ch.a) / 6);
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 262, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * 14}px)`, opacity: k }}><div style={{ background: "rgba(17,19,24,.94)", borderRadius: 26, padding: "12px 26px", fontFamily: sans, fontWeight: 800, fontSize: 40, color: "#fff", textAlign: "center", lineHeight: 1.25, boxShadow: "0 10px 24px rgba(0,0,0,.25)" }}>{ch.ws.map((w, i) => { const on = f >= w.s && f <= w.e + 2; return <span key={i} style={{ color: on ? C.orange : "#fff", marginRight: 10 }}>{w.w}</span>; })}</div></div>);
};
/* ---------- kinetic heading ---------- */
const Kin: React.FC<{ f: number; a: number; b: number; lines: { t: string; c?: string; s?: number; it?: boolean }[]; y: number; align?: "center" | "left"; x?: number }> = ({ f, a, b, lines, y, align = "center", x = 40 }) => {
  if (f < a || f > b + 10) return null; const out = 1 - pr(f, b, b + 10);
  return (<div style={{ position: "absolute", left: x, right: 40, top: y, textAlign: align, opacity: out }}>{lines.map((l, i) => { const k = EO((f - a - i * 5) / 14); return <div key={i} style={{ fontFamily: l.it ? serif : sans, fontStyle: l.it ? "italic" : "normal", fontWeight: l.it ? 400 : 900, fontSize: l.s ?? 92, lineHeight: 1.02, color: l.c ?? C.ink, letterSpacing: l.it ? 0 : -2, transform: `translateY(${(1 - k) * 60}px) scale(${0.94 + 0.06 * k})`, opacity: k, transformOrigin: align === "center" ? "50% 100%" : "0 100%" }}>{l.t}</div>; })}</div>);
};
const Counter: React.FC<{ f: number; n: number; a: number; b: number }> = ({ f, n, a, b }) => {
  if (f < a || f > b + 12) return null; const k = EO((f - a) / 14) * (1 - pr(f, b, b + 12)); const flip = EO((f - a - 4) / 12);
  return (<div style={{ position: "absolute", right: 44, top: 372, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}><div style={{ background: C.red, color: "#fff", borderRadius: 22, padding: "8px 24px", fontFamily: sans, fontWeight: 900, fontSize: 64, border: `4px solid ${C.ink}`, boxShadow: `6px 6px 0 ${C.ink}`, display: "flex", alignItems: "center", gap: 6 }}><span style={{ display: "inline-block", height: 70, overflow: "hidden" }}><span style={{ display: "block", transform: `translateY(${-(n - 1 + (1 - flip) * -1) * 0}px)`, opacity: 0.4 + 0.6 * flip }}>{n}</span></span><span style={{ opacity: 0.85 }}>/4</span></div><div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>{[1, 2, 3, 4].map((i) => <div key={i} style={{ width: 30, height: 10, borderRadius: 5, background: i <= n ? C.red : "#CFC6B4", border: `2px solid ${C.ink}` }} />)}</div></div>);
};
/* ---------- dark cinematic dive ---------- */
const Dive: React.FC<{ f: number; a: number; text: string[]; cx?: number; cy?: number }> = ({ f, a, text, cx = 540, cy = 1000 }) => {
  const t = f - a; if (t < 0 || t > 40) return null; const hole = t < 12 ? 1900 * (1 - E(t / 12)) : t < 24 ? 0 : 1900 * E((t - 24) / 16); const mid = EO((t - 8) / 8) * (1 - EO((t - 24) / 6));
  const p = clamp((t - 6) / 16);
  return (<AbsoluteFill style={{ zIndex: 60, background: "#0B0D12", WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, transparent ${hole}px, #000 ${hole + 2}px)`, maskImage: `radial-gradient(circle at ${cx}px ${cy}px, transparent ${hole}px, #000 ${hole + 2}px)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: mid }}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${540 + (i - 2) * 30} 0 C ${540 + (i - 2) * 160} 500 ${540 + (i - 2) * 260} 900 ${540 + (i - 2) * 400} ${1920 * p}`} fill="none" stroke="#F2A24A" strokeWidth={7 - Math.abs(i - 2)} strokeLinecap="round" opacity={0.9} />)}</svg>
    <div style={{ position: "absolute", left: 40, right: 40, top: 800, textAlign: "center", opacity: mid }}>{text.map((s, i) => <div key={i} style={{ fontFamily: i ? serif : sans, fontStyle: i ? "italic" : "normal", fontWeight: i ? 400 : 900, fontSize: i ? 56 : 84, color: i ? "#F2A24A" : "#FFF4DE", letterSpacing: -1 }}>{s}</div>)}</div>
  </AbsoluteFill>);
};
const Stage: React.FC<{ children: React.ReactNode; h: number; top?: number; scene: SceneId; f: number }> = ({ children, h, top = 500, scene, f }) => {
  const s = Math.min(1, 545 / h); const a = SC(scene).a, b = SC(scene).b; const k = 1 - pr(f, b - 4, b + 8); return (<div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${s})`, transformOrigin: "50% 0", opacity: k }}>{children}</div>);
};
const Note: React.FC<{ f: number; a: number; b: number; t: string; c?: string }> = ({ f, a, b, t, c }) => { const k = EO((f - a) / 12) * (1 - pr(f, b - 4, b + 6)); return <div style={{ position: "absolute", left: 40, right: 40, top: 1100, textAlign: "center", fontFamily: mono, fontSize: 20, letterSpacing: 1, color: c ?? C.ink, opacity: 0.85 * k }}>{t}</div>; };

/* ---------- robot choreography ---------- */
const HW: Walk = { from: 0, to: 70, ramp: 14, amp: 24, stepsPerSec: 1.9 };
const hookX0 = (K: number) => 190 - walkDistance(HW.to, HW) * K;
const Robot: React.FC<{ f: number }> = ({ f }) => {
  const sc = sceneAt(f); const K3 = 1.5;
  if (sc === "hook") {
    const t4 = WF("s1c", "four"); const pts: NodeId[] = ["apple", "bing", "yelp", "bbb"]; const idx = clamp(Math.floor((f - t4) / 16), 0, 3); const nid = pts[idx]; const side = idx < 2 ? "L" : "R";
    const cmds: Cmd[] = f > t4 - 6 ? [{ side: side as "L" | "R", tgt: toScreen(nid, f), w: ramp(f, t4 - 6, t4 + 6, LN("s1c").ef + 30, LN("s1c").ef + 44), hand: "point" }] : [];
    return <RobotActor f={f} x={hookX0(K3)} feetY={1560} w={300} walks={[HW]} cmds={cmds} look={f > t4 - 6 ? toScreen(nid, f) : { x: 540, y: 900 }} />;
  }
  if (sc === "eco") { const a = SC("eco").a; return <RobotActor f={f} x={200} feetY={1560} w={300} cmds={[{ side: "R", tgt: { x: 640, y: f < LN("s2b").sf ? 760 : 700 }, w: ramp(f, a + 20, a + 36, LN("s2c").sf, LN("s2c").sf + 16), hand: "open" }]} look={{ x: 640, y: 800 }} />; }
  if (sc === "apple" || sc === "bing" || sc === "yelp" || sc === "bbb") {
    const a = SC(sc).a, b = SC(sc).b; const tgt = { x: 560, y: 840 };
    return <RobotActor f={f} x={890} feetY={1566} w={230} cmds={[{ side: "L", tgt, w: ramp(f, a + 26, a + 42, b - 22, b - 4) * 0.95, hand: "point" }]} look={{ x: 560, y: 760 }} />;
  }
  if (sc === "nap") {
    const a = SC("nap").a; const grid = [{ x: 295, y: 700 }, { x: 785, y: 700 }, { x: 295, y: 1040 }, { x: 785, y: 1040 }]; const fx = napFix(); let which = 0; fx.forEach((t, i) => { if (f >= t - 24) which = i; });
    const tgt = grid[which]; const side = which % 2 === 0 ? "L" : "R"; const on = ramp(f, fx[which] - 24, fx[which] - 10, fx[which] + 16, fx[which] + 30);
    const idle = f < fx[0] - 24 ? [{ side: "R" as const, tgt: { x: 700, y: 760 }, w: ramp(f, a + 8, a + 22, a + 60, a + 76), hand: "open" as const }] : [];
    return <RobotActor f={f} x={540} feetY={1570} w={300} cmds={idle.length ? idle : [{ side, tgt, w: on, hand: "point" }]} look={tgt} />;
  }
  const a = SC("cta").a; const wv = WF("s8c", "follow"); const wp = ramp(f, wv - 8, wv + 6, wv + 70, wv + 86);
  return <RobotActor f={f} x={170} feetY={1566} w={290} cmds={[{ side: "L", tgt: { x: 560, y: 1000 }, w: ramp(f, a + 26, a + 40, a + 90, a + 108), hand: "point" }, { side: "R", tgt: { x: 300, y: 1070 }, w: wp, hand: "wave", t: wv }]} look={{ x: 560, y: 1000 }} />;
};
const napFix = () => [WA("s7c", 0) - 150, WA("s7c", 0) - 110, WA("s7c", 0) - 70, WA("s7c", 0) - 30].map((t, i) => Math.max(SC("nap").a + 60 + i * 34, t));
const FixSpark: React.FC<{ f: number }> = ({ f }) => { const fx = napFix(); const grid = [{ x: 295, y: 700 }, { x: 785, y: 700 }, { x: 295, y: 1040 }, { x: 785, y: 1040 }]; return (<svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 40 }}>{fx.map((t, i) => { const k = clamp((f - t) / 14); if (k <= 0 || k >= 1) return null; const sx = i % 2 ? 640 : 440, sy = 1330; return <g key={i}><path d={`M${sx} ${sy} L${lerp(sx, grid[i].x, E(k))} ${lerp(sy, grid[i].y, E(k))}`} stroke={C.green} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={1 - k * 0.4} /><circle cx={grid[i].x} cy={grid[i].y} r={20 + 70 * k} fill="none" stroke={C.green} strokeWidth={6} opacity={1 - k} /></g>; })}</svg>); };

export const Ep39: React.FC = () => {
  const f = useCurrentFrame(); const cam = camAt(f); const grow = growAt(f); const sc = sceneAt(f);
  const ghost = pr(f, 22, 40) * (sc === "hook" || sc === "eco" ? 1 : sc === "apple" ? 1 : 1);
  const act: NodeId | null = sc === "apple" ? "apple" : sc === "bing" ? "bing" : sc === "yelp" ? "yelp" : sc === "bbb" ? "bbb" : null; const pulse = act ? (Math.sin(f / 7) + 1) / 2 : 0;
  const idx = { apple: 1, bing: 2, yelp: 3, bbb: 4 } as const; const R = (id: SceneId) => SC(id); const mini = cam.s < 0.7; const ctaGlow = sc === "cta" ? 1 : 0;
  const hl = clamp((f - WF("s3b", "Claim")) / 14, 0, 4) * 0 + clamp((f - (LN("s3b").sf + 8)) / 30, 0, 3.99);
  return (
    <AbsoluteFill style={{ background: C.cream, fontFamily: sans }}>
      <Audio src={staticFile("audio/ep39-mix.wav")} />
      <Bg f={f} />
      <Tag text="AGENTOON.AI" x={44} y={118} /><Tag text="STYLE 2 · EP 39" x={730} y={118} />
      {/* world */}
      <div style={{ position: "absolute", left: cam.x, top: cam.y, transform: `scale(${cam.s})`, transformOrigin: "0 0", opacity: cam.o, zIndex: 5 }}><World f={f} grow={grow} ghost={ghost} active={act} pulse={pulse} mini={mini} showLabels={!mini} glow={ctaGlow} /></div>
      {/* HOOK */}
      {sc === "hook" && <><Kin f={f} a={2} b={LN("s1c").ef + 6} y={364} lines={[{ t: "GOOGLE ALONE", s: 90 }, { t: "IS NOT ENOUGH.", s: 90, c: C.red }]} />
        <div style={{ position: "absolute", left: 772, top: 590, zIndex: 8, transform: `scale(.7)`, transformOrigin: "0 0" }}><GoogleProfileCard f={f} a={6} /></div></>}
      {/* ECO */}
      {sc === "eco" && <>
        <Kin f={f} a={R("eco").a + 4} b={R("eco").b - 2} y={372} lines={[{ t: "They search", s: 84 }, { t: "everywhere.", s: 84, it: true, c: C.red }]} />
        {f < LN("s2b").sf + 10 && <div style={{ position: "absolute", left: 140, top: 590, zIndex: 8, display: "flex", flexDirection: "column", gap: 16, transform: "scale(.8)", transformOrigin: "0 0" }}><SearchCard f={f} a={WF("s2a", "maps,") - 40} q="best restaurant near me" kind="maps" /><SearchCard f={f} a={WF("s2a", "search") - 30} q="physiotherapy clinic near me" kind="web" /><SearchCard f={f} a={WF("s2a", "AI") - 40} q="best local car wash" kind="ai" /></div>}
        {f >= LN("s2b").sf - 6 && <div style={{ position: "absolute", left: 60, top: 590, zIndex: 8, transform: `scale(.92)`, transformOrigin: "0 0", opacity: EO((f - LN("s2b").sf) / 12) }}><AIDiagram f={f} a={LN("s2b").sf + 4} /><div style={{ marginTop: 8 }}><Label t="ILLUSTRATIVE AI DISCOVERY DIAGRAM" bg="#fff" c={C.ink} s={17} /></div></div>}
      </>}
      {/* PLATFORMS */}
      {sc === "apple" && <><Kin f={f} a={R("apple").a + 6} b={R("apple").b - 2} align="left" y={366} x={44} lines={[{ t: "01 / APPLE", s: 70 }, { t: "BUSINESS CONNECT", s: 70, c: C.red }]} /><Counter f={f} n={1} a={R("apple").a + 10} b={R("apple").b} />
        <Stage f={f} scene="apple" h={760} top={540}><PhoneMap f={f} a={R("apple").a + 12} hl={hl} /></Stage><Note f={f} a={R("apple").a + 40} b={R("apple").b} t="ILLUSTRATIVE · NOW 'APPLE BUSINESS' · AVAILABILITY VARIES BY COUNTRY (business.apple.com)" /></>}
      {sc === "bing" && <><Kin f={f} a={R("bing").a + 6} b={R("bing").b - 2} align="left" y={366} x={44} lines={[{ t: "02 / BING", s: 70 }, { t: "PLACES", s: 70, c: C.red }]} /><Counter f={f} n={2} a={R("bing").a + 10} b={R("bing").b} />
        <Stage f={f} scene="bing" h={680} top={540}><Browser f={f} a={R("bing").a + 10} url="bing.com/forbusiness" q="physiotherapy clinic near me" brand="bing" /></Stage><Note f={f} a={R("bing").a + 40} b={R("bing").b} t="ILLUSTRATIVE LISTING · BING PLACES LISTINGS ARE FREE (bing.com/forbusiness)" /></>}
      {sc === "yelp" && <><Kin f={f} a={R("yelp").a + 6} b={R("yelp").b - 2} align="left" y={366} x={44} lines={[{ t: "03 /", s: 70 }, { t: "YELP", s: 70, c: C.red }]} /><Counter f={f} n={3} a={R("yelp").a + 10} b={R("yelp").b} />
        <Stage f={f} scene="yelp" h={700} top={540}><YelpCard f={f} a={R("yelp").a + 10} /></Stage><Note f={f} a={R("yelp").a + 40} b={R("yelp").b} t="NOT AVAILABLE IN EVERY COUNTRY · CHECK YELP FOR YOUR MARKET" c={C.red} /></>}
      {sc === "bbb" && <><Kin f={f} a={R("bbb").a + 6} b={R("bbb").b - 2} align="left" y={366} x={44} lines={[{ t: "04 / BETTER", s: 70 }, { t: "BUSINESS BUREAU", s: 70, c: C.red }]} /><Counter f={f} n={4} a={R("bbb").a + 10} b={R("bbb").b} />
        <Stage f={f} scene="bbb" h={700} top={540}><BbbCard f={f} a={R("bbb").a + 10} /></Stage><Note f={f} a={R("bbb").a + 40} b={R("bbb").b} t="ILLUSTRATIVE PROFILE · BBB SERVES THE US AND CANADA (bbb.org)" /></>}
      {/* NAP */}
      {sc === "nap" && <><Kin f={f} a={R("nap").a + 2} b={R("nap").b - 2} y={366} lines={[{ t: "NAP CONSISTENCY", s: 84, c: C.red }, { t: "NAME — ADDRESS — PHONE", s: 40, c: C.ink }]} />
        <div style={{ position: "absolute", left: 70, top: 520, zIndex: 8, transform: "scale(.84)", transformOrigin: "0 0" }}><NapCards f={f} a={R("nap").a + 14} fix={napFix().map((t) => t + 10)} plat={["apple", "bing", "yelp", "bbb"]} /></div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 1122, textAlign: "center", fontFamily: mono, fontSize: 19, color: C.ink, opacity: 0.8, zIndex: 8 }}>ILLUSTRATIVE CONSISTENCY CHECK · NOT AN AUTOMATED VERIFICATION BY THE PLATFORMS</div><FixSpark f={f} /></>}
      {/* CTA */}
      {sc === "cta" && <><Kin f={f} a={R("cta").a + 4} b={R("cta").b + 40} y={372} lines={[{ t: "4 PLATFORMS.", s: 84 }, { t: "ONE CONSISTENT BUSINESS.", s: 58, c: C.red }]} />
        {f > LN("s8c").sf - 4 && <div style={{ position: "absolute", left: 340, right: 30, top: 1250, textAlign: "center", zIndex: 8, opacity: EO((f - LN("s8c").sf) / 14) }}><div style={{ display: "inline-block", background: C.ink, color: "#fff", fontFamily: sans, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 20, marginBottom: 14 }}>SAVE THIS CHECKLIST</div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 46, color: C.red }}>FOLLOW @agentoon.ai</div><div style={{ fontFamily: mono, fontSize: 20, marginTop: 8, color: C.ink, opacity: 0.8 }}>Real AI Tools • Skills • Automation</div></div>}</>}
      <div style={{ zIndex: 20, position: "absolute", inset: 0 }}><Robot f={f} /></div>
      <Captions f={f} />
      <Dive f={f} a={R("apple").a - 14} text={["FOUR PLATFORMS", "four roots."]} /><Dive f={f} a={R("nap").a - 14} text={["THE MOST", "important part."]} /><Dive f={f} a={R("cta").a - 14} text={["ONE BUSINESS", "everywhere."]} />
    </AbsoluteFill>);
};
