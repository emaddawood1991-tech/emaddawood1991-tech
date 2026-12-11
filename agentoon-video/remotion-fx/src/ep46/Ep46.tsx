import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic, rng } from "../fx/math";
import { AnimatedCounter, SpringNumber } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep46-timeline.json";
import { Cap, NAVY, GOLD, LIME, WHITE, FONT } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { Studio } from "../style4/studio/Studio";

/**
 * STYLE 4 · DAWOUD & AGENTOON · "Guggenheim Abu Dhabi: 20 Years in the Making" · PREVIEW.
 * Architecture = Blender (Cycles, AgX) VISUAL RECONSTRUCTION (illustrative, estimated from public photos; not official drawings).
 * Construction sequence = illustrative reconstruction. Map = ILLUSTRATIVE SCHEMATIC (real map data unavailable). Airflow = illustrative, not an engineering simulation.
 * Figures: data/SOURCES.md (DCT, BESIX, HSSG) with source labels. Voices: Kokoro stand-ins (Adam audio not downloadable here).
 */
export const EP46_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };

// ---------------- Blender film frames (portrait 540x960, upscaled to 1080x1920 at prep)
const COUNT = { A: 96, B: 60, C: 48, D: 72 } as const;
const pad = (n: number) => String(n).padStart(3, "0");
const FILL: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover" };
const Film: React.FC<{ shot: keyof typeof COUNT; idx: number; filter?: string; zoom?: number; ox?: number; oy?: number }> = ({ shot, idx, filter, zoom = 1, ox = 540, oy = 960 }) => {
  const n = COUNT[shot]; const i = clamp(idx, 0, n - 1); const a = Math.floor(i); const b = Math.min(n - 1, a + 1); const k = i - a;
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${zoom})` }}>
      <Img src={staticFile(`ep46/${shot}/f_${pad(a)}.jpg`)} style={FILL} />
      {k > 0.03 && b !== a && <Img src={staticFile(`ep46/${shot}/f_${pad(b)}.jpg`)} style={{ ...FILL, opacity: k }} />}
    </div>
  </div>;
};
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.75 }) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,11,23,${top}) 0%, rgba(5,11,23,0) 20%, rgba(5,11,23,0) 62%, rgba(5,11,23,${bottom}) 100%)` }} />;
const Tag: React.FC<{ t: string; c?: string; y?: number }> = ({ t, c = "#b9c8e6", y = 64 }) => <div style={{ position: "absolute", left: 46, right: 46, top: y, fontFamily: theme.mono, fontSize: 24, color: c, letterSpacing: ".05em", textShadow: "0 2px 10px #000d" }}>{t}</div>;
const Chip: React.FC<{ x: number; y: number; t: string; c?: string; at?: number; size?: number; w?: number; align?: "left" | "center" }> = ({ x, y, t, c = WHITE, at = 0, size = 36, w, align = "left" }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y - 14 * (1 - k), opacity: k, width: w, textAlign: align, fontFamily: FONT, fontWeight: 800, fontSize: size, color: c, background: "#0a1428e8", border: `2px solid ${c}`, borderRadius: 12, padding: "8px 18px", boxSizing: "border-box", letterSpacing: ".02em", lineHeight: 1.12 }}>{t}</div>;
};

// ---------------- S1 hook: finished museum -> reversed construction to the empty site
const S1: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s1.len; const p = easeInOutCubic(f / (len * 0.97));
  const year = Math.round(2026 - 20 * p);
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="A" idx={95 - 95 * p} zoom={1.0 + 0.12 * p} />
    <Shade top={0.7} bottom={0.8} />
    <div style={{ position: "absolute", right: 46, top: 128, fontFamily: theme.mono, fontWeight: 800, fontSize: 120, color: GOLD, textShadow: "0 4px 24px #000c", letterSpacing: "-.02em" }}>{year}</div>
    <Tag t="GUGGENHEIM ABU DHABI · VISUAL RECONSTRUCTION (ILLUSTRATIVE)" />
    <Cap text="20 YEARS IN THE MAKING" at={10} y={1180} size={92} />
    <Cap text="" at={0} y={0} />
  </AbsoluteFill>;
};

