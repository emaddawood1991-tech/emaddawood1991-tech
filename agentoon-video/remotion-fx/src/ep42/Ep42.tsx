import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { SpringNumber } from "../fx/data";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep42-timeline.json";
import { Cam, Scene3, Box, Cap, NAVY, GOLD, LIME, WHITE, FONT } from "../ep41/Ep41Graphics";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";
import { Studio } from "../style4/studio/Studio";
import { DubaiMap, STATUS } from "./DubaiMap";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Ep02 "Who actually delivers on time?" · PREVIEW.
 * Engines: Remotion + three.js. Map = ILLUSTRATIVE stylised district map (real OSM data blocked, see data/BLOCKERS.md). Opening/closing plate = owner-supplied aerial photo.
 * No developer percentages are shown (unverified). Voices: Kokoro stand-ins.
 */
export const EP42_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;

const Tag: React.FC<{ t: string; c?: string }> = ({ t, c = "#8ea0c4" }) => <div style={{ position: "absolute", left: 46, right: 46, top: 70, fontFamily: theme.mono, fontSize: 25, color: c, letterSpacing: ".05em" }}>{t}</div>;
const Pill: React.FC<{ x: number; y: number; t: string; c?: string; at?: number; size?: number; w?: number }> = ({ x, y, t, c = WHITE, at = 0, size = 34, w }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y - 14 * (1 - k), opacity: k, width: w, fontFamily: FONT, fontWeight: 800, fontSize: size, color: c, background: "#0a1428e6", border: `2px solid ${c}`, borderRadius: 12, padding: "8px 16px", letterSpacing: ".02em", boxShadow: "0 8px 24px #0009" }}>{t}</div>;
};
const Legend: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const rows: [string, string][] = [[STATUS.ok, "ON TIME"], [STATUS.late, "COMPLETED LATE"], [STATUS.over, "OVERDUE, UNFINISHED"], [STATUS.unk, "UNKNOWN"]];
  return <div style={{ position: "absolute", left: 46, top: 190 }}>{rows.map(([c, t], i) => { const k = easeOutCubic((f - at - i * 12) / 10); if (f < at + i * 12) return null; return <div key={t} style={{ opacity: k, transform: `translateX(${(1 - k) * -30}px)`, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: WHITE, marginBottom: 10, textShadow: "0 3px 12px #000" }}><span style={{ width: 26, height: 26, borderRadius: 6, background: c, boxShadow: `0 0 14px ${c}` }} />{t}</div>; })}</div>;
};

