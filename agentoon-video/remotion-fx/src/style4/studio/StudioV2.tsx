import React from "react";
import { Img, staticFile } from "remotion";
import { Studio } from "./Studio";

/** Style 4 studio, luxury revision (V2). Reuses the approved skyline window of Studio.tsx and upgrades the room around it:
 *  dark walnut slat panels, champagne-gold trim, a large geographic intelligence display (owner aerial photo), polished black-marble floor with
 *  reflections and a black-marble presentation table with gold rim and a warm holographic ring. Palette: #101820 / #171A20 / #C6A66B / #EAE5DA. */
export const GOLD2 = "#C6A66B", IVORY = "#EAE5DA", NAVY2 = "#101820", GRAPH = "#171A20", GREEN2 = "#36B879", RED2 = "#D74343";

const Floor: React.FC<{ f: number }> = ({ f }) => {
  const pulse = 0.35 + 0.2 * Math.sin(f / 18);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="mfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1f27" /><stop offset="0.35" stopColor="#12151b" /><stop offset="1" stopColor="#050607" /></linearGradient>
        <radialGradient id="warm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={GOLD2} stopOpacity="0.55" /><stop offset="1" stopColor={GOLD2} stopOpacity="0" /></radialGradient>
        <linearGradient id="tabtop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#262a33" /><stop offset="0.5" stopColor="#0b0c10" /><stop offset="1" stopColor="#1c1f27" /></linearGradient>
      </defs>
      <rect x={0} y={1470} width={1080} height={450} fill="url(#mfloor)" />
      <rect x={0} y={1468} width={1080} height={3} fill={GOLD2} opacity={0.7} />
      {[150, 330, 540, 750, 930].map((x, i) => <path key={i} d={`M ${x},1472 L ${x + (x - 540) * 0.9},1920`} stroke={GOLD2} strokeWidth={1.2} opacity={0.14} />)}
      {[1530, 1610, 1720, 1860].map((y, i) => <rect key={i} x={0} y={y} width={1080} height={1.2} fill={GOLD2} opacity={0.08} />)}
      {/* window reflections on marble */}
      <rect x={120} y={1480} width={300} height={380} fill="#ffffff" opacity={0.025} transform="skewX(-14)" />
      {/* black marble table: reflection, body, top, gold rim, warm underglow */}
      <g transform="translate(540,1700)">
        <ellipse cy={96} rx={330} ry={46} fill="#000" opacity={0.5} />
        <ellipse cy={64} rx={300} ry={58} fill="url(#warm)" opacity={0.65} />
        <path d="M -300,0 L -300,62 A 300 58 0 0 0 300,62 L 300,0 Z" fill="#0a0b0e" stroke={GOLD2} strokeWidth={2} />
        <ellipse rx={300} ry={58} fill="url(#tabtop)" stroke={GOLD2} strokeWidth={4} />
        <path d="M -220,-14 C -120,-30 -60,10 20,-8 S 160,-30 230,6" stroke="#ffffff" strokeWidth={1} opacity={0.12} fill="none" />
        <ellipse rx={230} ry={42} fill="none" stroke={IVORY} strokeWidth={1.5} opacity={pulse} />
        <ellipse rx={176} ry={31} fill="none" stroke={GOLD2} strokeWidth={2} opacity={pulse + 0.2} />
        <ellipse cy={-8} rx={150} ry={26} fill="url(#warm)" opacity={0.8} />
      </g>
    </svg>
  );
};
export const StudioFloorV2: React.FC<{ f: number }> = ({ f }) => <div style={{ position: "absolute", inset: 0 }}><Floor f={f} /></div>;

export const StudioV2: React.FC<{ f: number; chartA?: number; chartB?: number }> = ({ f, chartA = 1, chartB = 1 }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <Studio f={f} chartA={chartA} chartB={chartB} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="wal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a2416" /><stop offset="0.5" stopColor="#5a3a22" /><stop offset="1" stopColor="#2c1a10" /></linearGradient>
        <linearGradient id="vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.55" /><stop offset="0.2" stopColor="#000" stopOpacity="0" /><stop offset="0.8" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></linearGradient>
        <clipPath id="disp"><rect x={64} y={880} width={952} height={170} rx={10} /></clipPath>
      </defs>
      {/* walnut slat side panels and cove */}
      {[0, 1].map((side) => <g key={side} transform={side ? "translate(1044,0)" : ""}>{Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 6} y={110} width={5} height={1360} fill="url(#wal)" />)}</g>)}
      <rect x={0} y={100} width={1080} height={16} fill="url(#wal)" /><rect x={0} y={116} width={1080} height={3} fill={GOLD2} />
      <rect x={0} y={1062} width={1080} height={12} fill="url(#wal)" /><rect x={0} y={1060} width={1080} height={2.5} fill={GOLD2} opacity={0.8} />
      {/* large geographic intelligence display (owner aerial photo) replacing the two small dashboards */}
      <rect x={40} y={862} width={1000} height={196} rx={14} fill="#07090d" stroke={GOLD2} strokeWidth={4} />
      <foreignObject x={64} y={880} width={952} height={170}><div style={{ width: 952, height: 170, overflow: "hidden", borderRadius: 10, position: "relative" }}>
        <Img src={staticFile("ep42/palm.jpg")} style={{ position: "absolute", left: -40, top: -330 - 20 * Math.sin(f / 90), width: 1060, filter: "brightness(.8) contrast(1.1) saturate(.9)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#07090dcc,#0000 40%,#0000 70%,#07090dcc)" }} />
        <div style={{ position: "absolute", left: 18, top: 10, fontFamily: "Inter, Arial, sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: 4, color: GOLD2 }}>GEOGRAPHIC INTELLIGENCE · OWNER AERIAL PHOTO</div>
      </div></foreignObject>
      <rect width={1080} height={1920} fill="url(#vig)" />
    </svg>
    <Floor f={f} />
  </div>
);
