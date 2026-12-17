import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { RollingDigits } from "../fx/data";
import { T, prog, eio3, eo3 } from "../lib4";
import { Shop3D, ACRO } from "./Shop3D";
import TL from "../../public/data/ep50-timeline.json";

/** EP50 · Style 2 · "SEO Is Only the Beginning" — the Visibility Journey (illustrative coffee shop). Engines: Remotion (composition, text, counters, transitions),
 *  three.js via @remotion/three (miniature shop, 3D), Motion Canvas (GEO information-flow clip), Figma (acronym pill design, node 2:2 of v4HThCv1RZhjr64D45hrUu). */
export const EP50_FRAMES = TL.frames;
const F = T.sans; const CREAM = "#F3EEE6"; const INK = "#101820"; const NAVY = "linear-gradient(180deg,#070C1A 0%,#0D1730 100%)";
const KEYS = ["SEO", "AEO", "GEO", "AIO", "SXO"] as const; const IDS = ["seo", "aeo", "geo", "aio", "sxo"];
const NAMES = { SEO: "SEARCH ENGINE OPTIMIZATION", AEO: "ANSWER ENGINE OPTIMIZATION", GEO: "GENERATIVE ENGINE OPTIMIZATION", AIO: "AI OPTIMIZATION", SXO: "SEARCH EXPERIENCE OPTIMIZATION" } as const;
const WORD = { SEO: "DISCOVER", AEO: "ANSWER", GEO: "REFERENCE", AIO: "UNDERSTAND", SXO: "EXPERIENCE" } as const;
const sc = (id: string) => TL.scenes.find((s) => s.id === id)!;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** global frame of a spoken word (nth occurrence) in a narration line */
const wf = (line: string, word: string, nth = 0) => { const m = TL.words.filter((w) => w.line === line && norm(w.w) === norm(word)); return (m[nth] ?? m[0]).s; };
const lw = (line: string, word: string, nth = 0) => wf(line, word, nth) - sc(line).start;   // scene-local frame of a word
const TR = 18;

/* ------------------------------ shared pieces ------------------------------ */
const Reveal: React.FC<{ origin: [number, number]; children: React.ReactNode; on?: boolean }> = ({ origin, children, on = true }) => {
  const f = useCurrentFrame(); const r = interpolate(f, [0, TR], [0, 2300], { extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  return <AbsoluteFill style={on ? { clipPath: `circle(${r}px at ${origin[0]}px ${origin[1]}px)` } : undefined}>{children}</AbsoluteFill>;
};
const Note: React.FC<{ text: string; at?: number; light?: boolean }> = ({ text, at = 10, light }) => { const f = useCurrentFrame(); return <div style={{ position: "absolute", left: 270, right: 30, top: 1452, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 22, letterSpacing: 1, color: light ? "#7A4A00" : "#FFB020", opacity: prog(f, at, at + 14) }}>{text}</div>; };

/** header: big acronym, full name, "→ WORD" label (the scene's transformation label) */
const Head: React.FC<{ k: keyof typeof ACRO; labelAt: number; light?: boolean }> = ({ k, labelAt, light }) => {
  const f = useCurrentFrame(); const c = ACRO[k]; const a = prog(f, 4, 22), b = prog(f, 12, 30), l = prog(f, labelAt, labelAt + 14);
  return <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 112, lineHeight: 1, letterSpacing: 2, color: c, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
      {k}<span style={{ color: light ? "#334" : "#EAE5DA", opacity: l, fontSize: 70, marginLeft: 22 }}> → </span><span style={{ color: light ? INK : "#fff", opacity: l, fontSize: 70, letterSpacing: 3 }}>{WORD[k]}</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 392, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: light ? "#4A5568" : "#B9C4DD", opacity: b }}>{NAMES[k]}</div>
  </>;
};

