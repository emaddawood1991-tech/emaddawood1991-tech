/**
 * Hand pain & numbness episode — hand-keyed registration data for the stock footage (1080×1920 clip space unless stated).
 * Every number was read off annotated frames of the actual clip (grid overlays), then verified on rendered stills. Tweak here, not in the composition.
 */
export const HN = {
  hook: {ss: 0.8, focus: [0.45, 0.42] as [number, number], radius: 120, pain: [[0, 400, 1050], [3, 400, 1060], [4.4, 415, 1000], [6, 450, 930]] as [number, number, number][]},
  median: {
    ss: 0, reveal: [0.66, 0.51] as [number, number], touch: [690, 980, 540, 985] as [number, number, number, number],
    labelsX: [430, 1010] as [number, number], axial: [72, 1010, 400] as [number, number, number], card: [40, 560, 380] as [number, number, number],
    skinFade: [40, 110] as [number, number], compression: [120, 165] as [number, number], sensory: [176] as [number],
  },
  ulnar: {
    ss: 0, origin: '45% 78%', pos: '50% 50%', card: [150, 640, 540, 400] as [number, number, number, number],
    anchors: {
      plexus: {x: 1250, y: 1150}, axilla: {x: 1180, y: 1250}, arm: {x: 1060, y: 1480}, epicondyle: {x: 505, y: 1512}, forearm: {x: 478, y: 1100}, guyon: {x: 485, y: 790},
      hypothenar: {x: 505, y: 720}, ring: {x: 535, y: 660}, little: {x: 505, y: 620},
    },
  },
  neck: {ss: 0.2, origin: '50% 45%', overlay: [560, 1000, 1.0] as [number, number, number], roots: {x: 510, y: 860, height: 330, armEnd: {x: 240, y: 1420}}, label: {x: 790, y: 880}},
  assess: {ss1: 3.5, ss2: 0, cards: [70, 118, 170] as [number, number, number], cardTop: 420},
  rehab: {ssA: 0.3, boxA: {x: 130, y: 820, w: 260, h: 300}, ssB: 0.5, boxB: {x: 120, y: 850, w: 480, h: 380}, ssC: 1.0, ssD: 0, posD: '50% 50%', ssE: 9.5},
  close: {ss: 3.0},
};
