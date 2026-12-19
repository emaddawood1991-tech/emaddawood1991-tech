import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { CharacterOutline } from "../fx/outline";
import { ClaudePixel, ClaudeState } from "./ClaudePixel";
import TL from "../../public/data/ep52-timeline.json";

/**
 * STYLE 2 · CLAUDE CODE EDITION · Ep52 "Fastsh: make Claude Code faster" · PREVIEW.
 * Real: github.com screenshots (Playwright), repo benchmark numbers from BENCHMARKS.md / README.md (MIT repo QwinkleTee/fastsh, v1.6.0), recorded side-by-side clip from the repo's docs/showcase.gif.
 * Illustrative (labelled): batching diagram. Documented-not-run (labelled): Windows install commands (no Windows machine here).
 * Voice: local Chatterbox robot voice (permanent voice system). Engines: Remotion only (no Blender / Motion Canvas / Figma used).
 */
export const EP52_FRAMES = TL.frames;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const rel = (id: string) => line(id).sf - SC[line(id).scene].start;
const wf = (id: string, w: string, k = 0) => { const l = line(id); const c = (l.words as [string, number][]).filter(([x]) => x.toLowerCase().startsWith(w.toLowerCase())); return (c[k] ?? c[0] ?? [w, l.sf])[1] - SC[l.scene].start; };

const IVORY = "#F6EFE2", NAVY = "#0E1A33", INK = "#16213B", TERRA = "#D97757", CYAN = "#19B8CF", WHITE = "#FFFFFF", GREEN = "#2BA36B", RED = "#D8504A";
const FONT = theme.body, MONO = theme.mono;
const DARK = new Set(["s2", "s4", "s6"]);

