import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, easeInOutCubic, easeOutCubic, rng } from "../fx/math";
import { SpringNumber } from "../fx/data";
import { FPS, H, W, theme } from "../fx/theme";

/**
 * STYLE 4 · Ep01 "One Penthouse or Ten Apartments?" · CHARACTER-FREE graphics prep (maps, scale, bars, numbers, comparison).
 * Engine: Remotion + three.js (@remotion/three). ALL geometry is procedural and ILLUSTRATIVE (not geographically accurate; not to scale).
 * Numbers come only from episodes/41-.../data/SOURCES.md. Presenters are intentionally absent until the owner approves the Emad character.
 */
export const NAVY = "#060b16", LIME = theme.lime, GOLD = "#C9A24B", WHITE = "#F4F6FA";
export const SCENES = { s1: 150, s2: 240, s3: 150, s4: 210, s5: 240, s6: 180, s7: 270, s8: 150 };
export const EP41G_FRAMES = Object.values(SCENES).reduce((a, b) => a + b, 0);
export const FONT = theme.body;

export const Cam: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov?: number }> = ({ pos, look, fov = 42 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { camera.position.set(...pos); camera.fov = fov; camera.lookAt(...look); camera.updateProjectionMatrix(); });
  return null;
};
export const Scene3: React.FC<{ children: React.ReactNode; fogFar?: number }> = ({ children, fogFar = 60 }) => (
  <ThreeCanvas width={W} height={H} style={{ position: "absolute", inset: 0 }} gl={{ antialias: true }}>
    <color attach="background" args={[NAVY]} />
    <fog attach="fog" args={[NAVY, 14, fogFar]} />
    <ambientLight intensity={0.55} /><directionalLight position={[6, 12, 8]} intensity={2.1} color="#dfe8ff" /><directionalLight position={[-8, 4, -6]} intensity={1.2} color={LIME} />
    {children}
  </ThreeCanvas>
);
export const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; e?: string; ei?: number; o?: number }> = ({ p, s, c, e, ei = 0, o = 1 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} emissive={e ?? "#000"} emissiveIntensity={ei} roughness={0.55} metalness={0.25} transparent={o < 1} opacity={o} /></mesh>
);

/** procedural dark city: blocks on a street grid, deterministic */
export const City: React.FC<{ seed?: number; cols?: number; rows?: number; sway?: number; show?: number; tint?: string; skip?: (i: number, j: number) => boolean }> = ({ seed = 3, cols = 13, rows = 22, show = 1, tint = "#0e1a2f", skip }) => {
  const items = useMemo(() => {
    const r = rng(seed); const out: { x: number; z: number; h: number; w: number; d: number; k: number }[] = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (skip && skip(i, j)) continue;
      const h = 0.25 + Math.pow(r(), 2.2) * 3.2; out.push({ x: (i - cols / 2) * 1.5, z: (j - rows / 2) * 1.5 - 8, h, w: 0.75 + r() * 0.4, d: 0.75 + r() * 0.4, k: r() });
    }
    return out;
  }, [seed, cols, rows]);
  return <group>{items.map((b, n) => (n / items.length < show) && <Box key={n} p={[b.x, b.h / 2, b.z]} s={[b.w, b.h, b.d]} c={tint} e="#1f3a6b" ei={0.12 + 0.2 * b.k} />)}</group>;
};
export const Ground: React.FC = () => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -8]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#070d1a" roughness={0.9} /></mesh>;