// ---------------- S2 illustrative schematic map, then push into the model
const SAAD: [number, number] = [830, 1090];
const MapSvg: React.FC<{ f: number }> = ({ f }) => {
  const dash = (f * 6) % 60;
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1d3a" /><stop offset="1" stopColor="#12335c" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sea)" />
    {Array.from({ length: 18 }, (_, i) => <line key={i} x1={0} x2={1080} y1={300 + i * 80} y2={300 + i * 80} stroke="#ffffff10" strokeWidth={1} />)}
    <path d="M0,1200 C160,1170 300,1250 430,1215 C580,1175 700,1260 860,1225 C960,1205 1030,1245 1080,1230 L1080,1920 L0,1920 Z" fill="#1d2a45" stroke="#c9a24b55" strokeWidth={3} />
    <path d="M70,1130 C120,1075 250,1060 380,1085 C450,1098 470,1128 420,1150 C320,1180 160,1180 70,1130 Z" fill="#26375c" stroke="#c9a24b88" strokeWidth={3} />
    <path d="M610,1125 C690,1062 830,1040 960,1070 C1012,1085 1034,1112 990,1127 C900,1152 700,1156 610,1125 Z" fill="#2b3f69" stroke={GOLD} strokeWidth={4} />
    <path d="M300,1110 C420,1010 640,1010 800,1085" fill="none" stroke={LIME} strokeWidth={5} strokeDasharray="22 14" strokeDashoffset={-dash} />
    <g fontFamily="Inter, Arial" fontWeight={800} fill="#c9d6f0">
      <text x={120} y={1030} fontSize={30}>ABU DHABI ISLAND</text><text x={640} y={1010} fontSize={30}>SAADIYAT ISLAND</text><text x={60} y={1330} fontSize={26} fill="#8da0c6">MAINLAND</text><text x={60} y={560} fontSize={28} fill="#6e86b8">ARABIAN GULF</text>
    </g>
  </svg>;
};
const S2: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s2.len; const a = rel("l4");
  const z = 1 + 2.3 * easeInOutCubic((f - 40) / (a + 70)); const hand = clamp((f - (a + 60)) / 50);
  const pulse = 1 + 0.35 * Math.abs(Math.sin(f / 11));
  return <AbsoluteFill style={{ background: NAVY }}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - hand, transformOrigin: `${SAAD[0]}px ${SAAD[1]}px`, transform: `scale(${z})` }}>
      <MapSvg f={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={SAAD[0]} cy={SAAD[1] - 10} r={14 * pulse} fill="none" stroke={LIME} strokeWidth={4} /><circle cx={SAAD[0]} cy={SAAD[1] - 10} r={8} fill={LIME} />
      </svg>
    </div>
    <div style={{ position: "absolute", inset: 0, opacity: hand }}><Film shot="D" idx={clamp((f - (a + 60)) / 110, 0, 1) * 24} zoom={1.12 - 0.12 * clamp((f - a - 60) / 140)} /></div>
    <Shade top={0.6} bottom={0.7} />
    <Tag t="ILLUSTRATIVE SCHEMATIC · NOT GEOGRAPHIC DATA" />
    <Chip x={90} y={300} t="SAADIYAT CULTURAL DISTRICT" c={LIME} at={rel("l4") - 6} size={38} />
    <Cap text="SAADIYAT ISLAND" at={rel("l4") + 18} y={420} size={70} color={WHITE} />
    <Chip x={90} y={640} t="ARCHITECT · FRANK GEHRY" c={GOLD} at={wf("l4", "legendary")} size={34} />
  </AbsoluteFill>;
};

