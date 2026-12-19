import React, { createContext, useContext, useId } from "react";

/** PERMANENT CHARACTER OUTLINE (added 2026-12-19): a thin, soft light-gold outline around the silhouette of BOTH characters
 *  (Agentoon robot + Dawoud) so they separate from any background. It is an SVG filter applied to the character's own render group
 *  (dilate of the rendered alpha -> flood -> merge beneath), so it follows every pose, walk, turn and gesture exactly: it is
 *  computed from the live geometry, never a static border. Colours/proportions of the characters are not changed.
 *  Dark background  -> soft light gold.  Light background -> a slightly darker warm outline.  */
export type OutlineMode = "dark" | "light";
export const OUTLINE_COLOR: Record<OutlineMode, string> = { dark: "#F2D58C", light: "#6E5320" };
export const OUTLINE_PX = 2.2; // screen pixels at 1080x1920 (thin, refined)

type Ctx = { on: boolean; mode: OutlineMode };
const OutlineCtx = createContext<Ctx>({ on: true, mode: "dark" });
/** Wrap a composition/scene on a LIGHT background with <CharacterOutline mode="light"> (default is "dark"). `on={false}` disables it. */
export const CharacterOutline: React.FC<{ mode?: OutlineMode; on?: boolean; children: React.ReactNode }> = ({ mode = "dark", on = true, children }) => (
  <OutlineCtx.Provider value={{ on, mode }}>{children}</OutlineCtx.Provider>
);
/** Resolve the effective setting from a component prop (`true | false | "dark" | "light"`) and the context. */
export const useOutlineSetting = (prop?: boolean | OutlineMode): Ctx => {
  const c = useContext(OutlineCtx);
  if (prop === false) return { on: false, mode: c.mode };
  if (prop === "dark" || prop === "light") return { on: true, mode: prop };
  return c;
};

/** <filter> definition. `r` = outline radius in the SVG's own user units. Round corners via blur + alpha threshold. */
export const OutlineFilter: React.FC<{ id: string; r: number; color: string }> = ({ id, r, color }) => (
  <filter id={id} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
    <feGaussianBlur in="d" stdDeviation={r * 0.35} result="b" />
    <feComponentTransfer in="b" result="s"><feFuncA type="linear" slope="3.2" intercept="-0.45" /></feComponentTransfer>
    <feFlood floodColor={color} floodOpacity="0.95" result="c" />
    <feComposite in="c" in2="s" operator="in" result="o" />
    <feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
);

/** Hook for the rigs: returns {defs, filterAttr} (both undefined when the outline is off). `unitsPerPx` = viewBox units per screen pixel. */
export const useCharacterOutline = (prop: boolean | OutlineMode | undefined, unitsPerPx: number, px = OUTLINE_PX) => {
  const s = useOutlineSetting(prop); const id = "ol" + useId().replace(/:/g, "");
  if (!s.on) return { defs: null as React.ReactNode, filter: undefined as string | undefined };
  const r = Math.max(0.6, px * unitsPerPx);
  return { defs: <defs><OutlineFilter id={id} r={r} color={OUTLINE_COLOR[s.mode]} /></defs>, filter: `url(#${id})` };
};