/** 3D investment scale: beam + two pans; left pan = ten apartments, right pan = one penthouse */
export const Scale: React.FC<{ f: number; tilt: number; build?: number }> = ({ f, tilt, build = 1 }) => {
  const ang = tilt; const L = 3.2;
  const apart = Array.from({ length: 10 }, (_, i) => ({ x: (i % 5 - 2) * 0.46, z: (Math.floor(i / 5) - 0.5) * 0.5, i }));
  return (
    <group position={[0, 0, 0]}>
      <Box p={[0, 1.7, 0]} s={[0.18, 3.4, 0.18]} c="#2a3550" /><Box p={[0, 0.05, 0]} s={[1.6, 0.1, 1.0]} c="#1a2238" />
      <group position={[0, 3.35, 0]} rotation={[0, 0, ang]}>
        <Box p={[0, 0, 0]} s={[L * 2, 0.12, 0.16]} c={GOLD} e={GOLD} ei={0.15} />
        <group position={[-L, 0, 0]} rotation={[0, 0, -ang]}>
          <Box p={[0, -1.2, 0]} s={[2.5, 0.08, 1.2]} c="#34415f" />
          {apart.map((a) => { const k = clamp((build * 12 - a.i) / 2); const h = 0.8 * easeOutCubic(k); return <Box key={a.i} p={[a.x, -1.16 + h / 2, a.z]} s={[0.36, Math.max(0.001, h), 0.36]} c="#16233f" e={LIME} ei={0.55} />; })}
        </group>
        <group position={[L, 0, 0]} rotation={[0, 0, -ang]}>
          <Box p={[0, -1.2, 0]} s={[2.5, 0.08, 1.2]} c="#34415f" />
          {(() => { const h = 2.3 * easeOutCubic(clamp((build * 12 - 4) / 5)); return <><Box p={[0, -1.16 + h / 2, 0]} s={[0.9, Math.max(0.001, h), 0.9]} c="#18284a" e={GOLD} ei={0.5} /><Box p={[0, -1.16 + h + 0.04, 0]} s={[1.0, 0.08, 1.0]} c={GOLD} e={GOLD} ei={0.6} /></>; })()}
        </group>
      </group>
    </group>
  );
};

export const Cap: React.FC<{ text: string; sub?: string; at?: number; y?: number; color?: string; size?: number }> = ({ text, sub, at = 0, y = 1500, color = WHITE, size = 78 }) => {
  const f = useCurrentFrame(); const t = easeOutCubic((f - at) / 14); if (f < at) return null;
  return <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: FONT, color, opacity: t, transform: `translateY(${(1 - t) * 34}px)` }}>
    <div style={{ fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.04, textShadow: "0 6px 30px #000a" }}>{text}</div>
    {sub && <div style={{ marginTop: 18, fontWeight: 600, fontSize: 36, color: "#b9c4dc" }}>{sub}</div>}
  </div>;
};
export const Tag: React.FC<{ t: string; c?: string }> = ({ t, c = "#8ea0c4" }) => <div style={{ position: "absolute", left: 46, top: 84, fontFamily: theme.mono, fontSize: 27, color: c, letterSpacing: ".06em" }}>{t}</div>;
const Foot: React.FC<{ t: string }> = ({ t }) => <div style={{ position: "absolute", left: 46, right: 46, bottom: 120, fontFamily: FONT, fontSize: 29, lineHeight: 1.3, color: "#9fb0d0" }}>{t}</div>;

// ---------------- scenes
const S1: React.FC = () => {
  const f = useCurrentFrame(); const p = easeInOutCubic(f / SCENES.s1);
  return <AbsoluteFill><Scene3><Cam pos={[0, 7 - 1.5 * p, 30 - 6 * p]} look={[0, 3.0, 0]} /><Ground /><City skip={(i, j) => Math.abs(i - 6) < 4 && j > 11} /><group position={[0, 0, 2.5]} scale={0.78}><Scale f={f} build={clamp(f / 70)} tilt={interpolate(f, [30, 150], [0.2, 0.02], { extrapolateRight: "clamp" })} /></group></Scene3>
    <Tag t="STYLE 4 · EP01 · GRAPHICS PREP" /><Cap text="1 PENTHOUSE OR 10 APARTMENTS?" at={6} y={1480} size={86} /></AbsoluteFill>;
};