// ---------------- S3 timeline
const XY = (y: number) => 110 + ((y - 2006) / 20) * 860;
const Node: React.FC<{ x: number; at: number; label: string; sub: string; up: boolean; c?: string; w?: number }> = ({ x, at, label, sub, up, c = GOLD, w = 250 }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 12);
  const l = clamp(x - w / 2, 24, 1080 - w - 24);
  return <div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: x - 9, top: 859 - 9, width: 18, height: 18, borderRadius: 9, background: c, boxShadow: `0 0 18px ${c}`, transform: `scale(${0.6 + 0.4 * k})` }} />
    <div style={{ position: "absolute", left: x - 2, top: up ? 760 : 872, width: 4, height: up ? 90 : 56, background: c }} />
    <div style={{ position: "absolute", left: l, top: up ? 650 : 930, width: w, textAlign: "center", fontFamily: FONT, color: WHITE, transform: `translateY(${(1 - k) * (up ? -20 : 20)}px)` }}>
      <div style={{ fontWeight: 900, fontSize: 52, color: c, lineHeight: 1 }}>{label}</div><div style={{ fontWeight: 800, fontSize: 25, letterSpacing: ".04em", marginTop: 4 }}>{sub}</div>
    </div></div>;
};
const S3: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s3.len; const ax = easeOutCubic(f / (rel("l6") + 40));
  const w6 = rel("l6"); const tFive = wf("l6", "five"); const tj = wf("l6", "journey");
  const br = (at: number, x0: number, x1: number, y: number, t: string, c: string) => { const k = easeOutCubic((f - at) / 18); if (f < at) return null; return <div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: x0, top: y, width: (x1 - x0) * k, height: 8, background: c, borderRadius: 4 }} />
    <div style={{ position: "absolute", left: x0 - 4, top: y - 14, width: 4, height: 36, background: c }} /><div style={{ position: "absolute", left: x0 + (x1 - x0) * k, top: y - 14, width: 4, height: 36, background: c }} />
    <div style={{ position: "absolute", left: x0, top: y + 22, width: x1 - x0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: c }}>{t}</div></div>; };
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="A" idx={4 + 18 * easeInOutCubic(f / len)} filter="brightness(.5) saturate(.8)" zoom={1.1} />
    <Shade top={0.7} bottom={0.8} />
    <Tag t="PROJECT TIMELINE · DATES PER DCT / BESIX / HSSG (2006 ANNOUNCEMENT: REPORTED)" />
    <div style={{ position: "absolute", left: 110, top: 856, width: 860 * ax, height: 6, background: "linear-gradient(90deg,#c9a24b,#f4f6fa)", borderRadius: 3 }} />
    <Node x={XY(2006)} at={wf("l5", "announced")} label="2006" sub="ANNOUNCED" up />
    <Node x={XY(2010.6)} at={wf("l5", "foundation")} label="2010–11" sub="FOUNDATION WORKS" up={false} w={290} />
    <Node x={XY(2021)} at={wf("l5", "2021")} label="2021" sub="MAIN CONSTRUCTION" up c={LIME} />
    <Node x={XY(2026)} at={w6 + 6} label="2026" sub="OPENING" up={false} c={WHITE} />
    {br(tj, XY(2006), XY(2026), 1070, "THE 20-YEAR JOURNEY", GOLD)}
    {br(tFive, XY(2021), XY(2026), 1180, "≈ 5 YEARS BUILDING", LIME)}
    <Chip x={60} y={1290} t="CLIENT · DEPT. OF CULTURE & TOURISM – ABU DHABI" c={WHITE} at={rel("l6") + 40} size={26} w={960} />
    <Chip x={60} y={1356} t="CULTURAL PARTNER · SOLOMON R. GUGGENHEIM FOUNDATION" c={WHITE} at={rel("l6") + 56} size={26} w={960} />
  </AbsoluteFill>;
};

