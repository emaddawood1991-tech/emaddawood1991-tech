import React, {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * FMCBrain — the FMC educational brain model (built headless in Blender/bpy by `v7/blender/brain.py`, exported to `assets/medical/brain/fmc-brain.glb`).
 * SIMPLIFIED, NOT a scan: gyri come from procedural noise. Label it "رسم توضيحي مبسّط". Frame-driven: every prop is a pure function of the frame.
 * glTF axes: +Y up, −Z anterior (frontal pole), +Z posterior (cerebellum). The left hemisphere is at −X (viewer's left when looking from above with the front at the top).
 *
 * Loading: a ThreeCanvas that mounts (or updates) AFTER Remotion's first ready-check is not drawn in headless capture, so the model must already be cached when the canvas mounts:
 * await `preloadBrain()` in the composition's calculateMetadata. (Late loading still works as a fallback for the first mount only if nothing else is waiting; do not rely on it.)
 */
export const BRAIN_GLB = 'medical/brain/fmc-brain.glb';

const cache: {scene: THREE.Group | null; promise: Promise<THREE.Group> | null} = {scene: null, promise: null};
const loadBrain = (): Promise<THREE.Group> => (cache.promise ??= new Promise((res, rej) => new GLTFLoader().load(staticFile(BRAIN_GLB), (g) => { cache.scene = g.scene; res(g.scene); }, undefined, rej)));

/** Call from a composition's calculateMetadata (awaited by Remotion before mounting) so the canvas mounts with the model already available. */
export const preloadBrain = loadBrain;

export type BrainProps = {
  /** which hemisphere's motor strip is highlighted */
  motor: 'left' | 'right' | 'none';
  /** 0..1 strength of the strip highlight (soft, never a glow) */
  motorAmount: number;
  opacity?: number;
  rotation: [number, number, number];
  scale?: number;
  position?: [number, number, number];
};

export const BrainModel: React.FC<BrainProps & {source: THREE.Group}> = ({source, motor, motorAmount, opacity = 1, rotation, scale = 1, position = [0, 0, 0]}) => {
  const group = useMemo(() => {
    const g = source.clone(true);
    g.traverse((o: any) => {
      if (!o.isMesh) return;
      const vc = !!o.geometry.attributes.color;
      if (o.name.startsWith('motor')) o.material = new THREE.MeshStandardMaterial({color: '#F4A33A', roughness: 0.55, transparent: true, opacity: 0, emissive: '#C8741C', emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
      else o.material = new THREE.MeshPhysicalMaterial({vertexColors: vc, color: vc ? '#ffffff' : '#d9b4a8', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.4, sheenColor: new THREE.Color('#ffd9cc'), transparent: true});
    });
    return g;
  }, [source]);
  group.traverse((o: any) => {
    if (!o.isMesh) return;
    if (o.name.startsWith('motor')) { const on = (motor === 'left' && o.name === 'motor_left') || (motor === 'right' && o.name === 'motor_right'); o.material.opacity = (on ? 0.82 * motorAmount : 0) * opacity; o.material.emissiveIntensity = 0.25 * motorAmount; }
    else o.material.opacity = opacity;
  });
  return <group position={position} rotation={rotation} scale={scale}><primitive object={group} /></group>;
};

const Cam: React.FC<{pos: [number, number, number]; target: [number, number, number]; fov: number}> = ({pos, target, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos); (camera as any).fov = fov; camera.lookAt(...target); camera.updateProjectionMatrix();
  return null;
};

/** Self-contained transparent 3D layer (own lights + camera) to composite over footage or a scrim. */
export const FMCBrain: React.FC<BrainProps & {width: number; height: number; camPos?: [number, number, number]; camTarget?: [number, number, number]; fov?: number}> = ({width, height, camPos = [0, 0, 6.6], camTarget = [0, 0, 0], fov = 30, ...rest}) => {
  const [handle] = useState(() => delayRender('fmc-brain-glb'));
  const [source, setSource] = useState<THREE.Group | null>(cache.scene);
  useEffect(() => { let alive = true; loadBrain().then((s) => alive && setSource(s)).catch((e) => cancelRender(new Error('FMC brain GLB failed to load: ' + String(e?.message ?? e)))); return () => { alive = false; }; }, []);
  useEffect(() => { if (!source) return; const t = setTimeout(() => continueRender(handle), 1500); return () => clearTimeout(t); }, [source, handle]);
  if (!source) return null;
  return (
    <ThreeCanvas width={width} height={height} camera={{fov, position: camPos, near: 0.05, far: 100}} gl={{antialias: true, alpha: true}}>
      <Cam pos={camPos} target={camTarget} fov={fov} />
      <hemisphereLight args={['#dbeeff', '#3b2a2a', 0.85]} />
      <directionalLight position={[2.5, 3, 4]} intensity={2.1} color="#fff4ea" />
      <directionalLight position={[-3, 2, 1.5]} intensity={0.8} color="#9fd8e6" />
      <directionalLight position={[0, 3, -2]} intensity={0.9} color="#ffffff" />
      <BrainModel source={source} {...rest} />
    </ThreeCanvas>
  );
};
