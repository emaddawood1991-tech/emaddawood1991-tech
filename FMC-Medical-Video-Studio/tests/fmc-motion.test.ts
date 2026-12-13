import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  splitArabicWords, normalizeWord, markKeywords, formatNumber, countUpValue, buildSubtitleCues, activeCue, chaptersFromTimeline, layoutTimelineBand, rectsOverlap,
  movementGeometry, MOVEMENT_KINDS, endTangent, arrowCycle, validateComparisonLabels, wipePosition, trackAt, PAIN_STYLE, PAIN_MAX_OPACITY,
  clinicalZoomAt, anatomyRevealAt, powerTouchAt, progress,
} from '../src/lib/fmcMotion';
import {NERVE_ROUTES, branchPoints, mirrorPoint, toRect} from '../src/lib/fmcNervePaths';
import {resolveVisualStyle, DEFAULT_VISUAL_STYLE} from '../src/lib/fmcVisualStyle';

test('Arabic is split on whitespace only (never letters) and keywords match across diacritics/alef forms', () => {
  assert.deepEqual(splitArabicWords('ألم  الرقبة   والصداع'), ['ألم', 'الرقبة', 'والصداع']);
  assert.equal(normalizeWord('أَلَمُ،'), normalizeWord('الم'));
  assert.deepEqual(markKeywords(['ألم', 'الرقبة', 'قد', 'يسبب'], ['الرقبة']), [false, true, false, false]);
});

test('number reveal lands exactly on the target and starts at 0', () => {
  assert.equal(countUpValue(0, 10, 30, 60), 0);
  assert.equal(countUpValue(100, 10, 30, 60), 60);
  assert.equal(formatNumber(60, {arabicIndic: true, suffix: '٪'}), '٦٠٪');
});

test('subtitle cues are estimated, ordered, non-overlapping and cover the span', () => {
  const cues = buildSubtitleCues('ابدأ بتمرين بسيط لتخفيف الشد في الرقبة والكتفين بلطف', 30, 240);
  assert.ok(cues.length >= 2);
  assert.ok(cues.every((c) => c.timing === 'estimated'));
  cues.forEach((c, i) => { assert.ok(c.endFrame > c.startFrame); if (i) assert.ok(c.startFrame >= cues[i - 1].endFrame); });
  assert.ok(cues[0].startFrame >= 30 && cues[cues.length - 1].endFrame <= 270);
  assert.equal(activeCue(cues, cues[0].startFrame)?.text, cues[0].text);
  assert.equal(activeCue(cues, 0), null);
});

test('chapters come from real scene timing and fail loudly on a missing scene', () => {
  const tl = [{id: 'a', from: 0, duration: 90}, {id: 'b', from: 90, duration: 60}, {id: 'c', from: 150, duration: 30}];
  const ch = chaptersFromTimeline([{id: '1', label: 'x', sceneIds: ['a']}, {id: '2', label: 'y', sceneIds: ['b', 'c']}], tl);
  assert.deepEqual([ch[0].from, ch[0].to, ch[1].from, ch[1].to], [0, 90, 90, 180]);
  assert.throws(() => chaptersFromTimeline([{id: '1', label: 'x', sceneIds: ['zzz']}], tl));
});

test('timeline band avoids protected regions and hides when nowhere is free', () => {
  const safe = {top: 230, bottom: 384, left: 72, right: 72};
  assert.equal(layoutTimelineBand(1080, 1920, safe, []).where, 'bottom');
  const bottomRect = layoutTimelineBand(1080, 1920, safe, []).rect!;
  assert.equal(layoutTimelineBand(1080, 1920, safe, [bottomRect]).where, 'top');
  const topRect = layoutTimelineBand(1080, 1920, safe, [bottomRect]).rect!;
  assert.equal(layoutTimelineBand(1080, 1920, safe, [bottomRect, topRect]).where, 'hidden');
  assert.ok(rectsOverlap(bottomRect, bottomRect));
});

