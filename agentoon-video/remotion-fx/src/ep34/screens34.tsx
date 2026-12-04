import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { K, sans, mono, pr } from "../ep31/screens";
import { clamp } from "../fx/math";

/** Episode 34 (Style 1 · Ep 06) office-screen content. Monitor 1600x900, laptop 1500x955.
 *  REAL material: GitHub + Releases captures (Playwright, 2026-12-04), hosted-studio recording (muapi.ai/open-generative-ai, no generation run),
 *  project demo footage (repo docs/assets/demo.mp4, earlier app version, time-lapsed). Anything else is labelled CONCEPT. */
const ACC = "#38D6F5", ORG = "#FFB454", GRN = "#3DDC97", VIO = "#8B5CF6", RED = "#FF5D6C";
const roll = (v: number, t: number, a: number, b: number) => Math.round(v * pr(t, a, b));
const Badge: React.FC<{ text: string; c?: string; x?: number; y?: number; r?: boolean }> = ({ text, c = ACC, x = 40, y = 820, r }) => (<div style={{ position: "absolute", [r ? "right" : "left"]: x, top: y, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, color: c, border: `3px solid ${c}`, borderRadius: 12, padding: "4px 16px", background: "rgba(6,10,20,.9)", zIndex: 40 }}>{text}</div>);
const Box: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; t: number; c?: string; label?: string }> = ({ x, y, w, h, a, b = 9999, t, c = ORG, label }) => { const p = pr(t, a, a + 10) * (1 - pr(t, b, b + 8)); if (p <= 0.01) return null; return (<div style={{ position: "absolute", left: x - 10, top: y - 8, width: w + 20, height: h + 16, border: `5px solid ${c}`, borderRadius: 14, boxShadow: `0 0 32px ${c}99`, opacity: p, transform: `scale(${0.96 + 0.04 * p})`, zIndex: 30 }}>{label ? <div style={{ position: "absolute", left: -4, top: -44, background: c, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 28, padding: "2px 14px", borderRadius: 8, whiteSpace: "nowrap" }}>{label}</div> : null}</div>); };
const Vid: React.FC<{ src: string; from: number; rate?: number; w: number; h: number; ox?: number; oy?: number; s?: number }> = ({ src, from, rate = 1, w, h, ox = 0, oy = 0, s = 1 }) => (<div style={{ position: "absolute", left: ox, top: oy, width: w, height: h, transform: `scale(${s})`, transformOrigin: "50% 50%", overflow: "hidden" }}><OffthreadVideo src={staticFile(src)} startFrom={from} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>);

