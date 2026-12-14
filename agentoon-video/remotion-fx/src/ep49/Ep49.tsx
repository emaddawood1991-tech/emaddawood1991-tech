import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { AnimatedCounter } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep49-timeline.json";
import { Cap, NAVY, GOLD, LIME, WHITE, FONT } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { Cam, MapPlane, Prism, CEN, TOWERS, EXAG, MX, MY, proj, lerpCam } from "../ep48/map3d";

/**
 * STYLE 4 · DAWOUD & AGENTOON · "Abu Dhabi — Follow the Capital" V3 · PREVIEW.
 * Architecture = user-SUPPLIED real photographs/renders as slow pan-and-zoom plates (no depth map, no Blender hero building).
 * Geography = real OSM island outlines + tower positions (© OpenStreetMap contributors, ODbL). Logos/portraits = user-supplied.
 * News cards are typographic recreations of verified articles (publisher + date + URL in data/reference-coverage.json); not screenshots.
 * Portraits: only Larry Fink and Ray Dalio (matched to the reference video's captioned frames). Khaldoon Al Mubarak / Talal Al Dhiyebi: text cards (photo identity unconfirmed).
 * Voices: Kokoro stand-ins. Figures: data/SOURCES.md.
 */
export const EP49_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };
const IMG = (n: string) => staticFile(`ep49/${n}.jpg`);

