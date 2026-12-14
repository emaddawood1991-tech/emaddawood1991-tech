import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic, rng } from "../fx/math";
import { AnimatedCounter } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep48-timeline.json";
import { Cap, NAVY, GOLD, LIME, WHITE, FONT } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { Cam, MapPlane, Prism, ISLANDS, CEN, TOWERS, EXAG, MX, MY, proj, lerpCam } from "./map3d";

/**
 * STYLE 4 · DAWOUD & AGENTOON · "Abu Dhabi — Follow the Capital" · PREVIEW.
 * MAP: real OpenStreetMap island outlines (Al Maryah, Al Reem, Saadiyat) + real OSM tower positions/heights (© OpenStreetMap contributors, ODbL).
 * Footprints ESTIMATED; heights x2.5; wider coast/roads/bridges NOT available (host blocked) so the sea is a plain analysis grid.
 * EXPANSION massing = ILLUSTRATIVE (announced project, location not surveyed). Figures: data/SOURCES.md. Voices: Kokoro stand-ins.
 */
export const EP48_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };
const MARYAH_TOWERS = ["Al Khatem Tower", "Al Sarab Tower", "Al Maqam Tower", "Al Sila Tower", "Four Seasons Hotel", "Rosewood Maryah Island"];

const Tag: React.FC<{ t: string; c?: string; y?: number }> = ({ t, c = "#b9c8e6", y = 60 }) => <div style={{ position: "absolute", left: 46, right: 46, top: y, fontFamily: theme.mono, fontSize: 23, color: c, letterSpacing: ".05em", textShadow: "0 2px 10px #000" }}>{t}</div>;
const Chip: React.FC<{ x: number; y: number; t: string; c?: string; at?: number; size?: number; w?: number; align?: "left" | "center" }> = ({ x, y, t, c = WHITE, at = 0, size = 34, w, align = "left" }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y - 14 * (1 - k), opacity: k, width: w, textAlign: align, fontFamily: FONT, fontWeight: 800, fontSize: size, color: c, background: "#0a1428ea", border: `2px solid ${c}`, borderRadius: 16, padding: "10px 22px", boxSizing: "border-box", lineHeight: 1.1 }}>{t}</div>;
};
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.75 }) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,11,23,1) 0%, rgba(5,11,23,${top}) 8%, rgba(5,11,23,0) 26%, rgba(5,11,23,0) 55%, rgba(5,11,23,${bottom}) 100%)` }} />;
/** label pinned to a map point (screen-space, follows the camera) */
const Pin: React.FC<{ cam: Cam; x: number; y: number; h?: number; t: string; c?: string; at: number; size?: number; dy?: number }> = ({ cam, x, y, h = 0, t, c = WHITE, at, size = 26, dy = -34 }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 10); const [sx, sy] = proj(cam, x, y, h);
  return <div style={{ position: "absolute", left: sx, top: sy + dy, transform: "translate(-50%,-100%)", opacity: k, fontFamily: FONT, fontWeight: 900, fontSize: size, color: c, textShadow: "0 3px 12px #000, 0 0 3px #000", whiteSpace: "nowrap", letterSpacing: ".03em" }}>{t}<div style={{ width: 3, height: 22, background: c, margin: "2px auto 0" }} /></div>;
};

const CAM_WIDE: Cam = { cx: -1200, cy: -1300, z: 0.3, tilt: 42, rot: 0 };
const CAM_ALL: Cam = { cx: 1500, cy: -3300, z: 0.085, tilt: 30, rot: 0 };
const CAM_MARYAH: Cam = { cx: MX(54.3892), cy: MY(24.5005), z: 1.0, tilt: 58, rot: -25 };
const hRise = (f: number, at: number, i = 0) => easeOutCubic((f - at - i * 5) / 30);
const MaryahTowers: React.FC<{ f: number; at: number; hl?: string[]; hlColor?: string; stagger?: number }> = ({ f, at, hl = [], hlColor = LIME, stagger = 5 }) => (
  <>{TOWERS.filter((t) => MARYAH_TOWERS.includes(t.name) || t.name === "ADGM building").map((t, i) => {
    const on = hl.includes(t.name); const k = easeOutCubic((f - at - i * stagger) / 30);
    return <Prism key={t.name} x={t.x} y={t.y} s={t.name === "ADGM building" ? 90 : 62} h={t.height_m * EXAG * k} hue={on ? "#2f7a58" : "#2c4a7e"} top={on ? hlColor : "#9fc0f0"} glow={on ? hlColor : undefined} />;
  })}</>
);

// ---------------- S1 hook: Satellite -> Reality
const S1: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s1.len;
  const k = easeInOutCubic(f / 160); const cam = lerpCam(CAM_WIDE, CAM_MARYAH, k);
  const scan = clamp((f - 6) / 60);
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} hi={{ maryah: LIME }}>
      <MaryahTowers f={f} at={14} stagger={5} />
    </MapPlane>
    {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 200 + scan * 1300, height: 3, background: `linear-gradient(90deg, transparent, ${LIME}, transparent)`, opacity: 0.8 }} />}
    <Shade top={0.75} bottom={0.85} />
    <Tag t="MAP · REAL OSM ISLAND OUTLINES · FOOTPRINTS ESTIMATED · HEIGHTS ×2.5" />
    <div style={{ position: "absolute", left: 40, right: 40, top: 120, textAlign: "center", fontFamily: FONT, color: WHITE }}>
      <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 1.02, letterSpacing: "-.02em", textShadow: "0 6px 26px #000" }}>ABU DHABI</div>
      <div style={{ fontWeight: 900, fontSize: 70, color: LIME, lineHeight: 1.02, textShadow: "0 6px 26px #000" }}>FOLLOW THE CAPITAL</div>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1010, textAlign: "center", opacity: clamp((f - 24) / 14), fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10 }}>
        <span style={{ fontWeight: 900, fontSize: 80, color: GOLD }}>US$</span><AnimatedCounter from={0} to={71} start={20} dur={60} size={190} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 80, color: GOLD }}>TRN+</span>
      </div>
      <div style={{ fontWeight: 800, fontSize: 27, color: "#c9d6f0", marginTop: 6 }}>ASSETS MANAGED BY INSTITUTIONS WHOSE LEADERS ATTENDED ADFW 2026</div>
      <div style={{ fontWeight: 800, fontSize: 25, color: "#ff8a7a", marginTop: 6 }}>NOT MONEY INVESTED IN ABU DHABI</div>
    </div>
  </AbsoluteFill>;
};

// ---------------- S2 ADFW
const S2: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s2.len; const cam: Cam = { ...CAM_MARYAH, z: 0.9 + 0.1 * (f / len), rot: -25 + 22 * (f / len), cx: CAM_MARYAH.cx + 40, cy: CAM_MARYAH.cy - 60 };
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} hi={{ maryah: LIME }}><MaryahTowers f={f} at={-200} /></MapPlane>
    <Pin cam={cam} x={CEN.maryah[0]} y={CEN.maryah[1] + 600} t="AL MARYAH ISLAND · ADGM" c={LIME} at={wf("l3", "Abu") + 4} size={30} />
    <Shade top={0.75} bottom={0.8} />
    <Tag t="ADFW 2026 · 5TH EDITION · 7–10 DEC · HOSTED BY ADGM" />
    <div style={{ position: "absolute", left: 40, right: 40, top: 130, textAlign: "center", fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 52, color: WHITE, textShadow: "0 4px 20px #000" }}>ABU DHABI FINANCE WEEK</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10, marginTop: 10 }}>
        <span style={{ fontWeight: 900, fontSize: 64, color: GOLD }}>US$</span><AnimatedCounter from={0} to={71} start={wf("l3", "managing")} dur={40} size={150} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 64, color: GOLD }}>TRILLION+</span>
      </div>
      <div style={{ fontWeight: 800, fontSize: 26, color: "#c9d6f0" }}>MANAGED BY ATTENDEE INSTITUTIONS · SOURCE: ABU DHABI MEDIA OFFICE · FORTUNE, 9 DEC 2026</div>
    </div>
    <Chip x={90} y={470} t="≠ INVESTED IN ABU DHABI" c="#ff8a7a" at={wf("l4", "worldwide") - 4} size={40} w={900} align="center" />
  </AbsoluteFill>;
};

// ---------------- S3 ADGM growth
const BarsIdx: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const k1 = easeOutCubic((f - at) / 18), k2 = easeOutCubic((f - at - 14) / 28); if (f < at) return null;
  const H = 260, base = 1130; const h1 = (100 / 154) * H * k1, h2 = H * k2;
  return <div style={{ position: "absolute", left: 540 - 290, top: 760, width: 580, height: 420 }}>
    <div style={{ position: "absolute", left: 40, bottom: 0, width: 190, height: h1, background: "linear-gradient(180deg,#8fa3cc,#4b6290)", borderRadius: "10px 10px 0 0" }} />
    <div style={{ position: "absolute", left: 330, bottom: 0, width: 190, height: h2, background: `linear-gradient(180deg,${LIME},#6f8f1c)`, borderRadius: "10px 10px 0 0", boxShadow: `0 0 30px ${LIME}66` }} />
    <div style={{ position: "absolute", left: 40, bottom: h1 + 8, width: 190, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#c9d6f0" }}>100</div>
    <div style={{ position: "absolute", left: 330, bottom: h2 + 8, width: 190, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: LIME }}>{Math.round(100 + 54 * clamp((f - at - 14) / 28))}</div>
    <div style={{ position: "absolute", left: 40, bottom: -42, width: 190, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#c9d6f0" }}>MID-2025</div>
    <div style={{ position: "absolute", left: 330, bottom: -42, width: 190, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 24, color: LIME }}>MID-2026</div>
  </div>;
};
const S3: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s3.len; const a5 = wf("l5", "fifty-four"); const t6 = rel("l6"); const t7 = rel("l7");
  const k = easeInOutCubic((f - t6 + 20) / 60);
  const cam = lerpCam({ ...CAM_MARYAH, z: 0.7, tilt: 52, rot: -12 }, { cx: CEN.maryah[0] * 0.55 + CEN.reem[0] * 0.45, cy: (CEN.maryah[1] + CEN.reem[1]) / 2 - 150, z: 0.33, tilt: 46, rot: -8 }, k);
  const hl = f >= t7 ? MARYAH_TOWERS.slice(0, 4) : [];
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah", "reem"]} hi={{ maryah: LIME, ...(f >= t6 ? { reem: GOLD } : {}) }}><MaryahTowers f={f} at={-200} hl={hl} /></MapPlane>
    <Shade top={0.8} bottom={0.85} />
    <Tag t="ADGM · MUBADALA / ALDAR RELEASE, 7 DEC 2026 · INDEX DERIVED FROM +54%" />
    {f < t6 - 6 && <><div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: WHITE, textShadow: "0 3px 14px #000" }}>ADGM ASSETS UNDER MANAGEMENT</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 168, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, color: LIME, textShadow: "0 6px 24px #000" }}>+{Math.round(54 * easeOutCubic((f - a5 + 4) / 30) * (f >= a5 - 4 ? 1 : 0))}%</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#c9d6f0" }}>YEAR ON YEAR, TO MID-2026 · ABSOLUTE AUM NOT DISCLOSED</div>
      <BarsIdx at={a5 - 2} /></>}
    {f >= t6 - 6 && f < t7 - 6 && <div style={{ position: "absolute", left: 40, right: 40, top: 140, fontFamily: FONT, color: WHITE }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div><div style={{ fontWeight: 900, fontSize: 24, color: "#c9d6f0" }}>ACTIVE LICENCES</div><div style={{ display: "flex", alignItems: "baseline" }}><span style={{ fontWeight: 900, fontSize: 30, color: GOLD }}>≈</span><AnimatedCounter from={0} to={13974} start={t6 + 8} dur={50} size={108} color={GOLD} /></div></div>
        <div><div style={{ fontWeight: 900, fontSize: 24, color: "#c9d6f0", textAlign: "right" }}>PEOPLE WORKING</div><div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-end" }}><AnimatedCounter from={0} to={49027} start={wf("l6", "forty-nine")} dur={50} size={108} color={LIME} /><span style={{ fontWeight: 900, fontSize: 40, color: LIME }}>+</span></div></div>
      </div>
      <div style={{ fontWeight: 800, fontSize: 24, color: "#9fb0d0", marginTop: 8 }}>AL MARYAH + AL REEM · WORKFORCE +34% · SOURCE: MUBADALA / ALDAR</div>
    </div>}
    {f >= t7 - 6 && <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 38, color: WHITE }}>FOUR EXISTING ADGM OFFICE TOWERS</div>
      <div style={{ fontWeight: 900, fontSize: 190, color: LIME, lineHeight: 1, textShadow: `0 0 40px ${LIME}66` }}>{Math.round(99 * easeOutCubic((f - t7 + 6) / 24))}%</div>
      <div style={{ fontWeight: 800, fontSize: 30, color: "#c9d6f0" }}>OCCUPIED · SOURCE: MUBADALA / ALDAR</div></div>}
    <Pin cam={cam} x={CEN.maryah[0]} y={CEN.maryah[1] + 700} t="AL MARYAH" c={LIME} at={4} size={26} />
    {f >= t6 && <Pin cam={cam} x={CEN.reem[0]} y={CEN.reem[1]} t="AL REEM" c={GOLD} at={t6 + 4} size={26} />}
  </AbsoluteFill>;
};

