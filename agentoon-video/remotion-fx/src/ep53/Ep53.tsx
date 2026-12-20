import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { ClaudePixel } from "../ep52/ClaudePixel";
import TL from "../../public/data/ep53-timeline.json";
import AN from "../../public/data/ep53-analysis.json";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Ep53 "Claude Code x AI fitness analysis" · PREVIEW.
 * ONE BIG HONESTY RULE: AN.source === "demo" means the workout movement is a labelled SIMULATION (no real clip yet). The measurements shown are computed
 * from it by the SAME analyze() that runs on real clips (kit/py/lift_analysis.py), but they are NOT a person's performance. The owner's real clips replace
 * public/data/ep53-analysis.json (same schema, source "clip") and the numbers, charts and skeleton follow automatically.
 * Real material: github.com screenshots (Playwright), our own sandbox install check (VERBATIM), our own analysis code. Voices: local Chatterbox (Dawoud = Studio Voice).
 */
export const EP53_FRAMES = TL.frames;
const DEMO = (AN as any).source === "demo";
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };

const BG = "#070b10", IVORY = "#EDE6D6", AMBER = "#F2A33A", CYAN = "#3FD8EC", LIME = "#B6F23A", WHITE = "#FFFFFF", RED = "#FF6B5E", ORANGE = "#D97757", MAG = "#E070FF";
const FONT = theme.body, MONO = theme.mono;
const SW = 720, SH = 900;
const A: any = AN;
const NF = A.frames as number;
const J = (cf: number): [number, number][] => A.lm[Math.min(NF - 1, Math.max(0, Math.floor(cf)))].map(([x, y]: number[]) => [x * SW, y * SH]);
const S = (k: string, cf: number): number => A.series[k][Math.min(NF - 1, Math.max(0, Math.floor(cf)))];
const REPS: any[] = A.metrics.reps;

const Lab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 25%, #141c26 0%, ${BG} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.45 }}>
        {Array.from({ length: 28 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke="#1a2430" strokeWidth={1} />)}
        {Array.from({ length: 48 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke="#1a2430" strokeWidth={1} />)}
        {[[24, 24, 1, 1], [1056, 24, -1, 1], [24, 1896, 1, -1], [1056, 1896, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M${x} ${y + 46 * sy} V${y} H${x + 46 * sx}`} stroke={LIME} strokeWidth={3} fill="none" opacity={0.7} />)}
      </svg>
      <div style={{ position: "absolute", right: 40, top: 62, fontFamily: MONO, fontSize: 20, color: "#5d7a86" }}>SPORTS-SCIENCE LAB · {String(Math.floor(f / 30)).padStart(2, "0")}s</div>
    </AbsoluteFill>
  );
};
const Tag: React.FC<{ t: string; c?: string; y?: number }> = ({ t, c = "#9db7c0", y = 58 }) => <div style={{ position: "absolute", left: 40, right: 130, top: y, fontFamily: MONO, fontSize: 21, color: c, letterSpacing: ".05em" }}>{t}</div>;
const Pill: React.FC<{ t: string; c: string; x: number; y: number; at?: number; size?: number; solid?: boolean }> = ({ t, c, x, y, at = 0, size = 20, solid }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 10); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 12}px)`, fontFamily: MONO, fontSize: size, color: solid ? "#05080b" : c, background: solid ? c : "#0a1117dd", border: `2px solid ${c}`, borderRadius: 10, padding: "6px 12px", letterSpacing: ".04em" }}>{t}</div>;
};
const Head: React.FC<{ a: string; b?: string; y?: number; at?: number; size?: number; bc?: string }> = ({ a, b, y = 960, at = 0, size = 66, bc = LIME }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: 40, right: 40, top: y, opacity: k, transform: `translateY(${(1 - k) * 18}px)`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: WHITE, letterSpacing: "-.02em", textShadow: "0 4px 24px #000" }}>{a}{b && <><br /><span style={{ color: bc }}>{b}</span></>}</div>;
};
const typed = (t: string, f: number, start: number, cps: number) => t.slice(0, Math.max(0, Math.floor(((f - start) / 30) * cps)));

