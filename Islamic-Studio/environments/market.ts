// AL ANDALUS — THE MARKET OF KNOWLEDGE (سوق الأندلس): arched street with bookshops and stalls.
import * as THREE from "three";
import { random } from "remotion";
import { archPanel, box, column, lantern, makeMaterials, tiled, tower, Mats } from "../components/lighting/architecture";
import type { Built, EnvSpec, Lighting } from "./types";

const flat = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** Faceless townsperson: long robe, head and turban. */
const person = (robe: string) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.34, 0], [0.26, 0.5], [0.2, 0.95], [0.22, 1.2], [0.08, 1.34], [0.001, 1.34]].map(([x, y]) => new THREE.Vector2(x, y)), 14), flat(robe));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), flat("#2b2620")); head.position.y = 1.47;
  const turban = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), flat("#efe3c6")); turban.position.y = 1.5;
  body.castShadow = true;
  g.add(body, head, turban);
  return g;
};

export const market = (spec: EnvSpec, L: Lighting): Built => {
  const root = new THREE.Group();
  const mats: Mats = makeMaterials(false);
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  const awnings: { mesh: THREE.Mesh; base: Float32Array; seed: number }[] = [];
  const lanterns: THREE.Group[] = [];
  const lights: THREE.PointLight[] = [];
  const cloth = ["#8c2f2b", "#1f5a5c", "#b8862f", "#3c4a7a", "#6d3b63"];
  const spines = ["#7a2e24", "#22504a", "#8a6a2a", "#2f3f66", "#e8d9b8", "#5a3520"];

  add(tiled(30, 0.2, 80, mats.floor, 2.2, 0, -0.1, -20), 0, -0.1, -20);

  // arches across the street, deeper and deeper
  for (const [i, z] of [11, -3, -16, -28].entries()) {
    add(archPanel(12, 8.6, 3.6, 3.4, 0.6, mats.stucco, mats), 0, 0, z);
    for (const s of [-1, 1]) add(column(3.6, mats, 0.16), s * 3.15, 0, z + 0.4);
    add(tiled(12.2, 0.45, 0.8, mats.frieze, 1.6, 0, 8.75), 0, 8.75, z);
    if (i) { const l = add(lantern(mats, 1.5), 0, 5.6, z + 0.2); lanterns.push(l); }
  }

  // shops on both sides
  let n = 0;
  for (const z of [7.6, 3.6, -0.4, -6.4, -10.4, -19.4, -23.4]) {
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const id = `s${n++}`;
      g.add(tiled(3.7, 5.6, 0.3, mats.plaster, 2, 0, 2.8, -1.1));
      g.add(box(3.0, 3.0, 0.1, flat("#2a1a10"), 0, 2.0, -0.92));
      for (const x of [-1.6, 1.6]) g.add(tiled(0.18, 3.7, 0.3, mats.wood, 1, x, 1.85, -0.85));
      g.add(tiled(3.4, 0.22, 0.34, mats.wood, 1, 0, 3.62, -0.85));
      const books = random(id) > 0.35;
      for (const [row, y] of [1.35, 2.15, 2.9].entries()) {
        g.add(box(3.0, 0.08, 0.45, mats.wood, 0, y, -0.68));
        let x = -1.35;
        for (let k = 0; x < 1.35; k++) {
          const c = flat(spines[Math.floor(random(`${id}${row}${k}`) * spines.length)]);
          if (books) { const w = 0.09 + random(`w${id}${row}${k}`) * 0.09, h = 0.34 + random(`h${id}${row}${k}`) * 0.24; g.add(box(w, h, 0.28, c, x + w / 2, y + h / 2 + 0.04, -0.68)); x += w + 0.015; }
          else { const jar = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.1, 0.02], [0.16, 0.17], [0.07, 0.34], [0.1, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 14), c); jar.position.set(x + 0.18, y + 0.04, -0.68); g.add(jar); x += 0.42; }
        }
      }
      g.add(tiled(3.1, 0.95, 0.7, mats.wood, 1, 0, 0.48, -0.2), box(3.2, 0.08, 0.8, mats.brass, 0, 0.98, -0.2));
      for (let k = 0; k < 4; k++) g.add(box(0.42, 0.1, 0.3, flat(spines[(k + n) % spines.length]), -1.1 + k * 0.7, 1.08 + (k % 2) * 0.09, -0.15));
      // fabric awning that moves in the breeze
      const geo = new THREE.PlaneGeometry(3.6, 1.7, 24, 8);
      const cloths = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cloth[n % cloth.length], roughness: 0.9, side: THREE.DoubleSide }));
      cloths.rotation.x = -1.15; cloths.position.set(0, 3.75, 0); cloths.castShadow = true;
      g.add(cloths);
      awnings.push({ mesh: cloths, base: Float32Array.from(geo.getAttribute("position").array), seed: n });
      const l = lantern(mats, 0.75); l.position.set(s * 1.1, 3.0, 0.35); g.add(l); lanterns.push(l);
      g.rotation.y = -s * (Math.PI / 2);
      add(g, s * 4.55, 0, z);
    }
  }

  // small marble fountain down the street
  const lathe = (pts: number[][], y: number) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 40), mats.marble); m.castShadow = true; add(m, 0, y, -21); };
  lathe([[0.001, 0], [1.5, 0], [1.55, 0.45], [1.35, 0.45], [1.3, 0.15], [0.001, 0.15]], 0);
  lathe([[0.001, 0], [0.2, 0], [0.14, 0.9], [0.6, 1.1], [0.62, 1.22], [0.001, 1.12]], 0.1);

  add(tower(mats, 4, 15), -7.5, 0, -40);
  add(tower(mats, 3.2, 12), 8, 0, -44);
  add(tiled(30, 9, 1, mats.plaster, 3, 0, 4.5, -46), 0, 4.5, -46);

  // shafts of sunlight through the arches
  const beamMat = new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const z of [4, -9, -22]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 13), beamMat); b.rotation.z = -0.55; add(b, -1.2, 4.2, z); }

  // townspeople strolling in the distance
  const folk = Array.from({ length: spec.people === false ? 0 : 9 }, (_, i) => {
    const p = add(person(["#2f4a44", "#6b3a2c", "#3a4466", "#7a6238", "#4a3550"][i % 5]), 0, 0, 0);
    return { p, x: (i % 2 ? 1 : -1) * (1.3 + random("px" + i) * 1.8), z: -7 - random("pz" + i) * 22, v: (random("pv" + i) > 0.5 ? 1 : -1) * (0.45 + random("ps" + i) * 0.35) };
  });

  for (const z of [6, -8, -20]) { const p = new THREE.PointLight("#ffa94e", L.lantern * 0.7 + 6, 18, 1.7); p.userData.base = p.intensity; add(p, 0, 4.4, z); lights.push(p); }

  const update = (t: number) => {
    awnings.forEach(({ mesh, base, seed }) => {
      const a = mesh.geometry.getAttribute("position");
      for (let i = 0; i < a.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], hang = (0.85 - y) / 1.7; // free edge moves most
        a.setZ(i, hang * (0.07 * Math.sin(t * 2.1 + x * 2.4 + seed) + 0.09 * Math.abs(Math.sin(x * 3.5))));
      }
      a.needsUpdate = true;
    });
    folk.forEach(({ p, x, z, v }, i) => {
      const d = ((z + 29 + v * t) % 22 + 22) % 22 - 29;
      p.position.set(x, Math.abs(Math.sin(t * 5 + i)) * 0.05, d);
      p.rotation.z = Math.sin(t * 5 + i) * 0.035;
    });
    lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * 0.04; (l.userData.halo as THREE.Sprite).material.opacity = 0.42 + 0.07 * Math.sin(t * 6.7 + i * 1.9); });
    lights.forEach((p, i) => { p.intensity = p.userData.base * (1 + 0.06 * Math.sin(t * 7.3 + i)); });
  };
  return { root, update };
};
