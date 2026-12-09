import React from "react";
import { staticFile } from "remotion";
import TL from "../../public/data/ep39-timeline.json";
export const FPS = 30;
export const C = { cream: "#F6F1E7", cream2: "#EFE7D6", ink: "#111318", red: "#E5484D", green: "#1B9B54", orange: "#F28C28", soil: "#D9C4A3", soil2: "#C7AC84", root: "#6B4426", rootL: "#9A6A3F", blue: "#2F6FD6", white: "#FFFFFF", grey: "#B5ADA0" };
export const sans = "Inter, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif"; export const serif = "Georgia, 'Times New Roman', serif"; export const mono = "'SF Mono', Menlo, Consolas, monospace";
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const E = (x: number) => { const t = clamp(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };     // easeInOutCubic
export const EO = (x: number) => 1 - Math.pow(1 - clamp(x), 3);                                                                // easeOutCubic
export const pr = (f: number, a: number, b: number) => E((f - a) / Math.max(1, b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const sec = (s: number) => Math.round(s * FPS);
export type Line = { id: string; scene: string; sf: number; ef: number }; export type Word = { w: string; line: string; s: number; e: number };
export const LINES = TL.lines as Line[]; export const WORDS = TL.words as Word[]; export const FRAMES = TL.frames as number;
export const LN = (id: string) => LINES.find((l) => l.id === id)!;
/** frame of the n-th word of a line (anchors animation to the narration, so a new voice only re-times the timeline JSON) */
export const WA = (id: string, n: number) => WORDS.filter((w) => w.line === id)[n]?.s ?? LN(id).sf;
/** frame of the first word of a line matching `word` (case-insensitive, punctuation ignored) */
export const WF = (id: string, word: string) => { const k = WORDS.filter((w) => w.line === id).find((w) => w.w.toLowerCase().replace(/[^a-z0-9']/g, "") === word.toLowerCase()); return k ? k.s : LN(id).sf; };
export const SCENES = ["hook", "eco", "apple", "bing", "yelp", "bbb", "nap", "cta"] as const; export type SceneId = (typeof SCENES)[number];
export const SC = (s: SceneId) => { const ls = LINES.filter((l) => l.scene === s); return { a: ls[0].sf - 4, b: ls[ls.length - 1].ef }; };
export const sceneAt = (f: number): SceneId => { let cur: SceneId = "hook"; for (const s of SCENES) if (f >= SC(s).a) cur = s; return cur; };
export const logo = (n: "google" | "apple" | "yelp") => staticFile(`ep39/${n}.svg`);
export const Tag: React.FC<{ text: string; x: number; y: number; c?: string; dark?: boolean }> = ({ text, x, y, c = C.ink, dark }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontSize: 22, letterSpacing: 1.5, color: dark ? "#fff" : c, opacity: 0.8, textTransform: "uppercase" }}>{text}</div>);
