// Arabic typography engine. Arabic is shaped by the browser; animations act on whole words or lines, never letters.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { fontCss } from "./fonts.generated";
import presets from "../../presets/typography.json";

export const Fonts = () => <style>{fontCss}</style>;
export type Preset = keyof typeof presets;
export type Anim = "goldenReveal" | "wordByWord" | "fadeUp" | "calligraphy" | "lightSweep" | "highlight" | "opacity";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const ArabicText = ({ text, preset, anim = "fadeUp", from = 0, dur = 30, size, color, timings, style }: {
  text: string; preset: Preset; anim?: Anim; from?: number; dur?: number; size?: number; color?: string;
  /** frame at which each word starts, for synchronized highlighting */
  timings?: number[]; style?: React.CSSProperties;
}) => {
  const frame = useCurrentFrame();
  const p = presets[preset];
  const k = c(frame, from, from + dur);
  const col = color ?? p.color;
  const base: React.CSSProperties = {
    fontFamily: `'${p.family}'`, fontWeight: p.weight, fontSize: size ?? p.size, lineHeight: p.lineHeight, color: col,
    direction: "rtl", textAlign: "center", unicodeBidi: "isolate", padding: "0 0.15em",
    textShadow: "0 2px 6px rgba(3,8,18,0.95), 0 0 28px rgba(3,8,18,0.85)", ...style,
  };
  if (anim === "wordByWord" || anim === "highlight") {
    const words = text.split(" ");
    return (
      <div style={base}>
        {words.map((w, i) => {
          const at = timings?.[i] ?? from + (i * dur) / words.length;
          const on = c(frame, at, at + 14);
          return (
            <React.Fragment key={i}>
              <span style={{ display: "inline-block", opacity: anim === "highlight" ? 0.45 + 0.55 * on : on, color: anim === "highlight" && on > 0.5 ? "#ffe0a0" : col, textShadow: `${base.textShadow}, 0 0 ${22 * on}px rgba(216,179,106,${0.8 * on})` }}>{w}</span>
              {i < words.length - 1 ? " " : null}
            </React.Fragment>
          );
        })}
      </div>
    );
  }
  if (anim === "lightSweep") {
    const x = interpolate(frame, [from, from + dur * 2], [120, -20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ ...base, opacity: c(frame, from, from + 20), textShadow: "none", color: "transparent", backgroundImage: `linear-gradient(105deg, ${col} ${x - 14}%, #ffffff ${x}%, ${col} ${x + 14}%)`, WebkitBackgroundClip: "text", filter: "drop-shadow(0 3px 10px rgba(3,8,18,0.95))" }}>{text}</div>
    );
  }
  const extra: React.CSSProperties =
    anim === "fadeUp" ? { opacity: k, transform: `translateY(${(1 - k) * 32}px)` }
    : anim === "goldenReveal" ? { opacity: k, filter: `blur(${(1 - k) * 8}px)`, textShadow: `${base.textShadow}, 0 0 ${44 - 26 * k}px rgba(255,200,110,${0.95 - 0.5 * k})` }
    // wipe right-to-left, following the writing direction
    : anim === "calligraphy" ? { clipPath: `inset(-40% 0 -40% ${(1 - k) * 100}%)`, width: "fit-content", margin: "0 auto" }
    : { opacity: k };
  return <div style={{ ...base, ...extra }}>{text}</div>;
};
