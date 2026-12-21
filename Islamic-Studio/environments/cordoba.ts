// Cordoba hypostyle hall: double tier of alternating ivory / red voussoir arches.
import * as THREE from "three";
import { box, column, lantern, makeMaterials, tiled } from "../components/lighting/architecture";
import { glowSprite } from "../components/lighting/glow";
import type { Built, EnvSpec, Lighting } from "./types";

const voussoirs = (r: number, thick: number, depth: number, from: number, sweep: number, n: number, a: THREE.Material, b: THREE.Material) => {
  const g = new THREE.Group();
  const geos = new Map<number, THREE.BufferGeometry>();
  for (let i = 0; i < n; i++) {
    const s0 = from + (i / n) * sweep, s1 = from + ((i + 1) / n) * sweep;
    const sh = new THREE.Shape();
    sh.absarc(0, 0, r + thick, s0, s1, false); sh.absarc(0, 0, r, s1, s0, true); sh.closePath();
    geos.set(i, new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 6 }));
    const m = new THREE.Mesh(geos.get(i)!, i % 2 ? b : a);
    m.position.z = -depth / 2; m.castShadow = true; g.add(m);
  }
  return g;
};

export const cordoba = (_spec: EnvSpec, L: Lighting): Built => {
  const root = new THREE.Group();
  const mats = makeMaterials();
  const ivory = new THREE.MeshStandardMaterial({ color: "#f0e3c8", roughness: 0.7 });
  const red = new THREE.MeshStandardMaterial({ color: "#8e2f22", roughness: 0.7 });
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  add(tiled(40, 0.2, 80, mats.floor, 30), 0, -0.1, -14);

  const W = 3.2, rows = 11;
  for (let row = 0; row < rows; row++) {
    const z = 9 - row * 3.6;
    for (let i = -4; i <= 4; i++) {
      const x = i * W + W / 2 - W / 2;
      const c = column(3.0, mats, 0.14); add(c, x + W / 2, 0, z);
      // lower horseshoe arch and upper semicircular arch
      add(voussoirs(1.3, 0.3, 0.3, -Math.PI / 8, Math.PI * 1.25, 17, ivory, red), x, 3.45, z);
      add(voussoirs(1.45, 0.36, 0.42, 0, Math.PI, 13, ivory, red), x, 4.85, z);
      add(box(0.34, 2.4, 0.4, ivory), x + W / 2, 4.15, z);
    }
    add(tiled(30, 0.9, 0.5, mats.frieze, 1.2), 0, 7.05, z);
    add(box(30, 0.3, 0.9, mats.wood), 0, 7.65, z);
  }
  const lanterns: THREE.Group[] = [];
  const lights: THREE.PointLight[] = [];
  for (let row = 0; row < 7; row++) {
    const z = 7.2 - row * 3.6;
    for (const x of [-W, 0, W]) { if (x === 0 && row % 2) continue; add(box(0.02, 2.2, 0.02, mats.brass), x, 6.4, z); lanterns.push(add(lantern(mats, 1.1), x, 5.1, z)); }
    const p = new THREE.PointLight("#ffac55", L.lantern * 0.8, 13, 1.6); p.userData.base = p.intensity; add(p, row % 2 ? W : -W, 4.2, z - 0.6); lights.push(p);
  }
  // qibla wall glow at the far end
  add(tiled(30, 10, 0.4, mats.stucco, 1), 0, 5, -32);
  add(voussoirs(2.0, 0.7, 0.3, -Math.PI / 8, Math.PI * 1.25, 19, mats.gold, red), 0, 3.2, -31.6);
  add(box(3.6, 4.4, 0.1, mats.warm), 0, 2.2, -31.7);
  add(glowSprite("#ffb45a", 14, 0.45), 0, 3.5, -30);
  // soft light shafts from high windows
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.5, 11, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    s.rotation.z = -0.55; add(s, -3.4 + (i % 2) * 1.2, 4.2, 3 - i * 4.4); shafts.push(s);
  }
  const update = (t: number) => {
    lights.forEach((p, i) => { p.intensity = p.userData.base * (1 + 0.06 * Math.sin(t * 7 + i) + 0.04 * Math.sin(t * 12.3 + i)); });
    lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.6 + i) * 0.015; });
    shafts.forEach((s, i) => { (s.material as THREE.MeshBasicMaterial).opacity = 0.04 + 0.012 * Math.sin(t * 0.5 + i * 1.6); });
  };
  return { root, update };
};
