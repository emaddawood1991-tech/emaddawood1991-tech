import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { SpringNumber } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep41-timeline.json";
import CROP from "../../public/ep41/crop.json";
import { Cam, Scene3, Box, City, Ground, Scale, Cap, APT, IslandShape, NAVY, GOLD, LIME, WHITE, FONT } from "./Ep41Graphics";

/**
 * STYLE 4 · Ep01 "One Penthouse or Ten Apartments?" · full episode PREVIEW.
 * Engines: Remotion + three.js (graphics), Blender (Emad v2 poses, NOT APPROVED likeness), original 2D Robot2 rig, Kokoro local voices (stand-ins).
 * Layout (1080x1920): 0-230 tag + source note · 250-1150 3D graphics + captions · 1160-1600 presenters · 1630-1740 subtitles.
 */
export const EP41_FRAMES = TL.frames;
export const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const lineF = (sceneId: string, who: string) => { const l = TL.lines.find((q) => q.scene === sceneId && q.who === who)!; return { s: l.sf - SC[sceneId].start, e: l.ef - SC[sceneId].start }; };

const Tag: React.FC<{ t: string }> = ({ t }) => <div style={{ position: "absolute", left: 46, right: 46, top: 70, fontFamily: theme.mono, fontSize: 25, color: "#8ea0c4", letterSpacing: ".05em" }}>{t}</div>;
const Note: React.FC<{ t: string; at?: number }> = ({ t, at = 0 }) => { const f = useCurrentFrame(); if (f < at) return null; return <div style={{ position: "absolute", left: 46, right: 46, top: 128, fontFamily: FONT, fontSize: 25, lineHeight: 1.3, color: "#9fb0d0", opacity: easeOutCubic((f - at) / 12) }}>{t}</div>; };

const S1: React.FC = () => {
  const f = useCurrentFrame(); const p = easeInOutCubic(f / SC.s1.len);
  return <AbsoluteFill><Scene3><Cam pos={[0, 7 - 1.5 * p, 30 - 6 * p]} look={[0, 3.6, 0]} /><Ground /><City skip={(i, j) => Math.abs(i - 6) < 4 && j > 11} /><group position={[0, 0, 2.5]} scale={0.78}><Scale f={f} build={clamp(f / 70)} tilt={interpolate(f, [30, 150], [0.2, 0.02], { extrapolateRight: "clamp" })} /></group></Scene3>
    <Tag t="STYLE 4 · HUMAN & AI · EP01 · ILLUSTRATIVE" /><Cap text="1 PENTHOUSE OR 10 APARTMENTS?" at={6} y={930} size={84} /></AbsoluteFill>;
};

const S2: React.FC = () => {
  const f = useCurrentFrame(); const a = lineF("s2", "A").s; const cams = f / SC.s2.len;
  return <AbsoluteFill><Scene3><Cam pos={[-3 + 6 * cams, 17 - 2 * cams, 15]} look={[0, 0, -3]} /><Ground /><City seed={5} />
    {APT.map((q, i) => {
      const k = easeOutCubic((f - 14 - i * 9) / 18); const vacant = i === 3 && f > a + 95; const sold = i === 7 && f > a + 150; const pulse = 0.55 + 0.45 * Math.sin((f - i * 7) * 0.22);
      return <group key={i}><Box p={[q.x, (q.h * k) / 2, q.z]} s={[1.1, Math.max(0.001, q.h * k), 1.1]} c={sold ? "#3a4256" : vacant ? "#4a1f26" : "#16233f"} e={sold ? "#555" : vacant ? "#FF5A4D" : LIME} ei={sold ? 0.1 : vacant ? 0.55 : 0.5 + 0.35 * pulse * (k > 0.98 ? 1 : 0)} />
        {k > 0.98 && !vacant && !sold && <mesh position={[q.x, q.h + 0.5 + 0.12 * Math.sin(f * 0.2 + i), q.z]}><sphereGeometry args={[0.12, 16, 12]} /><meshBasicMaterial color={LIME} /></mesh>}
        {sold && <Box p={[q.x, q.h + 0.55, q.z]} s={[1.3, 0.35, 0.12]} c="#C9A24B" e="#C9A24B" ei={0.6} />}</group>;
    })}</Scene3>
    <Tag t="ILLUSTRATIVE · NO RENTAL FIGURES SHOWN" /><Cap text="DIVERSIFICATION" at={a + 10} y={880} size={66} color={LIME} /><Cap text="CASH FLOW" at={a + 60} y={965} size={66} /><Cap text="FLEXIBILITY" at={a + 120} y={1050} size={66} color={GOLD} /></AbsoluteFill>;
};