// ---------------- scenes
const S1: React.FC = () => {
  const f = useCurrentFrame(); const z = 1.0 + 0.28 * easeInOutCubic(f / SC.s1.len); const W = 1470, H = 1100;
  const bars = [[760, 330], [720, 400], [690, 470], [650, 540], [600, 610]]; const red = f > 150;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <div style={{ position: "absolute", left: 0, top: 160, width: 1080, height: H, overflow: "hidden", maskImage: "linear-gradient(#0000, #000 12%, #000 80%, #0000)", WebkitMaskImage: "linear-gradient(#0000, #000 12%, #000 80%, #0000)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "820px 600px", transform: `translate(${-(940 * 1.28 - 760)}px, ${-(550 * 1.28 - 640)}px) scale(${z})` }}>
          <Img src={staticFile("ep42/palm.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1147 * 1.28, height: 860 * 1.28, filter: "brightness(.82) contrast(1.08)" }} />
          {bars.map(([x, y], i) => { const k = easeOutCubic((f - 40 - i * 12) / 26); const isRed = i === 2 && red; const col = isRed ? STATUS.late : LIME; if (k <= 0) return null;
            return <div key={i} style={{ position: "absolute", left: x * 1.28 - 15, top: y * 1.28 - 120 * k + 20, width: 30, height: 120 * k, background: `linear-gradient(${col}, ${col}33)`, border: `2px solid ${col}`, boxShadow: `0 0 22px ${col}`, transition: "none" }} />; })}
        </div>
      </div>
      <Tag t="DAWOUD & AGENTOON · EP02 · OWNER AERIAL PHOTO + ILLUSTRATIVE OVERLAY" />
      <Cap text="WHO ACTUALLY DELIVERS ON TIME?" at={18} y={760} size={78} />
    </AbsoluteFill>
  );
};
const DLD: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 16); if (f < at) return null;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 280, opacity: k, transform: `translateY(${(1 - k) * 40}px) scale(${0.96 + 0.04 * k})`, background: "#0b1530ee", border: "2px solid #3a5aa0", borderRadius: 22, padding: "26px 32px", fontFamily: FONT, color: WHITE, boxShadow: "0 20px 60px #000b" }}>
    <div style={{ fontFamily: theme.mono, fontSize: 24, color: "#8ea0c4" }}>ILLUSTRATIVE MOCK-UP · NOT A RECORDING OF THE DLD SITE</div>
    <div style={{ fontSize: 46, fontWeight: 900, marginTop: 8 }}>Project Status Enquiry</div>
    <div style={{ fontSize: 30, fontWeight: 600, color: "#b9c4dc", marginTop: 6 }}>Dubai Land Department e-service</div>
    <div style={{ marginTop: 18, height: 56, borderRadius: 10, background: "#16254a", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 30, color: "#7f95d6" }}>Search a project…{f % 30 < 18 ? "|" : ""}</div>
  </div>;
};
const MapShot: React.FC<{ id: string; children?: React.ReactNode; cam: (p: number) => { pos: [number, number, number]; look: [number, number, number] }; map?: Partial<React.ComponentProps<typeof DubaiMap>>; fog?: number }> = ({ id, children, cam, map, fog = 140 }) => {
  const f = useCurrentFrame(); const p = f / SC[id].len; const c = cam(p);
  return <AbsoluteFill><Scene3 fogFar={fog}><Cam pos={c.pos} look={c.look} fov={46} /><DubaiMap f={f} build={clamp(f / 60)} {...map} />{children}</Scene3></AbsoluteFill>;
};
const S2g: React.FC = () => {
  const f = useCurrentFrame(); const l5 = rel("l5");
  return <AbsoluteFill>
    <MapShot id="s2" cam={(p) => ({ pos: [-12 + 5 * p, 15 - 1 * p, 15], look: [3, 0, -3] })} />
    <Tag t="ILLUSTRATIVE DISTRICT MAP · NOT GEOGRAPHIC DATA" />
    <DLD at={rel("l3") + 10} />
    {f > l5 + 10 && <div style={{ position: "absolute", left: 60, right: 60, top: 700, textAlign: "center", fontFamily: FONT, color: WHITE, opacity: easeOutCubic((f - l5 - 10) / 12) }}>
      <div style={{ fontWeight: 900, fontSize: 150, letterSpacing: "-.03em", position: "relative", display: "inline-block" }}>40%<div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 10, background: STATUS.late, transform: `scaleX(${easeOutCubic((f - l5 - 40) / 14)})`, transformOrigin: "0 50%", boxShadow: `0 0 20px ${STATUS.late}` }} /></div>
      <div style={{ fontWeight: 800, fontSize: 44, color: STATUS.over, marginTop: 4 }}>"ON TIME" · UNVERIFIED</div>
      <div style={{ fontWeight: 600, fontSize: 32, color: "#b9c4dc" }}>no named study · no sample · no dates</div>
    </div>}
  </AbsoluteFill>;
};
const S3g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l7");
  return <AbsoluteFill>
    <MapShot id="s3" cam={(p) => ({ pos: [-10 + 8 * p, 17, 16 - 3 * p], look: [2 + 1 * p, 0, -2 + 3 * p] })} map={{ status: clamp((f - a) / 160), statusAt: { marina: 0, jbr: 0.2, bay: 0.45, downtown: 0.65 } }} />
    <Tag t="ILLUSTRATIVE STATUS COLOURS · NOT REAL PROJECT DATA" /><Legend at={a + 6} />
    <Cap text="OVERDUE ≠ UNFINISHED ≠ FAILED" at={a + 150} y={930} size={62} color={GOLD} />
  </AbsoluteFill>;
};
const DEVS: [string, number, number, string][] = [["EMAAR", 110, 330, GOLD], ["DAMAC", 560, 470, WHITE], ["BINGHATTI", 90, 620, WHITE], ["DANUBE", 590, 760, WHITE], ["AZIZI", 120, 880, WHITE], ["SAMANA", 560, 1000, WHITE]];
const S4g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l9");
  const ms: [string, string][] = [["01", "PROJECTS COMPLETED"], ["02", "PROJECTS PAST HANDOVER DATE"], ["03", "AVERAGE DELAY (MONTHS)"]];
  return <AbsoluteFill>
    <MapShot id="s4" cam={(p) => ({ pos: [-9 + 10 * p, 13, 2 + 14 * p], look: [2 + 2 * p, 0, -8 + 14 * p] })} map={{ status: 1, dim: 0.35 }} />
    <Tag t="DEVELOPER NAMES ONLY · NO LOGOS · NO STATISTICS SHOWN" />
    {DEVS.map(([n, x, y, c], i) => <Pill key={n} x={x} y={y} t={n} c={c} at={a - 20 + i * 24} size={36} />)}
    <div style={{ position: "absolute", left: 60, right: 60, top: 1090 - 0, display: "none" }} />
    {ms.map(([k, t], i) => { const at = a + 100 + i * 50; const q = easeOutCubic((f - at) / 12); if (f < at) return null; return <div key={k} style={{ position: "absolute", left: 60, right: 60, top: 200 + i * 78, opacity: q, transform: `translateX(${(1 - q) * -40}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: WHITE, background: "#0a1428e6", borderLeft: `8px solid ${LIME}`, padding: "8px 20px", display: "none" }}>{k} · {t}</div>; })}
    <div style={{ position: "absolute", left: 50, top: 190 }}>
      {ms.map(([k, t], i) => { const at = a + 90 + i * 55; const q = easeOutCubic((f - at) / 12); if (f < at) return null; return <div key={k} style={{ opacity: q, transform: `translateX(${(1 - q) * -40}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 36, color: WHITE, background: "#0a1428ee", borderLeft: `8px solid ${LIME}`, padding: "8px 20px", marginBottom: 10 }}><span style={{ color: LIME }}>{k}</span> {t}</div>; })}
    </div>
    <Cap text="SAME YARDSTICK FOR EVERY DEVELOPER" at={a + 260} y={1010} size={52} color={LIME} />
  </AbsoluteFill>;
};
const S5g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l11"); const bars = [[3, 1.3], [6, 2.4], [12, 4.4]] as const;
  const grow = (i: number) => easeOutCubic((f - 40 - i * 35) / 30);
  const bar = easeInOutCubic((f - a) / 90);
  return <AbsoluteFill>
    <MapShot id="s5" cam={(p) => ({ pos: [-7 + 3 * p, 10, 13], look: [1.5, 0.4, 5.5] })} map={{ status: 0, dim: 0.5, focus: "bay" }}>
      {bars.map(([m, h], i) => <group key={m}><Box p={[-1 + i * 2.1, 0.1 + (h * grow(i)) / 2, 5.4]} s={[1.0, Math.max(0.001, h * grow(i)), 1.0]} c="#6b1d22" e={STATUS.late} ei={0.7} /></group>)}
    </MapShot>
    <Tag t="ILLUSTRATIVE DELAY COLUMNS · 1 FLOOR = 1 MONTH · NOT REAL PROJECTS" />
    <div style={{ position: "absolute", left: 60, right: 60, top: 200, fontFamily: FONT, color: WHITE }}>
      <div style={{ fontFamily: theme.mono, fontSize: 24, color: "#8ea0c4", marginBottom: 6 }}>HANDOVER TIMELINE</div>
      <div style={{ position: "relative", height: 60, background: "#0d1a35", borderRadius: 12, border: "2px solid #2d4d86" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "55%", background: `linear-gradient(90deg, ${LIME}55, ${LIME})`, borderRadius: 10 }} />
        <div style={{ position: "absolute", left: "55%", top: 0, bottom: 0, width: `${35 * bar}%`, background: `linear-gradient(90deg, ${STATUS.late}, #ff8d85)`, borderRadius: 10, boxShadow: `0 0 18px ${STATUS.late}` }} />
        <div style={{ position: "absolute", left: "55%", top: -8, bottom: -8, width: 5, background: WHITE }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 30, marginTop: 10 }}><span style={{ color: LIME }}>SCHEDULED HANDOVER</span><span style={{ color: STATUS.late, opacity: bar }}>DELAYED HANDOVER</span></div>
    </div>
    {bars.map(([m], i) => <Pill key={m} x={150 + i * 285} y={1010} t={`+${m} MONTHS`} c={STATUS.late} at={50 + i * 35} size={32} />)}
    <Cap text="RENTAL INCOME STARTS LATER" at={a + 100} y={1090} size={50} color={GOLD} />
  </AbsoluteFill>;
};
const Tower: React.FC<{ f: number }> = ({ f }) => {
  const k = easeOutCubic(f / 70); const floors = 34; const rows = [];
  for (let i = 0; i < floors; i++) { const t = clamp((k * floors - i) / 1.5); if (t <= 0) continue; rows.push(<Box key={i} p={[0, 0.1 + i * 0.28 + 0.14, 0]} s={[1.5 - (i > 26 ? (i - 26) * 0.04 : 0), 0.24 * t, 1.1]} c="#2a3350" e={i % 6 === 0 ? GOLD : "#6d86c8"} ei={i % 6 === 0 ? 0.7 : 0.18} />); }
  return <group rotation={[0, 0.5 + f * 0.006, 0]}>{rows}<Box p={[0, 0.06, 0]} s={[2.6, 0.12, 2.0]} c="#1b2238" e="#3b5a9a" ei={0.2} /></group>;
};
const S6g: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l13"); const mo = [[3, 30000], [6, 60000], [12, 120000]] as const;
  return <AbsoluteFill>
    <Scene3 fogFar={44}><Cam pos={[0, 4.2 + 0.4 * Math.sin(f / 80), 13]} look={[0, 3.3, 0]} fov={44} />
      <DubaiMap f={f} build={1} dim={0.7} spire={false} />
      <group position={[-1.8, 0, -2]} scale={0.62}><Tower f={f} /></group>
    </Scene3>
    <Tag t="ILLUSTRATIVE SCENARIO · GROSS RENT · NOT GUARANTEED · NOT A NET LOSS" />
    <div style={{ position: "absolute", right: 46, top: 210, textAlign: "right", fontFamily: FONT, color: WHITE }}>
      <div style={{ fontFamily: theme.mono, fontSize: 24, color: "#8ea0c4" }}>APARTMENT VALUE</div>
      <SpringNumber from={0} to={2000000} start={10} suffix=" AED" size={64} color={WHITE} />
      {f > rel("l12") + 100 && <div style={{ marginTop: 14 }}><div style={{ fontFamily: theme.mono, fontSize: 24, color: "#8ea0c4" }}>EXPECTED GROSS RENT / YEAR</div><SpringNumber from={0} to={120000} start={rel("l12") + 100} prefix="+" suffix=" AED" size={56} color={LIME} /></div>}
      {f > a + 20 && <div style={{ marginTop: 12 }}><div style={{ fontFamily: theme.mono, fontSize: 24, color: "#8ea0c4" }}>PER MONTH</div><SpringNumber from={0} to={10000} start={a + 20} suffix=" AED" size={48} color={WHITE} /></div>}
    </div>
    <div style={{ position: "absolute", left: 46, top: 700 }}>
      {mo.map(([m, v], i) => { const at = a + 120 + i * 85; if (f < at) return null; const q = easeOutCubic((f - at) / 12);
        return <div key={m} style={{ opacity: q, transform: `translateX(${(1 - q) * -50}px)`, fontFamily: FONT, color: WHITE, background: "#1a0c10ee", borderLeft: `8px solid ${STATUS.late}`, padding: "10px 22px", marginBottom: 12, width: 520 }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: STATUS.late }}>{m}-MONTH DELAY</div><SpringNumber from={0} to={v} start={at} suffix=" AED" size={52} color={WHITE} /><div style={{ fontWeight: 600, fontSize: 24, color: "#b9c4dc" }}>potential gross rent postponed</div></div>; })}
    </div>
  </AbsoluteFill>;
};
const ITEMS = ["LOCATION", "PROPERTY PRICE", "DEVELOPER DELIVERY HISTORY", "CONSTRUCTION PROGRESS", "REALISTIC RENTAL ASSUMPTIONS"];
const S7o: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l14"); const hot = f > rel("l15") ? 3 : 2;
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 70, right: 70, top: 250, fontFamily: FONT, color: WHITE, background: "#07101fdd", border: "2px solid #C9A24B88", borderRadius: 24, padding: "26px 34px", boxShadow: "0 24px 70px #000c" }}>
      <div style={{ fontFamily: theme.mono, fontSize: 24, color: GOLD, marginBottom: 12 }}>INVESTOR CHECKLIST</div>
      {ITEMS.map((t, i) => { const at = 18 + i * Math.max(30, (a + 20) / 5); const q = easeOutCubic((f - at) / 12); const on = f > at + 14; if (f < at) return null; const h = i === hot;
        return <div key={t} style={{ opacity: q, transform: `translateX(${(1 - q) * 50}px)`, display: "flex", alignItems: "center", gap: 18, fontWeight: 900, fontSize: 38, padding: "13px 0", color: h && f > rel("l14") + 30 ? GOLD : WHITE }}>
          <span style={{ width: 44, height: 44, borderRadius: 10, border: `3px solid ${on ? LIME : "#456"}`, color: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>{on ? "✓" : ""}</span>{t}</div>; })}
    </div>
  </AbsoluteFill>;
};
const S8: React.FC = () => {
  const f = useCurrentFrame(); const z = 1.28 - 0.2 * easeInOutCubic(f / SC.s8.len); const W = 1470, H = 1100;
  return <AbsoluteFill style={{ background: NAVY }}>
    <div style={{ position: "absolute", left: 0, top: 160, width: 1080, height: H, overflow: "hidden", maskImage: "linear-gradient(#0000, #000 12%, #000 75%, #0000)", WebkitMaskImage: "linear-gradient(#0000, #000 12%, #000 75%, #0000)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "820px 600px", transform: `translate(${-(940 * 1.28 - 760)}px, ${-(550 * 1.28 - 640)}px) scale(${z})` }}>
        <Img src={staticFile("ep42/palm.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1147 * 1.28, height: 860 * 1.28, filter: "brightness(.8) contrast(1.08)" }} />
      </div>
    </div>
    <Tag t="DAWOUD & AGENTOON · EPISODE 02 · OWNER AERIAL PHOTO" />
    <div style={{ position: "absolute", left: 40, right: 40, top: 128, fontFamily: FONT, fontSize: 23, color: "#9fb0d0", lineHeight: 1.25 }}>Educational content only, not financial advice. Illustrative graphics, not to scale. No developer statistics are claimed.</div>
    <Cap text="DON'T INVEST IN THE RENDER" at={8} y={600} size={70} />
    <Cap text="FOLLOW @agentoon.ai" at={80} y={860} size={52} color={GOLD} />
  </AbsoluteFill>;
};

// ---------------- characters (same rigs as Ep01)
const KEY: Record<string, [string, string, number][]> = {
  l1: [["delayed", "pointUp", 40], ["thousands", "explain", 50]], l4: [["developers", "openPalm", 40], ["late", "explain", 40]], l6: [["attractive", "openPalm", 40], ["ready", "explain", 40]],
  l8: [["fairly", "openPalm", 50]], l10: [["costs", "openPalm", 36], ["income", "pointUp", 44]], l12: [["million", "pinch", 40], ["rent", "explain", 50]], l14: [["history", "pointUp", 44], ["location", "openPalm", 40]], l16: [["render", "pointUp", 40], ["numbers", "openPalm", 40]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["how", "explain", 50]], l3: [["renders", "present", 50]], l5: [["prove", "explain", 50]], l7: [["differs", "present", 50]], l9: [["three", "point", 60]], l11: [["postpones", "present", 60]], l13: [["month", "point", 50]], l15: [["verify", "explain", 50]], l17: [["follow", "present", 60]],
};
const EH = 560, EW = (EH * 400) / 900, FEET = 1655;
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
  const fade = interpolate(f, [line("l2").sf - 8, line("l2").sf + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <div style={{ position: "absolute", left: 20, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 610, top: FEET - 262 * (270 / 200) }}><Robot2 pose={rp} width={270} shadow /></div>
    </AbsoluteFill>);
};
export const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? GOLD : LIME;
  const parts = l.text.match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]; const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1690, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 26, letterSpacing: ".08em" }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur}</div>;
};

// ---------------- composition: studio shot, then screen-focused zoom into graphics
const Zoom: React.FC<{ id: string; studioUntil: number; G: React.FC }> = ({ id, studioUntil, G }) => {
  const f = useCurrentFrame(); const s = SC[id];
  const k = interpolate(f, [studioUntil, studioUntil + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill>
    {k < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - k, transform: `scale(${1 + k * 0.08})` }}><Studio f={s.start + f} chartA={Math.min(1, f / 90)} chartB={Math.min(1, f / 80)} /></div>}
    {k > 0 && <div style={{ position: "absolute", inset: 0, opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}><G /></div>}
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = {
  s1: S1,
  s2: () => <Zoom id="s2" studioUntil={Math.max(40, rel("l3") + 70)} G={S2g} />,
  s3: () => <Zoom id="s3" studioUntil={Math.max(30, rel("l7") - 4)} G={S3g} />,
  s4: () => <Zoom id="s4" studioUntil={Math.max(30, rel("l9") - 4)} G={S4g} />,
  s5: S5g, s6: S6g,
  s7: () => { const s = SC.s7; const f = useCurrentFrame(); return <AbsoluteFill><Studio f={s.start + f} chartA={1} chartB={1} /><S7o /></AbsoluteFill>; },
  s8: S8,
};
export const Ep42: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
      <div style={{ position: "absolute", inset: 0, opacity: SC.s1 && f < SC.s2.start - 4 ? 0 : 1 }}><Studio f={f} floorOnly /></div>
      <Cast /><Subs />
      <Audio src={staticFile("audio/ep42-mix.wav")} />
    </AbsoluteFill>);
};
