import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { circleReveal, depthPush, diagonalWipe, whip } from "../fx/cinematic";
import { Robot2, pose2 } from "../fx/RobotRig2";
import { Dawoud } from "../style4/dawoud/DawoudRig";
import { dawoudState } from "../style4/dawoud/dawoudPose";
import { RainWindow, RainPlate } from "../fx/RainWindow";
import { DubaiSkyline } from "../fx/DubaiSkyline";
import { ScreenSurface, lerpQ, P2 } from "../ep31/screens";
import { RollingDigits } from "../fx/data";
import QD from "../../public/data/ep31-quads.json";
import { T, prog, eio3, MaskReveal, StrikeThrough, TechniqueChip, TextScan, BrowserWindow, TerminalType, CursorClick, BeforeAfter, FileTree, Bars3D, GrowthLine, MapFly, InvestorCard, ConstructionTimeline, ArchAnnotation, OrbitStage, ExplodedView, RackFocus, LightDarkFlip, MatchCutRing, Cam, MX, MY } from "../lib4";

/** SHOWCASE 4 (internal capability test, NOT an episode): 4 production styles, each demonstrating real lib4 components. Labels name the exact component used. */
const TR = 12;
const DUR = { intro: 75, s1: 360, s2: 510, s3: 360, s4: 420, outro: 75 };
export const SHOWCASE4B_FRAMES = Object.values(DUR).reduce((a, b) => a + b, 0) - TR * 5;

/** Drift: slow push-in + sway on every segment so no hold is ever still. */
const Drift: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ transform: `scale(${1 + 0.035 * (f / len)}) translateX(${Math.sin(f / 45) * 6}px)`, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>; };
const S2BG = "linear-gradient(180deg, #0B0F16, #121826)";

