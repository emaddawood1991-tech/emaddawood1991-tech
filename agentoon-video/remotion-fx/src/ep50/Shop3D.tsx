import React, { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Ep50 miniature coffee shop (illustrative example business), built in code with three.js: PBR-style materials, canvas textures (brick, sign), customers with phones,
 *  coloured accent lights for the five acronyms. Everything is a pure function of the Remotion frame (no random, no network). Camera orbit + push set by props. */
export const ACRO = { SEO: "#2F6BFF", AEO: "#FFB020", GEO: "#E83CC0", AIO: "#8B5CF6", SXO: "#19C37D" } as const;
const COLS = Object.values(ACRO);

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const Rig: React.FC<{ a: number; r: number; h: number; look: [number, number, number] }> = ({ a, r, h, look }) => {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => { camera.position.set(Math.sin(a) * r, h, Math.cos(a) * r); camera.lookAt(...look); camera.updateMatrixWorld(); invalidate(); });
  return null;
};

const Tree: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.35, 0]} castShadow><cylinderGeometry args={[0.09, 0.12, 0.7, 10]} /><meshStandardMaterial color="#6B4A2E" roughness={0.9} /></mesh>
    <mesh position={[0, 1.0, 0]} castShadow><icosahedronGeometry args={[0.5, 1]} /><meshStandardMaterial color="#3E8E4F" roughness={0.8} flatShading /></mesh>
    <mesh position={[0.15, 1.45, 0.05]} castShadow><icosahedronGeometry args={[0.34, 1]} /><meshStandardMaterial color="#4FA55F" roughness={0.8} flatShading /></mesh>
  </group>
);
const Lamp: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.035, 0.045, 1.4, 8]} /><meshStandardMaterial color="#23272F" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 1.45, 0]}><sphereGeometry args={[0.12, 14, 14]} /><meshStandardMaterial color="#FFE8B8" emissive="#FFD58A" emissiveIntensity={2.2} /></mesh>
    <pointLight position={[0, 1.4, 0]} intensity={2.2} distance={3.4} color="#FFD9A0" />
  </group>
);
const Person: React.FC<{ x: number; z: number; color: string; phone?: boolean; ping?: number; f: number; seed: number }> = ({ x, z, color, phone, ping = 0, f, seed }) => {
  const bob = Math.abs(Math.sin(f / 5 + seed)) * 0.04;
  return (
    <group position={[x, 0.5 + bob, z]}>
      <mesh position={[0, 0.34, 0]} castShadow><capsuleGeometry args={[0.13, 0.34, 6, 12]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
      <mesh position={[0, 0.8, 0]} castShadow><sphereGeometry args={[0.12, 16, 16]} /><meshStandardMaterial color="#E9C4A0" roughness={0.6} /></mesh>
      <mesh position={[0, 0.88, -0.02]}><sphereGeometry args={[0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#2A1D14" roughness={0.9} /></mesh>
      {phone ? <>
        <mesh position={[0.16, 0.5, 0.12]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.1, 0.17, 0.015]} /><meshStandardMaterial color="#9FD8FF" emissive="#6FC4FF" emissiveIntensity={2.4} /></mesh>
        {ping > 0 ? [0, 1, 2].map((k) => { const q = (ping + k / 3) % 1; return <mesh key={k} position={[0.16, 0.62, 0.12]} rotation={[Math.PI / 2, 0, 0]} scale={0.3 + q * 1.6}><torusGeometry args={[0.2, 0.012, 8, 40]} /><meshBasicMaterial color="#9FD8FF" transparent opacity={(1 - q) * 0.8} /></mesh>; }) : null}
      </> : null}
    </group>
  );
};

export const Shop3D: React.FC<{
  width?: number; height?: number; dur?: number; a0?: number; a1?: number; r0?: number; r1?: number; h0?: number; h1?: number; fov?: number;
  lit?: number[]; /* 0..1 per acronym (SEO,AEO,GEO,AIO,SXO) */ pings?: boolean; look?: [number, number, number]; walkers?: boolean;
}> = ({ width = 1080, height = 900, dur = 200, a0 = 0.6, a1 = 0.1, r0 = 15, r1 = 10.5, h0 = 7.5, h1 = 5.2, fov = 30, lit = [0, 0, 0, 0, 0], pings = true, look = [0, 1.1, 0], walkers = true }) => {
  const f = useCurrentFrame(); const k = Math.min(1, f / dur); const e = k * k * (3 - 2 * k);
  const brick = useMemo(() => canvasTex(512, 512, (g) => {
    g.fillStyle = "#8E4A38"; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { const x = c * 68 + (r % 2 ? 34 : 0), y = r * 32; const t = hash(r * 9 + c); g.fillStyle = `rgb(${170 + t * 40},${82 + t * 22},${60 + t * 16})`; g.fillRect(x + 3, y + 3, 62, 26); }
  }, [1.6, 1.0]), []);
  const sign = useMemo(() => canvasTex(512, 128, (g) => {
    g.fillStyle = "#1F3A2E"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#E9D9B4"; g.lineWidth = 5; g.strokeRect(8, 8, 496, 112);
    g.fillStyle = "#F3EEE6"; g.font = "900 78px 'DejaVu Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("COFFEE", 256, 68);
  }), []);
  const asphalt = useMemo(() => canvasTex(256, 256, (g) => { g.fillStyle = "#3A3F48"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { const t = hash(i); g.fillStyle = `rgba(${t > 0.5 ? 255 : 0},${t > 0.5 ? 255 : 0},${t > 0.5 ? 255 : 0},0.05)`; g.fillRect(hash(i + 7) * 256, hash(i + 13) * 256, 2, 2); } }, [4, 1]), []);
  const a = a0 + (a1 - a0) * e, r = r0 + (r1 - r0) * e, h = h0 + (h1 - h0) * e;
  const slats = [0, 1, 2, 3, 4, 5, 6];
  const walkX = (off: number, sp: number) => -4.1 + (((f * sp + off) % 1) * 8.2);
  const lightPos: [number, number, number][] = [[-4.2, 3.2, 2.4], [4.2, 3.0, 2.2], [-3.6, 4.2, -3.0], [3.8, 4.0, -2.6], [0, 4.8, 3.4]];
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ position: [Math.sin(a0) * r0, h0, Math.cos(a0) * r0], fov, near: 0.5, far: 80 }}>
      <Rig a={a} r={r} h={h} look={look} />
      <hemisphereLight args={["#FFF6E6", "#3A3F55", 0.75]} />
      <directionalLight position={[5, 9, 6]} intensity={2.3} color="#FFE6C2" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0004} />
      <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#9DB4FF" />
      {COLS.map((c, i) => <pointLight key={i} position={lightPos[i]} color={c} intensity={(lit[i] ?? 0) * 26} distance={9} />)}
      {/* ground slab + street */}
      <mesh position={[0, -0.25, 0]} receiveShadow castShadow><boxGeometry args={[9, 0.5, 9]} /><meshStandardMaterial color="#E8DCC4" roughness={0.9} /></mesh>
      <mesh position={[0, 0.005, 0]} receiveShadow><boxGeometry args={[9, 0.01, 9]} /><meshStandardMaterial color="#D9CBAE" roughness={1} /></mesh>
      <mesh position={[0, 0.02, 3.1]} receiveShadow><boxGeometry args={[9, 0.04, 2.2]} /><meshStandardMaterial map={asphalt} roughness={0.95} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-3.7 + i * 1.06, 0.045, 3.1]}><boxGeometry args={[0.5, 0.012, 0.09]} /><meshStandardMaterial color="#F3EEE6" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.03, 1.55]} receiveShadow><boxGeometry args={[9, 0.06, 0.9]} /><meshStandardMaterial color="#CFC3AB" roughness={0.9} /></mesh>
      {/* shop */}
      <group position={[-1.1, 0, -1.3]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow><boxGeometry args={[3.8, 2.5, 3.1]} /><meshStandardMaterial map={brick} roughness={0.88} /></mesh>
        <mesh position={[0, 2.62, 0]} castShadow><boxGeometry args={[4.05, 0.26, 3.35]} /><meshStandardMaterial color="#2B2F38" roughness={0.6} metalness={0.2} /></mesh>
        <mesh position={[1.2, 3.05, -0.5]} castShadow><boxGeometry args={[0.4, 0.8, 0.4]} /><meshStandardMaterial color="#6D3A2C" roughness={0.9} /></mesh>
        <mesh position={[0, 2.18, 1.6]} castShadow><boxGeometry args={[2.5, 0.52, 0.1]} /><meshStandardMaterial color="#1F3A2E" roughness={0.7} /></mesh>
        <mesh position={[0, 2.18, 1.66]}><planeGeometry args={[2.4, 0.6]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>
        {slats.map((i) => <mesh key={i} position={[-1.65 + i * 0.55, 1.62, 1.95]} rotation={[0.5, 0, 0]} castShadow><boxGeometry args={[0.52, 0.05, 0.95]} /><meshStandardMaterial color={i % 2 ? "#F3EEE6" : "#C0392B"} roughness={0.75} /></mesh>)}
        {[-1.0, 1.0].map((x) => <group key={x} position={[x, 0.95, 1.57]}>
          <mesh><boxGeometry args={[1.05, 0.9, 0.06]} /><meshStandardMaterial color="#23272F" roughness={0.5} /></mesh>
          <mesh position={[0, 0, 0.035]}><planeGeometry args={[0.95, 0.8]} /><meshStandardMaterial color="#FFD9A0" emissive="#FFC980" emissiveIntensity={1.5} /></mesh>
          <mesh position={[0, 0, 0.045]}><boxGeometry args={[0.03, 0.8, 0.02]} /><meshStandardMaterial color="#23272F" /></mesh>
        </group>)}
        <mesh position={[0, 0.78, 1.57]} castShadow><boxGeometry args={[0.7, 1.3, 0.07]} /><meshStandardMaterial color="#6B4226" roughness={0.7} /></mesh>
        <pointLight position={[0, 1.2, 1.0]} intensity={5} distance={5} color="#FFC980" />
      </group>
      {/* terrace */}
      {[[0.9, 1.35], [2.4, 1.45]].map(([x, z], i) => <group key={i} position={[x, 0.06, z]}>
        <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.05, 20]} /><meshStandardMaterial color="#F3EEE6" roughness={0.5} /></mesh>
        <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.04, 0.04, 0.6, 8]} /><meshStandardMaterial color="#23272F" metalness={0.7} roughness={0.35} /></mesh>
        <mesh position={[0.46, 0.34, 0]} castShadow><boxGeometry args={[0.28, 0.06, 0.28]} /><meshStandardMaterial color="#C0392B" roughness={0.7} /></mesh>
        <mesh position={[-0.46, 0.34, 0]} castShadow><boxGeometry args={[0.28, 0.06, 0.28]} /><meshStandardMaterial color="#C0392B" roughness={0.7} /></mesh>
        <mesh position={[0.1, 0.67, 0.05]}><cylinderGeometry args={[0.07, 0.06, 0.1, 12]} /><meshStandardMaterial color="#F3EEE6" /></mesh>
      </group>)}
      <Tree p={[3.5, 0, -2.6]} s={1.2} /><Tree p={[-3.9, 0, 0.9]} s={1.0} /><Tree p={[3.7, 0, 0.2]} s={0.9} />
      <Lamp p={[-3.6, 0, 1.7]} /><Lamp p={[3.3, 0, 1.7]} />
      {/* customers (walkers carry phones; ping rings = notification) */}
      {walkers ? <>
        <Person x={walkX(0.05, 0.0035)} z={1.55} color="#2F6BFF" phone ping={pings ? (f / 40) % 1 : 0} f={f} seed={1} />
        <Person x={-walkX(0.4, 0.0028) * 0.9} z={1.7} color="#E83CC0" phone ping={pings ? ((f + 14) / 46) % 1 : 0} f={f} seed={2} />
        <Person x={walkX(0.72, 0.0022)} z={1.4} color="#19C37D" f={f} seed={3} />
      </> : null}
      {/* acronym energy orbs (appear as each concept lights up) */}
      {COLS.map((c, i) => { const p = lit[i] ?? 0; if (p <= 0.01) return null; const t = f / 36 + i * 1.26; const x = Math.cos(t) * (2.6 + i * 0.18), z = Math.sin(t) * (2.6 + i * 0.18);
        return <mesh key={i} position={[x, 3.6 + Math.sin(t * 2) * 0.25, z]} scale={p}><icosahedronGeometry args={[0.2, 1]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={2.6} roughness={0.3} /></mesh>; })}
    </ThreeCanvas>
  );
};