/* ---------- 1 · subscriptions ---------- */
const SUBS: { n: string; lo: number; hi: number; c: string }[] = [{ n: "Midjourney", lo: 10, hi: 120, c: ACC }, { n: "Runway", lo: 12, hi: 76, c: ORG }, { n: "Kling AI", lo: 10, hi: 92, c: GRN }, { n: "Luma Dream Machine", lo: 10, hi: 100, c: VIO }, { n: "Pika", lo: 8, hi: 58, c: RED }];
export const ScrSubs: React.FC<{ t: number }> = ({ t }) => {
  const lo = SUBS.reduce((s, x) => s + x.lo, 0), hi = SUBS.reduce((s, x) => s + x.hi, 0);
  return (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 20%, #1b2440, #060A14)" }}>
    <div style={{ position: "absolute", left: 50, top: 26, fontFamily: sans, fontWeight: 900, fontSize: 44, letterSpacing: 2 }}>AI CREATIVE SUBSCRIPTIONS</div>
    {SUBS.map((s, i) => { const p = pr(t, 6 + i * 9, 22 + i * 9); return (<div key={s.n} style={{ position: "absolute", left: 50, top: 110 + i * 104, width: 960, height: 90, borderRadius: 18, border: `4px solid ${s.c}`, background: "rgba(12,18,34,.94)", display: "flex", alignItems: "center", padding: "0 26px", gap: 20, opacity: p, transform: `translateX(${(1 - p) * -140}px) rotate(${(1 - p) * -3}deg)` }}>
      <div style={{ fontWeight: 900, fontSize: 38, color: s.c, width: 420 }}>{s.n}</div><div style={{ fontWeight: 700, fontSize: 26, color: K.dim }}>from</div><div style={{ fontWeight: 900, fontSize: 46, fontFamily: mono }}>${roll(s.lo, t, 12 + i * 9, 40 + i * 9)}</div><div style={{ fontWeight: 700, fontSize: 26, color: K.dim }}>to</div><div style={{ fontWeight: 900, fontSize: 46, fontFamily: mono, color: s.c }}>${roll(s.hi, t, 12 + i * 9, 40 + i * 9)}</div><div style={{ fontWeight: 700, fontSize: 24, color: K.dim }}>/mo</div></div>); })}
    <div style={{ position: "absolute", left: 1060, top: 110, width: 490, height: 500, borderRadius: 22, border: `4px solid ${K.high}`, background: "rgba(12,18,34,.94)", padding: 24, opacity: pr(t, 40, 56) }}>
      <div style={{ fontWeight: 800, fontSize: 28, color: K.dim, letterSpacing: 2 }}>ALL FIVE, PER MONTH</div>
      <div style={{ marginTop: 18, fontWeight: 900, fontSize: 104, fontFamily: mono, color: K.white }}>${roll(lo, t, 44, 70)}</div>
      <div style={{ fontWeight: 800, fontSize: 30, color: K.dim }}>entry tiers</div>
      <div style={{ marginTop: 26, fontWeight: 900, fontSize: 104, fontFamily: mono, color: RED }}>${roll(hi, t, 56, 90)}</div>
      <div style={{ fontWeight: 800, fontSize: 30, color: K.dim }}>top tiers</div></div>
    <div style={{ position: "absolute", left: 50, top: 668, right: 50, fontSize: 24, color: K.dim, fontFamily: sans, fontWeight: 600, lineHeight: 1.35 }}>Approximate subscription ranges as listed in the Open Generative AI README table (“change over time — check each platform’s current pricing page”). Sum is our arithmetic.</div>
    <Badge text="PRICE RANGES · SOURCE: PROJECT README" c={ORG} y={800} /></div>);
};

/* ---------- 2 · GitHub (real captures) ---------- */
export const ScrGH: React.FC<{ t: number; tc: { stars: number; mit: number; dev: number; readme: number } }> = ({ t, tc }) => {
  const zoom = 1 + 0.9 * pr(t, tc.stars - 4, tc.stars + 16) * (1 - pr(t, tc.mit + 50, tc.mit + 76)); const sc = pr(t, tc.readme, tc.readme + 18);
  const n = roll(37600, t, tc.stars, tc.stars + 56);
  return (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "1050px 230px", transform: `scale(${zoom})` }}>
      <Img src={staticFile("ep34/rec/gh_top.png")} style={{ position: "absolute", left: 0, top: -sc * 120, width: 1600, height: 900, opacity: 1 - sc }} />
      <Img src={staticFile("ep34/rec/gh_mid.png")} style={{ position: "absolute", left: 0, top: 80 - sc * 80, width: 1600, height: 900, opacity: sc }} />
      <Box x={190} y={186} w={232} h={32} a={tc.dev - 40} b={tc.stars - 10} t={t} c={ACC} label="Anil-matcha / Open-Generative-AI" />
      <Box x={1298} y={188} w={110} h={30} a={tc.stars} b={tc.mit + 60} t={t} c={ORG} label="STARS" />
      <Box x={1136} y={298} w={272} h={150} a={tc.dev} b={tc.stars - 12} t={t} c={GRN} label="ABOUT" /></div>
    <div style={{ position: "absolute", left: 60, bottom: 70, display: "flex", gap: 24, alignItems: "center", opacity: pr(t, tc.stars, tc.stars + 10) }}>
      <div style={{ background: "#0b1224", border: `5px solid ${ORG}`, borderRadius: 22, padding: "10px 30px", fontFamily: sans, fontWeight: 900, fontSize: 90, color: ORG, boxShadow: "0 0 40px rgba(255,180,84,.5)" }}>★ {n.toLocaleString("en-US")}</div>
      <div style={{ background: "#0b1224", border: `5px solid ${GRN}`, borderRadius: 22, padding: "10px 26px", fontFamily: sans, fontWeight: 900, fontSize: 56, color: GRN, opacity: pr(t, tc.mit, tc.mit + 12) }}>MIT LICENSE</div></div>
    <Badge text="REAL GITHUB PAGE · CAPTURED 2026-12-04" c={ACC} x={30} y={20} r /></div>);
};

