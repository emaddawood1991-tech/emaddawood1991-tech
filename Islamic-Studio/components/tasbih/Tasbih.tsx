// Digital misbaha: curved strand, beads slide through a central illuminated position.
import { interpolate, random, useCurrentFrame, Easing } from "remotion";
import { DhikrPulse, pulseScale } from "./DhikrPulse";

export type Material = "pearl" | "turquoise" | "gold" | "amber" | "olivewood";
const MAT: Record<Material, [string, string, string, string]> = { // highlight, body, edge, glow
  pearl: ["#ffffff", "#e9e0d4", "#8f8598", "#fff3dc"], turquoise: ["#e6fffb", "#4fb8ad", "#0c4a50", "#7ff2e4"],
  gold: ["#fff6d6", "#d8b36a", "#6b4a17", "#ffdc8a"], amber: ["#ffe9b8", "#d9862b", "#5e2a06", "#ffb04a"], olivewood: ["#e8caa0", "#8a5f36", "#35200f", "#e0b070"],
};
const AR = "٠١٢٣٤٥٦٧٨٩";
export const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => AR[+d]);

/** ticks = frame at which each repetition completes (evenly spaced, or taken from narration timings). */
export const tickState = (frame: number, ticks: number[], lead = 40) => {
  let count = 0;
  while (count < ticks.length && frame >= ticks[count]) count++;
  const prev = count ? ticks[count - 1] : (ticks[0] ?? 0) - lead;
  const next = ticks[count] ?? prev + lead;
  const inRep = count >= ticks.length ? 1 : Math.min(Math.max((frame - prev) / Math.max(next - prev, 1), 0), 1);
  const since = count ? frame - prev : 999;
  return { count, inRep, since, done: count >= ticks.length };
};

