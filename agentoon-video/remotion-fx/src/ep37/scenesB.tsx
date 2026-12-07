import React from "react";
import { Img, staticFile } from "remotion";
import GH from "../../public/data/ep37-github.json";
import { K, sans, mono } from "../ep36/tokens";
import { E, pr, easeOut, clamp, Typed, Tag, Crop, cue, SK, Win, Label, Code, Card, ACT } from "./fx37";

type P = { t: number; S: number };
const st = (r: string) => (GH as any)[r]?.stars ?? "";
const rel = (id: string, w: string, S: number, n = 0) => cue(id, w, n) - S;
const fade = (t: number, a: number, b = 10) => pr(t, a, a + b);

/* ---------- 03 PONYTAIL: same task, two arms ---------- */
const Doc: React.FC<{ lines: number; max: number; h: number; color: string; scroll: number }> = ({ lines, max, h, color, scroll }) => (
  <div style={{ position: "relative", width: 200, height: h, overflow: "hidden", borderRadius: 10, background: "#05090d", border: `2px solid ${color}88` }}>
    <div style={{ position: "absolute", left: 10, right: 10, top: 8 - scroll, display: "flex", flexDirection: "column", gap: 4 }}>
      {Array.from({ length: max }).map((_, i) => <div key={i} style={{ height: 6, width: `${40 + ((i * 37) % 55)}%`, marginLeft: (i % 4) * 8, borderRadius: 3, background: i < lines ? color : "transparent", opacity: i < lines ? 0.85 : 0 }} />)}
    </div></div>);
export const Ponytail: React.FC<P> = ({ t, S }) => {
  const sk = SK[2]; const same = rel("p2", "Same", S); const eight = rel("p2", "eight", S); const fifty = rel("p2", "Fifty", S); const our = rel("p2", "Our", S);
  const phase2 = t >= same - 4; const k = E((t - fifty) / 36);
  const A = Math.round(59 - 0 * k), B = Math.round(59 - 10 * k);
  return (<Win sk={sk} t={t} stars={st(sk.repo)}>
    {!phase2 ? <>
      <div style={{ position: "absolute", left: 24, right: 24, top: 24 }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, color: K.white, lineHeight: 1.05 }}>Does it need to exist?</div>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, color: sk.color, lineHeight: 1.05, textShadow: `0 0 30px ${sk.color}77` }}>Smallest change that works.</div></div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 250, background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: 16 }}>
        <Typed t={t - 10} a={0} b={60} size={24} prompt=">" text="/plugin marketplace add DietrichGebert/ponytail" />
        {t > 76 ? <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 22, color: K.mut, marginTop: 8 }}>/plugin install ponytail@ponytail</div> : null}</div>
      <div style={{ position: "absolute", left: 140, top: 420, opacity: fade(t, 30), transform: `translateY(${(1 - fade(t, 30, 16)) * 50}px)` }}>
        <Crop src={sk.img} iw={1080} ih={1920} x={0} y={260} w={1080} h={1000} outW={700} style={{ border: `2px solid ${sk.color}66`, boxShadow: `0 0 50px ${sk.color}33` }} /></div></>
    : <>
      <div style={{ position: "absolute", left: 24, right: 24, top: 14, display: "flex", justifyContent: "space-between" }}><Label color={K.mut}>SAME TASK · SAME START · SAME 8 CHECKS</Label></div>
      {[{ x: 24, c: K.mut, n: "STANDARD", v: A, img: "ep37/cap/arm_A_baseline.png", f: 39 }, { x: 512, c: sk.color, n: "WITH PONYTAIL", v: B, img: "ep37/cap/arm_B_ponytail.png", f: 30 }].map((a, i) => (
        <div key={i} style={{ position: "absolute", left: a.x, top: 62, width: 464 }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: a.c, letterSpacing: 2 }}>{a.n}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 120, color: K.white, fontVariantNumeric: "tabular-nums", textShadow: i ? `0 0 40px ${sk.color}88` : undefined }}>{a.v}</span><span style={{ fontFamily: mono, fontWeight: 800, fontSize: 22, color: K.mut }}>LINES</span></div>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <Doc lines={i ? Math.round(59 - 10 * k) : 59} max={59} h={300} color={a.c} scroll={0} />
            <div style={{ width: 240, fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.mut, lineHeight: 1.5, paddingTop: 6 }}>
              app.js<br /><span style={{ color: K.white, fontSize: 40, fontFamily: sans }}>{i ? Math.round(39 - 9 * k) : 39}</span> lines<br />
              <span style={{ opacity: fade(t, eight + 16), color: K.green, fontSize: 28 }}>✓ 8/8 checks</span></div></div>
          <div style={{ marginTop: 14, borderRadius: 14, overflow: "hidden", border: `2px solid ${a.c}66`, opacity: fade(t, eight + 6) }}><Img src={staticFile(a.img)} style={{ width: 464, display: "block" }} /></div>
        </div>))}
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 14, opacity: fade(t, our) }}>
        <div style={{ padding: "12px 16px", borderRadius: 14, background: "rgba(0,0,0,.7)", border: `2px solid ${K.amber}` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 32, color: K.white }}>−17% lines <span style={{ color: K.mut, fontSize: 22 }}>(59 → 49)</span> · our run, n=1</div>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 15, color: K.mut }}>AUTHOR'S −53% BENCHMARK IS NOT OUR RESULT · REAL RUN · headless Claude Code</div></div></div></>}
  </Win>);
};

