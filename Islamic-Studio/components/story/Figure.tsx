// Faceless, modestly dressed silhouettes (long robe, cloak, turban) with a warm rim light.
// Never used for Prophets, companions or any named person.
import React from "react";

export type FigureProps = {
  x: number; y: number; /** feet position in composition pixels */
  h: number; /** height in pixels */
  frame: number;
  face?: 1 | -1; /** 1 looks right */
  walk?: number; /** 0..1 stride strength */
  arm?: number; /** front arm: 0 down, 1 extended forward, >1 raised sharply */
  bow?: number; /** 0..1 head lowered, patience */
  lean?: number; /** degrees, positive leans forward */
  sit?: boolean;
  robe?: string; cloak?: string; rim?: string; opacity?: number;
  turn?: number; /** -1..1 head turned away from / towards the facing side */
  arm2?: number; /** back arm raised, 0..1 */
  swing?: boolean; /** arms swing with the stride */
};

export const Figure = ({ x, y, h, frame, face = 1, walk = 0, arm = 0, bow = 0, lean = 0, sit = false, robe = "#1b2f4a", cloak = "#0d1a2e", rim = "#e9bd74", opacity = 1, turn = 0, arm2 = 0, swing = false }: FigureProps) => {
  const s = h / 400;
  const phase = frame / 6.5;
  const bob = walk * Math.abs(Math.sin(phase)) * 5 + Math.sin(frame / 34 + x) * 1.2;
  const sway = walk * Math.sin(phase) * 7;
  const sw = swing ? walk * Math.sin(phase) * 22 : 0;
  const armDeg = -arm * 78 + sw; // shoulder rotation, negative lifts towards the facing side
  const edge = { stroke: rim, strokeWidth: 2.2, strokeOpacity: 0.75, strokeLinejoin: "round" as const };
  const hem = sit ? 318 : 392;
  return (
    <svg width={400 * s} height={440 * s} viewBox="-200 -20 400 440" style={{ position: "absolute", left: x - 200 * s, top: y - 420 * s, overflow: "visible", opacity }}>
      <ellipse cx={0} cy={401} rx={sit ? 130 : 92} ry={13} fill="#000" opacity={0.45} />
      <g transform={`scale(${face} 1) translate(0 ${-bob + (sit ? 74 : 0)}) rotate(${lean} 0 ${hem})`}>
        {!sit && <>
          <ellipse cx={-18 + walk * Math.sin(phase) * 30} cy={394 - Math.max(0, walk * Math.cos(phase)) * 9} rx={22} ry={8} fill="#08101c" />
          <ellipse cx={20 - walk * Math.sin(phase) * 30} cy={394 - Math.max(0, -walk * Math.cos(phase)) * 9} rx={22} ry={8} fill="#08101c" />
        </>}
        {/* robe */}
        <path d={sit ? `M-34 96 C-58 130 -62 230 -74 300 L-96 ${hem} L112 ${hem} C118 290 70 262 40 250 C38 180 40 120 30 96 Z`
          : `M-34 96 C-58 140 -52 260 ${-66 - sway} ${hem} Q${sway} 405 ${64 + sway} ${hem} C50 260 52 140 32 96 Z`} fill={robe} {...edge} />
        {/* cloak behind the shoulders */}
        <path d={`M-30 90 C-78 120 -76 250 ${-86 - sway * 1.4} ${hem - 30} Q-58 ${hem - 6} -34 ${hem - 28} C-30 230 -26 150 -8 100 Z`} fill={cloak} {...edge} strokeOpacity={0.5} />
        {/* back arm */}
        <g transform={`rotate(${-arm2 * 70 - sw} -18 114)`}>
          <path d="M-22 110 C-44 150 -46 200 -38 236 L-20 232 C-20 196 -14 160 -4 130 Z" fill={cloak} />
          {arm2 > 0.05 && <path d="M-36 232 C-36 250 -30 260 -24 259 C-17 258 -17 244 -21 232 Z" fill="#c99a72" />}
        </g>
        {/* front arm: sleeve plus hand */}
        <g transform={`rotate(${armDeg} 14 116)`}>
          <path d="M2 108 C24 130 40 178 42 232 L10 236 C10 200 0 160 -8 130 Z" fill={robe} {...edge} />
          <path d="M16 232 C18 250 24 262 32 262 C40 262 42 248 38 232 Z" fill="#c99a72" />
        </g>
        {/* head and turban, no facial features */}
        <g transform={`translate(${turn * 7} 0) rotate(${bow * 24 + turn * 7} 0 92) translate(2 0) scale(${1 - Math.abs(turn) * 0.14} 1) translate(-2 0)`}>
          <ellipse cx={2} cy={60} rx={27} ry={32} fill="#10192a" {...edge} />
          <path d="M-32 52 C-36 12 36 4 36 44 C38 54 26 56 14 50 C0 44 -16 48 -32 52 Z" fill="#efe3c6" {...edge} strokeOpacity={0.4} />
          <path d="M-30 50 C-44 70 -44 110 -32 130 L-18 118 C-28 96 -26 72 -18 54 Z" fill="#e4d5b3" />
          <path d="M-28 36 C-8 22 18 20 32 34" stroke="#c9b48a" strokeWidth={3} fill="none" />
        </g>
      </g>
    </svg>
  );
};
