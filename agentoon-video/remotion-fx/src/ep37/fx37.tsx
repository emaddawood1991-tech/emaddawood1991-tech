import React from "react";
import { Img, staticFile } from "remotion";
import TL from "../../public/data/ep37-timeline.json";
import { K, sans, mono } from "../ep36/tokens";
export { E, pr, easeOut, clamp, Typed, Tag, Rolling, Pill, Crop, fmt } from "../ep36/fx36r";
import { pr, easeOut, clamp } from "../ep36/fx36r";

/** EP37 (Style 2 "Skill Universe"): shared timeline helpers + parts. Palette = lime + terracotta, each skill with its own accent. */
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
export const SK = [
  { id: "founder", n: 1, name: "FOUNDER SKILL", tag: "VALIDATE BEFORE BUILDING", kind: "11 SKILLS · MIT", color: "#FFC857", repo: "Jakeschincariol/founder-skill", img: "ep37/cap/gh_founder-skill.png" },
  { id: "napkin", n: 2, name: "NAPKIN", tag: "LEARN FROM MISTAKES", kind: "AGENT SKILL · MIT", color: "#EFE6D2", repo: "blader/napkin", img: "ep37/cap/gh_napkin.png" },
  { id: "ponytail", n: 3, name: "PONYTAIL", tag: "LESS CODE. LESS COMPLEXITY.", kind: "SKILL + PLUGIN · MIT", color: "#32FF8A", repo: "DietrichGebert/ponytail", img: "ep37/cap/gh_ponytail.png" },
  { id: "mem", n: 4, name: "CLAUDE-MEM", tag: "CONTINUE WHERE YOU LEFT OFF", kind: "PLUGIN · APACHE-2.0", color: "#9B8CFF", repo: "thedotmack/claude-mem", img: "ep37/cap/gh_claude-mem.png" },
  { id: "design", n: 5, name: "AWESOME DESIGN MD", tag: "BETTER DESIGN DIRECTION", kind: "REFERENCE FILES · MIT", color: "#FF6FA8", repo: "VoltAgent/awesome-design-md", img: "ep37/cap/gh_awesome-design-md.png" },
] as const;
export const SCENES = [
  { id: "hook", a: 0, b: 195 }, { id: "founder", a: 195, b: 752 }, { id: "napkin", a: 752, b: 1160 },
  { id: "ponytail", a: 1160, b: 1520 }, { id: "mem", a: 1520, b: 1912 }, { id: "design", a: 1912, b: 2336 }, { id: "end", a: 2336, b: 2607 },
];
export const ACT = [199, 757, 1165, 1525, 1917];
export const Card: React.FC<{ id: string; w: number; style?: React.CSSProperties }> = ({ id, w, style }) => (
  <Img src={staticFile(`ep37/cards/card_${id}.png`)} style={{ width: w, display: "block", ...style }} />
);
/** window chrome for a skill demo; tilts slowly in 3D */
export const Win: React.FC<{ sk: typeof SK[number]; t: number; stars?: string; children: React.ReactNode }> = ({ sk, t, stars, children }) => {
  const k = pr(t, 0, 14); const rot = Math.sin(t / 46) * 1.6;
  return (<div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: `linear-gradient(180deg, ${K.panel}, #070d12)`, border: `2px solid ${sk.color}77`, boxShadow: `0 0 0 1px #000, 0 30px 90px rgba(0,0,0,.6), 0 0 60px ${sk.color}33`, overflow: "hidden", transform: `rotateY(${rot}deg) rotateX(${-rot * 0.4}deg) scale(${0.96 + 0.04 * k})`, opacity: k }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 84, display: "flex", alignItems: "center", gap: 16, padding: "0 24px", borderBottom: `1.5px solid ${sk.color}44`, background: `linear-gradient(90deg, ${sk.color}26, transparent 70%)` }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 54, color: sk.color, textShadow: `0 0 26px ${sk.color}88` }}>{String(sk.n).padStart(2, "0")}</div>
        <Card id={sk.id} w={40} />
        <div style={{ lineHeight: 1.05 }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: sk.name.length > 12 ? 31 : 40, color: K.white, letterSpacing: 2, whiteSpace: "nowrap" }}>{sk.name}</div>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: sk.color, letterSpacing: 2 }}>{sk.kind}</div></div>
        {stars ? <div style={{ marginLeft: "auto", padding: "5px 12px", borderRadius: 8, border: `1.5px solid ${K.mut}88`, fontFamily: mono, fontWeight: 800, fontSize: 15, color: K.mut, whiteSpace: "nowrap" }}>★ {stars} · GITHUB</div> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 84, bottom: 0, transform: `scale(${1 + Math.min(t, 520) * 0.00005})`, transformOrigin: "50% 40%" }}>{children}</div>
    </div></div>);
};
export const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = K.mut, style }) => (
  <div style={{ display: "inline-block", padding: "5px 12px", borderRadius: 8, border: `1.5px solid ${color}99`, background: "rgba(0,0,0,.6)", color, fontFamily: mono, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, whiteSpace: "nowrap", ...style }}>{children}</div>);
export const Code: React.FC<{ lines: { t: string; c?: string; bg?: string }[]; size?: number; show?: number; style?: React.CSSProperties }> = ({ lines, size = 24, show = 99, style }) => (
  <div style={{ fontFamily: mono, fontWeight: 700, fontSize: size, lineHeight: 1.4, background: "#05090d", border: `1.5px solid ${K.line}`, borderRadius: 14, padding: "14px 16px", ...style }}>
    {lines.slice(0, Math.floor(show)).map((l, i) => <div key={i} style={{ color: l.c ?? K.white, background: l.bg, borderRadius: 4, padding: "0 6px", whiteSpace: "pre" }}>{l.t}</div>)}</div>);
export const Ring: React.FC<{ p: number; size: number; color: string; children?: React.ReactNode }> = ({ p, size, color, children }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}><circle cx={size / 2} cy={size / 2} r={size / 2 - 6} stroke={K.line} strokeWidth={8} fill="none" /><circle cx={size / 2} cy={size / 2} r={size / 2 - 6} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={Math.PI * (size - 12)} strokeDashoffset={Math.PI * (size - 12) * (1 - clamp(p))} style={{ filter: `drop-shadow(0 0 8px ${color})` }} /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div></div>);
export { easeOut as eo };
