// بوصلة الحياة brand mark (draft): golden compass under a horseshoe arch.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const GOLD = "#d8b36a";
const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** needle: degrees from north. draw: 0..1 reveals the arch and ring. */
export const CompassMark = ({ size, needle = 0, draw = 1 }: { size: number; needle?: number; draw?: number }) => (
  <svg width={size} height={size * 1.2} viewBox="-100 -130 200 240">
    <g fill="none" stroke={GOLD} strokeLinecap="round">
      <path d="M-72 100 L-72 -18 C-98 -62 -58 -118 0 -124 C58 -118 98 -62 72 -18 L72 100" strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <circle r={56} strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <circle r={46} strokeWidth={1} opacity={0.6 * draw} />
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1={0} y1={-56} x2={0} y2={i % 4 ? -51 : -45} strokeWidth={i % 4 ? 1.2 : 2.5} opacity={draw} transform={`rotate(${i * 22.5})`} />)}
    </g>
    <path d="M0 -40 L7 -7 L40 0 L7 7 L0 40 L-7 7 L-40 0 L-7 -7 Z" fill={GOLD} opacity={0.28 * draw} transform="rotate(45)" />
    <g transform={`rotate(${needle})`} opacity={draw}>
      <path d="M0 -43 L9 0 L-9 0 Z" fill="#f4d998" />
      <path d="M0 43 L9 0 L-9 0 Z" fill="#8a6a35" />
      <circle r={6} fill="#fff5dc" stroke={GOLD} strokeWidth={2} />
    </g>
  </svg>
);

/** Closing card: the arch draws itself, the needle swings and settles north. */
export const BrandEnding = ({ name, credit }: { name: string; credit?: string }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = spring({ frame: f - 8, fps, config: { damping: 7, stiffness: 38, mass: 1.1 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", textAlign: "center", background: `rgba(5,12,24,${0.88 * c(f, 0, 24)})`, opacity: c(f, 0, 12) }}>
      <CompassMark size={380} needle={-150 * (1 - settle)} draw={c(f, 2, 40)} />
      <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 104, lineHeight: 1.6, color: "#fff5dc", marginTop: 30, opacity: c(f, 30, 52), textShadow: "0 0 30px rgba(216,179,106,0.45)" }}>{name}</div>
      {credit && <div style={{ position: "absolute", bottom: 300, left: 60, right: 60, fontFamily: "'Cairo'", fontSize: 30, whiteSpace: "pre-line", color: "#cdbf9c", opacity: c(f, 22, 38) }}>{credit}</div>}
    </AbsoluteFill>
  );
};

/** Signature ending over the fountain courtyard: mark, name, its reflection on water and an editorial message. */
export const SignatureEnding = ({ name, ar, en, credit }: { name: string; ar: string; en: React.ReactNode; credit?: string }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: d } = useVideoConfig();
  const settle = spring({ frame: f - 6, fps, config: { damping: 7, stiffness: 38, mass: 1.1 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", direction: "rtl", textAlign: "center", opacity: c(f, 0, 20) }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,20,24,0.95), rgba(8,48,42,0.86) 55%, rgba(5,20,24,0.55))" }} />
      {/* slow push-in and rising gold motes so the held card never freezes */}
      <AbsoluteFill style={{ alignItems: "center", transform: `scale(${1 + 0.05 * c(f, 0, d)})` }}>
      <div style={{ position: "absolute", top: 260 }}><CompassMark size={340} needle={-150 * (1 - settle)} draw={c(f, 2, 34)} /></div>
      <div style={{ position: "absolute", top: 700, width: "100%", fontFamily: "'Amiri'", fontWeight: 700, fontSize: 112, lineHeight: 1.6, color: "#fff5dc", opacity: c(f, 16, 36), textShadow: "0 0 30px rgba(216,179,106,0.45)" }}>{name}</div>
      <div style={{ position: "absolute", top: 940, left: 60, right: 60, opacity: c(f, 28, 50) }}>
        <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 64, lineHeight: 1.7, color: "#e9c277" }}>{ar}</div>
        {en}
      </div>
      {credit && <div style={{ position: "absolute", bottom: 90, left: 60, right: 60, fontFamily: "'Cairo'", fontSize: 30, whiteSpace: "pre-line", color: "#cdbf9c", opacity: c(f, 30, 50) }}>{credit}</div>}
      {/* golden reflection on the water */}
      <div style={{ position: "absolute", top: 1290, transform: `scaleY(-0.6) skewX(${Math.sin(f / 11) * 3}deg)`, opacity: 0.22 * c(f, 10, 40), filter: "blur(5px)" }}><CompassMark size={340} draw={c(f, 2, 34)} /></div>
      <svg width={1080} height={420} style={{ position: "absolute", bottom: 170 }}>
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={540 - 300 + i * 18 + Math.sin(f / 9 + i) * 30} x2={540 + 300 - i * 18 + Math.sin(f / 9 + i) * 30} y1={30 + i * 34} y2={30 + i * 34} stroke="#d8b36a" strokeWidth={3} strokeLinecap="round" opacity={0.28 - i * 0.024} />)}
      </svg>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={(i * 397) % 1040 + 20 + Math.sin(f / 17 + i) * 18} cy={1920 - ((i * 271 + f * (1.4 + (i % 4) * 0.5)) % 1920)} r={2.5 + (i % 3) * 1.5} fill="#e9c277" opacity={0.18 + 0.22 * Math.abs(Math.sin(f / 13 + i))} />)}
      </svg>
      <AbsoluteFill style={{ background: "#000", opacity: c(f, d - 14, d - 1) }} />
    </AbsoluteFill>
  );
};
