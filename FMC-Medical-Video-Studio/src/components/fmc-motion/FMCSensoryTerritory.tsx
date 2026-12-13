import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {progress, windowOpacity} from '../../lib/fmcMotion';
import {DIGIT_ORDER, SENSORY_COLORS, SENSORY_LABELS, SENSORY_TERRITORY, digitStartFrame, nerveOfDigit, type Digit, type SensoryNerve} from '../../lib/fmcSensory';

// Palmar view, right hand, thumb on the viewer's left. viewBox 0 0 300 430. Fingers are capsules; the ring finger is split into two clipped halves.
const FINGER = {index: {x: 70, top: 78}, middle: {x: 111, top: 48}, ring: {x: 152, top: 68}, little: {x: 193, top: 112}};
const FW = 36;
const capsule = (x: number, top: number) => `M${x} ${top + FW / 2} a${FW / 2} ${FW / 2} 0 0 1 ${FW} 0 V235 H${x} Z`;
const THUMB_T = 'translate(52 258) rotate(-36)';

/**
 * Sensory-territory comparison (median vs ulnar) on a schematic palmar hand. DIGITS ONLY (see src/lib/fmcSensory.ts for the sourced distribution).
 * mode 'median' | 'ulnar' shades one nerve; 'compare' shades both in distinct colours with a legend. Frame-driven (digit-by-digit fade-in), RTL text layers.
 * `mirror` (default true) draws the thumb on the viewer's RIGHT so the graphic matches the 3D wrist/hand model used in the same episode; pass false for the atlas convention (thumb on the left).
 * Always captions that the pattern varies between people and cannot confirm a diagnosis on its own. Schematic teaching graphic — not an imaging result.
 */
export const FMCSensoryTerritory: React.FC<{mode: SensoryNerve | 'compare'; from: number; to: number; x?: number; y: number; width?: number; title?: string; caption?: string; showLegend?: boolean; gap?: number; mirror?: boolean}> = ({mode, from, to, x, y, width = 420, gap = 7, mirror = true, title, caption = 'مخطط تعليمي — يختلف التوزيع بين الأشخاص ولا يؤكد التشخيص وحده', showLegend = true}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 14, 14);
  if (o <= 0.001) return null;
  const left = x ?? (1080 - width) / 2;
  const fillOf = (d: Digit) => {
    const start = digitStartFrame(d, from, mode, gap);
    return Number.isFinite(start) ? progress(f, start, 14, 'smooth') : 0;
  };
  const col = (d: Digit) => SENSORY_COLORS[nerveOfDigit(d)];
  const base = {fill: 'rgba(238,208,184,0.16)', stroke: 'rgba(238,208,184,0.55)', strokeWidth: 2};
  const shade = (d: Digit) => ({fill: col(d), opacity: 0.78 * fillOf(d)});
  const nerves: SensoryNerve[] = mode === 'compare' ? ['median', 'ulnar'] : [mode];
  const h = width * (430 / 300);
  return (
    <div style={{position: 'absolute', left, top: y, width, opacity: o}}>
      <div dir="rtl" lang="ar" style={{borderRadius: 26, padding: '16px 18px 14px', background: 'rgba(8,24,42,0.92)', border: '2px solid rgba(79,230,218,0.55)', boxShadow: '0 12px 34px rgba(0,0,0,0.38)'}}>
        {title ? <div style={{fontFamily: FONT_AR, fontSize: 40, fontWeight: 800, color: '#fff', textAlign: 'center', lineHeight: 1.25, marginBottom: 6}}>{title}</div> : null}
        <svg viewBox="0 0 300 430" width={width - 36} height={h * ((width - 36) / width)} style={{display: 'block', margin: '0 auto'}}>
          <defs>
            <clipPath id="ringRadial"><rect x={FINGER.ring.x - 2} y={0} width={FW / 2 + 2} height={430} /></clipPath>
            <clipPath id="ringUlnar"><rect x={FINGER.ring.x + FW / 2} y={0} width={FW / 2 + 2} height={430} /></clipPath>
          </defs>
          <g transform={mirror ? 'translate(300 0) scale(-1 1)' : undefined}>
          {/* base hand */}
          <rect x={70} y={200} width={160} height={190} rx={42} {...base} />
          <path d={capsule(FINGER.index.x, FINGER.index.top)} {...base} />
          <path d={capsule(FINGER.middle.x, FINGER.middle.top)} {...base} />
          <path d={capsule(FINGER.ring.x, FINGER.ring.top)} {...base} />
          <path d={capsule(FINGER.little.x, FINGER.little.top)} {...base} />
          <g transform={THUMB_T}><rect x={-19} y={-70} width={38} height={150} rx={19} {...base} /></g>
          {/* territories (digits only) */}
          <g transform={THUMB_T}><rect x={-19} y={-70} width={38} height={110} rx={19} {...shade('thumb')} /></g>
          <path d={capsule(FINGER.index.x, FINGER.index.top)} {...shade('index')} />
          <path d={capsule(FINGER.middle.x, FINGER.middle.top)} {...shade('middle')} />
          <g clipPath="url(#ringRadial)"><path d={capsule(FINGER.ring.x, FINGER.ring.top)} {...shade('ring-radial')} /></g>
          <g clipPath="url(#ringUlnar)"><path d={capsule(FINGER.ring.x, FINGER.ring.top)} {...shade('ring-ulnar')} /></g>
          <path d={capsule(FINGER.little.x, FINGER.little.top)} {...shade('little')} />
          {/* ring-finger split line */}
          <line x1={FINGER.ring.x + FW / 2} y1={FINGER.ring.top + 4} x2={FINGER.ring.x + FW / 2} y2={228} stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} strokeDasharray="4 4" opacity={mode === 'compare' || mode === 'median' || mode === 'ulnar' ? 1 : 0} />
          </g>
          {/* digit names (kept short and spaced so they never touch) */}
          <g fontFamily={FONT_AR} fontSize={21} fontWeight={700} fill="#E8F1F7" textAnchor="middle">
            <text x={mirror ? 270 : 30} y={186}>الإبهام</text>
            <text x={mirror ? 230 : 70} y={64}>السبابة</text>
            <text x={mirror ? 180 : 120} y={28}>الوسطى</text>
            <text x={mirror ? 129 : 171} y={48}>البنصر</text>
            <text x={mirror ? 75 : 225} y={96}>الخنصر</text>
          </g>
        </svg>
        {showLegend ? (
          <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 6}}>
            {nerves.map((n) => (
              <div key={n} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_AR, fontSize: 34, fontWeight: 700, color: '#fff'}}>
                <span style={{width: 26, height: 26, borderRadius: 8, background: SENSORY_COLORS[n], display: 'inline-block'}} />
                {SENSORY_LABELS[n]}
              </div>
            ))}
          </div>
        ) : null}
        <div style={{marginTop: 8, fontFamily: FONT_AR, fontSize: 24, color: '#9FB8CC', textAlign: 'center', lineHeight: 1.35}}>{caption}</div>
      </div>
    </div>
  );
};
export {DIGIT_ORDER, SENSORY_TERRITORY};
