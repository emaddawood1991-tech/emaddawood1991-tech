import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import TL from "../../public/data/ep36r-timeline.json";
import { K, sans, mono } from "./tokens";

/** EP36 shared helpers + small UI parts (Style 2 "Upgrade Bay"). */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const pr = (t: number, a: number, b: number) => E((t - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const FRAMES = TL.frames as number;
type Ln = { id: string; scene: string; sf: number; ef: number };
export const LINES = TL.lines as Ln[];
export const WORDS = TL.words as { w: string; line: string; s: number; e: number }[];
export const LN = (id: string) => LINES.find((l) => l.id === id)!;
export const cue = (id: string, word: string, nth = 0) => {
  const ws = WORDS.filter((w) => w.line === id);
  const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9/@-]/g, "").includes(word.toLowerCase()));
  return (m[nth] ?? ws[0]).s;
};
export const ACC = { playwright: "#4AD6FF", omniroute: "#FFB454", headroom: "#32FF8A", humanizer: "#C792FF", marketing: "#FF7A59" };

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** honesty / source tag */
export const Tag: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = K.mut, style }) => (
  <div style={{ display: "inline-block", padding: "5px 12px", borderRadius: 8, border: `1.5px solid ${color}88`, background: "rgba(0,0,0,.55)", color, fontFamily: mono, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, ...style }}>{children}</div>
);

/** typed terminal line; `t` = frames since the card appeared, typing runs a..b */
export const Typed: React.FC<{ text: string; t: number; a: number; b: number; size?: number; color?: string; prompt?: string }> = ({ text, t, a, b, size = 26, color = K.white, prompt = "$" }) => {
  const n = Math.floor(text.length * clamp((t - a) / (b - a)));
  const done = t >= b;
  return (
    <div style={{ fontFamily: mono, fontSize: size, fontWeight: 700, color, lineHeight: 1.32, wordBreak: "break-all" }}>
      <span style={{ color: K.green }}>{prompt} </span>{text.slice(0, n)}
      <span style={{ display: "inline-block", width: size * 0.55, height: size * 1.05, background: K.green, marginLeft: 3, verticalAlign: "text-bottom", opacity: done ? (Math.floor(t / 8) % 2 ? 0 : 1) : 1 }} />
    </div>
  );
};

export const Rolling: React.FC<{ v: number; size: number; color?: string; suffix?: string; style?: React.CSSProperties }> = ({ v, size, color = K.white, suffix = "", style }) => (
  <span style={{ fontFamily: sans, fontWeight: 900, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: -1, ...style }}>{fmt(v)}{suffix}</span>
);

/** panel chrome used by every tool scene */
export const Panel: React.FC<{ accent: string; n: number; name: string; kind: string; stars: string; logo: string; logoKind: "logo" | "author"; t: number; children: React.ReactNode }> = ({ accent, n, name, kind, stars, logo, logoKind, t, children }) => {
  const k = pr(t, 0, 12);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: `linear-gradient(180deg, ${K.panel}, #070d12)`, border: `2px solid ${accent}77`, boxShadow: `0 0 0 1px #000, 0 0 60px ${accent}33, inset 0 0 80px ${accent}10`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 86, display: "flex", alignItems: "center", gap: 16, padding: "0 26px", borderBottom: `1.5px solid ${accent}44`, background: `linear-gradient(90deg, ${accent}26, transparent 70%)`, transform: `translateY(${(1 - k) * -40}px)`, opacity: k }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, color: accent, letterSpacing: 1, textShadow: `0 0 26px ${accent}88` }}>{String(n).padStart(2, "0")}</div>
        <div style={{ width: 54, height: 54, borderRadius: logoKind === "author" ? 27 : 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: `0 0 20px ${accent}77` }}>
          <Img src={staticFile(logo)} style={{ width: "84%", height: "84%", objectFit: "contain" }} />
        </div>
        <div style={{ lineHeight: 1.05 }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: name.length > 12 ? 32 : 40, color: K.white, letterSpacing: 2, whiteSpace: "nowrap" }}>{name}</div>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: accent, letterSpacing: 2 }}>{kind}</div>
        </div>
        <div style={{ marginLeft: "auto" }}><Tag color={K.mut} style={{ whiteSpace: "nowrap", fontSize: 15 }}>★ {stars} · 2026-12-07</Tag></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 86, bottom: 0, transform: `scale(${1 + Math.min(t, 520) * 0.00006})`, transformOrigin: "50% 40%" }}>{children}</div>
    </div>
  );
};

/** muted recording playing from the start of the surrounding Sequence */
export const Rec: React.FC<{ src: string; w: number; h: number; style?: React.CSSProperties; rate?: number }> = ({ src, w, h, style, rate = 1 }) => (
  <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{ width: w, height: h, objectFit: "cover", display: "block", ...style }} />
);

/** crop-and-zoom a still to the narrated detail */
export const Crop: React.FC<{ src: string; iw: number; ih: number; x: number; y: number; w: number; h: number; outW: number; zoom?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, iw, ih, x, y, w, h, outW, zoom = 1, style, children }) => {
  const s = (outW / w) * zoom; const outH = h * (outW / w);
  return (
    <div style={{ position: "relative", width: outW, height: outH, overflow: "hidden", borderRadius: 14, ...style }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: -x * s, top: -y * s, width: iw * s, height: ih * s, maxWidth: "none" }} />
      {children}
    </div>
  );
};

export const Pill: React.FC<{ children: React.ReactNode; color: string; solid?: boolean; style?: React.CSSProperties }> = ({ children, color, solid, style }) => (
  <div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 999, background: solid ? color : `${color}1f`, border: `2px solid ${color}`, color: solid ? "#05080b" : color, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 1, ...style }}>{children}</div>
);

export { Sequence };
