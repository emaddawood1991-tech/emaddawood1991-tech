// AL ANDALUS — THE COURTYARD OF LIGHT
import * as THREE from "three";
import { random } from "remotion";
import { arcade, backWall, box, column, lantern, makeMaterials, tiled, tower, Mats } from "../components/lighting/architecture";
import { crescent } from "../components/lighting/textures";
import { glowSprite } from "../components/lighting/glow";
import { cypress, jasmine, oliveTree, orangeTree, sway } from "../components/particles/vegetation";
import { makePoints, place } from "../components/particles/particles";
import { makeWater } from "../components/water/water";
import type { Built, EnvSpec, Lighting } from "./types";

const fountain = (mats: Mats) => {
  const g = new THREE.Group();
  const lathe = (pts: number[][], y: number) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 48), mats.marble); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); };
  lathe([[0.001, 0], [0.55, 0], [0.55, 0.1], [0.24, 0.22], [0.17, 0.55], [0.24, 0.7], [0.12, 0.8]], 0);
  lathe([[0.1, 0], [0.7, 0.1], [1.12, 0.33], [1.2, 0.42], [1.08, 0.44], [0.66, 0.26], [0.1, 0.2]], 0.72);
  lathe([[0.001, 0], [0.14, 0], [0.09, 0.3], [0.13, 0.4], [0.42, 0.55], [0.46, 0.62], [0.38, 0.62], [0.06, 0.5]], 0.9);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 48), new THREE.MeshStandardMaterial({ color: "#2c6f82", roughness: 0.05, metalness: 0.6, emissive: "#0a2a34" }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 1.08; g.add(disc);
  const jets = makePoints(900, 0.085, "#cfe8ff", 0.75);
  g.add(jets);
  const set = (t: number) => place(jets, (i) => {
    const ph = (t * 1.25 + random("jp" + i)) % 1;
    if (i < 260) return [(random("jx" + i) - 0.5) * 0.09 * (1 + ph * 3), 1.52 + 1.55 * ph * (1 - ph) * 2.4, (random("jz" + i) - 0.5) * 0.09 * (1 + ph * 3)];
    const k = i % 10, a = (k / 10) * Math.PI * 2 + (random("ja" + i) - 0.5) * 0.04;
    const r = 0.44 + ph * 0.55;
    return [Math.cos(a) * r, 1.52 + ph * 0.55 - ph * ph * 1.0, Math.sin(a) * r];
  });
  return { obj: g, set };
};

