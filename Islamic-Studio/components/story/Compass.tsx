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
      {credit && <div style={{ position: "absolute", bottom: 300, left: 60, right: 60, fontFamily: "'Cairo'", fontSize: 30, whiteSpace: "pre-line", color: "#cdbf9c", opacity: c(f, 40, 60) }}>{credit}</div>}
    </AbsoluteFill>
  );
};