/* ---------- 04 CLAUDE-MEM: yesterday / today / tomorrow ---------- */
const Cal: React.FC<{ x: number; day: string; sub: string; on: boolean; c: string; t: number; i: number }> = ({ x, day, sub, on, c, t, i }) => {
  const k = easeOut((t - 8 - i * 8) / 14);
  return (<div style={{ position: "absolute", left: x, top: 20, width: 300, opacity: k, transform: `translateY(${(1 - k) * 40}px) rotateX(${(1 - k) * 40}deg) scale(${on ? 1.05 : 1})` }}>
    <div style={{ height: 40, background: on ? c : "#2a3340", borderRadius: "14px 14px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 26, color: on ? "#0b0b14" : K.mut, letterSpacing: 3 }}>{day}</div>
    <div style={{ height: 110, background: "#f3f1ff", borderRadius: "0 0 14px 14px", display: "flex", alignItems: "center", justifyContent: "center", padding: 10, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 24, color: "#241f4a" }}>{sub}</div></div>);
};
export const Mem: React.FC<P> = ({ t, S }) => {
  const sk = SK[3]; const ev = rel("m1", "Every", S); const rec = rel("m1", "records", S); const br = rel("m1", "brings", S); const nt = rel("m2", "Not", S) - 2; const kp = rel("m2", "Keep", S); const ck = rel("m2", "check", S);
  const phase2 = t >= nt; const c = sk.color;
  return (<Win sk={sk} t={t} stars={st(sk.repo)}>
    <Cal i={0} x={24} day="YESTERDAY" sub="Claude builds the checkout page" on={t < ev} c={c} t={t} />
    <Cal i={1} x={350} day="TODAY" sub="New session. Blank context." on={t >= ev && t < br} c={c} t={t} />
    <Cal i={2} x={676} day="TOMORROW" sub="Continue where you left off" on={t >= br} c={c} t={t} />
    <div style={{ position: "absolute", left: 24, top: 190, display: "flex", gap: 10 }}><Label color={c}>CONCEPT VISUALIZATION · NOT INSTALLED HERE</Label></div>
    {/* session terminals */}
    <div style={{ position: "absolute", left: 24, top: 252, width: 450, opacity: fade(t, 20) }}>
      <Code size={20} lines={[{ t: "> build the checkout page", c: K.mut }, { t: "  Write(checkout.tsx)", c: "#8dffbd" }, { t: "  Edit(cart.ts)", c: "#8dffbd" }, { t: "  ✓ session closed", c: c }]} show={Math.min(4, (t - 24) / 8)} /></div>
    <div style={{ position: "absolute", left: 500, top: 252, width: 460, opacity: fade(t, ev - 4) }}>
      <Code size={20} lines={[{ t: "> continue the checkout page", c: K.mut }, { t: "  ? what checkout page?", c: "#ff9aa2" }]} show={t < br ? 2 : 1} style={{ borderColor: t < br ? K.red : c }} />
      {t >= br ? <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 20, color: c, marginTop: 6 }}>memory: checkout.tsx, cart.ts restored</div> : null}</div>
    {/* memory flow: yesterday -> database -> today */}
    <div style={{ position: "absolute", left: 24, right: 24, top: 440, height: 150 }}>
      <svg width={952} height={170} style={{ position: "absolute", inset: 0 }}>
        <path d="M 120 60 C 300 140, 360 140, 480 85" stroke={c} strokeWidth={4} fill="none" strokeDasharray="14 10" strokeDashoffset={-t * 3} opacity={fade(t, rec - 6)} />
        <path d="M 480 85 C 600 140, 700 140, 840 60" stroke={c} strokeWidth={4} fill="none" strokeDasharray="14 10" strokeDashoffset={-t * 3} opacity={fade(t, br - 6)} /></svg>
      <div style={{ position: "absolute", left: 400, top: 40, width: 160, height: 100, borderRadius: 18, border: `3px solid ${c}`, background: "#14112b", boxShadow: `0 0 40px ${c}66`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: fade(t, rec - 12) }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: c }}>SQLITE</div><div style={{ fontFamily: mono, fontWeight: 700, fontSize: 14, color: K.mut }}>~/.claude-mem</div></div>
      {[0, 1, 2, 3].map((i) => { const a = clamp((t - rec - i * 8) / 30); const b = clamp((t - br - i * 8) / 30); const x = a < 1 ? 80 + a * 400 : 480 + b * 380; const y = a < 1 ? 50 + Math.sin(a * Math.PI) * 50 : 90 - Math.sin(b * Math.PI) * 40; return t > rec + i * 8 ? <div key={i} style={{ position: "absolute", left: x, top: y, width: 54, height: 36, borderRadius: 8, background: c, opacity: 0.9, boxShadow: `0 0 20px ${c}` }} /> : null; })}</div>
    {!phase2 ? <>
      <div style={{ position: "absolute", left: 24, right: 24, top: 604, opacity: fade(t, ev + 30) }}>
        <div style={{ background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: 14 }}><Typed t={t - ev - 34} a={0} b={26} size={26} prompt="$" text="npx claude-mem install" /></div></div>
      <div style={{ position: "absolute", left: 160, top: 740, opacity: fade(t, br), transform: `translateY(${(1 - fade(t, br, 16)) * 40}px)` }}>
        <Crop src={sk.img} iw={1080} ih={1920} x={0} y={0} w={1080} h={900} outW={640} style={{ border: `2px solid ${c}66`, boxShadow: `0 0 50px ${c}33` }} /></div></>
    : <div style={{ position: "absolute", left: 24, right: 24, top: 596, display: "flex", flexDirection: "column", gap: 10 }}>
      {[{ a: nt + 4, c: K.amber, h: "NOT TESTED HERE", b: "Installer needs an account choice, optional paid trial and cloud sync." }, { a: kp, c: K.green, h: "KEEP SECRETS OUT", b: "Wrap anything in <private> tags and it is never stored." }, { a: ck, c: c, h: "CHECK PRIVACY + SIGN-IN FIRST", b: "Memory may be incomplete or wrong. Choose local options." }].map((x, i) => (
        <div key={i} style={{ opacity: fade(t, x.a), transform: `translateX(${(1 - fade(t, x.a, 12)) * 90 * (i % 2 ? 1 : -1)}px)`, padding: "8px 18px", borderRadius: 16, background: "rgba(0,0,0,.6)", border: `2px solid ${x.c}` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: x.c, letterSpacing: 1 }}>{x.h}</div>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 22, color: K.white, lineHeight: 1.15 }}>{x.b}</div></div>))}</div>}
  </Win>);
};

