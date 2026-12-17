import React from "react";
import { useCurrentFrame } from "remotion";
import type { Cam } from "../ep48/map3d";
import { MapPlane, Prism, ISLANDS, TOWERS, EXAG, MX, MY, proj, lerpCam } from "../ep48/map3d";
import { T, prog, eio3 } from "./tokens";

/** Real OSM data (ODbL, © OpenStreetMap contributors) via ep48/map3d: Al Maryah / Al Reem / Saadiyat outlines and tower positions + OSM height tags (vertical exaggeration stated on screen). */
export type { Cam };
export { ISLANDS, TOWERS, MX, MY };
export const CAMS: Record<string, Cam> = {
  abuDhabi: { cx: 1500, cy: -1300, z: 0.12, tilt: 48, rot: 0 },
  maryah: { cx: 0, cy: 0, z: 0.5, tilt: 56, rot: -18 },
};

/** GeoPin: a pin that drops onto a lon/lat (given in metres via MX/MY) with a label; uses the map camera projection so it tracks camera moves. */
export const GeoPin: React.FC<{ cam: Cam; x: number; y: number; label: string; start: number; color?: string }> = ({ cam, x, y, label, start, color = T.lime }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + 14, (t) => 1 - Math.pow(1 - t, 3)); const [sx, sy] = proj(cam, x, y, 0);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: sx, top: sy, zIndex: 60, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: -9, top: -86 + (1 - p) * -90, width: 18, height: 70, opacity: p }}>
      <div style={{ position: "absolute", left: 8, top: 18, width: 3, height: 52, background: color }} />
      <div style={{ position: "absolute", left: -8, top: 0, width: 34, height: 34, borderRadius: "50%", background: color, border: `4px solid ${T.navy}` }} /></div>
    <div style={{ position: "absolute", left: 28, top: -84, padding: "6px 14px", borderRadius: 10, background: `${T.navy}ee`, border: `2px solid ${color}`, fontFamily: T.sans, fontWeight: 800, fontSize: 26, color: T.ivory, whiteSpace: "nowrap", opacity: prog(f, start + 6, start + 18) }}>{label}</div></div>;
};

/** BoundaryTrace: draws an island outline progressively (stroke-dashoffset) in screen space using the live camera. */
export const BoundaryTrace: React.FC<{ cam: Cam; island: "maryah" | "reem" | "saadiyat"; start: number; dur?: number; color?: string }> = ({ cam, island, start, dur = 40, color = T.lime }) => {
  const f = useCurrentFrame(); const p = prog(f, start, start + dur, eio3);
  const pts = ISLANDS[island].map(([x, y]) => proj(cam, x, y, 0)); const d = "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L") + "Z";
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, zIndex: 55, pointerEvents: "none" }}><path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 10px ${color})` }} /></svg>;
};

/** MapFly: real-geometry map with a camera move from `a` to `b`, extruding the OSM towers of Al Maryah (heights with exaggeration), outline trace and one pin. */
export const MapFly: React.FC<{ a: Cam; b: Cam; start: number; dur: number; island?: "maryah" | "reem" | "saadiyat"; pinLabel?: string; towersFrom?: number }> = ({ a, b, start, dur, island = "maryah", pinLabel, towersFrom = 30 }) => {
  const f = useCurrentFrame(); const k = prog(f, start, start + dur, eio3); const cam = lerpCam(a, b, k);
  const tw = TOWERS;
  return <div style={{ position: "absolute", inset: 0 }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah", "reem", "saadiyat"]} hi={{ [island]: T.lime }}>
      {tw.map((t, i: number) => { const g = prog(f, towersFrom + i * 1.2, towersFrom + i * 1.2 + 20); return <Prism key={t.name} x={t.x} y={t.y} s={60} h={Math.max(0, t.height_m * EXAG * g)} hue="#2c4a7e" top="#9fc0f0" glow={g > 0.9 ? T.lime : undefined} />; })}
    </MapPlane>
    <BoundaryTrace cam={cam} island={island} start={start + 6} dur={36} />
    {pinLabel ? <GeoPin cam={cam} x={tw[0]?.x ?? 0} y={tw[0]?.y ?? 0} label={pinLabel} start={start + 44} /> : null}</div>;
};
