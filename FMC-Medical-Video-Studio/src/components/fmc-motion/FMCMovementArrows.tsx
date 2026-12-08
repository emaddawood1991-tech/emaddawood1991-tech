import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {arrowCycle, endTangent, movementGeometry, pathLength, pointAlong, windowOpacity, type Facing, type MovementKind, type Pt, type Rect} from '../../lib/fmcMotion';

const TURQ = '#4FE6DA';
const toD = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
const partial = (path: Pt[], t: number): Pt[] => {
  if (t <= 0) return [path[0], path[0]];
  const n = Math.max(2, Math.ceil(path.length * t) + 1);
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) out.push(pointAlong(path, (t * i) / (n - 1)));
  return out;
};

/**
 * Movement arrow(s) for one anatomical movement (neck, shoulder, knee, spine, stretch, nerve glide, sports). Geometry comes from movementGeometry() — directions are
 * defined once, unit-tested, and mirrored by `facing`. Cycle: arrow draws in the direction of the movement → holds → a faint return trace (the way back).
 * Turquoise only; head always at the END of the path so the direction can't be misread. Pass `box` over the moving body part, never over the face.
 */
export const FMCMovementArrows: React.FC<{kind: MovementKind; box: Rect; from: number; to: number; facing?: Facing; rotateDeg?: number; showLabel?: boolean; labelAt?: Pt; stroke?: number; period?: number; loop?: boolean}> = ({kind, box, from, to, facing = 'right', rotateDeg = 0, showLabel = false, labelAt, stroke = 9, period = 90, loop = true}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 10, 12);
  if (o <= 0.001) return null;
  const g = movementGeometry(kind, box, {facing, rotateDeg});
  const c = loop ? arrowCycle(f, from, period) : {draw: Math.min(1, (f - from) / 40), hold: 1, ret: 0, phase: 0.6};
  const W = 4000;
  return (
    <svg width={W} height={W} style={{position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none', overflow: 'visible'}} viewBox={`0 0 ${W} ${W}`}>
      {g.paths.map((p, i) => {
        const drawn = partial(p, c.draw);
        const tip = drawn[drawn.length - 1], tan = endTangent(drawn.length > 2 ? drawn : p), head = stroke * 2.4;
        const nx = -tan.y, ny = tan.x;
        const a = {x: tip.x - tan.x * head + nx * head * 0.62, y: tip.y - tan.y * head + ny * head * 0.62};
        const b = {x: tip.x - tan.x * head - nx * head * 0.62, y: tip.y - tan.y * head - ny * head * 0.62};
        return (
          <g key={i}>
            {c.ret > 0 ? <path d={toD([...p].reverse())} fill="none" stroke={TURQ} strokeWidth={stroke * 0.5} strokeLinecap="round" strokeDasharray="2 16" opacity={0.45 * (1 - c.ret * 0.4)} /> : null}
            <path d={toD(p)} fill="none" stroke="#06202E" strokeWidth={stroke + 6} strokeLinecap="round" opacity={0.28 * Math.min(1, c.draw * 3)} />
            <path d={toD(drawn)} fill="none" stroke={TURQ} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
            {c.draw > 0.08 ? <path d={`M${a.x} ${a.y} L${tip.x} ${tip.y} L${b.x} ${b.y} Z`} fill={TURQ} stroke={TURQ} strokeWidth={2} strokeLinejoin="round" /> : null}
          </g>
        );
      })}
      {showLabel ? (() => {
        const base = labelAt ?? {x: box.x + box.w / 2, y: box.y - 20};
        return <foreignObject x={base.x - 260} y={base.y - 70} width={520} height={70}><div dir="rtl" lang="ar" style={{textAlign: 'center', fontFamily: FONT_AR, fontSize: 40, fontWeight: 700, color: '#fff', textShadow: '0 2px 12px rgba(4,14,26,0.85)'}}>{g.label}</div></foreignObject>;
      })() : null}
      {/* total length is exposed for tests via data attribute */}
      <metadata data-length={Math.round(g.paths.reduce((s, p) => s + pathLength(p), 0))} />
    </svg>
  );
};
