/**
 * Schematic cervical spine (posterior view) with the nerve roots that form the brachial plexus. Pure geometry behind FMCCervicalRoots.
 * Anatomy (standard texts, as summarised by NHS inform "Cervical radiculopathy": an irritated nerve in the neck can cause pain, numbness, tingling or weakness in the arm or hand):
 *  - 7 cervical vertebrae C1–C7 then T1. Cervical spinal nerves C1–C8 (C8 exits ABOVE T1); the brachial plexus is formed by the anterior rami of C5–C8 and T1.
 *  - Therefore ROOTS ARE DRAWN FOR C5–C8 AND T1 ONLY (5 roots); no root is labelled and none is singled out as "the affected one" — the graphic never claims a specific level.
 * Schematic/educational teaching geometry; never imaging; a clinician must review before publication (reviewed:false).
 */
export type V2 = {x: number; y: number};
export type CervicalRootsGeometry = {
  vertebrae: {name: string; cx: number; cy: number; w: number; h: number}[];
  cord: V2[];
  /** One entry per brachial-plexus root (C5, C6, C7, C8, T1) for the chosen arm side; points run cord → foramen → towards the plexus bundle. */
  roots: {level: 'C5' | 'C6' | 'C7' | 'C8' | 'T1'; pts: V2[]}[];
  bundle: V2[];
  reviewed: false;
  schematic: true;
};
export const PLEXUS_LEVELS = ['C5', 'C6', 'C7', 'C8', 'T1'] as const;
/** `x,y` = top-centre of C1; `height` = total height of C1…T1; `armSide` = side (on screen) towards which the arm lies; `armEnd` = where the plexus bundle heads (shoulder/arm direction). */
export const cervicalRootsGeometry = (o: {x: number; y: number; height: number; armSide: 'left' | 'right'; armEnd: V2}): CervicalRootsGeometry => {
  const names = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1'];
  const step = o.height / names.length, s = o.armSide === 'left' ? -1 : 1;
  const vertebrae = names.map((name, i) => ({name, cx: o.x, cy: o.y + step * (i + 0.5), w: (i === 0 ? 0.62 : 0.5 + 0.02 * i) * step * 1.35, h: step * 0.7}));
  const cord = [{x: o.x, y: o.y + step * 0.2}, {x: o.x, y: o.y + o.height - step * 0.1}];
  const lvlIdx: Record<string, number> = {C5: 4, C6: 5, C7: 6, C8: 6.55, T1: 7};
  const bundleStart = {x: o.x + s * step * 2.6, y: o.y + o.height * 0.86};
  const roots = PLEXUS_LEVELS.map((level) => {
    const y = o.y + step * (lvlIdx[level] + 0.5);
    return {level, pts: [{x: o.x + s * step * 0.18, y}, {x: o.x + s * step * 0.95, y: y + step * 0.12}, {x: o.x + s * step * 1.7, y: (y + bundleStart.y) / 2 + step * 0.2}, bundleStart]};
  });
  const bundle = [bundleStart, {x: (bundleStart.x + o.armEnd.x) / 2, y: (bundleStart.y + o.armEnd.y) / 2 - step * 0.2}, o.armEnd];
  return {vertebrae, cord, roots, bundle, reviewed: false, schematic: true};
};
