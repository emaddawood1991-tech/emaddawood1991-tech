// Signature pulse of every بوصلة الحياة dhikr video: once per completed repetition, silent.
// The central bead swells 1.00 -> 1.12 -> 1.00 while a warm glow rises and one thin ring expands.
import React from "react";

export const PULSE_FRAMES = 13; // 433 ms at 30 fps
const RING_FRAMES = 22;

/** 0..1..0 with ease-in-out; `since` = frames since the repetition completed. */
export const pulseEnvelope = (since: number) => (since >= 0 && since <= PULSE_FRAMES ? (1 - Math.cos((2 * Math.PI * since) / PULSE_FRAMES)) / 2 : 0);
export const pulseScale = (since: number) => 1 + 0.12 * pulseEnvelope(since);

export const DhikrPulse = ({ cx, cy, r, since }: { cx: number; cy: number; r: number; since: number }) => {
  if (since < 0 || since > RING_FRAMES) return null;
  const k = since / RING_FRAMES, out = 1 - (1 - k) * (1 - k);
  return (
    <g>
      <defs><radialGradient id="dhikr-pulse"><stop offset="0.35" stopColor="#ffd98a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient></defs>
      <circle cx={cx} cy={cy} r={r * 2.3} fill="url(#dhikr-pulse)" opacity={pulseEnvelope(since) * 0.9} />
      <circle cx={cx} cy={cy} r={r * (1.12 + 1.15 * out)} fill="none" stroke="#ffe3a8" strokeWidth={4 - 2.5 * k} opacity={0.8 * (1 - k)} />
    </g>
  );
};