const Frame: React.FC<{ style: string; sub: string; chips: { kind: string; label: string; at: number; until?: number }[]; note?: string; header?: boolean; dark?: boolean }> = ({ style, sub, chips, note, header = true, dark = true }) => {
  const f = useCurrentFrame();
  return (<>
    {header ? <><div style={{ position: "absolute", left: 40, top: 70, zIndex: 100, fontFamily: T.sans, fontWeight: 900, fontSize: 30, color: T.ivory, letterSpacing: 3, textShadow: "0 3px 0 rgba(0,0,0,.6)" }}>AGENTOON<span style={{ color: T.lime }}>.AI</span></div>
    <div style={{ position: "absolute", right: 40, top: 74, zIndex: 100, fontFamily: T.sans, fontWeight: 800, fontSize: 22, color: T.gold, letterSpacing: 2, textShadow: "0 2px 0 rgba(0,0,0,.6)" }}>{style} · {sub}</div></> : null}
    <div style={{ position: "absolute", left: 40, top: 1640, zIndex: 100, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
      {chips.filter((c) => f >= c.at && f < (c.until ?? 1e9)).map((c) => <TechniqueChip key={c.label} kind={c.kind} label={c.label} start={c.at} />)}</div>
    {note ? <div style={{ position: "absolute", left: 30, right: 30, top: 1834, zIndex: 100, textAlign: "center", fontFamily: T.sans, fontWeight: 700, fontSize: 19, color: "rgba(234,229,218,.8)", textShadow: "0 2px 0 rgba(0,0,0,.7)" }}>{note}</div> : null}
    <div style={{ position: "absolute", inset: 0, zIndex: 99, pointerEvents: "none", background: dark ? "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.4) 100%)" : undefined }} />
  </>);
};

/* ---------------- INTRO ---------------- */
const Intro: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #1a2840, ${T.navy} 70%)` }}>
    <div style={{ position: "absolute", left: 60, top: 420 }}><MaskReveal lines={["AGENTOON.AI", "MOTION LIBRARY V4"]} size={110} start={4} /></div>
    <div style={{ position: "absolute", left: 60, top: 800 }}><TechniqueChip kind="INTERNAL TEST" label="capability showcase · not an episode" start={22} /></div>
    <div style={{ position: "absolute", left: 60, top: 890, fontFamily: T.sans, fontWeight: 700, fontSize: 34, color: T.gold }}>4 STYLES · REAL COMPONENTS · LABELLED</div>
    <div style={{ position: "absolute", left: 0, top: 1040, width: 1080, height: 600 }}>
      <OrbitStage start={0} dur={75} from={-70} to={110} tilt={8} persp={1200}>
        {[1, 2, 3, 4].map((n) => <div key={n} style={{ position: "absolute", left: 420, top: 150, width: 240, height: 270, borderRadius: 24, background: T.navy, border: `3px solid ${[T.gold, T.lime, T.amber, T.green][n - 1]}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: T.sans, transform: `rotateY(${(n - 1) * 90}deg) translateZ(330px)` }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: T.ivory, letterSpacing: 4 }}>STYLE</div><div style={{ fontSize: 130, fontWeight: 900, color: [T.gold, T.lime, T.amber, T.green][n - 1] }}>{n}</div></div>)}
      </OrbitStage></div>
  </AbsoluteFill>
);

/* ---------------- STYLE 1 ---------------- */
type PK = "A" | "B";
const PLT: Record<PK, { img: string; fg: string; rain: RainPlate; robot: { cx: number; top: number; w: number } }> = {
  A: { img: "ep34/plates_fix/S_A_wide.png", fg: "ep34/plates_fix/S_A_wide_fg.png", rain: { mask: "ep34/plates_fix/S_A_wide_glass.png", scale: 1.0, seed: 11, box: { x: 117, y: 860, w: 846, h: 344 } }, robot: { cx: 540, top: 994, w: 270 } },
  B: { img: "ep34/plates_fix/S_B_medium.png", fg: "ep34/plates_fix/S_B_medium_fg.png", rain: { mask: "ep34/plates_fix/S_B_medium_glass.png", scale: 1.47, seed: 23, box: { x: 0, y: 767, w: 1080, h: 503 } }, robot: { cx: 480, top: 916, w: 486 } },
};
const monQ = (pk: PK) => (QD as any)[pk === "A" ? "S_A_wide" : "S_B_medium"].screens.screen_mon as P2[];
const MA = (() => { const q = monQ("A"); return { x: q.reduce((s, p) => s + p[0], 0) / 4, y: q.reduce((s, p) => s + p[1], 0) / 4 }; })();
const INSQ: P2[] = [[30, 520], [1050, 520], [1050, 1094], [30, 1094]];

const OfficeLayer: React.FC<{ pk: PK; s: number; ox: number; oy: number; f: number }> = ({ pk, s, ox, oy, f }) => {
  const P = PLT[pk]; const pose = pose2(f, { speaking: [[10, 330]], gestures: [{ type: "present", from: 20, to: 110, hand: "R" }, { type: "explain", from: 150, to: 300 }], seed: 5 });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>
    <Img src={staticFile(P.img)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <DubaiSkyline key={"s" + pk} plate={P.rain}><RainWindow key={pk} plate={P.rain} unmasked /></DubaiSkyline>
    <div style={{ position: "absolute", left: P.robot.cx - P.robot.w / 2, top: P.robot.top }}><Robot2 pose={{ ...pose, legL: 0, legR: 0 }} width={P.robot.w} shadow={false} /></div>
    <Img src={staticFile(P.fg)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 20 }} />
  </div>;
};
const MonitorContent: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#070B12", display: "flex", gap: 40, padding: 50, boxSizing: "border-box" }}>
    <div style={{ flex: 1.25 }}>
      <div style={{ fontFamily: T.sans, fontWeight: 800, fontSize: 40, color: T.lime, letterSpacing: 3, marginBottom: 16 }}>CLAUDE CODE · REAL OUTPUT</div>
      <TerminalType w={820} h={680} size={36} lines={[
        { text: "validate-skills.py", at: 0, cps: 22, prompt: "$ python3 " },
        { text: "PASS /agentoon-audio", at: 40, cps: 60, prompt: "", color: T.green },
        { text: "PASS /agentoon-transitions", at: 46, cps: 60, prompt: "", color: T.green },
        { text: "PASS /agentoon-qc", at: 52, cps: 60, prompt: "", color: T.green },
        { text: "12/12 skills valid", at: 62, cps: 40, prompt: "", color: T.lime },
      ]} /></div>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: T.sans, fontWeight: 800, fontSize: 40, color: T.gold, letterSpacing: 3, marginBottom: 16 }}>.claude/skills/</div>
      <FileTree size={36} items={[{ depth: 0, name: "map-animation/", at: 70 }, { depth: 1, name: "SKILL.md", at: 78, file: true, hot: true }, { depth: 0, name: "animation-principles/", at: 88 }, { depth: 1, name: "SKILL.md", at: 96, file: true, hot: true }, { depth: 0, name: "agentoon-qc/", at: 106 }]} /></div>
    <CursorClick keys={[{ x: 1400, y: 760, t: 40 }, { x: 1030, y: 196, t: 80, click: true }, { x: 1040, y: 306, t: 112, click: true }]} />
  </div>
);
const Style1: React.FC = () => {
  const f = useCurrentFrame();
  const A = f >= 130; const pk: PK = A ? "A" : "B";
  const lf = f - 130; const zk = prog(f, 130, 172, eio3); const ins = prog(f, 190, 212, eio3) * (1 - prog(f, 316, 338, eio3));
  const cam = A ? { s: 1 + 1.7 * zk * (1 - 0 * 1), ox: MA.x, oy: MA.y } : { s: 1 + 0.08 * prog(f, 0, 130, (t) => t), ox: 480, oy: 1300 };
  const xf = (q: P2[]): P2[] => q.map(([x, y]) => [cam.ox + (x - cam.ox) * cam.s, cam.oy + (y - cam.oy) * cam.s] as P2);
  const qIns = lerpQ(xf(monQ("A")), INSQ, ins);
  const fade = A ? prog(f, 130, 140) : 1;
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.4 + 0.6 * fade, filter: A && lf < 10 ? `blur(${(1 - fade) * 6}px)` : undefined }}><OfficeLayer pk={pk} s={cam.s} ox={cam.ox} oy={cam.oy} f={f} /></div>
      {A ? <>{ins > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(4,6,14,${0.55 * ins})`, zIndex: 22 }} /> : null}
        <div style={{ position: "absolute", inset: 0, zIndex: 24 }}><ScreenSurface quad={qIns} w={1600} h={900} glow="#6EA8FF" on={prog(f, 140, 160)} z={24} flat={ins > 0.98}><Sequence from={150} layout="none"><MonitorContent /></Sequence></ScreenSurface></div></> : null}
      {f < 130 ? <div style={{ position: "absolute", left: 60, top: 330, zIndex: 40 }}><MaskReveal lines={["ONE OFFICE.", "LIVE SCREENS."]} size={100} start={6} color={T.ivory} style={{ textShadow: "0 6px 0 rgba(0,0,0,.55)" }} /></div> : null}
      <Frame style="STYLE 1" sub="BLENDER OFFICE" chips={[{ kind: "BLENDER", label: "approved office plates (reused)", at: 10, until: 126 }, { kind: "REMOTION", label: "RainWindow + DubaiSkyline layers", at: 26, until: 126 }, { kind: "REMOTION", label: "ScreenSurface homography", at: 150, until: 345 }, { kind: "LIB4", label: "TerminalType + FileTree", at: 200, until: 345 }]} note="Real command output from this session · skyline is a stylised vector layer (illustrative)" />
    </AbsoluteFill>
  );
};