/* ---------- 3 · image ---------- */
export const ScrImg: React.FC<{ t: number; tcut: number }> = ({ t, tcut }) => {
  const cut = pr(t, tcut, tcut + 8);
  return (<div style={{ position: "absolute", inset: 0, background: "#04060c" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - cut }}><Sequence from={0} layout="none"><Vid src="ep34/studio.mp4" from={246} rate={2} w={1600} h={900} /></Sequence>
      <Badge text="REAL STUDIO RECORDING · TYPING ×2 · NO GENERATION RUN" c={ACC} y={20} x={30} />
      <Box x={366} y={686} w={886} h={200} a={12} b={100} t={t} c={ORG} label="PROMPT" />
      <Box x={366} y={812} w={170} h={64} a={60} b={100} t={t} c={GRN} label="MODEL" /></div>
    <div style={{ position: "absolute", inset: 0, opacity: cut }}><Sequence from={tcut} layout="none"><div style={{ position: "absolute", inset: 0 }}><Vid src="ep34/demo.mp4" from={Math.round(10.0 * 30)} rate={4.5} w={1800} h={900} ox={-100} oy={-120} s={1.28} /></div></Sequence>
      <Badge text="PROJECT DEMO FOOTAGE · EARLIER APP VERSION · TIME-LAPSE ×4.5" c={ORG} y={820} x={30} /></div></div>);
};

/* ---------- 4 · video ---------- */
export const ScrVid: React.FC<{ t: number; tcon: number }> = ({ t, tcon }) => {
  const con = pr(t, tcon, tcon + 8); const k = clamp((t - tcon - 6) / 80);
  const slide = (i: number) => { const x = 140 + i * 230; return x; };
  return (<div style={{ position: "absolute", inset: 0, background: "#04060c" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - con }}><Sequence from={0} layout="none"><Vid src="ep34/studio.mp4" from={Math.round(19.0 * 30)} w={1600} h={900} /></Sequence><Badge text="REAL STUDIO RECORDING · VIDEO STUDIO UI" c={ACC} x={30} y={20} /></div>
    <div style={{ position: "absolute", inset: 0, opacity: con, background: "radial-gradient(ellipse at 50% 30%, #172040, #060A14)" }}>
      <div style={{ position: "absolute", left: 50, top: 30, fontFamily: sans, fontWeight: 900, fontSize: 46, letterSpacing: 2 }}>IMAGE → VIDEO</div>
      <div style={{ position: "absolute", left: 120, top: 150, width: 340, height: 520, borderRadius: 18, overflow: "hidden", border: `5px solid ${ORG}`, boxShadow: `0 0 40px ${ORG}66` }}><Img src={staticFile("ep34/demo_last.png")} style={{ position: "absolute", width: 2160, height: 1296, left: -910, top: -408 }} /></div>
      <div style={{ position: "absolute", left: 480, top: 380, fontFamily: sans, fontWeight: 900, fontSize: 90, color: ACC, opacity: 0.4 + 0.6 * pr(t, tcon + 14, tcon + 28) }}>→</div>
      {[0, 1, 2, 3].map((i) => { const p = pr(t, tcon + 22 + i * 10, tcon + 38 + i * 10); const px = (k * 3 - i) * 22; return (<div key={i} style={{ position: "absolute", left: 640 + i * 230, top: 190 + 10 * Math.sin(k * 6 + i), width: 210, height: 460, borderRadius: 14, overflow: "hidden", border: `4px solid ${ACC}`, opacity: p, transform: `translateY(${(1 - p) * 60}px) rotate(${(i - 1.5) * 1.6}deg)` }}><Img src={staticFile("ep34/demo_last.png")} style={{ position: "absolute", width: 1670, height: 1002, left: -730 + px, top: -315 }} /></div>); })}
      <div style={{ position: "absolute", left: 640, top: 690, width: 900, height: 18, borderRadius: 9, background: "rgba(255,255,255,.14)" }}><div style={{ width: `${k * 100}%`, height: "100%", borderRadius: 9, background: ACC }} /></div>
      <div style={{ position: "absolute", left: 640, top: 725, fontFamily: sans, fontWeight: 800, fontSize: 24, color: K.dim }}>timeline · motion added by a supported video model (concept)</div>
      <Badge text="CONCEPT ANIMATION · NOT A GENERATED RESULT" c={ORG} x={30} y={820} /></div></div>);
};

