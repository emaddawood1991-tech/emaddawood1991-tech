/**
 * FMC sensory territories (digits only, palmar view) — pure data behind FMCSensoryTerritory.
 * Sources: AAOS OrthoInfo "Carpal Tunnel Syndrome" (median nerve → thumb, index finger, middle finger, thumb-side half of the ring finger) and
 * AAOS OrthoInfo "Cubital Tunnel Syndrome / Ulnar nerve entrapment" (ulnar nerve → little finger and half of the ring finger).
 * The ring finger is split along its long axis; the little finger is NEVER part of the median territory and the thumb/index/middle are NEVER part of the ulnar one.
 * Palm and dorsal skin are deliberately not shaded: palmar/dorsal cutaneous branches and individual variation make a simple palm map misleading.
 * Palmar view of a RIGHT hand, thumb on the viewer's LEFT (standard anatomical atlas view).
 */
export type Digit = 'thumb' | 'index' | 'middle' | 'ring-radial' | 'ring-ulnar' | 'little';
export type SensoryNerve = 'median' | 'ulnar';
export const SENSORY_TERRITORY: Record<SensoryNerve, Digit[]> = {
  median: ['thumb', 'index', 'middle', 'ring-radial'],
  ulnar: ['ring-ulnar', 'little'],
};
export const SENSORY_COLORS: Record<SensoryNerve, string> = {median: '#F4D35E', ulnar: '#B9A3FF'};
export const SENSORY_LABELS: Record<SensoryNerve, string> = {median: 'العصب المتوسط', ulnar: 'العصب الزندي'};
export const DIGIT_AR: Record<Digit, string> = {thumb: 'الإبهام', index: 'السبابة', middle: 'الوسطى', 'ring-radial': 'البنصر (جهة الإبهام)', 'ring-ulnar': 'البنصر (جهة الخنصر)', little: 'الخنصر'};
/** Which nerve(s) supply a digit under the AAOS descriptions (a digit belongs to exactly one nerve here). */
export const nerveOfDigit = (d: Digit): SensoryNerve => (SENSORY_TERRITORY.median.includes(d) ? 'median' : 'ulnar');
/** Draw order: thumb → little finger, so the reveal runs across the hand in a natural direction. */
export const DIGIT_ORDER: Digit[] = ['thumb', 'index', 'middle', 'ring-radial', 'ring-ulnar', 'little'];
/** Frame at which each digit's fill starts, for a given nerve mode (digits of the other nerve start later in 'compare'). */
export const digitStartFrame = (d: Digit, from: number, mode: SensoryNerve | 'compare', gap = 7): number => {
  const mine = mode === 'compare' ? true : nerveOfDigit(d) === mode;
  const idx = DIGIT_ORDER.filter((x) => (mode === 'compare' ? true : nerveOfDigit(x) === mode)).indexOf(d);
  return mine ? from + 10 + idx * gap : Infinity;
};