const Tag: React.FC<{ t: string; c?: string; y?: number }> = ({ t, c = "#b9c8e6", y = 60 }) => <div style={{ position: "absolute", left: 46, right: 46, top: y, fontFamily: theme.mono, fontSize: 22, color: c, letterSpacing: ".05em", textShadow: "0 2px 10px #000" }}>{t}</div>;
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.6, bottom = 0.8 }) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,11,23,${top}) 0%, rgba(5,11,23,0) 20%, rgba(5,11,23,0) 52%, rgba(5,11,23,${bottom}) 100%)` }} />;
const Chip: React.FC<{ x: number; y: number; t: string; c?: string; at?: number; size?: number; w?: number; align?: "left" | "center" }> = ({ x, y, t, c = WHITE, at = 0, size = 32, w, align = "left" }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y - 14 * (1 - k), opacity: k, width: w, textAlign: align, fontFamily: FONT, fontWeight: 800, fontSize: size, color: c, background: "#0a1428ea", border: `2px solid ${c}`, borderRadius: 16, padding: "10px 22px", boxSizing: "border-box", lineHeight: 1.1 }}>{t}</div>;
};
/** real photograph as a slow pan/zoom plate (landscape photo scaled to 1920 px high, window 1080 wide) */
const Plate: React.FC<{ src: string; f: number; len: number; p0?: number; p1?: number; z0?: number; z1?: number; filter?: string; ar?: number; dim?: number }> = ({ src, f, len, p0 = 0.2, p1 = 0.8, z0 = 1.05, z1 = 1.25, filter, ar = 1.78, dim = 0 }) => {
  const k = easeInOutCubic(f / len); const z = z0 + (z1 - z0) * k; const pan = p0 + (p1 - p0) * k;
  const w = 1920 * ar; const left = -(w - 1080) * pan;
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: "50% 45%" }}>
      <Img src={src} style={{ position: "absolute", left, top: 0, width: w, height: 1920, objectFit: "cover", filter }} />
    </div>
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(5,11,23,${dim})` }} />}
  </div>;
};
const LogoCard: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; ar?: number }> = ({ src, x, y, w, h, at }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 12);
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 24, width: w, height: h, opacity: k, background: "#fff", borderRadius: 18, boxShadow: "0 12px 40px #000a", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Img src={src} style={{ width: "92%", height: "92%", objectFit: "contain" }} /></div>;
};
/** news card: typographic recreation of a verified article (publisher, date, headline) */
const News: React.FC<{ pub: string; date: string; head: string; sub?: string; x: number; y: number; w: number; at: number; rot?: number; hl?: string }> = ({ pub, date, head, sub, x, y, w, at, rot = -2, hl }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 14);
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 60, width: w, opacity: k, transform: `rotate(${rot * k}deg)`, background: "#f6f1e6", borderRadius: 10, padding: "16px 20px", boxShadow: "0 18px 50px #000b", fontFamily: "Georgia, 'Times New Roman', serif", color: "#14161c" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: 900, fontSize: 18, color: "#7a1f1f", letterSpacing: ".05em" }}><span>{pub.toUpperCase()}</span><span style={{ color: "#555" }}>{date}</span></div>
    <div style={{ fontWeight: 800, fontSize: 31, lineHeight: 1.12, marginTop: 8, background: hl ? `linear-gradient(transparent 62%, ${hl}88 62%)` : undefined }}>{head}</div>
    {sub && <div style={{ fontFamily: FONT, fontSize: 18, color: "#444", marginTop: 8 }}>{sub}</div>}
  </div>;
};
const Profile: React.FC<{ photo?: string; name: string; title: string; logo?: string; org?: string; x: number; y: number; at: number; c?: string }> = ({ photo, name, title, logo, org, x, y, at, c = LIME }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 16);
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 50, width: 470, opacity: k, textAlign: "center", fontFamily: FONT }}>
    <div style={{ width: 300, height: 300, margin: "0 auto", borderRadius: 150, overflow: "hidden", border: `6px solid ${c}`, boxShadow: `0 0 50px ${c}66, 0 20px 50px #000a`, background: "#14202e", transform: `scale(${0.9 + 0.1 * k})` }}>{photo ? <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}</div>
    <div style={{ fontWeight: 900, fontSize: 40, color: WHITE, marginTop: 16, textShadow: "0 3px 14px #000" }}>{name}</div>
    <div style={{ fontWeight: 700, fontSize: 24, color: "#c9d6f0", marginTop: 4, textShadow: "0 3px 12px #000" }}>{title}</div>
    <div style={{ width: 190, height: 70, margin: "12px auto 0", background: "#fff", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{logo ? <Img src={logo} style={{ width: "90%", height: "90%", objectFit: "contain" }} /> : <span style={{ fontWeight: 900, fontSize: 21, color: "#14161c", textAlign: "center", lineHeight: 1 }}>{org}</span>}</div>
  </div>;
};
const TextProfile: React.FC<{ name: string; title: string; logo: string; x: number; y: number; at: number; c: string }> = ({ name, title, logo, x, y, at, c }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 14);
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 40, width: 480, opacity: k, background: "#0a1428ec", border: `2px solid ${c}`, borderRadius: 18, padding: "14px 20px", fontFamily: FONT, display: "flex", gap: 16, alignItems: "center" }}>
    <div style={{ width: 130, height: 70, background: "#fff", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Img src={logo} style={{ width: "90%", height: "90%", objectFit: "contain" }} /></div>
    <div><div style={{ fontWeight: 900, fontSize: 28, color: WHITE, lineHeight: 1.05 }}>{name}</div><div style={{ fontWeight: 700, fontSize: 20, color: "#c9d6f0", marginTop: 4 }}>{title}</div></div>
  </div>;
};
const Ring: React.FC<{ v: number; at: number; x: number; y: number; r?: number; c?: string; label: string }> = ({ v, at, x, y, r = 120, c = LIME, label }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = easeOutCubic((f - at) / 36); const C = 2 * Math.PI * r;
  return <div style={{ position: "absolute", left: x - r - 14, top: y - r - 14, width: 2 * r + 28, textAlign: "center", fontFamily: FONT }}>
    <svg width={2 * r + 28} height={2 * r + 28}><circle cx={r + 14} cy={r + 14} r={r} fill="#0a1428cc" stroke="#ffffff22" strokeWidth={16} /><circle cx={r + 14} cy={r + 14} r={r} fill="none" stroke={c} strokeWidth={16} strokeLinecap="round" strokeDasharray={`${C * v / 100 * k} ${C}`} transform={`rotate(-90 ${r + 14} ${r + 14})`} /></svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: r - 30, fontWeight: 900, fontSize: 92, color: WHITE }}>{Math.round(v * k)}%</div>
    <div style={{ marginTop: -14, fontWeight: 800, fontSize: 24, color: "#c9d6f0" }}>{label}</div></div>;
};
const MaryahTowers: React.FC<{ f: number; at: number; hl?: string[] }> = ({ f, at, hl = [] }) => (
  <>{TOWERS.map((t, i) => { const on = hl.includes(t.name); const k = easeOutCubic((f - at - i * 4) / 30);
    return <Prism key={t.name} x={t.x} y={t.y} s={t.name === "ADGM building" ? 90 : 62} h={t.height_m * EXAG * k} hue={on ? "#2f7a58" : "#2c4a7e"} top={on ? LIME : "#9fc0f0"} glow={on ? LIME : undefined} />; })}</>
);
const S1: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s1.len;
  return <AbsoluteFill style={{ background: NAVY }}>
    <Plate src={IMG("08-photo-almaryah-aerial-towers")} f={f} len={len} p0={0.18} p1={0.62} z0={1.12} z1={1.5} ar={1.19} dim={0.12} />
    <Shade top={0.8} bottom={0.9} />
    <Tag t="SUPPLIED AERIAL PHOTO · CREDIT / PHOTOGRAPHER TO CONFIRM" />
    <div style={{ position: "absolute", left: 40, right: 40, top: 120, textAlign: "center", fontFamily: FONT, color: WHITE }}>
      <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 1.02, textShadow: "0 6px 26px #000" }}>ABU DHABI</div>
      <div style={{ fontWeight: 900, fontSize: 70, color: LIME, lineHeight: 1.02, textShadow: "0 6px 26px #000" }}>FOLLOW THE CAPITAL</div></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1000, textAlign: "center", opacity: clamp((f - 24) / 14), fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10 }}><span style={{ fontWeight: 900, fontSize: 80, color: GOLD }}>US$</span><AnimatedCounter from={0} to={71} start={20} dur={60} size={190} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 80, color: GOLD }}>TRN+</span></div>
      <div style={{ fontWeight: 800, fontSize: 27, color: "#c9d6f0", marginTop: 6 }}>ASSETS MANAGED BY INSTITUTIONS OF ADFW 2026 LEADERS</div>
      <div style={{ fontWeight: 800, fontSize: 25, color: "#ff8a7a", marginTop: 6 }}>NOT MONEY INVESTED IN ABU DHABI</div></div>
  </AbsoluteFill>;
};
const S2: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s2.len;
  const cam: Cam = { cx: -2140 + 40, cy: -560, z: 0.75 + 0.1 * (f / len), tilt: 54, rot: -25 + 20 * (f / len) };
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} showIslands={["maryah", "reem"]} hi={{ maryah: LIME }}><MaryahTowers f={f} at={-100} /></MapPlane>
    <Shade top={0.8} bottom={0.85} />
    <Tag t="ADFW 2026 · 5TH EDITION · HOSTED BY ADGM · MAP: REAL OSM OUTLINES © OPENSTREETMAP CONTRIBUTORS" />
    <Chip x={90} y={150} t="7–10 DECEMBER 2026 · AL MARYAH ISLAND" c={LIME} at={wf("l3", "seventh") - 6} size={36} w={900} align="center" />
    <News pub="Entrepreneur Middle East" date="Dec 04, 2026" head="Abu Dhabi Finance Week 2026 To Convene Financial Leaders Representing US$71 Trillion In Assets" sub="mena.entrepreneur.com · executives of institutions managing more than US$71 trillion worldwide" x={80} y={330} w={920} at={wf("l3", "Finance") - 4} hl={GOLD} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 720, textAlign: "center", opacity: clamp((f - wf("l4", "Seventy-one") + 6) / 12), fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10 }}><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>US$</span><AnimatedCounter from={0} to={71} start={wf("l4", "Seventy-one")} dur={30} size={150} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>TRILLION+</span></div></div>
    <Chip x={90} y={940} t="≠ INVESTED IN ABU DHABI" c="#ff8a7a" at={wf("l5", "manage") - 4} size={40} w={900} align="center" />
    <Chip x={90} y={1070} t="ORGANISERS EXPECTED 35,000+ PARTICIPANTS" c={WHITE} at={wf("l5", "invested") + 20} size={28} w={900} align="center" />
  </AbsoluteFill>;
};
const S3: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s3.len; const a = wf("l7", "Larry") - 8; const b = wf("l7", "Ray") - 8; const c = wf("l7", "Citi") - 6;
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <Plate src={IMG("16-photo-curved-glass-tower")} f={f} len={len} p0={0.3} p1={0.7} z0={1.0} z1={1.2} ar={1.5} dim={0.62} />
    <Shade top={0.8} bottom={0.9} />
    <Tag t="CONFIRMED ADFW 2026 SPEAKERS · SOURCE: ENTREPRENEUR MIDDLE EAST, 4 DEC 2026 · NOT STATED AS INVESTORS" />
    <Cap text="GLOBAL CAPITAL ARRIVAL" at={4} y={130} size={58} />
    <Profile photo={IMG("06-portrait-B-blue-blazer-glasses")} name="Larry Fink" title="Chairman & CEO, BlackRock" logo={IMG("17-logo-blackrock")} x={20} y={330} at={a} />
    <Profile photo={IMG("15-portrait-D-grey-hair-blue-jacket")} name="Ray Dalio" title="Founder, Bridgewater Associates" org="BRIDGEWATER ASSOCIATES" x={590} y={330} at={b} c={GOLD} />
    <LogoCard src={IMG("14-logo-citi")} x={60} y={1000} w={280} h={150} at={c} />
    <LogoCard src={IMG("04-logo-standard-chartered")} x={400} y={1000} w={280} h={150} at={c + 10} />
    <LogoCard src={IMG("03-logo-carlyle")} x={740} y={1000} w={280} h={150} at={c + 20} />
    <Chip x={60} y={1180} t="CITI · STANDARD CHARTERED · CARLYLE — leaders listed as confirmed speakers" c={WHITE} at={c + 30} size={24} w={960} align="center" />
  </AbsoluteFill>;
};