export const APT = Array.from({ length: 10 }, (_, i) => { const r = rng(40 + i); return { x: (i % 5 - 2) * 2.7 + (r() - 0.5) * 0.8, z: -3.5 + Math.floor(i / 5) * 4.4 + (r() - 0.5) * 1.2, h: 1.6 + r() * 1.3 }; });
const S2: React.FC = () => {
  const f = useCurrentFrame(); const cams = interpolate(f, [0, 240], [0, 1]);
  return <AbsoluteFill><Scene3><Cam pos={[-3 + 6 * cams, 17 - 2 * cams, 15]} look={[0, 0, -3]} /><Ground /><City seed={5} skip={(i, j) => false} />
    {APT.map((a, i) => {
      const k = easeOutCubic((f - 14 - i * 9) / 18); const vacant = i === 3 && f > 130; const sold = i === 7 && f > 175; const pulse = 0.55 + 0.45 * Math.sin((f - i * 7) * 0.22);
      return <group key={i}><Box p={[a.x, (a.h * k) / 2, a.z]} s={[1.1, Math.max(0.001, a.h * k), 1.1]} c={sold ? "#3a4256" : vacant ? "#4a1f26" : "#16233f"} e={sold ? "#555" : vacant ? "#FF5A4D" : LIME} ei={sold ? 0.1 : vacant ? 0.55 : 0.5 + 0.35 * pulse * (k > 0.98 ? 1 : 0)} />
        {k > 0.98 && !vacant && !sold && <mesh position={[a.x, a.h + 0.5 + 0.12 * Math.sin(f * 0.2 + i), a.z]}><sphereGeometry args={[0.12, 16, 12]} /><meshBasicMaterial color={LIME} /></mesh>}
        {sold && <Box p={[a.x, a.h + 0.55, a.z]} s={[1.3, 0.35, 0.12]} c="#C9A24B" e="#C9A24B" ei={0.6} />}</group>;
    })}</Scene3>
    <Tag t="ILLUSTRATIVE · NO RENTAL FIGURES SHOWN" /><Cap text="DIVERSIFICATION" at={20} y={1380} size={70} color={LIME} /><Cap text="CASH FLOW" at={80} y={1480} size={70} /><Cap text="FLEXIBILITY" at={140} y={1580} size={70} color={GOLD} /></AbsoluteFill>;
};

const S3: React.FC = () => {
  const f = useCurrentFrame(); const p = f / SCENES.s3;
  return <AbsoluteFill><Scene3 fogFar={46}><Cam pos={[0, 9, 10 - 20 * easeInOutCubic(p)]} look={[0, 0.8, -8 - 20 * easeInOutCubic(p)]} fov={55} /><Ground /><City seed={9} cols={13} rows={34} show={clamp(f / 90)} tint="#101c33" /></Scene3>
    <Tag t="ILLUSTRATIVE · NO SUPPLY NUMBERS SHOWN" /><Cap text="SUPPLY VS. DEMAND" at={10} y={1500} size={88} /></AbsoluteFill>;
};

export const IslandShape = (() => { const s = new THREE.Shape(); s.moveTo(-3.1, -1.2); s.bezierCurveTo(-3.6, 0.9, -1.6, 2.5, 0.6, 2.2); s.bezierCurveTo(2.8, 1.9, 3.7, 0.2, 3.1, -1.3); s.bezierCurveTo(2.0, -2.2, -2.2, -2.3, -3.1, -1.2); return s; })();
const S4: React.FC = () => {
  const f = useCurrentFrame(); const draw = clamp(f / 60); const rise = easeOutCubic((f - 70) / 50);
  const pts = useMemo(() => IslandShape.getPoints(160).map((p) => new THREE.Vector3(p.x, 0.07, -p.y)), []);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [pts]);
  const orbit = f / SCENES.s4 * 0.9;
  return <AbsoluteFill><Scene3 fogFar={40}><Cam pos={[Math.sin(orbit - 0.6) * 15, 8 - 1.2 * (f / 210), Math.cos(orbit - 0.6) * 15]} look={[0, 1.0, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[70, 70]} /><meshStandardMaterial color="#071426" roughness={0.35} metalness={0.5} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}><extrudeGeometry args={[IslandShape, { depth: 0.12, bevelEnabled: false }]} /><meshStandardMaterial color="#0d1830" emissive={LIME} emissiveIntensity={0.05 + 0.1 * draw} roughness={0.8} /></mesh>
    <primitive object={new THREE.Line(geo.clone().setDrawRange(0, Math.floor(160 * draw)), new THREE.LineBasicMaterial({ color: LIME }))} />
    {[[-2.0, -0.2, 0.5], [-1.1, 0.5, 0.65], [1.4, 0.7, 0.55], [2.2, -0.4, 0.45], [0.2, -1.2, 0.5]].map((b, i) => <Box key={i} p={[b[0], 0.12 + b[2] / 2, b[1]]} s={[0.5, b[2], 0.5]} c="#16233f" e="#2d4d86" ei={0.2} />)}
    <Box p={[0.1, 0.12 + 1.9 * rise / 2, 0.2]} s={[0.9, Math.max(0.001, 1.9 * rise), 0.9]} c="#1b2c52" e={GOLD} ei={0.55} /><Box p={[0.1, 0.12 + 1.9 * rise + 0.05, 0.2]} s={[1.0, 0.1, 1.0]} c={GOLD} e={GOLD} ei={0.7} /></Scene3>
    <Tag t="ILLUSTRATIVE ISLAND OUTLINE · CONCEPTUAL TOWER · NOT TO SCALE" />
    {["UNIQUE VIEW", "WATERFRONT", "RARE ADDRESS", "LIMITED SUPPLY"].map((t, i) => <Cap key={t} text={t} at={90 + i * 24} y={1300 + i * 100} size={60} color={i % 2 ? WHITE : LIME} />)}</AbsoluteFill>;
};

