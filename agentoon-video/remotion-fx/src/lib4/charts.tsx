import React from "react";
import { useCurrentFrame } from "remotion";
import { line as d3line, area as d3area, curveMonotoneX } from "d3-shape";
import { scaleLinear } from "d3-scale";
import { T, prog } from "./tokens";

/** Bars3D: CSS-3D extruded bars that grow in sequence; value labels count up and END EXACTLY on the value (no overshoot). */
export const Bars3D: React.FC<{ data: { label: string; value: number; color?: string }[]; start?: number; w?: number; h?: number; unit?: string; decimals?: number; tilt?: number }> = ({ data, start = 0, w = 860, h = 520, unit = "", decimals = 0, tilt = 52 }) => {
  const f = useCurrentFrame(); const max = Math.max(...data.map((d) => d.value)); const bw = (w / data.length) * 0.56; const gap = w / data.length;
  return <div style={{ width: w, height: h + 120, perspective: 1500, position: "relative" }}>
    <div style={{ position: "absolute", left: 0, top: 60, width: w, height: h, transformStyle: "preserve-3d", transform: `rotateX(${tilt - 40}deg) rotateY(${-14}deg)` }}>
      {data.map((d, i) => { const p = prog(f, start + i * 8, start + i * 8 + 30); const bh = (d.value / max) * h * 0.82 * p; const c = d.color ?? T.gold; const val = d.value * p;
        const face = (rot: string, shade: number, wd: number): React.CSSProperties => ({ position: "absolute", width: wd, height: bh, background: c, filter: `brightness(${shade})`, transform: rot, transformOrigin: "0 100%" });
        return <div key={i} style={{ position: "absolute", left: i * gap + (gap - bw) / 2, top: h, width: bw, height: 0, transformStyle: "preserve-3d" }}>
          <div style={{ ...face("translateY(-100%)", 1, bw), top: 0 }} />
          <div style={{ ...face(`translateY(-100%) rotateY(90deg)`, 0.62, bw * 0.7), top: 0, left: bw, transformOrigin: "0 100%" }} />
          <div style={{ position: "absolute", left: -10, top: -bh - 70, width: bw + 20, textAlign: "center", fontFamily: T.sans, fontWeight: 900, fontSize: 40, color: T.ivory, opacity: p > 0.02 ? 1 : 0, textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>{val.toFixed(decimals)}{unit}</div>
          <div style={{ position: "absolute", left: -20, top: 22, width: bw + 40, textAlign: "center", fontFamily: T.sans, fontWeight: 700, fontSize: 24, color: T.ivory }}>{d.label}</div>
        </div>; })}
    </div></div>;
};

/** GrowthLine: d3-shape monotone line + area that draws on, with an end dot and the final value label. Data is [x,y] pairs; x/y domains from the data. */
export const GrowthLine: React.FC<{ points: [number, number][]; start?: number; dur?: number; w?: number; h?: number; color?: string; fmt?: (v: number) => string; xLabels?: Record<number, string> }> = ({ points, start = 0, dur = 50, w = 860, h = 420, color = T.green, fmt = (v) => v.toFixed(0), xLabels = {} }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + dur);
  const x = scaleLinear().domain([points[0][0], points[points.length - 1][0]]).range([30, w - 30]);
  const ys = points.map((q) => q[1]); const y = scaleLinear().domain([Math.min(0, ...ys), Math.max(...ys)]).range([h - 50, 40]);
  const ln = d3line<[number, number]>().x((q) => x(q[0])).y((q) => y(q[1])).curve(curveMonotoneX);
  const ar = d3area<[number, number]>().x((q) => x(q[0])).y0(h - 50).y1((q) => y(q[1])).curve(curveMonotoneX);
  const dpath = ln(points) ?? ""; const apath = ar(points) ?? "";
  const lastI = Math.max(1, Math.round(p * (points.length - 1))); const last = points[Math.min(points.length - 1, lastI)];
  return <svg width={w} height={h} style={{ overflow: "visible" }}>
    <defs><linearGradient id="gl4" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.45} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
      <clipPath id="glc4"><rect x={0} y={0} width={30 + (w - 60) * p} height={h} /></clipPath></defs>
    <line x1={20} x2={w - 20} y1={h - 50} y2={h - 50} stroke={T.ivory} strokeOpacity={0.3} strokeWidth={2} />
    <g clipPath="url(#glc4)"><path d={apath} fill="url(#gl4)" /><path d={dpath} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" /></g>
    {Object.entries(xLabels).map(([k, v]) => <text key={k} x={x(+k)} y={h - 14} textAnchor="middle" fill={T.ivory} fontFamily={T.sans} fontSize={24} fontWeight={700}>{v}</text>)}
    <circle cx={x(last[0])} cy={y(last[1])} r={12} fill={color} stroke={T.ivory} strokeWidth={4} />
    <text x={x(last[0])} y={y(last[1]) - 26} textAnchor="middle" fill={T.ivory} fontFamily={T.sans} fontSize={38} fontWeight={900}>{fmt(last[1])}</text></svg>;
};
