import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import type { Style } from "./Video";

const stars = Array.from({ length: 240 }, (_, i) => ({
  x: random(`x${i}`) * 1080,
  y: Math.pow(random(`y${i}`), 1.25) * 1500,
  r: 0.6 + Math.pow(random(`r${i}`), 3) * 2.8,
  s: 0.02 + random(`s${i}`) * 0.07,
  p: random(`p${i}`) * 6.28,
}));

const ridge = (seed: string, base: number, amp: number) => {
  const pts = Array.from({ length: 10 }, (_, i) => [i * 120, base - random(seed + i) * amp]);
  let d = `M0 1920 L0 ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += ` C${x0 + 60} ${y0}, ${x1 - 60} ${y1}, ${x1} ${y1}`;
  }
  return d + " L1080 1920 Z";
};

export const Sky = ({ style }: { style: Style }) => {
  const frame = useCurrentFrame();
  const shoot = (frame % 330) / 30; // shooting star every 11s
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${style.sky.join(", ")})` }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="neb"><stop offset="0" stopColor={style.nebula} stopOpacity="0.45" /><stop offset="1" stopColor={style.nebula} stopOpacity="0" /></radialGradient>
          <radialGradient id="moonGlow"><stop offset="0" stopColor="#fff3cf" stopOpacity="0.35" /><stop offset="1" stopColor="#fff3cf" stopOpacity="0" /></radialGradient>
          <linearGradient id="tail"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.9" /></linearGradient>
          <mask id="crescent"><rect width="1080" height="1920" fill="black" /><circle cx="900" cy="190" r="52" fill="white" /><circle cx="875" cy="174" r="47" fill="black" /></mask>
        </defs>
        <ellipse cx={320 + Math.sin(frame / 200) * 30} cy={420} rx={720} ry={240} fill="url(#neb)" transform="rotate(-24 320 420)" />
        <ellipse cx={820} cy={1000 + Math.cos(frame / 240) * 30} rx={520} ry={260} fill="url(#neb)" opacity={0.6} />
        {style.stars && stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y - frame * 0.02} r={s.r} fill="#eaf2ff" opacity={0.45 + 0.5 * Math.sin(frame * s.s + s.p)} />
        ))}
        {style.moon && (<><circle cx="900" cy="190" r="170" fill="url(#moonGlow)" /><rect width="1080" height="1920" fill="#fff2c9" mask="url(#crescent)" /></>)}
        {style.stars && shoot < 0.9 && (
          <rect x={-200 + shoot * 700} y={90 + shoot * 180} width={170} height={3} rx={1.5} fill="url(#tail)" opacity={Math.sin((shoot / 0.9) * Math.PI)} transform={`rotate(14 ${-115 + shoot * 700} ${92 + shoot * 180})`} />
        )}
        <path d={ridge("far", 1650, 150)} fill={style.ridges[0]} />
        <path d={ridge("near", 1760, 90)} fill={style.ridges[1]} />
      </svg>
    </AbsoluteFill>
  );
};