const S5: React.FC = () => {
  const f = useCurrentFrame(); const b1 = easeOutCubic((f - 20) / 40), b2 = easeOutCubic((f - 75) / 60); const ang = 0.5 + f * 0.003;
  return <AbsoluteFill><Scene3 fogFar={50}><Cam pos={[Math.sin(ang) * 15, 5.5, Math.cos(ang) * 15]} look={[0, 2.2, 0]} fov={44} /><Ground />
    <Box p={[-2.4, (4.328 * 0.3 * b1) / 2, 0]} s={[1.5, Math.max(0.001, 4.328 * 0.3 * b1), 1.5]} c="#1a2a4e" e="#3f78ff" ei={0.45} />
    <Box p={[2.4, (11.344 * 0.3 * b2) / 2, 0]} s={[1.5, Math.max(0.001, 11.344 * 0.3 * b2), 1.5]} c="#241f12" e={LIME} ei={0.5} />
    <gridHelper args={[16, 16, "#1b2c52", "#101a30"]} /></Scene3>
    <div style={{ position: "absolute", left: 60, top: 150, fontFamily: FONT, color: WHITE }}><div style={{ fontSize: 34, fontWeight: 700, color: "#9fb0d0" }}>BULGARI RESIDENCES · MEDIAN APARTMENT PRICE</div></div>
    <div style={{ position: "absolute", left: 60, top: 230, fontFamily: FONT, color: "#7fa6ff" }}><div style={{ fontSize: 34, fontWeight: 700 }}>2021 · median of 33 sales</div><SpringNumber from={0} to={4328} start={24} prefix="AED " size={76} color="#7fa6ff" /><div style={{ fontSize: 30, color: "#9fb0d0" }}>per sq ft</div></div>
    <div style={{ position: "absolute", right: 60, top: 230, textAlign: "right", fontFamily: FONT, color: LIME }}><div style={{ fontSize: 34, fontWeight: 700 }}>2025 · median of 18 sales</div><div style={{ display: "flex", justifyContent: "flex-end" }}><SpringNumber from={0} to={11344} start={80} prefix="AED " size={76} color={LIME} /></div><div style={{ fontSize: 30, color: "#9fb0d0" }}>per sq ft</div></div>
    <Cap text="MEDIAN PRICE ≠ INVESTOR PROFIT" at={130} y={1420} size={62} color={GOLD} /><Cap text="HISTORICAL PERFORMANCE ≠ GUARANTEED RETURNS" at={165} y={1590} size={44} color={WHITE} />
    <Foot t="Source: third-party analysis of Dubai Land Department transactions (DXB Interact), data pulled 1 Sep 2026. Small samples; medians shift with unit mix; 2026 prices lower. Not an investor's realised profit." /></AbsoluteFill>;
};

const S6: React.FC = () => {
  const f = useCurrentFrame(); const p = easeInOutCubic(f / 150); const rise = easeOutCubic((f - 90) / 50);
  return <AbsoluteFill><Scene3 fogFar={50}><Cam pos={[-6 + 9 * p, 8 - 2.2 * p, 12 - 7 * p]} look={[2 * p, 1.2, -1 - 4 * p]} fov={48} /><Ground /><City seed={11} cols={13} rows={16} />
    <Box p={[3, 2.6 * rise / 2, -5]} s={[1.0, Math.max(0.001, 2.6 * rise), 1.0]} c="#1b2c52" e={GOLD} ei={0.5} /><Box p={[3, 2.6 * rise + 0.05, -5]} s={[1.15, 0.1, 1.15]} c={GOLD} e={GOLD} ei={0.7} />
    <mesh position={[3, 0.03, -5]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.0 + (f % 40) * 0.05, 1.05 + (f % 40) * 0.05, 48]} /><meshBasicMaterial color={GOLD} transparent opacity={clamp(1 - (f % 40) / 40) * rise} /></mesh></Scene3>
    <Tag t="CONCEPTUAL TOWER · NOT THE REAL BUILDING · NOT BULGARI" /><Cap text="AMAN RESIDENCES DUBAI" at={80} y={1150} size={64} color={GOLD} sub="Penthouse sale reported March 2026" />
    <Cap text="AMOUNT NOT SHOWN" at={120} y={1370} size={50} color={WHITE} sub="Reported AED 422 m vs. register table AED 356 m: sources conflict" />
    <Foot t="Sources: Gulf News (5 Mar 2026), EdgeProp, McCone Properties register table. Not independently verified with the Dubai Land Department. A record sale is not the market." /></AbsoluteFill>;
};

