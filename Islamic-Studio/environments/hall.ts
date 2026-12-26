// AL ANDALUS — THE HALL OF DIALOGUE: the courtyard of light furnished for study and discussion.
import * as THREE from "three";
import { random } from "remotion";
import { box, column, lantern, makeMaterials, tower } from "../components/lighting/architecture";
import { courtyard } from "./courtyard";
import { bookShelf } from "./library";
import { minaret } from "./balcony";
import type { Built, EnvSpec, Lighting } from "./types";

export const hall = (spec: EnvSpec, L: Lighting): Built => {
  const base = courtyard(spec, L);
  const root = base.root;
  const mats = makeMaterials();
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  // emerald and ivory columns flanking the two seating areas
  const emerald = new THREE.MeshStandardMaterial({ color: "#14604f", roughness: 0.18, metalness: 0.15 });
  for (const s of [-1, 1]) for (const [i, z] of [4.6, -2, -8.6].entries()) {
    add(column(3.6, mats, 0.14), s * 5.9, 0, z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.17, 2.9, 24), i % 2 ? mats.marble : emerald), s * 5.9, 1.85, z);
    add(box(0.5, 0.24, 0.5, mats.gold), s * 5.9, 3.72, z);
  }
  // bookshelves and manuscript stands
  const paper = new THREE.MeshStandardMaterial({ color: "#f3e3bd", roughness: 0.9 });
  for (const s of [-1, 1]) {
    const shelf = bookShelf(mats, s); shelf.scale.setScalar(0.62); shelf.rotation.y = -s * 0.75; add(shelf, s * 6.3, 0, -1.2);
    add(box(0.12, 0.9, 0.12, mats.wood), s * 3.9, 0.45, 3.2);
    for (const k of [-1, 1]) { const page = add(box(0.34, 0.03, 0.46, paper), s * 3.9 + k * 0.17, 0.98, 3.2); page.rotation.set(0.3, 0, k * 0.2); }
  }
  // lanterns hanging near the viewer
  const hang: THREE.Object3D[] = [];
  for (const s of [-1, 1]) for (const [z, y] of [[5.5, 4.6], [-4.5, 4.4]]) {
    add(box(0.02, 3, 0.02, mats.brass), s * 3.7, y + 2, z);
    hang.push(add(lantern(mats, 1.1), s * 3.7, y, z));
  }
  // the distant city: rooftops and two minarets behind the hall
  add(minaret(mats, 13), -15, 0, -44);
  add(minaret(mats, 10), 17, 0, -52);
  add(tower(mats, 2.4, 9), 4.5, 0, -40);
  for (let i = 0; i < 70; i++) {
    const w = 2 + random("hc" + i) * 3, h = 4 + random("hh" + i) * 6, x = -36 + random("hx" + i) * 72, z = -44 - random("hz" + i) * 20;
    add(box(w, h, 2.5, mats.plaster), x, h / 2, z);
    const roof = add(new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 1.1, 4), mats.roof), x, h + 0.55, z); roof.rotation.y = Math.PI / 4;
  }
  return { root, update: (t) => { base.update(t); hang.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.8 + i) * 0.025; }); } };
};
