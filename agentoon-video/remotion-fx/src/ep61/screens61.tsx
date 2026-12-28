import React from "react";
import { Img, staticFile } from "remotion";
import { K, sans, mono, pr } from "../ep31/screens";
import { clamp } from "../fx/math";

/** Episode 61 monitor screens (1600x900 canvas). REAL = captures of the official pages (2026-12-28) and the real Kiwix library sizes.
 *  ILLUSTRATION = our own animation, always labelled with a badge. No phone-app recording exists yet (see MUST-RECORD). */
export const APPC = { kiwix: "#FFB454", pocket: "#A78BFA", maps: "#3DDC97", translate: "#38D6F5", bitchat: "#C6FF3D" } as const;
export type AppId = keyof typeof APPC;
export const NAME: Record<AppId, string> = { kiwix: "Kiwix", pocket: "PocketPal", maps: "Google Maps", translate: "Google Translate", bitchat: "Bitchat" };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const EO = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export const Badge: React.FC<{ text: string; c: string; x?: number; y?: number; r?: boolean }> = ({ text, c, x = 24, y = 836, r }) => (
  <div style={{ position: "absolute", ...(r ? { right: x } : { left: x }), top: y, fontFamily: sans, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: "#06101c", background: c, padding: "5px 18px", borderRadius: 12, zIndex: 9, whiteSpace: "nowrap" }}>{text}</div>);
const Chip: React.FC<{ text: string; c: string; x: number; y: number; o: number; size?: number; w?: number }> = ({ text, c, x, y, o, size = 38, w }) => (
  <div style={{ position: "absolute", left: x, top: y + (1 - o) * 26, width: w, opacity: o, fontFamily: sans, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: K.white, background: "rgba(10,16,32,.92)", border: `3px solid ${c}`, borderRadius: 16, padding: "10px 22px" }}>{text}</div>);

export const AppTile: React.FC<{ id: AppId; s?: number }> = ({ id, s = 150 }) => {
  const base: React.CSSProperties = { width: s, height: s, borderRadius: s * 0.22, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: "0 10px 26px rgba(0,0,0,.5)", border: "3px solid rgba(255,255,255,.2)", flexShrink: 0 };
  if (id === "kiwix") return <div style={{ ...base, background: "#ffffff" }}><Img src={staticFile("ep61/logo_kiwix_circle.png")} style={{ width: s * 0.94 }} /></div>;
  if (id === "pocket") return <div style={{ ...base, background: "#f5f1e6" }}><Img src={staticFile("ep61/logo_pocketpal.png")} style={{ width: s * 0.78 }} /></div>;
  if (id === "maps") return <div style={{ ...base, background: "#fff" }}><Img src={staticFile("ep61/icon_maps_raw.png")} style={{ height: s * 0.8 }} /></div>;
  if (id === "translate") return <div style={{ ...base, background: "#18233f", fontFamily: sans, fontWeight: 900, fontSize: s * 0.17, color: K.low, textAlign: "center", lineHeight: 1.1 }}>Google<br />Translate</div>;
  return <div style={{ ...base, background: "#000" }}><Img src={staticFile("ep61/logo_bitchat.png")} style={{ width: s }} /></div>;
};

