// Andalusian study room with shelves, manuscripts and a window onto the palace.
import * as THREE from "three";
import { random } from "remotion";
import { archPanel, box, column, lantern, makeMaterials, tiled, tower, Mats } from "../components/lighting/architecture";
import { glowSprite } from "../components/lighting/glow";
import { cypress, sway } from "../components/particles/vegetation";
import type { Built, EnvSpec, Lighting } from "./types";

export const bookSpines = () => ["#6e1f1a", "#104a43", "#123b52", "#7a5326", "#3a2416", "#a65c3d"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));

/** A wooden shelf of books and manuscripts. */
export const bookShelf = (mats: Mats, s: number, spines = bookSpines()) => {
  const shelf = new THREE.Group();
  shelf.add(tiled(5.4, 6.6, 0.2, mats.wood, 1.6, 0, 3.3, -0.35));
  for (let lv = 0; lv < 6; lv++) {
    const y = 0.35 + lv * 1.05;
    shelf.add(box(5.4, 0.09, 0.75, mats.wood, 0, y));
    let x = -2.6, k = 0;
    while (x < 2.45) {
      const id = `${s}-${lv}-${k++}`, w = 0.09 + random("bw" + id) * 0.13, h = 0.55 + random("bh" + id) * 0.34;
      if (random("gap" + id) > 0.88) { const st = 0.1; for (let j = 0; j < 3; j++) shelf.add(box(0.5, st, 0.45, spines[(k + j) % 6], x + 0.26, y + 0.1 + j * st, 0)); x += 0.58; continue; }
      const b = box(w, h, 0.45, spines[Math.floor(random("bc" + id) * 6)], x + w / 2, y + 0.05 + h / 2, -0.04);
      shelf.add(b, box(w * 1.02, 0.03, 0.46, mats.gold, x + w / 2, y + 0.05 + h * 0.78, -0.04));
      x += w + 0.012;
    }
  }
  for (const x of [-2.75, 2.75]) shelf.add(box(0.14, 6.6, 0.8, mats.wood, x, 3.3));
  return shelf;
};

export const library = (_spec: EnvSpec, L: Lighting): Built => {
  const root = new THREE.Group();
  const mats = makeMaterials();
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  add(tiled(18, 0.2, 40, mats.floor, 24), 0, -0.1, -2);
  add(tiled(5.2, 0.03, 7, mats.zellige, 1.3), 0, 0.02, 0);
  // window wall
  const Z = -7;
  add(archPanel(5, 8.4, 2.9, 1.9, 0.5, mats.stucco, mats), 0, 0, Z);
  for (const s of [-1, 1]) { add(tiled(6, 8.4, 0.5, mats.stucco, 1), s * 5.5, 4.2, Z); add(column(2.9, mats), s * 1.75, 0, Z + 0.3); add(tiled(0.9, 2.9, 0.5, mats.zellige, 1.3), s * 2.2, 1.45, Z); }
  add(tiled(4.2, 1.0, 0.7, mats.zellige, 1.1), 0, 0.5, Z);
  add(box(4.4, 0.12, 0.9, mats.marble), 0, 1.06, Z);
  // close the room: upper wall, side walls and a beamed wooden ceiling
  add(tiled(18, 9, 0.5, mats.frieze, 1.8), 0, 12.9, Z);
  for (const s of [-1, 1]) add(tiled(0.4, 17, 26, mats.stucco, 1), s * 8.7, 8.5, 5);
  add(tiled(18, 0.3, 26, mats.wood, 2.4), 0, 11.2, 5);
  for (let i = 0; i < 8; i++) add(box(18, 0.34, 0.3, mats.wood), 0, 10.95, Z + 0.8 + i * 2.2);
  add(box(18, 0.14, 0.62, mats.gold), 0, 8.45, Z);
  // view outside
  add(tower(mats, 3, 8), -2.6, -1.5, -24);
  add(tower(mats, 2.2, 6), 3.4, -1.5, -30);
  const plants = [add(cypress("lc1", 5.5), 1.2, 0, -16), add(cypress("lc2", 4.4), 2.4, 0, -18)];
  add(box(30, 2.4, 3, mats.plaster), 0, 0.2, -34);
  // shelves with books
  const spines = bookSpines();
  for (const s of [-1, 1]) { const shelf = bookShelf(mats, s, spines); shelf.rotation.y = -s * 1.15; add(shelf, s * 4.6, 0, -3.4); }
  // low reading desk with open manuscript on a stand
  const paper = new THREE.MeshStandardMaterial({ color: "#f3e3bd", roughness: 0.9 });
  add(box(2.6, 0.14, 1.3, mats.wood), 0, 0.82, 0.6);
  for (const x of [-1.15, 1.15]) for (const z of [0.1, 1.1]) add(box(0.14, 0.78, 0.14, mats.wood), x, 0.39, z);
  for (const s of [-1, 1]) {
    const page = add(box(0.62, 0.035, 0.78, paper), s * 0.31, 0.99, 0.62); page.rotation.z = s * 0.14; page.rotation.x = 0.18;
    for (let i = 0; i < 11; i++) { const ln = add(box(0.46, 0.004, 0.018, mats.wood), s * 0.31, 1.012 + s * 0.0, 0.34 + i * 0.056); ln.rotation.z = s * 0.14; ln.position.y = 1.04 - (i - 5) * 0.01; }
    add(box(0.66, 0.025, 0.82, spines[0]), s * 0.32, 0.955, 0.62).rotation.set(0.18, 0, s * 0.14);
  }
  for (let j = 0; j < 4; j++) add(box(0.55 - j * 0.04, 0.1, 0.4, spines[j]), -0.95, 0.95 + j * 0.1, 0.35).rotation.y = j * 0.14;
  const lamps = [add(lantern(mats, 1.0), 0.98, 1.18, 0.45), add(lantern(mats, 1.5), -2.1, 4.2, -4.5), add(lantern(mats, 1.5), 2.1, 4.2, -4.5)];
  for (const x of [-2.1, 2.1]) add(box(0.02, 3.6, 0.02, mats.brass), x, 6.55, -4.5);
  const lights = [[0.98, 1.6, 0.6, 0.35], [-2, 3.8, -4, 1], [2, 3.8, -4, 1]].map(([x, y, z, k]) => { const p = new THREE.PointLight("#ffa24a", L.lantern * k, 12, 1.7); p.userData.base = p.intensity; return add(p, x, y, z); });
  add(glowSprite("#ffd39a", 7, 0.14), 0, 3.4, Z - 0.4);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.0, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd59a", transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  shaft.rotation.x = -1.05; add(shaft, 0, 2.4, -3.2);
  const update = (t: number) => {
    sway(plants, t);
    lights.forEach((p, i) => { p.intensity = p.userData.base * (1 + 0.08 * Math.sin(t * 8 + i * 2) + 0.05 * Math.sin(t * 13 + i)); });
    lamps.forEach((l, i) => { (l.userData.halo as THREE.Sprite).material.opacity = 0.45 + 0.08 * Math.sin(t * 7 + i); });
  };
  return { root, update };
};