const BarsIdx: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame(); const k1 = easeOutCubic((f - at) / 18), k2 = easeOutCubic((f - at - 14) / 28); if (f < at) return null;
  const H = 240; const h1 = (100 / 154) * H * k1, h2 = H * k2;
  return <div style={{ position: "absolute", left: x, top: y, width: 520, height: 300, fontFamily: FONT }}>
    <div style={{ position: "absolute", left: 20, bottom: 0, width: 170, height: h1, background: "linear-gradient(180deg,#8fa3cc,#4b6290)", borderRadius: "10px 10px 0 0" }} />
    <div style={{ position: "absolute", left: 300, bottom: 0, width: 170, height: h2, background: `linear-gradient(180deg,${LIME},#6f8f1c)`, borderRadius: "10px 10px 0 0" }} />
    <div style={{ position: "absolute", left: 20, bottom: h1 + 6, width: 170, textAlign: "center", fontWeight: 900, fontSize: 36, color: "#c9d6f0" }}>100</div>
    <div style={{ position: "absolute", left: 300, bottom: h2 + 6, width: 170, textAlign: "center", fontWeight: 900, fontSize: 52, color: LIME }}>{Math.round(100 + 54 * clamp((f - at - 14) / 28))}</div>
    <div style={{ position: "absolute", left: 20, bottom: -36, width: 170, textAlign: "center", fontWeight: 800, fontSize: 22, color: "#c9d6f0" }}>MID-2025</div>
    <div style={{ position: "absolute", left: 300, bottom: -36, width: 170, textAlign: "center", fontWeight: 800, fontSize: 22, color: LIME }}>MID-2026</div></div>;
};
const S4: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s4.len; const a = wf("l8", "fifty-four"); const t9 = rel("l9"); const t10 = rel("l10");
  return <AbsoluteFill style={{ background: NAVY }}>
    <Plate src={IMG("08-photo-almaryah-aerial-towers")} f={f} len={len} p0={0.9} p1={0.25} z0={1.4} z1={1.15} ar={1.19} dim={0.45} />
    <Shade top={0.8} bottom={0.9} />
    <Tag t="ADGM · SOURCES: GULF NEWS / MUBADALA-ALDAR RELEASE (7 DEC 2026) · INDEX DERIVED FROM +54%" />
    <News pub="Gulf News" date="Sep 2026" head="ADGM assets jump 54%, workforce nears 50,000" sub="gulfnews.com · assets under management, first half 2026" x={90} y={140} w={900} at={4} hl={LIME} rot={-1.5} />
    {f >= a - 4 && f < t9 - 4 && <><div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, color: LIME, textShadow: "0 6px 24px #000" }}>+{Math.round(54 * easeOutCubic((f - a + 4) / 30))}%</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#c9d6f0" }}>ASSETS UNDER MANAGEMENT · YEAR ON YEAR · ABSOLUTE AUM NOT DISCLOSED</div>
      <BarsIdx at={a} x={280} y={690} /></>}
    {f >= t9 - 4 && f < t10 - 4 && <div style={{ position: "absolute", left: 40, right: 40, top: 480, fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div><div style={{ fontWeight: 900, fontSize: 26, color: "#c9d6f0" }}>ACTIVE LICENCES</div><div style={{ display: "flex", alignItems: "baseline" }}><span style={{ fontWeight: 900, fontSize: 36, color: GOLD }}>≈</span><AnimatedCounter from={0} to={13974} start={t9 + 8} dur={50} size={104} color={GOLD} /></div></div>
        <div><div style={{ fontWeight: 900, fontSize: 26, color: "#c9d6f0", textAlign: "right" }}>PEOPLE WORKING</div><div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-end" }}><AnimatedCounter from={0} to={49027} start={wf("l9", "forty-nine")} dur={50} size={104} color={LIME} /><span style={{ fontWeight: 900, fontSize: 40, color: LIME }}>+</span></div></div></div>
      <div style={{ fontWeight: 800, fontSize: 24, color: "#9fb0d0", marginTop: 10 }}>AL MARYAH + AL REEM · WORKFORCE +34% · SOURCE: MUBADALA / ALDAR RELEASE</div></div>}
    {f >= t10 - 4 && <><Ring v={99} at={t10} x={540} y={640} label="FOUR ADGM OFFICE TOWERS OCCUPIED" /></>}
  </AbsoluteFill>;
};
const S5: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s5.len; const a12 = wf("l12", "sixty"); const a13 = rel("l13");
  return <AbsoluteFill style={{ background: NAVY }}>
    <Plate src={IMG("05-render-island-masterplan-aerial")} f={f} len={len} p0={0.15} p1={0.85} z0={1.1} z1={1.4} ar={1.78} dim={0.6} />
    <Shade top={0.8} bottom={0.9} />
    <Tag t="DEVELOPMENT RENDER (SUPPLIED · PROJECT & SOURCE TO CONFIRM) · ANNOUNCED, NOT BUILT · MUBADALA / ALDAR, 7 DEC 2026" />
    <LogoCard src={IMG("01-logo-mubadala")} x={60} y={130} w={300} h={150} at={4} />
    <LogoCard src={IMG("10-logo-aldar")} x={720} y={130} w={300} h={150} at={14} />
    <div style={{ position: "absolute", left: 380, top: 170, width: 320, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: LIME }}>JV · ALDAR 60% / MUBADALA 40%</div>
    <TextProfile name="Khaldoon Khalifa Al Mubarak" title="Managing Director & Group CEO, Mubadala" logo={IMG("01-logo-mubadala")} x={40} y={310} at={wf("l11", "Mubadala") - 4} c={LIME} />
    <TextProfile name="Talal Al Dhiyebi" title="Aldar leadership (title to verify)" logo={IMG("10-logo-aldar")} x={560} y={310} at={wf("l11", "Aldar") - 4} c={GOLD} />
    <News pub="Forbes Middle East" date="Dec 07, 2026" head="Mubadala, Aldar To Begin $16.3B Al Maryah Island Expansion In 2027" sub="forbesmiddleeast.com · $16.3B = AED 60 billion" x={90} y={480} w={900} at={a12 - 20} hl={LIME} rot={1.5} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 745, height: 290, borderRadius: 24, background: "#050b17c8", opacity: f >= a12 - 4 ? 1 : 0 }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 760, textAlign: "center", fontFamily: FONT, opacity: f >= a12 - 4 ? 1 : 0 }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10 }}><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>AED</span><AnimatedCounter from={0} to={60} start={a12} dur={40} size={170} color={GOLD} /><span style={{ fontWeight: 900, fontSize: 60, color: GOLD }}>B+</span></div>
      <div style={{ fontWeight: 800, fontSize: 26, color: "#ff8a7a" }}>ANNOUNCED VALUE · NOT CAPITAL DEPLOYED · COMMENCING 2027</div></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1020, fontFamily: FONT, opacity: clamp((f - a13) / 12) }}>
      {([[460000, "m²", "GRADE A OFFICES", LIME, 0], [1100, "+", "WATERFRONT HOMES", GOLD, 18], [3, "", "HOTELS", WHITE, 36]] as [number, string, string, string, number][]).map(([v, u, l, c, d]) => (
        <div key={l} style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: clamp((f - a13 - d) / 10) }}><AnimatedCounter from={0} to={v} start={a13 + d} dur={34} size={80} color={c} /><span style={{ fontWeight: 900, fontSize: 36, color: c }}>{u}</span><span style={{ fontWeight: 900, fontSize: 30, color: WHITE }}>{l}</span></div>))}
    </div>
  </AbsoluteFill>;
};
const CHAIN: [string, string][] = [["CAPITAL", GOLD], ["COMPANIES", "#7fb4ff"], ["JOBS", LIME], ["PROPERTY DEMAND", "#fff"]];
const S6: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s6.len; const a = wf("l15", "CBRE"); const t = [wf("l15", "Capital"), wf("l15", "companies,"), wf("l15", "jobs,"), wf("l15", "demand.")];
  return <AbsoluteFill style={{ background: NAVY }}>
    <Plate src={IMG("07-photo-glass-tower-base")} f={f} len={len} p0={0.3} p1={0.7} z0={1.05} z1={1.3} ar={1.5} dim={0.5} />
    <Shade top={0.8} bottom={0.9} />
    <Tag t="SUPPLIED PHOTO (BUILDING/CREDIT TO CONFIRM) · SOURCE: CBRE VIA ARAB NEWS · ECONOMIC GROWTH CAN SUPPORT DEMAND, NOT GUARANTEE RETURNS" />
    <News pub="Arab News" date="2026" head="UAE office rents surge as residential, hospitality cool: CBRE" sub="arabnews.com · Abu Dhabi occupancy around 96%" x={90} y={150} w={900} at={a - 6} hl={LIME} rot={-1.5} />
    <Ring v={96} at={a + 10} x={540} y={640} label="ABU DHABI OFFICE OCCUPANCY · CBRE" />
    {CHAIN.map(([l, c], i) => <Chip key={l} x={60 + (i % 2) * 480} y={900 + Math.floor(i / 2) * 90} t={`${i + 1}  ${l}`} c={c} at={Math.max(a + 60, t[i])} size={34} w={440} />)}
    <Chip x={60} y={1120} t="NO GUARANTEED RETURNS" c="#ff8a7a" at={a + 150} size={30} w={960} align="center" />
  </AbsoluteFill>;
};
const CAM_ALL: Cam = { cx: 1000, cy: -3000, z: 0.1, tilt: 38, rot: -8 };
const S7: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s7.len; const a = rel("l17"); const seg = (k: number) => a + wf("l17", ["Al", "Reem", "Saadiyat"][k]) - rel("l17") - 4;
  const W = lerpCam({ cx: -1200, cy: -1300, z: 0.3, tilt: 42, rot: 0 }, CAM_ALL, easeInOutCubic(f / 100));
  const tgt: Cam[] = [{ cx: -2140, cy: -560, z: 0.5, tilt: 50, rot: -10 }, { cx: CEN.reem[0], cy: CEN.reem[1], z: 0.4, tilt: 50, rot: -10 }, { cx: CEN.saadiyat[0] + 600, cy: CEN.saadiyat[1], z: 0.2, tilt: 48, rot: -8 }];
  let cam = W; if (f >= seg(0) - 20) { const i = f < seg(1) - 14 ? 0 : f < seg(2) - 14 ? 1 : 2; const prev = i === 0 ? W : tgt[i - 1]; cam = lerpCam(prev, tgt[i], clamp(easeInOutCubic((f - (seg(i) - 20)) / 34))); }
  const act = f < seg(1) - 14 ? 0 : f < seg(2) - 14 ? 1 : 2; const roles: [string, string, string][] = [["AL MARYAH", "FINANCIAL DISTRICT", LIME], ["AL REEM", "MOSTLY RESIDENTIAL", GOLD], ["SAADIYAT", "CULTURAL DESTINATION", "#7fb4ff"]];
  return <AbsoluteFill style={{ background: "#050b17" }}>
    <MapPlane cam={cam} f={f} hi={{ maryah: LIME, reem: GOLD, saadiyat: "#7fb4ff" }}><MaryahTowers f={f} at={-100} /></MapPlane>
    <Shade top={0.8} bottom={0.88} />
    <Tag t="OSM ISLAND OUTLINES © OPENSTREETMAP CONTRIBUTORS · ROLES: GENERAL DESCRIPTION, NOT INVESTMENT ADVICE" />
    <Cap text="LOOK BEHIND THE BUILDINGS" at={wf("l16", "economic") - 6} y={150} size={54} />
    {f >= seg(0) - 10 && <Chip x={80} y={300} t={roles[act][1]} c={roles[act][2]} at={0} size={50} w={920} align="center" />}
    {roles.map(([n, r, c], i) => f >= seg(i) - 10 && <Chip key={n} x={90 + i * 10} y={400 + i * 76} t={`${n} · ${r}`} c={c} at={0} size={28} w={900} />)}
  </AbsoluteFill>;
};
const S8: React.FC = () => {
  const f = useCurrentFrame(); const len = SC.s8.len; const lastEf = line("l19").ef - SC.s8.start; const sig = clamp((f - (lastEf - 10)) / 22);
  return <AbsoluteFill style={{ background: NAVY }}>
    <Plate src={IMG("08-photo-almaryah-aerial-towers")} f={f} len={len} p0={0.3} p1={0.6} z0={1.0} z1={1.2} ar={1.19} dim={0.3} />
    <Shade top={0.7} bottom={0.9} />
    <Cap text="UNDERSTAND WHAT'S DRIVING THE DEMAND" at={wf("l18", "Understand") - 8} y={150} size={56} />
    <AbsoluteFill style={{ opacity: sig, background: "radial-gradient(circle at 50% 38%, #12254a 0%, #060b16 72%)" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 470, textAlign: "center", fontFamily: FONT, color: WHITE }}>
        <div style={{ fontSize: 38, fontWeight: 800, color: GOLD, letterSpacing: ".14em" }}>DAWOUD & AGENTOON</div>
        <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.04, marginTop: 14 }}>FOLLOW THE CAPITAL.<br />UNDERSTAND THE CITY.</div>
        <div style={{ fontSize: 46, fontWeight: 800, color: LIME, marginTop: 30 }}>@agentoon.ai</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#b9c8e6", marginTop: 10 }}>Real AI Tools • Skills • Automation</div></div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1220, fontFamily: FONT, fontSize: 23, lineHeight: 1.3, color: "#8fa3cc", textAlign: "center" }}>
        Educational content, not investment advice; economic growth does not guarantee property returns. Sources: Mubadala/Aldar release (7 Dec 2026), Entrepreneur Middle East (4 Dec 2026), Gulf News, Forbes Middle East (7 Dec 2026), Arab News/CBRE, Fortune. Map: © OpenStreetMap contributors (ODbL). Photographs, renders and logos supplied by the producer; credits to be confirmed. Speakers are confirmed ADFW speakers, not stated investors.</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };

// ---------------- presenters: small documentary cameos (big in the studio finale)
const KEY: Record<string, [string, string, number][]> = {
  l1: [["institutions", "explain", 50], ["Abu", "pointUp", 40]], l4: [["trillion", "openPalm", 40]], l6: [["speaking", "openPalm", 40]], l9: [["licences", "explain", 40], ["Reem", "pointUp", 36]],
  l11: [["next", "openPalm", 40]], l14: [["tight", "pinch", 36]], l16: [["real", "explain", 44], ["economic", "openPalm", 44]], l18: [["follow", "pointUp", 40], ["demand", "openPalm", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["capital", "present", 40]], l3: [["gathered", "explain", 46]], l5: [["worldwide", "explain", 46], ["invested", "point", 40]], l7: [["Larry", "point", 44], ["Ray", "point", 44], ["Citi", "present", 40]],
  l8: [["fifty-four", "point", 50]], l10: [["ninety-nine", "point", 50]], l12: [["announced", "present", 44], ["capital", "explain", 40]], l13: [["offices", "point", 40], ["hotels", "present", 40]],
  l15: [["CBRE", "present", 44], ["guaranteed", "point", 40]], l17: [["construction", "present", 46], ["financial", "point", 36], ["cultural", "present", 36]], l19: [["Follow", "present", 50]],
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1]; const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)!.id;
  const big = sc === "s8"; const show = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].includes(sc);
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

export const Ep49: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep49-mix.wav")} />
  </AbsoluteFill>
);