/* ---------- 5 · audio + lip sync ---------- */
export const ScrAud: React.FC<{ t: number; tlip: number }> = ({ t, tlip }) => {
  const lip = pr(t, tlip, tlip + 8);
  const bars = Array.from({ length: 56 }, (_, i) => 0.2 + 0.8 * Math.abs(Math.sin(t / 5 + i * 0.5) * Math.cos(t / 9 + i * 0.21)));
  return (<div style={{ position: "absolute", inset: 0, background: "#04060c" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - lip }}><Sequence from={0} layout="none"><Vid src="ep34/studio.mp4" from={Math.round(22.9 * 30)} w={1600} h={900} /></Sequence>
      <div style={{ position: "absolute", left: 540, top: 600, width: 1000, height: 230, borderRadius: 18, border: `4px solid ${ACC}`, background: "rgba(6,10,20,.92)", display: "flex", alignItems: "center", gap: 6, padding: "0 22px", opacity: pr(t, 24, 40) }}>{bars.map((b, i) => <div key={i} style={{ width: 11, height: 190 * b, borderRadius: 5, background: i % 7 === 0 ? ORG : ACC }} />)}</div>
      <Badge text="REAL AUDIO STUDIO UI · WAVEFORM = CONCEPT" c={ACC} x={30} y={20} /></div>
    <div style={{ position: "absolute", inset: 0, opacity: lip }}><Sequence from={tlip} layout="none"><Vid src="ep34/studio.mp4" from={Math.round(26.8 * 30)} w={1600} h={900} /></Sequence>
      <Box x={820} y={808} w={110} h={40} a={tlip + 40} t={t} c={ORG} label="PORTRAIT + AUDIO" />
      <Badge text="REAL LIP SYNC STUDIO UI · NO RESULT GENERATED" c={ACC} x={30} y={20} /></div></div>);
};