export const Wifi: React.FC<{ size: number; arcs: number; c: string; slash?: number }> = ({ size, arcs, c, slash = 0 }) => (
  <svg width={size} height={size * 0.82} viewBox="0 0 100 82" style={{ overflow: "visible" }}>
    {["M30 54 Q50 38 70 54", "M18 42 Q50 16 82 42", "M6 30 Q50 -6 94 30"].map((d, i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" opacity={clamp(arcs - i)} />)}
    <circle cx={50} cy={68} r={6.5} fill={c} />
    {slash > 0 ? <line x1={10} y1={4} x2={10 + 80 * slash} y2={4 + 74 * slash} stroke={K.panic} strokeWidth={9} strokeLinecap="round" /> : null}</svg>);

const Phone: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; children: React.ReactNode }> = ({ x, y, w, h, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 54, background: "#0b0e17", border: "3px solid #2a3350", boxShadow: "0 30px 70px rgba(0,0,0,.6)", transform: `rotate(${rot}deg)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 12, borderRadius: 42, overflow: "hidden", background: "#000" }}>{children}</div>
    <div style={{ position: "absolute", left: "50%", top: 20, width: w * 0.26, height: 24, marginLeft: -w * 0.13, borderRadius: 14, background: "#000", zIndex: 5 }} /></div>);
const BG: React.CSSProperties = { position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 38%, #101a30 0%, #060A14 72%)", fontFamily: sans };

/* ---------------- 0 · hook / outage ---------------- */
export const ScrOff: React.FC<{ t: number; tc: { tiles: number } }> = ({ t, tc }) => {
  const ids = Object.keys(APPC) as AppId[]; const arcs = 3 - Math.min(3, Math.max(0, (t - 26) / 12));
  return (<div style={BG}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontWeight: 900, fontSize: 64, letterSpacing: 8, color: K.high }}>OFFLINE SURVIVAL MODE</div>
    <div style={{ position: "absolute", left: 660, top: 140 }}><Wifi size={280} arcs={arcs} c={arcs > 0.05 ? K.white : "#46506b"} slash={pr(t, 62, 80)} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontWeight: 900, fontSize: 116, letterSpacing: 6, color: K.panic, opacity: pr(t, 74, 90), transform: `scale(${0.9 + 0.1 * pr(t, 74, 90)})` }}>NO INTERNET</div>
    <div style={{ position: "absolute", left: 200, top: 580, display: "flex", gap: 40 }}>{ids.map((id, i) => { const o = pr(t, tc.tiles + i * 6, tc.tiles + i * 6 + 12); return (<div key={id} style={{ opacity: o, transform: `translateY(${(1 - o) * 40}px) scale(${0.8 + 0.2 * o})`, textAlign: "center", width: 200 }}><AppTile id={id} s={200} /><div style={{ marginTop: 12, fontWeight: 900, fontSize: 34, color: APPC[id] }}>{NAME[id]}</div></div>); })}</div></div>);
};

/* ---------------- 1 · Kiwix ---------------- */
const KROWS = [
  { l: "Wikipedia · English · all, with pictures", v: 121, d: 0, u: "GiB", mib: 123904 },
  { l: "Wikipedia · English · all, no pictures", v: 49.1, d: 1, u: "GiB", mib: 50278 },
  { l: "Best of Wikipedia · 50,000 articles", v: 7.22, d: 2, u: "GiB", mib: 7393 },
  { l: "Best of Wikipedia · no pictures", v: 3.23, d: 2, u: "GiB", mib: 3307 },
  { l: "Medicine (from Wikipedia) · pictures", v: 1.74, d: 2, u: "GiB", mib: 1782 },
];
export const ScrKiwix: React.FC<{ t: number; tc: { rows: number; dl: number; hl: number } }> = ({ t, tc }) => {
  const c = APPC.kiwix;
  return (<div style={BG}>
    <Phone x={60} y={40 + Math.sin(t / 22) * 6} w={410} h={800} rot={Math.sin(t / 50) * 1.2}>
      <Img src={staticFile("ep61/library-kiwix.png")} style={{ position: "absolute", left: -58, top: 18, width: 1080 * 0.478, height: 1400 * 0.478 }} />
      <div style={{ position: "absolute", left: 540 * 0.478 - 58 - 128, top: 662 * 0.478 + 18 - 24, width: 256, height: 48, borderRadius: 10, border: `6px solid ${c}`, opacity: pr(t, tc.hl, tc.hl + 8) * (0.55 + 0.45 * Math.sin(t / 5) ** 2), boxShadow: `0 0 22px ${c}` }} /></Phone>
    <div style={{ position: "absolute", left: 540, top: 32, fontWeight: 900, fontSize: 56, color: c, letterSpacing: 2 }}>REAL ARCHIVE SIZES</div>
    {KROWS.map((r, i) => { const a = tc.rows + i * 12; const o = pr(t, a, a + 10); const cnt = r.v * pr(t, a, a + 26); const bar = clamp((Math.log10(r.mib) - 2.5) / 2.7) * pr(t, a + 4, a + 30);
      return (<div key={i} style={{ position: "absolute", left: 540, top: 116 + i * 118, width: 1040, opacity: o, transform: `translateX(${(1 - o) * 60}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><div style={{ fontWeight: 700, fontSize: 40, color: K.white }}>{r.l}</div><div style={{ fontWeight: 900, fontSize: 64, color: i === 0 ? K.panic : c }}>{cnt.toFixed(r.d)} <span style={{ fontSize: 40 }}>{r.u}</span></div></div>
        <div style={{ marginTop: 4, height: 16, borderRadius: 8, background: "rgba(255,255,255,.1)" }}><div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 8, background: i === 0 ? K.panic : c }} /></div></div>); })}
    <div style={{ position: "absolute", left: 540, top: 724, width: 1040, opacity: pr(t, tc.dl, tc.dl + 10) }}>
      <div style={{ fontWeight: 800, fontSize: 34, color: K.dim }}>DOWNLOAD IT BEFORE THE OUTAGE <span style={{ color: K.high }}>· progress bar is an illustration</span></div>
      <div style={{ marginTop: 8, height: 26, borderRadius: 13, background: "rgba(255,255,255,.12)" }}><div style={{ width: `${pr(t, tc.dl + 6, tc.dl + 100) * 82}%`, height: "100%", borderRadius: 13, background: c }} /></div></div>
    <Badge text="REAL SIZES · library.kiwix.org · 2026-12-28 · bar = log scale" c={K.green} /></div>);
};

