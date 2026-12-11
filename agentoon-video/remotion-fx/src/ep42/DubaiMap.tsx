import React, { useMemo } from "react";
import * as THREE from "three";
import { rng } from "../fx/math";
import { Box } from "../ep41/Ep41Graphics";

/**
 * ILLUSTRATIVE stylised Dubai coast map (NOT geographic data). Land left, sea right, coast running SW to NE, Sheikh Zayed Road parallel inland,
 * a Palm-shaped island, a Marina cluster, Business Bay and a Downtown cluster with a slim spire. Drop-in point for real OSM/GeoJSON later (see data/BLOCKERS.md).
 * Status colours: green = on-time, red = late, amber = overdue unfinished, grey = unknown. They are ILLUSTRATIVE, not data.
 */
export const COAST: [number, number][] = [[-3, -26], [0, -15], [2.5, -6], [5.5, 3], [9, 12], [13, 26]];
export const STATUS = { ok: "#7FD13B", late: "#FF5A4D", over: "#F2A33A", unk: "#5b6b86" } as const;
export type District = "marina" | "bay" | "downtown" | "jbr";
export const DISTRICTS: Record<District, { c: [number, number]; n: number; r: number; hMax: number }> = {
  marina: { c: [-1.2, -10], n: 46, r: 3.1, hMax: 3.6 },
  jbr: { c: [1.3, -5.6], n: 22, r: 1.5, hMax: 2.2 },
  bay: { c: [1.5, 5.5], n: 34, r: 2.8, hMax: 2.8 },
  downtown: { c: [5.2, 11], n: 34, r: 2.6, hMax: 3.4 },
};
const landShape = () => {
  const s = new THREE.Shape(); s.moveTo(-40, -30); COAST.forEach(([x, z]) => s.lineTo(x, -z)); s.lineTo(14, -30 + 60 - 2); s.lineTo(-40, 30); s.closePath(); return s;
};
const coastX = (z: number) => { for (let i = 0; i < COAST.length - 1; i++) { const [x0, z0] = COAST[i], [x1, z1] = COAST[i + 1]; if (z >= z0 && z <= z1) return x0 + ((z - z0) / (z1 - z0)) * (x1 - x0); } return COAST[COAST.length - 1][0]; };