test('every movement has geometry whose arrow head points the documented way, and facing mirrors it', () => {
  const box = {x: 0, y: 0, w: 100, h: 100};
  for (const k of MOVEMENT_KINDS) {
    const g = movementGeometry(k, box); const m = movementGeometry(k, box, {facing: 'left'});
    assert.ok(g.paths.length >= 1 && g.paths.every((p) => p.length >= 2), k);
    assert.ok(g.label.length > 2 && g.direction.length > 5, k);
    g.paths.forEach((p, i) => { const q = m.paths[i]; assert.ok(Math.abs(p[p.length - 1].x + q[q.length - 1].x - 100) < 1e-6, `${k} mirror`); });
  }
  const tuck = movementGeometry('chinTuck', box); assert.ok(endTangent(tuck.paths[0]).x < -0.9, 'chin tuck moves posteriorly (to the left in the face-right pose)');
  const scap = movementGeometry('scapularRetraction', box); assert.ok(endTangent(scap.paths[0]).x > 0 && endTangent(scap.paths[1]).x < 0, 'scapulae converge');
  const up = movementGeometry('shoulderElevation', box).paths[0]; assert.ok(up[up.length - 1].y < up[0].y, 'shoulder arm rises');
  const fl = movementGeometry('spineFlexion', box).paths[0], ex = movementGeometry('spineExtension', box).paths[0];
  assert.ok(Math.sign(fl[fl.length - 1].y - fl[0].y) !== Math.sign(ex[ex.length - 1].y - ex[0].y) || Math.abs(fl[0].y - ex[0].y) < 1e-6, 'flexion and extension differ');
});

test('arrow cycle draws, holds and returns within one period', () => {
  assert.equal(arrowCycle(0, 0, 90).draw, 0);
  assert.equal(arrowCycle(50, 0, 90).draw, 1);
  assert.equal(arrowCycle(60, 0, 90).hold, 1);
  assert.ok(arrowCycle(85, 0, 90).ret > 0);
});

test('comparison labels that read as before/after or promises are rejected; educational ones pass', () => {
  assert.deepEqual(validateComparisonLabels(['وضعية مريحة', 'وضعية مجهدة']), []);
  for (const bad of ['قبل العلاج', 'بعد العلاج', 'Before', 'after', 'نتيجة مضمونة', 'cure']) assert.equal(validateComparisonLabels([bad]).length, 1, bad);
  assert.equal(wipePosition(0, 0, 30, 0.2, 0.8), 0.2); assert.equal(wipePosition(30, 0, 30, 0.2, 0.8), 0.8);
});

test('pain tracking interpolates through keys and opacity is capped', () => {
  const keys: [number, number, number][] = [[0, 100, 100], [2, 200, 150], [4, 300, 100]];
  assert.deepEqual(trackAt(keys, 0), {x: 100, y: 100}); assert.deepEqual(trackAt(keys, 9), {x: 300, y: 100});
  const mid = trackAt(keys, 2); assert.ok(Math.abs(mid.x - 200) < 1e-9 && Math.abs(mid.y - 150) < 1e-9);
  for (const s of Object.values(PAIN_STYLE)) assert.ok(s.maxOpacity <= PAIN_MAX_OPACITY);
  assert.ok(PAIN_MAX_OPACITY <= 0.65);
});

test('clinical zoom returns to the start and scale is monotone between stages', () => {
  const st = [{at: 0, cx: .5, cy: .5, scale: 1, anatomy: 0}, {at: 60, cx: .5, cy: .7, scale: 2, anatomy: 1}, {at: 120, cx: .5, cy: .5, scale: 1, anatomy: 0}];
  assert.equal(clinicalZoomAt(st, 0).scale, 1); assert.ok(Math.abs(clinicalZoomAt(st, 120).scale - 1) < 1e-9);
  let prev = 1; for (let f = 0; f <= 60; f += 6) { const s = clinicalZoomAt(st, f).scale; assert.ok(s >= prev - 1e-9); prev = s; }
  assert.ok(Math.abs(clinicalZoomAt(st, 60).scale - 2) < 1e-9);
});

