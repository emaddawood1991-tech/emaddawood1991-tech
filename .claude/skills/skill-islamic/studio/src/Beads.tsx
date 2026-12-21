import { interpolate, useCurrentFrame } from "remotion";
import { timeline } from "./timeline";

const AR = "٠١٢٣٤٥٦٧٨٩";
export const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);

const SIZE = 700;
const C = SIZE / 2;
const R = 268; // bead circle
const RING = 188; // progress ring

export const Beads = ({ reps, total, accent, glow }: { reps: number; total: number; accent: string; glow: string }) => {
  const frame = useCurrentFrame();
  const { count, progress, pop, inRep, done } = timeline(frame, 30, total, reps);
  const slots = reps + 1; // the extra top slot holds the marker bead and tassel
  const angle = (i: number) => (i / slots) * Math.PI * 2 - Math.PI / 2;
  const sway = Math.sin(frame / 38) * 4;
  const circ = 2 * Math.PI * RING;
  return (
    <svg width={SIZE} height={SIZE} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="lit" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#f2fffd" /><stop offset="0.3" stopColor={glow} /><stop offset="1" stopColor="#046b6a" /></radialGradient>
        <radialGradient id="dim" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#7fc9c4" /><stop offset="0.4" stopColor="#1c6f73" /><stop offset="1" stopColor="#062a33" /></radialGradient>
        <radialGradient id="halo"><stop offset="0.3" stopColor={glow} stopOpacity="0.75" /><stop offset="1" stopColor={glow} stopOpacity="0" /></radialGradient>
        <radialGradient id="disc"><stop offset="0" stopColor="#0b2438" stopOpacity="0.92" /><stop offset="1" stopColor="#061322" stopOpacity="0.72" /></radialGradient>
      </defs>
      <circle cx={C} cy={C} r={R} fill="none" stroke="#e8c67a" strokeOpacity={0.55} strokeWidth={3} />
      <circle cx={C} cy={C} r={RING + 26} fill="url(#disc)" />
      <circle cx={C} cy={C} r={RING} fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={13} />
      <circle cx={C} cy={C} r={RING} fill="none" stroke={accent} strokeWidth={13} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} opacity={progress > 0.001 ? 1 : 0} transform={`rotate(-90 ${C} ${C})`} style={{ filter: `drop-shadow(0 0 12px ${glow})` }} />
      {/* thin inner arc: pace of the current repetition */}
      <circle cx={C} cy={C} r={RING - 22} fill="none" stroke="#ffd58a" strokeWidth={4} strokeLinecap="round" strokeDasharray={2 * Math.PI * (RING - 22)} strokeDashoffset={2 * Math.PI * (RING - 22) * (1 - inRep)} opacity={inRep > 0.005 ? 0.75 : 0} transform={`rotate(-90 ${C} ${C})`} />
      {Array.from({ length: reps }, (_, k) => {
        const i = k + 1;
        const x = C + Math.cos(angle(i)) * R;
        const y = C + Math.sin(angle(i)) * R;
        const lit = k < count;
        const p = k === count - 1 ? pop : 0;
        const next = k === count && !done ? inRep : 0;
        const r = 40 * (1 + 0.28 * p);
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={r * 2.1} fill="url(#halo)" opacity={lit ? 0.55 + 0.45 * p + (done ? 0.15 * Math.sin(frame / 7) : 0) : 0.06 + 0.3 * next} />
            <circle cx={x} cy={y} r={r} fill="url(#dim)" />
            <circle cx={x} cy={y} r={r} fill="url(#lit)" opacity={lit ? 1 : next * 0.45} />
            <ellipse cx={x - r * 0.32} cy={y - r * 0.38} rx={r * 0.24} ry={r * 0.15} fill="#fff" opacity={lit ? 0.85 : 0.35} transform={`rotate(-35 ${x - r * 0.32} ${y - r * 0.38})`} />
          </g>
        );
      })}
      <g transform={`rotate(${sway} ${C} ${C - R})`}>
        <circle cx={C} cy={C - R} r={25} fill="#e8c67a" />
        <path d={`M${C} ${C - R - 24} l0 -34`} stroke="#e8c67a" strokeWidth={6} />
        {[-16, -8, 0, 8, 16].map((d) => (<path key={d} d={`M${C} ${C - R - 55} q${d * 0.4} -20 ${d + sway} -42`} stroke={accent} strokeWidth={3.5} fill="none" strokeLinecap="round" />))}
      </g>
      <text x={C} y={C + 38} textAnchor="middle" fontFamily="Amiri" fontWeight={700} fontSize={170} fill="#fff" style={{ filter: `drop-shadow(0 0 ${14 + 26 * pop}px ${glow})`, fontSize: 170 * (1 + 0.1 * pop) }}>
        {arabicDigits(count)}
      </text>
      <text x={C} y={C + 112} textAnchor="middle" direction="rtl" fontFamily="Amiri" fontSize={42} fill="#bfe9e5" opacity={interpolate(frame, [30, 60], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        {`من ${arabicDigits(reps)}`}
      </text>
    </svg>
  );
};