const S3: React.FC = () => {
  const f = useCurrentFrame(); const p = easeInOutCubic(f / SC.s3.len);
  return <AbsoluteFill><Scene3 fogFar={46}><Cam pos={[0, 9, 10 - 20 * p]} look={[0, 0.8, -8 - 20 * p]} fov={55} /><Ground /><City seed={9} cols={13} rows={34} show={clamp(f / 90)} tint="#101c33" /></Scene3>
    <Tag t="ILLUSTRATIVE · NO SUPPLY NUMBERS SHOWN" /><Cap text="SUPPLY VS. DEMAND" at={lineF("s3", "A").s} y={960} size={80} /></AbsoluteFill>;
};

const S4: React.FC = () => {
  const f = useCurrentFrame(); const a = lineF("s4", "A").s; const draw = clamp(f / 60); const rise = easeOutCubic((f - 70) / 50);
  const pts = useMemo(() => IslandShape.getPoints(160).map((q) => new THREE.Vector3(q.x, 0.07, -q.y)), []);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [pts]);
  const orbit = (f / SC.s4.len) * 0.9;
  return <AbsoluteFill><Scene3 fogFar={40}><Cam pos={[Math.sin(orbit - 0.6) * 15, 8 - 1.2 * (f / SC.s4.len), Math.cos(orbit - 0.6) * 15]} look={[0, 1.0, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[70, 70]} /><meshStandardMaterial color="#071426" roughness={0.35} metalness={0.5} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><extrudeGeometry args={[IslandShape, { depth: 0.12, bevelEnabled: false }]} /><meshStandardMaterial color="#0d1830" emissive={LIME} emissiveIntensity={0.05 + 0.1 * draw} roughness={0.8} /></mesh>
    <primitive object={(() => { const g = geo.clone(); g.setDrawRange(0, Math.floor(160 * draw)); return new THREE.Line(g, new THREE.LineBasicMaterial({ color: LIME })); })()} />
    {[[-2.0, -0.2, 0.5], [-1.1, 0.5, 0.65], [1.4, 0.7, 0.55], [2.2, -0.4, 0.45], [0.2, -1.2, 0.5]].map((b, i) => <Box key={i} p={[b[0], 0.12 + b[2] / 2, b[1]]} s={[0.5, b[2], 0.5]} c="#16233f" e="#2d4d86" ei={0.2} />)}
    <Box p={[0.1, 0.12 + (1.9 * rise) / 2, 0.2]} s={[0.9, Math.max(0.001, 1.9 * rise), 0.9]} c="#1b2c52" e={GOLD} ei={0.55} /><Box p={[0.1, 0.12 + 1.9 * rise + 0.05, 0.2]} s={[1.0, 0.1, 1.0]} c={GOLD} e={GOLD} ei={0.7} /></Scene3>
    <Tag t="ILLUSTRATIVE ISLAND OUTLINE · CONCEPTUAL TOWER · NOT TO SCALE" />
    {["UNIQUE VIEW", "WATERFRONT", "RARE ADDRESS", "LIMITED SUPPLY"].map((t, i) => <Cap key={t} text={t} at={a + 10 + i * 42} y={870 + i * 70} size={54} color={i % 2 ? WHITE : LIME} />)}</AbsoluteFill>;
};

