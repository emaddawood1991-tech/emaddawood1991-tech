import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";

const CX = 540;
const BASE = 1770;

// One flame tongue; its outline sways with noise so it never loops visibly.
const flame = (seed: string, t: number, dx: number, w: number, h: number) => {
  const n = (k: string, s: number) => noise2D(seed + k, t * s, 0);
  const x = CX + dx;
  const hh = h * (1 + 0.2 * n("h", 3.1) + 0.08 * n("h2", 8));
  const tip = x + n("tip", 2.2) * w * 0.55;
  const l = n("l", 4) * w * 0.25;
  const r = n("r", 4) * w * 0.25;
  return `M${x} ${BASE} C${x - w + l} ${BASE}, ${x - w * 0.75 + l} ${BASE - hh * 0.45}, ${tip} ${BASE - hh}
          C${x + w * 0.15 + r} ${BASE - hh * 0.55}, ${x + w + r} ${BASE - hh * 0.3}, ${x + w * 0.55} ${BASE - 8} Q${x + w * 0.3} ${BASE + 6} ${x} ${BASE} Z`;
};

export const Campfire = ({ scale, sparks }: { scale: number; sparks: number }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const flicker = 1 + 0.14 * noise2D("flick", t * 6, 0) + 0.06 * noise2D("flick2", t * 17, 0);
  const layers = [
    { c: "#c2330f", w: 82, h: 235, o: 0.85, xs: [-70, 0, 70] },
    { c: "#f4761b", w: 60, h: 195, o: 0.9, xs: [-40, 5, 46] },
    { c: "#ffc13d", w: 42, h: 145, o: 0.95, xs: [-20, 22] },
    { c: "#fff4c4", w: 24, h: 90, o: 0.9, xs: [2] },
  ];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor="#ff8a2a" stopOpacity="0.62" /><stop offset="0.45" stopColor="#ff5a14" stopOpacity="0.2" /><stop offset="1" stopColor="#ff5a14" stopOpacity="0" /></radialGradient>
          <linearGradient id="log" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4526" /><stop offset="1" stopColor="#1d0f08" /></linearGradient>
        </defs>
        <g transform={`translate(${CX} ${BASE}) scale(${scale}) translate(${-CX} ${-BASE})`}>
          <ellipse cx={CX} cy={BASE - 90} rx={620 * flicker} ry={470 * flicker} fill="url(#glow)" />
          <ellipse cx={CX} cy={BASE + 34} rx={330} ry={62} fill="#ff7a1f" opacity={0.2 * flicker} />
          {[-24, 24].map((a) => (<rect key={a} x={CX - 165} y={BASE - 6} width={330} height={44} rx={22} fill="url(#log)" transform={`rotate(${a * 0.6} ${CX} ${BASE + 16})`} />))}
          <g style={{ mixBlendMode: "screen" }}>
            {layers.map((l, i) => l.xs.map((dx, j) => (
              <path key={`${i}-${j}`} d={flame(`f${i}-${j}`, t, dx, l.w, l.h)} fill={l.c} opacity={l.o} style={{ filter: `blur(${5 - i}px)` }} />
            )))}
          </g>
          <rect x={CX - 140} y={BASE + 6} width={280} height={38} rx={19} fill="url(#log)" />
          <ellipse cx={CX} cy={BASE + 8} rx={95} ry={9} fill="#ff9b33" opacity={0.55 * flicker} />
          {Array.from({ length: 11 }, (_, i) => (
            <ellipse key={i} cx={CX - 200 + i * 40} cy={BASE + 46 + Math.sin((i / 10) * Math.PI) * 16} rx={27 + random(`st${i}`) * 9} ry={18} fill="#2b2730" stroke="#ff8b3a" strokeOpacity={0.3 * flicker} strokeWidth={2} />
          ))}
        </g>
        {Array.from({ length: sparks }, (_, i) => {
          const life = 75 + random(`sl${i}`) * 110;
          const age = ((frame + random(`so${i}`) * life) % life) / life;
          const x = CX + (random(`sx${i}`) - 0.5) * 150 + noise2D(`sn${i}`, age * 2.5, 0) * 190 * age;
          const y = BASE - 90 - age * (420 + random(`sh${i}`) * 700);
          const r = (1.4 + random(`sr${i}`) * 3) * (1 - age * 0.6);
          const o = Math.sin(Math.PI * Math.min(age * 1.15, 1)) * (0.7 + 0.3 * Math.sin(frame * 0.7 + i));
          return (
            <g key={i} opacity={Math.max(o, 0)}>
              <circle cx={x} cy={y} r={r * 3.2} fill="#ff7a1f" opacity={0.18} />
              <circle cx={x} cy={y} r={r} fill="#ffd489" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