export const courtyard = (spec: EnvSpec, L: Lighting): Built => {
  const root = new THREE.Group();
  const mats = makeMaterials(!!spec.rain);
  const warmLights: THREE.PointLight[] = [];
  const lanterns: THREE.Group[] = [];
  const plants: THREE.Object3D[] = [];
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };

  // floor around a long reflecting pool (the floor is split so the water sits inside it)
  const PW = 5.2, PZ0 = -10, PZ1 = 9;
  for (const [w, d, x, z] of [[12, 44, -PW / 2 - 6, 4], [12, 44, PW / 2 + 6, 4], [PW, 10, 0, PZ0 - 5], [PW, 15, 0, PZ1 + 7.5]]) add(tiled(w, 0.2, d, mats.floor, 40, x, -0.1, z), x, -0.1, z);
  const water = makeWater(PW, PZ1 - PZ0, "#a8cfe0");
  add(water.mesh, 0, -0.03, (PZ0 + PZ1) / 2);
  for (const s of [-1, 1]) {
    add(box(0.26, 0.16, PZ1 - PZ0 + 0.5, mats.marble), s * (PW / 2 + 0.13), 0.04, (PZ0 + PZ1) / 2);
    add(tiled(0.42, 0.04, PZ1 - PZ0 + 0.5, mats.zellige, 0.9), s * (PW / 2 + 0.47), 0.015, (PZ0 + PZ1) / 2);
  }
  for (const z of [PZ0 - 0.13, PZ1 + 0.13]) add(box(PW + 0.52, 0.16, 0.26, mats.marble), 0, 0.04, z);

  const fount = fountain(mats);
  add(fount.obj, 0, -0.04, -4);

  // north hall: two arcade layers for depth, then the carved wall and door
  add(arcade(5, mats), 0, 0, -14);
  add(backWall(18, 6.6, mats), 0, 0, -17.2);
  for (const x of [-6.6, -3.4, 3.4, 6.6]) { const c = column(3.3, mats, 0.1); add(c, x, 0, -15.8); }
  // side galleries
  for (const s of [-1, 1]) {
    const side = add(arcade(6, mats, { central: false, W: 2.6, ys: 2.9, H: 5.2 }), s * 9.1, 0, -5.6);
    side.rotation.y = -s * (Math.PI / 2);
    const bw = add(backWall(17, 5.6, mats, false), s * 11, 0, -5.6);
    bw.rotation.y = -s * (Math.PI / 2);
  }

  // towers, cypress line and rooftops beyond
  add(tower(mats, 4.2, 14.5), -10.5, 0, -22);
  add(tower(mats, 3.2, 12.2), 11, 0, -25);
  for (const [i, x] of [-7, -4.6, 5.2, 7.6].entries()) plants.push(add(cypress("cy" + i, 9.5 + i * 0.5), x, 1.5, -19.5));
  for (let i = 0; i < 14; i++) {
    const w = 3 + random("rw" + i) * 4, h = 5 + random("rh" + i) * 5, x = -34 + i * 5.2, z = -36 - random("rz" + i) * 10;
    add(box(w, h, 3, mats.plaster), x, h / 2, z);
    const cone = add(new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 1.3, 4), mats.roof), x, h + 0.65, z); cone.rotation.y = Math.PI / 4;
    add(box(0.25, 0.45, 0.05, mats.glass), x, h - 1, z + 1.55);
  }

  // planting
  for (const [i, z] of [5.5, -1.5, -8.5].entries()) for (const s of [-1, 1]) plants.push(add(orangeTree(`or${i}${s}`), s * 4.3, 0, z));
  for (const s of [-1, 1]) {
    plants.push(add(oliveTree("ol" + s), s * 6.6, 0, -11.5));
    plants.push(add(cypress("cyf" + s, 6.8), s * 6.9, 0, 3.2));
    for (let i = 0; i < 4; i++) plants.push(add(jasmine(`ja${s}${i}`), s * 3.75, 0, 7.5 - i * 4.4 - 1));
  }
  if (spec.garden) {
    const cols = ["#ff8fa8", "#fdf8ee", "#e8506a", "#ffd36a"];
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const b = add(jasmine(`g${s}${i}`, cols[i % 4]), s * (3.6 + (i % 2) * 1.5), 0, 9 - i * 1.6); b.scale.setScalar(0.8); plants.push(b); }
  }
  const arcs = spec.garden ? makePoints(1400, 0.07, "#ffffff", 0.7) : null;
  if (arcs) add(arcs);

  // lanterns: hanging in the arches and standing by the pool
  for (const x of [-6.2, -3.4, 3.4, 6.2]) lanterns.push(add(lantern(mats, 1.15), x, 3.55, -13.9));
  lanterns.push(add(lantern(mats, 1.7), 0, 4.5, -14));
  for (const s of [-1, 1]) for (const z of [8, 2.5, -7]) { add(box(0.07, 0.95, 0.07, mats.brass), s * 3.15, 0.47, z); lanterns.push(add(lantern(mats, 0.85), s * 3.15, 1.15, z)); }
  for (const [x, y, z, k] of [[0, 3.9, -15.0, 0.9], [-5, 2.8, -15.4, 0.6], [5, 2.8, -15.4, 0.6], [-3.3, 1.4, 2.5, 0.35], [3.3, 1.4, 2.5, 0.35], [-9.8, 2.6, -5, 0.8], [9.8, 2.6, -5, 0.8]]) {
    const p = new THREE.PointLight("#ffa94e", L.lantern * k, 16, 1.7); p.userData.base = p.intensity; add(p, x, y, z); warmLights.push(p);
  }

  if (spec.moon) {
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: crescent(), fog: false, transparent: true, depthWrite: false, toneMapped: false }));
    moon.scale.set(17, 17, 1);
    add(moon, 11.5, 36, -62);
    add(glowSprite("#8fb0ff", 34, 0.16), 11.5, 36, -63);
  }

  const update = (t: number) => {
    water.set(t, spec.rain ? 1 : 0);
    fount.set(t);
    sway(plants, t);
    warmLights.forEach((p, i) => { p.intensity = p.userData.base * (1 + 0.07 * Math.sin(t * 7.3 + i) + 0.05 * Math.sin(t * 13.1 + i * 2)); });
    lanterns.forEach((l, i) => { (l.userData.halo as THREE.Sprite).material.opacity = 0.5 + 0.07 * Math.sin(t * 6.7 + i * 1.9); });
    if (arcs) place(arcs, (i) => {
      const s = i % 2 ? 1 : -1, k = Math.floor(i / 2) % 7, ph = (t * 0.8 + random("g" + i)) % 1;
      return [s * (PW / 2 - 0.1 - ph * 2.1), 0.1 + 6.2 * ph * (1 - ph), 7 - k * 2.4 + (random("gz" + i) - 0.5) * 0.07];
    });
  };
  return { root, update };
};
