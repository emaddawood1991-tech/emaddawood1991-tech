import React from "react";
import { Img, staticFile } from "remotion";

/**
 * AIMeeting: reusable animated "AI team meeting" building blocks (Agentoon.ai Style 2, added with Episode 44, 2026-12-11).
 * Illustrative meeting visualisation (NOT Anthropic's Claude Meetings UI): participant tiles with join animation, active-speaker border,
 * audio-reactive waveform, status chips, live captions and a control bar. Everything is a pure function of the frame number and of the
 * audio level you pass in (`level` 0..1 per tile), so only the tile that is speaking animates.
 */
export type Rect = { x: number; y: number; w: number; h: number };
export const blendRect = (rs: Rect[], ws: number[]): Rect => ({ x: rs.reduce((s, r, i) => s + r.x * ws[i], 0), y: rs.reduce((s, r, i) => s + r.y * ws[i], 0), w: rs.reduce((s, r, i) => s + r.w * ws[i], 0), h: rs.reduce((s, r, i) => s + r.h * ws[i], 0) });
export const AM = { bg: "#101113", glass: "rgba(30,32,36,.82)", line: "rgba(255,255,255,.14)", claude: "#D97757", cyan: "#38D6F5", white: "#F4F1EA", dim: "#9AA0AA", green: "#3DDC97", amber: "#FFB454", red: "#FF6A5C" };
export const SANS = '"Inter","DejaVu Sans",Arial,sans-serif'; export const MONO = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const prg = (f: number, a: number, b: number) => ease((f - a) / Math.max(1, b - a));

/** Audio-reactive waveform: bar heights follow `level` only while `active`; idle = low flat line. */
export const Waveform: React.FC<{ f: number; level: number; active: boolean; w: number; h: number; color: string; bars?: number; seed?: number }> = ({ f, level, active, w, h, color, bars = 22, seed = 0 }) => {
  const bw = w / bars;
  return (<div style={{ display: "flex", alignItems: "center", gap: bw * 0.35, width: w, height: h }}>
    {Array.from({ length: bars }, (_, i) => { const v = active ? 0.16 + level * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.42 + i * 1.37 + seed))) : 0.07;
      return <div key={i} style={{ width: bw * 0.65, height: Math.max(3, h * clamp(v)), borderRadius: bw, background: color, opacity: active ? 0.95 : 0.35 }} />; })}</div>);
};

/** The real Claude mark (official favicon from claude.com, 192 px). Pulses with the speaking level. */
export const ClaudeMark: React.FC<{ size: number; pulse?: number; dim?: boolean }> = ({ size, pulse = 0, dim }) => (
  <Img src={staticFile("ep44/claude-mark.png")} style={{ width: size, height: size, display: "block", transform: `scale(${1 + pulse * 0.1})`, opacity: dim ? 0.55 : 1 }} />);

export const MicIcon: React.FC<{ on?: boolean; s?: number }> = ({ on = true, s = 26 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={on ? "#F4F1EA" : "#FF6A5C"} strokeWidth={2} strokeLinecap="round"><rect x={9} y={3} width={6} height={11} rx={3} /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />{on ? null : <path d="M4 4l16 16" />}</svg>);

/** One participant tile. `joinAt` = frame it connects (pop-in + "joined" flash). `active` = this participant is the current speaker. */
export const ParticipantTile: React.FC<{ rect: Rect; f: number; name: string; role?: string; active: boolean; level: number; accent: string; joinAt?: number; opacity?: number; chip?: { text: string; c: string } | null; compact?: boolean; children?: React.ReactNode }> = ({ rect, f, name, role, active, level, accent, joinAt = 0, opacity = 1, chip, compact, children }) => {
  const j = prg(f, joinAt, joinAt + 12); const flash = joinAt > 0 ? 1 - prg(f, joinAt + 10, joinAt + 26) : 0; if (j <= 0.001 || opacity <= 0.01) return null;
  const glow = active ? 0.5 + 0.5 * level : 0;
  return (<div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: 26, background: AM.glass, border: `${active ? 4 : 2}px solid ${active ? accent : AM.line}`, boxShadow: active ? `0 0 ${24 + 36 * glow}px ${accent}99, inset 0 0 40px ${accent}22` : "0 14px 34px rgba(0,0,0,.45)", overflow: "hidden", opacity: opacity * j, transform: `scale(${0.82 + 0.18 * j})`, transformOrigin: "50% 50%" }}>
    {children}
    <div style={{ position: "absolute", left: 16, bottom: 12, display: "flex", alignItems: "center", gap: 10, background: "rgba(10,10,12,.72)", borderRadius: 14, padding: compact ? "3px 12px" : "5px 14px" }}>
      <MicIcon on s={compact ? 18 : 24} /><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: compact ? 20 : 28, color: AM.white }}>{name}</div>{role && !compact ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, color: AM.dim }}>{role}</div> : null}</div>
    {chip ? <div style={{ position: "absolute", right: 14, top: 12, fontFamily: SANS, fontWeight: 900, fontSize: compact ? 15 : 20, color: "#101113", background: chip.c, borderRadius: 10, padding: "3px 12px" }}>{chip.text}</div> : null}
    {active ? <div style={{ position: "absolute", right: 16, bottom: 14 }}><Waveform f={f} level={level} active w={compact ? 90 : 150} h={compact ? 26 : 40} color={accent} bars={compact ? 10 : 16} seed={rect.x} /></div> : null}
    {flash > 0.01 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.22 * flash})` }} /> : null}</div>);
};

/** Live captions strip (speaker chip + highlighted current word). */
export const LiveCaptions: React.FC<{ speaker: string; color: string; words: string[]; active: number; rect: Rect }> = ({ speaker, color, words, active, rect }) => (
  <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: 24, background: "rgba(8,8,10,.9)", border: `1.5px solid ${AM.line}`, padding: "14px 26px", boxShadow: "0 14px 34px rgba(0,0,0,.5)" }}>
    <div style={{ display: "inline-block", background: color, color: "#101113", fontFamily: SANS, fontWeight: 900, fontSize: 22, letterSpacing: 2, padding: "2px 14px", borderRadius: 9 }}>{speaker.toUpperCase()}</div>
    <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.12, color: AM.white }}>
      {words.map((w, i) => <span key={i} style={{ padding: "0 8px", borderRadius: 10, background: i === active ? AM.amber : "transparent", color: i === active ? "#101113" : AM.white }}>{w}</span>)}</div></div>);

export const ControlBar: React.FC<{ y: number; live?: string }> = ({ y, live = "LIVE" }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, height: 80, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, color: AM.red, display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 14, height: 14, borderRadius: 7, background: AM.red, display: "inline-block" }} />{live}</div>
    {[0, 1, 2].map((i) => <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,.1)", border: `1.5px solid ${AM.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{i === 0 ? <MicIcon s={32} /> : i === 1 ? <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#F4F1EA" strokeWidth={2} strokeLinejoin="round"><rect x={2} y={6} width={13} height={12} rx={2} /><path d="M15 10l7-4v12l-7-4z" /></svg> : <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#F4F1EA" strokeWidth={2} strokeLinecap="round"><circle cx={12} cy={12} r={9} /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01" /></svg>}</div>)}
    <div style={{ width: 110, height: 70, borderRadius: 35, background: AM.red, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round"><path d="M3 13c5-4 13-4 18 0" /></svg></div></div>);