// ---------------- S4 future district (announced; illustrative massing)
const MASS = (() => { const r = rng(48); return Array.from({ length: 16 }, (_, i) => ({ x: MX(54.3875 + r() * 0.0045), y: MY(24.5065 + r() * 0.0050), h: 45 + r() * 110, s: 52 + r() * 22 })); })();
const S4: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s4.len; const a9 = rel("l9"); const a10 = rel("l10");
  const cam: Cam = { cx: MX(54.3895), cy: MY(24.5085), z: 0.95, tilt: 56, rot: -30 + 24 * (f / len) };
  const dash = (f * 4) % 60;
  const at0 = wf("l9", "announced");
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah"]} hi={{ maryah: LIME }}
      svgOver={<g><rect x={MX(54.3870)} y={MY(24.5118)} width={MX(54.3925) - MX(54.3870)} height={MY(24.5055) - MY(24.5118)} fill={GOLD} fillOpacity={0.08} stroke={GOLD} strokeWidth={4 / cam.z} strokeDasharray={`${14 / cam.z} ${10 / cam.z}`} strokeDashoffset={-dash / cam.z} /></g>}>
      <MaryahTowers f={f} at={-200} />
      {MASS.map((m, i) => <Prism key={i} x={m.x} y={m.y} s={m.s} h={m.h * EXAG * easeOutCubic((f - at0 - i * 7) / 34)} hue="#8a6a2a" top="#f0d58a" glow={GOLD} />)}
    </MapPlane>
    <Shade top={0.8} bottom={0.88} />
    <Tag t="ANNOUNCED · MASSING ILLUSTRATIVE · LOCATION NOT SURVEYED · MUBADALA / ALDAR" />
    <div style={{ position: "absolute", left: 40, right: 40, top: 130, textAlign: "center", fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 36, color: WHITE }}>AL MARYAH ISLAND EXPANSION · ANNOUNCED</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10, opacity: f >= at0 - 6 ? 1 : 0 }}><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>AED</span><AnimatedCounter from={0} to={60} start={at0} dur={40} size={170} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>B+</span></div>
      <div style={{ fontWeight: 800, fontSize: 26, color: "#ff8a7a" }}>ANNOUNCED VALUE · NOT CAPITAL DEPLOYED · COMMENCING 2027</div>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1020, fontFamily: FONT, color: WHITE, opacity: clamp((f - a10) / 12) }}>
      {([[460000, "m²", "GRADE A OFFICES", LIME, 0], [1100, "+", "WATERFRONT HOMES", GOLD, 18], [3, "", "HOTELS", WHITE, 36]] as [number, string, string, string, number][]).map(([v, u, l, c, d], i) => (
        <div key={l} style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: clamp((f - a10 - d) / 10), marginBottom: 2 }}>
          <AnimatedCounter from={0} to={v} start={a10 + d} dur={34} size={84} color={c} /><span style={{ fontWeight: 900, fontSize: 38, color: c }}>{u}</span><span style={{ fontWeight: 900, fontSize: 32, color: WHITE }}>{l}</span></div>))}
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1296, fontFamily: FONT, opacity: clamp((f - a10 - 50) / 14) }}>
      <div style={{ display: "flex", gap: 8 }}>{([["EXISTING", "2026 · TOWERS OCCUPIED", LIME, 3], ["ANNOUNCED", "2027 · EXPANSION STARTS", GOLD, 3], ["ONE MARYAH PLACE", "98,000 m² · H1 2028", "#8fa3cc", 3]] as [string, string, string, number][]).map(([a, b, c]) => (
        <div key={a} style={{ flex: 1, borderTop: `8px solid ${c}`, paddingTop: 8 }}><div style={{ fontWeight: 900, fontSize: 24, color: c }}>{a}</div><div style={{ fontWeight: 700, fontSize: 20, color: "#c9d6f0" }}>{b}</div></div>))}</div></div>
  </AbsoluteFill>;
};