test('anatomy reveal never goes to black (no flash) and is continuous', () => {
  let last = anatomyRevealAt(0, 0, 60);
  for (let f = 1; f <= 60; f++) {
    const s = anatomyRevealAt(f, 0, 60);
    assert.ok(s.footageOpacity >= 0.44 && s.footageOpacity <= 1); assert.ok(s.zoom <= 1.221);
    assert.ok(Math.abs(s.anatomyOpacity - last.anatomyOpacity) < 0.15 && Math.abs(s.footageOpacity - last.footageOpacity) < 0.15, 'no abrupt jump');
    last = s;
  }
});

test('power touch has no particles/overshoot: all channels stay within 0..1 and fade in/out', () => {
  for (let f = -10; f <= 120; f++) { const s = powerTouchAt(f, 0, 100); for (const v of Object.values(s)) assert.ok(v >= 0 && v <= 1.0000001); }
  assert.equal(powerTouchAt(0, 0, 100).fade, 0);
});

test('nerve routes are ordered proximal→distal, schematic, unreviewed, and branches start where the trunk ends', () => {
  for (const r of Object.values(NERVE_ROUTES)) {
    assert.equal(r.schematic, true); assert.equal(r.reviewed, false);
    assert.ok(r.trunk.length >= 4 && r.basis.length > 10);
    r.trunk.forEach((w) => assert.ok(w.x >= 0 && w.x <= 100 && w.y >= 0 && w.y <= 100 && w.ar && w.en));
    for (const b of r.branches) assert.deepEqual(branchPoints(r, b.id)[0], r.trunk[r.trunk.length - 1]);
  }
  const sc = NERVE_ROUTES.sciaticPosterior; assert.ok(sc.trunk[0].y < sc.trunk[sc.trunk.length - 1].y, 'sciatic runs top (roots) → bottom (leg)');
  assert.ok(NERVE_ROUTES.medianAnterior.trunk.some((w) => w.compressionSite), 'carpal tunnel route flags a compression site');
  assert.equal(mirrorPoint({x: 30}, 'left').x, 70); assert.deepEqual(toRect({x: 50, y: 50}, {x: 10, y: 20, w: 100, h: 200}), {x: 60, y: 120});
});

test('visual style: realistic by default; 3D only on explicit request; cartoon never auto-selected', () => {
  assert.equal(DEFAULT_VISUAL_STYLE, 'realistic');
  assert.equal(resolveVisualStyle({}).style, 'realistic');
  assert.equal(resolveVisualStyle({requested: 'make it premium 3D'}).style, 'animated3d');
  assert.equal(resolveVisualStyle({requested: 'cartoon'}).style, 'realistic');
  assert.equal(resolveVisualStyle({requested: 'نبغاه ثلاثي الأبعاد'}).style, 'animated3d');
  assert.equal(resolveVisualStyle({requested: 'clean and calm', referenceHasRealPeople: true}).style, 'realistic');
});

test('progress is clamped and monotone', () => { assert.equal(progress(-5, 0, 10), 0); assert.equal(progress(50, 0, 10), 1); });

// ───── hand-numbness episode additions: sensory territories + ulnar route ─────
import {SENSORY_TERRITORY, nerveOfDigit, digitStartFrame, DIGIT_ORDER} from '../src/lib/fmcSensory';

test('sensory territories follow AAOS: median = thumb/index/middle/radial ring; ulnar = ulnar ring + little; little finger is never median', () => {
  assert.deepEqual(SENSORY_TERRITORY.median, ['thumb', 'index', 'middle', 'ring-radial']);
  assert.deepEqual(SENSORY_TERRITORY.ulnar, ['ring-ulnar', 'little']);
  assert.ok(!SENSORY_TERRITORY.median.includes('little' as any) && !SENSORY_TERRITORY.median.includes('ring-ulnar' as any));
  for (const d of DIGIT_ORDER) assert.ok(['median', 'ulnar'].includes(nerveOfDigit(d)));
  const all = [...SENSORY_TERRITORY.median, ...SENSORY_TERRITORY.ulnar]; assert.equal(new Set(all).size, all.length, 'every digit belongs to exactly one nerve');
});

