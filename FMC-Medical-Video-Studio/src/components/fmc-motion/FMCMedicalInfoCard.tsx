import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR, FONT_DISPLAY} from '../../styles/theme';
import {countUpValue, formatNumber, progress, windowOpacity} from '../../lib/fmcMotion';

/** Animated number (count-up that lands exactly on the target). Arabic-Indic digits optional. */
export const FMCNumberReveal: React.FC<{value: number; from: number; dur?: number; decimals?: number; suffix?: string; arabicIndic?: boolean; size?: number; color?: string}> = ({value, from, dur = 36, decimals = 0, suffix = '', arabicIndic = false, size = 84, color = '#7DF3EA'}) => {
  const f = useCurrentFrame();
  return <span dir="ltr" style={{fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: 800, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{formatNumber(countUpValue(f, from, dur, value), {decimals, arabicIndic, suffix})}</span>;
};

/**
 * Dynamic medical information card: title (≥ 44 px), up to 3 body lines (≥ 40 px), optional number reveal and source chip. Near-opaque navy (never a 14 % glass
 * card over a white coat), enters from its edge with a short eased slide, exits with a soft fade. Keep the relevant anatomy/exercise visible: pick `side` accordingly.
 */
export const FMCMedicalInfoCard: React.FC<{title: string; lines?: string[]; number?: {value: number; decimals?: number; suffix?: string; arabicIndic?: boolean}; source?: string; from: number; to: number; side?: 'right' | 'left' | 'center'; top: number; width?: number; accent?: string}> = ({title, lines = [], number, source, from, to, side = 'right', top, width = 560, accent = '#4FE6DA'}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 14, 14);
  if (o <= 0.001) return null;
  const k = progress(f, from, 18, 'outCubic');
  const slide = side === 'center' ? 0 : (side === 'right' ? 1 : -1) * (1 - k) * 60;
  const pos = side === 'center' ? {left: (1080 - width) / 2} : side === 'right' ? {right: 72} : {left: 72};
  return (
    <div dir="rtl" lang="ar" style={{position: 'absolute', top, width, ...pos, opacity: o, transform: `translateX(${slide}px)`}}>
      <div style={{borderRadius: 26, padding: '20px 26px', background: 'rgba(8,24,42,0.9)', border: `2px solid ${accent}99`, boxShadow: '0 12px 34px rgba(0,0,0,0.35)'}}>
        <div style={{fontFamily: FONT_AR, fontSize: 44, fontWeight: 800, color: '#fff', lineHeight: 1.25}}>{title}</div>
        {number ? <div style={{margin: '8px 0 4px'}}><FMCNumberReveal value={number.value} from={from + 8} decimals={number.decimals} suffix={number.suffix} arabicIndic={number.arabicIndic} /></div> : null}
        {lines.slice(0, 3).map((l, i) => <div key={i} style={{fontFamily: FONT_AR, fontSize: 40, fontWeight: 500, color: '#D6E4EE', lineHeight: 1.3, marginTop: 6, opacity: progress(f, from + 10 + i * 5, 14, 'smooth')}}>{l}</div>)}
        {source ? <div style={{marginTop: 10, fontFamily: FONT_AR, fontSize: 24, color: '#9FB8CC', lineHeight: 1.3}}>{source}</div> : null}
      </div>
    </div>
  );
};
