// Procedural Nasrid / Cordoban architectural kit. Units are metres.
import * as THREE from "three";
import { marble, roofTiles, stucco, wood, zellige } from "./textures";
import { glowSprite } from "./glow";

const A = Math.PI / 6; // horseshoe overshoot below the semicircle

export const makeMaterials = (wet = false) => {
  const s = stucco("#e8d9bd", "#a98d68", 0.55);
  const s2 = stucco("#dcc4a0", "#8c6c4c", 1.1);
  return {
    stucco: new THREE.MeshStandardMaterial({ map: s.map, bumpMap: s.bump, bumpScale: 1.6, roughness: 0.82 }),
    frieze: new THREE.MeshStandardMaterial({ map: s2.map, bumpMap: s2.bump, bumpScale: 2, roughness: 0.8 }),
    plaster: new THREE.MeshStandardMaterial({ color: "#d9bf9a", roughness: 0.9 }),
    marble: new THREE.MeshStandardMaterial({ map: marble("#efe5d3"), roughness: wet ? 0.12 : 0.34, metalness: wet ? 0.25 : 0.04 }),
    floor: new THREE.MeshStandardMaterial({ map: marble("#cfc0a8", 7, 12, true), roughness: wet ? 0.07 : 0.38, metalness: wet ? 0.35 : 0.06, color: wet ? "#8f99a8" : "#ffffff" }),
    zellige: new THREE.MeshStandardMaterial({ map: zellige(1, 1), roughness: 0.28, metalness: 0.08 }),
    wood: new THREE.MeshStandardMaterial({ map: wood(0.6, 0.6), roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: "#d8b36a", roughness: 0.32, metalness: 0.75, emissive: "#3a2a0c" }),
    brass: new THREE.MeshStandardMaterial({ color: "#a9803c", roughness: 0.4, metalness: 0.8 }),
    roof: new THREE.MeshStandardMaterial({ map: roofTiles(6, 1), roughness: 0.7 }),
    glass: new THREE.MeshBasicMaterial({ color: "#ffc46e" }),
    warm: new THREE.MeshBasicMaterial({ color: "#7a4a22" }),
  };
};
export type Mats = ReturnType<typeof makeMaterials>;

export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  return b;
};

const scaleUV = (g: THREE.BufferGeometry, u: number, v: number) => {
  const a = g.getAttribute("uv");
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v);
  return g;
};
export const tiled = (w: number, h: number, d: number, m: THREE.Material, unit: number, x = 0, y = 0, z = 0) => {
  const b = box(w, h, d, m, x, y, z);
  scaleUV(b.geometry, w / unit, h / unit);
  return b;
};

/** Slender marble column with base rings and carved capital. Height includes capital. */
export const column = (h: number, m: Mats, r = 0.13) => {
  const g = new THREE.Group();
  const pts = [[r * 2, 0], [r * 2, 0.08], [r * 1.5, 0.14], [r * 1.7, 0.2], [r * 1.15, 0.27], [r, 0.4], [r * 0.9, h - 0.62], [r * 1.25, h - 0.58], [r * 1.0, h - 0.52], [r * 1.35, h - 0.46], [r * 1.35, h - 0.4], [r, h - 0.36]].map(([x, y]) => new THREE.Vector2(x, y));
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), m.marble);
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.3, r * 1.1, 0.28, 8), m.frieze);
  capital.position.y = h - 0.22;
  shaft.castShadow = capital.castShadow = shaft.receiveShadow = true;
  g.add(shaft, capital, box(r * 4.4, 0.1, r * 4.4, m.marble, 0, h - 0.03));
  return g;
};

/** Wall panel pierced by a horseshoe arch, springing at y=ys. */
export const archPanel = (W: number, H: number, ys: number, r: number, depth: number, mat: THREE.Material, mats: Mats, trim = true) => {
  const g = new THREE.Group();
  const x0 = r * Math.cos(A), cy = ys + r * Math.sin(A);
  const s = new THREE.Shape();
  s.moveTo(-W / 2, ys); s.lineTo(-x0, ys);
  s.absarc(0, cy, r, Math.PI + A, -A, true);
  s.lineTo(W / 2, ys); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
  const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 }), mat);
  wall.position.z = -depth / 2;
  wall.castShadow = wall.receiveShadow = true;
  g.add(wall);
  if (trim) {
    for (const [rr, tube, m] of [[r + 0.02, 0.035, mats.gold], [r + 0.2, 0.028, mats.plaster]] as const) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(rr, tube, 8, 64, Math.PI + 2 * A), m);
      t.rotation.z = -A; t.position.set(0, cy, depth / 2 + 0.01); g.add(t);
    }
    // lobed edge: small carved beads following the intrados
    const bead = new THREE.SphereGeometry(0.05, 8, 6);
    for (let i = 0; i <= 26; i++) {
      const a = -A + (i / 26) * (Math.PI + 2 * A);
      const b = new THREE.Mesh(bead, mats.plaster);
      b.position.set(Math.cos(a) * (r + 0.11), cy + Math.sin(a) * (r + 0.11), depth / 2 + 0.01); g.add(b);
    }
  }
  return g;
};