const Back: React.FC<{ dark: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: dark ? `radial-gradient(110% 70% at 50% 25%, #16264a 0%, ${NAVY} 72%)` : `radial-gradient(110% 70% at 50% 25%, #FFF9EC 0%, ${IVORY} 75%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: dark ? 0.35 : 0.5, transform: `translate(${(f * 0.7) % 40}px,${(f * 0.45) % 40}px)` }}>
        {Array.from({ length: 30 }, (_, i) => <line key={`v${i}`} x1={i * 40 - 40} y1={0} x2={i * 40 - 40} y2={1920} stroke={dark ? "#233559" : "#E6DCC8"} strokeWidth={1} />)}
        {Array.from({ length: 50 }, (_, i) => <line key={`h${i}`} x1={-40} y1={i * 40 - 40} x2={1120} y2={i * 40 - 40} stroke={dark ? "#233559" : "#E6DCC8"} strokeWidth={1} />)}
      </svg>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 190, top: 1830 + ((i * 7) % 3) * 8, width: 28, height: 14, background: TERRA, opacity: 0.35 + 0.15 * Math.sin(f / 12 + i) }} />)}
    </AbsoluteFill>
  );
};
/** pixel-curtain carrier: terracotta blocks (the mascot's own shape) wipe the previous scene off */
const Curtain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{Array.from({ length: 8 }, (_, i) => { const k = clamp((f - i * 1.2) / 12); const e = easeInOutCubic(k); return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 240, height: 241, background: TERRA, transform: `translateX(${e * 1080}px)`, opacity: f > 20 ? 0 : 1 }} />; })}</AbsoluteFill>;
};
const Tag: React.FC<{ t: string; c?: string; dark?: boolean; y?: number }> = ({ t, c, dark, y = 56 }) => <div style={{ position: "absolute", left: 40, right: 40, top: y, fontFamily: MONO, fontSize: 21, fontWeight: 700, letterSpacing: ".02em", color: c ?? (dark ? "#9FD8E4" : "#7A5A3E") }}>{t}</div>;
const Pill: React.FC<{ t: string; at: number; x: number; y: number; w?: number; c?: string; fg?: string; size?: number; ring?: boolean }> = ({ t, at, x, y, w, c = TERRA, fg = WHITE, size = 34, ring }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 10); if (f < at) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, padding: "10px 20px", borderRadius: 14, background: c, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: size, opacity: k, transform: `translateY(${(1 - k) * 18}px) scale(${0.96 + 0.04 * k})`, boxShadow: ring ? `0 0 0 4px ${CYAN}` : "0 6px 20px #0003", letterSpacing: "-.01em" }}>{t}</div>;
};
const count = (f: number, at: number, dur: number, a: number, b: number, d = 1) => { const k = easeOutCubic((f - at) / dur); return (a + (b - a) * clamp(k)).toFixed(d); };
const Laptop: React.FC<{ src: string; w: number; rx?: number; ry?: number; hi?: { x: number; y: number; w: number; h: number; at: number } }> = ({ src, w, rx = 8, ry = -6, hi }) => {
  const f = useCurrentFrame(); const h = (w * 10) / 16; const k = hi ? easeOutCubic((f - hi.at) / 10) : 0;
  return (
    <div style={{ perspective: 1700, width: w + 80 }}>
      <div style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: "preserve-3d", margin: "0 40px" }}>
        <div style={{ width: w, height: h, borderRadius: 18, background: "#0b0f17", padding: 12, boxSizing: "content-box", boxShadow: "0 30px 60px #0008", position: "relative", left: -12 }}>
          <div style={{ width: w, height: h, overflow: "hidden", borderRadius: 8, position: "relative" }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            {hi && f >= hi.at && <div style={{ position: "absolute", left: hi.x * w, top: hi.y * h, width: hi.w * w, height: hi.h * h, border: `5px solid ${TERRA}`, borderRadius: 10, opacity: k, boxShadow: `0 0 0 9999px rgba(10,16,30,${0.28 * k})` }} />}
          </div>
        </div>
        <div style={{ width: w + 120, height: 22, marginLeft: -72, borderRadius: "0 0 28px 28px", background: "linear-gradient(#cfd5de,#9aa3b2)", boxShadow: "0 14px 30px #0006" }} />
      </div>
    </div>
  );
};
const Term: React.FC<{ x: number; y: number; w: number; h: number; lines: { t: string; at: number; cps?: number; c?: string }[]; title?: string }> = ({ x, y, w, h, lines, title = "Windows PowerShell" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, background: "#0c1220", border: "2px solid #26365e", boxShadow: "0 18px 40px #0006", overflow: "hidden" }}>
      <div style={{ height: 38, background: "#16213B", display: "flex", alignItems: "center", gap: 8, paddingLeft: 16, fontFamily: MONO, fontSize: 18, color: "#9db0d0" }}><span style={{ width: 12, height: 12, borderRadius: 6, background: "#ff5f56" }} /><span style={{ width: 12, height: 12, borderRadius: 6, background: "#ffbd2e" }} /><span style={{ width: 12, height: 12, borderRadius: 6, background: "#27c93f" }} /><span style={{ marginLeft: 10 }}>{title}</span></div>
      <div style={{ padding: "16px 20px", fontFamily: MONO, fontSize: 26, lineHeight: 1.5, color: "#e8f0ff" }}>
        {lines.map((l, i) => { if (f < l.at) return null; const n = Math.floor(((f - l.at) * (l.cps ?? 38)) / 30); return <div key={i} style={{ color: l.c ?? "#e8f0ff", whiteSpace: "pre" }}>{l.t.startsWith("#") ? l.t.slice(0, n) : "PS> " + l.t.slice(0, n)}{n < l.t.length && <span style={{ background: CYAN }}>&nbsp;</span>}</div>; })}
      </div>
    </div>
  );
};

/* ---------------- scenes ---------------- */
const S1: React.FC = () => {
  const f = useCurrentFrame(); const p = clamp((f - 14) / 96); const tau = p * 39.1;
  const stock = Math.min(tau, 39.1), fast = Math.min(tau, 21.3); const done = tau >= 21.3; const tw = wf("l1", "twice");
  return (
    <AbsoluteFill>
      <Tag t="PUBLISHED REPOSITORY BENCHMARK · DEVELOPER-REPORTED" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 130, fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.02, color: INK, letterSpacing: "-.02em" }}>CLAUDE CODE<br /><span style={{ color: TERRA }}>SAME TASK. FASTER?</span></div>
      <div style={{ position: "absolute", left: 40, top: 360, fontFamily: MONO, fontSize: 24, color: "#6b5a46" }}>22-check Windows 11 workload · Claude Code CLI</div>
      {[{ n: "STOCK WINDOWS", v: stock, w: stock / 39.1, c: TERRA, y: 440 }, { n: "WITH FASTSH", v: fast, w: fast / 39.1, c: CYAN, y: 700 }].map((b) => (
        <div key={b.n} style={{ position: "absolute", left: 40, top: b.y, width: 1000 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK }}><span>{b.n}</span><span style={{ fontFamily: MONO, color: b.c === CYAN ? "#0b7f92" : "#b5532f" }}>{b.v.toFixed(1)} s</span></div>
          <div style={{ marginTop: 10, height: 74, borderRadius: 12, background: "#E4D8C2", overflow: "hidden" }}><div style={{ width: `${b.w * 100}%`, height: "100%", background: b.c, borderRadius: 12 }} /></div>
        </div>
      ))}
      <Pill t="1.83× FASTER" at={Math.round(14 + (21.3 / 39.1) * 96) + 2} x={640} y={826} c={GREEN} size={44} />
      <Pill t="ALMOST 2× AS FAST" at={tw - 2} x={40} y={960} w={760} c={INK} size={54} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 1090, fontFamily: MONO, fontSize: 23, color: "#6b5a46", opacity: done ? 1 : 0.0 }}>tool time 25.2 s → 0.75 s · developer-reported, your results will vary</div>
    </AbsoluteFill>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame(); const k = easeInOutCubic(f / 150);
  return (
    <AbsoluteFill>
      <Tag t="REAL github.com PAGE · PLAYWRIGHT SCREENSHOT" dark />
      <div style={{ position: "absolute", left: 20, top: 120, transform: `scale(${1 + 0.18 * k}) translateY(${-18 * k}px)`, transformOrigin: "50% 30%" }}><Laptop src="ep52/github/repo.png" w={920} rx={10 - 6 * k} ry={-7 + 6 * k} /></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 760, fontFamily: FONT, fontWeight: 900, fontSize: 118, color: WHITE, letterSpacing: "-.03em" }}>Fastsh</div>
      <Pill t="NATIVE WINDOWS COMMAND RUNNER" at={wf("l2", "native")} x={40} y={900} c={TERRA} size={36} />
      <Pill t="MCP SERVER FOR AI CODING AGENTS" at={wf("l2", "MCP")} x={40} y={990} c={CYAN} fg={NAVY} size={36} />
      <Pill t="OPEN SOURCE · MIT · github.com/QwinkleTee/fastsh" at={wf("l2", "for")} x={40} y={1080} c="#ffffff22" size={28} />
    </AbsoluteFill>
  );
};
const Cmd: React.FC<{ t: string; x: number; y: number; at: number; c?: string }> = ({ t, x, y, at, c = INK }) => { const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 8); if (f < at) return null; return <div style={{ position: "absolute", left: x, top: y, width: 190, height: 56, borderRadius: 10, background: c, color: WHITE, fontFamily: MONO, fontWeight: 700, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", opacity: k }}>{t}</div>; };
const S3: React.FC = () => {
  const f = useCurrentFrame(); const cmds = ["rg", "fd", "awk", "jq"]; const kBatch = wf("l3", "batches"), kKeep = wf("l3", "keeps");
  const merge = easeInOutCubic((f - kBatch) / 30);
  return (
    <AbsoluteFill>
      <Tag t="EXPLANATORY DIAGRAM · NOT A RECORDING" />
      <div style={{ position: "absolute", left: 40, top: 110, fontFamily: FONT, fontWeight: 900, fontSize: 38, color: "#b5532f" }}>SEPARATE COMMANDS</div>
      <div style={{ position: "absolute", left: 570, top: 110, fontFamily: FONT, fontWeight: 900, fontSize: 38, color: "#0b7f92" }}>ONE BATCH</div>
      <div style={{ position: "absolute", left: 535, top: 150, width: 3, height: 1080, background: "#d8cbb2" }} />
      {cmds.map((c, i) => { const at = wf("l3", "launching") + i * 12; const wait = clamp((f - at - 10) / 40); const y = 190 + i * 200;
        return (<React.Fragment key={c}>
          <Cmd t={c} x={40} y={y} at={at} />
          <Pill t="NEW SHELL" at={at + 6} x={250} y={y + 4} c={RED} size={24} />
          <div style={{ position: "absolute", left: 40, top: y + 74, width: 440, opacity: f > at + 8 ? 1 : 0 }}>
            <div style={{ height: 22, background: "#E4D8C2", borderRadius: 8, overflow: "hidden" }}><div style={{ width: `${wait * 100}%`, height: "100%", background: RED, opacity: 0.8 }} /></div>
            <div style={{ fontFamily: MONO, fontSize: 18, color: "#8a5a4a", marginTop: 4 }}>start-up + wait… (~150 ms+ each)</div>
          </div>
        </React.Fragment>); })}
      {cmds.map((c, i) => <Cmd key={c} t={c} x={575 + merge * 90} y={190 + i * 70 + (1 - merge) * i * 165} at={wf("l3", "independent") - 18} c={CYAN} />)}
      {f >= kKeep && <div style={{ position: "absolute", left: 640, top: 520 - 0, width: 390, height: 190, opacity: easeOutCubic((f - kKeep) / 10) }} />}
      <Pill t="run_batch" at={kBatch + 14} x={800} y={250} c={INK} size={32} />
      <Pill t="ONE CALL → ONE RESULT" at={wf("l3", "returns")} x={575} y={640} c={GREEN} size={32} />
      <Pill t="COMPACT OUTPUT (< 8.8 KB)" at={wf("l3", "compact")} x={575} y={730} c={INK} size={30} />
      <Pill t="FEWER TOOL CALLS · LESS CONTEXT" at={wf("l3", "Fewer")} x={40} y={1090} w={950} c={TERRA} size={44} />
      <div style={{ position: "absolute", left: 30, top: 940, opacity: f > wf("l3", "launching") ? 1 : 0 }}><ClaudePixel state="walk" f={f} width={150} style={{ transform: `translateX(${(f % 150) * 2.2}px)` }} /></div>
      <div style={{ position: "absolute", left: 580, top: 930, opacity: f > kBatch + 10 ? 1 : 0 }}><ClaudePixel state="run" f={f} width={170} style={{ transform: `translateX(${Math.min(1, (f - kBatch - 10) / 50) * 250}px)` }} /></div>
    </AbsoluteFill>
  );
};
const Card: React.FC<{ x: number; label: string; a: string; b: string; sub: string; at: number; end: number; unit?: string; pre?: string; d?: number; good?: string }> = ({ x, label, a, b, sub, at, end, pre = "", unit = "", d = 1, good }) => {
  const f = useCurrentFrame(); const k = easeOutCubic((f - at) / 10); if (f < at) return null;
  const v = count(f, end - 24, 24, parseFloat(a), parseFloat(b), d);
  return (
    <div style={{ position: "absolute", left: x, top: 590, width: 320, padding: "18px 16px 20px", borderRadius: 22, background: "#13264b", border: `2px solid ${TERRA}`, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, fontFamily: FONT, color: WHITE }}>
      <div style={{ fontFamily: MONO, fontSize: 20, color: "#9FD8E4", letterSpacing: ".04em" }}>{label}</div>
      <div style={{ fontSize: 30, color: "#f1b8a3", textDecoration: "line-through", marginTop: 8 }}>{pre}{a}{unit}</div>
      <div style={{ fontSize: 68, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{pre}{v}{unit}</div>
      <div style={{ fontFamily: MONO, fontSize: 18, color: "#9db0d0", marginTop: 6 }}>{sub}</div>
      {good && f > end && <div style={{ position: "absolute", right: 12, top: 12, background: GREEN, color: WHITE, fontWeight: 900, fontSize: 26, padding: "2px 10px", borderRadius: 8 }}>{good}</div>}
    </div>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame(); const a1 = wf("l4", "thirty"), a2 = wf("l4", "Eleven"), a3 = wf("l4", "API");
  return (
    <AbsoluteFill>
      <Tag t="REAL BENCHMARKS.md ON GITHUB · ALL FIGURES DEVELOPER-REPORTED" dark />
      <div style={{ position: "absolute", left: 40, top: 100 }}><div style={{ width: 1000, height: 440, overflow: "hidden", borderRadius: 14, boxShadow: "0 18px 40px #0007", position: "relative" }}><Img src={staticFile("ep52/github/bench-claude.png")} style={{ width: 1000, height: "auto", position: "absolute", top: -55 }} />
        {f >= wf("l4", "Claude") && <div style={{ position: "absolute", left: 290, top: 172, width: 672, height: 100, border: `5px solid ${TERRA}`, borderRadius: 10, boxShadow: "0 0 0 9999px rgba(10,16,30,.22)", opacity: easeOutCubic((f - wf("l4", "Claude")) / 10) }} />}</div></div>
      <Card x={40} label="WALL TIME" a="39.1" b="21.3" unit=" s" sub="stock → fastsh · 1.83×" at={a1 - 4} end={wf("l4", "twenty") + 20} good="1.83×" />
      <Card x={380} label="TOOL CALLS" a="11" b="2" d={0} sub="stock → fastsh" at={a2 - 4} end={wf("l4", "two") + 14} />
      <Card x={720} label="API COST" a="0.43" b="0.22" pre="$" d={2} sub="$0.4292 → $0.2217" at={a3 - 4} end={wf("l4", "forty") + 22} good="−48%" />
      <div style={{ position: "absolute", left: 40, top: 960, width: 1000, height: 333, borderRadius: 14, overflow: "hidden", border: `2px solid ${CYAN}88`, boxShadow: "0 14px 30px #0006" }}>
        <OffthreadVideo src={staticFile("ep52/showcase.mp4")} startFrom={Math.max(0, f - 20)} muted style={{ width: 1000, height: 333 }} />
        <div style={{ position: "absolute", left: 8, top: 6, fontFamily: MONO, fontSize: 18, color: WHITE, background: "#0a1226cc", padding: "2px 8px", borderRadius: 6 }}>REPO RECORDING (docs/showcase.gif) · Antigravity 61.5→28.7 s · Claude Code app 32.7→19.6 s</div>
      </div>
    </AbsoluteFill>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Tag t="v1.6.0 RELEASE NOTES · NOT RUN HERE (no Windows PC)" />
      <div style={{ position: "absolute", left: 20, top: 100, transform: `scale(${0.94 + 0.05 * easeInOutCubic(f / 200)})`, transformOrigin: "50% 0" }}><Laptop src={f < wf("l5", "verify") ? "ep52/github/rel.png" : "ep52/github/assets.png"} w={900} rx={6} ry={-4} /></div>
      <Pill t="fastsh-windows-x86_64.exe · Intel / AMD · 16.6 MB" at={wf("l5", "x86")} x={40} y={770} c={TERRA} size={30} ring />
      <Pill t="fastsh-windows-arm64.exe · Snapdragon / Windows on ARM · 14.6 MB" at={wf("l5", "ARM64")} x={40} y={845} c={INK} size={28} />
      <Term x={40} y={935} w={1000} h={270} lines={[
        { t: "Get-FileHash .\\fastsh-windows-x86_64.exe -Algorithm SHA256", at: wf("l5", "verify"), cps: 40 },
        { t: "# compare with SHA256SUMS.txt from the same release", at: wf("l5", "checksum"), c: "#8fc7a1", cps: 60 },
        { t: ".\\fastsh-windows-x86_64.exe install --dry-run", at: wf("l5", "dash"), cps: 40 },
        { t: "# previews detected AI agents, edits nothing", at: wf("l5", "run"), c: "#8fc7a1", cps: 60 }]} />
      <div style={{ position: "absolute", left: 40, top: 1222, fontFamily: MONO, fontSize: 20, color: "#6b5a46" }}>not yet Authenticode-signed (per the release notes): SmartScreen may prompt once</div>
    </AbsoluteFill>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const Step: React.FC<{ n: string; t: string; sub?: string; at: number; y: number; c?: string }> = ({ n, t, sub, at, y, c = CYAN }) => { const k = easeOutCubic((f - at) / 10); if (f < at) return null; return <div style={{ position: "absolute", left: 40, top: y, width: 1000, opacity: k, transform: `translateX(${(1 - k) * 40}px)`, fontFamily: FONT }}><div style={{ display: "flex", gap: 20, alignItems: "center" }}><div style={{ width: 62, height: 62, borderRadius: 31, border: `4px solid ${c}`, color: c, fontFamily: MONO, fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{n}</div><div><div style={{ fontSize: t.startsWith(".\\") ? 30 : 40, fontWeight: 900, color: WHITE, fontFamily: t.startsWith(".\\") || t.startsWith("fastsh") || t.startsWith("/") ? MONO : FONT }}>{t}</div>{sub && <div style={{ fontFamily: MONO, fontSize: 23, color: "#9db0d0", marginTop: 2 }}>{sub}</div>}</div></div></div>; };
  return (
    <AbsoluteFill>
      <Tag t="DOCUMENTED (README) · NOT RUN HERE · verify on your own PC" dark />
      <div style={{ position: "absolute", left: 40, top: 110, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: WHITE, letterSpacing: "-.02em" }}>INSTALL, <span style={{ color: TERRA }}>REVIEW FIRST</span></div>
      <Step n="1" t=".\fastsh-windows-x86_64.exe install --with-rules" sub="writes MCP entries + rules (+ hooks) for detected AI clients" at={wf("l6", "install")} y={270} c={TERRA} />
      <Step n="2" t="Review the config changes" sub=".fastsh.bak backups · --only <id,…> picks clients · --no-hooks skips hooks" at={wf("l6", "review")} y={460} />
      <Step n="3" t="Restart Claude Code" sub="or reload MCP servers" at={wf("l6", "restart")} y={650} />
      <Step n="4" t="fastsh doctor" sub="benchmarks your own PC in about 1 second" at={wf("l6", "Fast")} y={820} c={GREEN} />
      <Step n="5" t="/mcp" sub="in Claude Code: check that Fastsh is listed (we did not run this)" at={wf("l6", "doctor")} y={990} c={GREEN} />
    </AbsoluteFill>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const Chip: React.FC<{ t: string; sub: string; at: number; i: number }> = ({ t, sub, at, i }) => { const k = easeOutCubic((f - at) / 10); if (f < at) return null; return <div style={{ position: "absolute", left: 40 + (i % 2) * 505, top: 170 + Math.floor(i / 2) * 170, width: 485, height: 140, borderRadius: 20, background: INK, color: WHITE, fontFamily: FONT, opacity: k, transform: `scale(${0.94 + 0.06 * k})`, padding: "22px 26px", boxSizing: "border-box" }}><div style={{ fontSize: 40, fontWeight: 900 }}>{t}</div><div style={{ fontFamily: MONO, fontSize: 22, color: "#9FD8E4", marginTop: 6 }}>{sub}</div></div>; };
  return (
    <AbsoluteFill>
      <Tag t="CLIENT NAMES FROM THE README · TEXT ONLY, NOT OFFICIAL LOGOS" />
      <div style={{ position: "absolute", left: 40, top: 100, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK }}>WORKS WITH</div>
      <Chip t="Claude Code" sub="tested in the benchmark" at={6} i={0} />
      <Chip t="Codex CLI" sub="supported client" at={wf("l7", "Codex")} i={1} />
      <Chip t="Google Antigravity" sub="supported client" at={wf("l7", "Google")} i={2} />
      <Chip t="Windows 10 / 11" sub="x86-64 and ARM64" at={wf("l7", "Antigravity")} i={3} />
      <Pill t="RESULTS DEPEND ON YOUR WORKLOAD" at={wf("l7", "Results")} x={40} y={560} w={950} c={TERRA} size={40} />
      <Pill t="SAVE THIS TUTORIAL" at={wf("l7", "Save")} x={40} y={680} c={INK} size={46} />
      {f >= wf("l7", "follow") && <div style={{ position: "absolute", left: 40, right: 40, top: 830, textAlign: "center", fontFamily: FONT, opacity: easeOutCubic((f - wf("l7", "follow")) / 12) }}><div style={{ fontSize: 76, fontWeight: 900, color: INK, letterSpacing: "-.02em" }}>Follow <span style={{ color: TERRA }}>@agentoon.ai</span></div><div style={{ fontFamily: MONO, fontSize: 28, color: "#6b5a46", marginTop: 6 }}>Real AI Tools • Skills • Automation</div></div>}
    </AbsoluteFill>
  );
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7 };

/* ---------------- characters + subtitles ---------------- */
const RKEY: Record<string, [string, Gest2["type"], number][]> = {
  l1: [["twice", "both", 40], ["tool", "present", 36]], l2: [["native", "present", 40], ["MCP", "point", 36]], l3: [["keeps", "point", 36], ["batches", "explain", 44], ["Fewer", "both", 40]],
  l4: [["thirty", "point", 36], ["Eleven", "explain", 36], ["forty", "present", 44]], l5: [["x86", "point", 40], ["verify", "explain", 40], ["dash", "point", 40]], l6: [["install", "point", 40], ["review", "explain", 36], ["doctor", "present", 40]], l7: [["Codex", "present", 36], ["follow", "invite", 60]],
};
const CLAUDE: Record<string, (f: number, rel: number) => ClaudeState> = {
  s1: (f) => (f < 150 ? "bounce" : "idle"), s2: () => "look", s3: () => "idle", s4: (f, r) => (f > r ? "bounce" : "idle"), s5: () => "look", s6: (f) => (f < 130 ? "idle" : "look"), s7: (f) => (f > 150 ? "bounce" : "wave"),
};
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len) ?? TL.scenes[TL.scenes.length - 1];
  const dark = DARK.has(sc.id); const lf = f - sc.start;
  const aLines = TL.lines; const cur = aLines.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => { const ws = (l.words as [string, number][]).find(([x]) => x.toLowerCase().startsWith(w.toLowerCase())); const a = (ws ? ws[1] : l.sf) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 });
  rp.lookX = sc.id === "s4" || sc.id === "s7" ? 5 : rp.lookX;
  const last = TL.lines[TL.lines.length - 1];
  const fade = clamp(lf / 6);
  const FEET = 1700, RW = 235, CW = 250;
  const cs: ClaudeState = CLAUDE[sc.id](lf, sc.id === "s4" ? wf("l4", "forty") : 0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <CharacterOutline mode={dark ? "dark" : "light"}>
        <div style={{ position: "absolute", left: 30, top: FEET - 262 * (RW / 200) }}><Robot2 pose={rp} width={RW} shadow /></div>
      </CharacterOutline>
      {sc.id !== "s3" && <div style={{ position: "absolute", left: 1080 - 30 - CW, top: FEET - 150 * (CW / 200) + 12 }}><ClaudePixel state={cs} f={f} width={CW} look={cur ? -6 : 0} /></div>}
      {f > last.ef - 10 && null}
    </AbsoluteFill>
  );
};
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf - 2 && f <= q.ef + 4); if (!l) return null;
  const ws = l.words as [string, number][]; const idx = ws.reduce((a, [, s], i) => (f >= s ? i : a), 0);
  const per = 6; const start = Math.floor(idx / per) * per; const chunk = ws.slice(start, start + per);
  return <div style={{ position: "absolute", left: 275, width: 530, top: 1380, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 38, lineHeight: 1.18, color: WHITE, background: "rgba(14,26,51,.9)", padding: "12px 14px", borderRadius: 16, boxShadow: "0 8px 24px #0005" }}>{chunk.map(([w], j) => <span key={j} style={{ color: start + j === idx ? "#FFB08F" : WHITE }}>{w.replace("Fast S H", "Fastsh") + " "}</span>)}</div>;
};

const Push: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => { const f = useCurrentFrame(); const k = clamp(f / len); return <AbsoluteFill style={{ transform: `scale(${1 + 0.045 * k}) translate(${-6 * k}px,${-10 * k}px)`, transformOrigin: "50% 38%" }}>{children}</AbsoluteFill>; };
export const Ep52: React.FC = () => (
  <AbsoluteFill style={{ background: IVORY }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><Back dark={DARK.has(s.id)} /><Push len={s.len}><C /></Push><Sequence durationInFrames={24}><Curtain /></Sequence></Sequence>; })}
    <Cast /><Subs />
    <Audio src={staticFile("audio/ep52-mix.wav")} />
  </AbsoluteFill>
);
export const Ep52Cover: React.FC = () => {
  const rp = pose2(24, { speaking: [], gestures: [{ type: "present", from: 0, to: 60, hand: "R" as const }], seed: 3 });
  return (
    <AbsoluteFill style={{ background: IVORY }}>
      <Back dark={false} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 120, fontFamily: MONO, fontSize: 26, color: "#7A5A3E", fontWeight: 700 }}>STYLE 2 · CLAUDE CODE EDITION · REAL AI TOOLS</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 220, fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: INK, letterSpacing: "-.03em" }}>MAKE<br />CLAUDE<br />CODE<br /><span style={{ color: TERRA }}>FASTER</span></div>
      <div style={{ position: "absolute", left: 40, top: 920, display: "flex", gap: 22, alignItems: "baseline", fontFamily: FONT, fontWeight: 900 }}><span style={{ fontSize: 80, color: "#b5532f", textDecoration: "line-through" }}>39.1 s</span><span style={{ fontSize: 60, color: INK }}>→</span><span style={{ fontSize: 110, color: "#0b7f92" }}>21.3 s</span></div>
      <div style={{ position: "absolute", left: 40, top: 1080, fontFamily: MONO, fontSize: 26, color: "#6b5a46" }}>Fastsh · developer-reported benchmark · results vary</div>
      <CharacterOutline mode="light"><div style={{ position: "absolute", left: 60, top: 1700 - 262 * (300 / 200) }}><Robot2 pose={rp} width={300} shadow /></div></CharacterOutline>
      <div style={{ position: "absolute", left: 700, top: 1700 - 150 * (300 / 200) + 14 }}><ClaudePixel state="bounce" f={9} width={300} /></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1770, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 42, color: TERRA }}>FOLLOW @agentoon.ai</div>
    </AbsoluteFill>
  );
};
