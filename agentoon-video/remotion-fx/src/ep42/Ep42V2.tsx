import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep42v2-timeline.json";
import { Cam, Scene3, Box } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { StudioV2, StudioFloorV2, GOLD2 as GOLD, IVORY, NAVY2 as NAVY, GRAPH, GREEN2 as GREEN, RED2 as RED } from "../style4/studio/StudioV2";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Ep02 V2 "Luxury cinematic revision".
 * Engines: Remotion + three.js (tower), owner aerial photo as the only geographic plate (real OSM data still blocked, see data/BLOCKERS.md), 2D Dawoud rig, original Robot2, Kokoro stand-in voices.
 * Counters settle on exact values. No developer statistics are shown.
 */
export const EP42V2_FRAMES = TL.frames;
const FONT = theme.body, MONO = theme.mono;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** rolling counter that always lands exactly on `to` (no spring overshoot) */
const Count: React.FC<{ to: number; start: number; dur?: number; prefix?: string; suffix?: string; size?: number; color?: string }> = ({ to, start, dur = 36, prefix = "", suffix = "", size = 56, color = IVORY }) => {
  const f = useCurrentFrame(); const k = clamp((f - start) / dur); const v = k >= 1 ? to : to * easeOutCubic(k);
  return <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: "-.02em", textShadow: "0 4px 18px #000b" }}>{prefix}{fmt(v)}{suffix}</div>;
};
const Tag: React.FC<{ t: string; c?: string }> = ({ t, c = "#a9a597" }) => <div style={{ position: "absolute", left: 46, right: 46, top: 66, fontFamily: MONO, fontSize: 26, color: c, letterSpacing: ".05em", textShadow: "0 2px 10px #000" }}>{t}</div>;
const Headline: React.FC<{ words: string[]; at?: number; y: number; size?: number; color?: string; gold?: number[] }> = ({ words, at = 0, y, size = 96, color = IVORY, gold = [] }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-.025em", textShadow: "0 8px 36px #000d" }}>
    {words.map((w, i) => { const k = easeOutCubic((f - at - i * 5) / 12); return <span key={i} style={{ display: "inline-block", marginRight: 22, color: gold.includes(i) ? GOLD : color, opacity: clamp(k), transform: `translateY(${(1 - clamp(k)) * 44}px)` }}>{w}</span>; })}
  </div>;
};
const GoldLine: React.FC<{ x: number; y: number; w: number; at: number }> = ({ x, y, w, at }) => { const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 22); return <div style={{ position: "absolute", left: x, top: y, width: w * clamp(k), height: 4, background: `linear-gradient(90deg, ${GOLD}, #f0dcae)`, boxShadow: `0 0 14px ${GOLD}88` }} />; };

// ---------------- geographic plate: the owner aerial photo, camera-driven
const PW = 1147, PH = 860;
const PhotoMap: React.FC<{ cx: number; cy: number; zoom: number; dim?: number; blur?: number; children?: (S: number) => React.ReactNode }> = ({ cx, cy, zoom, dim = 0, blur = 0, children }) => {
  const S = 2.0 * zoom;
  return <AbsoluteFill style={{ background: "#05070a", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540 - cx * S, top: 900 - cy * S, width: PW * S, height: PH * S, filter: `blur(${blur}px) brightness(${0.85 - dim * 0.5}) contrast(1.08) saturate(.92)` }}>
      <Img src={staticFile("ep42/palm.jpg")} style={{ position: "absolute", left: 0, top: 0, width: PW * S, height: PH * S }} />
    </div>
    <div style={{ position: "absolute", left: 540 - cx * S, top: 900 - cy * S, width: PW * S, height: PH * S }}>{children?.(S)}</div>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, #0000 38%, #000c 100%)" }} />
  </AbsoluteFill>;
};
const Marker: React.FC<{ x: number; y: number; S: number; label: string; at: number; color?: string }> = ({ x, y, S, label, at, color = GOLD }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 14); if (f < at) return null;
  return <div style={{ position: "absolute", left: x * S, top: y * S, opacity: k }}>
    <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: color, boxShadow: `0 0 0 ${6 + 6 * Math.sin(f / 8)}px ${color}44` }} />
    <div style={{ position: "absolute", left: 24, top: -34, whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 800, fontSize: 34, color: IVORY, background: `${NAVY}ee`, border: `2px solid ${color}`, borderRadius: 10, padding: "4px 14px", textShadow: "none" }}>{label}</div>
  </div>;
};
const Bar: React.FC<{ x: number; y: number; S: number; k: number; color: string; h?: number }> = ({ x, y, S, k, color, h = 70 }) => k <= 0 ? null :
  <div style={{ position: "absolute", left: x * S - 16, top: y * S - h * S * 0.16 * k, width: 32, height: h * S * 0.16 * k, background: `linear-gradient(${color}, ${color}55)`, border: `2px solid ${color}`, boxShadow: `0 0 20px ${color}99` }} />;