// ---------------- S5 capital -> companies -> jobs -> property demand
const CHAIN: [string, string, number][] = [["CAPITAL", GOLD, 0], ["COMPANIES", "#7fb4ff", 1], ["JOBS", LIME, 2], ["PROPERTY DEMAND", "#ffffff", 3]];
const S5: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s5.len;
  const cam: Cam = { cx: MX(54.3893) + 60, cy: MY(24.4978), z: 1.5, tilt: 58, rot: -30 + 24 * (f / len) };
  const pos = (i: number) => [MX(54.3880) + i * 92, MY(24.4963) + (i % 2 ? 50 : -50)] as const;
  const t = [wf("l11", "capital") - 4, wf("l12", "Companies") - 6, wf("l12", "jobs") - 6, wf("l12", "property") - 6];
  const dash = (f * 5) % 40;
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah"]} hi={{ maryah: LIME }}
      svgOver={<g>{[0, 1, 2].map((i) => f >= t[i + 1] - 6 && <line key={i} x1={pos(i)[0]} y1={pos(i)[1]} x2={pos(i + 1)[0]} y2={pos(i + 1)[1]} stroke={CHAIN[i + 1][1]} strokeWidth={5 / cam.z} strokeDasharray={`${12 / cam.z} ${8 / cam.z}`} strokeDashoffset={-dash / cam.z} />)}</g>}>
      <MaryahTowers f={f} at={-200} />
      {CHAIN.map(([l, c], i) => <Prism key={l} x={pos(i)[0]} y={pos(i)[1]} s={56} h={(110 + i * 55) * EXAG * 0.6 * easeOutCubic((f - Math.max(0, t[i])) / 22)} hue={c} top="#ffffff" glow={c} />)}
    </MapPlane>
    {CHAIN.map(([l, c], i) => <Pin key={l} cam={cam} x={pos(i)[0]} y={pos(i)[1]} h={(110 + i * 55) * EXAG * 0.6} t={l} c={c} at={Math.max(0, t[i]) + 8} size={34} />)}
    <Shade top={0.8} bottom={0.88} />
    <Tag t="ILLUSTRATIVE CHAIN · OBJECTS PLACED ON THE REAL ISLAND OUTLINE" />
    <Cap text="CAPITAL → COMPANIES → JOBS → DEMAND" at={6} y={150} size={36} />
    <Chip x={50} y={1180} t="SUPPORTS PROPERTY DEMAND · DOES NOT GUARANTEE RETURNS" c="#ff8a7a" at={wf("l12", "guarantee") - 10} size={30} w={980} align="center" />
  </AbsoluteFill>;
};