const Phone: React.FC<{ x: number; y: number; w: number; h: number; color?: string; children?: React.ReactNode; at?: number; tilt?: number }> = ({ x, y, w, h, color = "#2B3552", children, at = 0, tilt = 0 }) => {
  const f = useCurrentFrame(); const p = prog(f, at, at + 22);
  return <div style={{ position: "absolute", left: x, top: y + (1 - p) * 120, width: w, height: h, opacity: p, transform: `perspective(1400px) rotateY(${tilt + 4 * Math.sin(f / 26)}deg) rotateX(${2 * Math.cos(f / 34)}deg)`, borderRadius: 54, background: "linear-gradient(145deg,#1b2233,#0b0f1a)", boxShadow: `0 40px 90px rgba(0,0,0,.55), 0 0 0 3px ${color}, inset 0 0 0 2px #3b4560` }}>
    <div style={{ position: "absolute", inset: 14, borderRadius: 42, background: "#F7F8FB", overflow: "hidden" }}>{children}</div>
    <div style={{ position: "absolute", left: "50%", top: 22, width: 86, height: 22, marginLeft: -43, borderRadius: 11, background: "#0b0f1a" }} />
  </div>;
};
const Line: React.FC<{ w: number | string; c?: string; h?: number }> = ({ w, c = "#C9CFDB", h = 12 }) => <div style={{ width: w, height: h, borderRadius: h / 2, background: c, marginTop: 9 }} />;
const Bubble: React.FC<{ x: number; y: number; w?: number; text: string; color: string; at: number; side: "L" | "R"; icon?: string }> = ({ x, y, w = 250, text, color, at, side, icon = "✓" }) => {
  const f = useCurrentFrame(); const p = prog(f, at, at + 14, eio3); const s = 0.8 + 0.2 * Math.min(1, p * 1.1);
  return <div style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateX(${(side === "L" ? -1 : 1) * (1 - p) * 60}px) scale(${s})`, padding: "14px 18px", borderRadius: 20, background: "rgba(8,14,30,.92)", border: `3px solid ${color}`, boxShadow: `0 10px 30px rgba(0,0,0,.45), 0 0 30px ${color}55`, fontFamily: F, fontWeight: 800, fontSize: 28, lineHeight: 1.12, color: "#fff", display: "flex", gap: 12, alignItems: "center" }}>
    <span style={{ color, fontSize: 32 }}>{icon}</span><span>{text}</span></div>;
};

/* ------------------------------ HUD (persistent): five acronym pills ------------------------------ */
const SLOT = (i: number) => ({ x: 40 + i * 200 + 10, y: 164 });
const PW = 184, PH = 70;
const STARTS: [number, number][] = [[-260, 1100], [1340, 900], [540, -200], [-240, 360], [1340, 1500]];   // off-screen entries from five different directions
const Hud: React.FC = () => {
  const f = useCurrentFrame(); const act = TL.scenes.findIndex((s) => f >= s.start && f < s.start + s.len) - 1; // -1 hook, 0..4 content, 5 end
  const t0 = wf("hook", "five") - 6;
  return <div style={{ position: "absolute", inset: 0, zIndex: 60, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 24, right: 24, top: 138, height: 118, borderRadius: 44, background: "rgba(8,14,30,.84)", border: "2px solid rgba(255,255,255,.12)", opacity: prog(f, t0 + 60, t0 + 90) }} />
    {KEYS.map((k, i) => {
      const c = ACRO[k]; const s = SLOT(i); const a0 = t0 + i * 14; const p = prog(f, a0, a0 + 44, eio3); const vis = f >= a0 - 2;
      const mid: [number, number] = [540 + (i - 2) * 150, 760 - Math.abs(i - 2) * 70];
      const q = p; const x = (1 - q) * (1 - q) * STARTS[i][0] + 2 * (1 - q) * q * mid[0] + q * q * s.x, y = (1 - q) * (1 - q) * STARTS[i][1] + 2 * (1 - q) * q * mid[1] + q * q * s.y;
      const big = 1 + 1.35 * (1 - p); const on = act === i; const past = act > i && act < 5; const dim = act >= -1 && !on && f > t0 + 100;
      const pulse = on ? 1 + 0.06 * Math.sin(f / 5) : 1;
      return vis ? <div key={k} style={{ position: "absolute", left: x, top: y, width: PW, height: PH, transform: `scale(${big * pulse})`, borderRadius: PH / 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: F, fontWeight: 900, fontSize: 38, letterSpacing: 2,
        background: on || p < 1 || act >= 5 ? c : dim ? "rgba(255,255,255,.07)" : c, color: (k === "AEO" || k === "SXO") && (on || p < 1 || act >= 5) ? INK : "#fff", border: `3px solid ${c}`, opacity: dim && !on && !past ? 0.55 : 1,
        boxShadow: on || p < 1 ? `0 0 ${34 + (1 - p) * 40}px ${c}CC` : past ? `0 0 14px ${c}66` : "none" }}>{k}{past ? <span style={{ fontSize: 28 }}>✓</span> : null}</div> : null;
    })}
  </div>;
};

/* ------------------------------ subtitles + robot ------------------------------ */
const SW = TL.words.filter((w) => w.w !== ".ai.").map((w) => w.w === "Agentoon" ? { ...w, w: "@agentoon.ai", e: TL.words[TL.words.length - 1].e } : w);
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const ws = SW; let i = ws.findIndex((w) => f < w.e); if (i < 0) i = ws.length - 1; if (f < ws[0].s) return null;
  const line = ws[i].line; const idx = ws.map((w, n) => ({ w, n })).filter((o) => o.w.line === line); const pos = idx.findIndex((o) => o.n === i); const CH = 4; const base = Math.floor(pos / CH) * CH; const shown = idx.slice(base, base + CH);
  const si = TL.scenes.findIndex((s) => f >= s.start && f < s.start + s.len); const col = si >= 1 && si <= 5 ? ACRO[KEYS[si - 1]] : "#FFD166";
  if (si === TL.scenes.length - 1 && f > sc("end").start + 205) return null;
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1510, zIndex: 70, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", padding: "12px 26px", borderRadius: 30, background: "rgba(6,10,22,.82)", boxShadow: "0 8px 30px rgba(0,0,0,.4)", fontFamily: F, fontWeight: 900, fontSize: 52, color: "#fff" }}>
      {shown.map((o) => <span key={o.n} style={{ color: o.n === i ? col : "#fff", transform: o.n === i ? "scale(1.04)" : undefined, display: "inline-block" }}>{o.w.w}</span>)}
    </div></div>;
};
const GE: Gest2[] = [
  { type: "present", from: wf("hook", "Here") - 6, to: wf("hook", "five") + 70, hand: "R" },
  { type: "point", from: lw("seo", "Useful") + sc("seo").start - 4, to: wf("seo", "titles") + 20, hand: "R", angle: -40 },
  { type: "explain", from: wf("seo", "technically") - 6, to: wf("seo", "visibility") + 10, hand: "L" },
  { type: "present", from: wf("aeo", "Give") - 6, to: wf("aeo", "questions") + 10, hand: "R" },
  { type: "explain", from: wf("aeo", "headings") - 6, to: wf("aeo", "answers") + 14, hand: "R" },
  { type: "point", from: wf("geo", "Publish") - 4, to: wf("geo", "evidence") + 14, hand: "R", angle: -35 },
  { type: "both", from: wf("geo", "reference") - 10, to: wf("geo", "content") + 14 },
  { type: "present", from: wf("aio", "broader") - 6, to: wf("aio", "approach") + 20, hand: "R" },
  { type: "point", from: wf("aio", "systems") - 6, to: wf("aio", "content", 1) + 14, hand: "R", angle: -30 },
  { type: "point", from: wf("sxo", "fast") - 8, to: wf("sxo", "mobile") + 24, hand: "R", angle: -38 },
  { type: "explain", from: wf("sxo", "accessible") - 4, to: wf("sxo", "navigate") + 18, hand: "L" },
  { type: "present", from: wf("end", "Help") - 4, to: wf("end", "trust") + 10, hand: "R" },
  { type: "invite", from: wf("end", "Save") - 4, to: wf("end", "guide") + 10 },
];
const Robot: React.FC = () => {
  const f = useCurrentFrame(); const hook = f < sc("seo").start + 6; const end = f >= sc("end").start;
  const big = prog(f, sc("end").start + 196, sc("end").start + 226, eio3); const W = hook ? 300 : end ? 232 + big * 150 : 232; const FEET = hook ? 1500 : 1478;
  const left = end ? 24 + big * (540 - W / 2 - 24) : 24;
  const rp = pose2(f, { lip: { fps: 30, a: TL.lip }, speaking: TL.lines.map((l) => [l.sf, l.ef] as [number, number]), gestures: GE, seed: 5 });
  const jump = hook ? 0 : -Math.max(0, 1 - Math.abs(f - (sc("seo").start + 6)) / 8) * 0;
  return <div style={{ position: "absolute", left, top: FEET - 262 * (W / 200) + jump, zIndex: 65 }}><Robot2 pose={rp} width={W} shadow /></div>;
};

/* ------------------------------ scene wrapper ------------------------------ */
/** camera pulse on each narrated cue (a 16-frame push + slight tilt) + slow push-in, so no hold is ever still */
const Pulse: React.FC<{ cues: number[]; children: React.ReactNode }> = ({ cues, children }) => {
  const f = useCurrentFrame(); let sc2 = 1, r = 0;
  for (const c of cues) { const t = f - c; if (t >= 0 && t < 16) { const k = Math.sin((Math.PI * t) / 16); sc2 += 0.03 * k; r += (c % 2 ? 1 : -1) * 0.4 * k; } }
  const push = 1 + 0.025 * Math.min(1, f / 280);
  return <AbsoluteFill style={{ transform: `scale(${sc2 * push}) rotate(${r}deg)`, transformOrigin: "540px 640px" }}>{children}</AbsoluteFill>;
};
const Scene: React.FC<{ id: string; bg: string; children: React.ReactNode; origin?: [number, number]; plain?: boolean; cues?: number[] }> = ({ id, bg, children, origin = [540, 200], plain, cues = [] }) => {
  const s = sc(id); const last = id === TL.scenes[TL.scenes.length - 1].id;
  return <Sequence from={s.start} durationInFrames={s.len + (last ? 0 : TR)}><Reveal origin={origin} on={!plain}><AbsoluteFill style={{ background: bg }}><Pulse cues={cues}>{children}</Pulse></AbsoluteFill></Reveal></Sequence>;
};
const Drift: React.FC<{ children: React.ReactNode; amt?: number }> = ({ children, amt = 0.05 }) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ transform: `scale(${1 + amt * Math.min(1, f / 300)}) translate(${Math.sin(f / 70) * 4}px, ${Math.cos(f / 90) * 3}px)` }}>{children}</AbsoluteFill>; };
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Grid: React.FC<{ c: string }> = ({ c }) => { const f = useCurrentFrame(); return <><AbsoluteFill>{Array.from({ length: 34 }, (_, i) => { const sp = 0.4 + hsh(i) * 1.2; const y = (1500 - ((f * sp + hsh(i + 9) * 1500) % 1500)) + 250; const x = hsh(i + 3) * 1060 + Math.sin(f / 40 + i) * 14; const r = 3 + hsh(i + 5) * 5; return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: c, opacity: 0.18 + 0.3 * Math.abs(Math.sin(f / 18 + i)) }} />; })}</AbsoluteFill><AbsoluteFill style={{ opacity: 0.5, backgroundImage: `linear-gradient(${c}14 1px, transparent 1px), linear-gradient(90deg, ${c}14 1px, transparent 1px)`, backgroundSize: "90px 90px", backgroundPosition: `${f * 0.3}px ${f * 0.2}px`, maskImage: "radial-gradient(ellipse at 50% 40%, #000 20%, transparent 75%)" }} /></>; };

/* ------------------------------ 1. HOOK ------------------------------ */
const HookB: React.FC = () => {
  const f = useCurrentFrame(); const t0 = wf("hook", "five") - 6; const lit = [0, 1, 2, 3, 4].map((i) => prog(f, t0 + i * 14 + 30, t0 + i * 14 + 60));
  const tt = prog(f, 6, 26), tt2 = prog(f, 22, 44);
  return <>
    <div style={{ position: "absolute", left: 0, top: 420 }}><Shop3D width={1080} height={900} dur={sc("hook").len + 20} lit={lit} a0={0.75} a1={0.05} r0={17} r1={11.5} h0={8.4} h1={5.6} /></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 262, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 76, lineHeight: 1.04, color: INK }}>
      <div style={{ opacity: tt, transform: `translateY(${(1 - tt) * 40}px)` }}>SEO ALONE IS NOT</div>
      <div style={{ opacity: tt2, transform: `translateY(${(1 - tt2) * 40}px)` }}>THE WHOLE <span style={{ background: "linear-gradient(90deg,#2F6BFF,#E83CC0)", WebkitBackgroundClip: "text", color: "transparent" }}>PICTURE</span></div></div>
    <div style={{ position: "absolute", left: 330, right: 30, top: 1352, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: "#4A5568", opacity: prog(f, 50, 70) }}>EXAMPLE BUSINESS · ILLUSTRATIVE 3D MODEL</div>
  </>;
};

/* ------------------------------ 2. SEO ------------------------------ */
const SeoB: React.FC = () => {
  const f = useCurrentFrame(); const c = ACRO.SEO; const dTime = lw("seo", "discover"); const mid = lw("seo", "Useful") - 14;
  const flow = prog(f, 28, 60) * (1 - prog(f, mid, mid + 16)); const ph = prog(f, mid, mid + 24);
  const q = "coffee shop near me"; const typed = Math.max(0, Math.min(q.length, Math.floor((f - (mid + 20)) / 3.2)));
  const cardAt = (i: number) => mid + 66 + i * 12;
  const hl = (t: string, at: number) => <span style={{ background: f > at ? `${c}33` : "transparent", fontWeight: f > at ? 800 : 500, borderRadius: 4, padding: "0 2px" }}>{t}</span>;
  const pk = (x: number) => ((f * 0.022 + x) % 1);
  const nodes: { x: number; label: string; sub: string }[] = [{ x: 170, label: "YOUR WEBSITE", sub: "pages + links" }, { x: 540, label: "GOOGLE INDEX", sub: "crawled + stored" }, { x: 910, label: "SEARCH RESULTS", sub: "what people see" }];
  return <>
    <Grid c={c} />
    <Head k="SEO" labelAt={dTime} />
    {/* indexing diagram */}
    <div style={{ position: "absolute", inset: 0, opacity: flow, transformOrigin: "540px 800px", transform: `scale(${(0.9 + 0.1 * flow) * 1.14})` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1].map((i) => { const a = nodes[i].x + 105, b = nodes[i + 1].x - 105; const lp = prog(f, 36 + i * 24, 70 + i * 24); return <g key={i}><line x1={a} y1={800} x2={a + (b - a) * lp} y2={800} stroke={c} strokeWidth={6} strokeDasharray="14 12" />
          {lp > 0.99 ? [0, 1, 2].map((k) => <circle key={k} cx={a + (b - a) * ((pk(0) + k / 3) % 1)} cy={800} r={9} fill="#fff" />) : null}</g>; })}
      </svg>
      {nodes.map((n, i) => { const p = prog(f, 24 + i * 22, 44 + i * 22); return <div key={i} style={{ position: "absolute", left: n.x - 100, top: 660, width: 200, height: 250, opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`, borderRadius: 26, background: "rgba(255,255,255,.06)", border: `3px solid ${c}`, boxShadow: `0 0 36px ${c}44`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F, color: "#fff", textAlign: "center" }}>
        <div style={{ fontSize: 72, lineHeight: 1 }}>{["🏪", "🗂️", "🔎"][i]}</div><div style={{ fontWeight: 900, fontSize: 26, marginTop: 8 }}>{n.label}</div><div style={{ fontWeight: 600, fontSize: 22, color: "#9DB0D9" }}>{n.sub}</div></div>; })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 34, color: "#fff", opacity: prog(f, dTime - 6, dTime + 10) }}>PEOPLE <span style={{ color: c }}>DISCOVER</span> YOUR WEBSITE</div>
    </div>
    {/* phone with search */}
    <Phone x={280} y={470} w={520} h={800} color={c} at={mid} tilt={-4}>
      <div style={{ padding: "58px 22px 0", fontFamily: F }}>
        <div style={{ height: 76, borderRadius: 38, background: "#fff", border: "3px solid #D9DEE9", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontSize: 30, fontWeight: 600, color: "#1B2236", boxShadow: "0 6px 16px rgba(0,0,0,.12)" }}>
          <span style={{ color: c }}>🔍</span><span>{q.slice(0, typed)}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>|</span></span></div>
        <div style={{ fontSize: 22, color: "#6B7488", fontWeight: 700, margin: "14px 4px 4px" }}>ILLUSTRATIVE RESULTS · NOT A REAL RANKING</div>
        {["Corner Cafe (example)", "YOUR COFFEE SHOP (example)", "Bean Street (example)"].map((t, i) => { const p = prog(f, cardAt(i), cardAt(i) + 14); const mine = i === 1;
          return <div key={i} style={{ marginTop: 10, padding: "14px 16px", borderRadius: 18, background: mine ? `${c}12` : "#fff", border: mine ? `3px solid ${c}` : "2px solid #E3E7F0", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, boxShadow: mine && f > wf("seo", "relevant") - 10 ? `0 0 26px ${c}88` : "none" }}>
            <div style={{ fontSize: 20, color: "#5A6478", fontWeight: 600 }}>{mine ? "yourcoffeeshop.example" : i ? "beanstreet.example" : "cornercafe.example"}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#1A47D0", marginTop: 2, lineHeight: 1.08 }}>{mine ? hl("Coffee Shop in Dubai Marina | Fresh Roasts", wf("seo", "descriptive") - sc("seo").start - 8) : t}</div>
            <div style={{ fontSize: 24, color: "#3A4357", marginTop: 4, lineHeight: 1.18 }}>{mine ? <>Fresh {hl("coffee", wf("seo", "keywords") - sc("seo").start - 10)} and pastries. {hl("Opening hours", wf("seo", "Useful") - sc("seo").start - 4)}, menu and location.</> : "Example description of another local business."}</div></div>; })}
      </div>
    </Phone>
    <Bubble x={14} y={640} w={262} text="USEFUL CONTENT" color={c} at={lw("seo", "Useful")} side="L" />
    <Bubble x={14} y={780} w={262} text="DESCRIPTIVE TITLE" color={c} at={lw("seo", "descriptive")} side="L" />
    <Bubble x={806} y={740} w={262} text="RELEVANT KEYWORDS" color={c} at={lw("seo", "relevant")} side="R" />
    <Bubble x={806} y={900} w={262} text="HEALTHY SITE" color={c} at={lw("seo", "technically")} side="R" />
    <Note text="RECREATED INTERFACE · HYPOTHETICAL RESULTS" />
  </>;
};