const MonthTiles: React.FC<{ filled: number; x: number; y: number; w?: number }> = ({ filled, x, y, w = 960 }) => {
  const tw = (w - 11 * 8) / 12;
  return <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 8 }}>{Array.from({ length: 12 }, (_, i) => { const on = clamp(filled - i); return <div key={i} style={{ width: tw, height: 78, borderRadius: 8, border: `2px solid ${on > 0 ? RED : "#5d5a52"}`, background: on > 0 ? `${RED}${on > 0.99 ? "ff" : "88"}` : "#171A20cc", display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: MONO, fontSize: 20, color: IVORY, paddingBottom: 6 }}>{i + 1}</div>; })}</div>;
};

// ---------------- scenes
const S1: React.FC = () => {
  const f = useCurrentFrame(); const L = SC.s1.len; const p = easeInOutCubic(clamp(f / (L * 0.8)));
  const cx = 905 - 160 * p, cy = 560 - 40 * p, zoom = 1.0 + 0.55 * p;
  const fill = clamp((f - 66) / 70) * 6; const pop = easeOutCubic((f - 40) / 14);
  return <AbsoluteFill>
    <PhotoMap cx={cx} cy={cy} zoom={zoom} blur={0}>{(S) => <>
      {[[760, 330, 0], [720, 400, 1], [650, 540, 3], [600, 610, 4]].map(([x, y, i]) => <Bar key={i} x={x} y={y} S={S} k={easeOutCubic((f - 20 - i * 6) / 22)} color={GREEN} />)}
      <Bar x={690} y={470} S={S} k={easeOutCubic((f - 30) / 22)} color={f > 120 ? RED : GOLD} h={95} />
    </>}</PhotoMap>
    <Tag t="OWNER AERIAL PHOTO · ILLUSTRATIVE OVERLAY · GROSS RENT, NOT GUARANTEED" />
    <Headline words={["6", "MONTHS", "LATE", "=", "AED", "60,000?"]} at={4} y={170} size={92} gold={[5]} />
    <GoldLine x={90} y={470} w={900} at={30} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 520, opacity: clamp(pop), transform: `translateY(${(1 - clamp(pop)) * 30}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: "#c9c3b4", marginBottom: 10 }}>HANDOVER DELAY · 6 OF 12 MONTHS</div>
      <MonthTiles filled={fill} x={0} y={36} w={960} />
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 700, textAlign: "center", opacity: clamp((f - 100) / 10) }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: "#c9c3b4" }}>POTENTIAL GROSS RENT POSTPONED · ILLUSTRATIVE</div>
      <Count to={60000} start={100} dur={40} prefix="AED " size={120} color={IVORY} />
    </div>
  </AbsoluteFill>;
};
const DLD: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 16); if (f < at) return null;
  return <div style={{ position: "absolute", left: 50, right: 50, top: 250, opacity: k, transform: `translateY(${(1 - k) * 40}px)`, background: `${NAVY}f2`, border: `2px solid ${GOLD}`, borderRadius: 22, padding: "26px 32px", fontFamily: FONT, color: IVORY, boxShadow: "0 24px 70px #000c" }}>
    <div style={{ fontFamily: MONO, fontSize: 24, color: GOLD }}>ILLUSTRATIVE MOCK-UP · NOT A RECORDING OF THE DLD SITE</div>
    <div style={{ fontSize: 54, fontWeight: 900, marginTop: 8 }}>Project Status Enquiry</div>
    <div style={{ fontSize: 32, fontWeight: 600, color: "#c9c3b4", marginTop: 6 }}>Dubai Land Department e-service</div>
    <div style={{ marginTop: 18, height: 60, borderRadius: 10, background: GRAPH, border: "1px solid #3b3a35", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 32, color: "#8b887e" }}>Search a project…{f % 30 < 18 ? "|" : ""}</div>
  </div>;
};
const S2g: React.FC = () => {
  const f = useCurrentFrame(); const L = SC.s2.len; const p = easeInOutCubic(f / L); const l5 = rel("l5");
  return <AbsoluteFill>
    <PhotoMap cx={930 - 120 * p} cy={560 - 20 * p} zoom={1.25 - 0.1 * p} dim={0.35} blur={2}>{(S) => <Marker x={940} y={550} S={S} label="PALM JUMEIRAH" at={20} />}</PhotoMap>
    <Tag t="OWNER AERIAL PHOTO · NOT GEOGRAPHIC ANALYSIS" />
    <DLD at={rel("l3") + 10} />
    {f > l5 + 6 && <div style={{ position: "absolute", left: 50, right: 50, top: 740, textAlign: "center", fontFamily: FONT, color: IVORY, opacity: easeOutCubic((f - l5 - 6) / 12) }}>
      <div style={{ fontWeight: 900, fontSize: 170, letterSpacing: "-.03em", position: "relative", display: "inline-block", textShadow: "0 8px 30px #000" }}>40%<div style={{ position: "absolute", left: -12, right: -12, top: "54%", height: 12, background: RED, transform: `scaleX(${easeOutCubic((f - l5 - 40) / 14)})`, transformOrigin: "0 50%" }} /></div>
      <div style={{ fontWeight: 900, fontSize: 52, color: GOLD, textShadow: "0 4px 18px #000" }}>"ON TIME" · UNVERIFIED</div>
      <div style={{ fontWeight: 700, fontSize: 36, color: IVORY, textShadow: "0 3px 14px #000" }}>no named study · no sample · no dates</div>
    </div>}
  </AbsoluteFill>;
};
const Legend: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const rows: [string, string][] = [[GREEN, "ON-TIME COMPLETION"], [RED, "COMPLETED LATE"], [GOLD, "OVERDUE AND UNFINISHED"], ["#8b8f99", "UNKNOWN STATUS"]];
  return <div style={{ position: "absolute", left: 46, top: 190, background: `${NAVY}d9`, padding: "14px 20px 4px", borderRadius: 14, border: `1px solid ${GOLD}66` }}>{rows.map(([c, t], i) => { const k = easeOutCubic((f - at - i * 12) / 10); if (f < at + i * 12) return null; return <div key={t} style={{ opacity: k, transform: `translateX(${(1 - k) * -30}px)`, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: IVORY, marginBottom: 12 }}><span style={{ width: 28, height: 28, borderRadius: 6, background: c }} />{t}</div>; })}</div>;
};
const S3g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l7"); const L = SC.s3.len; const p = easeInOutCubic(f / L);
  const pts: [number, number, number][] = [[760, 330, 0], [735, 370, 1], [720, 410, 2], [700, 450, 3], [680, 490, 0], [665, 520, 2], [650, 550, 1], [630, 580, 0], [610, 610, 3], [590, 640, 1], [820, 300, 0], [790, 345, 2], [905, 520, 0], [960, 585, 1]];
  const col = [GREEN, RED, GOLD, "#8b8f99"];
  return <AbsoluteFill>
    <PhotoMap cx={800 - 150 * p} cy={470 + 60 * p} zoom={1.3 + 0.25 * p} dim={0.15}>{(S) => <>{pts.map(([x, y, c], i) => <Bar key={i} x={x} y={y} S={S} k={easeOutCubic((f - a - 12 - i * 7) / 20)} color={col[c]} h={60 + (i % 4) * 14} />)}</>}</PhotoMap>
    <Tag t="ILLUSTRATIVE STATUS COLOURS · NOT REAL PROJECT LOCATIONS" /><Legend at={a + 4} />
    <Headline words={["OVERDUE", "≠", "UNFINISHED", "≠", "FAILED"]} at={a + 150} y={1020} size={70} gold={[1, 3]} />
  </AbsoluteFill>;
};
const DEVS = ["EMAAR", "DAMAC", "BINGHATTI", "DANUBE", "AZIZI", "SAMANA"];
const S4g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l9"); const p = easeInOutCubic(f / SC.s4.len);
  return <AbsoluteFill>
    <PhotoMap cx={760 + 80 * p} cy={520 - 40 * p} zoom={1.15} dim={0.6} blur={5} />
    <Tag t="DEVELOPER NAMES ONLY · NO LOGOS · NO STATISTICS · NO RANKINGS" />
    <Headline words={["ONE", "YARDSTICK", "FOR", "EVERY", "DEVELOPER"]} at={a - 30} y={160} size={62} gold={[1]} />
    <div style={{ position: "absolute", left: 46, right: 46, top: 340, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      {DEVS.map((n, i) => { const at = a - 10 + i * 20; const k = easeOutCubic((f - at) / 14); if (f < at) return null;
        return <div key={n} style={{ opacity: clamp(k), transform: `translateY(${(1 - clamp(k)) * 40}px)`, background: `${GRAPH}ee`, border: `2px solid ${GOLD}`, borderRadius: 16, padding: "16px 20px", fontFamily: FONT, color: IVORY, boxShadow: "0 14px 40px #000a" }}>
          <div style={{ fontWeight: 900, fontSize: 42, letterSpacing: ".02em" }}>{n}</div>
          <div style={{ height: 3, width: `${clamp((f - at - 8) / 16) * 100}%`, background: GOLD, margin: "8px 0" }} />
          {["COMPLETED", "PAST HANDOVER", "AVERAGE DELAY"].map((m) => <div key={m} style={{ fontFamily: MONO, fontSize: 22, color: "#c9c3b4", lineHeight: 1.45 }}>▸ {m}</div>)}
          <div style={{ fontWeight: 800, fontSize: 24, color: GOLD, marginTop: 6 }}>CHECK: DLD PROJECT STATUS</div>
        </div>; })}
    </div>
    <Headline words={["NO", "FIGURES", "WITHOUT", "A", "SOURCE"]} at={a + 140} y={1250} size={54} color={IVORY} gold={[0]} />
  </AbsoluteFill>;
};
const S5g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l11"); const fill = clamp((f - a - 10) / 220) * 12;
  const marks: [number, string][] = [[3, "+3 MONTHS"], [6, "+6 MONTHS"], [12, "+12 MONTHS"]];
  return <AbsoluteFill>
    <PhotoMap cx={720} cy={540} zoom={1.1} dim={0.65} blur={6} />
    <Tag t="ILLUSTRATIVE HANDOVER TIMELINE · NOT A REAL PROJECT" />
    <Headline words={["RENT", "STARTS", "LATER"]} at={a} y={210} size={104} gold={[2]} />
    <div style={{ position: "absolute", left: 60, top: 560, fontFamily: MONO, fontSize: 28, color: GREEN }}>▌ SCHEDULED HANDOVER · MONTH 0</div>
    <MonthTiles filled={fill} x={60} y={620} w={960} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 740, display: "flex", justifyContent: "space-between" }}>
      {marks.map(([m, t]) => <div key={m} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: fill >= m ? RED : "#6f6c63", textShadow: "0 3px 12px #000" }}>{t}</div>)}
    </div>
    <div style={{ position: "absolute", left: 60, top: 840, fontFamily: MONO, fontSize: 28, color: RED, opacity: clamp(fill / 3) }}>▌ DELAYED HANDOVER · RENTAL INCOME POSTPONED</div>
  </AbsoluteFill>;
};
// detailed illustrative residential tower: glass bands, mullions, balconies with rails, podium with gold canopy, landscaping
const Tower: React.FC<{ f: number }> = ({ f }) => {
  const k = easeOutCubic(f / 80); const floors = 36; const els: React.ReactNode[] = []; const fh = 0.26;
  for (let i = 0; i < floors; i++) {
    const t = clamp((k * floors - i) / 1.5); if (t <= 0) continue; const y = 0.9 + i * fh; const w = 1.5 - (i > 28 ? (i - 28) * 0.03 : 0);
    els.push(<mesh key={`s${i}`} position={[0, y + fh * 0.95, 0]}><boxGeometry args={[w + 0.06, 0.05 * t, 1.16]} /><meshStandardMaterial color="#d9d3c4" roughness={0.6} /></mesh>);
    els.push(<mesh key={`g${i}`} position={[0, y + fh * 0.45, 0]}><boxGeometry args={[w, fh * 0.82 * t, 1.1]} /><meshStandardMaterial color="#5f7f95" metalness={0.85} roughness={0.12} emissive={i % 5 === 2 ? "#e8c27a" : "#243a4a"} emissiveIntensity={i % 5 === 2 ? 0.55 : 0.25} /></mesh>);
    [-0.45, 0, 0.45].forEach((bx, j) => { if ((i + j) % 2 === 0) { els.push(<mesh key={`b${i}-${j}`} position={[bx * (w / 1.5), y + 0.03, 0.66]}><boxGeometry args={[0.38, 0.04 * t, 0.2]} /><meshStandardMaterial color="#e6e0d2" roughness={0.5} /></mesh>);
      els.push(<mesh key={`r${i}-${j}`} position={[bx * (w / 1.5), y + 0.13, 0.76]}><boxGeometry args={[0.38, 0.14 * t, 0.015]} /><meshStandardMaterial color="#9fc7dd" metalness={0.6} roughness={0.1} transparent opacity={0.6} /></mesh>); } });
  }
  for (let m = -3; m <= 3; m++) els.push(<mesh key={`m${m}`} position={[m * 0.24, 0.9 + (floors * fh * k) / 2, 0.57]}><boxGeometry args={[0.018, floors * fh * k, 0.02]} /><meshStandardMaterial color="#c9b58a" metalness={0.8} roughness={0.3} /></mesh>);
  const trees = [[-1.5, 0.9], [-1.1, 1.3], [1.4, 0.9], [1.0, 1.4], [-0.5, 1.6], [0.6, 1.7]];
  return <group rotation={[0, 0.45 + f * 0.005, 0]}>
    <mesh position={[0, 0.04, 0.3]}><boxGeometry args={[4.4, 0.08, 3.4]} /><meshStandardMaterial color="#20262e" roughness={0.7} /></mesh>
    <mesh position={[0, 0.5, 0.15]}><boxGeometry args={[2.2, 0.86, 1.5]} /><meshStandardMaterial color="#2a2e36" roughness={0.5} metalness={0.3} emissive="#e8c27a" emissiveIntensity={0.18} /></mesh>
    <mesh position={[0, 0.88, 1.05]}><boxGeometry args={[1.5, 0.06, 0.7]} /><meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} emissive={GOLD} emissiveIntensity={0.35} /></mesh>
    <mesh position={[0, 0.4, 0.92]}><boxGeometry args={[0.7, 0.7, 0.04]} /><meshStandardMaterial color="#e8c27a" emissive="#e8c27a" emissiveIntensity={0.9} /></mesh>
    {trees.map(([tx, tz], i) => <group key={i} position={[tx, 0.08, tz]}><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.025, 0.035, 0.4, 8]} /><meshStandardMaterial color="#4a3a28" /></mesh><mesh position={[0, 0.48, 0]}><sphereGeometry args={[0.2, 14, 10]} /><meshStandardMaterial color="#2f6b46" roughness={0.9} /></mesh></group>)}
    {els}
  </group>;
};
const S6g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l13"); const b = rel("l12");
  const fill = clamp((f - a - 40) / 300) * 12;
  const mo: [number, number, number][] = [[3, 30000, a + 40], [6, 60000, a + 150], [12, 120000, a + 260]];
  return <AbsoluteFill style={{ background: `linear-gradient(#141b24, ${NAVY})` }}>
    <Scene3 fogFar={60}><Cam pos={[0, 4.6 + 0.35 * Math.sin(f / 80), 12.5]} look={[0, 3.4, 0]} fov={42} />
      <pointLight position={[2, 3, 4]} intensity={30} color="#ffd9a0" /><pointLight position={[-3, 6, 3]} intensity={16} color="#9fc7dd" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#0e1319" roughness={0.35} metalness={0.5} /></mesh>
      <group position={[-2.4, 0, -1]} scale={0.8}><Tower f={f} /></group>
    </Scene3>
    <Tag t="ILLUSTRATIVE BUILDING · GROSS RENT · NOT GUARANTEED · NOT A NET LOSS" />
    <div style={{ position: "absolute", right: 40, top: 190, textAlign: "right", fontFamily: FONT, color: IVORY, width: 520 }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: "#c9c3b4" }}>APARTMENT VALUE</div>
      <Count to={2000000} start={6} dur={40} suffix=" AED" size={70} />
      {f > b + 70 && <div style={{ marginTop: 14 }}><div style={{ fontFamily: MONO, fontSize: 26, color: "#c9c3b4" }}>EXPECTED GROSS RENT / YEAR</div><Count to={120000} start={b + 70} dur={36} prefix="+" suffix=" AED" size={62} color={GREEN} /></div>}
      {f > a + 6 && <div style={{ marginTop: 12 }}><div style={{ fontFamily: MONO, fontSize: 26, color: "#c9c3b4" }}>PER MONTH</div><Count to={10000} start={a + 6} dur={26} suffix=" AED" size={52} /></div>}
    </div>
    {f > a + 30 && <div style={{ position: "absolute", left: 46, right: 46, top: 960 }}>
      <div style={{ fontFamily: MONO, fontSize: 24, color: "#c9c3b4", marginBottom: 8 }}>MONTHS OF DELAY · POTENTIAL GROSS RENT POSTPONED</div>
      <MonthTiles filled={fill} x={0} y={30} w={988} />
      <div style={{ display: "flex", gap: 16, marginTop: 120 }}>
        {mo.map(([m, v, at]) => f < at ? <div key={m} style={{ flex: 1 }} /> : <div key={m} style={{ flex: 1, background: "#1b0f12ee", borderLeft: `8px solid ${RED}`, padding: "8px 16px", opacity: clamp((f - at) / 10) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: RED }}>{m} MONTHS</div><Count to={v} start={at} dur={30} size={40} /><div style={{ fontFamily: FONT, fontSize: 22, color: "#c9c3b4" }}>AED gross</div></div>)}
      </div>
    </div>}
  </AbsoluteFill>;
};
const ITEMS = ["LOCATION", "PROPERTY PRICE", "DEVELOPER DELIVERY HISTORY", "CONSTRUCTION PROGRESS", "REALISTIC RENTAL ASSUMPTIONS"];
const S7o: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l14"); const hot = f > rel("l15") ? 3 : 2;
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 60, right: 60, top: 240, fontFamily: FONT, color: IVORY, background: `${NAVY}ee`, border: `2px solid ${GOLD}`, borderRadius: 24, padding: "28px 36px", boxShadow: "0 24px 70px #000c" }}>
      <div style={{ fontFamily: MONO, fontSize: 28, color: GOLD, marginBottom: 14 }}>INVESTOR CHECKLIST</div>
      {ITEMS.map((t, i) => { const at = 16 + i * Math.max(30, (a + 20) / 5); const q = easeOutCubic((f - at) / 12); const on = f > at + 14; if (f < at) return null; const h = i === hot && f > rel("l14") + 30;
        return <div key={t} style={{ opacity: q, transform: `translateX(${(1 - q) * 50}px)`, display: "flex", alignItems: "center", gap: 18, fontWeight: 900, fontSize: 40, padding: "13px 0", color: h ? GOLD : IVORY }}>
          <span style={{ width: 46, height: 46, borderRadius: 10, border: `3px solid ${on ? GREEN : "#5d5a52"}`, color: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, flex: "none" }}>{on ? "✓" : ""}</span>{t}</div>; })}
    </div>
  </AbsoluteFill>;
};
const S8: React.FC = () => {
  const f = useCurrentFrame(); const L = SC.s8.len; const p = easeInOutCubic(f / L); const last = line("l17").sf - SC.s8.start;
  const logo = easeOutCubic((f - last - 20) / 18);
  return <AbsoluteFill>
    <PhotoMap cx={900 - 50 * p} cy={540} zoom={1.45 - 0.45 * p} dim={0.1}>{(S) => <Marker x={940} y={550} S={S} label="PALM JUMEIRAH" at={30} />}</PhotoMap>
    <Tag t="DAWOUD & AGENTOON · EPISODE 02 · OWNER AERIAL PHOTO" />
    <div style={{ position: "absolute", left: 46, right: 46, top: 112, fontFamily: FONT, fontSize: 24, color: "#cfc9ba", lineHeight: 1.25, textShadow: "0 2px 10px #000" }}>Educational content only, not financial advice. Illustrative graphics, not to scale. No developer statistics are claimed.</div>
    <Headline words={["KNOW", "WHEN", "IT", "PAYS"]} at={10} y={260} size={110} gold={[3]} />
    <GoldLine x={160} y={560} w={760} at={40} />
    {f > last + 16 && <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", opacity: clamp(logo), transform: `scale(${0.92 + 0.08 * clamp(logo)})`, fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 88, color: IVORY, letterSpacing: ".06em", textShadow: "0 6px 30px #000" }}>AGENTOON<span style={{ color: GOLD }}>.AI</span></div>
      <div style={{ fontWeight: 800, fontSize: 36, color: GOLD, letterSpacing: ".18em", marginTop: 22 }}>DAWOUD & AGENTOON</div>
      <div style={{ fontWeight: 700, fontSize: 40, color: IVORY, marginTop: 14 }}>FOLLOW @agentoon.ai</div>
    </div>}
  </AbsoluteFill>;
};

