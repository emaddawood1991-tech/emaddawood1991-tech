/**
 * FMC MOTION — pure, frame-driven helpers behind src/components/fmc-motion and fmc-effects.
 *
 * Every function maps (frame, parameters) → a value. Nothing reads the wall clock, `Date`, `Math.random` or CSS transitions, so a frame renders
 * identically in Studio, in a still and in a full render (deterministic), and everything is unit-testable (tests/fmc-motion.test.ts).
 * Arabic: words are never split into letters (shaping is preserved); text is only ever split on whitespace.
 */

// ─────────────────────────────── easing / timing ───────────────────────────────
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export type EaseName = 'linear' | 'inOutCubic' | 'outCubic' | 'inOutQuint' | 'smooth';
export const EASE: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  smooth: (t) => t * t * (3 - 2 * t),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutQuint: (t) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2),
};
/** 0→1 progress of `frame` through [from, from+dur], eased. */
export const progress = (frame: number, from: number, dur: number, ease: EaseName = 'inOutCubic') => EASE[ease](clamp01((frame - from) / Math.max(1, dur)));
/** Window opacity: fades in over `fin` frames after `from`, fades out over `fout` frames before `to`. */
export const windowOpacity = (frame: number, from: number, to: number, fin = 12, fout = 12) => Math.min(progress(frame, from, fin, 'smooth'), 1 - progress(frame, to - fout, fout, 'smooth'));

