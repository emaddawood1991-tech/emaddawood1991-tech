import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {progress, windowOpacity} from '../../lib/fmcMotion';
import {cervicalRootsGeometry, type V2} from '../../lib/fmcCervical';
import {smoothPath} from './FMCNervePathway';

const d = (pts: V2[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

/**
 * Schematic cervical spine with the brachial-plexus roots (C5–C8, T1) leaving towards one arm, then the plexus bundle continuing down the arm. Positioned in
 * SCREEN space over the neck of the footage (translucent ivory vertebrae, warm-yellow roots, one soft amber ring on the bundle at the "irritation" teaching point).
 * No root is labelled or singled out (see src/lib/fmcCervical.ts). Frame-driven reveal: vertebrae → cord → roots (staggered) → bundle. Not imaging.
 */
export const FMCCervicalRoots: React.FC<{x: number; y: number; height: number; armSide: 'left' | 'right'; armEnd: V2; from: number; to: number; label?: string; labelAt?: V2; showIrritation?: boolean; opacity?: number}> = ({x, y, height, armSide, armEnd, from, to, label, labelAt, showIrritation = true, opacity = 0.92}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 16, 16) * opacity;
  if (o <= 0.001) return null;
  const g = cervicalRootsGeometry({x, y, height, armSide, armEnd});
  const vert = progress(f, from + 2, 26, 'outCubic');
  const roots = g.roots.map((r, i) => progress(f, from + 26 + i * 7, 26, 'inOutCubic'));
  const bun = progress(f, from + 64, 40, 'inOutCubic');
  const W = 4000;
  const bundlePts = smoothPath(g.bundle, 14);
  const bundleLen = 1;
  const amber = progress(f, from + 100, 16, 'smooth');
  const mid = bundlePts[Math.floor(bundlePts.length * 0.22)];
  return (
    <>
      <svg width={W} height={W} viewBox={`0 0 ${W} ${W}`} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible', pointerEvents: 'none'}}>
        {g.vertebrae.map((v, i) => (
          <g key={v.name} opacity={Math.min(1, Math.max(0, vert * 8 - i))}>
            <rect x={v.cx - v.w / 2} y={v.cy - v.h / 2} width={v.w} height={v.h} rx={v.h * 0.32} fill="#E9E1D0" stroke="#7B6F5A" strokeWidth={1.6} opacity={0.92} />
            <rect x={v.cx - v.w * 0.09} y={v.cy - v.h * 0.5} width={v.w * 0.18} height={v.h * 0.5} rx={3} fill="#D7CDB6" />
          </g>
        ))}
        <path d={d(g.cord)} stroke="#FFF2B8" strokeWidth={5} strokeLinecap="round" opacity={0.85 * vert} fill="none" />
        {g.roots.map((r, i) => (
          <path key={r.level} d={d(smoothPath(r.pts, 10))} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - roots[i]} stroke="#F4D35E" strokeWidth={5} strokeLinecap="round" fill="none" />
        ))}
        <path d={d(bundlePts)} pathLength={1} strokeDasharray={bundleLen} strokeDashoffset={1 - bun} stroke="#06202E" strokeOpacity={0.3} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={d(bundlePts)} pathLength={1} strokeDasharray={bundleLen} strokeDashoffset={1 - bun} stroke="#F4D35E" strokeWidth={9} strokeLinecap="round" fill="none" />
        {showIrritation ? <circle cx={mid.x} cy={mid.y} r={30 + 3 * Math.sin(f / 9)} fill="none" stroke="#F2A33A" strokeWidth={4} opacity={0.85 * amber} /> : null}
      </svg>
      {label && labelAt ? <div dir="rtl" lang="ar" style={{position: 'absolute', left: labelAt.x - 230, top: labelAt.y, width: 460, textAlign: 'center', fontFamily: FONT_AR, fontSize: 38, fontWeight: 800, color: '#fff', textShadow: '0 2px 12px rgba(4,14,26,0.9)', opacity: o * progress(f, from + 30, 18, 'smooth')}}>{label}</div> : null}
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 72, right: 72, bottom: 470, textAlign: 'center', fontFamily: FONT_AR, fontSize: 28, color: '#D6E4EE', opacity: o, textShadow: '0 1px 8px rgba(4,14,26,0.85)'}}>رسم توضيحي مبسّط للفقرات والجذور العصبية</div>
    </>
  );
};