// ---------------- characters: per-line camera compositions
type Shot = { dl: number; dt: number; dh: number; rl: number; rb: number; rw: number; o: number; od: number };
const SHOTS: Record<string, Shot> = {
  two: { dl: 10, dt: 1020, dh: 700, rl: 560, rb: 1700, rw: 330, o: 1, od: 1 },
  dMed: { dl: 40, dt: 640, dh: 1420, rl: 780, rb: 1700, rw: 220, o: 1, od: 1 },
  dClose: { dl: 40, dt: 460, dh: 1780, rl: 800, rb: 1720, rw: 200, o: 1, od: 1 },
  rClose: { dl: -80, dt: 1060, dh: 640, rl: 300, rb: 1860, rw: 600, o: 1, od: 1 },
  pip: { dl: 10, dt: 1220, dh: 500, rl: 740, rb: 1700, rw: 220, o: 1, od: 1 },
  wide: { dl: 90, dt: 1160, dh: 560, rl: 560, rb: 1700, rw: 270, o: 1, od: 1 },
};
const SHOT_OF: Record<string, string> = { l1: "none", l2: "two", l3: "rClose", l4: "dMed", l5: "pip", l6: "dClose", l7: "pip", l8: "two", l9: "none", l10: "pip", l11: "pip", l12: "none", l13: "none", l14: "two", l15: "rClose", l16: "dMed", l17: "two" };
const shotAt = (f: number): Shot => {
  const ids = TL.lines.map((l) => l.id); let cur = "none", prev = "none", t0 = 0;
  for (const id of ids) { const sf = line(id).sf - 6; if (f >= sf) { const nx = SHOT_OF[id]; if (nx !== cur) { prev = cur; cur = nx; t0 = sf; } } }
  const a = cur === "none" ? SHOTS.pip : SHOTS[cur], b = prev === "none" ? SHOTS.pip : SHOTS[prev]; const k = easeInOutCubic(clamp((f - t0) / 14));
  const oc = cur === "none" ? 0 : 1, op = prev === "none" ? 0 : 1; const o = op + (oc - op) * k;
  const m = (x: number, y: number) => y + (x - y) * k;
  return { dl: m(a.dl, b.dl), dt: m(a.dt, b.dt), dh: m(a.dh, b.dh), rl: m(a.rl, b.rl), rb: m(a.rb, b.rb), rw: m(a.rw, b.rw), o, od: o };
};
const KEY: Record<string, [string, string, number][]> = {
  l1: [["delay", "pointUp", 40], ["sixty", "explain", 50]], l4: [["developers", "openPalm", 40], ["late", "explain", 40]], l6: [["attractive", "openPalm", 40], ["ready", "explain", 40]],
  l8: [["fairly", "openPalm", 50]], l10: [["costs", "openPalm", 36], ["income", "pointUp", 44]], l12: [["million", "pinch", 40], ["rent", "explain", 50]], l14: [["history", "pointUp", 44], ["location", "openPalm", 40]], l16: [["beautiful", "openPalm", 40], ["income", "pointUp", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["how", "explain", 50]], l3: [["renders", "present", 50]], l5: [["prove", "explain", 50]], l7: [["differs", "present", 50]], l9: [["three", "point", 60]], l11: [["postpones", "present", 60]], l13: [["month", "point", 50]], l15: [["verify", "explain", 50]], l17: [["follow", "present", 60]],
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1];
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  let state: State = "idle"; let gesture = "openPalm"; let gT = 0; let look = 0.35; let mouth: any = {};
  if (cur?.who === "D") {
    state = "talking"; look = 0.55; mouth = mouthAt(cur.text, cur.sf, cur.ef, f, TL.lipE[f] ?? 0);
    for (const [w, g, hold] of KEY[cur.id] ?? []) { const wi = wordIndex(cur.text, w); if (wi < 0) continue; const wf = wordFrame(cur.text, cur.sf, cur.ef, wi); const d = f - (wf - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.min(1, d / 8, (hold - d) / 8); } }
  } else if (cur?.who === "A") { state = "listening"; look = 0.95; }
  if (f > last.ef - 40) state = "smiling";
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env: 0, look, gesture, gT: Math.max(0, gT), seed: 1 }); Object.assign(p, mouth); p.hy += nod;
  const aLines = TL.lines.filter((l) => l.who === "A");
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => { const wi = Math.max(0, wordIndex(l.text, w)); const a = wordFrame(l.text, l.sf, l.ef, wi) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  const addressed = cur?.who === "A" && /dawoud/i.test(cur.text) && f >= wordFrame(cur.text, cur.sf, cur.ef, Math.max(0, wordIndex(cur.text, "dawoud"))) - 8;
  rp.lookX = cur?.who === "D" || addressed ? -5 : rp.lookX;
  const sh = shotAt(f); const dw = (sh.dh * 400) / 900;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sh.o }}>
      <div style={{ position: "absolute", left: sh.dl, top: sh.dt, width: dw, height: sh.dh }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: sh.rl, top: sh.rb - 262 * (sh.rw / 200) }}><Robot2 pose={rp} width={sh.rw} shadow /></div>
    </AbsoluteFill>);
};
export const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? GOLD : GREEN;
  const parts = l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]; const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 44, right: 44, top: l.text.length > 120 ? 1660 : 1706, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: l.text.length > 120 ? 34 : 40, lineHeight: 1.18, color: IVORY, textShadow: "0 3px 16px #000, 0 0 3px #000" }}><span style={{ color: col, fontSize: 28, letterSpacing: ".1em" }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur}</div>;
};