// ---------------- S4 foundations + underground cutaway
const PILES = (() => { const r = rng(11); return Array.from({ length: 30 }, (_, i) => ({ x: 120 + i * 29.5, m: 13 + r() * 22 })); })();
const S4: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s4.len; const a = rel("l7"); const t0 = a + 40; const PXM = 10.5; const top = 1000;
  const deepest = PILES.reduce((b, p, i) => (p.m > PILES[b].m ? i : b), 0);
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="A" idx={14 + 20 * easeInOutCubic(f / len)} zoom={1.05} filter="brightness(.8)" />
    <Shade top={0.65} bottom={0.55} />
    <Tag t="ILLUSTRATIVE CONSTRUCTION RECONSTRUCTION · NOT SITE FOOTAGE" />
    <div style={{ position: "absolute", left: 46, top: 150 }}>
      <AnimatedCounter from={0} to={1511} start={t0} dur={36} size={150} color={LIME} />
    </div>
    <div style={{ position: "absolute", left: 60, top: 330, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: WHITE, textShadow: "0 3px 14px #000" }}>FOUNDATION PILES</div>
    <div style={{ position: "absolute", right: 46, top: 190, textAlign: "right", fontFamily: FONT, fontWeight: 900, fontSize: 84, color: GOLD, textShadow: "0 3px 14px #000", opacity: easeOutCubic((f - t0 - 20) / 14) }}>13–35 m<div style={{ fontSize: 32, color: WHITE }}>PILE LENGTHS</div></div>
    <div style={{ position: "absolute", left: 36, top: 690, width: 1008, height: 700, background: "#050b17d9", border: "2px solid #3a5aa0", borderRadius: 22 }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={60} y={top - 80} width={960} height={80} fill="#134a7a" opacity={0.9} /><text x={72} y={top - 30} fontSize={26} fontWeight={800} fill="#bfe4ff" fontFamily="Inter, Arial">SEABED LEVEL · SEA ABOVE</text>
      <rect x={60} y={top} width={960} height={380} fill="#3a2d22" opacity={0.55} />
      {[0, 10, 20, 30, 35].map((m) => <g key={m}><line x1={60} x2={1020} y1={top + m * PXM} y2={top + m * PXM} stroke="#ffffff30" strokeWidth={1.5} strokeDasharray="8 8" /><text x={66} y={top + m * PXM - 6} fontSize={24} fontWeight={800} fill="#d6e0f5" fontFamily="JetBrains Mono, monospace">{m} m</text></g>)}
      {PILES.map((p, i) => { const k = easeOutCubic((f - t0 - i * 2) / 28); if (f < t0 - 6 + i * 2) return null; const h = p.m * PXM * k; const hi = i === deepest; return <g key={i}>
        <rect x={p.x} y={top} width={14} height={h} fill={hi ? GOLD : "#cfd6e4"} rx={3} /><rect x={p.x - 5} y={top - 8} width={24} height={10} fill={hi ? GOLD : "#8fa0c0"} rx={2} /></g>; })}
      <g transform={`translate(985, ${top - 20})`} opacity={clamp((f - t0 - 30) / 10)}><circle cx={0} cy={-12} r={5} fill={WHITE} /><rect x={-4} y={-6} width={8} height={18} rx={3} fill={WHITE} /></g>
    </svg>
    <div style={{ position: "absolute", left: 660, top: 1008 + 10.5 * 6, fontFamily: FONT, fontWeight: 700, fontSize: 24, color: "#d6e0f5", opacity: clamp((f - t0 - 36) / 10) }}>1.8 m PERSON FOR SCALE ↑</div>
    <Chip x={60} y={1410} t="SOURCE: HSSG PROJECT DETAILS · 2010–2011 CONTRACT" c={WHITE} at={t0 + 10} size={25} w={960} />
  </AbsoluteFill>;
};

// ---------------- S5 main construction
const S5: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s5.len;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="A" idx={36 + 23 * easeInOutCubic(f / len)} zoom={1.08} />
    <Shade top={0.6} bottom={0.6} />
    <Tag t="ILLUSTRATIVE CONSTRUCTION RECONSTRUCTION · MAIN CONSTRUCTION 2021–2026" />
    <Chip x={60} y={190} t="MAIN CONTRACTORS" c={GOLD} at={8} size={30} />
    <Chip x={60} y={262} t="BESIX – SIX CONSTRUCT" c={WHITE} at={wf("l9", "BESIX")} size={52} w={960} align="center" />
    <Chip x={60} y={372} t="TROJAN GENERAL CONTRACTING" c={WHITE} at={wf("l9", "Trojan")} size={52} w={960} align="center" />
    <Chip x={60} y={482} t="CLIENT · DEPT. OF CULTURE & TOURISM – ABU DHABI" c={"#b9c8e6"} at={wf("l9", "Trojan") + 30} size={26} w={960} align="center" />
    <Cap text="CONCRETE → STEEL" at={rel("l10")} y={1150} size={70} color={LIME} />
    <Chip x={60} y={1290} t="SOURCE: BESIX PROJECT PAGE · ~32,000 t OF STRUCTURAL STEEL" c={"#b9c8e6"} at={rel("l10") + 30} size={25} w={960} />
  </AbsoluteFill>;
};