/* ------------------------------ 3. AEO ------------------------------ */
const AeoB: React.FC = () => {
  const f = useCurrentFrame(); const c = ACRO.AEO; const qAt = lw("aeo", "Give") - 4, mAt = lw("aeo", "headings") - 4, aAt = lw("aeo", "helpful"), vAt = lw("aeo", "search", 0) + 2;
  const para = [0.98, 0.92, 0.99, 0.85, 0.96, 0.9, 0.97, 0.7]; const m = prog(f, mAt, mAt + 30, eio3);
  const qp = prog(f, qAt, qAt + 16); const ap = prog(f, aAt, aAt + 18); const hp = prog(f, mAt + 10, mAt + 26); const vp = prog(f, vAt, vAt + 16);
  return <>
    <Grid c={c} />
    <Head k="AEO" labelAt={lw("aeo", "questions")} />
    <div style={{ position: "absolute", left: 80, top: 480, width: 920, borderRadius: 28, background: "rgba(255,255,255,.07)", border: "3px solid #667", padding: "24px 30px 18px", height: 330 - 200 * m, overflow: "hidden", opacity: prog(f, 10, 26) * (1 - m) }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 24, color: "#B9C4DD", letterSpacing: 2 }}>BEFORE · ONE LONG PARAGRAPH</div>
      {para.map((w, i) => <div key={i} style={{ width: `${w * 100}%`, height: 16 - 12 * m, borderRadius: 8, background: "#7B86A0", marginTop: 14 - 8 * m }} />)}
    </div>
    <div style={{ position: "absolute", left: 80, top: 500, opacity: hp, transform: `scale(${0.8 + 0.2 * hp})`, transformOrigin: "left center", padding: "8px 22px", borderRadius: 14, background: c, color: INK, fontFamily: F, fontWeight: 900, fontSize: 30, letterSpacing: 2 }}>H2 · OPENING HOURS</div>
    <div style={{ position: "absolute", left: 80, top: 880 - 300 * m, width: 920, padding: "20px 26px", borderRadius: 26, background: "#fff", boxShadow: `0 0 40px ${c}66`, opacity: qp, transform: `translateY(${(1 - qp) * 50}px) scale(${0.92 + 0.08 * qp})`, display: "flex", gap: 22, alignItems: "center", zIndex: 3 }}>
      <div style={{ width: 88, height: 88, flex: "0 0 88px", borderRadius: 44, background: c, color: INK, fontFamily: F, fontWeight: 900, fontSize: 66, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * Math.sin(f / 5)}) rotate(${Math.sin(f / 9) * 8}deg)` }}>?</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 44, color: INK, lineHeight: 1.08 }}>What time does the coffee shop open?</div></div>
    <div style={{ position: "absolute", left: 80, top: 770, width: 920, padding: "22px 28px", borderRadius: 26, background: "rgba(255,255,255,.08)", border: `3px solid ${c}`, opacity: ap, transform: `translateY(${(1 - ap) * 40}px)` }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 26, color: c, letterSpacing: 2 }}>CLEAR ANSWER</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 48, color: "#fff", lineHeight: 1.1, marginTop: 6 }}>Open daily · 7:00 am – 6:00 pm <span style={{ color: "#19C37D" }}>✓</span></div>
      <div style={{ fontFamily: F, fontWeight: 600, fontSize: 28, color: "#B9C4DD", marginTop: 8 }}>Example answer, written for a real customer question.</div></div>
    <div style={{ position: "absolute", left: 300, top: 1040, width: 740, height: 150, borderRadius: 40, background: "rgba(255,255,255,.07)", border: `2px solid ${c}88`, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", opacity: vp, transform: `translateY(${(1 - vp) * 40}px)` }}>
      <div style={{ fontSize: 66 }}>🔊</div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", height: 100 }}>{Array.from({ length: 13 }, (_, i) => <div key={i} style={{ width: 12, borderRadius: 6, background: c, height: 18 + 70 * Math.abs(Math.sin(f / 4 + i * 0.7) * Math.cos(f / 9 + i)) }} />)}</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 24, color: "#fff", lineHeight: 1.15 }}>VOICE ASSISTANT<br /><span style={{ color: c }}>reads your answer</span></div></div>
    <Note text="ILLUSTRATIVE EXAMPLE · NO FEATURED-ANSWER GUARANTEE" />
  </>;
};

/* ------------------------------ 4. GEO ------------------------------ */
const GeoB: React.FC = () => {
  const f = useCurrentFrame(); const c = ACRO.GEO; const ref = lw("geo", "reference");
  return <>
    <Grid c={c} />
    <div style={{ position: "absolute", left: 0, top: -70 }}><OffthreadVideo src={staticFile("ep50/geo-flow.mp4")} muted style={{ width: 1080, height: 1920 }} /></div>
    <Head k="GEO" labelAt={ref - 8} />
    <div style={{ position: "absolute", left: 270, right: 30, top: 1392, display: "flex", gap: 14, opacity: prog(f, lw("geo", "original"), lw("geo", "original") + 14) }}>
      {["ORIGINAL", "TRUSTWORTHY", "EVIDENCE"].map((t, i) => <div key={t} style={{ flex: 1, textAlign: "center", padding: "10px 0", borderRadius: 14, fontFamily: F, fontWeight: 900, fontSize: 26, color: "#fff", border: `3px solid ${c}`, background: f > lw("geo", ["original", "trustworthy", "evidence"][i]) ? c : "transparent", transition: "none" }}>{t}</div>)}
    </div>
    <Note text="ILLUSTRATION · NOT A REAL AI RESPONSE · arXiv 2311.09735" at={20} />
  </>;
};

/* ------------------------------ 5. AIO ------------------------------ */
const NODES = [{ k: "NAME", v: "Example Coffee" }, { k: "LOCATION", v: "Marina Walk" }, { k: "HOURS", v: "7:00 – 18:00" }, { k: "PRODUCTS", v: "Coffee · Pastries" }, { k: "CONTACT", v: "+971 00 000 0000" }, { k: "WEBSITE", v: "yourshop.example" }];
const AioB: React.FC = () => {
  const f = useCurrentFrame(); const c = ACRO.AIO; const CX = 540, CY = 905;
  const cues = [lw("aio", "business"), lw("aio", "details"), lw("aio", "consistent"), lw("aio", "information"), lw("aio", "accurate"), lw("aio", "website")];
  const sysAt = lw("aio", "systems"); const sp = prog(f, sysAt, sysAt + 20); const wob = Math.sin(f / 45) * 14;
  const centerP = prog(f, 56, 80, eio3);
  return <>
    <Grid c={c} />
    <Head k="AIO" labelAt={lw("aio", "approach")} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 436, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 28, color: "#C9B8FF", opacity: prog(f, lw("aio", "broader"), lw("aio", "broader") + 14) }}>BROADER · OVERLAPS WITH AEO AND GEO</div>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {NODES.map((n, i) => { const ang = ((-90 + i * 60 + wob) * Math.PI) / 180; const x = CX + 335 * Math.cos(ang), y = CY + 300 * Math.sin(ang); const lp = prog(f, cues[i] + 6, cues[i] + 30, eio3);
        const t = (f * 0.02 + i * 0.17) % 1; return <g key={i}><line x1={CX} y1={CY} x2={CX + (x - CX) * lp} y2={CY + (y - CY) * lp} stroke={c} strokeWidth={5} opacity={0.85} />
          {lp > 0.99 ? <circle cx={CX + (x - CX) * t} cy={CY + (y - CY) * t} r={8} fill="#fff" /> : null}</g>; })}
      {sp > 0 ? <><line x1={925} y1={1300} x2={925 + (CX + 90 - 925) * sp} y2={1300 + (CY + 80 - 1300) * sp} stroke="#fff" strokeWidth={5} strokeDasharray="12 10" />
        {[0, 1, 2].map((k) => { const q = ((f - sysAt) / 50 + k / 3) % 1; return <circle key={k} cx={CX} cy={CY} r={120 + q * 220} fill="none" stroke={c} strokeWidth={4} opacity={(1 - q) * 0.6 * sp} />; })}</> : null}
    </svg>
    <div style={{ position: "absolute", left: CX - 125, top: CY - 125, width: 250, height: 250, borderRadius: 125, transform: `scale(${centerP})`, background: "radial-gradient(circle at 32% 28%, #C9B8FF 0%, #8B5CF6 38%, #3A1E8A 100%)", boxShadow: `0 0 70px ${c}AA, inset 0 0 40px rgba(255,255,255,.35)`, border: "3px solid rgba(255,255,255,.55)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 34, color: "#fff", lineHeight: 1.05 }}>YOUR<br />COFFEE<br />SHOP</div>
    {NODES.map((n, i) => { const ang = ((-90 + i * 60 + wob) * Math.PI) / 180; const x = CX + 335 * Math.cos(ang), y = CY + 300 * Math.sin(ang); const p = prog(f, cues[i] + 4, cues[i] + 20); const ok = prog(f, lw("aio", "accurate") + i * 5, lw("aio", "accurate") + i * 5 + 10);
      return <div key={i} style={{ position: "absolute", left: x - 122, top: y - 48, width: 244, height: 96, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, borderRadius: 24, background: "linear-gradient(145deg, rgba(139,92,246,.55), rgba(40,24,100,.75))", border: "2px solid rgba(255,255,255,.5)", boxShadow: `0 10px 30px rgba(0,0,0,.4), 0 0 26px ${c}66`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: F, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 28, letterSpacing: 2 }}>{n.k}</div><div style={{ fontWeight: 600, fontSize: 24, color: "#E3DAFF" }}>{n.v}</div>
        <div style={{ position: "absolute", right: -12, top: -14, width: 40, height: 40, borderRadius: 20, background: "#19C37D", color: "#fff", fontSize: 26, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ok})` }}>✓</div></div>; })}
    <div style={{ position: "absolute", left: 810, top: 1300, width: 230, height: 100, borderRadius: 26, opacity: sp, transform: `scale(${0.8 + 0.2 * sp})`, background: "rgba(255,255,255,.1)", border: "3px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 26, color: "#fff", lineHeight: 1.1 }}><div>AI SYSTEM<br /><span style={{ color: c, fontSize: 24 }}>reads this data</span></div></div>
    <Note text="ILLUSTRATIVE GRAPH · NOT PERMANENT AI MEMORY" />
  </>;
};

/* ------------------------------ 6. SXO ------------------------------ */
const SxoB: React.FC = () => {
  const f = useCurrentFrame(); const c = ACRO.SXO; const dAt = lw("sxo", "discovers"), mk = lw("sxo", "Make");
  const jp = prog(f, 30, 60); const steps = ["DISCOVER", "CLICK", "BROWSE", "ORDER"]; const icons = ["🔍", "👆", "📖", "🛒"]; const stepAt = [dAt - 16, dAt + 8, dAt + 26, dAt + 44];
  const move = prog(f, mk - 34, mk - 8, eio3); const ph = prog(f, mk - 20, mk + 4); const cnt = prog(f, mk + 16, mk + 60, eio3);
  const chip = (t: string, w: string) => { const at = lw("sxo", w); const p = prog(f, at, at + 12); return <div key={t} style={{ padding: "8px 18px", borderRadius: 24, fontFamily: F, fontWeight: 900, fontSize: 28, background: p > 0.5 ? c : "rgba(255,255,255,.08)", color: p > 0.5 ? INK : "#9DB0D9", border: `3px solid ${c}`, transform: `scale(${0.92 + 0.12 * p})` }}>{p > 0.5 ? "✓ " : ""}{t}</div>; };
  const cx = (i: number) => 190 + i * 233; const walkX = cx(0) + (cx(3) - cx(0)) * jp;
  return <>
    <Grid c={c} />
    <Head k="SXO" labelAt={dAt - 4} />
    <div style={{ position: "absolute", left: 0, top: 450 + 400 * (1 - move), width: 1080, height: 260, transform: `scale(${1.1 - 0.3 * move})`, transformOrigin: "50% 0" }}>
      <svg width={1080} height={260} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={cx(0)} y1={70} x2={cx(0) + (cx(3) - cx(0)) * jp} y2={70} stroke={c} strokeWidth={7} strokeDasharray="14 10" />
        {steps.map((st, i) => { const on = f >= stepAt[i]; return <g key={st}><circle cx={cx(i)} cy={70} r={on ? 42 : 30} fill={on ? c : "#1A2440"} stroke={c} strokeWidth={5} />
          <text x={cx(i)} y={84} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={on ? 40 : 0} fill={INK}>{on ? i + 1 : ""}</text>
          <text x={cx(i)} y={150} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill={on ? "#fff" : "#6F7FA6"}>{st}</text>
          <text x={cx(i)} y={218} textAnchor="middle" fontSize={54} opacity={on ? 1 : 0.35}>{icons[i]}</text></g>; })}
        <circle cx={walkX} cy={70} r={11} fill="#fff" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: -6, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: "#9DB0D9", opacity: prog(f, 20, 36) }}>WHAT HAPPENS AFTER THEY DISCOVER YOU</div>
    </div>
    <Phone x={210} y={705} w={330} h={540} color="#D74343" at={mk - 24} tilt={6}>
      <div style={{ position: "relative", height: "100%", fontFamily: F, background: "#F7F4EA" }}>
        <div style={{ position: "absolute", left: 6, top: 52, fontSize: 14, color: "#9a9", fontWeight: 600 }}>menu | about | contact | blog | shop | news | jobs</div>
        <div style={{ position: "absolute", left: 10, top: 90, width: 160, height: 120, background: "#E5A78F", border: "2px solid #aaa" }} /><div style={{ position: "absolute", left: 110, top: 140, width: 190, height: 110, background: "#9ACFE0", border: "2px solid #aaa" }} />
        <div style={{ position: "absolute", left: 10, top: 290, fontSize: 13, color: "#777", lineHeight: 1.1, width: 300 }}>hours maybe somewhere below, see page 3 of our story about beans and the founder and the roast profile and our partners and more text text text text</div>
        <div style={{ position: "absolute", left: 190, top: 360, padding: "6px 12px", background: "#bbb", color: "#fff", fontSize: 14 }}>order?</div>
        <div style={{ position: "absolute", left: 22, top: 210, right: 22, padding: 12, background: "#fff", border: "3px solid #D74343", fontWeight: 800, fontSize: 19, color: "#D74343", boxShadow: "0 8px 20px rgba(0,0,0,.3)" }}>SUBSCRIBE NOW!!<br /><span style={{ fontSize: 13, color: "#666" }}>tiny close button →</span></div>
        <div style={{ position: "absolute", left: 150, top: 440, width: 44, height: 44, borderRadius: 22, border: "6px solid #ddd", borderTopColor: "#D74343", transform: `rotate(${f * 14}deg)` }} />
      </div></Phone>
    <Phone x={610} y={705} w={330} h={540} color={c} at={mk - 12} tilt={-6}>
      <div style={{ height: "100%", fontFamily: F, background: "#fff" }}>
        <div style={{ height: 70, marginTop: 40, background: c, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", color: INK, fontWeight: 900, fontSize: 26 }}><span>Example Coffee</span><span>☰</span></div>
        <div style={{ height: 150, background: "linear-gradient(135deg,#C9A27A,#7A4B2A)", margin: 14, borderRadius: 18, display: "flex", alignItems: "flex-end", padding: 14, color: "#fff", fontWeight: 900, fontSize: 28 }}>Fresh roasts daily</div>
        <div style={{ padding: "0 18px", fontSize: 25, fontWeight: 700, color: "#1B2236", lineHeight: 1.25 }}>Open 7:00 – 18:00<br /><span style={{ fontWeight: 500, color: "#5A6478" }}>Marina Walk · Dubai</span></div>
        <div style={{ margin: "16px 18px 0", height: 78, borderRadius: 39, background: c, color: INK, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${20 + 14 * Math.sin(f / 6)}px ${c}`, transform: `scale(${1 + 0.02 * Math.sin(f / 6)})` }}>ORDER NOW</div>
      </div></Phone>
    <div style={{ position: "absolute", left: 210, top: 656, width: 330, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 30, color: "#FF8A8A", opacity: ph }}>HARD TO USE</div>
    <div style={{ position: "absolute", left: 610, top: 656, width: 330, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 30, color: c, opacity: ph }}>EASY TO USE</div>
    <div style={{ position: "absolute", left: 275, top: 1215, width: 200, padding: "6px 0", borderRadius: 26, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 34, background: "#2A0E12", border: "3px solid #D74343", color: "#FF8A8A", opacity: ph, fontVariantNumeric: "tabular-nums" }}>{(4.7 * cnt).toFixed(1)} s</div>
    <div style={{ position: "absolute", left: 675, top: 1215, width: 200, padding: "6px 0", borderRadius: 26, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 34, background: "#06251A", border: `3px solid ${c}`, color: c, opacity: ph, fontVariantNumeric: "tabular-nums" }}>{(1.9 * cnt).toFixed(1)} s</div>
    <div style={{ position: "absolute", left: 270, right: 30, top: 1300, opacity: ph, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", rowGap: 10 }}>
      {chip("FAST", "fast")}{chip("MOBILE-FRIENDLY", "mobile")}{chip("ACCESSIBLE", "accessible")}{chip("EASY TO NAVIGATE", "navigate")}</div>
    <Note text="ILLUSTRATIVE · GOOD = LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1" at={mk + 10} />
  </>;
};

/* ------------------------------ 7. END ------------------------------ */
const EndB: React.FC = () => {
  const f = useCurrentFrame(); const t0 = lw("end", "discover"); const card = prog(f, 196, 226, eio3);
  const pts: [number, number][] = [[130, 600], [330, 760], [540, 560], [750, 760], [950, 600]];
  const walk = prog(f, lw("end", "Help"), lw("end", "business") + 10, (t) => t); const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const pos = (() => { const u = walk * 4; const i = Math.min(3, Math.floor(u)); const t = u - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; })();
  const lits = [0, 1, 2, 3, 4].map((i) => prog(f, 20 + i * 12, 50 + i * 12));
  return <>
    <div style={{ position: "absolute", left: 0, top: 820 }}><Shop3D width={1080} height={700} dur={320} a0={0.1} a1={-0.35} r0={11.5} r1={9.8} h0={5.4} h1={5.0} lit={[1, 1, 1, 1, 1].map((v, i) => v * lits[i])} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 52, lineHeight: 1.04, color: INK, opacity: prog(f, 2, 20) * (1 - card) }}>DISCOVER · UNDERSTAND · TRUST</div>
    <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - card }}>
      <path d={path} stroke="#9AA3B5" strokeWidth={8} fill="none" strokeDasharray="4 16" strokeLinecap="round" opacity={lits[0]} />
      {KEYS.map((k, i) => <g key={k} transform={`translate(${pts[i][0]},${pts[i][1]}) scale(${lits[i]})`}><circle r={62} fill={ACRO[k]} stroke="#fff" strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill={k === "AEO" || k === "SXO" ? INK : "#fff"}>{k}</text></g>)}
      {walk > 0 ? <g transform={`translate(${pos[0]},${pos[1] - 100})`}><circle r={22} fill="#2A1D14" /><rect x={-16} y={18} width={32} height={50} rx={16} fill="#E83CC0" /><rect x={12} y={34} width={12} height={20} rx={3} fill="#9FD8FF" stroke={INK} strokeWidth={2} /></g> : null}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 870, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#4A5568", opacity: prog(f, 80, 100) * (1 - card) }}>CONCEPTUAL FRAMEWORK · NOT A REQUIRED SEQUENCE</div>
    <AbsoluteFill style={{ opacity: card, background: "radial-gradient(circle at 50% 38%, #12254a 0%, #060b16 72%)" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 300, textAlign: "center", fontFamily: F, color: "#fff", transform: `translateY(${(1 - card) * 60}px)` }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#35F2FF", letterSpacing: 6 }}>AGENTOON.AI</div>
        <div style={{ fontSize: 86, fontWeight: 900, lineHeight: 1.04, marginTop: 18 }}>5 CONCEPTS.<br />ONE CONNECTED<br />BUSINESS.</div>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 34 }}>{KEYS.map((k) => <div key={k} style={{ padding: "10px 22px", borderRadius: 30, background: ACRO[k], color: k === "AEO" || k === "SXO" ? INK : "#fff", fontWeight: 900, fontSize: 36 }}>{k}</div>)}</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: "#B6F24A", marginTop: 44 }}>Follow @agentoon.ai</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#B9C8E6", marginTop: 10 }}>Real AI Tools • Skills • Automation</div></div>
    </AbsoluteFill>
  </>;
};

const CUES: Record<string, number[]> = {
  hook: [0, 1, 2, 3, 4].map((i) => wf("hook", "five") - 6 + i * 14 + 40),
  seo: [lw("seo", "discover"), lw("seo", "Useful") - 14, lw("seo", "Useful") + 52, lw("seo", "Useful"), lw("seo", "descriptive"), lw("seo", "relevant"), lw("seo", "technically"), lw("seo", "visibility")],
  aeo: [lw("aeo", "Give") - 4, lw("aeo", "questions"), lw("aeo", "headings") - 4, lw("aeo", "helpful"), lw("aeo", "search") + 2, lw("aeo", "understand")],
  geo: [15, 36, 72, 88, 112, 138, 158, 178, lw("geo", "evidence"), lw("geo", "reference")],
  aio: [lw("aio", "approach"), lw("aio", "business"), lw("aio", "details"), lw("aio", "consistent"), lw("aio", "information"), lw("aio", "accurate"), lw("aio", "website"), lw("aio", "systems"), lw("aio", "interpret")],
  sxo: [lw("sxo", "discovers") - 16, lw("sxo", "discovers") + 8, lw("sxo", "discovers") + 26, lw("sxo", "discovers") + 44, lw("sxo", "Make") - 20, lw("sxo", "fast"), lw("sxo", "mobile"), lw("sxo", "accessible"), lw("sxo", "navigate")],
  end: [20, 34, 48, 62, 76, lw("end", "Help"), lw("end", "trust"), 196],
};
const Hook: React.FC = () => <Scene cues={CUES.hook} id="hook" bg={`linear-gradient(180deg,${CREAM} 0%,#E7DCC8 100%)`} plain><HookB /></Scene>;
const Seo: React.FC = () => <Scene cues={CUES.seo} id="seo" bg={NAVY} origin={[SLOT(0).x + PW / 2, SLOT(0).y + PH / 2]}><SeoB /></Scene>;
const Aeo: React.FC = () => <Scene cues={CUES.aeo} id="aeo" bg={NAVY} origin={[SLOT(1).x + PW / 2, SLOT(1).y + PH / 2]}><AeoB /></Scene>;
const Geo: React.FC = () => <Scene cues={CUES.geo} id="geo" bg="#160B24" origin={[SLOT(2).x + PW / 2, SLOT(2).y + PH / 2]}><GeoB /></Scene>;
const Aio: React.FC = () => <Scene cues={CUES.aio} id="aio" bg={`radial-gradient(ellipse at 50% 45%, #1C1244 0%, #080B1A 70%)`} origin={[SLOT(3).x + PW / 2, SLOT(3).y + PH / 2]}><AioB /></Scene>;
const Sxo: React.FC = () => <Scene cues={CUES.sxo} id="sxo" bg={NAVY} origin={[SLOT(4).x + PW / 2, SLOT(4).y + PH / 2]}><SxoB /></Scene>;
const End: React.FC = () => <Scene cues={CUES.end} id="end" bg={`linear-gradient(180deg,${CREAM} 0%,#E7DCC8 100%)`} origin={[540, 1100]}><EndB /></Scene>;

/* ------------------------------ composition ------------------------------ */
export const Ep50: React.FC = () => {
  return <AbsoluteFill style={{ background: "#070C1A" }}>
    <Hook /><Seo /><Aeo /><Geo /><Aio /><Sxo /><End />
    <Hud /><Robot /><Subs />
    <Audio src={staticFile("audio/ep50-mix.wav")} />
  </AbsoluteFill>;
};
