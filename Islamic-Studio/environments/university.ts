// THE ANDALUSIAN HOUSE OF KNOWLEDGE: the dialogue hall grown into a university, with an upper
// library gallery, an observatory dome, armillary spheres and globes.
import * as THREE from "three";
import { random } from "remotion";
import { arcade, box, column, makeMaterials } from "../components/lighting/architecture";
import { bookShelf } from "./library";
import { hall } from "./hall";
import type { Built, EnvSpec, Lighting } from "./types";

export const university = (spec: EnvSpec, L: Lighting): Built => {
  const base = hall(spec, L);
  const root = base.root;
  const mats = makeMaterials();
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  // upper library galleries above the side arcades
  for (const s of [-1, 1]) {
    const gallery = add(arcade(6, mats, { central: false, W: 2.6, ys: 1.9, H: 3.6 }), s * 9.0, 5.7, -5.6);
    gallery.rotation.y = -s * (Math.PI / 2);
    for (const z of [-11, -5.6, -0.2]) { const shelf = bookShelf(mats, s); shelf.scale.setScalar(0.5); shelf.rotation.y = -s * (Math.PI / 2); add(shelf, s * 9.9, 5.8, z); }
    add(box(0.5, 0.18, 17, mats.wood), s * 8.6, 5.75, -5.6);
  }
  // observatory: drum, copper dome with its slit, finial
  const copper = new THREE.MeshStandardMaterial({ color: "#2f7a6c", roughness: 0.35, metalness: 0.55 });
  const drum = add(new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 4, 32), mats.plaster), -6.5, 12, -28);
  drum.castShadow = true;
  add(new THREE.Mesh(new THREE.SphereGeometry(3.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), copper), -6.5, 14, -28);
  add(box(0.35, 3, 0.2, mats.glass), -6.5, 15.6, -25.2).rotation.x = -0.55;
  add(box(0.1, 1.6, 0.1, mats.gold), -6.5, 17.8, -28);
  add(box(6.4, 8, 6, mats.plaster), -6.5, 6, -28);
  // golden armillary spheres and globes on pedestals
  const rings: THREE.Group[] = [];
  const armillary = (i: number) => {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62 - k * 0.07, 0.022, 8, 48), mats.gold); r.rotation.set(k * 0.8 + i, k * 0.6, 0); g.add(r); }
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), mats.gold));
    return g;
  };
  const sea = new THREE.MeshStandardMaterial({ color: "#1f5d74", roughness: 0.3, metalness: 0.3 });
  for (const s of [-1, 1]) {
    add(box(0.34, 1.2, 0.34, mats.marble), s * 3.9, 0.6, 6.4);
    rings.push(add(armillary(s), s * 3.9, 1.9, 6.4));
    add(box(0.3, 1.0, 0.3, mats.wood), s * 4.6, 0.5, -5.8);
    const globe = add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), sea), s * 4.6, 1.5, -5.8);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 8, 48), mats.gold), s * 4.6, 1.5, -5.8).rotation.y = 0.5;
    for (let k = 0; k < 14; k++) {
      const u = random(`g${s}${k}`) * Math.PI * 2, v = Math.acos(2 * random(`h${s}${k}`) - 1);
      const land = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.brass);
      land.position.setFromSphericalCoords(0.39, v, u); globe.add(land);
    }
  }
  for (const s of [-1, 1]) add(column(4.6, mats, 0.2), s * 7.6, 0, 8);
  return { root, update: (t) => { base.update(t); rings.forEach((g, i) => { g.rotation.y = t * 0.35 * (i ? -1 : 1); }); } };
};
