import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, EO, FPS, FRAMES, LINES, WORDS, SC, SceneId, clamp, lerp, mono, sans, pr, sceneAt, WA, WF, LN, Tag } from "./kit";
import { RobotActor, Cmd, ramp, robotX, Pt } from "./actor";
import { walkDistance, Walk } from "../fx/RobotRig2";

/** STYLE 2 · EPISODE 40 (repo) — "Stop asking Claude to humanize your writing". PREVIEW.
 *  Engine: Remotion. Black stage, lime highlights, Anthropic-orange accents. Original Agentoon.ai robot (full body, articulated hands)
 *  + the approved orange pixel-art Claude mascot (sprite clips). Hero technique: a lime "data thread" that connects Wikipedia -> Claude -> SKILL.md -> test -> reuse.
 *  Every time is anchored to the narration timeline JSON (a new voice only re-times that JSON). Platform screens are labelled recreations; the text shown is verbatim from real sources. */
export const EP40_FRAMES = FRAMES;
const CL = C.orange;
const typed = (s: string, f: number, a: number, cps: number) => s.slice(0, clamp(Math.floor(((f - a) * cps) / FPS), 0, s.length));
const Hl: React.FC<{ k: number; c: string; children: React.ReactNode; strike?: number }> = ({ k, c, children, strike = 0 }) => (
  <span style={{ backgroundImage: `linear-gradient(${c},${c})`, backgroundSize: `${clamp(k) * 100}% 100%`, backgroundRepeat: "no-repeat", borderRadius: 6, padding: "0 4px", textDecoration: strike > 0.5 ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 4 }}>{children}</span>);
/* ---------- background ---------- */
const Bg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #11151C 0%, ${C.bg} 70%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>{Array.from({ length: 24 }, (_, i) => <line key={"h" + i} x1={0} x2={1080} y1={i * 90 + ((f * 0.3) % 90)} y2={i * 90 + ((f * 0.3) % 90)} stroke="#151A22" strokeWidth={2} />)}{Array.from({ length: 13 }, (_, i) => <line key={"v" + i} y1={0} y2={1920} x1={i * 90} x2={i * 90} stroke="#151A22" strokeWidth={2} />)}</svg>
  </AbsoluteFill>);