// ---------------- S6 ten cones (hero) + measurement line + illustrative airflow
const FLOW = [
  "M-40,1180 C200,1140 380,1210 560,1160 S900,1120 1120,1170", "M-40,1010 C220,980 400,1050 580,990 S900,960 1120,1010", "M-40,860 C240,830 420,900 600,850 S920,810 1120,850", "M-40,700 C240,680 420,740 600,700 S920,670 1120,700",
];
const S6: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s6.len; const a = rel("l12"); const p = easeInOutCubic(f / len);
  const lineK = easeOutCubic((f - (a + 130)) / 50); const num = f > a + 130;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="B" idx={59 * p} />
    <Shade top={0.55} bottom={0.65} />
    <Tag t="ILLUSTRATIVE CONSTRUCTION RECONSTRUCTION · ARCHITECTURAL MODEL (ESTIMATED FROM PUBLIC PHOTOS)" />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: clamp((f - (a + 70)) / 20) }}>
      {FLOW.map((d, i) => <path key={i} d={d} fill="none" stroke="#ffffffaa" strokeWidth={4} strokeLinecap="round" strokeDasharray="34 30" strokeDashoffset={-(f * (4 + i)) % 64} />)}
    </svg>
    <div style={{ position: "absolute", left: 46, top: 1230, fontFamily: theme.mono, fontSize: 22, color: "#dbe6ff", opacity: clamp((f - (a + 90)) / 16) }}>ILLUSTRATIVE AIRFLOW · NOT AN ENGINEERING SIMULATION</div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <line x1={1000} x2={1000} y1={1170} y2={1170 - 640 * lineK} stroke={GOLD} strokeWidth={5} />
      <line x1={980} x2={1020} y1={1170} y2={1170} stroke={GOLD} strokeWidth={5} /><line x1={980} x2={1020} y1={1170 - 640 * lineK} y2={1170 - 640 * lineK} stroke={GOLD} strokeWidth={5} />
    </svg>
    {num && <div style={{ position: "absolute", right: 70, top: 480, textAlign: "right", fontFamily: FONT, color: GOLD, textShadow: "0 3px 14px #000" }}><AnimatedCounter from={0} to={88} start={a + 130} dur={40} suffix=" m" size={110} color={GOLD} /></div>}
    <Cap text="10 SCULPTURAL CONES" at={rel("l12")} y={170} size={74} color={WHITE} />
    <Cap text="UP TO 88 METRES" at={rel("l12") + 40} y={260} size={60} color={LIME} />
    <Chip x={46} y={1290} t="TALLEST CONE: 88 m (DCT) · BESIX REPORTS 91 m" c={"#b9c8e6"} at={a + 170} size={24} w={760} />
  </AbsoluteFill>;
};

// ---------------- S7 materials
const S7: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s7.len; const sw = wf("l13", "tenth") - 6;
  const idx = f < sw ? 23 * easeInOutCubic(f / sw) : 24 + 23 * easeInOutCubic((f - sw) / (len - sw));
  const onyx = f >= sw;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="C" idx={idx} zoom={1.05} />
    <Shade top={0.55} bottom={0.65} />
    <Tag t="ARCHITECTURAL MODEL · MATERIALS PER DCT / BESIX · RECONSTRUCTION, NOT SITE PHOTOS" />
    <Cap text={onyx ? "1 × ONYX + GLASS" : "9 × STAINLESS STEEL MESH"} at={onyx ? sw : 8} y={190} size={68} color={onyx ? GOLD : WHITE} />
    <Chip x={60} y={onyx ? 340 : 330} t={onyx ? "THE TENTH CONE" : "THE NINE STEEL CONES"} c={onyx ? GOLD : LIME} at={onyx ? sw + 8 : 24} size={34} />
  </AbsoluteFill>;
};