/* ---------- 05 AWESOME DESIGN MD: library + before/after ---------- */
const NAMES = ["notion", "linear.app", "vercel", "stripe", "supabase", "airbnb", "apple", "anthropic"];
export const Design: React.FC<P> = ({ t, S }) => {
  const sk = SK[4]; const hun = rel("d1", "hundred", S); const repo = rel("d1", "repo", S); const L = rel("d2", "Left", S); const R = rel("d2", "Right", S); const ty = rel("d2", "Typography", S);
  const phase2 = t >= L - 6; const n = Math.round(134 * E((t - hun) / 30));
  const wipe = phase2 ? clamp(0.5 + 0.5 * Math.sin((t - R) / 34 - 1.2)) : 0; const prog = t < R ? 0 : wipe;
  return (<Win sk={sk} t={t} stars={st(sk.repo)}>
    {!phase2 ? <>
      <div style={{ position: "absolute", left: 24, top: 16, display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 130, color: sk.color, fontVariantNumeric: "tabular-nums", textShadow: `0 0 40px ${sk.color}77` }}>{n}</span><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 2 }}>DESIGN.md FILES</span></div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 190, display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 8, perspective: 900 }}>
        {Array.from({ length: 60 }).map((_, i) => { const k = easeOut((t - 6 - i * 0.7) / 14); const on = i / 60 < n / 134; return <div key={i} style={{ height: 58, borderRadius: 8, border: `2px solid ${on ? sk.color : K.line}`, background: on ? `${sk.color}22` : "#0a1117", opacity: k, transform: `translateY(${(1 - k) * 30}px) rotateX(${(1 - k) * 50}deg)`, display: "flex", flexDirection: "column", gap: 4, padding: 6 }}><div style={{ height: 6, background: on ? sk.color : K.line, borderRadius: 3, width: "60%" }} /><div style={{ height: 4, background: K.line, borderRadius: 2 }} /></div>; })}</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 480, display: "flex", flexWrap: "wrap", gap: 10, opacity: fade(t, hun + 20) }}>
        {NAMES.map((x) => <Label key={x} color={sk.color}>design-md/{x}/DESIGN.md</Label>)}</div>
      <div style={{ position: "absolute", left: 24, top: 590, opacity: fade(t, repo) }}><Label color={K.amber}>A COLLECTION OF FILES IN A REPO · NOT A PLUGIN</Label></div>
      <div style={{ position: "absolute", left: 160, top: 650, opacity: fade(t, repo + 6), transform: `translateY(${(1 - fade(t, repo + 6, 16)) * 40}px)` }}>
        <Crop src={sk.img} iw={1080} ih={1920} x={0} y={0} w={1080} h={900} outW={640} style={{ border: `2px solid ${sk.color}66`, boxShadow: `0 0 50px ${sk.color}33` }} /></div></>
    : <>
      <div style={{ position: "absolute", left: 24, top: 10, right: 24 }}><div style={{ background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: 12 }}><Typed t={t - L} a={0} b={60} size={22} prompt=">" text="Follow the design system in DESIGN.md exactly" /></div></div>
      <div style={{ position: "absolute", left: 250, top: 100, width: 500, height: 888, borderRadius: 22, overflow: "hidden", border: `3px solid ${sk.color}`, boxShadow: `0 0 70px ${sk.color}55`, transform: `rotateY(${Math.sin(t / 40) * 5}deg)` }}>
        <Img src={staticFile("ep37/design/shot_A.png")} style={{ position: "absolute", inset: 0, width: 500, height: 888, objectFit: "cover", objectPosition: "top" }} />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - prog * 100}% 0 0)` }}><Img src={staticFile("ep37/design/shot_B.png")} style={{ position: "absolute", inset: 0, width: 500, height: 888, objectFit: "cover", objectPosition: "top" }} /></div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${prog * 100}%`, width: 4, background: sk.color, boxShadow: `0 0 20px ${sk.color}` }} />
        <div style={{ position: "absolute", left: 8, top: 8 }}><Label color={K.mut}>GENERIC · NO FILE</Label></div>
        <div style={{ position: "absolute", right: 8, bottom: 8, opacity: prog > 0.3 ? 1 : 0 }}><Label color={sk.color}>WITH DESIGN.md</Label></div></div>
      <div style={{ position: "absolute", left: 24, top: 120, width: 210, opacity: fade(t, ty), display: "flex", flexDirection: "column", gap: 12 }}>
        {["#5e6ad2", "#010102", "#f7f8f8", "#0f1011"].map((x, i) => <div key={x} style={{ display: "flex", alignItems: "center", gap: 10, transform: `translateX(${(1 - fade(t, ty + i * 5, 10)) * -80}px)` }}><div style={{ width: 54, height: 54, borderRadius: 12, background: x, border: `2px solid ${K.mut}` }} /><span style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.white }}>{x}</span></div>)}
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 15, color: K.mut }}>tokens from design-md/linear.app</div></div>
      <div style={{ position: "absolute", right: 24, top: 120, width: 200, fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, opacity: fade(t, ty + 12), lineHeight: 1.2 }}>Aa<br /><span style={{ fontSize: 22, color: sk.color }}>type · color · spacing · layout</span></div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 8 }}><Tag color={K.mut}>REAL RUN · same prompt · original page for our own demo app · inspired by Linear tokens, no Linear assets</Tag></div></>}
  </Win>);
};
void ACT; void Card; void Code;