/* ---------------- 2 · PocketPal ---------------- */
const Chip3D: React.FC<{ t: number }> = ({ t }) => {
  const pulse = 1 + 0.045 * Math.sin(t / 6); const pins = Array.from({ length: 8 });
  return (<div style={{ position: "absolute", inset: 0, perspective: 900 }}>
    <div style={{ position: "absolute", left: "50%", top: "52%", width: 0, height: 0, transformStyle: "preserve-3d", transform: `rotateX(58deg) rotateZ(${-38 + 7 * Math.sin(t / 38)}deg) scale(1.22)` }}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: -120, top: -120, width: 240, height: 240, borderRadius: 24, background: i === 3 ? "#26335f" : "#141b33", border: "3px solid #3b4a7a", transform: `translateZ(${i * 7}px)` }} />)}
      {pins.map((_, i) => (<React.Fragment key={i}>
        <div style={{ position: "absolute", left: -105 + i * 28, top: -140, width: 14, height: 24, background: "#8795b5", transform: "translateZ(8px)" }} />
        <div style={{ position: "absolute", left: -105 + i * 28, top: 116, width: 14, height: 24, background: "#8795b5", transform: "translateZ(8px)" }} />
        <div style={{ position: "absolute", left: -140, top: -105 + i * 28, width: 24, height: 14, background: "#8795b5", transform: "translateZ(8px)" }} />
        <div style={{ position: "absolute", left: 116, top: -105 + i * 28, width: 24, height: 14, background: "#8795b5", transform: "translateZ(8px)" }} /></React.Fragment>))}
      {[0, 1, 2, 3].map((i) => <div key={"t" + i} style={{ position: "absolute", left: -6 + (i % 2 ? 60 : -66) * (i < 2 ? 1 : 0), top: i < 2 ? -6 : -6 + (i === 2 ? -66 : 60), width: i < 2 ? 66 : 12, height: i < 2 ? 12 : 66, background: K.high, opacity: 0.55 + 0.4 * Math.sin(t / 7 + i), transform: "translateZ(26px)" }} />)}
      <div style={{ position: "absolute", left: -74, top: -74, width: 148, height: 148, borderRadius: 16, background: "linear-gradient(135deg,#7C5CFF,#A78BFA)", transform: `translateZ(36px) scale(${pulse})`, boxShadow: "0 0 40px rgba(167,139,250,.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 64, color: "#fff" }}>AI</div></div></div>);
};
export const ScrPocket: React.FC<{ t: number; tc: { l1: number; l2: number; l3: number; caution: number } }> = ({ t, tc }) => {
  const c = APPC.pocket; const toks = Array.from({ length: 7 });
  return (<div style={BG}>
    <Phone x={60} y={40 + Math.sin(t / 24) * 6} w={430} h={800}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 55%, #1d1840, #05060d 75%)" }}>
        <div style={{ position: "absolute", left: 24, right: 24, top: 52, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 25, whiteSpace: "nowrap", color: K.high, background: "rgba(255,180,84,.15)", border: `2px solid ${K.high}`, borderRadius: 999, padding: "4px 16px" }}>✈ AIRPLANE MODE</div>
          <Wifi size={52} arcs={0} c="#46506b" slash={1} /></div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 128, fontFamily: sans, fontWeight: 800, fontSize: 34, color: "#cfc6ff", textAlign: "center", opacity: 0.9 }}>Ask anything</div>
        <Chip3D t={t} />
        {toks.map((_, i) => { const p = ((t * 2.2 + i * 44) % 300) / 300; return <div key={i} style={{ position: "absolute", left: 120 + (i * 53) % 190, top: 560 - p * 290, width: 30 + (i % 3) * 14, height: 16, borderRadius: 8, background: [c, K.low, K.green][i % 3], opacity: Math.sin(p * Math.PI) * 0.9 }} />; })}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: c }}>ON-DEVICE · NO CLOUD</div></div></Phone>
    {[["It runs on the phone itself.", tc.l1], ["Download a model, load it.", tc.l2], ["Works in airplane mode.", tc.l3]].map(([s, a], i) => { const o = pr(t, a as number, (a as number) + 10); return <div key={i} style={{ position: "absolute", left: 560, top: 48 + i * 92, fontWeight: 900, fontSize: 68, color: i === 2 ? c : K.white, opacity: o, transform: `translateX(${(1 - o) * 70}px)` }}>{s}</div>; })}
    <div style={{ position: "absolute", left: 560, top: 340, width: 540, height: 340, borderRadius: 20, overflow: "hidden", border: `3px solid ${K.line}`, opacity: pr(t, tc.l2, tc.l2 + 12), background: "#f5f2ea" }}>
      <Img src={staticFile("ep61/pocketpal-dev.png")} style={{ position: "absolute", left: -10, top: -250, width: 1080 * 0.52, height: 1400 * 0.52 }} /></div>
    <Chip text="Speed depends on your phone, its memory and the model" c={K.high} x={1130} y={350} o={pr(t, tc.caution, tc.caution + 10)} w={430} size={40} />
    <Chip text="Not a reliable medical or emergency adviser" c={K.panic} x={1130} y={560} o={pr(t, tc.caution + 14, tc.caution + 24)} w={430} size={40} />
    <Badge text="ILLUSTRATION · local AI (not a recorded run)" c={K.high} />
    <Badge text="OFFICIAL SITE · pocketpal.dev" c={K.green} r /></div>);
};