export const lantern = (mats: Mats, scale = 1) => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.17, 0.13, 0.42, 8), mats.glass, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const bar = add(new THREE.BoxGeometry(0.022, 0.46, 0.022), mats.brass, 0); bar.position.set(Math.cos(a) * 0.165, 0, Math.sin(a) * 0.165); }
  add(new THREE.ConeGeometry(0.23, 0.24, 8), mats.brass, 0.33);
  add(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 8), mats.brass, 0.21);
  add(new THREE.CylinderGeometry(0.15, 0.09, 0.08, 8), mats.brass, -0.25);
  add(new THREE.SphereGeometry(0.04, 8, 8), mats.gold, 0.5);
  const halo = glowSprite("#ffab48", 1.5, 0.55);
  g.add(halo);
  g.userData.halo = halo;
  g.scale.setScalar(scale);
  return g;
};

/** Arcade of horseshoe bays along x, with columns, frieze, upper windows, roof and merlons. */
export const arcade = (bays: number, mats: Mats, opts: { W?: number; ys?: number; H?: number; upper?: boolean; central?: boolean } = {}) => {
  const { W = 2.8, ys = 3.3, H = 6.1, upper = true, central = true } = opts;
  const g = new THREE.Group();
  const mid = (bays - 1) / 2;
  let x = -(bays * W + (central ? 1.2 : 0)) / 2;
  const edges: number[] = [x];
  for (let i = 0; i < bays; i++) {
    const big = central && i === mid;
    const w = big ? W + 1.2 : W;
    const bay = archPanel(w, H, big ? ys + 0.55 : ys, big ? 1.75 : W * 0.44, 0.45, mats.stucco, mats);
    bay.position.x = x + w / 2;
    g.add(bay);
    if (big) for (const s of [-1, 1]) g.add(box(0.24, 0.55, 0.45, mats.stucco, x + w / 2 + s * (w / 2 - 0.12), ys + 0.27));
    x += w;
    edges.push(x);
  }
  const total = x - edges[0];
  for (const e of edges) { const c = column(ys, mats); c.position.set(e, 0, 0.02); g.add(c); }
  g.add(tiled(total + 0.5, 0.16, 0.66, mats.gold, 1, 0, H + 0.02));
  g.add(tiled(total + 0.3, 0.6, 0.52, mats.frieze, 1.6, 0, H + 0.4));
  let top = H + 0.7;
  if (upper) {
    const uH = 2.3, n = Math.round(total / 1.4), w = total / n;
    g.add(tiled(total, uH, 0.2, mats.stucco, 1, 0, top + uH / 2, -0.35));
    for (let i = 0; i < n; i++) {
      const ux = -total / 2 + w * (i + 0.5);
      const win = archPanel(w, uH - 0.05, 0.85, 0.34, 0.14, mats.frieze, mats, false);
      win.position.set(ux, top, -0.14);
      g.add(win, box(0.72, 1.35, 0.04, i % 3 === 1 ? mats.glass : mats.warm, ux, top + 0.95, -0.23));
      for (let k = -2; k <= 2; k++) g.add(box(0.025, 1.3, 0.03, mats.wood, ux + k * 0.13, top + 0.95, -0.19));
    }
    top += uH;
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(total + 0.8, 0.16, 1.1), mats.roof);
  roof.position.set(0, top + 0.2, -0.05); roof.rotation.x = 0.42; roof.castShadow = true;
  g.add(roof, box(total + 0.4, 0.12, 0.6, mats.plaster, 0, top));
  return g;
};

/** Wall behind an arcade: zellige dado, stucco field and a studded wooden door. */
export const backWall = (width: number, height: number, mats: Mats, door = true) => {
  const g = new THREE.Group();
  g.add(tiled(width, height, 0.3, mats.frieze, 1.6, 0, height / 2));
  g.add(tiled(width, 1.35, 0.34, mats.zellige, 1.35, 0, 0.68));
  g.add(box(width, 0.09, 0.4, mats.gold, 0, 1.4));
  if (door) {
    g.add(tiled(2.1, 3.3, 0.42, mats.wood, 1.4, 0, 1.65));
    const lintel = archPanel(2.6, 4.9, 3.3, 1.05, 0.46, mats.frieze, mats);
    lintel.position.z = 0.02; g.add(lintel);
    const half = new THREE.Mesh(new THREE.CircleGeometry(1.04, 40, -A, Math.PI + 2 * A), mats.wood);
    half.position.set(0, 3.3 + 1.05 * Math.sin(A), 0.215); g.add(half);
    g.add(box(0.04, 3.3, 0.45, mats.brass, 0, 1.65));
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) if (i) g.add(box(0.05, 0.05, 0.46, mats.gold, i * 0.26, 0.35 + j * 0.5));
  }
  return g;
};

export const tower = (mats: Mats, w = 3.4, h = 13) => {
  const g = new THREE.Group();
  g.add(tiled(w, h, w, mats.plaster, 1, 0, h / 2));
  for (const s of [-0.7, 0, 0.7]) g.add(box(0.34, 0.9, 0.06, mats.glass, s, h - 1.4, w / 2 + 0.02));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.add(box(0.36, 0.5, 0.36, mats.plaster, -w / 2 + 0.2 + i * ((w - 0.4) / 4), h + 0.25, (s * w) / 2 - s * 0.18));
  return g;
};