// ---------------- S6 geography: three islands, three roles
const S6: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s6.len; const a = rel("l15");
  const seg = (k: number) => a + k * 36;
  const W = lerpCam(CAM_WIDE, { cx: 1000, cy: -3000, z: 0.1, tilt: 38, rot: -8 }, easeInOutCubic(f / 90));
  const tgt = [{ ...CAM_MARYAH, z: 0.5, tilt: 50, rot: -10 }, { cx: CEN.reem[0], cy: CEN.reem[1], z: 0.45, tilt: 50, rot: -10 }, { cx: CEN.saadiyat[0] + 600, cy: CEN.saadiyat[1], z: 0.2, tilt: 48, rot: -8 }] as Cam[];
  let cam = W;
  if (f >= seg(0) - 20) { const i = f < seg(1) - 14 ? 0 : f < seg(2) - 14 ? 1 : 2; const prev = i === 0 ? W : tgt[i - 1]; const k = easeInOutCubic((f - (seg(i) - 20)) / 34); cam = lerpCam(prev, tgt[i], clamp(k)); }
  const hi: Record<string, string> = { maryah: LIME, reem: GOLD, saadiyat: "#7fb4ff" };
  const act = f < seg(1) - 14 ? 0 : f < seg(2) - 14 ? 1 : 2;
  const roles: [string, string, string][] = [["AL MARYAH", "FINANCIAL DISTRICT", LIME], ["AL REEM", "MOSTLY RESIDENTIAL", GOLD], ["SAADIYAT", "CULTURAL DESTINATION", "#7fb4ff"]];
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} hi={hi}><MaryahTowers f={f} at={-200} /></MapPlane>
    <Pin cam={cam} x={CEN.maryah[0]} y={CEN.maryah[1] - 200} t="AL MARYAH" c={LIME} at={0} size={f < seg(0) ? 30 : 24} />
    <Pin cam={cam} x={CEN.reem[0]} y={CEN.reem[1]} t="AL REEM" c={GOLD} at={0} size={30} />
    <Pin cam={cam} x={CEN.saadiyat[0]} y={CEN.saadiyat[1] + 300} t="SAADIYAT" c="#7fb4ff" at={0} size={30} />
    <Shade top={0.8} bottom={0.88} />
    <Tag t="OSM ISLAND OUTLINES © OPENSTREETMAP CONTRIBUTORS · NOT INVESTMENT ADVICE" />
    <Cap text="LOOK BEHIND THE BUILDINGS" at={wf("l13", "economic") - 6} y={150} size={54} />
    {f >= seg(0) - 10 && <Chip x={80} y={300} t={roles[act][1]} c={roles[act][2]} at={0} size={50} w={920} align="center" />}
    {roles.map(([n, r, c], i) => f >= seg(i) - 10 && <Chip key={n} x={90 + i * 10} y={400 + i * 76} t={`${n} · ${r}`} c={c} at={0} size={28} w={900} />)}
  </AbsoluteFill>;
};