/* ---------- captions ---------- */
const chunks = (() => { const out: { a: number; b: number; ws: typeof WORDS }[] = []; LINES.forEach((l) => { const ws = WORDS.filter((w) => w.line === l.id); let cur: typeof ws = []; ws.forEach((w, i) => { cur.push(w); const end = /[.,?!:]$/.test(w.w) || cur.length >= 6 || i === ws.length - 1; if (end && !(cur.length < 2 && i < ws.length - 1 && !/[.?!]$/.test(w.w))) { out.push({ a: cur[0].s - 3, b: cur[cur.length - 1].e + 8, ws: cur }); cur = []; } }); }); return out; })();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const ch = [...chunks].reverse().find((c) => f >= c.a && f <= c.b); if (!ch) return null; const k = EO((f - ch.a) / 6);
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 232, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * 14}px)`, opacity: k, zIndex: 40 }}><div style={{ background: "rgba(0,0,0,.82)", border: `2px solid ${C.line}`, borderRadius: 26, padding: "12px 26px", fontFamily: sans, fontWeight: 800, fontSize: 40, color: "#fff", textAlign: "center", lineHeight: 1.25 }}>{ch.ws.map((w, i) => { const on = f >= w.s && f <= w.e + 2; return <span key={i} style={{ color: on ? C.lime : "#fff", marginRight: 10 }}>{w.w}</span>; })}</div></div>);
};
/* ---------- kinetic heading / step badge ---------- */
const Kin: React.FC<{ f: number; a: number; b: number; lines: { t: string; c?: string; s?: number }[]; y: number; x?: number }> = ({ f, a, b, lines, y, x = 44 }) => {
  if (f < a || f > b + 10) return null; const out = 1 - pr(f, b, b + 10);
  return (<div style={{ position: "absolute", left: x, right: 40, top: y, opacity: out, zIndex: 30 }}>{lines.map((l, i) => { const k = EO((f - a - i * 5) / 14); return <div key={i} style={{ fontFamily: sans, fontWeight: 900, fontSize: l.s ?? 80, lineHeight: 1.0, color: l.c ?? C.white, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 40}px)`, opacity: k, filter: `blur(${(1 - k) * 8}px)` }}>{l.t}</div>; })}</div>);
};
const Step: React.FC<{ f: number; a: number; b: number; n: string; t: string }> = ({ f, a, b, n, t }) => {
  if (f < a || f > b + 10) return null; const k = EO((f - a) / 12) * (1 - pr(f, b, b + 10));
  return (<div style={{ position: "absolute", left: 44, top: 322, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, zIndex: 30, display: "flex", alignItems: "center", gap: 14 }}><div style={{ background: C.lime, color: "#000", fontFamily: mono, fontWeight: 900, fontSize: 32, padding: "6px 16px", borderRadius: 12 }}>STEP {n}</div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: C.white, letterSpacing: -0.5 }}>{t}</div></div>);
};
const Note: React.FC<{ f: number; a: number; b: number; t: string; y?: number; c?: string; x?: number }> = ({ f, a, b, t, y = 1160, c = C.dim, x = 44 }) => {
  if (f < a || f > b) return null; const k = EO((f - a) / 10);
  return <div style={{ position: "absolute", left: x, right: 44, top: y, fontFamily: mono, fontSize: 22, color: c, opacity: k * 0.95, letterSpacing: 0.6, lineHeight: 1.3, zIndex: 25 }}>{t}</div>;
};
/* ---------- window chrome + fit box ---------- */
const Win: React.FC<{ w: number; h: number; title: string; accent?: string; children: React.ReactNode; k?: number }> = ({ w, h, title, accent = C.line, children, k = 1 }) => (
  <div style={{ width: w, height: h, background: C.panel, border: `3px solid ${accent}`, borderRadius: 22, boxShadow: `0 30px 80px rgba(0,0,0,.7), 0 0 0 1px #000, 0 0 ${accent === C.line ? 0 : 30}px ${accent}55`, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 60}px) scale(${0.96 + 0.04 * k})` }}>
    <div style={{ height: 52, background: C.panel2, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderBottom: `2px solid ${C.line}` }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}<div style={{ marginLeft: 12, fontFamily: mono, fontSize: 22, color: C.dim }}>{title}</div></div>
    <div style={{ position: "relative", width: "100%", height: h - 52 }}>{children}</div></div>);
const Box: React.FC<{ f: number; a: number; b: number; zoom?: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ f, a, b, zoom = 0.05, fx = 540, fy = 800, children }) => {
  const s = 1 + zoom * pr(f, a, b); return <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</div>;
};
const Chip: React.FC<{ t: string; c?: string; bg?: string; x: number; y: number; k?: number; size?: number }> = ({ t, c = "#000", bg = C.lime, x, y, k = 1, size = 26 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `scale(${0.8 + 0.2 * k})`, transformOrigin: "0 0", background: bg, color: c, fontFamily: mono, fontWeight: 900, fontSize: size, padding: "8px 18px", borderRadius: 14, zIndex: 26, letterSpacing: 0.5 }}>{t}</div>);
/* ---------- Claude mascot (approved sprite clips) ---------- */
const CLIP_N: Record<string, number> = { IDLE_none: 60, LISTEN_none: 60, LOOK_none: 60, POINT_none: 36, TALK_none: 30, WALK_none: 36, WAVE_none: 48, CELEBRATE_none: 36, BOUNCE_none: 24 };
const Mascot: React.FC<{ f: number; tag: keyof typeof CLIP_N | string; t0?: number; x: number; feetY: number; size?: number; once?: boolean; k?: number }> = ({ f, tag, t0 = 0, x, feetY, size = 330, once, k = 1 }) => {
  const n = CLIP_N[tag]; const i = once ? clamp(Math.floor(f - t0), 0, n - 1) : (((Math.floor(f - t0) % n) + n) % n);
  return (<div style={{ position: "absolute", left: x - size / 2, top: feetY - 0.81 * size, width: size, height: size, opacity: k, zIndex: 20 }}>
    <div style={{ position: "absolute", left: "16%", right: "16%", top: "77%", height: "8%", borderRadius: "50%", background: "rgba(0,0,0,.55)", filter: "blur(6px)" }} />
    <Img src={staticFile(`ep34/claude/${tag}/${String(i).padStart(3, "0")}.png`)} style={{ width: size, height: size, display: "block" }} /></div>);
};
/* ---------- scene content ---------- */
const POST = [{ t: "In today's fast-paced digital landscape,", c: C.red, a: 6 }, { t: " consistency ", c: "", a: 0 }, { t: "isn't just about posting content — it's about", c: C.red, a: 20 }, { t: " showing up authentically and building a ", c: "", a: 0 }, { t: "vibrant tapestry", c: C.red, a: 34 }, { t: " of ", c: "", a: 0 }, { t: "growth, grit and community.", c: C.red, a: 48 }];
const PostCard: React.FC<{ f: number }> = ({ f }) => {
  const k = EO(f / 12);
  return (<Win w={960} h={520} title="linkedin.com/feed  ·  ILLUSTRATIVE SAMPLE POST" k={k}><div style={{ padding: 28, fontFamily: sans }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}><div style={{ width: 56, height: 56, borderRadius: 28, background: "#2A313D" }} /><div><div style={{ color: C.white, fontWeight: 800, fontSize: 28 }}>Content Creator</div><div style={{ color: C.dim, fontSize: 22 }}>Sample post (AI-style writing)</div></div></div>
    <div style={{ fontSize: 40, lineHeight: 1.38, color: "#D5DAE3", fontWeight: 600 }}>{POST.map((p, i) => p.c ? <Hl key={i} k={(f - p.a) / 10} c={p.c + "66"}>{p.t}</Hl> : <span key={i}>{p.t}</span>)}</div></div></Win>);
};
const ClaudeInput: React.FC<{ f: number; a: number; word: string; strike: number; txt?: string }> = ({ f, a, word, strike }) => {
  const k = EO((f - a + 8) / 10); const s = typed(word, f, a, 30);
  return (<div style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, width: 690, background: C.panel, border: `3px solid ${CL}`, borderRadius: 26, padding: "22px 28px", display: "flex", alignItems: "center", gap: 18, boxShadow: `0 0 40px ${CL}44` }}>
    <div style={{ width: 44, height: 44, borderRadius: 12, background: CL, color: "#000", fontWeight: 900, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans }}>✻</div>
    <div style={{ position: "relative", fontFamily: sans, fontWeight: 700, fontSize: 52, color: C.white }}>{s}<span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: CL }}>|</span>{strike > 0 && <div style={{ position: "absolute", left: -10, top: "52%", height: 8, width: `${strike * 112}%`, background: C.red, borderRadius: 4, boxShadow: `0 0 18px ${C.red}` }} />}</div></div>);
};
const WIKI_HEADS = ["Caveats", "Content", "Language and grammar", "Style", "Communication intended for the user", "Markup irregularities", "Citations"];
const PAT_HL = [{ h: "High density of “AI vocabulary” words", s: 0.0 }, { h: "Negative parallelisms", s: 0.5 }, { h: "Rule of three", s: 1.0 }];
const PROMPT_W = "Go to Wikipedia and find the article titled Signs of AI writing. Identify the writing patterns it describes and organize them into a practical editing checklist.";
const WikiScene: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const kb = EO((f - a) / 14), kc = EO((f - a - 20) / 14); const ty = WA("w1", 0) + 4;
  const scan = clamp((f - (a + 40)) / 50);                       // headings highlighted one after another (document scanning)
  return (<>
    <div style={{ position: "absolute", left: 60, top: 500 }}><Win w={960} h={400} title="en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing" k={kb}>
      <div style={{ padding: "18px 26px", fontFamily: "Georgia, serif", color: "#E8EAED" }}>
        <div style={{ fontSize: 40, fontWeight: 700, borderBottom: "2px solid #444", paddingBottom: 8, marginBottom: 14 }}>Wikipedia:Signs of AI writing</div>
        {WIKI_HEADS.map((h, i) => { const hot = i === 2 ? scan : 0; return <div key={h} style={{ fontSize: 30, margin: "6px 0", color: "#9DB8FF" }}><Hl k={hot * 3} c={C.lime + "55"}>{h}</Hl></div>; })}
        <div style={{ fontFamily: mono, fontSize: 20, color: C.dim, marginTop: 10 }}>HEADINGS FROM THE LIVE PAGE · BROWSER FRAME RECREATED</div></div></Win></div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 18, pointerEvents: "none" }}><path d={`M 540 900 C 540 940, 540 940, 540 975`} stroke={C.lime} strokeWidth={5} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 2} opacity={kc} />{[0, 1, 2].map((i) => <circle key={i} cx={540} cy={900 + ((f * 2.4 + i * 30) % 75)} r={8} fill={C.lime} opacity={kc * (0.3 + 0.7 * ((f * 2.4 + i * 30) % 90 < 80 ? 1 : 0))} />)}</svg>
    <div style={{ position: "absolute", left: 60, top: 975, opacity: kc, transform: `translateY(${(1 - kc) * 50}px)` }}><Win w={960} h={265} title="Claude" accent={CL} k={1}>
      <div style={{ padding: "20px 26px", fontFamily: sans, fontSize: 30, lineHeight: 1.3, color: C.white, fontWeight: 600 }}>{typed(PROMPT_W, f, ty, 36)}<span style={{ color: CL, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>|</span></div></Win></div>
  </>);
};
const PAT_ITEMS = [{ t: "“AI vocabulary” density", ex: "delve · tapestry · pivotal · vibrant · showcase", a: 0 }, { t: "Negative parallelism", ex: "“not just X, but Y”", a: 1 }, { t: "Rule of three", ex: "adjective, adjective, adjective", a: 2 }, { t: "Superficial “-ing” analysis", ex: "“…, highlighting its importance”", a: 3 }];
const PatScene: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const t = (id: string, w: string) => WF(id, w);
  const rows = [t("p1", "repetitive"), t("p1", "exaggerated"), t("p1", "predictable"), t("p1", "unnecessary")];
  const cmp = [["GENERIC", "SPECIFIC"], ["REPETITIVE", "VARIED"], ["OVERWRITTEN", "CLEAR"]]; const cs = LN("p2").sf;
  return (<>
    <div style={{ position: "absolute", left: 60, top: 520 }}><Win w={960} h={430} title="Editing checklist · from Wikipedia" accent={C.lime} k={EO((f - a) / 14)}>
      <div style={{ padding: "14px 26px" }}>{PAT_ITEMS.map((p, i) => { const k = EO((f - rows[i]) / 12); return <div key={p.t} style={{ opacity: k, transform: `translateX(${(1 - k) * 70}px)`, margin: "8px 0", display: "flex", gap: 14, alignItems: "flex-start" }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, border: `3px solid ${C.lime}`, background: k > 0.9 ? C.lime : "transparent", marginTop: 6, color: "#000", fontWeight: 900, fontSize: 22, textAlign: "center", lineHeight: "26px" }}>{k > 0.9 ? "✓" : ""}</div>
        <div><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 34, color: C.white }}>{p.t}</div><div style={{ fontFamily: mono, fontSize: 24, color: C.lime }}>{p.ex}</div></div></div>; })}</div></Win></div>
    {/* animated comparisons */}
    <div style={{ position: "absolute", left: 60, top: 975, width: 960, zIndex: 12 }}>{cmp.map(([x, y], i) => { const st = cs + i * 30; const k = EO((f - st) / 12); const sw = pr(f, st + 14, st + 34); return <div key={x} style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, display: "flex", alignItems: "center", gap: 18, margin: "10px 0", fontFamily: sans, fontWeight: 900, fontSize: 44 }}>
      <div style={{ color: lerp(1, 0.45, sw) > 0.5 ? C.red : C.dim, opacity: 1 - 0.55 * sw, textDecoration: sw > 0.5 ? "line-through" : "none" }}>{x}</div><div style={{ color: C.lime }}>→</div><div style={{ color: C.lime, opacity: 0.3 + 0.7 * sw, transform: `scale(${0.9 + 0.1 * sw})` }}>{y}</div></div>; })}</div>
    <Chip t="SIGNALS, NOT AN AI DETECTOR" bg={C.orange} c="#000" x={60} y={1228} k={EO((f - LN("p3").sf) / 10)} size={30} />
  </>);
};
const SKILL_LINES: [string, string][] = [["name: human-writing", C.lime], ["description: Edit a draft so it reads clearer…", C.white], ["# human-writing", CL], ["1. **Keep the meaning.** Same claims…", C.white], ["2. **Never invent** personal experiences…", C.white], ["3. **Preserve the author's voice.** If…", C.white]];
const PROMPT_S = "Create a reusable skill called human-writing based on the verified writing patterns we identified. The skill should improve clarity, preserve my personal voice, remove unnecessary repetition, use specific language and maintain the original meaning. Never invent personal experiences, facts or statistics.";
const SkillScene: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const k = EO((f - a) / 14); const tyA = LN("s1").sf + 6; const treeA = LN("s2").sf - 6, fileA = WA("s2", 2); const slashA = LN("s3").sf + 20;
  const showPrompt = f < treeA + 14; const tree = ["📁 .claude", "  📁 skills", "    📁 human-writing", "      📄 SKILL.md"];
  return (<>
    <div style={{ position: "absolute", left: 60, top: 520 }}><Win w={960} h={640} title="Claude Code  ·  project: agentoon" accent={CL} k={k}>
      <div style={{ padding: "16px 24px", fontFamily: mono, fontSize: 30, color: C.white, lineHeight: 1.36 }}>
        {showPrompt ? <><span style={{ color: C.lime }}>&gt; </span>{typed(PROMPT_S, f, tyA, 52)}<span style={{ color: CL, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>▍</span></> : <>
          <div style={{ color: C.dim, fontSize: 24 }}>✻ Creating .claude/skills/human-writing/SKILL.md</div>
          {tree.map((t, i) => { const kk = EO((f - treeA - 16 - i * 8) / 10); return <div key={t} style={{ opacity: kk, transform: `translateX(${(1 - kk) * 40}px)`, whiteSpace: "pre", color: i === 3 ? C.lime : C.white, fontSize: 32 }}>{t}</div>; })}
          {f >= fileA && <div style={{ marginTop: 10, background: "#0B0E13", border: `2px solid ${C.line}`, borderRadius: 12, padding: "10px 14px", fontSize: 26 }}>{SKILL_LINES.map(([t, c], i) => { const kk = EO((f - fileA - i * 6) / 8); return <div key={i} style={{ opacity: kk, color: c, whiteSpace: "pre" }}>{t}</div>; })}</div>}</>}
      </div></Win></div>
    {f >= slashA && <div style={{ position: "absolute", left: 340, top: 1185, display: "flex", gap: 16, alignItems: "center", opacity: EO((f - slashA) / 8), transform: `scale(${0.85 + 0.15 * EO((f - slashA) / 10)})`, transformOrigin: "0 0", zIndex: 22 }}>
      <div style={{ background: "#0B0E13", border: `3px solid ${C.lime}`, borderRadius: 16, padding: "10px 20px", fontFamily: mono, fontSize: 36, fontWeight: 900, color: C.lime, boxShadow: `0 0 28px ${C.lime}55` }}>/human-writing</div>
      <div style={{ background: C.green, color: "#000", fontFamily: mono, fontWeight: 900, fontSize: 28, borderRadius: 14, padding: "10px 18px", opacity: EO((f - slashA - 22) / 8) }}>SKILL READY ✓</div></div>}
    <Note f={f} a={a + 20} b={LN("s3").ef + 20} y={1275} x={340} t={"PROMPT VERBATIM · SKILL.md EXCERPT · TERMINAL FRAME RECREATED"} />
  </>);
};
const B_TXT = [["In today's fast-paced digital landscape, ", true], ["consistency ", false], ["isn't just about posting content — it's about ", true], ["showing up ", false], ["authentically ", true], ["and building a ", false], ["vibrant tapestry of ", true], ["growth, grit and community.", false]] as [string, boolean][];
const A_TXT = "Consistency means more than posting content. It means showing up as yourself, and over time that builds growth and a community.";
const BaScene: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const s0 = LN("b2").sf; const red = (i: number) => (f - (s0 - 30 + i * 9)) / 10; const rem = pr(f, s0 + 90, s0 + 130); const ty = s0 + 130;
  const kb = EO((f - a) / 14), ka = EO((f - ty + 16) / 14);
  return (<>
    <div style={{ position: "absolute", left: 60, top: 500, opacity: kb }}><div style={{ fontFamily: mono, fontWeight: 900, fontSize: 30, color: C.red, marginBottom: 8 }}>BEFORE</div>
      <div style={{ width: 960, background: C.panel, border: `3px solid ${C.red}77`, borderRadius: 20, padding: "20px 26px", fontFamily: sans, fontSize: 37, lineHeight: 1.36, color: "#D5DAE3", fontWeight: 600 }}>
        {B_TXT.map(([t, bad], i) => bad ? <Hl key={i} k={red(i)} c={C.red + "55"} strike={pr(f, s0 + 70 + i * 4, s0 + 90 + i * 4)}>{t}</Hl> : <span key={i}>{t}</span>)}</div></div>
    <div style={{ position: "absolute", left: 60, top: 940, opacity: ka, transform: `translateY(${(1 - ka) * 50}px)` }}><div style={{ fontFamily: mono, fontWeight: 900, fontSize: 30, color: C.green, marginBottom: 8 }}>AFTER · /human-writing</div>
      <div style={{ width: 960, minHeight: 190, background: C.panel, border: `3px solid ${C.green}`, borderRadius: 20, padding: "20px 26px", fontFamily: sans, fontSize: 40, lineHeight: 1.36, color: C.white, fontWeight: 700, boxShadow: `0 0 36px ${C.green}33` }}>
        <Hl k={(f - ty - 40) / 70} c={C.green + "33"}>{typed(A_TXT, f, ty, 30)}</Hl></div></div>
    <Chip t="REAL RUN · VERBATIM OUTPUT" bg={C.lime} x={60} y={1206} k={EO((f - LN("b3").sf) / 10)} size={28} />
    <Note f={f} a={LN("b3").sf + 20} b={LN("b3").ef + 40} y={1262} t={"Meaning kept. Nothing invented. Not an AI-detector bypass."} c={C.white} />
  </>);
};
const USE = [{ t: "LinkedIn posts", i: "in" }, { t: "Professional emails", i: "✉" }, { t: "Instagram captions", i: "IG" }];
const UseCards: React.FC<{ f: number; a: number; hit: number[] }> = ({ f, a, hit }) => (
  <div style={{ position: "absolute", left: 40, top: 520, display: "flex", gap: 18 }}>{USE.map((u, i) => { const k = EO((f - a - i * 8) / 14); const on = clamp(1 - Math.abs(f - hit[i]) / 22); return (
    <div key={u.t} style={{ width: 300, height: 420, background: C.panel, border: `3px solid ${on > 0.2 ? C.lime : C.line}`, borderRadius: 24, padding: 22, opacity: k, transform: `translateY(${(1 - k) * 80 - on * 14}px) scale(${1 + 0.04 * on})`, boxShadow: `0 0 ${on * 40}px ${C.lime}66` }}>
      <div style={{ width: 84, height: 84, borderRadius: 22, background: i === 1 ? CL : C.lime, color: "#000", fontWeight: 900, fontSize: 40, fontFamily: sans, display: "flex", alignItems: "center", justifyContent: "center" }}>{u.i}</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 38, color: C.white, margin: "16px 0", lineHeight: 1.1 }}>{u.t}</div>
      {[0.9, 0.75, 0.6].map((w, j) => <div key={j} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: on > 0.2 ? C.lime + (j === 0 ? "cc" : "77") : C.line, margin: "10px 0" }} />)}
      <div style={{ fontFamily: mono, fontSize: 22, color: on > 0.2 ? C.lime : C.dim, marginTop: 14 }}>{on > 0.2 ? "/human-writing ✓" : "same skill"}</div></div>); })}</div>);
const FLOW = ["WIKIPEDIA", "ANALYZE", "BUILD SKILL", "TEST", "REUSE"];
const Flow: React.FC<{ f: number; a: number }> = ({ f, a }) => (
  <div style={{ position: "absolute", left: 60, top: 520, width: 960 }}>{FLOW.map((n, i) => { const k = EO((f - a - i * 10) / 12); return (<div key={n}><div style={{ opacity: k, transform: `translateX(${(1 - k) * -60}px)`, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 62, height: 62, borderRadius: 31, background: i === 4 ? CL : C.lime, color: "#000", fontFamily: mono, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
    <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, color: C.white, letterSpacing: -1 }}>{n}</div></div>
    {i < 4 && <div style={{ marginLeft: 30, width: 4, height: 26, background: C.lime, opacity: k, borderRadius: 2 }} />}</div>); })}</div>);
/* ---------- composition ---------- */
const Rob: React.FC<{ f: number }> = ({ f }) => {
  const sc = sceneAt(f); const K = 300 / 200; let x = 190, w = 300, feetY = 1580; const cmds: Cmd[] = []; let walks: Walk[] | undefined; let look: Pt | undefined = { x: 560, y: 820 };
  const pt = (side: "L" | "R", tgt: Pt, a: number, b: number, c: number, d: number, hand: Cmd["hand"] = "point") => cmds.push({ side, tgt, w: ramp(f, a, b, c, d), hand, t: a });
  if (sc === "hook") { x = 200; w = 330; pt("R", { x: 560, y: 780 }, 20, 36, 100, 118); }
  else if (sc === "wiki") { x = 170; w = 270; pt("R", { x: 560, y: 760 }, WA("w1", 0), WA("w1", 0) + 14, WA("w1", 6), WA("w1", 6) + 14); pt("R", { x: 500, y: 1130 }, WA("w2", 0) - 4, WA("w2", 0) + 10, LN("w2").ef - 8, LN("w2").ef + 6); }
  else if (sc === "pat") { x = 170; const lt = Math.min(1, pr(f, SC("pat").a, SC("pat").b)); look = { x: 160 + 640 * lt, y: 760 }; pt("R", { x: 330 + 560 * lt, y: 850 + 30 * Math.sin(f / 10) }, SC("pat").a + 10, SC("pat").a + 30, SC("pat").b - 20, SC("pat").b); }
  else if (sc === "skill") { x = 150; pt("L", { x: 300, y: 1000 }, LN("s2").sf + 10, LN("s2").sf + 26, LN("s2").ef - 8, LN("s2").ef + 6, "open"); look = { x: 520, y: 760 }; }
  else if (sc === "ba") { x = 170; pt("R", { x: 560, y: 740 }, LN("b1").sf, LN("b1").sf + 12, LN("b1").ef + 30, LN("b1").ef + 50); pt("R", { x: 560, y: 1080 }, WA("b3", 0) - 6, WA("b3", 0) + 8, LN("b3").ef - 6, LN("b3").ef + 10); }
  else if (sc === "use") { const a0 = SC("use").a + 20, a1 = SC("use").a + 150; const wk: Walk = { from: a0, to: a1, ramp: 14, amp: 24, stepsPerSec: 1.9 }; walks = [wk]; const tgtX = [190, 540, 890]; const endD = walkDistance(a1, wk) * K; const x0 = tgtX[2] - endD; x = x0; look = { x: 540, y: 760 };
    const xr = (ff: number) => robotX(x0, wk, K, ff); [0, 1, 2].forEach((i) => { let fi = a0; for (let q = a0; q <= a1; q++) { if (xr(q) >= tgtX[i] - 4) { fi = q; break; } if (q === a1) fi = a1; } if (i === 0) fi = a0 - 10; pt("R", { x: tgtX[i] + 10, y: 880 }, fi - 6, fi + 4, fi + 22, fi + 34); }); }
  else { x = 160; w = 300; pt("R", { x: 560, y: 820 }, LN("c2").sf, LN("c2").sf + 14, LN("c2").ef - 6, LN("c2").ef + 8); pt("L", { x: 330, y: 1500 }, LN("c3").sf + 4, LN("c3").sf + 20, LN("c3").ef + 6, LN("c3").ef + 30, "open"); }
  return <RobotActor f={f} x={x} feetY={feetY} w={w} walks={walks} cmds={cmds} look={look} />;
};
const sceneFade = (f: number, id: SceneId) => { const r = SC(id); return EO((f - r.a) / 8) * (1 - EO((f - r.b + 4) / 8)); };
export const Ep40: React.FC = () => {
  const f = useCurrentFrame(); const sc = sceneAt(f); const R = (id: SceneId) => SC(id);
  const out = (id: SceneId) => { const r = R(id); const k = pr(f, r.b - 6, r.b + 4); return { opacity: 1 - k, filter: `blur(${k * 10}px)`, transform: `translateY(${-k * 50}px)` } as React.CSSProperties; };
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: sans }}>
      <Audio src={staticFile("audio/ep40-mix.wav")} />
      <Bg f={f} />
      <Tag text="AGENTOON.AI" x={44} y={118} /><Tag text="STYLE 2 · EP 40" x={730} y={118} />
      {/* HOOK */}
      {sc === "hook" && <div style={out("hook")}>
        <Kin f={f} a={2} b={R("hook").b - 2} y={330} lines={[{ t: "STOP TYPING", s: 94 }, { t: "“HUMANIZE”", s: 94, c: C.red }]} />
        <Box f={f} a={0} b={R("hook").b} zoom={0.07} fx={540} fy={800}>
          <div style={{ position: "absolute", left: 60, top: 570 }}><PostCard f={f} /></div>
          <div style={{ position: "absolute", left: 330, top: 1130 }}><ClaudeInput f={f} a={WF("h1", "humanize") - 4} word="humanize" strike={pr(f, WF("h1", "humanize") + 12, WF("h1", "humanize") + 24)} /></div></Box></div>}
      {/* WIKI */}
      {sc === "wiki" && <div style={out("wiki")}><Step f={f} a={R("wiki").a + 4} b={R("wiki").b - 2} n="01" t="FIND THE PATTERNS" /><Kin f={f} a={R("wiki").a + 8} b={R("wiki").b - 2} y={380} lines={[{ t: "Wikipedia →", s: 70, c: C.white }, { t: "Claude", s: 70, c: CL }]} />
        <Box f={f} a={R("wiki").a} b={R("wiki").b} zoom={0.04} fy={900}><WikiScene f={f} a={R("wiki").a + 10} /></Box>
        <Note f={f} a={R("wiki").a + 60} b={R("wiki").b} y={1262} x={360} t={"SOURCE: en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing (verified live)"} c={C.lime} /></div>}
      {/* PATTERNS */}
      {sc === "pat" && <div style={out("pat")}><Step f={f} a={R("pat").a + 4} b={R("pat").b - 2} n="02" t="IDENTIFY THE HABITS" />
        <Box f={f} a={R("pat").a} b={R("pat").b} zoom={0.04} fy={800}><PatScene f={f} a={R("pat").a + 8} /></Box>
        {/* magnifying glass held by the robot */}
        {(() => { const lt = Math.min(1, pr(f, R("pat").a, R("pat").b)); const k = EO((f - R("pat").a - 14) / 12) * (1 - EO((f - R("pat").b + 8) / 8)); const lx = 330 + 560 * lt, ly = 850 + 30 * Math.sin(f / 10); return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k, zIndex: 16, pointerEvents: "none" }}><circle cx={lx + 18} cy={ly - 8} r={62} fill="rgba(182,242,58,.12)" stroke={C.lime} strokeWidth={9} /><line x1={lx + 62} y1={ly + 36} x2={lx + 104} y2={ly + 80} stroke={C.lime} strokeWidth={14} strokeLinecap="round" /></svg>; })()}</div>}
      {/* SKILL */}
      {sc === "skill" && <div style={out("skill")}><Step f={f} a={R("skill").a + 4} b={R("skill").b - 2} n="03" t="BUILD YOUR SKILL" /><Kin f={f} a={R("skill").a + 8} b={R("skill").b - 2} y={380} lines={[{ t: ".claude/skills/", s: 56, c: C.dim }, { t: "human-writing", s: 70, c: C.lime }]} />
        <Box f={f} a={R("skill").a} b={R("skill").b} zoom={0.04} fy={800}><SkillScene f={f} a={R("skill").a + 10} /></Box>
        <Mascot f={f} tag={f > LN("s3").sf + 20 ? "CELEBRATE_none" : f > LN("s2").sf + 40 ? "POINT_none" : "TALK_none"} t0={f > LN("s3").sf + 20 ? LN("s3").sf + 20 : f > LN("s2").sf + 40 ? LN("s2").sf + 40 : 0} once={f > LN("s2").sf + 40} x={850} feetY={1580} size={340} k={EO((f - R("skill").a - 20) / 12)} /></div>}
      {/* BEFORE / AFTER */}
      {sc === "ba" && <div style={out("ba")}><Kin f={f} a={R("ba").a + 4} b={R("ba").b - 2} y={340} lines={[{ t: "BEFORE / AFTER", s: 76 }]} /><Box f={f} a={R("ba").a} b={R("ba").b} zoom={0.03} fy={900}><BaScene f={f} a={R("ba").a + 8} /></Box>
        <Mascot f={f} tag="LOOK_none" x={880} feetY={1580} size={300} k={EO((f - R("ba").a - 20) / 12)} /></div>}
      {/* USE */}
      {sc === "use" && <div style={out("use")}><Kin f={f} a={R("use").a + 4} b={R("use").b - 2} y={340} lines={[{ t: "ONE SKILL.", s: 76 }, { t: "MULTIPLE USE CASES.", s: 58, c: C.lime }]} />
        <Box f={f} a={R("use").a} b={R("use").b} zoom={0.03} fy={800}><UseCards f={f} a={R("use").a + 8} hit={[R("use").a + 20, R("use").a + 85, R("use").a + 150]} /></Box>
        <Note f={f} a={LN("u2").sf} b={R("use").b} y={1010} t={"Skill lives in the project's .claude/skills (Claude Code). Other Claude apps need it added separately."} c={C.dim} /></div>}
      {/* CTA */}
      {sc === "cta" && <div><Kin f={f} a={R("cta").a + 4} b={R("cta").b + 8} y={330} lines={[{ t: "BUILD IT ONCE.", s: 84 }, { t: "REUSE IT.", s: 84, c: C.lime }]} />
        <Flow f={f} a={R("cta").a + 14} />
        <Mascot f={f} tag={f > LN("c3").sf ? "WAVE_none" : "IDLE_none"} x={880} feetY={1580} size={320} k={EO((f - R("cta").a) / 12)} />
        <div style={{ position: "absolute", left: 360, right: 30, top: 1080, opacity: EO((f - LN("c3").sf) / 12), zIndex: 30 }}>
          <div style={{ background: C.lime, color: "#000", fontFamily: sans, fontWeight: 900, fontSize: 40, padding: "10px 22px", borderRadius: 16, display: "inline-block" }}>SAVE THIS TUTORIAL</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 52, color: C.white, marginTop: 14 }}>FOLLOW <span style={{ color: CL }}>@agentoon.ai</span></div>
          <div style={{ fontFamily: mono, fontSize: 24, color: C.dim, marginTop: 8 }}>Real AI Tools • Skills • Automation</div></div></div>}
      <Rob f={f} />
      <Captions f={f} />
    </AbsoluteFill>);
};
