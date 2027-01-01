import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, Img } from "remotion";
import type { RainPlate } from "./RainWindow";
import type { Wx } from "./weather";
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

/** wx (optional, Class 05): weather state; day brightens sky, clouds and towers into a sunny morning, sun adds the glow, warp drives a time-lapse cloud drift. Without wx the layer is unchanged. */
export const DubaiSkyline: React.FC<{ plate: RainPlate; enabled?: boolean; children?: React.ReactNode; wx?: Wx }> = ({ plate, enabled = true, children, wx }) => {
  const f = useCurrentFrame(); const [ready, setReady] = useState(false); const [h] = useState(() => delayRender("skyline-mask"));
  useEffect(() => { const im = new Image(); im.onload = () => { setReady(true); continueRender(h); }; im.onerror = () => continueRender(h); im.src = staticFile(plate.mask); }, [plate.mask, h]);
  const cars = React.useMemo(() => Array.from({ length: 22 }, (_, i) => { const r = rng(40 + i); return { ph: r(), v: 0.5 + r() * 1.3, lane: Math.floor(r() * 3), dir: r() < 0.5 ? 1 : -1, red: r() < 0.5 }; }), []);
  if (!enabled || !ready) return null;
  const { box } = plate; const url = `url(${staticFile(plate.mask)})`;
  const k = Math.max(box.w / SKY_W, box.h / SKY_H); const tx = (box.w - SKY_W * k) / 2, ty = box.h - SKY_H * k;
  const dx1 = -f * 0.018, dx2 = -f * 0.03, dx3 = -f * 0.05; const fw = wx ? wx.warp(f) : f; const c1 = (fw * 0.16) % CLOUD_W, c2 = (fw * 0.3) % CLOUD_W;
  const d = wx ? wx.day : 0; const sun = wx ? wx.sun : 0; const dusk = wx?.dusk ?? 0; const sunY = wx?.sunY ?? 0.7;
  const cf = d > 0 ? `brightness(${1 + 3.1 * d}) saturate(${1 - 0.55 * d})` : dusk > 0 ? `sepia(${0.85 * dusk}) saturate(${1 + 1.6 * dusk}) hue-rotate(${-14 * dusk}deg) brightness(${1 + 1.5 * dusk})` : undefined; const tf = (k: number) => (d > 0 ? `brightness(${1 + k * d}) saturate(${1 - 0.3 * d}) hue-rotate(${-16 * d}deg)` : dusk > 0 ? `sepia(${0.55 * dusk}) saturate(${1 + 0.9 * dusk}) hue-rotate(${-10 * dusk}deg) brightness(${1 + 0.32 * k * dusk})` : undefined);
  const mx = (a: number[], b: number[], t: number) => `rgba(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  const img = (n: string, x: number, w: number, extra?: React.CSSProperties) => <Img src={P(n)} style={{ position: "absolute", left: x, top: 0, width: w, height: SKY_H, display: "block", ...extra }} />;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "1080px 1920px", maskSize: "1080px 1920px" }}>
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
          {img("sky", 0, SKY_W)}
          {d > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, opacity: d, background: "linear-gradient(180deg, #4d98e0 0%, #7ab9ee 36%, #b9ddf4 66%, #f1e5c9 90%, #f0d6ad 100%)" }} /> : null}
          {dusk > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, opacity: dusk, background: "linear-gradient(180deg, #2a2a72 0%, #5b3b8c 24%, #b4528a 46%, #ff7a55 68%, #ffb56b 86%, #ffd9a0 100%)" }} /> : null}
          {dusk > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, opacity: dusk, background: `radial-gradient(circle at 72% ${Math.round(sunY * 100)}%, rgba(255,246,214,1) 0, rgba(255,214,140,.95) 2.6%, rgba(255,160,80,.55) 9%, rgba(255,120,70,.25) 24%, rgba(255,120,70,0) 52%)` }} /> : null}
          {sun > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, opacity: sun, background: "radial-gradient(circle at 76% 22%, rgba(255,251,230,.98) 0, rgba(255,240,180,.7) 3.2%, rgba(255,222,150,.32) 12%, rgba(255,214,140,.12) 30%, rgba(255,214,140,0) 52%)" }} /> : null}
          <div style={{ position: "absolute", left: 0, top: 0, width: SKY_W, height: SKY_H, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -c1 - 150, top: 0, width: CLOUD_W * 2, height: SKY_H, filter: cf, opacity: 1 - 0.18 * d }}>{img("cloudsB", 0, CLOUD_W)}{img("cloudsB", CLOUD_W, CLOUD_W)}</div>
            <div style={{ position: "absolute", left: -c2 - 150, top: 0, width: CLOUD_W * 2, height: SKY_H, filter: cf, opacity: 1 - 0.22 * d }}>{img("cloudsA", 0, CLOUD_W)}{img("cloudsA", CLOUD_W, CLOUD_W)}</div>
            {img("far", TOW_X0 + dx1, TOW_W, { filter: tf(0.95), opacity: 1 - 0.25 * d })}
            <div style={{ position: "absolute", left: 0, top: GROUND - 330, width: SKY_W, height: 330, background: d > 0 ? `linear-gradient(180deg, rgba(190,215,238,0), ${mx([217, 167, 127, 0.55], [196, 220, 240, 0.62], d)})` : "linear-gradient(180deg, rgba(201,165,140,0), rgba(217,167,127,.55))" }} />
            {img("mid", TOW_X0 + dx2, TOW_W, { filter: tf(1.5), opacity: 1 - 0.1 * d })}
            <div style={{ position: "absolute", left: 0, top: GROUND - 250, width: SKY_W, height: 250, background: d > 0 ? `linear-gradient(180deg, rgba(150,180,210,0), ${mx([185, 138, 112, 0.42], [196, 218, 238, 0.5], d)})` : "linear-gradient(180deg, rgba(126,111,138,0), rgba(185,138,112,.42))" }} />
            {img("near", TOW_X0 + dx3, TOW_W, { filter: tf(1.9) })}
            {d > 0 ? <div style={{ position: "absolute", left: 0, top: GROUND - 360, width: SKY_W, height: 360, background: `linear-gradient(180deg, rgba(206,228,246,${0.1 * d}), rgba(214,232,246,${0.34 * d}))` }} /> : null}
            {cars.map((c, i) => { const x = (((c.ph * SKY_W + f * c.v * c.dir * 1.4) % (SKY_W + 80)) + SKY_W + 80) % (SKY_W + 80) - 40; return <div key={i} style={{ position: "absolute", left: x, top: GROUND - 7 - c.lane * 4, width: 5, height: 1.6, background: c.red ? "#ff6a52" : "#fff1d6", opacity: 0.7 }} />; })}
            <div style={{ position: "absolute", left: 0, top: GROUND - 6, width: SKY_W, height: 12, background: "#0b0e1c" }} />
          </div></div></div>{children}</div>);
};
