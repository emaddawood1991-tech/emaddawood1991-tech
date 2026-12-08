import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {activeCue, buildSubtitleCues, markKeywords, progress, splitArabicWords, type SubtitleCue} from '../../lib/fmcMotion';

/**
 * Phrase-level Arabic subtitles in a near-opaque navy chip (readable over any footage), inside the safe area. Cues come from real word timings if the caller has
 * them, otherwise from buildSubtitleCues() (ESTIMATED timing — it is shown in the cue's `timing` field; never claim word-accurate sync without ASR alignment).
 * Never placed over the demonstration: choose `bottom` (above the Instagram UI band) or `top` and pass `avoid` rectangles via the caller's layout.
 */
export const FMCArabicSubtitle: React.FC<{cues?: SubtitleCue[]; text?: string; start?: number; dur?: number; bottom?: number; top?: number; left?: number; right?: number; size?: number; keywords?: string[]}> = ({cues, text, start = 0, dur = 0, bottom, top, left = 72, right = 72, size = 44, keywords = []}) => {
  const f = useCurrentFrame();
  const list = cues ?? (text ? buildSubtitleCues(text, start, dur) : []);
  const c = activeCue(list, f);
  if (!c) return null;
  const a = Math.min(progress(f, c.startFrame, 8, 'smooth'), 1 - progress(f, c.endFrame - 8, 8, 'smooth'));
  const words = splitArabicWords(c.text), hl = markKeywords(words, keywords);
  return (
    <div style={{position: 'absolute', left, right, ...(top != null ? {top} : {bottom: bottom ?? 460}), display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
      <div dir="rtl" lang="ar" style={{maxWidth: '100%', padding: '14px 28px', borderRadius: 22, background: 'rgba(8,24,42,0.88)', border: '2px solid rgba(79,230,218,0.45)', fontFamily: FONT_AR, fontSize: size, fontWeight: 700, lineHeight: 1.35, color: '#fff', textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{color: hl[i] ? '#7DF3EA' : undefined}}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};
