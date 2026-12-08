import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {PAIN_MAX_OPACITY, PAIN_STYLE, painPulse, trackAt, windowOpacity, type PainIntensity, type TrackKey} from '../../lib/fmcMotion';

/**
 * Pain-area marker: a soft red/orange region (never a glow ring) that follows the body part via hand-keyed track keys [tSec,x,y] (Catmull-Rom).
 * Centre opacity is capped (PAIN_MAX_OPACITY 0.62). This is an EDUCATIONAL marker, not imaging: a caption says so for the first ~2.5 s.
 */
export const FMCPainMap: React.FC<{track: TrackKey[]; from: number; to: number; radius?: number; intensity?: PainIntensity; label?: string; disclaimer?: string; showDisclaimer?: boolean}> = ({track, from, to, radius = 90, intensity = 'moderate', label, disclaimer = 'توضيح تعليمي لموضع الألم — وليس تصويرًا تشخيصيًا', showDisclaimer = true}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  const o = windowOpacity(f, from, to, 14, 16);
  if (o <= 0.001) return null;
  const st = PAIN_STYLE[intensity];
  const p = trackAt(track, f / fps);
  const r = radius * painPulse(f, from);
  const a = Math.min(st.maxOpacity, PAIN_MAX_OPACITY) * o;
  return (
    <>
      <div style={{position: 'absolute', left: p.x - r, top: p.y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: a, background: `radial-gradient(circle, ${st.color} 0%, ${st.color}AA 38%, ${st.edge}00 72%)`, mixBlendMode: 'normal', pointerEvents: 'none'}} />
      {label ? <div dir="rtl" lang="ar" style={{position: 'absolute', left: p.x - 200, top: p.y + r * 0.9, width: 400, textAlign: 'center', fontFamily: FONT_AR, fontSize: 40, fontWeight: 700, color: '#fff', opacity: o, textShadow: '0 2px 12px rgba(4,14,26,0.9)'}}>{label}</div> : null}
      {showDisclaimer && f - from < fps * 2.5 + 20 ? <div dir="rtl" lang="ar" style={{position: 'absolute', left: 72, right: 72, bottom: 470, textAlign: 'center', fontFamily: FONT_AR, fontSize: 28, color: '#D6E4EE', opacity: windowOpacity(f, from + 6, from + fps * 2.5, 10, 14), textShadow: '0 1px 8px rgba(4,14,26,0.85)'}}>{disclaimer}</div> : null}
    </>
  );
};