export const Tasbih = ({ ticks, material = "turquoise", width = 1080, practiceLabel, lead = 40, pulse = true, reading, advance, shimmer }: { /** after the pulse one bead moves on (reading mode) */ advance?: boolean; /** a golden light travels along the strand */ shimmer?: boolean; pulse?: boolean; /** guided dua without a count: the ring shows reading progress, no number and no bead slide */ reading?: { from: number; to: number }; /** frames the ring takes to fill before the first tick */ lead?: number; ticks: number[]; material?: Material; width?: number; practiceLabel?: string }) => {
  const frame = useCurrentFrame();
  const total = ticks.length;
  const { count, inRep, since, done } = tickState(frame, ticks, lead);
  const slide = count ? interpolate(since, [0, pulse ? 9 : 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0;
  const step = advance && count ? interpolate(since, [13, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0;
  const pos = reading ? step : count ? count - 1 + slide : 0; // bead index at the centre
  const read = reading ? interpolate(frame, [reading.from, reading.to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const [hi, body, edge, glow] = MAT[material];
  const H = 620, cx = width / 2, arcY = (dx: number) => 500 - (dx * dx) / 1500;
  const RING = 150, circ = 2 * Math.PI * RING;
  const beads = [];
  for (let i = Math.floor(pos) - 6; i <= Math.ceil(pos) + 6; i++) {
    const d = i - pos, dx = d * 108 + Math.sign(d) * Math.min(Math.abs(d), 1) * 30;
    if (Math.abs(dx) > width / 2 + 60) continue;
    const near = Math.max(0, 1 - Math.abs(d));
    const r = (46 + 24 * near) * (pulse && count && i === (reading ? 0 : count) ? pulseScale(since) : 1);
    const x = cx + dx, y = arcY(dx) + Math.sin(frame / 24 + i) * 2;
    beads.push(
      <g key={i} style={{ filter: Math.abs(d) > 2.5 ? `blur(${Math.min((Math.abs(d) - 2.5) * 2, 6)}px)` : undefined }}>
        <circle cx={x} cy={y} r={r * 2} fill={`url(#halo-${material})`} opacity={near * (0.85 + 0.15 * Math.sin(frame / 9))} />
        <ellipse cx={x + 4} cy={y + r * 0.9} rx={r * 0.8} ry={r * 0.22} fill="#000" opacity={0.28} />
        <circle cx={x} cy={y} r={r} fill={`url(#bead-${material})`} />
        {material === "olivewood" && [0, 1, 2].map((k) => <path key={k} d={`M${x - r * 0.75} ${y - r * 0.35 + k * r * 0.35} q${r * 0.75} ${r * 0.18 * (random(`g${i}${k}`) - 0.5) * 4} ${r * 1.5} 0`} stroke="#3a230f" strokeOpacity={0.4} strokeWidth={2.5} fill="none" />)}
        <ellipse cx={x - r * 0.32} cy={y - r * 0.4} rx={r * 0.26} ry={r * 0.16} fill="#fff" opacity={material === "olivewood" ? 0.35 : 0.85} transform={`rotate(-35 ${x - r * 0.32} ${y - r * 0.4})`} />
        <circle cx={x} cy={y + r * 0.55} r={r * 0.3} fill={hi} opacity={0.18} />
      </g>,
    );
  }
  return (
    <svg width={width} height={H} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`bead-${material}`} cx="0.36" cy="0.3" r="0.75"><stop offset="0" stopColor={hi} /><stop offset="0.42" stopColor={body} /><stop offset="1" stopColor={edge} /></radialGradient>
        <radialGradient id={`halo-${material}`}><stop offset="0.3" stopColor={glow} stopOpacity="0.7" /><stop offset="1" stopColor={glow} stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={cx} cy={185} r={RING + 30} fill="#081525" opacity={0.82} />
      <circle cx={cx} cy={185} r={RING + 30} fill="none" stroke="#D8B36A" strokeWidth={2} opacity={0.7} />
      <circle cx={cx} cy={185} r={RING} fill="none" stroke="#FFF5DC" strokeOpacity={0.14} strokeWidth={12} />
      <circle cx={cx} cy={185} r={RING} fill="none" stroke="#D8B36A" strokeWidth={12} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - (reading ? read : (count + (done ? 0 : inRep * 0.999)) / total))} transform={`rotate(-90 ${cx} 185)`} />
      {reading ? (
        // no count is prescribed: an open book instead of a number
        <g transform={`translate(${cx} 185)`}>
          <circle r={96} fill="#ffdc8a" opacity={0.06 + 0.14 * read} />
          <path d="M-84 -44 Q-42 -64 0 -32 Q42 -64 84 -44 L84 40 Q42 20 0 54 Q-42 20 -84 40 Z" fill="#FFF5DC" stroke="#D8B36A" strokeWidth={6} strokeLinejoin="round" />
          <line y1={-32} y2={54} stroke="#D8B36A" strokeWidth={4} />
          {[0, 1, 2].flatMap((i) => [-1, 1].map((k) => <line key={`${i}${k}`} x1={k * 16} y1={-14 + i * 18} x2={k * 66} y2={-26 + i * 18} stroke="#6b5a36" strokeWidth={4} strokeLinecap="round" />))}
        </g>
      ) : (<>
      <text x={cx} y={222} textAnchor="middle" fontFamily="Reem Kufi" fontWeight={600} fontSize={150} fill="#FFF5DC">{arabicDigits(count)}</text>
      <text x={cx} y={285} textAnchor="middle" direction="rtl" fontFamily="Noto Naskh Arabic" fontSize={36} fill="#D8B36A">{`من ${arabicDigits(total)}`}</text>
      </>)}
      <path d={`M-40 ${arcY(-cx - 40)} Q${cx} ${2 * arcY(0) - arcY(cx + 40)} ${width + 40} ${arcY(cx + 40)}`} stroke="#D8B36A" strokeWidth={5} fill="none" opacity={0.85} />
      {pulse && count > 0 && <DhikrPulse cx={cx} cy={arcY(0)} r={70} since={since} />}
      {beads}
      {shimmer && (() => { const x = ((frame * 7) % (width + 360)) - 180; return <><radialGradient id="shimmer"><stop offset="0" stopColor="#ffe3a8" stopOpacity="0.85" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient><circle cx={x} cy={arcY(x - cx)} r={105} fill="url(#shimmer)" style={{ mixBlendMode: "screen" }} /></>; })()}
      {total >= 50 && Array.from({ length: Math.floor(total / 10) }, (_, k) => {
        const a = ((k + 1) * 10 * 2 * Math.PI) / total - Math.PI / 2;
        const at = ticks[(k + 1) * 10 - 1], lit = interpolate(frame, [at, at + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = cx + (RING + 30) * Math.cos(a), y = 185 + (RING + 30) * Math.sin(a);
        return <g key={"m" + k}><circle cx={x} cy={y} r={5} fill="#081525" stroke="#D8B36A" strokeWidth={2} /><circle cx={x} cy={y} r={7 + 3 * lit} fill="#ffe3a8" opacity={lit} /></g>;
      })}
      {practiceLabel ? <text x={cx} y={H + 10} textAnchor="middle" direction="rtl" fontFamily="Noto Naskh Arabic" fontSize={36} fill="#F5EBDD" style={{ filter: "drop-shadow(0 2px 6px #000)" }}>{practiceLabel}</text> : null}
    </svg>
  );
};

export const evenTicks = (reps: number, start: number, end: number) => Array.from({ length: reps }, (_, i) => Math.round(start + ((i + 1) * (end - start)) / reps));
