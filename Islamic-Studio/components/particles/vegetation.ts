import * as THREE from "three";
import { random } from "remotion";

const R = (k: string) => random(k);
const leafGeo = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, -0.5, 0, 0.26, 0, 0.06, 0, 0.5, 0, 0, -0.5, 0, 0, 0.5, 0, -0.26, 0, 0.06]), 3));
  g.computeVertexNormals();
  return g;
};
const leaves = (seed: string, n: number, color: string, size: number, at: (i: number) => [number, number, number]) => {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(leafGeo(), mat, n);
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    o.position.set(...at(i));
    o.rotation.set(R(seed + "a" + i) * 6, R(seed + "b" + i) * 6, R(seed + "c" + i) * 6);
    o.scale.setScalar(size * (0.7 + R(seed + "s" + i) * 0.6));
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.setScalar(0.65 + R(seed + "k" + i) * 0.7));
  }
  m.castShadow = true;
  return m;
};
const ball = (seed: string, rx: number, ry: number, cy: number) => (i: number): [number, number, number] => {
  const u = R(seed + "u" + i) * 2 - 1, a = R(seed + "v" + i) * 6.283, d = Math.cbrt(R(seed + "w" + i)) * 0.45 + 0.6;
  const s = Math.sqrt(1 - u * u);
  return [Math.cos(a) * s * rx * d, cy + u * ry * d, Math.sin(a) * s * rx * d];
};
const trunk = (h: number, r: number, color = "#4a3222") => {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r, h, 9), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  t.position.y = h / 2; t.castShadow = true;
  return t;
};
const pot = () => {
  const p = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.32, 0], [0.5, 0.42], [0.55, 0.62], [0.46, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)), 18), new THREE.MeshStandardMaterial({ color: "#a65c3d", roughness: 0.65 }));
  p.castShadow = p.receiveShadow = true;
  return p;
};

export const orangeTree = (seed: string, potted = true) => {
  const g = new THREE.Group();
  if (potted) g.add(pot());
  g.add(trunk(1.75, 0.11));
  g.add(leaves(seed, 1100, "#2f6b35", 0.22, ball(seed, 1.0, 0.95, 2.45)));
  const fruit = new THREE.SphereGeometry(0.09, 12, 10);
  const fm = new THREE.MeshStandardMaterial({ color: "#f08a1c", roughness: 0.55, emissive: "#3a1600" });
  for (let i = 0; i < 28; i++) { const f = new THREE.Mesh(fruit, fm); const [x, y, z] = ball(seed + "f", 1.02, 0.94, 2.45)(i); f.position.set(x, y, z); g.add(f); }
  return g;
};
export const cypress = (seed: string, h = 6) => {
  const g = new THREE.Group();
  g.add(trunk(0.8, 0.12));
  g.add(leaves(seed, Math.round(h * 420), "#173d2b", 0.24, (i) => {
    const t = R(seed + "t" + i), a = R(seed + "a2" + i) * 6.283, rad = Math.sin(Math.min(t * 0.93 + 0.07, 1) * Math.PI) ** 0.55 * (1 - t * 0.55) * 0.62 * (0.4 + Math.sqrt(R(seed + "r" + i)) * 0.6);
    return [Math.cos(a) * rad, 0.45 + t * h, Math.sin(a) * rad];
  }));
  return g;
};
export const oliveTree = (seed: string) => {
  const g = new THREE.Group();
  const t = trunk(1.6, 0.18, "#6a5a48"); t.rotation.z = 0.12; g.add(t);
  for (const [i, [x, y]] of [[-0.5, 1.9], [0.45, 2.2], [0, 2.6]].entries()) { const b = leaves(seed + i, 450, "#8a9c78", 0.17, ball(seed + i, 0.8, 0.55, y)); b.position.x = x; g.add(b); }
  return g;
};
export const jasmine = (seed: string, flowers = "#fdf8ee") => {
  const g = new THREE.Group();
  g.add(leaves(seed, 420, "#245a34", 0.18, ball(seed, 0.75, 0.42, 0.42)));
  const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.045, 5), new THREE.MeshStandardMaterial({ color: flowers, emissive: flowers, emissiveIntensity: 0.18, side: THREE.DoubleSide }), 90);
  const o = new THREE.Object3D();
  for (let i = 0; i < 90; i++) { const [x, y, z] = ball(seed + "fl", 0.78, 0.45, 0.45)(i); o.position.set(x, y, Math.abs(z) + 0.02); o.rotation.set(R(seed + "p" + i) - 0.5, R(seed + "q" + i) - 0.5, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  g.add(m);
  return g;
};

/** Gentle wind: call with every plant group. */
export const sway = (plants: THREE.Object3D[], t: number) =>
  plants.forEach((p, i) => { p.rotation.z = Math.sin(t * 0.9 + i * 2.1) * 0.012; p.rotation.x = Math.sin(t * 0.67 + i) * 0.008; });