// ─────────────────────────────── Arabic text ───────────────────────────────
/** Whitespace split only — a word is never broken into letters. */
export const splitArabicWords = (text: string) => text.split(/\s+/).filter(Boolean);
/** Comparison key for keyword matching: removes diacritics, tatweel and punctuation, unifies hamza/alef forms. */
export const normalizeWord = (w: string) => w.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/[،؛؟.,:;!?"“”«»()\-–—…]/g, '').trim();
/** Marks which words belong to a keyword/phrase list (phrases may span several words). */
export const markKeywords = (words: string[], keywords: string[]): boolean[] => {
  const key = words.map(normalizeWord);
  const hit = new Array(words.length).fill(false);
  for (const k of keywords) {
    const kw = splitArabicWords(k).map(normalizeWord);
    if (!kw.length) continue;
    for (let i = 0; i + kw.length <= key.length; i++) if (kw.every((w, j) => key[i + j] === w)) for (let j = 0; j < kw.length; j++) hit[i + j] = true;
  }
  return hit;
};
const AR_INDIC = '٠١٢٣٤٥٦٧٨٩';
export const toArabicIndic = (s: string) => s.replace(/[0-9]/g, (d) => AR_INDIC[+d]).replace(/\./g, '٫');
export const formatNumber = (v: number, o: {decimals?: number; arabicIndic?: boolean; suffix?: string} = {}) => {
  const s = v.toFixed(o.decimals ?? 0);
  return (o.arabicIndic ? toArabicIndic(s) : s) + (o.suffix ?? '');
};
/** Count-up value for number reveals (eased, lands exactly on the target). */
export const countUpValue = (frame: number, from: number, dur: number, target: number) => target * progress(frame, from, dur, 'outCubic');

// ─────────────────────────────── subtitles ───────────────────────────────
export type SubtitleCue = {text: string; startFrame: number; endFrame: number; timing: 'estimated' | 'word-timed'};
/**
 * Splits narration into phrase cues. Break points: Arabic/Latin sentence punctuation, then a maximum of `maxWords` words per cue.
 * Time is shared in proportion to character count — this is an ESTIMATE (timing: 'estimated') unless real word timings are supplied by the caller.
 */
export const buildSubtitleCues = (text: string, startFrame: number, durationFrames: number, opts: {maxWords?: number; gapFrames?: number} = {}): SubtitleCue[] => {
  const maxWords = opts.maxWords ?? 7, gap = opts.gapFrames ?? 2;
  const phrases: string[] = [];
  for (const part of text.split(/(?<=[.؟?!،,؛;:])\s+/)) {
    const w = splitArabicWords(part);
    if (!w.length) continue;
    const chunks = Math.ceil(w.length / maxWords), size = Math.ceil(w.length / chunks);
    for (let i = 0; i < w.length; i += size) phrases.push(w.slice(i, i + size).join(' '));
  }
  const total = phrases.reduce((s, t) => s + t.length, 0) || 1;
  let cursor = startFrame;
  return phrases.map((t, i) => {
    const len = Math.max(8, Math.round((t.length / total) * durationFrames));
    const cue = {text: t, startFrame: cursor, endFrame: Math.min(startFrame + durationFrames, cursor + len - (i === phrases.length - 1 ? 0 : gap)), timing: 'estimated' as const};
    cursor += len;
    return cue;
  });
};
export const activeCue = (cues: SubtitleCue[], frame: number) => cues.find((c) => frame >= c.startFrame && frame < c.endFrame) ?? null;

// ─────────────────────────────── chapters (real scene timing) ───────────────────────────────
export type Chapter = {id: string; num: string; label: string; from: number; to: number};
export type ChapterSpec = {id: string; label: string; sceneIds: string[]};
/** Chapters from the real narration-driven timeline: a chapter starts at its first scene and ends at the start of the next chapter (or at its last scene's end). */
export const chaptersFromTimeline = (specs: ChapterSpec[], timeline: Array<{id: string; from: number; duration: number}>): Chapter[] => {
  const byId = new Map(timeline.map((t) => [t.id, t]));
  const raw = specs.map((s) => {
    const sc = s.sceneIds.map((id) => byId.get(id));
    if (!sc.length || sc.some((x) => !x)) throw new Error(`chaptersFromTimeline: chapter "${s.id}" references a scene missing from the timeline (${s.sceneIds.join(', ')})`);
    const a = Math.min(...sc.map((x) => x!.from)), b = Math.max(...sc.map((x) => x!.from + x!.duration));
    return {id: s.id, label: s.label, from: a, to: b};
  });
  raw.sort((x, y) => x.from - y.from);
  return raw.map((c, i) => ({id: c.id, num: String(i + 1).padStart(2, '0'), label: c.label, from: c.from, to: i < raw.length - 1 ? Math.max(c.from + 1, raw[i + 1].from) : c.to}));
};
export type Rect = {x: number; y: number; w: number; h: number};
export const rectsOverlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** Chooses where the slim chapter indicator may sit without covering protected content (anatomy, patient, exercise, captions). */
export const layoutTimelineBand = (width: number, height: number, safe: {top: number; bottom: number; left: number; right: number}, avoid: Rect[] = [], bandH = 74): {where: 'bottom' | 'top' | 'hidden'; rect: Rect | null} => {
  const bottom: Rect = {x: safe.left, y: height - safe.bottom + 14, w: width - safe.left - safe.right, h: bandH};
  const top: Rect = {x: safe.left, y: safe.top + 8, w: width - safe.left - safe.right, h: bandH};
  if (!avoid.some((r) => rectsOverlap(bottom, r))) return {where: 'bottom', rect: bottom};
  if (!avoid.some((r) => rectsOverlap(top, r))) return {where: 'top', rect: top};
  return {where: 'hidden', rect: null};
};

// ─────────────────────────────── movement arrows ───────────────────────────────
export type Pt = {x: number; y: number};
export type MovementKind =
  | 'neckRotation' | 'neckLateralFlexion' | 'neckFlexion' | 'neckExtension' | 'chinTuck'
  | 'shoulderElevation' | 'shoulderExternalRotation' | 'scapularRetraction'
  | 'kneeExtension' | 'kneeFlexion' | 'spineFlexion' | 'spineExtension' | 'muscleStretch' | 'nerveGlide' | 'sportsLunge'
  | 'fingerFlexion' | 'fingerExtension' | 'wristNeutralHold';
export type Facing = 'left' | 'right';
export type MovementGeometry = {kind: MovementKind; shape: 'line' | 'arc' | 'pair'; paths: Pt[][]; label: string; direction: string};
/** Unit-box (0..1) paths in a reference pose where the subject FACES RIGHT in profile views (x → anterior). `mirror` flips for a subject facing left. */
const UNIT: Record<MovementKind, {shape: 'line' | 'arc' | 'pair'; paths: Pt[][]; label: string; direction: string}> = {
  chinTuck: {shape: 'line', paths: [[{x: 0.85, y: 0.5}, {x: 0.15, y: 0.5}]], label: 'سحب الذقن للخلف', direction: 'posterior (horizontal, backwards)'},
  neckRotation: {shape: 'arc', paths: [arc(0.5, 0.58, 0.42, 0.14, 200, 340)], label: 'تدوير الرأس', direction: 'transverse-plane rotation (arc over the head)'},
  neckLateralFlexion: {shape: 'arc', paths: [arc(0.5, 1.05, 0.5, 0.5, 235, 305)], label: 'إمالة الرأس جانبًا', direction: 'frontal-plane tilt towards the shoulder'},
  neckFlexion: {shape: 'arc', paths: [arc(0.2, 0.5, 0.45, 0.45, -50, 50)], label: 'ثني الرقبة للأمام', direction: 'sagittal flexion (chin towards chest)'},
  neckExtension: {shape: 'arc', paths: [arc(0.2, 0.5, 0.45, 0.45, 50, -50)], label: 'مد الرقبة للخلف', direction: 'sagittal extension (face upwards)'},
  shoulderElevation: {shape: 'arc', paths: [arc(0.3, 0.9, 0.6, 0.85, 5, -85)], label: 'رفع الذراع', direction: 'arm raised in an arc above shoulder height'},
  shoulderExternalRotation: {shape: 'arc', paths: [arc(0.5, 0.5, 0.45, 0.45, 180, 280)], label: 'تدوير الكتف للخارج', direction: 'external (lateral) rotation of the humerus'},
  scapularRetraction: {shape: 'pair', paths: [[{x: 0.1, y: 0.5}, {x: 0.42, y: 0.5}], [{x: 0.9, y: 0.5}, {x: 0.58, y: 0.5}]], label: 'تقريب لوحي الكتف', direction: 'medial — both arrows converge on the spine'},
  kneeExtension: {shape: 'arc', paths: [arc(0.15, 0.2, 0.7, 0.7, 70, 0)], label: 'فرد الركبة', direction: 'lower leg swings forward/up to straight'},
  kneeFlexion: {shape: 'arc', paths: [arc(0.15, 0.2, 0.7, 0.7, 0, 70)], label: 'ثني الركبة', direction: 'lower leg swings back/down'},
  spineFlexion: {shape: 'arc', paths: [arc(0.9, 0.5, 0.55, 0.45, 40, 140)], label: 'تقويس الظهر للأعلى', direction: 'sagittal flexion (spine rounds upwards)'},
  spineExtension: {shape: 'arc', paths: [arc(0.9, 0.5, 0.55, 0.45, -40, -140)], label: 'مد الظهر بلطف', direction: 'sagittal extension (spine sags / chest lifts)'},
  muscleStretch: {shape: 'pair', paths: [[{x: 0.5, y: 0.45}, {x: 0.5, y: 0.05}], [{x: 0.5, y: 0.55}, {x: 0.5, y: 0.95}]], label: 'إطالة العضلة', direction: 'two ends move apart along the muscle'},
  nerveGlide: {shape: 'line', paths: [[{x: 0.1, y: 0.5}, {x: 0.9, y: 0.5}], [{x: 0.9, y: 0.5}, {x: 0.1, y: 0.5}]], label: 'انزلاق العصب', direction: 'gentle back-and-forth gliding along the nerve path'},
  fingerFlexion: {shape: 'arc', paths: [arc(0.15, 0.1, 0.7, 0.75, -15, 75)], label: 'ثني الأصابع بلطف', direction: 'fingers curl towards the palm (flexion)'},
  fingerExtension: {shape: 'arc', paths: [arc(0.15, 0.1, 0.7, 0.75, 75, -15)], label: 'فرد الأصابع بلطف', direction: 'fingers open out from the palm (extension)'},
  wristNeutralHold: {shape: 'pair', paths: [[{x: 0.5, y: 0.02}, {x: 0.5, y: 0.38}], [{x: 0.5, y: 0.98}, {x: 0.5, y: 0.62}]], label: 'الرسغ في وضع مستقيم', direction: 'two arrows converge on the wrist line — hold it straight (neutral)'},
  sportsLunge: {shape: 'line', paths: [[{x: 0.15, y: 0.7}, {x: 0.85, y: 0.7}]], label: 'خطوة للأمام', direction: 'forward step'},
};
/** Points along an elliptical arc (degrees, screen coordinates: 0° = +x, angles grow clockwise because y points down). */
function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): Pt[] {
  return Array.from({length: n + 1}, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return {x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a)};
  });
}
export const MOVEMENT_KINDS = Object.keys(UNIT) as MovementKind[];
/** Geometry placed in a box. `facing:'left'` mirrors the reference (face-right) pose; `rotateDeg` rotates around the box centre. */
export const movementGeometry = (kind: MovementKind, box: Rect, o: {facing?: Facing; rotateDeg?: number} = {}): MovementGeometry => {
  const u = UNIT[kind], mirror = o.facing === 'left', rot = ((o.rotateDeg ?? 0) * Math.PI) / 180;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const place = (q: Pt): Pt => {
    const x = (mirror ? 1 - q.x : q.x) * box.w + box.x, y = q.y * box.h + box.y;
    const dx = x - cx, dy = y - cy;
    return {x: cx + dx * Math.cos(rot) - dy * Math.sin(rot), y: cy + dx * Math.sin(rot) + dy * Math.cos(rot)};
  };
  return {kind, shape: u.shape, paths: u.paths.map((p) => p.map(place)), label: u.label, direction: u.direction};
};
/** Unit tangent at the END of a path (arrow head direction). */
export const endTangent = (path: Pt[]) => {
  const a = path[path.length - 2], b = path[path.length - 1];
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  return {x: dx / l, y: dy / l};
};
export const pathLength = (path: Pt[]) => path.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - path[i].x, p.y - path[i].y), 0);
/** Point at fraction t (0..1) along a polyline. */
export const pointAlong = (path: Pt[], t: number): Pt => {
  const L = pathLength(path) * clamp01(t);
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const seg = Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (acc + seg >= L || i === path.length - 1) { const k = seg ? (L - acc) / seg : 0; return {x: path[i - 1].x + (path[i].x - path[i - 1].x) * k, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k}; }
    acc += seg;
  }
  return path[path.length - 1];
};
/** Arrow animation state: draw-on, hold, then a faint return trip (the "return to start" of an exercise). Loops every `period` frames. */
export const arrowCycle = (frame: number, from: number, period = 90) => {
  const t = ((frame - from) % period + period) % period / period;
  return {draw: EASE.inOutCubic(clamp01(t / 0.55)), hold: t >= 0.55 && t < 0.8 ? 1 : 0, ret: t >= 0.8 ? EASE.smooth(clamp01((t - 0.8) / 0.2)) : 0, phase: t};
};

