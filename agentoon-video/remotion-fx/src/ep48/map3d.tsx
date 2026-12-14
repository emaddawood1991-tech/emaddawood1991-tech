import React from "react";
import ISL from "../../public/data/osm_islands.json";
import TW from "../../public/data/osm_towers.json";

/**
 * STYLE 4 · reusable "Satellite to Reality" map layer (CSS-3D + SVG, deterministic).
 * REAL DATA: island outlines and tower positions/heights are © OpenStreetMap contributors (ODbL). Footprints are ESTIMATED squares; heights are
 * the OSM `height` tags drawn with a stated vertical exaggeration. Nothing here is scraped from Google Maps/Earth.
 */
export const LAT0 = 24.5, LON0 = 54.41;
export const MX = (lon: number) => (lon - LON0) * 101000; // metres east (cos 24.5 deg * 111 km)
export const MY = (lat: number) => -(lat - LAT0) * 111000; // metres south (screen y grows down)
export type Cam = { cx: number; cy: number; z: number; tilt: number; rot: number };
export const P_DIST = 2200; // CSS perspective distance (px)
export const CY_SCREEN = 880; // screen y of the camera focus point

/** screen position of a map point (metres) at height h (metres, already exaggerated) */
export const proj = (cam: Cam, x: number, y: number, h = 0): [number, number, number] => {
  const dx = (x - cam.cx) * cam.z, dy = (y - cam.cy) * cam.z, dz = h * cam.z;
  const r = (cam.rot * Math.PI) / 180, t = (cam.tilt * Math.PI) / 180;
  const x1 = dx * Math.cos(r) - dy * Math.sin(r), y1 = dx * Math.sin(r) + dy * Math.cos(r);
  const y2 = y1 * Math.cos(t) - dz * Math.sin(t), z2 = y1 * Math.sin(t) + dz * Math.cos(t);
  const s = P_DIST / (P_DIST - z2);
  return [540 + x1 * s, CY_SCREEN + y2 * s, s];
};
export const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k), tilt: a.tilt + (b.tilt - a.tilt) * k, rot: a.rot + (b.rot - a.rot) * k });

export const ring = (r: number[][]) => r.map(([lo, la]) => [MX(lo), MY(la)] as [number, number]);
export const ISLANDS = {
  maryah: ring(ISL.islands.al_maryah.ring), reem: ring(ISL.islands.al_reem.ring), saadiyat: ring(ISL.islands.saadiyat.ring),
};
export const centroid = (pts: [number, number][]): [number, number] => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
export const CEN = { maryah: centroid(ISLANDS.maryah), reem: centroid(ISLANDS.reem), saadiyat: centroid(ISLANDS.saadiyat) };
export const TOWERS = TW.towers.map((t) => ({ ...t, x: MX(t.lon), y: MY(t.lat) }));
export const EXAG = 2.5;

const d = (pts: [number, number][]) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + "Z";

/** 3D extruded box on the map plane (CSS 3D). x,y centre in metres, s footprint, h height (already exaggerated). */
export const Prism: React.FC<{ x: number; y: number; s: number; h: number; hue?: string; top?: string; glow?: string; opacity?: number }> = ({ x, y, s, h, hue = "#2c4a7e", top = "#9fc0f0", glow, opacity = 1 }) => {
  if (h < 0.5) return null;
  const faces = [0, 1, 2, 3].map((k) => {
    const shade = [1, 0.62, 0.8, 0.5][k];
    return <div key={k} style={{ position: "absolute", left: -s / 2, top: -h, width: s, height: h, transformOrigin: "50% 100%",
      transform: `rotateZ(${k * 90}deg) translateY(${s / 2}px) rotateX(-90deg)`,
      background: `repeating-linear-gradient(0deg, rgba(255,255,255,.16) 0 2px, transparent 2px 14px), linear-gradient(180deg, ${hue}, #0c1630)`, filter: `brightness(${shade})`,
      boxShadow: glow ? `0 0 0 1px ${glow}` : undefined }} />;
  });
  return <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformStyle: "preserve-3d", opacity }}>
    {faces}
    <div style={{ position: "absolute", left: -s / 2, top: -s / 2, width: s, height: s, background: top, transform: `translateZ(${h}px)`, boxShadow: glow ? `0 0 ${s}px ${glow}` : undefined }} />
  </div>;
};

/** The ground plane: grid, islands, optional children (prisms, svg overlays rendered in map metres). */
export const MapPlane: React.FC<{ cam: Cam; f: number; showIslands?: ("maryah" | "reem" | "saadiyat")[]; hi?: Record<string, string>; children?: React.ReactNode; svgOver?: React.ReactNode; fillAlpha?: number }> = ({ cam, f, showIslands = ["maryah", "reem", "saadiyat"], hi = {}, children, svgOver, fillAlpha = 1 }) => {
  const sw = 3 / cam.z; const R = Math.min(9000, 2600 / cam.z); const X0 = cam.cx - R, Y0 = cam.cy - R;
  const grid: React.ReactNode[] = []; const step = cam.z > 0.3 ? 250 : cam.z > 0.12 ? 1000 : 2000;
  const gx0 = Math.floor(X0 / step) * step, gy0 = Math.floor(Y0 / step) * step;
  for (let g = gx0; g <= X0 + 2 * R; g += step) grid.push(<line key={"v" + g} x1={g} y1={Y0} x2={g} y2={Y0 + 2 * R} stroke="#5a78b8" strokeOpacity={0.16} strokeWidth={sw * 0.5} />);
  for (let g = gy0; g <= Y0 + 2 * R; g += step) grid.push(<line key={"h" + g} x1={X0} y1={g} x2={X0 + 2 * R} y2={g} stroke="#5a78b8" strokeOpacity={0.16} strokeWidth={sw * 0.5} />);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: P_DIST, perspectiveOrigin: `540px ${CY_SCREEN}px`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540, top: CY_SCREEN, width: 0, height: 0, transformStyle: "preserve-3d",
      transform: `rotateX(${cam.tilt}deg) rotateZ(${cam.rot}deg) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>
      <svg width={2 * R} height={2 * R} viewBox={`${X0} ${Y0} ${2 * R} ${2 * R}`} style={{ position: "absolute", left: X0, top: Y0 }}>
        <rect x={X0} y={Y0} width={2 * R} height={2 * R} fill="#0a1a33" />
        {grid}
        {showIslands.map((k) => <path key={k} d={d(ISLANDS[k])} fill={hi[k] ? "#22406a" : "#1c2740"} fillOpacity={fillAlpha} stroke={hi[k] ?? "#c9a24b"} strokeOpacity={hi[k] ? 1 : 0.55} strokeWidth={hi[k] ? sw * 1.6 : sw} strokeLinejoin="round" />)}
        {svgOver}
      </svg>
      {children}
    </div>
  </div>;
};
