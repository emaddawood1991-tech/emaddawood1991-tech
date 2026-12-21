import * as THREE from "three";
import { random } from "remotion";
import { glowTexture } from "../lighting/textures";

const R = (k: string) => random(k);

export const makePoints = (n: number, size: number, color: string, opacity = 1) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, color, map: glowTexture(), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false;
  return pts;
};

export const place = (pts: THREE.Points, fn: (i: number) => [number, number, number]) => {
  const a = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setXYZ(i, ...fn(i));
  a.needsUpdate = true;
};

export const floaters = (kind: "motes" | "dust" | "petals") => {
  const n = kind === "dust" ? 500 : 220;
  const pts = makePoints(n, kind === "petals" ? 0.09 : kind === "dust" ? 0.05 : 0.07, kind === "petals" ? "#ffe9ee" : "#ffd89a", kind === "dust" ? 0.5 : 0.65);
  const set = (t: number) => place(pts, (i) => {
    const fall = kind === "petals" ? 0.25 : kind === "dust" ? 0.03 : -0.05;
    const y = (((R(`y${i}`) * 7 - t * fall * (0.5 + R(`v${i}`))) % 7) + 7) % 7 + 0.2;
    return [(R(`x${i}`) - 0.5) * 16 + Math.sin(t * 0.3 + i) * 0.3, y, (R(`z${i}`) - 0.5) * 22 + 0.5 + Math.cos(t * 0.23 + i * 2) * 0.3];
  });
  return { obj: pts, set };
};

export const rain = () => {
  const n = 2600;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#c4d8f0", transparent: true, opacity: 0.32, depthWrite: false }));
  lines.frustumCulled = false;
  const a = geo.getAttribute("position") as THREE.BufferAttribute;
  const set = (t: number) => {
    for (let i = 0; i < n; i++) {
      const x = (R(`rx${i}`) - 0.5) * 30, z = R(`rz${i}`) * 34 - 18;
      const y = 14 - ((t * (11 + R(`rv${i}`) * 4) + R(`ry${i}`) * 14) % 14);
      a.setXYZ(i * 2, x, y, z); a.setXYZ(i * 2 + 1, x + 0.04, y + 0.42, z);
    }
    a.needsUpdate = true;
  };
  return { obj: lines, set };
};

export const mist = () => {
  const g = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: "#d8d0ee", transparent: true, opacity: 0.13, depthWrite: false }));
    s.scale.set(11, 2.4, 1);
    s.position.set((R(`mx${i}`) - 0.5) * 20, 0.5 + R(`my${i}`), R(`mz${i}`) * 22 - 14);
    s.userData.x = s.position.x;
    g.add(s);
  }
  return { obj: g, set: (t: number) => g.children.forEach((s, i) => { s.position.x = s.userData.x + Math.sin(t * 0.12 + i) * 1.6; }) };
};

export const birds = (center: [number, number, number], n = 7) => {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#1d1b2c", side: THREE.DoubleSide, fog: false });
  const wing = (dir: number) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0.09, dir * 0.42, 0, 0, 0, 0, -0.07]), 3));
    return new THREE.Mesh(geo, mat);
  };
  const list = Array.from({ length: n }, () => { const b = new THREE.Group(); const l = wing(-1), r = wing(1); b.add(l, r); g.add(b); return { b, l, r }; });
  const set = (t: number) => list.forEach(({ b, l, r }, i) => {
    b.position.set(center[0] - 5 + t * 0.55 + i * 0.7 + R(`bx${i}`), center[1] + R(`by${i}`) * 1.6 + Math.sin(t * 0.9 + i) * 0.2, center[2] - R(`bz${i}`) * 3);
    const f = Math.sin(t * 9 + i * 1.7) * 0.6;
    l.rotation.z = -f; r.rotation.z = f;
  });
  return { obj: g, set };
};
