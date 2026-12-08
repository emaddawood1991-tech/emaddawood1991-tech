import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT_AR, FONT_DISPLAY} from '../../styles/theme';
import {CLINIC_NAME_AR, SLOGAN} from '../FMCBranding';
import {progress} from '../../lib/fmcMotion';

/**
 * Closing brand card. The ORIGINAL logo file is shown with objectFit:contain (aspect ratio preserved, never stretched/recoloured/glowed — only a flat white disc behind
 * it for contrast and one shallow shadow). Name «مركز الفيصل الطبي» then slogan «Ideal Care – الرعاية المثالية» fade up in order. No phone/QR/web unless the caller adds them elsewhere.
 */
export const FMCBrandedOutro: React.FC<{from: number; width: number; height: number; logoSize?: number; top?: number; background?: string}> = ({from, width, height, logoSize = 360, top, background = `radial-gradient(120% 90% at 50% 38%, #1B4F82 0%, ${COLORS.blue} 38%, ${COLORS.navy} 100%)`}) => {
  const f = useCurrentFrame();
  const a = progress(f, from, 24, 'outCubic'), b = progress(f, from + 16, 24, 'outCubic'), c = progress(f, from + 30, 24, 'outCubic');
  const y0 = top ?? height * 0.3;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, background, opacity: progress(f, from - 10, 14, 'smooth')}}>
      <div style={{position: 'absolute', left: (width - logoSize) / 2, top: y0, width: logoSize, height: logoSize, borderRadius: '50%', background: 'rgba(255,255,255,0.96)', padding: logoSize * 0.1, boxShadow: '0 10px 28px rgba(4,14,26,0.35)', opacity: a, transform: `scale(${0.96 + 0.04 * a})`}}>
        <Img src={staticFile('logo/fmc-original-logo.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 72, right: 72, top: y0 + logoSize + 60, textAlign: 'center', fontFamily: FONT_DISPLAY, fontSize: 84, fontWeight: 800, color: '#fff', opacity: b, transform: `translateY(${(1 - b) * 18}px)`}}>{CLINIC_NAME_AR}</div>
      <div style={{position: 'absolute', left: 72, right: 72, top: y0 + logoSize + 190, textAlign: 'center', fontFamily: FONT_AR, fontSize: 48, fontWeight: 600, color: '#BFEFF0', opacity: c, transform: `translateY(${(1 - c) * 14}px)`}}>{SLOGAN}</div>
    </div>
  );
};