/* ---------- 6 · free vs paid: local vs cloud ---------- */
export const ScrFree: React.FC<{ t: number; tc: { os: number; local: number; cloud: number; note: number; gpu: number } }> = ({ t, tc }) => {
  const dot = (x1: number, y1: number, x2: number, y2: number, c: string, n: number, k: number) => Array.from({ length: n }, (_, i) => { const u = (((t * k + i / n) % 1) + 1) % 1; return <circle key={i} cx={x1 + (x2 - x1) * u} cy={y1 + (y2 - y1) * u} r={9} fill={c} opacity={Math.sin(Math.PI * u)} />; });
  const L = pr(t, tc.local, tc.local + 16), C = pr(t, tc.cloud, tc.cloud + 16);
  return (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 10%, #141c36, #060A14)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 56, letterSpacing: 3, color: K.white, opacity: pr(t, tc.os, tc.os + 14) }}>FREE SOFTWARE <span style={{ color: RED }}>≠</span> FREE ACCESS TO EVERY MODEL</div>
    <div style={{ position: "absolute", left: 40, top: 130, width: 1520, height: 690, display: "flex", gap: 40 }}>
      <div style={{ flex: 1, borderRadius: 26, border: `5px solid ${GRN}`, background: "rgba(12,20,34,.95)", padding: 26, opacity: L, transform: `translateX(${(1 - L) * -80}px)`, position: "relative" }}>
        <div style={{ fontWeight: 900, fontSize: 44, color: GRN, letterSpacing: 2 }}>LOCAL GENERATION</div>
        {["Runs on YOUR machine (desktop app)", "sd.cpp bundled: image models (CPU / Metal / CUDA / Vulkan)", "Wan2GP: video models · NVIDIA/AMD GPU needed", "No cloud API credits for local inference", "Costs: hardware, disk space, electricity"].map((s, i) => <div key={s} style={{ marginTop: 14, fontFamily: sans, fontWeight: 700, fontSize: 31, lineHeight: 1.2, color: i === 2 ? ORG : K.white, opacity: pr(t, tc.local + 14 + i * 14, tc.local + 28 + i * 14) }}>▸ {s}</div>)}
        <svg width={620} height={120} style={{ position: "absolute", left: 24, bottom: 20, overflow: "visible" }}><rect x={0} y={30} width={150} height={66} rx={14} fill="none" stroke={GRN} strokeWidth={4} /><text x={75} y={72} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={800} fontSize={28}>Studio</text><line x1={150} y1={63} x2={400} y2={63} stroke={GRN} strokeWidth={4} />{dot(150, 63, 400, 63, GRN, 4, 0.012)}<rect x={400} y={30} width={190} height={66} rx={14} fill="none" stroke={GRN} strokeWidth={4} /><text x={495} y={72} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={800} fontSize={28}>Local GPU</text></svg></div>
      <div style={{ flex: 1, borderRadius: 26, border: `5px solid ${ORG}`, background: "rgba(12,20,34,.95)", padding: 26, opacity: C, transform: `translateX(${(1 - C) * 80}px)`, position: "relative" }}>
        <div style={{ fontWeight: 900, fontSize: 44, color: ORG, letterSpacing: 2 }}>CLOUD GENERATION</div>
        {["Hosted models via the Muapi API (Flux, Kling, Veo, Sora…)", "Needs your own API key", "Generation can cost API credits", "Less dependence on your hardware", "Local inference: desktop app only"].map((s, i) => <div key={s} style={{ marginTop: 14, fontFamily: sans, fontWeight: 700, fontSize: 31, lineHeight: 1.2, color: i === 2 ? RED : K.white, opacity: pr(t, tc.cloud + 14 + i * 14, tc.cloud + 28 + i * 14) }}>▸ {s}</div>)}
        <svg width={620} height={120} style={{ position: "absolute", left: 24, bottom: 20, overflow: "visible" }}><rect x={0} y={30} width={150} height={66} rx={14} fill="none" stroke={ORG} strokeWidth={4} /><text x={75} y={72} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={800} fontSize={28}>Studio</text><line x1={150} y1={63} x2={400} y2={63} stroke={ORG} strokeWidth={4} strokeDasharray="12 8" />{dot(150, 63, 400, 63, ORG, 4, 0.014)}<rect x={400} y={30} width={190} height={66} rx={14} fill="none" stroke={ORG} strokeWidth={4} /><text x={495} y={72} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={800} fontSize={28}>Cloud API</text></svg></div></div>
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 18, fontFamily: sans, fontWeight: 700, fontSize: 25, color: K.dim, opacity: pr(t, tc.note, tc.note + 12) }}>Source: project README “Local Model Inference” · proprietary models such as Veo, Kling or Sora are not run locally.</div>
    <Badge text="FACTS FROM THE OFFICIAL README" c={ACC} x={30} y={92} r /></div>);
};

/* ---------- 7 · install (real Releases page) ---------- */
export const ScrInst: React.FC<{ t: number; tc: { rel: number; dl: number; safe: number } }> = ({ t, tc }) => {
  const k = pr(t, tc.dl - 10, tc.dl + 14);
  return (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
    <Img src={staticFile("ep34/rec/rel_top.png")} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, opacity: 1 - k }} />
    <Img src={staticFile("ep34/rec/rel_assets.png")} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, opacity: k }} />
    <Box x={200} y={256} w={760} h={190} a={tc.dl + 6} b={tc.dl + 100} t={t} c={GRN} label="DESKTOP INSTALLERS · v2.1.0" />
    <div style={{ position: "absolute", left: 60, bottom: 100, background: "#0b1224", border: `5px solid ${ORG}`, borderRadius: 18, padding: "10px 24px", fontFamily: sans, fontWeight: 800, fontSize: 30, color: ORG, opacity: pr(t, tc.safe, tc.safe + 10) }}>Installers are not code-signed — read the README’s first-launch notes.</div>
    <Badge text="REAL RELEASES PAGE · CAPTURED 2026-12-04" c={ACC} x={30} y={20} r /></div>);
};

