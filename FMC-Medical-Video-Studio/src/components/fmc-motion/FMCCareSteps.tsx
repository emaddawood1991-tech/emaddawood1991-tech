import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {progress, windowOpacity} from '../../lib/fmcMotion';

/**
 * Care-pathway steps (e.g. التقييم ← التدريب ← المتابعة ← التقدم). Describes a process, never a guaranteed outcome.
 * Steps read right → left; each lights up at its own frame (`stepFrames`, absolute) and stays lit. White · navy · turquoise. Frame-driven, silent.
 */
export const FMCCareSteps: React.FC<{steps: string[]; stepFrames: number[]; from: number; to: number; top: number; left: number; right: number; size?: number}> = ({steps, stepFrames, from, to, top, left, right, size = 34}) => {
  const f = useCurrentFrame();
  const vis = windowOpacity(f, from, to, 14, 14);
  if (vis <= 0.001) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', left, right, top, opacity: vis, display: 'flex', alignItems: 'center', gap: 0, pointerEvents: 'none'}}>
      {steps.map((s, i) => {
        const on = progress(f, stepFrames[i], 14, 'smooth');
        const lineOn = i > 0 ? progress(f, stepFrames[i] - 8, 14, 'smooth') : 0;
        return (
          <React.Fragment key={s}>
            {i > 0 ? <div style={{flex: 1, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.3)', position: 'relative', margin: '0 8px'}}><div style={{position: 'absolute', inset: 0, borderRadius: 2, background: '#2FD4C8', transform: `scaleX(${lineOn})`, transformOrigin: 'right center'}} /></div> : null}
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, minWidth: 0}}>
              <div style={{width: 30, height: 30, borderRadius: 15, background: on > 0.5 ? '#2FD4C8' : 'rgba(255,255,255,0.35)', boxShadow: on > 0.5 ? '0 0 0 6px rgba(47,212,200,0.25)' : 'none', transform: `scale(${0.85 + 0.15 * on})`}} />
              <div style={{fontFamily: FONT_AR, fontSize: size, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', opacity: 0.45 + 0.55 * on, padding: '6px 16px', borderRadius: 16, background: 'rgba(8,24,42,0.72)', textShadow: '0 1px 8px rgba(4,14,26,0.7)'}}>{s}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