// ---------------- S8 stats
const STATS: [number, string, string][] = [[80000, "TOTAL BUILT-UP AREA", GOLD], [11600, "INTERIOR GALLERIES", WHITE], [23000, "OUTDOOR EXHIBITION SPACE", LIME]];
const S8: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s8.len; const a = rel("l15") + 24;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="D" idx={8 + 28 * easeInOutCubic(f / len)} zoom={1.04} />
    <Shade top={0.7} bottom={0.78} />
    <Tag t="FIGURES: DEPT. OF CULTURE & TOURISM · JULY 2026 · OTHER SOURCES DIFFER (82,500–84,000 m²)" />
    {STATS.map(([v, l, c], i) => { const at = a + i * 30; if (f < at - 6) return null; const k = easeOutCubic((f - at + 6) / 12);
      return <div key={l} style={{ position: "absolute", left: 40, top: 190 + i * 230, opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, textShadow: "0 4px 18px #000" }}><AnimatedCounter from={0} to={v} start={at} dur={40} size={120} color={c} /><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: c }}>m²</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: WHITE, marginTop: 4, letterSpacing: ".02em", textShadow: "0 3px 14px #000" }}>{l}</div></div>; })}
    <Chip x={60} y={1270} t="INTERIOR NOT MODELLED · EXTERIOR RECONSTRUCTION ONLY" c={"#b9c8e6"} at={a + 90} size={26} w={960} />
  </AbsoluteFill>;
};

// ---------------- S9 opening
const S9: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s9.len; const d = wf("l16", "December") - 8;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Film shot="D" idx={34 + 37 * easeInOutCubic(f / len)} zoom={1.0 + 0.06 * (f / len)} />
    <Shade top={0.65} bottom={0.7} />
    <Tag t="VISUAL RECONSTRUCTION · NOT OPENING-DAY FOOTAGE" />
    <Cap text="11 DECEMBER 2026" at={d} y={250} size={92} color={GOLD} />
    <Cap text="NOW OPEN" at={d + 18} y={380} size={110} color={LIME} />
    <Chip x={60} y={560} t="PUBLIC OPENING · SAADIYAT CULTURAL DISTRICT" c={WHITE} at={d + 36} size={30} w={960} align="center" />
  </AbsoluteFill>;
};

// ---------------- S10 holographic model + signature
const S10: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s10.len; const lastEf = line("l18").ef - SC.s10.start; const sig = clamp((f - (lastEf + 14)) / 24);
  const idx = (f * 0.45) % 72;
  return <AbsoluteFill>
    <Studio f={SC.s10.start + f} chartA={1} chartB={1} />
    <div style={{ position: "absolute", left: 150, top: 330, width: 780, height: 700, borderRadius: 28, overflow: "hidden", border: `3px solid ${LIME}aa`, boxShadow: `0 0 60px ${LIME}55, inset 0 0 40px #000`, opacity: clamp(f / 18) * (1 - sig) }}>
      <div style={{ position: "absolute", left: -150, top: -330, width: 1080, height: 1920, transform: "scale(1)" }}><div style={{ position: "absolute", inset: 0, transform: "translate(150px,330px)" }}>
        <div style={{ position: "absolute", left: -150, top: -230, width: 1080, height: 1920, transform: "scale(.78)", transformOrigin: "540px 700px" }}><Film shot="D" idx={idx} filter="saturate(.7) hue-rotate(150deg) brightness(.9)" /></div></div></div>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, #35f2ff14 0 2px, transparent 2px 6px)" }} />
    </div>
    <div style={{ position: "absolute", left: 150, top: 290, fontFamily: theme.mono, fontSize: 24, color: LIME, opacity: (1 - sig) }}>HOLOGRAPHIC MODEL · VISUAL RECONSTRUCTION</div>
    <AbsoluteFill style={{ opacity: sig, background: "radial-gradient(circle at 50% 38%, #12254a 0%, #060b16 70%)" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 520, textAlign: "center", fontFamily: FONT, color: WHITE }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: GOLD, letterSpacing: ".14em" }}>DAWOUD & AGENTOON</div>
        <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.02, marginTop: 14 }}>GUGGENHEIM<br />ABU DHABI</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: LIME, marginTop: 28 }}>FOLLOW @agentoon.ai</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#b9c8e6", marginTop: 12 }}>Real engineering. Real numbers. One brand.</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1290, fontFamily: FONT, fontSize: 25, lineHeight: 1.32, color: "#8fa3cc", textAlign: "center" }}>
        Educational content. Building graphics are an Agentoon.ai visual reconstruction estimated from public photographs, not official architectural drawings or site footage. Figures: Department of Culture and Tourism – Abu Dhabi, BESIX, HSSG; some published figures differ.
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8, s9: S9, s10: S10 };