/* ---------- 8 · final gallery ---------- */
export const ScrFinal: React.FC<{ t: number }> = ({ t }) => {
  const tiles = [{ s: "ep34/demo_last.png", w: 2160, ox: -910, c: ORG, tag: "IMAGE" }, { s: "ep34/rec/st_video.png", w: 1500, ox: -420, c: ACC, tag: "VIDEO STUDIO" }, { s: "ep34/rec/st_audio.png", w: 1500, ox: -240, c: GRN, tag: "AUDIO STUDIO" }, { s: "ep34/rec/st_lipsync.png", w: 1500, ox: -420, c: VIO, tag: "LIP SYNC" }];
  return (<div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, #1b2440, #060A14)" }}>
    {tiles.map((x, i) => { const p = pr(t, 6 + i * 10, 24 + i * 10); const fl = Math.sin(t / 30 + i) * 8; return (<div key={x.s} style={{ position: "absolute", left: 70 + i * 372, top: 120 + fl + (i % 2) * 30, width: 340, height: 520, borderRadius: 20, overflow: "hidden", border: `5px solid ${x.c}`, boxShadow: `0 0 36px ${x.c}66`, opacity: p, transform: `perspective(1200px) rotateY(${(1 - p) * 40 + (i - 1.5) * 4}deg) translateY(${(1 - p) * 70}px)` }}><Img src={staticFile(x.s)} style={{ width: x.w, height: x.w * 0.6, marginLeft: x.ox, marginTop: i === 0 ? -408 : 0 }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: x.c, color: "#04141c", fontFamily: sans, fontWeight: 900, fontSize: 28, textAlign: "center", padding: "6px 0" }}>{x.tag}</div></div>); })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 78, letterSpacing: 3, color: K.white, opacity: pr(t, 40, 56) }}>ONE AI CREATIVE STUDIO</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 32, color: K.dim, opacity: pr(t, 56, 70) }}>real UI captures · project demo image · no results invented</div></div>);
};

/* ---------- laptop (1500x955) ---------- */
export const LapSubs: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "#0a1020", padding: 60, fontFamily: sans }}><div style={{ fontWeight: 900, fontSize: 60, color: ACC }}>Billing</div>{SUBS.map((s, i) => <div key={s.n} style={{ marginTop: 20, height: 100, borderRadius: 16, border: `4px solid ${s.c}`, padding: "20px 28px", fontWeight: 900, fontSize: 48, display: "flex", justifyContent: "space-between", opacity: pr(t, 8 + i * 8, 22 + i * 8) }}><span>{s.n}</span><span style={{ color: s.c, fontFamily: mono }}>${s.lo}–${s.hi}/mo</span></div>)}</div>);
export const LapRepo: React.FC<{ t: number }> = ({ t }) => (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}><Img src={staticFile("ep34/rec/gh_top.png")} style={{ position: "absolute", left: -90, top: -20 - 20 * Math.sin(t / 60), width: 1680, height: 945 }} /></div>);
const CMD = "git clone --recurse-submodules https://github.com/Anil-matcha/Open-Generative-AI.git";
export const LapTerm: React.FC<{ t: number; tt: number }> = ({ t, tt }) => { const n = Math.floor(clamp((t - tt) / 88) * CMD.length); const done = t > tt + 90;
  return (<div style={{ position: "absolute", inset: 0, background: "#0b0f19", padding: 44, fontFamily: mono, fontSize: 38, color: "#d7e3ff", lineHeight: 1.5 }}>
    <div style={{ color: GRN }}>~/projects</div>
    <div><span style={{ color: ORG }}>$ </span>{CMD.slice(0, n)}<span style={{ opacity: Math.floor(t / 7) % 2 }}>▌</span></div>
    {done ? <div style={{ color: K.dim, marginTop: 8 }}>Cloning into 'Open-Generative-AI'...</div> : null}
    {t > tt + 110 ? <div style={{ marginTop: 14 }}><span style={{ color: ORG }}>$ </span>cd Open-Generative-AI</div> : null}
    {t > tt + 130 ? <div style={{ color: K.dim, marginTop: 14, fontSize: 30 }}># then follow the README: npm run setup → npm run electron:dev</div> : null}
    <div style={{ position: "absolute", left: 44, bottom: 30, fontSize: 24, color: ORG, fontFamily: sans, fontWeight: 800 }}>README COMMAND · TYPED FOR THE VIDEO</div></div>); };
