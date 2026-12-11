import { Pose } from "./DawoudRig";

/**
 * Text-derived phoneme (viseme) track. Each line's text is split into letter units (digraphs handled), every unit gets a viseme class and a
 * duration weight (vowels longer), and the units are spread across the line's real audio window [sf, ef]. The loudness envelope only GATES the mouth
 * (silence → closed) and scales its amplitude; the SHAPE comes from the text. This is approximate (not forced alignment of the audio).
 */
export type Vis = "closed" | "fv" | "round" | "wide" | "open" | "small";
const VOW: Record<string, Vis> = { a: "open", e: "wide", i: "wide", o: "round", u: "round", y: "wide" };
export type Unit = { v: Vis; w: number; ch: string; word: number };
export function units(text: string): Unit[] {
  const out: Unit[] = []; const words = text.toLowerCase().replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean);
  words.forEach((wd, wi) => {
    for (let i = 0; i < wd.length; i++) {
      const c = wd[i], n = wd[i + 1];
      if (c === "t" && n === "h") { out.push({ v: "small", w: 1.1, ch: "th", word: wi }); i++; continue; }
      if (c === "s" && n === "h" || c === "c" && n === "h") { out.push({ v: "round", w: 1.1, ch: c + n, word: wi }); i++; continue; }
      if (c === "o" && (n === "o" || n === "u")) { out.push({ v: "round", w: 2.4, ch: c + n, word: wi }); i++; continue; }
      if ((c === "e" && n === "e") || (c === "e" && n === "a")) { out.push({ v: "wide", w: 2.4, ch: c + n, word: wi }); i++; continue; }
      if (VOW[c]) { out.push({ v: VOW[c], w: 2.2, ch: c, word: wi }); continue; }
      if ("mbp".includes(c)) out.push({ v: "closed", w: 1, ch: c, word: wi });
      else if ("fv".includes(c)) out.push({ v: "fv", w: 1, ch: c, word: wi });
      else if ("wq".includes(c)) out.push({ v: "round", w: 1, ch: c, word: wi });
      else out.push({ v: "small", w: 0.85, ch: c, word: wi });
    }
    out.push({ v: "closed", w: 0.55, ch: " ", word: wi }); // tiny word-gap
  });
  return out;
}
export const MOUTH: Record<Vis, { o: number; w: number; t: number }> = {
  closed: { o: 0, w: 0.45, t: 0 }, fv: { o: 0.1, w: 0.55, t: 1 }, round: { o: 0.38, w: 0.1, t: 0 }, wide: { o: 0.22, w: 0.95, t: 0.8 }, open: { o: 0.85, w: 0.6, t: 0.6 }, small: { o: 0.24, w: 0.5, t: 0.3 },
};
/** Frame at which word index `wi` of the text starts inside the line window [sf, ef]. */
export function wordFrame(text: string, sf: number, ef: number, wi: number): number {
  const u = units(text); const tot = u.reduce((a, b) => a + b.w, 0); let acc = 0;
  for (const x of u) { if (x.word === wi) return Math.round(sf + (acc / tot) * (ef - sf)); acc += x.w; }
  return ef;
}
export function wordIndex(text: string, word: string): number { return text.toLowerCase().replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean).indexOf(word.toLowerCase()); }
/** Viseme-driven mouth pose for frame f inside line (text, sf, ef); env gates and scales. Smooth between neighbouring units. */
export function mouthAt(text: string, sf: number, ef: number, f: number, env: number): Partial<Pose> {
  if (f < sf - 1 || f > ef + 1 || env < 0.07) return { mouthOpen: 0, mouthW: 0.45, teeth: 0 };
  const u = units(text); const tot = u.reduce((a, b) => a + b.w, 0); const t = ((f - sf) / Math.max(1, ef - sf)) * tot; let acc = 0, i = 0;
  for (; i < u.length; i++) { if (t < acc + u[i].w) break; acc += u[i].w; }
  const cur = MOUTH[u[Math.min(i, u.length - 1)].v], nxt = MOUTH[u[Math.min(i + 1, u.length - 1)].v]; const k = Math.min(1, Math.max(0, (t - acc) / (u[Math.min(i, u.length - 1)].w || 1)));
  const e = (x: number) => x * x * (3 - 2 * x); const m = e(k);
  const amp = 0.55 + 0.45 * Math.min(1, env * 1.2);
  return { mouthOpen: (cur.o + (nxt.o - cur.o) * m * 0.5) * amp, mouthW: cur.w + (nxt.w - cur.w) * m * 0.5, teeth: cur.t > 0.2 ? 1 : 0 };
}
