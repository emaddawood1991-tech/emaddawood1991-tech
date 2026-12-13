import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_AR} from '../../styles/theme';
import {branchPoints, mirrorPoint, NERVE_ROUTES, toRect, type NerveRoute} from '../../lib/fmcNervePaths';
import {progress, windowOpacity, type Pt, type Rect} from '../../lib/fmcMotion';

const lerpPath = (pts: {x: number; y: number}[], t: number) => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = segs.reduce((a, b) => a + b, 0) * t;
  const out = [pts[0]]; let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    if (acc + segs[i] <= total) { out.push(pts[i + 1]); acc += segs[i]; continue; }
    const k = segs[i] ? (total - acc) / segs[i] : 0;
    out.push({x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k}); break;
  }
  return out.length > 1 ? out : [pts[0], pts[0]];
};
/** Catmull-Rom resampling so a path through a few anchors reads as one smooth nerve instead of a polyline (endpoints preserved, `n` samples per span). */
export const smoothPath = (pts: {x: number; y: number}[], n = 10) => {
  if (pts.length < 3) return pts;
  const out: {x: number; y: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      const c = (a: number, b: number, cc: number, dd: number) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - dd) * u2 + (-a + 3 * b - 3 * cc + dd) * u3);
      out.push({x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y)});
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const d = (pts: {x: number; y: number}[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

/**
 * Schematic nerve route (sciatic · median/carpal tunnel · brachial plexus) drawn along anatomically ordered waypoints from src/lib/fmcNervePaths.ts, fitted into
 * `box` (the body region on screen). Trunk draws first, then branches; compression sites get a subtle amber ring. Always captioned "schematic". `side` mirrors for the left limb.
 * The route data is unreviewed teaching geometry — a clinician must check it against the anatomy shown (route.reviewed=false).
 */
export const FMCNervePathway: React.FC<{route: NerveRoute['id']; box: Rect; from: number; to: number; side?: 'left' | 'right'; showLabels?: boolean; showCompression?: boolean; stroke?: number; caption?: string | null; anchors?: Record<string, Pt>; color?: string; smooth?: boolean}> = ({route, box, from, to, side = 'right', showLabels = false, showCompression = true, stroke = 7, caption = 'مسار تخطيطي توضيحي للعصب', anchors, color = '#F4D35E', smooth = false}) => {
  const f = useCurrentFrame();
  const o = windowOpacity(f, from, to, 14, 16);
  if (o <= 0.001) return null;
  const r = NERVE_ROUTES[route];
  // `anchors` (optional) pins named waypoints to screen positions on the footage (e.g. a tracked elbow); unnamed ones fall back to the box mapping.
  const map = (p: {x: number; y: number; id?: string}) => (p.id && anchors?.[p.id] ? anchors[p.id] : toRect(mirrorPoint(p, side), box));
  const shape = (pts: {x: number; y: number}[]) => (smooth ? smoothPath(pts) : pts);
  const trunk = shape(r.trunk.map(map));
  const pt = progress(f, from + 4, 45, 'inOutCubic');
  const W = 4000;
  return (
    <>
      <svg width={W} height={W} viewBox={`0 0 ${W} ${W}`} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible', pointerEvents: 'none'}}>
        <path d={d(lerpPath(trunk, pt))} fill="none" stroke="#06202E" strokeWidth={stroke + 5} strokeLinecap="round" strokeLinejoin="round" opacity={0.3} />
        <path d={d(lerpPath(trunk, pt))} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
        {r.branches.map((b, i) => {
          const bp = progress(f, from + 40 + i * 8, 40, 'inOutCubic');
          const pts = shape(branchPoints(r, b.id).map(map));
          return <path key={b.id} d={d(lerpPath(pts, bp))} fill="none" stroke={color} strokeWidth={stroke * 0.8} strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {showCompression ? [...r.trunk, ...r.branches.flatMap((b) => b.points)].filter((w) => w.compressionSite).map((w) => {
          const q = map(w); const a = progress(f, from + 70, 18, 'smooth');
          return <circle key={w.id} cx={q.x} cy={q.y} r={26 + 3 * Math.sin(f / 9)} fill="none" stroke="#F2A33A" strokeWidth={4} opacity={0.85 * a} />;
        }) : null}
      </svg>
      {showLabels ? (() => {
        // label placement with de-collision: sorted by y, each label ≥ LABEL_GAP below the previous one (2 wrapped lines fit), x clamped inside the safe margin
        const lw = 400, LABEL_GAP = 108;
        const sites = r.trunk.filter((w) => w.ar && w.compressionSite).map((w) => ({w, q: map(w)})).sort((a, b) => a.q.y - b.q.y);
        let prev = -Infinity;
        return sites.map(({w, q}) => {
          const top = Math.max(q.y - 24, prev + LABEL_GAP); prev = top;
          return <div key={w.id} dir="rtl" lang="ar" style={{position: 'absolute', width: lw, left: Math.min(q.x + 34, 1080 - 72 - lw), top, fontFamily: FONT_AR, fontSize: 38, fontWeight: 700, lineHeight: 1.25, color: '#fff', textShadow: '0 2px 10px rgba(4,14,26,0.9)', opacity: o}}>{w.ar}</div>;
        });
      })() : null}
      {caption ? <div dir="rtl" lang="ar" style={{position: 'absolute', left: 72, right: 72, bottom: 470, textAlign: 'center', fontFamily: FONT_AR, fontSize: 28, color: '#D6E4EE', opacity: o, textShadow: '0 1px 8px rgba(4,14,26,0.85)'}}>{caption}</div> : null}
    </>
  );
};
