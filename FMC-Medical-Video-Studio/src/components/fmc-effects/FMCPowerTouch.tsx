import React from 'react';
import {useCurrentFrame} from 'remotion';
import {powerTouchAt, type Pt} from '../../lib/fmcMotion';

/**
 * FMC Power Touch — signature link between a MOVEMENT and the ANATOMY it loads: a thin turquoise line draws from `from` (hand / moving part) to `to` (anatomy),
 * a soft halo rises at the anchor, then `anatomy` is revealed through an expanding soft radial mask. Deliberately restrained: no particles, no sparkle, no
 * "energy" or healing imagery (it explains where force travels, it does not suggest treatment magic). Silent.
 */
export const FMCPowerTouch: React.FC<{start: Pt; end: Pt; startFrame: number; endFrame: number; anatomy?: React.ReactNode; revealRadius?: number; width: number; height: number}> = ({start, end, startFrame, endFrame, anatomy, revealRadius = 260, width, height}) => {
  const f = useCurrentFrame();
  const s = powerTouchAt(f, startFrame, endFrame);
  if (s.fade <= 0.001) return null;
  const x = start.x + (end.x - start.x) * s.stroke, y = start.y + (end.y - start.y) * s.stroke;
  const rr = revealRadius * s.reveal;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, opacity: s.fade, pointerEvents: 'none'}}>
      {anatomy ? <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `radial-gradient(circle at ${end.x}px ${end.y}px, #000 ${rr * 0.7}px, transparent ${rr}px)`, maskImage: `radial-gradient(circle at ${end.x}px ${end.y}px, #000 ${rr * 0.7}px, transparent ${rr}px)`}}>{anatomy}</div> : null}
      <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <line x1={start.x} y1={start.y} x2={x} y2={y} stroke="#4FE6DA" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
        <circle cx={start.x} cy={start.y} r={9} fill="#4FE6DA" opacity={0.9 * Math.min(1, s.stroke * 4)} />
        <circle cx={end.x} cy={end.y} r={34 * s.halo + 1} fill="#4FE6DA" opacity={0.22 * s.halo} />
        <circle cx={end.x} cy={end.y} r={8 * s.halo} fill="#4FE6DA" opacity={0.9 * s.halo} />
      </svg>
    </div>
  );
};
