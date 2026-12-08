import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {validateComparisonLabels, windowOpacity, wipePosition} from '../../lib/fmcMotion';

/**
 * Educational split-screen: two STATES (e.g. "وضعية مريحة" vs "وضعية مجهدة"), not before/after results. Throws at render time if a label contains
 * قبل / بعد / before / after / guarantee / cure so that a result-style comparison can't be produced by accident. Always carries the educational caption.
 * `left`/`right` are ReactNodes (footage, 3D, anatomy). Divider drifts slowly (wipeFrom→wipeTo) when `wipe` is set; otherwise a fixed 50/50.
 */
export const FMCMedicalComparison: React.FC<{left: React.ReactNode; right: React.ReactNode; leftLabel: string; rightLabel: string; from: number; to: number; top: number; height: number; width?: number; x?: number; wipe?: {start: number; end: number; dur: number}; caption?: string; labelSize?: number}> = ({left, right, leftLabel, rightLabel, from, to, top, height, width = 1080, x = 0, wipe, caption = 'مقارنة تعليمية توضيحية', labelSize = 42}) => {
  const bad = validateComparisonLabels([leftLabel, rightLabel, caption]);
  if (bad.length) throw new Error(`FMCMedicalComparison: labels read as before/after or a promise → ${bad.join(' | ')}`);
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 14, 14);
  if (o <= 0.001) return null;
  const p = wipe ? wipePosition(f, from, wipe.dur, wipe.start, wipe.end) : 0.5;
  const chip = (t: string, side: 'l' | 'r') => <div dir="rtl" lang="ar" style={{position: 'absolute', bottom: 18, [side === 'l' ? 'left' : 'right']: 18, padding: '8px 22px', borderRadius: 18, background: 'rgba(8,24,42,0.9)', border: '2px solid rgba(79,230,218,0.5)', fontFamily: FONT_AR, fontSize: labelSize, fontWeight: 700, color: '#fff'}}>{t}</div>;
  return (
    <div style={{position: 'absolute', left: x, top, width, height, opacity: o, borderRadius: 26, overflow: 'hidden', boxShadow: '0 14px 40px rgba(0,0,0,0.4)', border: '2px solid rgba(255,255,255,0.25)'}}>
      <div style={{position: 'absolute', inset: 0}}>{right}</div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>{left}</div>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${p * 100}%`, width: 4, marginLeft: -2, background: '#fff', opacity: 0.9}} />
      {chip(leftLabel, 'l')}{chip(rightLabel, 'r')}
      <div dir="rtl" lang="ar" style={{position: 'absolute', top: 12, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_AR, fontSize: 30, color: '#D6E4EE', textShadow: '0 1px 8px rgba(4,14,26,0.8)'}}>{caption}</div>
    </div>
  );
};
