// View from a carved balcony over an Andalusian city.
import * as THREE from "three";
import { random } from "remotion";
import { archPanel, box, column, lantern, makeMaterials, tiled, Mats } from "../components/lighting/architecture";
import { crescent } from "../components/lighting/textures";
import { glowSprite } from "../components/lighting/glow";
import { cypress, jasmine, sway } from "../components/particles/vegetation";
import type { Built, EnvSpec, Lighting } from "./types";

export const minaret = (mats: Mats, h: number) => {
  const g = new THREE.Group();
  g.add(box(1.5, h, 1.5, mats.plaster, 0, h / 2), box(1.8, 0.2, 1.8, mats.marble, 0, h), box(0.95, 1.6, 0.95, mats.plaster, 0, h + 0.9));
  for (const s of [-0.35, 0.35]) g.add(box(0.2, 0.6, 0.04, mats.glass, s, h - 1.1, 0.77));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.roof);
  dome.position.y = h + 1.7; g.add(dome, box(0.05, 0.9, 0.05, mats.gold, 0, h + 2.5));
  return g;
};

export const balcony = (_spec: EnvSpec, L: Lighting): Built => {
  const root = new THREE.Group();
  const mats = makeMaterials();
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  // balcony floor, balustrade and triple arch frame
  add(tiled(12, 0.3, 9, mats.floor, 10), 0, -0.15, 6);
  for (let i = -22; i <= 22; i++) { const b = add(column(0.95, mats, 0.045), i * 0.27, 0, 1.6); b.castShadow = true; }
  add(box(12.4, 0.16, 0.45, mats.marble), 0, 1.03, 1.6);
  add(archPanel(4.6, 9, 4.0, 2.0, 0.4, mats.stucco, mats), 0, 0, 1.2);
  for (const s of [-1, 1]) { add(archPanel(2.6, 9, 3.4, 1.05, 0.4, mats.stucco, mats), s * 3.6, 0, 1.2); add(column(4.0, mats, 0.15), s * 2.3, 0, 1.3); add(column(3.4, mats, 0.12), s * 4.9, 0, 1.3); }
  const lamps = [add(lantern(mats, 1.0), -1.55, 4.0, 1.5), add(lantern(mats, 1.0), 1.55, 4.0, 1.5)];
  for (const x of [-1.55, 1.55]) add(box(0.015, 1.9, 0.015, mats.brass), x, 5.3, 1.5);
  const plants = [add(jasmine("b1"), -3.3, 0, 2.4), add(jasmine("b2"), 3.3, 0, 2.4)];
  // city: terraced houses descending away from the viewer
  const white = ["#e7d6bb", "#d9bfa0", "#c9a488", "#efe3cd"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
  for (let i = 0; i < 620; i++) {
    const d = 9 + Math.pow(random("cd" + i), 0.9) * 62;
    const x = (random("cx" + i) - 0.5) * (18 + d * 1.1);
    const w = 1.2 + random("cw" + i) * 2.4, h = 1 + random("ch" + i) * 2.6, base = -9 + d * 0.085 + Math.sin(x * 0.2) * 0.7;
    add(box(w, h, w * 0.9, white[i % 4]), x, base + h / 2, -d);
    if (i % 3) { const r = add(new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 0.55, 4), mats.roof), x, base + h + 0.27, -d); r.rotation.y = Math.PI / 4; }
    if (random("lit" + i) > 0.5) { add(box(0.18, 0.3, 0.04, mats.glass), x + (random("wx" + i) - 0.5) * w * 0.6, base + h * 0.55, -d + w * 0.45 + 0.03); if (i % 7 === 0) add(glowSprite("#ffb257", 1.3, 0.4), x, base + h * 0.55, -d + w * 0.5 + 0.2); }
    if (i % 17 === 0) plants.push(add(cypress("cc" + i, 2.8 + random("ct" + i) * 2), x + w, base, -d));
  }
  add(tiled(200, 1, 90, new THREE.MeshStandardMaterial({ color: "#3a2a30" }), 50), 0, -11, -45);
  add(minaret(mats, 9), -6.5, -6, -30);
  add(minaret(mats, 7), 9, -5, -46);
  // palace on the far hill
  add(box(16, 6, 4, white[1]), 5, -1, -70);
  for (const x of [-2, 3, 9, 13]) { add(box(3, 8 + (x % 3), 3, white[2]), x, 1, -69); add(box(0.5, 0.9, 0.05, mats.glass), x, 3, -67.4); }
  for (let i = 0; i < 4; i++) { const hill = add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshStandardMaterial({ color: "#2c2340", roughness: 1 })), -50 + i * 34, -24 + (i % 2) * 3, -100); hill.scale.y = 0.75; }
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: crescent(), fog: false, transparent: true, depthWrite: false, toneMapped: false }));
  moon.scale.set(19, 19, 1); add(moon, 8, 17, -80);
  const lights = [-1.6, 1.6].map((x) => { const p = new THREE.PointLight("#ffac55", L.lantern, 9, 1.7); p.userData.base = p.intensity; return add(p, x, 3.6, 2.2); });
  const update = (t: number) => {
    sway(plants, t);
    lights.forEach((p, i) => { p.intensity = p.userData.base * (1 + 0.07 * Math.sin(t * 7 + i)); });
    lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.8 + i) * 0.03; });
  };
  return { root, update };
};