/* ---------------- STYLE 2 ---------------- */
const BEFORE = [{ t: "In today's " }, { t: "fast-paced digital landscape", flag: true }, { t: ", consistency " }, { t: "isn't just about posting content — it's about", flag: true }, { t: " showing up authentically and building a " }, { t: "vibrant tapestry", flag: true }, { t: " of growth, grit and community." }];
const Style2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0B0F16, #121826)` }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      {f < 262 ? <RackFocus at={112} dur={20} maxBlur={16}
        near={<div style={{ position: "absolute", left: 60, top: 420 }}><MaskReveal lines={["STOP TYPING"]} size={104} start={4} /><div style={{ marginTop: 20 }}><StrikeThrough text="HUMANIZE" start={24} size={170} /></div>
          <div style={{ marginTop: 40, fontFamily: T.sans, fontWeight: 700, fontSize: 44, color: T.lime, opacity: prog(f, 52, 66) }}>BUILD A REUSABLE SKILL INSTEAD</div></div>}
        far={<div style={{ position: "absolute", left: 60, top: 330 }}>
          <BrowserWindow url="github.com/iart-ai/map-animation-skills" w={960} h={640} typeStart={128} cps={26} label="REPO STRUCTURE">
            <div style={{ padding: 36 }}><FileTree size={44} items={[{ depth: 0, name: "map-animation-skills", at: 168 }, { depth: 1, name: "skills/map-animation/", at: 178 }, { depth: 2, name: "SKILL.md", at: 190, file: true, hot: true }, { depth: 2, name: "references/", at: 200 }, { depth: 1, name: "LICENSE  (MIT)", at: 210, file: true }]} /></div></BrowserWindow>
          <CursorClick keys={[{ x: 800, y: 300, t: 150 }, { x: 330, y: 400, t: 196 }, { x: 360, y: 392, t: 206, click: true }]} /></div>} /> : null}
      {f >= 244 && f < 404 ? <MatchCutRing x={540} y={900} at={246} dur={22} next={<div style={{ position: "absolute", inset: 0, background: S2BG }}><Sequence from={250} durationInFrames={150}><OffthreadVideo src={staticFile("v4/mc-flow.mp4")} muted style={{ width: 1080, height: 1920 }} /></Sequence></div>} /> : null}
      {f >= 400 ? <div style={{ position: "absolute", left: 60, top: 520, opacity: prog(f, 400, 414), transform: `translateY(${(1 - prog(f, 400, 416)) * 60}px)` }}>
        <BeforeAfter w={960} h={430} start={440} dur={44} labels={["AI-SOUNDING DRAFT", "REWRITTEN"]}
          before={<div style={{ position: "absolute", inset: 0, background: "#1A1F2C", padding: 36, boxSizing: "border-box", paddingTop: 70 }}><TextScan parts={BEFORE} start={412} each={9} size={46} /></div>}
          after={<div style={{ position: "absolute", inset: 0, background: "#102019", padding: 36, boxSizing: "border-box", paddingTop: 70, fontFamily: T.sans, fontWeight: 600, fontSize: 46, lineHeight: 1.35, color: T.ivory }}>Posting consistently matters, and so does being yourself. Do both and you build growth, grit and community.</div>} />
        <div style={{ marginTop: 22, fontFamily: T.sans, fontWeight: 700, fontSize: 24, color: T.gold, lineHeight: 1.35 }}>Red = patterns listed in Wikipedia:Signs_of_AI_writing (via the human-writing skill). Rewrite by Claude using that skill this session. Not an AI-detector result.</div></div> : null}
      <Frame style="STYLE 2" sub="TECH TUTORIAL" chips={[{ kind: "LIB4", label: "MaskReveal + StrikeThrough", at: 6, until: 118 }, { kind: "LIB4", label: "RackFocus", at: 112, until: 252 }, { kind: "LIB4", label: "BrowserWindow + FileTree", at: 128, until: 252 }, { kind: "LIB4", label: "CursorClick", at: 160, until: 252 }, { kind: "LIB4", label: "MatchCutRing", at: 246, until: 398 }, { kind: "MOTION CANVAS", label: "workflow scene, rendered headless", at: 254, until: 398 }, { kind: "LIB4", label: "TextScan + BeforeAfter", at: 412 }]} note="Browser frame is recreated (real repo file structure) · not a screen recording" />
    </AbsoluteFill>
  );
};