const L1 = ["Diversified rental income", "Multiple tenants", "Potentially greater selling flexibility", "More property management", "Vacancy and maintenance exposure"];
const L2 = ["Exceptional property scarcity", "Potential capital appreciation", "Concentrated investment risk", "Potentially limited buyer pool", "Significant ownership costs"];
const S7: React.FC = () => {
  const f = useCurrentFrame(); const orb = f * 0.004;
  const Item: React.FC<{ t: string; i: number; c: string; at: number; neg?: boolean }> = ({ t, i, c, at, neg }) => { const k = easeOutCubic((f - at - i * 16) / 14); return <div style={{ opacity: k, transform: `translateX(${(1 - k) * 80}px)`, display: "flex", alignItems: "center", gap: 20, margin: "16px 0", fontSize: 46, fontWeight: 700, color: WHITE }}><span style={{ width: 22, height: 22, borderRadius: 6, background: neg && i >= 3 ? "#FF8A5B" : c, boxShadow: `0 0 18px ${c}` }} />{t}</div>; };
  return <AbsoluteFill><Scene3 fogFar={44}><Cam pos={[Math.sin(orb) * 15, 9, Math.cos(orb) * 15]} look={[0, 1, -4]} /><Ground /><City seed={21} /></Scene3>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#060b16cc,#060b16ee)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 200, fontFamily: FONT }}>
      <div style={{ fontSize: 62, fontWeight: 900, color: LIME, opacity: easeOutCubic(f / 12) }}>TEN APARTMENTS</div>{L1.map((t, i) => <Item key={t} t={t} i={i} c={LIME} at={10} neg />)}
      <div style={{ fontSize: 62, fontWeight: 900, color: GOLD, marginTop: 70, opacity: easeOutCubic((f - 120) / 12) }}>ONE PENTHOUSE</div>{L2.map((t, i) => <Item key={t} t={t} i={i} c={GOLD} at={130} neg />)}
    </div><Tag t="ILLUSTRATIVE COMPARISON · BOTH OPTIONS PRESENTED FAIRLY" /></AbsoluteFill>;
};

const S8: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Scene3><Cam pos={[0, 6, 30 - 3 * (f / 150)]} look={[0, 3.0, 0]} /><Ground /><City seed={3} skip={(i, j) => Math.abs(i - 6) < 4 && j > 11} /><group scale={0.78}><Scale f={f} build={1} tilt={0.03 * Math.sin(f * 0.07)} /></group></Scene3>
    <Cap text="1 OR 10?" at={4} y={1230} size={120} color={LIME} /><Cap text="WHAT WOULD YOU BUY?" at={30} y={1420} size={64} /><Cap text="FOLLOW @agentoon.ai" at={60} y={1560} size={54} color={GOLD} />
    <Foot t="Educational content only, not financial advice. Historical prices are not guaranteed returns. Illustrative graphics; not to scale." /></AbsoluteFill>;
};

export const Ep41Graphics: React.FC = () => {
  let t = 0; const seq = (n: number, C: React.FC) => { const from = t; t += n; return <Sequence key={from} from={from} durationInFrames={n}><C /></Sequence>; };
  return <AbsoluteFill style={{ background: NAVY }}>{[seq(SCENES.s1, S1), seq(SCENES.s2, S2), seq(SCENES.s3, S3), seq(SCENES.s4, S4), seq(SCENES.s5, S5), seq(SCENES.s6, S6), seq(SCENES.s7, S7), seq(SCENES.s8, S8)]}</AbsoluteFill>;
};