// ---------------- composition: luxury studio shot, then screen-focused zoom into full-screen graphics
const Zoom: React.FC<{ id: string; studioUntil: number; G: React.FC }> = ({ id, studioUntil, G }) => {
  const f = useCurrentFrame(); const s = SC[id];
  const k = interpolate(f, [studioUntil, studioUntil + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill>
    {k < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - k, transform: `scale(${1 + k * 0.1})` }}><StudioV2 f={s.start + f} chartA={1} chartB={1} /></div>}
    {k > 0 && <div style={{ position: "absolute", inset: 0, opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}><G /></div>}
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = {
  s1: S1,
  s2: () => <Zoom id="s2" studioUntil={Math.max(40, rel("l3") + 60)} G={S2g} />,
  s3: () => <Zoom id="s3" studioUntil={Math.max(30, rel("l7") - 4)} G={S3g} />,
  s4: () => <Zoom id="s4" studioUntil={Math.max(30, rel("l9") - 40)} G={S4g} />,
  s5: S5g, s6: S6g,
  s7: () => { const s = SC.s7; const f = useCurrentFrame(); return <AbsoluteFill><StudioV2 f={s.start + f} /><S7o /></AbsoluteFill>; },
  s8: S8,
};
export const Ep42V2: React.FC = () => {
  const f = useCurrentFrame(); const inGraphics = ["s1", "s5", "s6", "s8"].some((id) => f >= SC[id].start && f < SC[id].start + SC[id].len);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
      {!inGraphics && f > SC.s2.start && null}
      {["s5", "s6"].some((id) => f >= SC[id].start && f < SC[id].start + SC[id].len) && <StudioFloorV2 f={f} />}
      <Cast /><Subs />
      <Audio src={staticFile("audio/ep42v2-mix.wav")} />
    </AbsoluteFill>);
};