// ─────────────────────────────── comparison ───────────────────────────────
export const COMPARISON_FORBIDDEN = [/قبل/, /بعد/, /نتيجة مضمونة/, /تضمن/, /before/i, /after/i, /guarantee/i, /cure/i];
/** Educational comparisons only — labels must not read as before/after treatment results or guarantees. Returns the offending labels. */
export const validateComparisonLabels = (labels: string[]) => labels.filter((l) => COMPARISON_FORBIDDEN.some((r) => r.test(l)));
/** Divider position (0..1 of the width): eases from `start` to `end` over `dur` frames (a slow reveal wipe between the two compared states). */
export const wipePosition = (frame: number, from: number, dur: number, start = 0.5, end = 0.5) => start + (end - start) * EASE.smooth(clamp01((frame - from) / Math.max(1, dur)));

// ─────────────────────────────── pain map / tracking ───────────────────────────────
export type TrackKey = [tSec: number, x: number, y: number];
/** Smooth (Catmull-Rom) interpolation of hand-keyed positions at time t (seconds). Clamped before the first / after the last key. */
export const trackAt = (keys: TrackKey[], tSec: number): Pt => {
  if (!keys.length) return {x: 0, y: 0};
  if (tSec <= keys[0][0]) return {x: keys[0][1], y: keys[0][2]};
  const last = keys[keys.length - 1];
  if (tSec >= last[0]) return {x: last[1], y: last[2]};
  let i = 1; while (keys[i][0] < tSec) i++;
  const p0 = keys[Math.max(0, i - 2)], p1 = keys[i - 1], p2 = keys[i], p3 = keys[Math.min(keys.length - 1, i + 1)];
  const u = (tSec - p1[0]) / (p2[0] - p1[0]), u2 = u * u, u3 = u2 * u;
  const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
  return {x: cr(p0[1], p1[1], p2[1], p3[1]), y: cr(p0[2], p1[2], p2[2], p3[2])};
};
export type PainIntensity = 'mild' | 'moderate' | 'marked';
/** Controlled red/orange; the centre opacity is capped so the overlay never reads as a glow or as diagnostic imaging. */
export const PAIN_STYLE: Record<PainIntensity, {color: string; edge: string; maxOpacity: number}> = {
  mild: {color: '#F59A3C', edge: '#F59A3C', maxOpacity: 0.5},
  moderate: {color: '#F0742F', edge: '#F2622D', maxOpacity: 0.58},
  marked: {color: '#E5483A', edge: '#E5483A', maxOpacity: 0.62},
};
export const PAIN_MAX_OPACITY = 0.62;
export const painPulse = (frame: number, from: number) => 1 + 0.05 * Math.sin((frame - from) / 9);

