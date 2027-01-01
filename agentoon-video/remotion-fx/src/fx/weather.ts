/**
 * Weather timeline for Style 5 Class 05 (2026-12-22): the SAME office window goes from overcast rain to a sunny morning.
 * Everything is a pure function of the frame (30 fps). The transformation starts at EXACTLY 20.0 s (frame 600) and finishes at 35.0 s (frame 1050).
 *   rain  : intensity of the falling rain on the glass (1 -> 0 by 30 s)
 *   wet   : beads and sliding drops on the glass (1 -> 0 by about 35.3 s)
 *   day   : sky and light colour (night-overcast -> bright morning)
 *   sun   : sun glow in the sky + warm light patches in the room
 *   warp(f): cloud position with a time-lapse speed ramp (clouds travel about 6x faster in the middle of the change)
 * Used by DubaiSkyline / RainWindow (optional props, default behaviour unchanged for older episodes).
 */
export const WX0 = 600, WX1 = 1050;
const sm = (f: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (f - a) / (b - a))); return t * t * (3 - 2 * t); };
export type Wx = { rain: number; wet: number; day: number; sun: number; light: number; warp: (f: number) => number; dusk?: number; sunY?: number; night?: number };   // dusk/sunY/night (Class 06, 2027-01-01): optional golden-hour to evening sky; absent = unchanged behaviour
export const wxWarp = (f: number) => { const t = Math.min(1, Math.max(0, (f - 620) / 360)); return f + 5 * 360 * (t / 2 - Math.sin(2 * Math.PI * t) / (4 * Math.PI)); };
export const wxAt = (f: number): Wx => ({
  rain: 1 - sm(f, WX0, 900), wet: 1 - sm(f, WX0 + 60, 1060), day: sm(f, WX0, WX1), sun: sm(f, 760, 1050), light: sm(f, 640, 1050), warp: wxWarp,
});
