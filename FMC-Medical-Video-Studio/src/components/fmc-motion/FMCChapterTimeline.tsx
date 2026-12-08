import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import type {Layout} from '../../styles/theme';
import {layoutTimelineBand, progress, windowOpacity, type Chapter, type Rect} from '../../lib/fmcMotion';

/**
 * Slim chapter indicator (white · navy · turquoise — never red). Chapters come from the REAL scene timing (chaptersFromTimeline) so any structure works
 * (symptoms → anatomy → diagnosis → physiotherapy → rehabilitation, or any other list). The band is placed by layoutTimelineBand(): bottom safe band by
 * default, top band if the bottom is protected, hidden if both are — it never covers anatomy, patients, captions or exercises that the caller lists in `avoid`.
 * Chapters read right → left (Arabic order). Frame-driven fill; no sound, no flashing.
 */
export const FMCChapterTimeline: React.FC<{chapters: Chapter[]; layout: Layout; showFrom: number; showTo: number; avoid?: Rect[]; size?: number}> = ({chapters, layout, showFrom, showTo, avoid = [], size = 24}) => {
  const f = useCurrentFrame();
  const vis = windowOpacity(f, showFrom, showTo, 18, 18);
  const band = layoutTimelineBand(layout.width, layout.height, layout.safe, avoid);
  if (vis <= 0.001 || !band.rect) return null;
  return (
    <div dir="rtl" style={{position: 'absolute', left: band.rect.x, top: band.rect.y, width: band.rect.w, opacity: vis, pointerEvents: 'none'}}>
      <div style={{display: 'flex', gap: 10}}>
        {chapters.map((c) => {
          const p = progress(f, c.from, c.to - c.from, 'linear');
          const active = f >= c.from && f < c.to, done = f >= c.to;
          return (
            <div key={c.id} style={{flex: 1}}>
              <div style={{position: 'relative', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.28)'}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 3, background: '#2FD4C8', transform: `scaleX(${done ? 1 : p})`, transformOrigin: 'right center', opacity: done ? 0.7 : 1}} />
                {active ? <div style={{position: 'absolute', top: -4, right: `${p * 100}%`, width: 14, height: 14, borderRadius: 7, marginRight: -7, background: '#fff', boxShadow: '0 0 0 4px rgba(47,212,200,0.28)'}} /> : null}
              </div>
              <div style={{marginTop: 10, display: 'flex', gap: 8, alignItems: 'baseline', opacity: active ? 1 : done ? 0.7 : 0.5, textShadow: '0 1px 8px rgba(4,14,26,0.7)'}}>
                <span style={{fontFamily: FONT_AR, fontSize: size, fontWeight: 700, color: active ? '#7DF3EA' : '#E8EEF3'}}>{c.num}</span>
                <span style={{fontFamily: FONT_AR, fontSize: size, fontWeight: active ? 700 : 600, color: '#fff', whiteSpace: 'nowrap'}}>{c.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
