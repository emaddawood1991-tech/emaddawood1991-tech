import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep51-timeline.json";
import AN from "../../public/data/ep51-anatomy.json";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState, State } from "../style4/dawoud/dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "../style4/dawoud/visemes";

/**
 * STYLE 4 · DAWOUD & AGENTOON · Ep "Claude Code x Human Anatomy" · PREVIEW.
 * Real footage = films and live pages built LOCALLY by the Anatomy skill's own scripts (kit/make.py) from the repo's bundled AI-generated specimen clips
 * (github.com/Nyxera0x/anatomy, MIT). Real GitHub screenshots by Playwright. Install output VERBATIM from our sandboxed run.
 * Hand / knee / shoulder are NOT in the repo's examples and were not generated (needs a paid image + video model): not shown.
 * Voices: Dawoud = owner's own cloned voice (Chatterbox, local), robot = ElevenLabs Alan. Engines: Remotion + the skill's HTML/Playwright output.
 */
export const EP51_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const relE = (id: string) => line(id).ef - SC[line(id).scene].start;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };

const BG = "#090c11", GRAPH = "#141922", IVORY = "#EDE6D6", AMBER = "#F2A33A", CYAN = "#3FD8EC", WHITE = "#FFFFFF", RED = "#FF6B5E", ORANGE = "#D97757";
const FONT = theme.body, MONO = theme.mono;
const FY = 110, FH = 1150; // film window: y 110..1260, film is 1080x1350, bottom 200 px (its own controls) cropped

