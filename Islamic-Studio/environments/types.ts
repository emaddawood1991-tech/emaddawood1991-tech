import type * as THREE from "three";
import type { SkySpec } from "../components/lighting/sky";

export type EnvSpec = {
  id: string; title: string; builder: string; lighting: string; sky: SkySpec; moon: boolean; sun?: number[];
  fog: [string, number]; camera: string; particles: string; ambience: string;
  rain?: boolean; /** false: empty street */ people?: boolean; mist?: boolean; birds?: boolean; garden?: boolean;
};
export type Lighting = { hemiSky: string; hemiGround: string; hemi: number; key: string; keyI: number; keyPos: number[]; lantern: number; exposure: number };
export type Built = { root: THREE.Group; update: (t: number) => void };