const S5: React.FC = () => {
  const f = useCurrentFrame(); const a = lineF("s5", "A").s; const t1 = a + 110, t2 = a + 205;
  const b1 = easeOutCubic((f - t1) / 40), b2 = easeOutCubic((f - t2) / 60); const ang = 0.5 + f * 0.0022;
  return <AbsoluteFill><Scene3 fogFar={50}><Cam pos={[Math.sin(ang) * 23, 7, Math.cos(ang) * 23]} look={[0, 2.4, 0]} fov={44} /><Ground />
    <Box p={[-2.4, (4.328 * 0.3 * b1) / 2, 0]} s={[1.5, Math.max(0.001, 4.328 * 0.3 * b1), 1.5]} c="#1a2a4e" e="#3f78ff" ei={0.45} />
    <Box p={[2.4, (11.344 * 0.3 * b2) / 2, 0]} s={[1.5, Math.max(0.001, 11.344 * 0.3 * b2), 1.5]} c="#241f12" e={LIME} ei={0.5} />
    <gridHelper args={[16, 16, "#1b2c52", "#101a30"]} /></Scene3>
    <div style={{ position: "absolute", left: 60, top: 250, fontFamily: FONT, color: WHITE, fontSize: 31, fontWeight: 700 }}>BULGARI RESIDENCES · MEDIAN APARTMENT PRICE</div>
    {f >= t1 && <div style={{ position: "absolute", left: 60, top: 300, fontFamily: FONT, color: "#7fa6ff" }}><div style={{ fontSize: 30, fontWeight: 700 }}>2021 · median of 33 sales</div><SpringNumber from={0} to={4328} start={t1} prefix="AED " size={72} color="#7fa6ff" /><div style={{ fontSize: 28, color: "#9fb0d0" }}>per sq ft</div></div>}
    {f >= t2 && <div style={{ position: "absolute", right: 60, top: 300, textAlign: "right", fontFamily: FONT, color: LIME }}><div style={{ fontSize: 30, fontWeight: 700 }}>2025 · median of 18 sales</div><div style={{ display: "flex", justifyContent: "flex-end" }}><SpringNumber from={0} to={11344} start={t2} prefix="AED " size={72} color={LIME} /></div><div style={{ fontSize: 28, color: "#9fb0d0" }}>per sq ft</div></div>}
    <Tag t="HISTORICAL MEDIANS · ONE THIRD-PARTY ANALYSIS" /><Note at={a + 100} t="Source: third-party analysis of Dubai Land Department transactions (DXB Interact), data pulled 1 Sep 2026. Small samples; 2026 prices lower. Not an investor's realised profit." />
    <Cap text="MEDIAN PRICE ≠ INVESTOR PROFIT" at={a + 330} y={880} size={58} color={GOLD} /><Cap text="HISTORICAL PERFORMANCE ≠ GUARANTEED RETURNS" at={a + 390} y={1010} size={40} color={WHITE} /></AbsoluteFill>;
};

const S6: React.FC = () => {
  const f = useCurrentFrame(); const a = lineF("s6", "A").s; const p = easeInOutCubic(f / (a + 60)); const rise = easeOutCubic((f - a) / 50);
  return <AbsoluteFill><Scene3 fogFar={50}><Cam pos={[-6 + 9 * p, 8 - 2.2 * p, 12 - 7 * p]} look={[2 * p, 1.2, -1 - 4 * p]} fov={48} /><Ground /><City seed={11} cols={13} rows={16} />
    <Box p={[3, (2.6 * rise) / 2, -5]} s={[1.0, Math.max(0.001, 2.6 * rise), 1.0]} c="#1b2c52" e={GOLD} ei={0.5} /><Box p={[3, 2.6 * rise + 0.05, -5]} s={[1.15, 0.1, 1.15]} c={GOLD} e={GOLD} ei={0.7} />
    <mesh position={[3, 0.03, -5]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.0 + (f % 40) * 0.05, 1.05 + (f % 40) * 0.05, 48]} /><meshBasicMaterial color={GOLD} transparent opacity={clamp(1 - (f % 40) / 40) * rise} /></mesh></Scene3>
    <Tag t="CONCEPTUAL TOWER · NOT THE REAL BUILDING · NOT BULGARI" /><Note at={a} t="Sources: Gulf News (5 Mar 2026), EdgeProp, McCone Properties register table. Not independently verified with the Dubai Land Department. A record sale is not the market." />
    <Cap text="AMAN RESIDENCES DUBAI" at={a + 10} y={880} size={58} color={GOLD} sub="Penthouse sale reported March 2026" /><Cap text="AMOUNT NOT SHOWN" at={a + 70} y={1040} size={48} color={WHITE} sub="Reported AED 422 m vs. register table AED 356 m" /></AbsoluteFill>;
};

