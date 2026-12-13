/**
 * Post-stroke neurological rehabilitation episode — per-scene registration data for the stock footage (clip space 1080×1920 unless stated).
 * Times are SECONDS from the scene start. Tweak here, not in the composition.
 * Footage: Pexels (licence in assets/footage/post-stroke/credits.json). It is stock: NOT FMC staff, patients or premises, and NOT verified stroke patients.
 */
export type ClipSpec = {id: string; at: number; len: number; ss?: number; zoom?: [number, number]; origin?: string; pos?: string; speed?: number};
export const PS = {
  hook: {clips: [{id: '7517378', at: 0, len: 8.2, ss: 0.8, zoom: [1.0, 1.12], origin: '50% 40%'}] as ClipSpec[], title: 0.5},
  brain: {
    footage: {id: '7522215', ss: 3.0, zoom: [1.0, 1.1] as [number, number], origin: '60% 30%'},
    reveal: {at: 2.4, dur: 2.6, ox: 0.5, oy: 0.36},
    touch: {from: [380, 700] as [number, number], to: [540, 760] as [number, number], at: 1.4, end: 3.4},
    motorAt: 5.6, motorFull: 7.0,
    // brain orientation: oblique-left → superior view (front at the top of the screen); motor strip highlighted on the LEFT hemisphere → RIGHT side of the body
    rotFrom: [1.1, 0.4, 0] as [number, number, number], rotTo: [1.45, 0, 0] as [number, number, number], rotAt: [4.4, 8.5] as [number, number],
    cam: [0, 0.2, 9.0] as [number, number, number],
  },
  difficulty: {
    clips: [
      {id: '7517385', at: 0, len: 3.9, ss: 1.5, zoom: [1.0, 1.1], origin: '50% 50%'},
      {id: '32767737', at: 3.5, len: 3.9, ss: 4.2, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '7522220', at: 7.0, len: 4.4, ss: 7.0, zoom: [1.0, 1.1], origin: '50% 55%'},
    ] as ClipSpec[],
    labels: [['ضعف الحركة', 0.9, 3.6], ['صعوبة المشي', 4.3, 7.1], ['اختلال التوازن', 7.8, 10.8]] as [string, number, number][],
  },
  rehab: {
    clips: [
      {id: '7522220', at: 0, len: 4.6, ss: 0.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '32767737', at: 4.2, len: 4.4, ss: 3.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '7522220', at: 8.2, len: 4.4, ss: 10.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '7517378', at: 12.2, len: 5.2, ss: 2.0, zoom: [1.0, 1.1], origin: '50% 55%'},
    ] as ClipSpec[],
    steps: [['الوقوف من الجلوس', 0.8, 4.4], ['المشي بإشراف', 4.9, 8.4], ['التوازن', 8.9, 12.4], ['الذراع واليد', 12.9, 16.6]] as [string, number, number][],
  },
  individual: {
    clips: [
      {id: '7517374', at: 0, len: 5.0, ss: 0.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '7522211', at: 4.6, len: 4.8, ss: 1.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '7517387', at: 9.0, len: 5.4, ss: 0.5, zoom: [1.0, 1.1], origin: '50% 55%'},
    ] as ClipSpec[],
    cards: [['حالة المريض', 1.2], ['القدرات والأهداف', 4.4], ['متابعة وتعديل', 8.4]] as [string, number][],
  },
  progress: {
    clips: [
      {id: '7522211', at: 0, len: 5.4, ss: 6.0, zoom: [1.0, 1.1], origin: '50% 55%'},
      {id: '32767737', at: 5.0, len: 5.6, ss: 6.0, zoom: [1.0, 1.1], origin: '50% 55%'},
    ] as ClipSpec[],
    steps: ['التقييم', 'التدريب', 'المتابعة', 'التقدم'],
    stepAt: [1.0, 2.6, 4.2, 5.8] as number[],
  },
  close: {clip: {id: '7522211', at: 0, len: 6.0, ss: 4.0, zoom: [1.0, 1.08], origin: '50% 45%'} as ClipSpec, outroAt: 5.0},
};
