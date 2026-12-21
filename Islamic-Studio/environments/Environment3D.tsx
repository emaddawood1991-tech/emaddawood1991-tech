import { useEffect, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import tokens from "../presets/tokens.json";
import { builders, environments } from "./index";
import { makeSky } from "../components/lighting/sky";
import { loop, moves } from "../components/cameras/cameras";
import { waterQuality } from "../components/water/water";
import { birds, floaters, mist, rain } from "../components/particles/particles";

type Engine = { render: (t: number, p: number) => void; dispose: () => void };

const build = (el: HTMLCanvasElement, name: string, width: number, height: number, seamless: boolean, move?: string, fast = false): Engine => {
  const spec = environments[name];
  const L = (tokens.lighting as any)[spec.lighting];
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: !fast, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = L.exposure;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(spec.fog[0], spec.fog[1]);
  const sky = makeSky(spec.sky, spec.sun);
  scene.add(sky.mesh);
  scene.add(new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemi));
  const key = new THREE.DirectionalLight(L.key, L.keyI);
  key.position.set(...(L.keyPos as [number, number, number]));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 70 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  scene.add(key);

  waterQuality.scale = fast ? 0.5 : 1;
  const env = builders[spec.builder](spec, L);
  // fast mode: shadows baked once from a fixed pose, so every render tab gets identical ones
  if (fast) { renderer.shadowMap.autoUpdate = false; env.update(0); renderer.shadowMap.needsUpdate = true; }
  scene.add(env.root);
  const extras: { obj: THREE.Object3D; set: (t: number) => void }[] = [];
  if (spec.particles !== "none") extras.push(floaters(spec.particles as "motes"));
  if (spec.rain) extras.push(rain());
  if (spec.mist) extras.push(mist());
  if (spec.birds) extras.push(birds([-2, spec.builder === "balcony" ? 6 : 13, spec.builder === "balcony" ? -20 : -22]));
  extras.forEach((e) => scene.add(e.obj));

  const portrait = height > width;
  const camera = new THREE.PerspectiveCamera(portrait ? 58 : 44, width / height, 0.1, 400);
  const mv = moves[move ?? spec.camera];
  const path = seamless ? loop(mv) : mv;

  return {
    render: (t, p) => {
      sky.set(t);
      env.update(t);
      extras.forEach((e) => e.set(t));
      const s = path(p);
      camera.position.set(...s.pos);
      // wide frames see less height, so aim a little lower to keep the architecture centred
      camera.lookAt(s.look[0], s.look[1] - (portrait ? 0 : 1.1), s.look[2]);
      renderer.render(scene, camera);
    },
    dispose: () => { renderer.dispose(); renderer.forceContextLoss(); },
  };
};

export const Environment3D = ({ name, seamless = false, move, at, quality = 1 }: { name: string; seamless?: boolean; move?: string; at?: number; /** <1 renders the 3D plate smaller and upscales it */ quality?: number }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const w = Math.round(width * quality), h = Math.round(height * quality);
  useLayoutEffect(() => {
    engine.current ??= build(ref.current!, name, w, h, seamless, move, quality < 1);
    engine.current.render(frame / fps + 2, at ?? frame / Math.max(durationInFrames - 1, 1));
  }, [frame, name, width, height, seamless, move, at, fps, durationInFrames]);
  useEffect(() => () => { engine.current?.dispose(); engine.current = null; }, [name, width, height]);
  return (
    <AbsoluteFill style={{ background: "#081525" }}>
      <canvas ref={ref} width={w} height={h} style={{ width, height }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 58%, rgba(4,8,16,0.5))" }} />
    </AbsoluteFill>
  );
};