export const DubaiMap: React.FC<{
  f: number; build?: number; status?: number; statusAt?: Partial<Record<District, number>>; focus?: District | null; dim?: number; spire?: boolean;
}> = ({ f, build = 1, status = 0, statusAt, focus = null, dim = 0, spire = true }) => {
  const items = useMemo(() => {
    const out: { d: District; x: number; z: number; h: number; w: number; k: number; st: keyof typeof STATUS }[] = []; const r = rng(77);
    (Object.keys(DISTRICTS) as District[]).forEach((d, di) => {
      const D = DISTRICTS[d]; const rr = rng(100 + di);
      for (let i = 0; i < D.n; i++) {
        const a = rr() * Math.PI * 2, rad = Math.sqrt(rr()) * D.r; let x = D.c[0] + Math.cos(a) * rad * 0.8, z = D.c[1] + Math.sin(a) * rad;
        x = Math.min(x, coastX(z) - 0.5);
        const p = rr(); out.push({ d, x, z, h: 0.25 + Math.pow(rr(), 1.8) * D.hMax, w: 0.32 + rr() * 0.26, k: rr(), st: p < 0.55 ? "ok" : p < 0.78 ? "late" : p < 0.9 ? "over" : "unk" });
      }
    });
    for (let i = 0; i < 160; i++) { const z = -24 + r() * 50, x = -22 + r() * (coastX(z) + 20); out.push({ d: "bay", x, z, h: 0.08 + r() * 0.4, w: 0.3 + r() * 0.3, k: r(), st: "unk" }); }
    return out;
  }, []);
  const land = useMemo(() => landShape(), []);
  const palm = useMemo(() => {
    const parts: { p: [number, number, number]; s: [number, number, number]; r: number }[] = []; const cx = 9.2, cz = -8.5;
    parts.push({ p: [cx + 2.6 - 0.2, 0.06, cz], s: [5.4, 0.1, 0.22], r: 0 });
    for (let i = 0; i < 13; i++) { const t = -1 + (i / 12) * 2; const ang = t * 1.15; const len = 2.4 + (1 - Math.abs(t)) * 0.9; const x0 = cx + 2.2 + Math.abs(t) * 0.4; const z0 = cz; const dx = Math.cos(ang) * len / 2, dz = Math.sin(ang) * len / 2;
      parts.push({ p: [x0 + dx * 0.35 + 0.6, 0.06, z0 + dz * 1.0], s: [len * 0.9, 0.08, 0.12], r: -ang }); }
    const R = 3.9; for (let i = 0; i < 34; i++) { const a = -1.5 + (i / 33) * 3.0; parts.push({ p: [cx + 4.0 + Math.cos(a) * R * 0.55 - 0.4, 0.06, cz + Math.sin(a) * R], s: [0.3, 0.09, 0.34], r: -a }); }
    return parts;
  }, []);
  const nb = build; const pulse = 0.5 + 0.5 * Math.sin(f * 0.2);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#0b2a55" roughness={0.4} metalness={0.3} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><extrudeGeometry args={[land, { depth: 0.08, bevelEnabled: false }]} /><meshStandardMaterial color="#222c42" roughness={0.9} /></mesh>
      {/* coast glow line */}
      {COAST.slice(0, -1).map(([x0, z0], i) => { const [x1, z1] = COAST[i + 1]; const len = Math.hypot(x1 - x0, z1 - z0); return <Box key={i} p={[(x0 + x1) / 2, 0.1, (z0 + z1) / 2]} s={[0.07, 0.04, len]} c="#C9A24B" e="#C9A24B" ei={0.8} />; })}
      {palm.map((q, i) => <mesh key={i} position={q.p} rotation={[0, q.r, 0]}><boxGeometry args={q.s} /><meshStandardMaterial color="#1a2236" emissive="#C9A24B" emissiveIntensity={0.35} /></mesh>)}
      {/* Sheikh Zayed Road + grid roads */}
      {[-24, -16, -8, 0, 8, 16].map((z, i) => <Box key={`r${i}`} p={[coastX(z) - 4.5 + z * 0.0, 0.1, z + 3]} s={[0.05, 0.03, 9]} c="#2a3550" e="#5b7bb8" ei={0.5} />)}
      <Box p={[coastX(0) - 3.2, 0.11, 0]} s={[0.12, 0.04, 60]} c="#C9A24B" e="#C9A24B" ei={0.7} />
      {items.map((b, n) => {
        const k = Math.max(0, Math.min(1, (nb * 1.4 - (n % 40) / 40 * 0.4) ));
        const sa = (statusAt?.[b.d] ?? 0); const sp = Math.max(0, Math.min(1, (status - sa) * 3)); const isStat = b.d !== "bay" || n < 120;
        const col = sp > 0 && b.h > 0.35 ? STATUS[b.st] : "#26324d"; const dimmed = focus && b.d !== focus ? 0.35 : 1;
        const hh = b.h * k * (focus === b.d ? 1.25 : 1);
        return k > 0.01 && <Box key={n} p={[b.x, 0.08 + hh / 2, b.z]} s={[b.w, Math.max(0.001, hh), b.w]} c={col} e={sp > 0 && b.h > 0.35 ? STATUS[b.st] : "#3b5a9a"} ei={sp > 0 && b.h > 0.35 ? 0.55 + 0.25 * pulse * (b.st === "over" ? 1 : 0) : 0.1} o={dimmed * (1 - dim * 0.6)} />;
      })}
      {spire && <><Box p={[5.9, 0.08 + 3.6, 12.2]} s={[0.16, 7.2 * nb + 0.01, 0.16]} c="#8fa3d0" e="#C9A24B" ei={0.5} /><Box p={[5.9, 0.08 + 0.9, 12.2]} s={[0.55, 1.8 * nb + 0.01, 0.55]} c="#7287b4" e="#C9A24B" ei={0.35} /></>}
    </group>
  );
};