// ---------------- S7 closing: skyline + signature
const S7: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s7.len; const lastEf = line("l17").ef - SC.s7.start; const sig = clamp((f - (lastEf - 10)) / 22);
  const cam: Cam = { cx: MX(54.3892), cy: MY(24.5005), z: 0.8, tilt: 66, rot: -25 + 50 * (f / len) };
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah", "reem"]} hi={{ maryah: LIME }}><MaryahTowers f={f} at={-200} hl={MARYAH_TOWERS} hlColor="#7fb4ff" /></MapPlane>
    <Shade top={0.7} bottom={0.9} />
    <Tag t="REAL OSM POSITIONS · FOOTPRINTS ESTIMATED · HEIGHTS ×2.5" />
    <Cap text="UNDERSTAND WHAT'S DRIVING THE DEMAND" at={wf("l16", "Understand") - 8} y={150} size={58} />
    <AbsoluteFill style={{ opacity: sig, background: "radial-gradient(circle at 50% 38%, #12254a 0%, #060b16 72%)" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 470, textAlign: "center", fontFamily: FONT, color: WHITE }}>
        <div style={{ fontSize: 38, fontWeight: 800, color: GOLD, letterSpacing: ".14em" }}>DAWOUD & AGENTOON</div>
        <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.04, marginTop: 14 }}>FOLLOW THE CAPITAL.<br />UNDERSTAND THE CITY.</div>
        <div style={{ fontSize: 46, fontWeight: 800, color: LIME, marginTop: 30 }}>@agentoon.ai</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#b9c8e6", marginTop: 10 }}>Real AI Tools • Skills • Automation</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1240, fontFamily: FONT, fontSize: 24, lineHeight: 1.32, color: "#8fa3cc", textAlign: "center" }}>
        Educational content, not investment advice; economic growth does not guarantee property returns. Sources: Mubadala/Aldar release (7 Dec 2026), Abu Dhabi Media Office, Fortune (9 Dec 2026). Map: island outlines and tower data © OpenStreetMap contributors (ODbL); footprints estimated; expansion massing illustrative.
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7 };

