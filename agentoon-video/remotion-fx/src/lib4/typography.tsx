import React from "react";
import { useCurrentFrame } from "remotion";
import { T, prog } from "./tokens";

/** MaskReveal: each line slides up from behind a clip mask (masked reveal), staggered. Props: lines, start, size, color, stagger(frames). */
export const MaskReveal: React.FC<{ lines: string[]; start?: number; size?: number; color?: string; weight?: number; stagger?: number; align?: "left" | "center"; letterSpacing?: number; style?: React.CSSProperties }> = ({ lines, start = 0, size = 96, color = T.ivory, weight = 900, stagger = 6, align = "left", letterSpacing = 0, style }) => {
  const f = useCurrentFrame();
  return <div style={{ fontFamily: T.sans, fontWeight: weight, fontSize: size, lineHeight: 1.05, color, textAlign: align, letterSpacing, ...style }}>
    {lines.map((l, i) => { const p = prog(f, start + i * stagger, start + i * stagger + 16);
      return <div key={i} style={{ overflow: "hidden", height: size * 1.12 }}><div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: p > 0 ? 1 : 0 }}>{l}</div></div>; })}
  </div>;
};

/** StrikeThrough: text then a red line that draws across it (e.g. a rejected word). Props: text, start (line starts), dur. */
export const StrikeThrough: React.FC<{ text: string; start: number; dur?: number; size?: number; color?: string; lineColor?: string }> = ({ text, start, dur = 12, size = 120, color = T.ivory, lineColor = T.red }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + dur);
  return <div style={{ position: "relative", display: "inline-block", fontFamily: T.sans, fontWeight: 900, fontSize: size, color: p > 0.6 ? "rgba(234,229,218,.55)" : color, letterSpacing: 2 }}>
    {text}<div style={{ position: "absolute", left: -10, top: "52%", height: Math.max(8, size * 0.08), width: `${p * 104}%`, background: lineColor, borderRadius: 6, transform: "rotate(-3deg)", transformOrigin: "0 50%" }} /></div>;
};

/** TechniqueChip: implementation of the Figma component "TechniqueChip" (1:2): navy pill, lime 3px stroke, dot + KIND + label. */
export const TechniqueChip: React.FC<{ kind?: string; label: string; start?: number; scale?: number }> = ({ kind = "TECHNIQUE", label, start = 0, scale = 1 }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + 14, (t) => 1 - Math.pow(1 - t, 3));
  return <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 24px", borderRadius: 40, background: T.navy, border: `3px solid ${T.lime}`, fontFamily: T.sans, transform: `scale(${scale * (0.85 + 0.15 * p)}) translateY(${(1 - p) * 24}px)`, opacity: p, transformOrigin: "0 50%" }}>
    <span style={{ width: 14, height: 14, borderRadius: 7, background: T.lime }} />
    <span style={{ fontWeight: 800, fontSize: 24, letterSpacing: 3, color: T.lime }}>{kind}</span>
    <span style={{ fontWeight: 600, fontSize: 24, color: T.ivory }}>{label}</span></div>;
};

/** TextScan: a sentence whose phrases get highlighted one after another (scanning), e.g. generic wording flagged red. */
export const TextScan: React.FC<{ parts: { t: string; flag?: boolean }[]; start: number; each?: number; size?: number; color?: string; flagColor?: string }> = ({ parts, start, each = 10, size = 44, color = T.ivory, flagColor = T.red }) => {
  const f = useCurrentFrame(); let k = 0;
  return <div style={{ fontFamily: T.sans, fontWeight: 600, fontSize: size, lineHeight: 1.35, color }}>{parts.map((p, i) => {
    const on = p.flag ? prog(f, start + k++ * each, start + k * each + 8) : 0;
    return <span key={i} style={{ background: p.flag ? `linear-gradient(${flagColor}66,${flagColor}66) 0 100%/${on * 100}% 100% no-repeat` : undefined, borderBottom: p.flag && on > 0.5 ? `4px solid ${flagColor}` : "4px solid transparent" }}>{p.t}</span>;
  })}</div>;
};