/* ---------------- 3 · Google Maps ---------------- */
const City: React.FC<{ t: number }> = ({ t }) => {
  const N = 7, S = 44, W = 34; const P = (x: number, y: number, z: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z];
  const pt = (a: [number, number]) => `${a[0].toFixed(1)},${a[1].toFixed(1)}`; const els: React.ReactElement[] = [];
  for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
    const h = 16 + rnd(gx * 7 + gy * 13) * 96 * (gx === 3 || gy === 3 ? 0.35 : 1); const x = gx * S, y = gy * S; const rise = pr(t, gx + gy, gx + gy + 18) ; const z = h * rise;
    const top = [P(x, y, z), P(x + W, y, z), P(x + W, y + W, z), P(x, y + W, z)]; const L = [P(x, y + W, 0), P(x + W, y + W, 0), P(x + W, y + W, z), P(x, y + W, z)]; const R = [P(x + W, y, 0), P(x + W, y + W, 0), P(x + W, y + W, z), P(x + W, y, z)]; const hot = (gx === 5 && gy === 5);
    els.push(<g key={gx + "_" + gy}><polygon points={L.map(pt).join(" ")} fill="#1a2c50" /><polygon points={R.map(pt).join(" ")} fill="#122040" /><polygon points={top.map(pt).join(" ")} fill={hot ? K.green : "#2a4373"} /></g>);
  }
  const route = ([[0, 3], [0, 3], [4, 3], [4, 6], [7, 6]] as [number, number][]).map(([u, v]) => P(u * S - 5, v * S - 5, 1)); const d = "M" + route.map(pt).join(" L"); const L = 700; const pg = pr(t, 40, 95);
  const end = route[route.length - 1]; const drop = pr(t, 92, 104);
  return (<svg width={1600} height={900} viewBox="-420 -120 1000 560" style={{ position: "absolute", inset: 0 }}>
    <polygon points={[P(-20, -20, 0), P(N * S + 10, -20, 0), P(N * S + 10, N * S + 10, 0), P(-20, N * S + 10, 0)].map(pt).join(" ")} fill="#0c1730" stroke="#24365f" strokeWidth={2} />
    {els}<path d={d} fill="none" stroke={K.green} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L * 3} strokeDashoffset={L * 3 * (1 - pg)} style={{ filter: `drop-shadow(0 0 6px ${K.green})` }} />
    <g transform={`translate(${end[0]},${end[1] - 30 * (1 - drop)})`} opacity={drop}><circle cx={0} cy={-26} r={13} fill={K.panic} /><path d="M0 0 L-9 -20 L9 -20 Z" fill={K.panic} /><circle cx={0} cy={-26} r={5} fill="#fff" /></g></svg>);
};
export const ScrMaps: React.FC<{ t: number; tc: { real: number; profile: number; offline: number; download: number; lim: number } }> = ({ t, tc }) => {
  const c = APPC.maps; const real = pr(t, tc.real, tc.real + 16); const SC = 1.6;
  const band = (x0: number, x1: number, y: number, a: number) => <div style={{ position: "absolute", left: x0 * SC - 6, top: y * SC - 20, width: (x1 - x0) * SC + 12, height: 42, borderRadius: 8, border: `5px solid ${K.high}`, background: "rgba(255,180,84,.18)", opacity: pr(t, a, a + 8), boxShadow: `0 0 18px ${K.high}` }} />;
  const steps: [string, number][] = [["1 PROFILE", tc.profile], ["2 OFFLINE MAPS", tc.offline], ["3 SELECT YOUR OWN MAP", tc.offline + 18], ["4 DOWNLOAD", tc.download]];
  return (<div style={BG}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - real, transform: `scale(${1 + 0.18 * pr(t, 0, 110) + 0.9 * real}) translateY(${-30 * pr(t, 0, 110)}px)`, transformOrigin: "50% 55%" }}><City t={t} /></div>
    <div style={{ opacity: 1 - real }}><Badge text="ILLUSTRATION · 3D city route" c={K.high} /></div>
    <div style={{ position: "absolute", inset: 0, opacity: real, transform: `scale(${0.92 + 0.08 * real})` }}>
      <div style={{ position: "absolute", left: 60, top: 70, width: 700 * SC, height: 240 * SC, borderRadius: 18, overflow: "hidden", border: `3px solid ${K.line}`, background: "#fff" }}>
        <Img src={staticFile("ep61/maps_steps.png")} style={{ width: 700 * SC, height: 240 * SC, display: "block" }} />
        {band(41, 296, 118, tc.profile)}{band(340, 452, 118, tc.offline)}{band(41, 262, 146, tc.offline + 18)}{band(41, 178, 202, tc.download)}</div>
      <div style={{ position: "absolute", left: 1260, top: 60 + Math.sin(t / 20) * 8, opacity: pr(t, tc.real + 6, tc.real + 20) }}><Img src={staticFile("ep61/icon_maps_raw.png")} style={{ height: 300 }} /></div>
      <div style={{ position: "absolute", left: 60, top: 480, display: "flex", gap: 14 }}>{steps.map(([s, a], i) => { const o = pr(t, a, a + 8); return <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 24}px)`, fontWeight: 900, fontSize: 36, color: "#06101c", background: i === 3 ? K.green : "#dfe7ff", borderRadius: 14, padding: "10px 18px", whiteSpace: "nowrap" }}>{s}</div>; })}</div>
      <Chip text="Not available in some countries or regions" c={K.high} x={60} y={590} o={pr(t, tc.lim, tc.lim + 10)} size={42} />
      <Chip text="Offline driving: no live traffic or alternate routes" c={K.panic} x={60} y={700} o={pr(t, tc.lim + 14, tc.lim + 24)} size={42} />
      <Badge text="REAL PAGE · support.google.com/maps · 2026-12-28" c={K.green} y={836} r /></div></div>);
};

/* ---------------- 4 · Google Translate ---------------- */
const WORDS: [string, string, boolean][] = [["Hello", "#38D6F5", false], ["مرحبا", "#FFB454", true], ["Hola", "#3DDC97", false], ["Bonjour", "#A78BFA", false], ["Привет", "#FF8FA3", false], ["Merhaba", "#C6FF3D", false]];
const SENT: [string, boolean][] = [["¿Dónde está la farmacia más cercana?", false], ["Où est la pharmacie la plus proche ?", false], ["أين أقرب صيدلية؟", true]];
export const ScrTranslate: React.FC<{ t: number; tc: { steps: number; dl: number; lim: number } }> = ({ t, tc }) => {
  const c = APPC.translate; const SC = 1.35; const wi = Math.floor(t / 22) % WORDS.length; const lt = (t % 22) / 22; const [w, wc, ar] = WORDS[wi];
  const si = Math.floor(Math.max(0, t - 30) / 46) % SENT.length; const [sent, sar] = SENT[si]; const chars = Math.min(sent.length, Math.floor(((Math.max(0, t - 30) % 46) / 46) * sent.length * 2));
  const band = (x0: number, x1: number, y: number, a: number) => <div style={{ position: "absolute", left: x0 * SC - 6, top: y * SC - 17, width: (x1 - x0) * SC + 12, height: 36, borderRadius: 8, border: `5px solid ${K.high}`, background: "rgba(255,180,84,.18)", opacity: pr(t, a, a + 8), boxShadow: `0 0 18px ${K.high}` }} />;
  return (<div style={BG}>
    <div style={{ position: "absolute", left: 60, top: 18, width: 980, height: 220, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, fontFamily: ar ? '"DejaVu Sans","FreeSerif",sans-serif' : sans, fontWeight: 900, fontSize: 168, color: wc, opacity: EO(lt * 3) * (1 - 0.0), transform: `translateY(${(1 - EO(lt * 2.4)) * 90}px)`, filter: `blur(${(1 - EO(lt * 2.4)) * 10}px)`, whiteSpace: "nowrap" }}>{w}</div></div>
    <div style={{ position: "absolute", left: 60, top: 250, fontWeight: 700, fontSize: 40, color: K.dim }}>Where is the nearest pharmacy?</div>
    <div style={{ position: "absolute", left: 60, top: 306, width: 1480, fontFamily: sar ? '"DejaVu Sans","FreeSerif",sans-serif' : sans, direction: sar ? "rtl" : "ltr", textAlign: sar ? "right" : "left", fontWeight: 900, fontSize: 70, color: c, whiteSpace: "nowrap", opacity: pr(t, 26, 36) }}>{sent.slice(0, chars)}<span style={{ opacity: Math.sin(t / 3) > 0 ? 1 : 0 }}>▏</span></div>
    <div style={{ position: "absolute", left: 60, top: 440, width: 700 * SC, height: 250 * SC, borderRadius: 16, overflow: "hidden", border: `3px solid ${K.line}`, background: "#fff", opacity: pr(t, tc.steps, tc.steps + 12) }}>
      <Img src={staticFile("ep61/tr_steps.png")} style={{ width: 700 * SC, height: 250 * SC, display: "block" }} />
      {band(46, 440, 131, tc.dl - 20)}{band(46, 440, 159, tc.dl)}{band(62, 440, 187, tc.lim)}</div>
    <Chip text="Connect to Wi‑Fi first" c={c} x={1060} y={460} o={pr(t, tc.steps + 4, tc.steps + 14)} w={480} size={40} />
    <Chip text="Pick the language, tap Download" c={K.green} x={1060} y={568} o={pr(t, tc.dl, tc.dl + 10)} w={480} size={40} />
    <Chip text="Some languages can’t be downloaded" c={K.high} x={1060} y={676} o={pr(t, tc.lim, tc.lim + 10)} w={480} size={40} />
    <Badge text="ILLUSTRATION · kinetic type" c={K.high} /><Badge text="REAL PAGE · support.google.com/translate" c={K.green} r /></div>);
};

/* ---------------- 5 · Bitchat ---------------- */
const ASCII = ["##\\       ##\\   ##\\               ##\\                  ##\\", "## |      \\__|  ## |              ## |                 ## |", "#######\\  ##\\ ######\\    #######\\ #######\\   ######\\ ######\\", "##  __##\\ ## |\\_##  _|  ##  _____|##  __##\\  \\____##\\\\_##  _|", "## |  ## |## |  ## |    ## /      ## |  ## | ####### | ## |", "## |  ## |## |  ## |##\\ ## |      ## |  ## |##  __## | ## |##\\", "#######  |## |  \\####  |\\#######\\ ## |  ## |\\####### | \\####  |", "\\_______/ \\__|   \\____/  \\_______|\\__|  \\__| \\_______|  \\____/"].join("\n");
const NODES: [number, number][] = [[90, 400], [270, 300], [450, 420], [640, 280], [820, 380], [430, 160], [250, 130], [880, 170]];
const LINKS: [number, number][] = [[0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [3, 7], [5, 3], [6, 5], [2, 5], [4, 7]];
const HOPS = [0, 1, 2, 3, 4];
export const ScrBitchat: React.FC<{ t: number; tc: { hop: number; chips: number } }> = ({ t, tc }) => {
  const c = APPC.bitchat; const hs = 24; const hopT = (t - tc.hop) / hs; const cur = Math.max(0, Math.min(HOPS.length - 1, Math.floor(hopT))); const fr = clamp(hopT - cur);
  const a = NODES[HOPS[cur]], b = NODES[HOPS[Math.min(HOPS.length - 1, cur + 1)]]; const pos: [number, number] = [a[0] + (b[0] - a[0]) * EO(fr), a[1] + (b[1] - a[1]) * EO(fr)];
  const hopsDone = hopT < 0 ? 0 : Math.min(HOPS.length - 1, Math.floor(hopT) + (fr > 0.98 ? 1 : 0)); const active = (i: number) => HOPS.slice(0, hopsDone + 1).includes(NODES.findIndex((_, k) => k === i));
  return (<div style={BG}>
    <pre style={{ position: "absolute", left: 50, top: 22, margin: 0, fontFamily: mono, fontWeight: 700, fontSize: 21, lineHeight: 1.05, color: c, opacity: pr(t, 0, 12) }}>{ASCII}</pre>
    <div style={{ position: "absolute", left: 40, top: 230, width: 1020, height: 600, perspective: 1300 }}>
      <svg width={1000} height={560} viewBox="0 0 1000 560" style={{ position: "absolute", left: 10, top: 10, transform: "rotateX(36deg) scale(1.1)", transformOrigin: "50% 55%", overflow: "visible" }}>
        <rect x={20} y={40} width={960} height={500} rx={30} fill="rgba(25,40,80,.45)" stroke="#2a3a66" strokeWidth={3} />
        {LINKS.map(([i, j], k) => { const p = NODES[i], q = NODES[j]; const on = HOPS.some((h, n) => n < hopsDone && ((HOPS[n] === i && HOPS[n + 1] === j) || (HOPS[n] === j && HOPS[n + 1] === i))); return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={on ? c : "#35457a"} strokeWidth={on ? 8 : 3} strokeDasharray={on ? undefined : "10 10"} opacity={pr(t, 4 + k * 2, 14 + k * 2)} />; })}
        {NODES.map(([x, y], i) => { const o = pr(t, 2 + i * 3, 14 + i * 3); const on = HOPS.slice(0, hopsDone + 1).includes(i); return (<g key={i} opacity={o} transform={`translate(${x},${y}) scale(1.35)`}><ellipse cx={0} cy={14} rx={34} ry={14} fill="rgba(0,0,0,.5)" /><circle r={on ? 44 + 5 * Math.sin(t / 5) : 0} fill="none" stroke={c} strokeWidth={4} opacity={0.6} /><rect x={-22} y={-62 - 6 * Math.sin(t / 30 + i)} width={44} height={76} rx={10} fill="#0d1428" stroke={on ? c : "#6b7aa8"} strokeWidth={5} /><rect x={-16} y={-54 - 6 * Math.sin(t / 30 + i)} width={32} height={50} rx={5} fill={on ? "rgba(198,255,61,.28)" : "#18233f"} /></g>); })}
        {hopT >= 0 && hopT < HOPS.length - 1 + 0.9 ? <g transform={`translate(${pos[0]},${pos[1] - 80})`}><rect x={-26} y={-16} width={52} height={32} rx={8} fill={c} /><rect x={-16} y={-6} width={32} height={5} rx={2} fill="#06101c" /><rect x={-16} y={4} width={20} height={5} rx={2} fill="#06101c" /></g> : null}</svg></div>
    <div style={{ position: "absolute", left: 60, top: 196, fontWeight: 900, fontSize: 44, color: K.white, opacity: pr(t, tc.hop - 6, tc.hop + 4) }}>MESSAGE HOPS: <span style={{ color: c }}>{hopsDone}</span> <span style={{ color: K.dim, fontSize: 34 }}>(max 7)</span></div>
    {[["No accounts", 0], ["No phone numbers", 1], ["No servers", 2]].map(([s, i]) => <Chip key={s as string} text={s as string} c={c} x={1100} y={40 + (i as number) * 98} o={pr(t, tc.chips + (i as number) * 8, tc.chips + (i as number) * 8 + 10)} w={440} size={40} />)}
    <Chip text="Works with nearby devices in Bluetooth range" c={K.high} x={1100} y={350} o={pr(t, tc.chips + 34, tc.chips + 44)} w={440} size={38} />
    <Chip text="Not a guaranteed emergency channel" c={K.panic} x={1100} y={510} o={pr(t, tc.chips + 48, tc.chips + 58)} w={440} size={38} />
    <Badge text="ILLUSTRATION · mesh network" c={K.high} /><Badge text="OFFICIAL SITE · bitchat.free" c={K.green} r /></div>);
};

/* ---------------- 6 · recap ---------------- */
const SETUP: Record<AppId, string> = { kiwix: "Download a Wikipedia archive", pocket: "Download a model and load it", maps: "Download an offline map area", translate: "Download the language packs", bitchat: "Install it and keep Bluetooth on" };
export const ScrEnd: React.FC<{ t: number }> = ({ t }) => {
  const ids = Object.keys(APPC) as AppId[];
  return (<div style={BG}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontWeight: 900, fontSize: 64, letterSpacing: 4, color: K.white }}>SET UP <span style={{ color: K.lime }}>BEFORE</span> YOU NEED THEM</div>
    {ids.map((id, i) => { const o = pr(t, 12 + i * 10, 24 + i * 10); const ck = pr(t, 40 + i * 10, 52 + i * 10);
      return (<div key={id} style={{ position: "absolute", left: 90, top: 128 + i * 142, width: 1420, height: 124, borderRadius: 22, background: "rgba(14,22,40,.95)", border: `3px solid ${APPC[id]}`, opacity: o, transform: `translateX(${(1 - o) * 90}px)`, display: "flex", alignItems: "center", gap: 26, padding: "0 24px" }}>
        <AppTile id={id} s={96} />
        <div style={{ flex: 1 }}><div style={{ fontWeight: 900, fontSize: 50, color: APPC[id] }}>{`0${i + 1} · ${NAME[id]}`}</div><div style={{ fontWeight: 700, fontSize: 38, color: K.white }}>{SETUP[id]}</div></div>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: K.green, color: "#06101c", fontWeight: 900, fontSize: 48, textAlign: "center", lineHeight: "70px", transform: `scale(${ck})` }}>✓</div></div>); })}</div>);
};