/* ---------------- STYLE 3 ---------------- */
const Style3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: T.navy }}>
      <LightDarkFlip at={226} dur={22}
        light={<AbsoluteFill><OffthreadVideo src={staticFile("v4/s3-excerpt-ep38.mp4")} muted style={{ width: 1080, height: 1920 }} /></AbsoluteFill>}
        dark={<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, #1b2a3c, ${T.navy} 75%)` }}>
          <div style={{ position: "absolute", left: 60, top: 330 }}><MaskReveal lines={["BUILD UP.", "ONE BLOCK AT A TIME."]} size={78} start={244} /></div>
          <div style={{ position: "absolute", left: 100, top: 620, width: 860, height: 560 }}><OrbitStage start={250} dur={110} from={-24} to={24} tilt={0} persp={1500}><div style={{ position: "absolute", left: 0, top: 0 }}><Bars3D data={[{ label: "POST · 1 cube", value: 1, color: T.lime }, { label: "TEACH · 2", value: 2, color: T.amber }, { label: "STORY · 3", value: 3, color: T.green }]} start={254} w={860} h={420} unit="" tilt={50} /></div></OrbitStage></div>
          <div style={{ position: "absolute", left: 100, top: 1190 }}><GrowthLine points={[[0, 1], [1, 2], [2, 4], [3, 7], [4, 11], [5, 16]]} start={290} dur={50} w={860} h={340} color={T.green} fmt={() => ""} xLabels={{ 0: "W1", 5: "W6" }} /></div>
          <div style={{ position: "absolute", left: 100, top: 1550, fontFamily: T.sans, fontWeight: 800, fontSize: 28, color: T.red }}>ILLUSTRATIVE SHAPE · NOT REAL AUDIENCE DATA</div></AbsoluteFill>} />
      <Frame style="STYLE 3" sub="CREATOR GROWTH ACADEMY" dark={false} header={f >= 245} chips={[{ kind: "EXCERPT", label: "approved Ep38 render, not re-rendered", at: 6, until: 240 }, { kind: "BLENDER", label: "office plates + cube sprites + arm IK", at: 20, until: 240 }, { kind: "LIB4", label: "LightDarkFlip + OrbitStage", at: 228, until: 290 }, { kind: "LIB4", label: "Bars3D · labels land exact", at: 254 }, { kind: "LIB4", label: "GrowthLine (d3-shape)", at: 292 }]} note={f >= 245 ? "Chart shapes are illustrative, not audience data" : undefined} />
    </AbsoluteFill>
  );
};