/* ---------- analysis stage: mannequin + MediaPipe-style skeleton + trail + angle arcs, all from the landmark data ---------- */
const arcPath = (c: number[], a: number[], b: number[], r: number) => {
  const a1 = Math.atan2(a[1] - c[1], a[0] - c[0]), a2 = Math.atan2(b[1] - c[1], b[0] - c[0]); let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  return `M${c[0] + r * Math.cos(a1)} ${c[1] + r * Math.sin(a1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${c[0] + r * Math.cos(a2)} ${c[1] + r * Math.sin(a2)}`;
};
const Seg: React.FC<{ a: number[]; b: number[]; w: number }> = ({ a, b, w }) => <g strokeLinecap="round"><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#46607a" strokeWidth={w + 4} /><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#23323f" strokeWidth={w} /></g>;
const StageSVG: React.FC<{ cf: number; arcs?: boolean; trail?: number; stamp?: boolean; mini?: boolean; bare?: boolean; vb?: string; labels?: boolean }> = ({ cf: cf0, arcs = true, trail = 70, stamp = true, mini, bare, vb, labels = true }) => {
  const cf = Math.min(Math.max(cf0, 0), NF - 1.01);
  const [no, sh, el, wr, hp, kn, an] = J(cf); const rep = S("rep", cf);
  const tr: string[] = []; for (let i = Math.max(0, Math.floor(cf) - trail); i < Math.floor(cf); i++) { const p = A.series.wrist_xy[i], q = A.series.wrist_xy[i + 1]; tr.push(`${i}|${p[0] * SW}|${p[1] * SH}|${q[0] * SW}|${q[1] * SH}`); }
  const e = S("elbow", cf), k = S("knee", cf), ln = S("lean", cf);
  const pk = REPS.find((r) => Math.abs(r.frames[1] - cf) < 14);
  return (
    <svg viewBox={vb ?? `0 0 ${SW} ${SH}`} width="100%" height="100%">
      <defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d141c" /><stop offset="1" stopColor="#141f2b" /></linearGradient></defs>
      <rect width={SW} height={SH} fill="url(#fl)" />
      {!mini && Array.from({ length: 18 }, (_, i) => <line key={i} x1={i * 40} y1={0} x2={i * 40} y2={SH} stroke="#1a2735" strokeWidth={1} />)}
      <line x1={0} y1={an[1] + 4} x2={SW} y2={an[1] + 4} stroke="#2a3d50" strokeWidth={3} />
      <Seg a={hp} b={kn} w={44} /><Seg a={kn} b={an} w={34} /><Seg a={an} b={[an[0] + 64, an[1] + 2]} w={20} /><Seg a={sh} b={hp} w={58} /><Seg a={sh} b={el} w={28} /><Seg a={el} b={wr} w={24} />
      <circle cx={no[0]} cy={no[1] - 6} r={34} fill="#23323f" stroke="#46607a" strokeWidth={4} />
      {!bare && tr.map((s) => { const [i, x1, y1, x2, y2] = s.split("|").map(Number); const o = (i - (Math.floor(cf) - trail)) / trail; return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={CYAN} strokeWidth={5} strokeLinecap="round" opacity={o * 0.9} />; })}
      <circle cx={wr[0]} cy={wr[1]} r={40} fill="#10171e" stroke="#7b8d9b" strokeWidth={5} /><circle cx={wr[0]} cy={wr[1]} r={14} fill="#2a3946" />
      {!bare && [[sh, hp], [hp, kn], [kn, an], [sh, el], [el, wr]].map(([p, q], i) => <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={LIME} strokeWidth={6} strokeLinecap="round" />)}
      {!bare && [no, sh, el, wr, hp, kn, an].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={mini ? 7 : 10} fill="#fff" stroke={LIME} strokeWidth={4} />)}
      {arcs && !bare && <g fontFamily={MONO} fontSize={30} fontWeight={800}>
        <path d={arcPath(el, sh, wr, 54)} stroke={AMBER} strokeWidth={6} fill="none" /><text x={el[0] + 66} y={el[1] + 12} fill={AMBER}>{Math.round(e)}°</text>
        <path d={arcPath(kn, hp, an, 54)} stroke={CYAN} strokeWidth={6} fill="none" /><text x={kn[0] + 64} y={kn[1] + 12} fill={CYAN}>{Math.round(k)}°</text>
        <line x1={hp[0]} y1={hp[1]} x2={hp[0]} y2={hp[1] - 150} stroke={MAG} strokeWidth={3} strokeDasharray="8 8" /><text x={hp[0] - 120} y={hp[1] - 120} fill={MAG}>{Math.round(ln)}°</text>
      </g>}
      {stamp && pk && <g><circle cx={wr[0]} cy={wr[1]} r={40 + (cf - pk.frames[1] + 14) * 2.2} fill="none" stroke={LIME} strokeWidth={4} opacity={clamp(1 - Math.abs(cf - pk.frames[1]) / 14)} /><text x={wr[0] + 56} y={wr[1] - 40} fill={LIME} fontFamily={MONO} fontSize={32} fontWeight={800}>REP {pk.rep}</text></g>}
      {rep > 0 && !mini && labels && <text x={SW - 24} y={52} textAnchor="end" fill={WHITE} fontFamily={MONO} fontSize={34} fontWeight={800}>REP {rep}/{REPS.length}</text>}
    </svg>);
};
const DemoBadge: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 640 }) => DEMO ? <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: "center", fontFamily: MONO, fontSize: 19, fontWeight: 800, color: "#05080b", background: RED, borderRadius: 8, padding: "6px 0", letterSpacing: ".04em" }}>DEMO DATA · SIMULATED MOVEMENT · NOT A REAL WORKOUT</div> : null;
const Stage: React.FC<{ cf: number; x?: number; y?: number; w?: number; zoom?: number; zc?: [number, number]; arcs?: boolean }> = ({ cf, x = 40, y = 130, w = 640, zoom = 1, zc = [0.5, 0.5], arcs = true }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: (w * SH) / SW, overflow: "hidden", borderRadius: 16, border: `2px solid ${LIME}66`, background: "#0b1118", boxShadow: "0 18px 60px #000a" }}>
    <div style={{ width: "100%", height: "100%", transform: `scale(${zoom})`, transformOrigin: `${zc[0] * 100}% ${zc[1] * 100}%` }}><StageSVG cf={cf} arcs={arcs} /></div>
    <div style={{ position: "absolute", left: 12, top: 10, fontFamily: MONO, fontSize: 18, color: LIME, background: "#05080bcc", padding: "3px 8px", borderRadius: 6 }}>{DEMO ? "SIMULATION" : "SIDE VIEW"} · {String(Math.floor(cf)).padStart(3, "0")}/{NF}</div>
  </div>);
