import React from "react";

/** AGENTOON.AI · Claude Code pixel character, 2D rig matching the owner's reference sheet (IDLE, BOUNCE, WAVE, LOOK, WALK, RUN).
 *  Compact flat terracotta (#D97757) block body, two black square eyes, two short side arms, four short legs. No outlines, no humanoid limbs.
 *  Label it "Agentoon.ai animated interpretation of the Claude Code mascot, not an official Anthropic production". Pure function of the frame. */
export type ClaudeState = "idle" | "bounce" | "wave" | "look" | "walk" | "run";
const C = "#D97757", EYE = "#000";
export const ClaudePixel: React.FC<{ state?: ClaudeState; f: number; width?: number; flip?: boolean; look?: number; style?: React.CSSProperties }> = ({ state = "idle", f, width = 230, flip, look = 0, style }) => {
  const t = f / 30; let dy = 0, sy = 1, sx = 1, lean = 0, armR = 0, armL = 0, ex = 0;
  const lift = [0, 0, 0, 0];
  const blink = state === "idle" || state === "wave" ? ((f % 118) < 4 ? 0.15 : 1) : 1;
  if (state === "bounce") { const k = Math.abs(Math.sin(t * 6.2)); dy = -k * 22; sy = 1 + (1 - k) * -0.05 + k * 0.03; sx = 1 + (1 - k) * 0.05; armL = -k * 16; armR = -k * 16; }
  if (state === "wave") { armR = -34 + Math.sin(t * 9) * 16; dy = Math.sin(t * 3) * 1.2; }
  if (state === "look") { ex = Math.sin(t * 1.6) * 7 + look; }
  if (state === "walk") { const ph = t * 5.2; dy = -Math.abs(Math.sin(ph)) * 3; lean = 1.5; lift[0] = Math.max(0, Math.sin(ph)) * 10; lift[3] = Math.max(0, Math.sin(ph)) * 10; lift[1] = Math.max(0, -Math.sin(ph)) * 10; lift[2] = Math.max(0, -Math.sin(ph)) * 10; armL = Math.sin(ph) * 6; armR = -Math.sin(ph) * 6; ex = 3; }
  if (state === "run") { const ph = t * 9.5; dy = -Math.abs(Math.sin(ph)) * 7; lean = 5; lift[0] = Math.max(0, Math.sin(ph)) * 18; lift[3] = Math.max(0, Math.sin(ph)) * 18; lift[1] = Math.max(0, -Math.sin(ph)) * 18; lift[2] = Math.max(0, -Math.sin(ph)) * 18; armL = Math.sin(ph) * 12; armR = -Math.sin(ph) * 12; ex = 5; }
  if (state === "idle") { dy = Math.sin(t * 2.1) * 1.4; ex = look; }
  const legX = [54, 80, 112, 138];
  return (
    <svg viewBox="0 0 200 150" width={width} height={(width * 150) / 200} style={{ overflow: "visible", ...style }}>
      <ellipse cx={100} cy={143} rx={64} ry={5} fill="#000" opacity={0.18} />
      <g transform={`${flip ? "translate(200,0) scale(-1,1)" : ""} translate(100,126) scale(${sx},${sy}) rotate(${lean}) translate(-100,-126) translate(0,${dy})`}>
        {legX.map((x, i) => <rect key={i} x={x} y={74 - lift[i] * 0.2} width={12} height={52 - lift[i]} fill={C} />)}
        <rect x={40} y={10} width={120} height={64} fill={C} />
        <g transform={`rotate(${armL} 42 56)`}><rect x={8} y={44} width={34} height={24} fill={C} /></g>
        <g transform={`rotate(${armR} 158 56)`}><rect x={158} y={44} width={34} height={24} fill={C} /></g>
        <rect x={60 + ex} y={28} width={14} height={14 * blink} fill={EYE} transform={`translate(0,${14 * (1 - blink) / 2})`} />
        <rect x={126 + ex} y={28} width={14} height={14 * blink} fill={EYE} transform={`translate(0,${14 * (1 - blink) / 2})`} />
      </g>
    </svg>
  );
};
