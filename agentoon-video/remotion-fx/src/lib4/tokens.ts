/** Agentoon V4 shared tokens. Navy/gold/ivory/green/red/lime come from the Figma file "Agentoon V4 Showcase Components" (v4HThCv1RZhjr64D45hrUu). */
export const T = {
  navy: "#101820", graphite: "#171A20", gold: "#C6A66B", ivory: "#EAE5DA", green: "#36B879", red: "#D74343", lime: "#B6F24A", amber: "#FFB23E", cyan: "#35F2FF", orange: "#D97757",
  sans: 'Inter, "DejaVu Sans", Arial, sans-serif', mono: '"DejaVu Sans Mono", "JetBrains Mono", ui-monospace, Menlo, monospace',
};
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const eo3 = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const eio3 = (t: number) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
/** progress 0..1 of frame f between a and b (eased) */
export const prog = (f: number, a: number, b: number, e: (t: number) => number = eo3) => e(clamp01((f - a) / Math.max(1, b - a)));