// ─────────────────────────────── clinical zoom / anatomy reveal / power touch ───────────────────────────────
export type ZoomStage = {at: number; cx: number; cy: number; scale: number; anatomy: number};
/** Camera state between stages (cx,cy in 0..1 of the frame, scale ≥ 1, anatomy layer opacity 0..1) with eased transitions between consecutive stages. */
export const clinicalZoomAt = (stages: ZoomStage[], frame: number, ease: EaseName = 'inOutCubic') => {
  if (frame <= stages[0].at) return {...stages[0]};
  for (let i = 1; i < stages.length; i++) {
    const a = stages[i - 1], b = stages[i];
    if (frame <= b.at) {
      const t = EASE[ease](clamp01((frame - a.at) / Math.max(1, b.at - a.at)));
      const lerp = (x: number, y: number) => x + (y - x) * t;
      // log-space scale interpolation keeps the apparent zoom speed constant
      return {at: frame, cx: lerp(a.cx, b.cx), cy: lerp(a.cy, b.cy), scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale))), anatomy: lerp(a.anatomy, b.anatomy)};
    }
  }
  return {...stages[stages.length - 1]};
};
/** Footage → anatomy: slow push-in while a soft diagonal wipe (no flash) hands over to the anatomical layer; the footage dims a little, never to black. */
export const anatomyRevealAt = (frame: number, from: number, dur: number) => {
  const t = clamp01((frame - from) / Math.max(1, dur));
  const e = EASE.inOutCubic(t);
  return {zoom: 1 + 0.22 * e, wipe: EASE.smooth(clamp01((t - 0.15) / 0.6)), anatomyOpacity: EASE.smooth(clamp01((t - 0.2) / 0.55)), footageOpacity: 1 - 0.55 * EASE.smooth(clamp01((t - 0.3) / 0.5)), footageBlurPx: 4 * EASE.smooth(clamp01((t - 0.35) / 0.5))};
};
/** FMC Power Touch: a turquoise line draws along a path, a soft halo rises at the anchor, then the anatomy is revealed through an expanding soft mask. */
export const powerTouchAt = (frame: number, from: number, to: number) => {
  const dur = Math.max(1, to - from);
  return {stroke: EASE.inOutCubic(clamp01((frame - from) / (dur * 0.45))), halo: EASE.smooth(clamp01((frame - from) / (dur * 0.3))) * (1 - EASE.smooth(clamp01((frame - (to - 14)) / 14))), reveal: EASE.inOutCubic(clamp01((frame - from - dur * 0.35) / (dur * 0.45))), fade: windowOpacity(frame, from, to, 10, 14)};
};
