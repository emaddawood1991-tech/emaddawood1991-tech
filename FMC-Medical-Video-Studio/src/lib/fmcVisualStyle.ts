/**
 * Visual style selection for V8 motion/audio. Both styles share the SAME motion components and audio architecture; only the underlying imagery differs.
 *  - 'realistic'  (DEFAULT): live-action / realistic footage; preserved whenever the reference contains real people.
 *  - 'animated3d' : premium 3D animated look — ONLY when the user explicitly asks for it. Never chosen automatically; cartoon is never auto-selected.
 */
export type VisualStyle = 'realistic' | 'animated3d';
export const DEFAULT_VISUAL_STYLE: VisualStyle = 'realistic';

export type StyleRequest = {requested?: string | null; referenceHasRealPeople?: boolean};
const EXPLICIT_3D = /\b(3d|animated|premium 3d)\b|ثلاثي الأبعاد|رسوم متحركة/i;
const CARTOON = /cartoon|كرتون/i;

/** Resolution rules: explicit request for 3D wins unless the reference has real people AND the request is not explicit; everything else → realistic. */
export const resolveVisualStyle = ({requested, referenceHasRealPeople}: StyleRequest): {style: VisualStyle; reason: string} => {
  const r = (requested ?? '').trim();
  if (!r) return {style: DEFAULT_VISUAL_STYLE, reason: referenceHasRealPeople ? 'default realistic (reference has real people)' : 'default realistic'};
  if (CARTOON.test(r)) return {style: 'realistic', reason: 'cartoon is never auto-selected; premium 3D must be requested as "premium 3D"'};
  if (EXPLICIT_3D.test(r)) return {style: 'animated3d', reason: 'explicit request for premium 3D animated style'};
  return {style: DEFAULT_VISUAL_STYLE, reason: 'request did not ask for 3D → realistic'};
};