const L1 = ["Diversified rental income", "Multiple tenants", "Potentially greater selling flexibility", "More property management", "Vacancy and maintenance exposure"];
const L2 = ["Exceptional property scarcity", "Potential capital appreciation", "Concentrated investment risk", "Potentially limited buyer pool", "Significant ownership costs"];
const S7: React.FC = () => {
  const f = useCurrentFrame(); const a = lineF("s7", "A").s; const orb = f * 0.004;
  const Item: React.FC<{ t: string; i: number; c: string; at: number; neg?: boolean }> = ({ t, i, c, at, neg }) => { const k = easeOutCubic((f - at - i * 16) / 14); return <div style={{ opacity: k, transform: `translateX(${(1 - k) * 80}px)`, display: "flex", alignItems: "center", gap: 18, margin: "9px 0", fontSize: 40, fontWeight: 700, color: WHITE }}><span style={{ width: 20, height: 20, borderRadius: 6, background: neg && i >= 3 ? "#FF8A5B" : c, boxShadow: `0 0 18px ${c}` }} />{t}</div>; };
  return <AbsoluteFill><Scene3 fogFar={44}><Cam pos={[Math.sin(orb) * 15, 9, Math.cos(orb) * 15]} look={[0, 1, -4]} /><Ground /><City seed={21} /></Scene3>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#060b16cc,#060b16ee)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 215, fontFamily: FONT }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: LIME, opacity: easeOutCubic(f / 12) }}>TEN APARTMENTS</div>{L1.map((t, i) => <Item key={t} t={t} i={i} c={LIME} at={20} neg />)}
      <div style={{ fontSize: 54, fontWeight: 900, color: GOLD, marginTop: 40, opacity: easeOutCubic((f - a) / 12) }}>ONE PENTHOUSE</div>{L2.map((t, i) => <Item key={t} t={t} i={i} c={GOLD} at={a + 14} neg />)}
    </div><Tag t="ILLUSTRATIVE COMPARISON · BOTH OPTIONS PRESENTED FAIRLY" /></AbsoluteFill>;
};

const S8: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Scene3><Cam pos={[0, 6, 30 - 3 * (f / SC.s8.len)]} look={[0, 3.2, 0]} /><Ground /><City seed={3} skip={(i, j) => Math.abs(i - 6) < 4 && j > 11} /><group scale={0.78}><Scale f={f} build={1} tilt={0.03 * Math.sin(f * 0.07)} /></group></Scene3>
    <Tag t="STYLE 4 · HUMAN & AI · EPISODE 01" /><Note t="Educational content only, not financial advice. Historical prices are not guaranteed returns. Illustrative graphics, not to scale." />
    <Cap text="1 OR 10?" at={4} y={880} size={110} color={LIME} /><Cap text="WHAT WOULD YOU BUY?" at={30} y={1030} size={56} /><Cap text="FOLLOW @agentoon.ai" at={60} y={1110} size={44} color={GOLD} /></AbsoluteFill>;
};
export const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };

// ---------------- presenters
const EM_H = 440; const MAN_PX = 919; const ES = EM_H / MAN_PX; // display scale for Emad stills (rendered 1080x1920, man 1356 px tall)
const EMW = CROP.w * ES, EMH = CROP.h * ES;
const FEET = 1600;
const Cast: React.FC = () => {
  const f = useCurrentFrame();
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 2);
  const sceneId = [...TL.scenes].reverse().find((s) => f >= s.start)!.id;
  const eEnv = TL.lipE[f] ?? 0; const speakingE = cur?.who === "D"; const speakingR = cur?.who === "A";
  const pointing = ["s4", "s5", "s6"].includes(sceneId);
  let pose = "idle";
  if (speakingE) pose = eEnv > 0.3 ? (pointing ? "point" : "talk") : "talk2"; else if (speakingR) pose = "listen"; else pose = "idle";
  if (sceneId === "s8" && f > TL.lines[TL.lines.length - 1].ef - 6) pose = "smile";
  const bob = Math.sin(f / 17) * 2.5 + (speakingE ? Math.sin(f / 5) * 1.5 : 0);
  const names = ["idle", "talk", "talk2", "point", "listen", "smile"];
  const rLines = TL.lines.filter((l) => l.who === "A");
  const gestures: Gest2[] = rLines.map((l) => ({ type: ["s5", "s6"].includes(l.scene) ? "present" : "explain", from: l.sf + 6, to: l.ef - 4, hand: "R" as const }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: rLines.map((l) => [l.sf, l.ef] as [number, number]), gestures, seed: 3 });
  const rw = 250;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 40, top: FEET - EMH + bob, width: EMW, height: EMH }}>
        {names.map((n) => <Img key={n} src={staticFile(`ep41/e_${n}.png`)} style={{ position: "absolute", inset: 0, width: EMW, height: EMH, opacity: pose === n ? 1 : 0 }} />)}
      </div>
      <div style={{ position: "absolute", left: 560, top: FEET - 262 * (rw / 200) + bob * 0.4 }}><Robot2 pose={rp} width={rw} shadow /></div>
    </AbsoluteFill>);
};

export const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? GOLD : LIME;
  const parts = l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]; const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1640, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 26, letterSpacing: ".08em" }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur.trim()}</div>;
};

export const Ep41: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {TL.scenes.map((s) => { const C = SCENES[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep41-mix.wav")} />
  </AbsoluteFill>
);