const Lab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 28%, #151b25 0%, ${BG} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        {Array.from({ length: 28 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke="#1c2430" strokeWidth={1} />)}
        {Array.from({ length: 48 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke="#1c2430" strokeWidth={1} />)}
        {[[24, 24, 1, 1], [1056, 24, -1, 1], [24, 1896, 1, -1], [1056, 1896, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M${x} ${y + 46 * sy} V${y} H${x + 46 * sx}`} stroke={CYAN} strokeWidth={3} fill="none" opacity={0.7} />)}
      </svg>
      <div style={{ position: "absolute", right: 40, top: 62, fontFamily: MONO, fontSize: 20, color: "#5d7a86" }}>LAB · {String(Math.floor(f / 30)).padStart(2, "0")}s</div>
    </AbsoluteFill>
  );
};
const Tag: React.FC<{ t: string; c?: string; y?: number }> = ({ t, c = "#9db7c0", y = 58 }) => <div style={{ position: "absolute", left: 40, right: 130, top: y, fontFamily: MONO, fontSize: 19, color: c, letterSpacing: ".02em", textShadow: "0 2px 10px #000" }}>{t}</div>;
const Head: React.FC<{ t: string; sub?: string; at?: number; y?: number; c?: string; size?: number }> = ({ t, sub, at = 0, y = 1180, c = WHITE, size = 64 }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: c, fontSize: size, letterSpacing: "-.01em", opacity: k, transform: `translateY(${(1 - k) * 26}px)`, textShadow: "0 4px 22px #000" }}>{t}{sub && <div style={{ fontSize: Math.round(size * 0.42), fontWeight: 700, color: "#cfe3ea", marginTop: 8 }}>{sub}</div>}</div>;
};

/** The skill's own film, cropped to the anatomy window. `from` = film frame at scene frame 0. */
const Film: React.FC<{ src: string; from: number; scale?: number; x?: number; y?: number; w?: number; h?: number }> = ({ src, from, scale = 1, x = 0, y = FY, w = 1080, h = FH }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: "#000" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1350, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
      <OffthreadVideo src={staticFile(`ep51/${src}.mp4`)} startFrom={from} muted style={{ width: 1080, height: 1350 }} />
    </div>
  </div>
);
const Frame: React.FC<{ y?: number; h?: number }> = ({ y = FY, h = FH }) => <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h, boxShadow: `inset 0 0 0 2px ${CYAN}55`, pointerEvents: "none" }} />;

type K = "biceps" | "pushup" | "calf";
const A = AN as unknown as Record<K, { ang: number[]; anchors: Record<string, ([number, number] | null)[]> }>;
const angAt = (k: K, ff: number) => A[k]?.ang[Math.max(0, Math.min(899, ff))] ?? 0;
const anc = (k: K, name: string, ff: number): [number, number] | null => A[k]?.anchors[name]?.[Math.max(0, Math.min(899, ff))] ?? null;

/** Amber joint-angle gauge driven by the angle the skill measured on each frame. */
const Gauge: React.FC<{ k: K; ff: number; label: string; lo: number; hi: number; y?: number }> = ({ k, ff, label, lo, hi, y = 1166 }) => {
  const a = angAt(k, ff); const p = clamp((a - lo) / (hi - lo));
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, height: 84, borderRadius: 16, background: "rgba(8,11,16,.82)", border: `2px solid ${AMBER}88`, fontFamily: MONO }}>
      <div style={{ position: "absolute", left: 22, top: 6, fontSize: 56, fontWeight: 800, color: AMBER, letterSpacing: "-.02em" }}>{a.toFixed(1)}°</div>
      <div style={{ position: "absolute", left: 236, top: 10, fontSize: 21, color: "#cfe3ea", fontWeight: 700 }}>{label}</div>
      <div style={{ position: "absolute", left: 236, right: 24, top: 50, height: 10, borderRadius: 5, background: "#222b36" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 5, background: `linear-gradient(90deg, ${AMBER}55, ${AMBER})` }} />
        <div style={{ position: "absolute", left: `calc(${p * 100}% - 9px)`, top: -6, width: 18, height: 22, borderRadius: 5, background: AMBER, boxShadow: `0 0 14px ${AMBER}` }} />
      </div>
      <div style={{ position: "absolute", left: 236, top: 62, fontSize: 15, color: "#7d93a0" }}>{lo}°</div><div style={{ position: "absolute", right: 24, top: 62, fontSize: 15, color: "#7d93a0" }}>{hi}°</div>
    </div>
  );
};
/** Callout that follows a tracked anchor of the film (anchor coords are film pixels). */
const Call: React.FC<{ k: K; name: string; ff: number; text: string; dx: number; dy: number; at: number; c?: string; x0?: number; y0?: number; s?: number }> = ({ k, name, ff, text, dx, dy, at, c = CYAN, x0 = 0, y0 = FY, s = 1 }) => {
  const f = useCurrentFrame(); const t = easeOutCubic((f - at) / 10); const p = anc(k, name, ff); if (f < at || !p) return null;
  const px = x0 + p[0] * s, py = y0 + p[1] * s; const bx = Math.max(24, Math.min(1056 - 330, px + dx)), by = py + dy;
  return (
    <div style={{ opacity: t }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={px} y1={py} x2={bx + (dx > 0 ? 0 : 330)} y2={by + 22} stroke={c} strokeWidth={3} /><circle cx={px} cy={py} r={9} fill="none" stroke={c} strokeWidth={3} /><circle cx={px} cy={py} r={3.5} fill={c} /></svg>
      <div style={{ position: "absolute", left: bx, top: by, width: 330, padding: "6px 12px", borderRadius: 10, background: "rgba(7,12,17,.9)", border: `2px solid ${c}`, color: WHITE, fontFamily: MONO, fontSize: 26, fontWeight: 700, lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};
const Chip: React.FC<{ t: string; at: number; c?: string; x: number; y: number; w?: number; size?: number }> = ({ t, at, c = CYAN, x, y, w = 460, size = 30 }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 10); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, padding: "10px 16px", borderRadius: 12, background: "rgba(8,13,18,.92)", border: `2px solid ${c}`, color: c, fontFamily: MONO, fontWeight: 800, fontSize: size, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>{t}</div>;
};

// ---------------------------------------------------------------- scenes
const S1: React.FC = () => {
  const f = useCurrentFrame(); const ff = 60 + f;
  return (
    <AbsoluteFill>
      <Film src="biceps" from={60} /><Frame />
      <Gauge k="biceps" ff={ff} label="ELBOW ANGLE · MEASURED OFF THE CLIP" lo={60} hi={140} />
      <Call k="biceps" name="biceps" ff={ff} text="BICEPS BRACHII" dx={-60} dy={-120} at={14} />
      <Call k="biceps" name="tendon" ff={ff} text="DISTAL TENDON" dx={80} dy={-170} at={46} c={AMBER} />
      <Tag t="REAL OUTPUT OF THE SKILL · AI-GENERATED SPECIMEN" />
      <Head t="CLAUDE CODE × HUMAN ANATOMY" at={6} y={1030} size={56} c={WHITE} />
    </AbsoluteFill>
  );
};

const FlowNode: React.FC<{ i: number; at: number; t: string; sub: string; c: string }> = ({ i, at, t, sub, c }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 12); if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 120 + i * 118, height: 98, borderRadius: 16, background: "rgba(14,19,26,.94)", border: `2px solid ${c}`, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 22, top: 17, width: 62, height: 62, borderRadius: 31, border: `3px solid ${c}`, color: c, fontFamily: MONO, fontWeight: 800, fontSize: 32, textAlign: "center", lineHeight: "56px" }}>{i + 1}</div>
      <div style={{ position: "absolute", left: 108, top: 8, fontWeight: 900, fontSize: 40, color: WHITE, letterSpacing: "-.01em" }}>{t}</div>
      <div style={{ position: "absolute", left: 108, top: 58, fontFamily: MONO, fontSize: 24, color: "#b6cad2" }}>{sub}</div>
      {i < 5 && <div style={{ position: "absolute", left: "50%", top: 98, width: 4, height: 20 * easeOutCubic((f - at - 6) / 10), background: c }} />}
    </div>
  );
};
const S2: React.FC = () => {
  const N: [string, string, string, string, string][] = [
    ["CLAUDE CODE", "you describe the movement in plain words", ORANGE, "l3", "skill"],
    ["ANATOMY SKILL", "SKILL.md + scripts (MIT licence)", CYAN, "l3", "Anatomy"],
    ["IMAGE + VIDEO MODEL", "2 poses → a 10 s clip (your own models)", AMBER, "l3", "movement"],
    ["OPENCV TRACKING", "bones tracked frame by frame", CYAN, "l3", "tracks"],
    ["ANGLES + LEVERS", "read off the picture", AMBER, "l3", "frame"],
    ["30 s FILM + LIVE PAGE", "chapters, labels, sliders, sound", IVORY, "l3", "frame"],
  ];
  const ats = [8, wf("l3", "Anatomy"), wf("l3", "movement"), wf("l3", "tracks"), wf("l3", "frame"), wf("l3", "frame") + 22];
  return (
    <AbsoluteFill>
      <Tag t="ILLUSTRATIVE WORKFLOW · STEPS FROM THE REPO README" />
      {N.map((n, i) => <FlowNode key={i} i={i} at={ats[i]} t={n[0]} sub={n[1]} c={n[2]} />)}
      <div style={{ position: "absolute", left: 90, top: 850, width: 900, height: 330, overflow: "hidden", border: `2px solid ${CYAN}66`, borderRadius: 14, background: "#000", opacity: easeOutCubic((useCurrentFrame() - 4) / 14) }}>
        <div style={{ position: "absolute", left: 0, top: -250, width: 1080, height: 1350, transform: "scale(0.8333)", transformOrigin: "0 0" }}><OffthreadVideo src={staticFile("ep51/biceps.mp4")} startFrom={200} muted style={{ width: 1080, height: 1350 }} /></div>
        <div style={{ position: "absolute", left: 10, top: 8, fontFamily: MONO, fontSize: 18, color: CYAN, background: "#06090dcc", padding: "2px 8px", borderRadius: 6 }}>SAMPLE OUTPUT · REPO SPECIMEN CLIP</div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 1196, fontFamily: MONO, fontSize: 22, color: "#9fb4bc", textAlign: "center", opacity: easeOutCubic((useCurrentFrame() - ats[5]) / 12) }}>github.com/Nyxera0x/anatomy · “A movement in. Live anatomy out.”</div>
    </AbsoluteFill>
  );
};

const TERM = [
  { t: "$ npx skills add Nyxera0x/anatomy -g -a claude-code", c: WHITE, typed: true },
  { t: "o  Installation complete", c: "#b7f0c8" },
  { t: "✓ anatomy (copied)", c: "#b7f0c8" },
  { t: "  → ~/.claude/skills/anatomy", c: "#9db7c0" },
  { t: "Done! Review skills before use;", c: AMBER },
  { t: "they run with full agent permissions.", c: AMBER },
];
const S3: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l5"); const typed = Math.floor(clamp((f - a - 8) / 66) * TERM[0].t.length);
  const zoom = 1.0 + 0.12 * easeInOutCubic((f - a) / 80);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 120, width: 1000, height: 410, overflow: "hidden", borderRadius: 14, border: `2px solid ${CYAN}66`, background: "#0d1117" }}>
        <Img src={staticFile("ep51/github/repo-install.png")} style={{ position: "absolute", width: 1000 * zoom, left: -(zoom - 1) * 120, top: -(1000 * 0.926 * zoom) + 8, filter: "none" }} />
      </div>
      <div style={{ position: "absolute", left: 52, top: 132, fontFamily: MONO, fontSize: 20, color: CYAN, background: "#06090dcc", padding: "2px 8px", borderRadius: 6 }}>REAL github.com PAGE · PLAYWRIGHT SCREENSHOT</div>
      <div style={{ position: "absolute", left: 40, top: 550, width: 1000, height: 600, borderRadius: 16, background: "#0b0f14", border: "2px solid #263241", fontFamily: MONO }}>
        <div style={{ position: "absolute", left: 18, top: 14, display: "flex", gap: 8 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}</div>
        <div style={{ position: "absolute", right: 20, top: 12, fontSize: 20, color: "#6f8896" }}>VERBATIM · OUR RUN (isolated HOME)</div>
        <div style={{ position: "absolute", left: 30, top: 70, right: 24, fontSize: 34, lineHeight: 1.45 }}>
          <div style={{ color: WHITE, fontWeight: 700 }}>{TERM[0].t.slice(0, typed)}{typed < TERM[0].t.length && f % 20 < 10 ? "▌" : ""}</div>
          {TERM.slice(1).map((l, i) => { const at = a + 80 + i * 12; return f >= at ? <div key={i} style={{ color: l.c, opacity: easeOutCubic((f - at) / 8), fontWeight: i === 1 ? 800 : 600 }}>{l.t}</div> : null; })}
        </div>
        <div style={{ position: "absolute", left: 30, right: 24, bottom: 20, fontSize: 22, color: "#8aa2ad", lineHeight: 1.35 }}>Then: npm run setup · pip install -r requirements.txt (README). We ran npm install + pip install in a scratch copy.</div>
      </div>
      <Tag t="OFFICIAL INSTALL COMMAND · github.com/Nyxera0x/anatomy · MIT" c={AMBER} />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame(); const ff = 228 + f; const l7 = rel("l7");
  return (
    <AbsoluteFill>
      <Film src="biceps" from={228} /><Frame />
      <Gauge k="biceps" ff={ff} label="ELBOW θ · READ OFF THE CLIP (67° → 132°)" lo={60} hi={140} />
      <Call k="biceps" name="tendon" ff={ff} text="TENDON" dx={100} dy={-150} at={wf("l6", "biceps")} />
      <Call k="biceps" name="elbow" ff={ff} text="ELBOW JOINT" dx={-420} dy={-100} at={wf("l6", "elbow")} c={AMBER} />
      <Call k="biceps" name="brachialis" ff={ff} text="BRACHIALIS" dx={-380} dy={30} at={wf("l6", "muscles") + 4} />
      {f >= l7 + 14 && <div style={{ position: "absolute", left: 40, right: 40, top: FY + FH - 270, padding: "14px 20px", borderRadius: 14, background: "rgba(10,13,18,.94)", border: `2px solid ${RED}`, fontFamily: MONO, color: WHITE, fontSize: 31, fontWeight: 800, lineHeight: 1.25, opacity: easeOutCubic((f - l7 - 14) / 10) }}><span style={{ color: RED }}>LEVER ≠ MEASURED</span><br />follows a textbook curve over the measured angle (README)</div>}
      <Tag t="REAL OUTPUT · make.py biceps-curl · REPO SPECIMEN CLIP" />
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame(); const sw = rel("l9") - 6; const p = easeInOutCubic((f - sw) / 14);
  const push = f < sw + 8; const ff1 = 150 + f; const ff2 = 150 + Math.max(0, f - sw);
  return (
    <AbsoluteFill>
      {push && <div style={{ opacity: 1 - p, transform: `translateX(${-p * 140}px)` }}>
        <Film src="pushup" from={150} /><Frame />
        <Gauge k="pushup" ff={ff1} label="ELBOW θ · OPENS 83° → 163°" lo={70} hi={170} />
        <Call k="pushup" name="olecranon" ff={ff1} text="TRICEPS PULLS HERE ≈ 2 cm" dx={160} dy={-170} at={wf("l8", "triceps")} c={AMBER} />
        <Chip t="HAND ≈ 25 cm OUT" at={wf("l8", "hand")} x={560} y={FY + 60} w={470} c={CYAN} />
        <Chip t="≈ 10–14 × THE PUSH" at={wf("l8", "Roughly")} x={40} y={FY + FH - 240} w={640} c={AMBER} size={40} />
        <Tag t="REAL OUTPUT · make.py push-up · OUR MEASURED 10.4–14.1×" />
      </div>}
      {f >= sw && <div style={{ opacity: p, transform: `translateX(${(1 - p) * 140}px)` }}>
        <Film src="calf" from={150} /><Frame />
        <Gauge k="calf" ff={ff2 + 150} label="ANKLE POINT · READ OFF THE CLIP (0° → 22°)" lo={0} hi={30} />
        <Chip t="HEEL RISES 69 mm" at={wf("l9", "heel") + 6} x={540} y={FY + 170} w={500} c={CYAN} />
        <Chip t="ACHILLES ≈ 2.3 × BODY WEIGHT" at={wf("l9", "Achilles")} x={40} y={FY + FH - 400} w={800} c={AMBER} size={34} />
        <Chip t="(ONE FOOT · README)" at={wf("l9", "Achilles") + 10} x={40} y={FY + FH - 330} w={520} c="#cfe3ea" size={26} />
        <Tag t="REAL OUTPUT · make.py calf-raise · REPO SPECIMEN CLIP" />
      </div>}
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame(); const l11 = rel("l11"), l12 = rel("l12"); const dis = easeOutCubic((f - l12 - 24) / 14);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 130, width: 560, height: 1020, borderRadius: 40, overflow: "hidden", border: `4px solid ${CYAN}77`, background: "#000", boxShadow: "0 0 60px #0008", transform: `scale(${1 + 0.035 * Math.min(1, f / 300)}) translateY(${-8 * Math.min(1, f / 300)}px)`, transformOrigin: "50% 40%" }}>
        <OffthreadVideo src={staticFile("ep51/live.mp4")} startFrom={0} muted style={{ width: 560, height: 996 }} />
      </div>
      <div style={{ position: "absolute", left: 52, top: 142, fontFamily: MONO, fontSize: 18, color: CYAN, background: "#06090dcc", padding: "2px 8px", borderRadius: 6 }}>LIVE PAGE · PLAYWRIGHT RECORDING</div>
      <Chip t="DRAG THE JOINT" at={wf("l10", "Drag") } x={625} y={190} w={415} />
      <Chip t="CLICK A MUSCLE" at={wf("l10", "click")} x={625} y={300} w={415} c={AMBER} />
      <Chip t="SLIDE THE TISSUE MAP" at={wf("l10", "slide")} x={625} y={410} w={415} />
      {f >= l11 && <><Chip t="STUDENTS" at={wf("l11", "students")} x={625} y={620} w={415} c={IVORY} /><Chip t="TRAINERS" at={wf("l11", "trainers")} x={625} y={720} w={415} c={IVORY} /><Chip t="PHYSIOS" at={wf("l11", "physios")} x={625} y={820} w={415} c={IVORY} /></>}
      {f >= l12 + 24 && <div style={{ position: "absolute", left: 40, right: 40, top: 560, padding: "26px 22px", borderRadius: 20, background: "rgba(8,10,14,.96)", border: `3px solid ${AMBER}`, textAlign: "center", fontFamily: FONT, opacity: dis, transform: `scale(${0.94 + 0.06 * dis})` }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: AMBER, lineHeight: 1.15 }}>AI-GENERATED EDUCATIONAL VISUALIZATION</div>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED, marginTop: 10 }}>NOT CLINICALLY VALIDATED</div>
        <div style={{ fontFamily: MONO, fontSize: 24, color: "#b6cad2", marginTop: 12 }}>needs expert verification · not a measurement tool</div>
      </div>}
      <Tag t="LIVE PAGE BUILT BY THE SKILL · SPED UP 1.35×" />
    </AbsoluteFill>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l13");
  const Row: React.FC<{ i: number; t: string; sub?: string; c: string; at: number }> = ({ i, t, sub, c, at }) => { const k = easeOutCubic((f - at) / 12); if (f < at) return null; return <div style={{ position: "absolute", left: 60, right: 60, top: 150 + i * 150, opacity: k, transform: `translateX(${(1 - k) * 50}px)`, fontFamily: FONT }}><div style={{ fontSize: 56, fontWeight: 900, color: c, letterSpacing: "-.01em" }}>{t}</div>{sub && <div style={{ fontFamily: MONO, fontSize: 26, color: "#b6cad2", marginTop: 2 }}>{sub}</div>}</div>; };
  const thumbs = ["biceps", "pushup", "calf"];
  return (
    <AbsoluteFill>
      <Row i={0} t="NEW MOVEMENT = 2 MODELS" sub="an image model + a video model (README)" c={WHITE} at={wf("l13", "image")} />
      <Row i={1} t="≈ $3 PER MOVEMENT" sub="generation cost stated in SKILL.md · we did not spend it" c={AMBER} at={wf("l13", "dollars")} />
      <Row i={2} t="3 INCLUDED EXAMPLES" sub="biceps curl · push-up · calf raise → run locally" c={CYAN} at={wf("l13", "three")} />
      <Row i={3} t="HAND · KNEE · SHOULDER" sub="not in the repo's examples → not shown here" c={RED} at={wf("l13", "examples")} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 790, display: "flex", gap: 18, opacity: easeOutCubic((f - a - 30) / 14) }}>
        {thumbs.map((s, i) => <div key={s} style={{ width: 312, height: 330, overflow: "hidden", position: "relative", border: `2px solid ${CYAN}66`, borderRadius: 12 }}><div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1350, transform: "scale(0.289)", transformOrigin: "0 0" }}><OffthreadVideo src={staticFile(`ep51/${s}.mp4`)} startFrom={300 + i * 60} muted style={{ width: 1080, height: 1350 }} /></div></div>)}
      </div>
      <Tag t="LIMITS · WHAT WE DID NOT RUN" c={RED} />
    </AbsoluteFill>
  );
};

const S8: React.FC = () => {
  const f = useCurrentFrame(); const a = rel("l15"); const k = easeOutCubic((f - a - 8) / 14);
  const srcs: [string, number][] = [["biceps", 420], ["pushup", 300], ["calf", 300]];
  return (
    <AbsoluteFill>
      {srcs.map(([s, from], i) => { const t = easeOutCubic((f - i * 9) / 14); return <div key={s} style={{ position: "absolute", left: 40 + (i % 2) * 505, top: 130 + Math.floor(i / 2) * 400 + (i === 2 ? 0 : 0), width: i === 2 ? 1000 : 495, height: i === 2 ? 360 : 380, opacity: t, transform: `translateY(${(1 - t) * 40}px)`, overflow: "hidden", border: `2px solid ${i === 1 ? AMBER : CYAN}77`, borderRadius: 12 }}><div style={{ position: "absolute", left: i === 2 ? -0 : 0, top: i === 2 ? -250 : 0, width: 1080, height: 1350, transform: `scale(${i === 2 ? 0.926 : 0.458})`, transformOrigin: "0 0" }}><OffthreadVideo src={staticFile(`ep51/${s}.mp4`)} startFrom={from} muted style={{ width: 1080, height: 1350 }} /></div></div>; })}
      <div style={{ position: "absolute", left: 40, right: 40, top: 920, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: WHITE, opacity: easeOutCubic((f - 20) / 14), letterSpacing: "-.01em" }}>INSIDE THE HUMAN MACHINE</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1000, textAlign: "center", fontFamily: MONO, fontSize: 24, color: "#9fb4bc", opacity: easeOutCubic((f - 30) / 14) }}>AI-generated educational visualization · not clinically validated</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1058, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: AMBER, opacity: k }}>FOLLOW @agentoon.ai</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1130, textAlign: "center", fontFamily: MONO, fontSize: 28, color: IVORY, opacity: k }}>Real AI Tools • Skills • Automation</div>
      <Tag t="SOURCE: github.com/Nyxera0x/anatomy · MIT · built with make.py" />
    </AbsoluteFill>
  );
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };

// ---------------- presenters (full body, feet on one floor line, always above the platform bottom UI)
const KEY: Record<string, [string, string, number][]> = {
  l1: [["inside", "openPalm", 40], ["move", "explain", 44]], l3: [["open-source", "explain", 44], ["Anatomy", "pointUp", 40], ["tracks", "openPalm", 40]], l5: [["Nyxera0x", "pointUp", 40]],
  l6: [["biceps", "openPalm", 40], ["degrees", "explain", 40]], l8: [["push-up", "openPalm", 40], ["Roughly", "explain", 44]], l10: [["Drag", "pointUp", 36], ["slide", "openPalm", 40]], l12: [["Potentially", "openPalm", 40], ["verification", "pointUp", 40]], l14: [["apps", "explain", 44], ["body", "openPalm", 44]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = {
  l2: [["Wait", "present", 40]], l4: [["install", "point", 40]], l7: [["lever", "point", 44], ["textbook", "present", 40]], l9: [["heel", "point", 44], ["Achilles", "present", 44]], l11: [["students", "present", 44]], l13: [["image", "point", 44], ["dollars", "present", 44]], l15: [["Follow", "present", 50]],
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 1340, height: 580, background: "linear-gradient(180deg, rgba(9,12,17,0), rgba(9,12,17,.9) 38%)" }} />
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

export const Ep51: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Lab />
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep51-mix.wav")} />
  </AbsoluteFill>
);

/** Reel cover (still): real film frame + headline + both presenters standing with legs visible. */
export const Ep51Cover: React.FC = () => {
  const p = dawoudState("smiling", 20, { env: 0, look: 0.6, gesture: "openPalm", gT: 0, seed: 1 });
  const rp = pose2(20, { speaking: [], gestures: [{ type: "present", from: 0, to: 60, hand: "R" as const }], seed: 3 });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Lab />
      <Film src="biceps" from={430} y={150} h={1000} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,12,17,.55) 0%, rgba(9,12,17,0) 16%, rgba(9,12,17,0) 30%, rgba(9,12,17,.96) 52%)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 70, fontFamily: MONO, fontSize: 24, color: CYAN, letterSpacing: ".06em" }}>DAWOUD &amp; AGENTOON · REAL AI TOOLS</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 700, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: WHITE, letterSpacing: "-.02em", textShadow: "0 6px 30px #000" }}>CLAUDE CODE<br /><span style={{ color: AMBER, fontSize: 84 }}>× HUMAN ANATOMY</span></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 935, fontFamily: MONO, fontSize: 28, color: "#cfe3ea", textShadow: "0 3px 14px #000" }}>Inside the human machine · open-source skill</div>
      <div style={{ position: "absolute", left: 30, top: 1700 - 520, width: (520 * 400) / 900, height: 520 }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 640, top: 1700 - 262 * (300 / 200) }}><Robot2 pose={rp} width={300} shadow /></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1735, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: AMBER }}>FOLLOW @agentoon.ai</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1790, textAlign: "center", fontFamily: MONO, fontSize: 22, color: "#8aa2ad" }}>AI-generated educational visualization · not clinically validated</div>
    </AbsoluteFill>
  );
};