/* ---------------- STYLE 4 ---------------- */
const CAM_WIDE: Cam = { cx: -1200, cy: -1300, z: 0.3, tilt: 42, rot: 0 };
const CAM_MARYAH: Cam = { cx: MX(54.3892), cy: MY(24.5005), z: 1.0, tilt: 58, rot: -25 };
const Style4: React.FC = () => {
  const f = useCurrentFrame();
  const speak = (a: number, b: number) => (f >= a && f <= b ? 0.35 + 0.35 * Math.abs(Math.sin(f / 2.4)) : 0);
  const dp = dawoudState(f < 330 ? "talking" : "pointing", f, { env: speak(280, 400), look: -0.4, seed: 3, gesture: "presentChart", gT: prog(f, 320, 340) });
  const rp = pose2(f, { speaking: [[340, 410]], gestures: [{ type: "present", from: 340, to: 410, hand: "L" }], seed: 9 });
  const X = (y: number) => 60 + ((y - 2006) / 21) * 900;
  return (
    <AbsoluteFill style={{ background: T.navy }}>
      {f < 160 ? <AbsoluteFill style={{ opacity: 1 - prog(f, 150, 162) }}><MapFly a={CAM_WIDE} b={CAM_MARYAH} start={0} dur={120} pinLabel="Al Maryah Island" /></AbsoluteFill> : null}
      {f >= 146 ? <MatchCutRing x={560} y={1000} at={146} dur={24} next={<RackFocus at={262} dur={18} maxBlur={14}
        near={<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #162338, ${T.navy} 75%)` }}>
          <div style={{ position: "absolute", left: 60, top: 640 }}><InvestorCard name="AL MARYAH ISLAND" role="Mubadala + Aldar expansion (announced)" figure="$16.3B announced · starts 2027" media="ep49/10-logo-aldar.jpg" start={160} /></div>
          <div style={{ position: "absolute", left: 60, top: 1000, width: 960, fontFamily: T.sans, fontWeight: 700, fontSize: 28, color: T.ivory, opacity: prog(f, 190, 204) }}>Source: Forbes Middle East, 7 Dec 2026. Announced value is not money spent.</div>
          <div style={{ position: "absolute", left: 60, top: 1090, display: "flex", alignItems: "baseline", gap: 14, opacity: prog(f, 200, 212) }}><RollingDigits to={2027} digits={4} from={2000} start={204} dur={40} size={120} color={T.gold} /><span style={{ fontFamily: T.sans, fontWeight: 800, fontSize: 36, color: T.ivory }}>START YEAR</span></div>
          <div style={{ position: "absolute", left: 60, top: 1250 }}><ExplodedView start={214} w={520} h={70} gap={80} layers={[{ label: "FAÇADE", color: T.lime, sub: "illustrative layers" }, { label: "STRUCTURE", color: T.amber }, { label: "FOUNDATIONS", color: T.gold }]} /></div></AbsoluteFill>}
        far={<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, #162338, ${T.navy} 80%)` }}>
          <div style={{ position: "absolute", left: 60, top: 330 }}><MaskReveal lines={["20 YEARS."]} size={92} start={270} /><MaskReveal lines={["≈ 5 YEARS BUILDING."]} size={60} start={282} color={T.gold} /></div>
          <div style={{ position: "absolute", left: 720, top: 300, display: "flex", flexDirection: "column", alignItems: "flex-start", opacity: prog(f, 292, 304) }}><RollingDigits to={1511} digits={4} from={0} start={296} dur={44} size={92} color={T.lime} /><span style={{ fontFamily: T.sans, fontWeight: 800, fontSize: 26, color: T.ivory, marginTop: 6 }}>FOUNDATION PILES</span></div>
          <div style={{ position: "absolute", left: 60, top: 640 }}><ConstructionTimeline y0={2006} y1={2027} start={286} w={900} now={2026.95} phases={[{ label: "ANNOUNCED 2006", from: 2006, to: 2008, color: T.gold }, { label: "FOUNDATIONS", from: 2010, to: 2012, color: T.amber }, { label: "MAIN CONSTRUCTION", from: 2021, to: 2026.95, color: T.lime }]} /></div>
          <ArchAnnotation x1={X(2021)} y1={1010} x2={X(2026)} y2={1010} label="≈ 5 YRS" start={330} />
          <div style={{ position: "absolute", left: 40, top: 1080, transform: "scale(0.62)", transformOrigin: "0 0", opacity: prog(f, 300, 312) }}><div style={{ width: 400, height: 900 }}><Dawoud p={dp} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div></div>
          <div style={{ position: "absolute", left: 640, top: 1180, width: 380, opacity: prog(f, 310, 324) }}><Robot2 pose={{ ...rp, legL: 0, legR: 0 }} width={380} /></div></AbsoluteFill>} />} /> : null}
      <Frame style="STYLE 4" sub="DAWOUD & AGENTOON" chips={[{ kind: "LIB4", label: "MapFly · real OSM geometry", at: 6, until: 158 }, { kind: "LIB4", label: "BoundaryTrace + GeoPin", at: 20, until: 158 }, { kind: "LIB4", label: "MatchCutRing", at: 146, until: 200 }, { kind: "FIGMA → REMOTION", label: "InvestorCard (node 1:6)", at: 160, until: 272 }, { kind: "LIB4", label: "ExplodedView (illustrative)", at: 214, until: 272 }, { kind: "FX", label: "RollingDigits lands on 2027", at: 204, until: 272 }, { kind: "LIB4", label: "RackFocus + ConstructionTimeline", at: 262 }, { kind: "LIB4", label: "ArchAnnotation", at: 330 }, { kind: "RIGS", label: "Dawoud 2D + Agentoon robot", at: 306 }]} note={f < 160 ? "© OpenStreetMap contributors (ODbL) · tower heights exaggerated ×2.5 · illustrative camera" : f >= 275 ? "Dates and 1,511 piles per the Guggenheim brief supplied for Ep46 (official sources there) · illustrative pose test" : undefined} />
    </AbsoluteFill>
  );
};