test('sensory reveal timing: only the selected nerve digits ever start; compare starts all six in order', () => {
  assert.equal(digitStartFrame('little', 0, 'median'), Infinity);
  assert.equal(digitStartFrame('thumb', 0, 'ulnar'), Infinity);
  const starts = DIGIT_ORDER.map((d) => digitStartFrame(d, 100, 'compare')); assert.ok(starts.every((s, i) => i === 0 || s > starts[i - 1]));
  assert.ok(digitStartFrame('ring-ulnar', 0, 'ulnar') < digitStartFrame('little', 0, 'ulnar'));
});

test('ulnar route: cubital tunnel (behind medial epicondyle) and Guyon canal flagged; ends in little finger; runs proximal→distal', () => {
  const u = NERVE_ROUTES.ulnarMedial;
  assert.ok(u.trunk.find((w) => w.id === 'epicondyle')?.compressionSite);
  assert.ok(u.trunk.find((w) => w.id === 'guyon')?.compressionSite);
  const ys = u.trunk.map((w) => w.y); assert.deepEqual([...ys].sort((a, b) => a - b), ys);
  const last = branchPoints(u, 'digital').pop()!; assert.equal(last.id, 'little');
  assert.ok(!u.branches.flatMap((b) => b.points).some((w) => ['thumb', 'index', 'middle'].includes(w.id)), 'ulnar route never reaches thumb/index/middle');
  assert.ok(!NERVE_ROUTES.medianAnterior.branches.flatMap((b) => b.points).some((w) => w.id === 'little'), 'median route never reaches the little finger');
});

test('hand movement kinds: finger flexion curls toward the palm (downwards in the reference pose), extension is its reverse; neutral hold converges on the wrist line', () => {
  const box = {x: 0, y: 0, w: 100, h: 100};
  const fl = movementGeometry('fingerFlexion', box).paths[0], ex = movementGeometry('fingerExtension', box).paths[0];
  assert.ok(fl[fl.length - 1].y > fl[0].y, 'flexion ends lower than it starts (curling down)');
  assert.ok(ex[ex.length - 1].y < ex[0].y, 'extension ends higher than it starts (opening)');
  const n = movementGeometry('wristNeutralHold', box).paths;
  assert.ok(endTangent(n[0]).y > 0 && endTangent(n[1]).y < 0, 'the two arrows converge on the wrist line');
});

import {cervicalRootsGeometry, PLEXUS_LEVELS} from '../src/lib/fmcCervical';
test('cervical roots: 8 vertebrae C1–T1; only C5–C8 and T1 roots drawn (brachial plexus); roots leave on the arm side; unreviewed schematic', () => {
  const g = cervicalRootsGeometry({x: 500, y: 100, height: 400, armSide: 'left', armEnd: {x: 200, y: 700}});
  assert.deepEqual(g.vertebrae.map((v) => v.name), ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1']);
  assert.deepEqual(g.roots.map((r) => r.level), [...PLEXUS_LEVELS]); assert.equal(g.roots.length, 5);
  for (const r of g.roots) { assert.ok(r.pts[r.pts.length - 1].x < 500, 'left arm side: roots end left of the spine'); assert.ok(r.pts[0].y >= 100 + 400 * 0.5, 'plexus roots exit at C5 or below (lower half of the column)'); }
  const ys = g.roots.map((r) => r.pts[0].y); assert.deepEqual([...ys].sort((a, b) => a - b), ys, 'roots exit top→bottom in order C5…T1');
  assert.equal(g.reviewed, false); assert.equal(g.schematic, true);
  const right = cervicalRootsGeometry({x: 500, y: 100, height: 400, armSide: 'right', armEnd: {x: 800, y: 700}}); assert.ok(right.roots[0].pts[1].x > 500);
});