// ---------------- presenters: small documentary cameos (big in the studio finale)
const KEY: Record<string, [string, string, number][]> = {
  l1: [["institutions", "explain", 50], ["Abu", "pointUp", 40]], l3: [["leaders", "openPalm", 44]], l6: [["licences", "explain", 40], ["Reem", "pointUp", 36]], l8: [["next", "openPalm", 40]],
  l11: [["capital", "pinch", 36]], l13: [["real", "explain", 44], ["economic", "openPalm", 44]], l16: [["follow", "pointUp", 40], ["demand", "openPalm", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["capital", "present", 40]], l4: [["worldwide", "explain", 46], ["invested", "point", 40]], l5: [["measure", "present", 40], ["fifty-four", "point", 50]], l7: [["ninety-nine", "point", 50]],
  l9: [["announced", "present", 44], ["capital", "explain", 40]], l10: [["offices", "point", 40], ["hotels", "present", 40]], l12: [["jobs", "explain", 44], ["guarantee", "point", 44]], l14: [["construction", "present", 46]], l15: [["financial", "point", 36], ["cultural", "present", 36]], l17: [["Follow", "present", 50]],
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1]; const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)!.id;
  const big = sc === "s7"; const show = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].includes(sc);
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
  if (!show || false) return null;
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
  const parts = (l.text.replace(/\.ai/g, "\u2024ai").match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]).map((x) => x.replace(/\u2024/g, ".")); const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1690, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 32, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 26, letterSpacing: ".08em" }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur}</div>;
};

export const Ep48: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep48-mix.wav")} />
  </AbsoluteFill>
);