/* ---------------- OUTRO ---------------- */
const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, #1a2840, ${T.navy} 70%)` }}>
    <div style={{ position: "absolute", left: 60, top: 560 }}><MaskReveal lines={["SAME BRAND.", "DIFFERENT VISUAL", "EXPERIENCE."]} size={92} start={2} /></div>
    <div style={{ position: "absolute", left: 60, top: 1010, display: "flex", alignItems: "baseline", gap: 18 }}><RollingDigits to={22} digits={2} from={0} start={10} dur={36} size={130} color={T.lime} /><span style={{ fontFamily: T.sans, fontWeight: 800, fontSize: 36, color: T.ivory }}>NEW LIB4 COMPONENTS</span></div>
    <div style={{ position: "absolute", left: 60, top: 1230, fontFamily: T.sans, fontWeight: 800, fontSize: 40, color: T.lime, letterSpacing: 2 }}>@agentoon.ai</div>
  </AbsoluteFill>
);

const pres = (p: string) => (p === "circle" ? circleReveal({ cx: 50, cy: 46 }) : p === "diag" ? diagonalWipe(30) : p === "depth" ? depthPush() : whip(1));
export const Showcase4B: React.FC = () => {
  const items: [React.FC, number, string][] = [[Intro, DUR.intro, "circle"], [Style1, DUR.s1, "diag"], [Style2, DUR.s2, "depth"], [Style3, DUR.s3, "whip"], [Style4, DUR.s4, "circle"], [Outro, DUR.outro, ""]];
  return <AbsoluteFill><Audio src={staticFile("audio/v4-showcase-mix.wav")} /><TransitionSeries>{items.flatMap(([C, d, p], i) => { const seq = <TransitionSeries.Sequence key={i} durationInFrames={d}><Drift len={d}><C /></Drift></TransitionSeries.Sequence>;
    return i < items.length - 1 ? [seq, <TransitionSeries.Transition key={"t" + i} presentation={pres(p) as never} timing={linearTiming({ durationInFrames: TR })} />] : [seq]; })}</TransitionSeries></AbsoluteFill>;
};