const Readout: React.FC<{ label: string; v: string; u: string; c: string; y: number; big?: boolean }> = ({ label, v, u, c, y }) => (
  <div style={{ position: "absolute", left: 706, top: y, width: 330, height: 140, background: "#0b121acc", border: `2px solid ${c}66`, borderRadius: 14, padding: "10px 16px" }}>
    <div style={{ fontFamily: MONO, fontSize: 19, color: c, letterSpacing: ".06em" }}>{label}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, color: WHITE, lineHeight: 1.05 }}>{v}<span style={{ fontSize: 28, color: "#8aa2ad", marginLeft: 8 }}>{u}</span></div>
  </div>);
const Panel: React.FC<{ cf: number; at?: number }> = ({ cf, at = 0 }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 14); if (f < at) return null;
  return <div style={{ opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
    <Readout label="REPETITION" v={`${S("rep", cf) || "–"}`} u={`/ ${REPS.length}`} c={LIME} y={130} />
    <Readout label="ELBOW ANGLE" v={S("elbow", cf).toFixed(0)} u="°" c={AMBER} y={285} />
    <Readout label="KNEE ANGLE" v={S("knee", cf).toFixed(0)} u="°" c={CYAN} y={440} />
    <Readout label="TORSO LEAN" v={S("lean", cf).toFixed(0)} u="°" c={MAG} y={595} />
    <Readout label="BAR SPEED (EST.)" v={Math.max(0, S("speed_BHs", cf)).toFixed(2)} u="BH/s" c={WHITE} y={750} />
  </div>;
};
const Charts: React.FC<{ cf: number; y?: number; at?: number }> = ({ cf, y = 940, at = 0 }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 14); if (f < at) return null;
  const CW = 1000, CH = 140, sx = (i: number) => (i / (NF - 1)) * CW;
  const pts = (arr: number[], lo: number, hi: number, to: number) => arr.slice(0, Math.floor(to) + 1).map((v, i) => `${sx(i)},${CH - ((v - lo) / (hi - lo)) * CH}`).join(" ");
  const bar = A.series.wrist_xy.map((p: number[]) => 1 - p[1]);
  const Frame: React.FC<{ y0: number; title: string; c: string; children: React.ReactNode }> = ({ y0, title, c, children }) => (
    <g transform={`translate(40 ${y0})`}><rect width={CW} height={CH} fill="#0b121acc" stroke={`${c}55`} strokeWidth={2} rx={10} />
      {REPS.map((r) => <g key={r.rep}><rect x={sx(r.frames[0])} y={0} width={sx(r.frames[2]) - sx(r.frames[0])} height={CH} fill={`${LIME}12`} /><text x={sx(r.frames[0]) + 8} y={22} fill={LIME} fontFamily={MONO} fontSize={17}>R{r.rep}</text></g>)}
      <text x={CW - 10} y={CH - 10} textAnchor="end" fill={c} fontFamily={MONO} fontSize={17}>{title}</text>{children}
      <line x1={sx(cf)} y1={0} x2={sx(cf)} y2={CH} stroke={WHITE} strokeWidth={2} /></g>);
  return <svg width={1080} height={340} style={{ position: "absolute", left: 0, top: y, opacity: k }}>
    <Frame y0={0} title="BAR HEIGHT · wrist proxy" c={CYAN}><polyline points={pts(bar, Math.min(...bar), Math.max(...bar), NF - 1)} fill="none" stroke="#1e3a45" strokeWidth={3} /><polyline points={pts(bar, Math.min(...bar), Math.max(...bar), cf)} fill="none" stroke={CYAN} strokeWidth={4} /></Frame>
    <Frame y0={170} title="KNEE (cyan) · ELBOW (amber) angle" c={AMBER}><polyline points={pts(A.series.knee, 60, 185, cf)} fill="none" stroke={CYAN} strokeWidth={4} /><polyline points={pts(A.series.elbow, 60, 185, cf)} fill="none" stroke={AMBER} strokeWidth={4} /></Frame>
  </svg>;
};
const RepBars: React.FC<{ at: number; y?: number }> = ({ at, y = 940 }) => {
  const f = useCurrentFrame(); const rows: [string, (r: any) => number, number, number, string, string][] = [["UP TIME (s)", (r) => r.up_s, 0, 3, "s", LIME], ["LOWER TIME (s)", (r) => r.down_s, 0, 3, "s", CYAN], ["KNEE MIN (°)", (r) => r.knee_min_deg, 100, 180, "°", AMBER], ["PEAK SPEED (BH/s)", (r) => r.peak_up_speed_BHs, 0, 0.6, "", MAG]];
  return <div style={{ position: "absolute", left: 40, top: y, width: 1000 }}>
    {rows.map(([lab, fn, lo, hi, u, c], ri) => { const k = easeOutCubic((f - at - ri * 10) / 14); return (
      <div key={lab} style={{ opacity: k, marginBottom: 14, display: "flex", alignItems: "center", gap: 14, height: 62 }}>
        <div style={{ width: 230, fontFamily: MONO, fontSize: 21, color: c }}>{lab}</div>
        {REPS.map((r) => <div key={r.rep} style={{ flex: 1, position: "relative", height: 46, background: "#0b121a", borderRadius: 8, border: `1px solid ${c}44` }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp((fn(r) - lo) / (hi - lo)) * 100 * k}%`, background: `${c}88`, borderRadius: 8 }} />
          <div style={{ position: "absolute", left: 10, top: 6, fontFamily: MONO, fontSize: 23, fontWeight: 800, color: WHITE }}>R{r.rep} · {fn(r).toFixed(lo === 100 ? 0 : 2)}{u}</div></div>)}
      </div>); })}
  </div>;
};

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame(); const cf = 24 + f;
  return (<AbsoluteFill>
    <Tag t="CLAUDE CODE × AI FITNESS ANALYSIS · FRAME BY FRAME" c={LIME} />
    <Stage cf={cf} /><DemoBadge x={40} y={96} />
    <Panel cf={cf} at={rel("l2") - 8} />
    <Head a="15 SECONDS OF WORKOUT" b="→ FULL MOVEMENT ANALYSIS" y={985} at={4} size={62} />
    <Pill t="33 BODY LANDMARKS · REP COUNTER · BAR PATH" c={CYAN} x={40} y={1180} at={rel("l2") + 10} size={22} />
  </AbsoluteFill>);
};
const Discover: React.FC = () => {
  const f = useCurrentFrame(); const k0 = easeOutCubic((f - 6) / 14); const slide = -(f * 2.2);
  return (<AbsoluteFill>
    <Tag t="WHERE THE IDEA CAME FROM · AND HOW WE REBUILD IT" c={LIME} />
    <div style={{ position: "absolute", left: 50, top: 120, width: 980, height: 330, background: "#0b121add", border: `2px solid ${CYAN}77`, borderRadius: 18, padding: 26, opacity: k0, transform: `translateY(${(1 - k0) * 24}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 24, color: CYAN }}>𝕏 · @0xJeyx · 7 Dec 2026</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.12, color: WHITE, margin: "14px 0" }}>“I turned Claude into a personal trainer that grades every rep.”</div>
      <div style={{ fontFamily: MONO, fontSize: 21, color: "#9db7c0" }}>Creator's own description · reported, not verified by Agentoon.ai</div>
      <div style={{ fontFamily: MONO, fontSize: 21, color: AMBER, marginTop: 6 }}>We rebuild the idea ourselves · no footage or graphics reused</div>
    </div>
    <div style={{ position: "absolute", left: 0, top: 490, width: 1080, height: 250, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 40 + slide, top: 0, display: "flex", gap: 16 }}>
        {Array.from({ length: 12 }, (_, i) => { const c = 24 + i * 34; return <div key={i} style={{ width: 200, height: 250, borderRadius: 10, overflow: "hidden", border: `2px solid ${LIME}55`, position: "relative", flex: "0 0 auto" }}><StageSVG cf={c} arcs={false} trail={0} stamp={false} mini /><div style={{ position: "absolute", left: 6, bottom: 4, fontFamily: MONO, fontSize: 16, color: LIME, background: "#05080bcc", padding: "1px 6px" }}>frame {String(c).padStart(3, "0")}</div></div>; })}
      </div></div>
    <Pill t="FRAME BY FRAME" c={LIME} x={50} y={752} at={rel("l3") + 40} solid />{DEMO && <Pill t="DEMO DATA · SIMULATED" c={RED} x={300} y={752} at={rel("l3") + 40} />}
    <div style={{ position: "absolute", left: 50, top: 830, width: 980, height: 360, background: "#0b121add", border: `2px solid ${ORANGE}88`, borderRadius: 18, padding: 24, opacity: easeOutCubic((f - 30) / 14) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}><ClaudePixel state="idle" f={f} width={120} /><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: WHITE }}>CLAUDE CODE<br /><span style={{ color: ORANGE, fontSize: 38 }}>writes the computer-vision system</span></div></div>
      {["reads the video frames", "finds body landmarks", "calculates the measurements"].map((t, i) => <div key={t} style={{ fontFamily: MONO, fontSize: 28, color: i < 3 && f > rel("l3") + 50 + i * 40 ? LIME : "#3b4d57", marginTop: 14, opacity: easeOutCubic((f - rel("l3") - 50 - i * 40) / 10) }}>▸ {t}</div>)}
      <div style={{ position: "absolute", right: 18, bottom: 8, fontFamily: MONO, fontSize: 15, color: "#6d8590" }}>Agentoon.ai animated interpretation of the Claude Code mascot · not an official Anthropic production</div>
    </div>
  </AbsoluteFill>);
};
const How: React.FC = () => {
  const f = useCurrentFrame(); const nodes = [["WORKOUT VIDEO", "side view · one fixed camera", WHITE], ["POSE DETECTION", "MediaPipe · 33 landmarks", LIME], ["MOVEMENT MEASUREMENTS", "OpenCV + Python + NumPy", CYAN], ["ANALYSIS REPORT", "reps · angles · timing", AMBER]];
  const times = [rel("l4") + 4, wf("l4", "MediaPipe") - 2, wf("l4", "OpenCV") - 2, wf("l4", "Python") + 6];
  return (<AbsoluteFill>
    <Tag t="HOW IT WORKS · REAL TOOLS · OPEN SOURCE" c={LIME} />
    {[["mediapipe", -3, 50, "github.com/google-ai-edge/mediapipe"], ["opencv", 3, 560, "github.com/opencv/opencv"]].map(([n, rot, x, cap], i) => { const k = easeOutCubic((f - 6 - i * 14) / 16); return (
      <div key={n as string} style={{ position: "absolute", left: x as number, top: 120, width: 470, opacity: k, transform: `translateY(${(1 - k) * 30}px) rotate(${rot}deg)` }}>
        <div style={{ width: 470, height: 294, overflow: "hidden", borderRadius: 12, border: `2px solid ${CYAN}77`, boxShadow: "0 16px 50px #000b" }}><Img src={staticFile(`ep53/github/${n}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top left" }} /></div>
        <div style={{ fontFamily: MONO, fontSize: 18, color: "#9db7c0", marginTop: 8 }}>{cap as string}</div></div>); })}
    {nodes.map(([t, s, c], i) => { const k = easeOutCubic((f - times[i]) / 12); const y = 520 + i * 178; return (<React.Fragment key={t as string}>
      <div style={{ position: "absolute", left: 90, top: y, width: 660, height: 132, opacity: k, transform: `translateX(${(1 - k) * -60}px)`, background: "#0b121add", border: `3px solid ${c}`, borderRadius: 16, padding: "18px 28px" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: c as string, letterSpacing: "-.01em", whiteSpace: "nowrap" }}>{i + 1}  {t}</div><div style={{ fontFamily: MONO, fontSize: 26, color: "#b8cbd3" }}>{s}</div></div>
      <div style={{ position: "absolute", left: 790, top: y - 9, width: 150, height: 150, opacity: k, overflow: "hidden", borderRadius: 12, border: `2px solid ${c}88`, background: "#0b1118" }}>
        {i < 3 ? <StageSVG cf={24 + f * 1.1} arcs={i === 2} trail={i === 2 ? 40 : 0} stamp={false} bare={i === 0} mini vb="70 90 580 580" /> :
          <svg viewBox="0 0 150 150" width="100%" height="100%"><polyline points={A.series.knee.filter((_: number, q: number) => q % 3 === 0 && q / 3 <= (f * 1.1 + 24) / 3).map((v: number, q: number) => `${q * 1.0},${150 - ((v - 100) / 85) * 130}`).join(" ")} fill="none" stroke={CYAN} strokeWidth={3} /><polyline points={A.series.elbow.filter((_: number, q: number) => q % 3 === 0 && q / 3 <= (f * 1.1 + 24) / 3).map((v: number, q: number) => `${q * 1.0},${150 - ((v - 100) / 85) * 130}`).join(" ")} fill="none" stroke={AMBER} strokeWidth={3} /></svg>}
      </div>
      {i < 3 && <svg width={60} height={50} style={{ position: "absolute", left: 510, top: y + 134, opacity: easeOutCubic((f - times[i + 1] + 10) / 8) }}><path d="M30 0 V36 M14 22 L30 40 L46 22" stroke={WHITE} strokeWidth={5} fill="none" /></svg>}</React.Fragment>); })}
    <Pill t="Pose Landmarker: 33 body points per frame" c={LIME} x={90} y={1236} at={wf("l4", "landmarks")} size={21} />
  </AbsoluteFill>);
};
const Analysis: React.FC = () => {
  const f = useCurrentFrame(); const cf = Math.min(NF - 1, f * 0.95); const ang = easeInOutCubic((f - wf("l7", "angles") + 20) / 24) * (1 - easeInOutCubic((f - wf("l7", "timing") - 30) / 26));
  const k1 = A.lm[Math.floor(cf)][5], e1 = A.lm[Math.floor(cf)][2]; const zc: [number, number] = [(k1[0] * 0.6 + e1[0] * 0.4), (k1[1] * 0.5 + e1[1] * 0.5)];
  const bars = f > wf("l9", "Only") - 30; const zoom = 1 + 0.3 * ang;
  return (<AbsoluteFill>
    <Tag t="REAL ANALYSIS · MEASURED FROM THE LANDMARKS" c={LIME} />
    <Stage cf={cf} zoom={zoom} zc={[zc[0] / SW, zc[1] / SH]} /><DemoBadge x={40} y={96} />
    <Panel cf={cf} at={0} />
    {bars ? <RepBars at={wf("l9", "Only") - 28} /> : <Charts cf={cf} at={rel("l6")} />}
    {bars && <><Pill t="BODY HEIGHTS PER SECOND (BH/s) · ESTIMATE · NO METRIC CALIBRATION" c={AMBER} x={40} y={1240} at={wf("l9", "Only")} size={20} /></>}
  </AbsoluteFill>);
};
const Build: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l10"); const b = rel("l11");
  const c1 = "python -m venv lift-env && source lift-env/bin/activate", c2 = "python -m pip install mediapipe opencv-python numpy";
  const prompt = "Analyze this workout video using MediaPipe Pose Landmarker and OpenCV. Track visible body landmarks, identify repetitions, estimate joint angles, visualize movement trajectories, and export an annotated video and analysis report.";
  const code = ['def analyze(A, ndet, fps, W, H, driver="wrists", ...):', '    elbow = np.array([ang(P[i,S["sh"]], P[i,S["el"]], P[i,S["wr"]])', '                      for i in range(T)])', '    knee  = np.array([ang(P[i,S["hip"]], P[i,S["kn"]], P[i,S["an"]])', '                      for i in range(T)])'];
  return (<AbsoluteFill>
    <Ambient cf={24 + f * 1.2} />
    <Tag t="BUILD IT · ISOLATED PYTHON ENVIRONMENT" c={LIME} />
    <div style={{ position: "absolute", left: 50, top: 110, width: 980, height: 330, background: "#05080b", border: `2px solid ${LIME}77`, borderRadius: 14, padding: "20px 26px", opacity: easeOutCubic((f - 4) / 12) }}>
      <div style={{ fontFamily: MONO, fontSize: 19, color: "#6d8590", marginBottom: 10 }}>terminal</div>
      <div style={{ fontFamily: MONO, fontSize: 25, color: "#9fb4bc", lineHeight: 1.5 }}>$ {typed(c1, f, a + 4, 30)}</div>
      <div style={{ fontFamily: MONO, fontSize: 28, color: WHITE, lineHeight: 1.5, fontWeight: 700 }}>$ {typed(c2, f, a + 50, 24)}<span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>▌</span></div>
      {f > a + 130 && <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 24, color: LIME }}>mediapipe 1.5.0  cv2 5.1.0</div>}
      {f > a + 130 && <div style={{ fontFamily: MONO, fontSize: 18, color: "#6d8590" }}>VERBATIM · our sandbox check · pose model file: 9.4 MB from Google's official model page</div>}
    </div>
    <div style={{ position: "absolute", left: 50, top: 470, display: "flex", gap: 14 }}>
      {["FFmpeg", "pose model file (.task)"].map((t, i) => <div key={t} style={{ fontFamily: MONO, fontSize: 25, fontWeight: 800, color: "#05080b", background: i ? CYAN : AMBER, borderRadius: 10, padding: "8px 16px", opacity: easeOutCubic((f - a - 150 - i * 12) / 10) }}>+ {t}</div>)}
    </div>
    <div style={{ position: "absolute", left: 50, top: 560, width: 980, height: 420, background: "#0b121add", border: `2px solid ${ORANGE}99`, borderRadius: 16, padding: "22px 26px", opacity: easeOutCubic((f - b + 6) / 12) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}><ClaudePixel state="idle" f={f} width={90} /><div style={{ fontFamily: MONO, fontSize: 24, color: ORANGE }}>CLAUDE CODE · the instruction</div></div>
      <div style={{ fontFamily: FONT, fontSize: 31, lineHeight: 1.3, color: WHITE, fontWeight: 600 }}>{typed(prompt, f, b + 2, 74)}</div>
    </div>
    <div style={{ position: "absolute", left: 50, top: 1000, width: 980, background: "#05080b", border: `2px solid ${CYAN}55`, borderRadius: 14, padding: "14px 24px", opacity: easeOutCubic((f - b - 120) / 14) }}>
      <div style={{ fontFamily: MONO, fontSize: 17, color: CYAN, marginBottom: 6 }}>lift_analysis.py · written with Claude Code · VERBATIM excerpt</div>
      {code.map((c, i) => <div key={i} style={{ fontFamily: MONO, fontSize: 21, color: "#cfe3ea", whiteSpace: "pre" }}>{typed(c, f, b + 130 + i * 20, 70)}</div>)}
    </div>
  </AbsoluteFill>);
};
const Biz: React.FC = () => {
  const f = useCurrentFrame(); const a = wf("l13", "clients") - 6; const cl = Math.round(30 * easeOutCubic((f - a) / 20)); const pr = Math.round(200 * easeOutCubic((f - a - 30) / 20)); const tot = Math.round(6000 * easeOutCubic((f - a - 70) / 26));
  return (<AbsoluteFill>
    <Ambient cf={90 + f * 1.2} o={0.12} right={-200} />
    <Tag t="BUSINESS IDEA · AN ILLUSTRATION, NOT A PROMISE" c={AMBER} />
    <Head a="COACH SUPPORT," b="NOT A MONEY MACHINE" y={130} at={4} size={70} bc={AMBER} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 380, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: FONT, fontWeight: 900 }}>
      <div style={{ textAlign: "center", opacity: f > a - 2 ? 1 : 0 }}><div style={{ fontSize: 104, color: WHITE }}>{cl}</div><div style={{ fontFamily: MONO, fontSize: 24, color: "#9db7c0" }}>clients</div></div>
      <div style={{ fontSize: 64, color: "#6d8590", opacity: f > a + 20 ? 1 : 0 }}>×</div>
      <div style={{ textAlign: "center", opacity: f > a + 28 ? 1 : 0 }}><div style={{ fontSize: 104, color: WHITE }}>${pr}</div><div style={{ fontFamily: MONO, fontSize: 24, color: "#9db7c0" }}>per month</div></div>
      <div style={{ fontSize: 64, color: "#6d8590", opacity: f > a + 66 ? 1 : 0 }}>=</div>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 590, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 170, color: AMBER, opacity: f > a + 68 ? 1 : 0, letterSpacing: "-.03em" }}>${tot.toLocaleString("en-US")}<span style={{ fontSize: 40, color: "#b8cbd3", whiteSpace: "pre" }}>{" /month gross"}</span></div>
    {[0, 1, 2].map((i) => { const k = easeOutCubic((f - 10 - i * 8) / 12) * (1 - easeOutCubic((f - a + 4) / 10)); return k > 0.01 ? <div key={i} style={{ position: "absolute", left: 50 + i * 325, top: 380, width: 300, height: 360, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, borderRadius: 14, overflow: "hidden", border: `2px solid ${LIME}66`, background: "#0b121a" }}><StageSVG cf={110 + i * 90} arcs trail={20} stamp={false} mini /><div style={{ position: "absolute", left: 8, bottom: 6, fontFamily: MONO, fontSize: 16, color: LIME, background: "#05080bcc", padding: "2px 8px" }}>CLIENT REPORT {i + 1} · DEMO</div></div> : null; })}
    <Pill t="ILLUSTRATIVE BUSINESS SCENARIO · NOT GUARANTEED INCOME" c={RED} x={40} y={800} at={wf("l13", "illustration") - 8} size={25} solid />
    {["Finding clients", "Expenses and taxes", "Qualified coach review"].map((t, i) => { const k = easeOutCubic((f - wf("l13", "costs") - i * 14) / 12); return <div key={t} style={{ position: "absolute", left: 40 + i * 330, top: 900, width: 310, height: 170, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, background: "#0b121add", border: `2px solid ${AMBER}77`, borderRadius: 14, padding: 18, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: WHITE }}><div style={{ fontFamily: MONO, fontSize: 19, color: AMBER, marginBottom: 8 }}>STILL REQUIRED</div>{t}</div>; })}
  </AbsoluteFill>);
};
const End: React.FC = () => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - 6) / 14); const k2 = easeOutCubic((f - rel("l15") - 6) / 14);
  return (<AbsoluteFill>
    <Ambient cf={24 + f * 1.2} o={0.22} right={120} />
    <Tag t="REMEMBER" c={LIME} />
    <div style={{ position: "absolute", left: 50, top: 150, width: 980, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1.05, color: WHITE }}>AI CAN HELP ANALYZE MOVEMENT.<br /><span style={{ color: AMBER }}>IT DOES NOT REPLACE</span><br /><span style={{ color: AMBER }}>QUALIFIED COACHING OR CLINICAL ASSESSMENT.</span></div>
    <div style={{ position: "absolute", left: 50, top: 650, width: 980, fontFamily: MONO, fontSize: 24, color: "#9db7c0", lineHeight: 1.5, opacity: k }}>Pose estimation from one camera has errors. Numbers compare reps; they do not diagnose, treat or guarantee anything.</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 820, textAlign: "center", opacity: k2, transform: `scale(${0.94 + 0.06 * k2})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: LIME }}>SAVE THIS WORKFLOW</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, color: WHITE, marginTop: 14 }}>FOLLOW @agentoon.ai</div>
      <div style={{ fontFamily: MONO, fontSize: 30, color: CYAN, marginTop: 10 }}>Real AI Tools • Skills • Automation</div>
    </div>
  </AbsoluteFill>);
};
const SceneWrap: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame(); const k = easeOutCubic(f / 12); const ring = clamp(f / 15); const sc = 1 + 0.03 * easeInOutCubic(f / len);
  return (<AbsoluteFill>
    <AbsoluteFill style={{ transform: `scale(${sc * (1.04 - 0.04 * k)})`, transformOrigin: "50% 20%", opacity: 0.15 + 0.85 * k }}>{children}</AbsoluteFill>
    {f < 17 && <div style={{ position: "absolute", left: 540 - 540 * (0.35 + 0.7 * ring), top: 640 - 640 * (0.35 + 0.7 * ring), width: 1080 * (0.35 + 0.7 * ring), height: 1280 * (0.35 + 0.7 * ring), border: `5px solid ${LIME}`, borderRadius: 22, opacity: 0.9 * (1 - ring) }} />}
  </AbsoluteFill>);
};
const Ambient: React.FC<{ cf: number; o?: number; right?: number }> = ({ cf, o = 0.17, right = -150 }) => (
  <div style={{ position: "absolute", right, top: 150, width: 700, height: 875, opacity: o }}><StageSVG cf={cf % (NF - 40)} arcs={false} trail={50} stamp={false} labels={false} />{DEMO && <div style={{ position: "absolute", left: 20, top: 8, fontFamily: MONO, fontSize: 20, color: RED }}>DEMO · SIMULATED</div>}</div>);
const Scn: Record<string, React.FC> = { hook: Hook, discover: Discover, how: How, analysis: Analysis, build: Build, biz: Biz, end: End };

/* ---------- cast (Dawoud left, Agentoon right, full bodies) + subtitles ---------- */
const KEY: Record<string, [string, string, number][]> = {
  l1: [["fifteen", "openPalm", 40], ["analysis", "explain", 44]], l3: [["Claude", "pointUp", 40], ["frame", "explain", 44]], l4: [["MediaPipe", "pointUp", 40], ["OpenCV", "openPalm", 40], ["Python", "explain", 40]],
  l7: [["angles", "openPalm", 40], ["timing", "explain", 40], ["patterns", "pointUp", 40]], l9: [["estimate", "pointUp", 40], ["body", "openPalm", 40]], l10: [["isolated", "openPalm", 40], ["numpy", "explain", 40]],
  l11: [["Claude", "pointUp", 40], ["report", "openPalm", 40]], l13: [["Potentially", "openPalm", 40], ["illustration", "pointUp", 40]], l14: [["qualified", "pointUp", 44], ["replacement", "openPalm", 40]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["Wait", "present", 40]], l5: [["video", "point", 40], ["report", "present", 40]], l6: [["compare", "point", 40]], l8: [["speed", "present", 40]], l12: [["coaches", "present", 44]], l15: [["Save", "present", 50]],
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const last = TL.lines[TL.lines.length - 1]; const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)!.id;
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
  const addressed = cur?.who === "A" && /dawoud/i.test(cur.text);
  rp.lookX = cur?.who === "D" || addressed ? -5 : rp.lookX;
  const out = 1 - clamp((f - (last.ef + 14)) / 14);
  const FEET = 1700, EH = 430, EW = (EH * 400) / 900, RW = 235;
  const fade = clamp((f - SC[sc].start) / 8) * out;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1340, height: 580, background: "linear-gradient(180deg, rgba(7,11,16,0), rgba(7,11,16,.92) 38%)" }} />
      <div style={{ position: "absolute", left: 30, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 800, top: FEET - 262 * (RW / 200) }}><Robot2 pose={rp} width={RW} shadow /></div>
    </AbsoluteFill>);
};
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const col = l.who === "D" ? AMBER : CYAN;
  const parts = (l.text.replace(/\.ai/g, "\u2024ai").match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]).map((x) => x.replace(/\u2024/g, ".")); const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 236, width: 560, top: 1370, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: WHITE, textShadow: "0 3px 14px #000d" }}><span style={{ color: col, fontSize: 24, letterSpacing: ".08em", display: "block", marginBottom: 2 }}>{l.who === "D" ? "DAWOUD" : "AGENTOON"}</span>{cur}</div>;
};

