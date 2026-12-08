import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_DISPLAY, FONT_AR} from '../../styles/theme';
import {markKeywords, progress, splitArabicWords, windowOpacity} from '../../lib/fmcMotion';
import {FMCKeywordHighlight} from './FMCKeywordHighlight';

export type TitleVariant = 'rise' | 'slide' | 'fade' | 'focus';

/**
 * Kinetic Arabic headline. WORD-level reveals only (a word is one text node, so Arabic joining/shaping is never broken); RTL flow; reveal order
 * follows reading order (right → left). Keywords/medical terms get FMCKeywordHighlight. Frame-driven (no wall clock, no CSS transitions).
 * variants: rise (up), slide (in from the reading edge), fade, focus (soft blur → sharp). Safe-zone placement comes from top/left/right.
 */
export const FMCAnimatedTitle: React.FC<{text: string; keywords?: string[]; from: number; dur: number; top: number; left: number; right: number; size?: number; variant?: TitleVariant; accent?: string; subtitle?: string; stagger?: number; glossary?: Record<string, string>}> = ({text, keywords = [], from, dur, top, left, right, size = 64, variant = 'rise', accent = '#4FE6DA', subtitle, stagger = 3, glossary = {}}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, from + dur, 8, 12);
  if (f < from - 2 || o <= 0.001) return null;
  const words = splitArabicWords(text);
  const hl = markKeywords(words, keywords);
  const rule = progress(f, from, 20);
  return (
    <div style={{position: 'absolute', left, right, top, opacity: o}}>
      <div style={{width: 120 * rule, height: 4, borderRadius: 2, background: accent, margin: '0 auto 16px', opacity: 0.9}} />
      <div dir="rtl" lang="ar" style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.28, fontFamily: FONT_DISPLAY, fontSize: size, fontWeight: 800, lineHeight: 1.32, color: COLORS.white, textShadow: '0 2px 18px rgba(4,14,26,0.55)'}}>
        {words.map((w, i) => {
          const p = progress(f, from + 4 + i * stagger, 20, 'outCubic');
          const t = variant === 'rise' ? `translateY(${(1 - p) * 34}px)` : variant === 'slide' ? `translateX(${(1 - p) * 70}px)` : 'none';
          const blur = variant === 'focus' || variant === 'rise' ? (1 - p) * 5 : 0;
          const key = w.replace(/[؟,،.:؛]/g, '');
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, transform: t, filter: blur ? `blur(${blur}px)` : undefined}}>
              {hl[i] ? <FMCKeywordHighlight from={from + 14 + i * stagger} color={accent} variant={glossary[key] ? 'medical' : 'underline'} gloss={glossary[key]}>{w}</FMCKeywordHighlight> : w}
            </span>
          );
        })}
      </div>
      {subtitle ? <div dir="rtl" lang="ar" style={{marginTop: 14, textAlign: 'center', fontFamily: FONT_AR, fontSize: Math.max(40, size * 0.58), fontWeight: 600, color: '#D6E4EE', opacity: progress(f, from + 18, 18)}}>{subtitle}</div> : null}
    </div>
  );
};
