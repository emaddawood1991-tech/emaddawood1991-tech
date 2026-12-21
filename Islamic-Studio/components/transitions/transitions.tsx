import { AbsoluteFill, interpolate } from "remotion";
/** progress 0..1. Calm transitions only. */
export const ArchWipe = ({ p, color = "#081525" }: { p: number; color?: string }) => (
  <AbsoluteFill style={{ background: color, WebkitMaskImage: `radial-gradient(ellipse at 50% 55%, transparent ${p * 90}%, #000 ${p * 90 + 12}%)`, opacity: p >= 1 ? 0 : 1 }} />
);
export const Dip = ({ frame, total, frames = 20 }: { frame: number; total: number; frames?: number }) => (
  <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [0, frames, total - frames, total - 1], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
);
