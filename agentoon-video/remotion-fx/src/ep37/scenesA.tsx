import React from "react";
import { Img, staticFile } from "remotion";
import GH from "../../public/data/ep37-github.json";
import { K, sans, mono } from "../ep36/tokens";
import { E, pr, easeOut, clamp, Typed, Tag, Rolling, Crop, cue, SK, Win, Label, Code, Card } from "./fx37";

type P = { t: number; S: number };
const st = (r: string) => (GH as any)[r]?.stars ?? "";
const rel = (id: string, w: string, S: number, n = 0) => cue(id, w, n) - S;
const fade = (t: number, a: number, b = 10) => pr(t, a, a + b);

/* ---------- 01 FOUNDER SKILL: floating boardroom ---------- */
const Seat: React.FC<{ x: number; label: string; sub: string; vote?: { s: number; v: string; c: string }; t: number; i: number }> = ({ x, label, sub, vote, t, i }) => {
  const k = easeOut((t - 8 - i * 6) / 14); const c = vote ? vote.c : "#FFC857";
  return (<div style={{ position: "absolute", left: x, top: 20, width: 290, height: 330, opacity: k, transform: `translateY(${(1 - k) * 50}px)` }}>
    <div style={{ position: "absolute", left: 20, top: -10, width: 250, height: 250, background: `conic-gradient(from 180deg at 50% 0%, transparent 150deg, ${c}44 180deg, transparent 210deg)`, opacity: 0.9 }} />
    <div style={{ position: "absolute", left: 70, top: 70, width: 150, height: 120, borderRadius: "46px 46px 14px 14px", background: "linear-gradient(180deg,#1a242d,#0b1218)", border: `3px solid ${c}`, boxShadow: `0 0 30px ${c}66` }} />
    <div style={{ position: "absolute", left: 50, top: 170, width: 190, height: 56, borderRadius: 18, background: "linear-gradient(180deg,#223039,#0d151b)", border: `3px solid ${c}aa` }} />
    <div style={{ position: "absolute", left: 125, top: 226, width: 40, height: 40, background: "#111b22", border: `2px solid ${K.line}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 36, color: K.white, letterSpacing: 2 }}>{label}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 308, textAlign: "center", fontFamily: mono, fontWeight: 800, fontSize: 16, color: K.mut, letterSpacing: 1 }}>{sub}</div>
    {vote ? <div style={{ position: "absolute", left: 40, right: 40, top: 112, textAlign: "center", transform: `scale(${0.6 + 0.4 * easeOut((t - vote.s) / 8)})`, opacity: pr(t, vote.s, vote.s + 4) }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 64, color: vote.c, textShadow: `0 0 24px ${vote.c}` }}>{vote.v.split("|")[0]}</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 24, color: vote.c, letterSpacing: 2 }}>{vote.v.split("|")[1]}</div></div> : null}
  </div>);
};
export const Founder: React.FC<P> = ({ t, S }) => {
  const sk = SK[0]; const v1 = rel("f2", "two", S) + 6; const v2 = rel("f2", "pass", S); const avg = rel("f2", "average", S); const adv = rel("f2", "advice", S); const lim = rel("f2", "limit", S);
  const phase2 = t >= rel("f2", "On", S) - 4;
  return (<Win sk={sk} t={t} stars={st(sk.repo)}>
    <Seat i={0} x={20} t={t} label="OFFERS" sub="$100M Offers lens" vote={phase2 && t > v1 ? { s: v1, v: "4/10|FUND IF", c: "#FFC857" } : undefined} />
    <Seat i={1} x={355} t={t} label="MONOPOLY" sub="Zero to One lens" vote={phase2 && t > v1 + 10 ? { s: v1 + 10, v: "3/10|PASS", c: K.red } : undefined} />
    <Seat i={2} x={690} t={t} label="PRODUCT" sub="Jobs biography lens" vote={phase2 && t > v1 + 20 ? { s: v1 + 20, v: "4/10|FUND IF", c: "#FFC857" } : undefined} />
    <div style={{ position: "absolute", left: 24, top: 338, display: "flex", gap: 10 }}><Label color="#FFC857">AI-SIMULATED · NOT REAL PEOPLE</Label><Label color={K.mut}>REAL RUN · n=1</Label></div>
    <div style={{ position: "absolute", left: 24, right: 24, top: 384 }}>
      <div style={{ background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: 16 }}>
        {!phase2 ? <Typed t={t - 12} a={0} b={70} size={25} prompt=">" text="/plugin marketplace add Jakeschincariol/founder-skill" /> : <Typed t={t - rel("f2", "On", S)} a={4} b={52} size={25} prompt=">" text={'/founder-board A $12/mo app for solo plumbers: photo of a job -> quote + invoice'} />}
        {!phase2 && t > 90 ? <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 22, color: K.mut, marginTop: 8 }}>/plugin install founder-skill@founder-skill</div> : null}
      </div></div>
    {!phase2 ? <div style={{ position: "absolute", left: 120, top: 560, opacity: fade(t, 60), transform: `translateY(${(1 - fade(t, 60, 16)) * 40}px) rotateX(${(1 - fade(t, 60, 16)) * 20}deg)` }}>
      <Crop src={sk.img} iw={1080} ih={1920} x={0} y={0} w={1080} h={1200} outW={720} style={{ border: `2px solid ${sk.color}66`, boxShadow: `0 0 50px ${sk.color}33` }} /></div> : null}
    {phase2 ? <>
      <div style={{ position: "absolute", left: 24, top: 520, display: "flex", alignItems: "baseline", gap: 18, opacity: fade(t, avg - 6) }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 24, color: K.mut, letterSpacing: 2 }}>AVERAGE SCORE</div>
        <Rolling v={0} size={1} style={{ display: "none" }} />
        <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 96, color: K.white, fontVariantNumeric: "tabular-nums" }}>{(3.7 * E((t - avg) / 24)).toFixed(1)}</span><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 48, color: K.mut }}>/10</span></div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 630, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ opacity: fade(t, adv), transform: `translateX(${(1 - fade(t, adv, 12)) * -80}px)`, padding: "10px 18px", borderRadius: 16, background: "#0b2a18", border: `2px solid ${K.green}` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: K.green, letterSpacing: 2 }}>ONE USEFUL RECOMMENDATION</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 33, color: K.white, lineHeight: 1.1 }}>Narrow it to ONE core job: quote or invoice, not both.</div></div>
        <div style={{ opacity: fade(t, lim), transform: `translateX(${(1 - fade(t, lim, 12)) * 80}px)`, padding: "10px 18px", borderRadius: 16, background: "#2a0c10", border: `2px solid ${K.red}` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: K.red, letterSpacing: 2 }}>ONE LIMITATION</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 33, color: K.white, lineHeight: 1.1 }}>Scored on the brief only: no market data.</div></div>
      </div>
      </> : null}
  </Win>);
};

/* ---------- 02 NAPKIN: the notebook ---------- */
const Notebook: React.FC<{ t: number; line?: string; p: number }> = ({ t, line, p }) => (
  <div style={{ width: 430, padding: "26px 28px 30px 54px", background: "linear-gradient(180deg,#f4ecd9,#e8dcc0)", borderRadius: 8, boxShadow: "0 24px 60px rgba(0,0,0,.6), inset 0 0 0 2px #d9c9a4", transform: `rotate(-2.5deg) rotateY(${Math.sin(t / 40) * 4}deg)`, position: "relative", color: "#2a2a35" }}>
    <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, width: 3, background: "#e07a7a" }} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ position: "absolute", left: 30, right: 14, top: 74 + i * 44, height: 1.5, background: "#a9b8d0" }} />)}
    <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: "#7a6a45", letterSpacing: 2 }}>.claude/napkin.md</div>
    <div style={{ fontFamily: "'Caveat','Comic Sans MS',cursive", fontWeight: 700, fontSize: 38, color: "#1c2a6b", marginTop: 14, lineHeight: "44px", minHeight: 270, clipPath: `inset(0 ${100 - 100 * clamp(p)}% 0 0)` }}>{line}</div>
  </div>);
export const Napkin: React.FC<P> = ({ t, S }) => {
  const sk = SK[1]; const n2 = rel("n2", "We", S) - 2; const fix = rel("n2", "corrected", S); const logd = rel("n2", "logged", S); const still = rel("n2", "still", S); const gua = rel("n2", "guarantee", S);
  const phase2 = t >= n2;
  const red = { c: "#ff9aa2", bg: "#2a0c10" }; const grn = { c: "#8dffbd", bg: "#0b2a18" };
  return (<Win sk={sk} t={t} stars={st(sk.repo)}>
    {!phase2 ? <>
      {/* problem: the same corrected mistake appears again */}
      <div style={{ position: "absolute", left: 24, top: 20, right: 24 }}>
        <Label color={K.red}>SESSION 1</Label>
        <Code size={26} style={{ marginTop: 8 }} lines={[{ t: "function formatPrice(amount) {" }, { t: "  return `$${Number(amount).toFixed(2)}`;", ...red }, { t: "}" }]} />
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.amber, margin: "10px 0", opacity: fade(t, 26) }}>✎ You correct it…</div>
        <div style={{ opacity: fade(t, 56), transform: `translateY(${(1 - fade(t, 56, 12)) * 40}px)` }}><Label color={K.red}>NEW SESSION · SAME MISTAKE AGAIN</Label>
          <Code size={26} style={{ marginTop: 8 }} lines={[{ t: "const price = amount * 1.2; // float math", ...red }]} /></div>
      </div>
      <div style={{ position: "absolute", left: 24, top: 440, opacity: fade(t, 96), transform: `translateX(${(1 - fade(t, 96, 16)) * 120}px)` }}><Notebook t={t} p={fade(t, 118, 40)} line="lessons + corrections live in your repo" /></div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: 14, opacity: fade(t, 120) }}>
        <Typed t={t - 124} a={0} b={64} size={22} prompt="$" text="git clone https://github.com/blader/napkin.git ~/.claude/skills/napkin" /></div></>
    : <>
      <div style={{ position: "absolute", left: 24, top: 18, right: 24 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Label color={K.mut}>src/money.js</Label><Label color={t > fix ? K.green : K.red}>{t > fix ? "AFTER CORRECTION · INTEGER CENTS" : "FIRST ANSWER · FLOAT"}</Label></div>
        {t <= fix ? <Code size={24} style={{ marginTop: 8 }} lines={[{ t: "return `$${Number(amount).toFixed(2)}`;", ...red }]} />
          : <Code size={22} style={{ marginTop: 8 }} lines={[{ t: "const abs = Math.abs(cents);", ...grn }, { t: "const dollars = Math.floor(abs / 100);", ...grn }, { t: "const rem = String(abs % 100).padStart(2,'0');", ...grn }]} />}
      </div>
      <div style={{ position: "absolute", left: 24, top: 240, opacity: fade(t, logd - 8), transform: `translateY(${(1 - fade(t, logd - 8, 14)) * 50}px)` }}>
        <Notebook t={t} p={clamp((t - logd) / 48)} line="Money is integer cents; never use floating point for prices." /></div>
      <div style={{ position: "absolute", left: 480, top: 270, width: 480, opacity: fade(t, still - 12), transform: `translateY(${(1 - fade(t, still - 12, 14)) * 60}px) rotate(1.5deg)` }}>
        <Label color={K.amber}>NEXT TASK · applyDiscount()</Label>
        <Code size={22} style={{ marginTop: 8 }} lines={[{ t: "function applyDiscount(price, percent) {" }, { t: "  return price * (1 - percent / 100);", ...red }, { t: "}" }]} />
        {t > still ? <div style={{ marginTop: 14, display: "inline-block", padding: "10px 20px", borderRadius: 12, border: `4px solid ${K.red}`, color: K.red, fontFamily: sans, fontWeight: 900, fontSize: 44, letterSpacing: 2, transform: `rotate(-4deg) scale(${1 + 0.3 * Math.max(0, 1 - (t - still) / 8)})` }}>STILL FLOATS</div> : null}</div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, opacity: fade(t, gua) }}>
        <div style={{ padding: "14px 18px", borderRadius: 14, background: "rgba(0,0,0,.65)", border: `2px solid ${K.amber}` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 36, color: K.white }}>Helpful. <span style={{ color: K.amber }}>Not a guarantee.</span></div>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 16, color: K.mut, marginTop: 4 }}>REAL RUN · n=1 · both arms (with/without Napkin) returned floats</div></div></div></>}
  </Win>);
};
void Img; void staticFile; void Card;
