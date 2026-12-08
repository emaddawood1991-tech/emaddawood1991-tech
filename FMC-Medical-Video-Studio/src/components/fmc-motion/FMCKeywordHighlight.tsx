import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {progress} from '../../lib/fmcMotion';

/**
 * Inline emphasis for ONE Arabic word/phrase (never letters): colour shift + underline that draws right→left (the reading direction).
 * variant "medical" adds an optional Latin gloss above the term (e.g. cervicogenic) — Latin text stays LTR inside the RTL flow.
 */
export const FMCKeywordHighlight: React.FC<{children: string; from: number; color?: string; variant?: 'underline' | 'pill' | 'medical'; gloss?: string; size?: number}> = ({children, from, color = '#4FE6DA', variant = 'underline', gloss, size}) => {
  const f = useCurrentFrame();
  const u = progress(f, from, 16, 'inOutCubic');
  return (
    <span dir="rtl" style={{position: 'relative', display: 'inline-block', color: u > 0.05 ? color : 'inherit', fontSize: size, fontWeight: 800, padding: variant === 'pill' ? '0 14px' : 0, borderRadius: 14, background: variant === 'pill' ? `rgba(79,230,218,${0.16 * u})` : undefined}}>
      {variant === 'medical' && gloss ? <span dir="ltr" style={{position: 'absolute', top: '-0.9em', right: 0, fontFamily: FONT_AR, fontSize: '0.42em', fontWeight: 500, letterSpacing: 1, color: '#BFEFF0', opacity: u, whiteSpace: 'nowrap'}}>{gloss}</span> : null}
      {children}
      {variant !== 'pill' ? <span style={{position: 'absolute', right: 0, bottom: -4, height: 5, width: `${u * 100}%`, borderRadius: 3, background: color, opacity: 0.9}} /> : null}
    </span>
  );
};