export const Ep53: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Lab />
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><SceneWrap len={s.len}><C /></SceneWrap></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep53-mix.wav")} />
  </AbsoluteFill>
);

/** Reel cover (still). */
export const Ep53Cover: React.FC = () => {
  const p = dawoudState("smiling", 20, { env: 0, look: 0.6, gesture: "openPalm", gT: 0, seed: 1 });
  const rp = pose2(20, { speaking: [], gestures: [{ type: "present", from: 0, to: 60, hand: "R" as const }], seed: 3 });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Lab />
      <Stage cf={96} x={140} y={130} w={800} /><DemoBadge x={140} y={96} w={800} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,11,16,0) 50%, rgba(7,11,16,.96) 62%)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 1040, fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.0, color: WHITE, letterSpacing: "-.02em", textShadow: "0 6px 30px #000" }}>CLAUDE CODE<br /><span style={{ color: LIME, fontSize: 78 }}>AI MOVEMENT ANALYSIS</span></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1300, fontFamily: MONO, fontSize: 27, color: "#cfe3ea" }}>MediaPipe · OpenCV · Python · build it yourself</div>
      <div style={{ position: "absolute", left: 30, top: 1790 - 450, width: (450 * 400) / 900, height: 450 }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 700, top: 1790 - 262 * (260 / 200) }}><Robot2 pose={rp} width={260} shadow /></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1815, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 38, color: AMBER }}>FOLLOW @agentoon.ai · not a clinical assessment</div>
    </AbsoluteFill>
  );
};
