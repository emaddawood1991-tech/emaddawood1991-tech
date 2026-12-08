import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anatomyRevealAt} from '../../lib/fmcMotion';

/**
 * Footage → translucent anatomy → close-up. A slow push-in (≤ 1.22×) while a soft diagonal wipe hands over to the anatomy layer; the footage dims
 * to 45 % at most and softens slightly (never black, never a flash, no sound). `footage` and `anatomy` are ReactNodes filling the same box.
 * The anatomy layer should be a simplified teaching model and labelled as such by the caller.
 */
export const FMCAnatomyReveal: React.FC<{footage: React.ReactNode; anatomy: React.ReactNode; from: number; dur: number; width: number; height: number; originX?: number; originY?: number}> = ({footage, anatomy, from, dur, width, height, originX = 0.5, originY = 0.4}) => {
  const f = useCurrentFrame();
  const s = anatomyRevealAt(f, from, dur);
  const edge = s.wipe * 140 - 20;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${s.zoom})`, transformOrigin: `${originX * 100}% ${originY * 100}%`}}>
        <div style={{position: 'absolute', inset: 0, opacity: s.footageOpacity, filter: s.footageBlurPx > 0.05 ? `blur(${s.footageBlurPx}px)` : undefined}}>{footage}</div>
        <div style={{position: 'absolute', inset: 0, opacity: s.anatomyOpacity, WebkitMaskImage: `linear-gradient(115deg, #000 ${Math.max(0, edge - 20)}%, transparent ${edge + 20}%)`, maskImage: `linear-gradient(115deg, #000 ${Math.max(0, edge - 20)}%, transparent ${edge + 20}%)`}}>{anatomy}</div>
      </div>
    </div>
  );
};
