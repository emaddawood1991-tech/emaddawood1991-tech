import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, Img } from "remotion";
import type { RainPlate } from "./RainWindow";
import { SKY_W, SKY_H, TOW_X0, TOW_W, CLOUD_W } from "./DubaiSkylineArt";

/**
 * DubaiSkyline: reusable environmental layer for the approved Style 1 office window (added with Episode 43, 2026-12-11).
 * A stylised, layered, rainy-evening Downtown Dubai skyline (Burj Khalifa-style landmark), pre-rendered ONCE to transparent PNG layers
 * (public/fx/dubai-skyline/*.png from DubaiSkylineArt via scripts/render_dubai_skyline.sh) and moved per frame: two drifting cloud banks, three
 * parallax tower layers, haze bands and distant traffic streaks. Clipped to the same per-plate window-glass alpha mask that RainWindow uses, so
 * frame bars, chair, monitor and lamp stay in front and nothing enters the interior. ILLUSTRATIVE, not a surveyed model. Deterministic.
 * Mount AFTER the plate image and BEFORE RainWindow.
 */
const GROUND = 690;
const rng = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const P = (n: string) => staticFile(`fx/dubai-skyline/${n}.png`);

export const DubaiSkyline: React.FC<{ plate: RainPlate; enabled?: boolean; children?: React.ReactNode }> = ({ plate, enabled = true, children }) => {
  const f = useCurrentFrame(); const [ready, setReady] = useState(false); const [h] = useState(() => delayRender("skyline-mask"));
  useEffect(() => { const im = new Image(); im.onload = () => { setReady(true); continueRender(h); }; im.onerror = () => continueRender(h); im.src = staticFile(plate.mask); }, [plate.mask, h]);
  const cars = React.useMemo(() => Array.from({ length: 22 }, (_, i) => { const r = rng(40 + i); return { ph: r(), v: 0.5 + r() * 1.3, lane: Math.floor(r() * 3), dir: r() < 0.5 ? 1 : -1, red: r() < 0.5 }; }), []);
  if (!enabled || !ready) return null;
  const { box } = plate; const url = `url(${staticFile(plate.mask)})`;
  const k = Math.max(box.w / SKY_W, box.h / SKY_H); const tx = (box.w - SKY_W * k) / 2, ty = box.h - SKY_H * k;
  const dx1 = -f * 0.018, dx2 = -f * 0.03, dx3 = -f * 0.05; const c1 = (f * 0.16) % CLOUD_W, c2 = (f * 0.3) % CLOUD_W;
  const img = (n: string, x: number, w: number, extra?: React.CSSProperties) => <Img src={P(n)} style={{ position: "absolute", left: x, top: 0, width: w, height: SKY_H, display: "block", ...extra }} />;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "1080px 1920px", maskSize: "1080px 1920px" }}>
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
          {img("sky", 0, SKY_W)}
          <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -c1 - 150, top: 0, width: CLOUD_W * 2, height: SKY_H }}>{img("cloudsB", 0, CLOUD_W)}{img("cloudsB", CLOUD_W, CLOUD_W)}</div>
            <div style={{ position: "absolute", left: -c2 - 150, top: 0, width: CLOUD_W * 2, height: SKY_H }}>{img("cloudsA", 0, CLOUD_W)}{img("cloudsA", CLOUD_W, CLOUD_W)}</div>
            {img("far", TOW_X0 + dx1, TOW_W)}
            <div style={{ position: "absolute", left: 0, top: GROUND - 330, width: SKY_W, height: 330, background: "linear-gradient(180deg, rgba(201,165,140,0), rgba(217,167,127,.55))" }} />
            {img("mid", TOW_X0 + dx2, TOW_W)}
            <div style={{ position: "absolute", left: 0, top: GROUND - 250, width: SKY_W, height: 250, background: "linear-gradient(180deg, rgba(126,111,138,0), rgba(185,138,112,.42))" }} />
            {img("near", TOW_X0 + dx3, TOW_W)}
            {cars.map((c, i) => { const x = (((c.ph * SKY_W + f * c.v * c.dir * 1.4) % (SKY_W + 80)) + SKY_W + 80) % (SKY_W + 80) - 40; return <div key={i} style={{ position: "absolute", left: x, top: GROUND - 7 - c.lane * 4, width: 5, height: 1.6, background: c.red ? "#ff6a52" : "#fff1d6", opacity: 0.7 }} />; })}
            <div style={{ position: "absolute", left: 0, top: GROUND - 6, width: SKY_W, height: 12, background: "#0b0e1c" }} />
          </div></div></div>{children}</div>);
};