// ---------------- presenters: small documentary cameos (big in the studio finale)
const KEY: Record<string, [string, string, number][]> = {
  l1: [["years", "explain", 50], ["finally", "openPalm", 40]], l3: [["exactly", "openPalm", 40]], l5: [["announced", "pointUp", 40], ["2021", "explain", 40]], l8: [["underground", "pointUp", 44]],
  l9: [["transforming", "openPalm", 44]], l11: [["something", "explain", 44]], l13: [["stainless", "pinch", 40], ["onyx", "openPalm", 40]], l14: [["scale", "openPalm", 30]], l16: [["opened", "openPalm", 44]], l18: [["Follow", "pointUp", 44], ["engineering", "explain", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["built", "explain", 44]], l4: [["landmark", "present", 50]], l6: [["journey", "explain", 44]], l7: [["piles", "point", 56]], l10: [["steel", "present", 40]], l12: [["cones", "point", 56]], l15: [["galleries", "present", 56]], l17: [["landmark", "present", 50]],
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1]; const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)!.id;
  const big = sc === "s10"; const show = ["s2", "s3", "s4", "s5", "s8", "s9", "s10"].includes(sc);
  const cur = TL.lines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  let state: State = "idle"; let gesture = "openPalm"; let gT = 0; let look = 0.35; let mouth: any = {};
  if (cur?.who === "D") {
    state = "talking"; look = 0.55; mouth = mouthAt(cur.text, cur.sf, cur.ef, f, TL.lipE[f] ?? 0);
    for (const [w, g, hold] of KEY[cur.id] ?? []) { const wi = wordIndex(cur.text, w); if (wi < 0) continue; const wfr = wordFrame(cur.text, cur.sf, cur.ef, wi); const d = f - (wfr - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.min(1, d / 8, (hold - d) / 8); } }
  } else if (cur?.who === "A") { state = "listening"; look = 0.95; }
  if (f > last.ef - 40) state = "smiling";
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env: 0, look, gesture, gT: Math.max(0, gT), seed: 1 }); Object.assign(p, mouth); p.hy += nod;
  const aLines = TL.lines.filter((l) => l.who === "A");
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => { const wi = Math.max(0, wordIndex(l.text, w)); const a = wordFrame(l.text, l.sf, l.ef, wi) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  const addressed = cur?.who === "A" && /dawoud/i.test(cur.text) && f >= wordFrame(cur.text, cur.sf, cur.ef, Math.max(0, wordIndex(cur.text, "dawoud"))) - 8;
  rp.lookX = cur?.who === "D" || addressed ? -5 : rp.lookX;
  const lastEf = last.ef; const out = 1 - clamp((f - (lastEf + 12)) / 14);
  if (!show || f < line("l3").sf - 10) return null;
  const EH = big ? 560 : 330, EW = (EH * 400) / 900, FEET = big ? 1655 : 1668, RW = big ? 270 : 160;
  const fade = clamp((f - (SC[sc].start)) / 8) * out;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      {!big && <div style={{ position: "absolute", left: 0, right: 0, top: 1400, height: 520, background: "linear-gradient(180deg, rgba(5,11,23,0), rgba(5,11,23,.8) 55%)" }} />}
      <div style={{ position: "absolute", left: big ? 20 : 18, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: big ? 610 : 880, top: FEET - 262 * (RW / 200) }}><Robot2 pose={rp} width={RW} shadow /></div>
    </AbsoluteFill>);
};
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? GOLD : LIME;
  const parts = l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]; const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1700, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 26, letterSpacing: ".08em" }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur}</div>;
};

export const Ep46: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep46-mix.wav")} />
  </AbsoluteFill>
);
