import React from "react";
import { Img, staticFile } from "remotion";
import { K, sans, mono, pr } from "../ep31/screens";
import { REAL } from "./real";

/** Episode 43 (Style 1 · Episode 07) office-screen content. Monitor 1600x900, laptop 1500x955.
 *  REAL: GitHub page capture (Playwright, 2026-12-11), verbatim output of the repo's own Python tools (run here), README/SKILL.md wording.
 *  LABELLED: concept diagrams, the week layout (format only) and the command typing on the laptop (Claude Code was NOT recorded). */
const ACC = "#38D6F5", ORG = "#FFB454", GRN = "#3DDC97", VIO = "#8B5CF6", RED = "#FF5D6C", LIME = "#C6FF3D";
const roll = (v: number, t: number, a: number, b: number) => Math.round(v * pr(t, a, b));
const Badge: React.FC<{ text: string; c?: string; x?: number; y?: number; r?: boolean }> = ({ text, c = ACC, x = 40, y = 830, r }) => (
  <div style={{ position: "absolute", [r ? "right" : "left"]: x, top: y, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, color: "#06101c", background: c, padding: "4px 16px", borderRadius: 10, zIndex: 9 }}>{text}</div>);
const Box: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; t: number; c?: string; label?: string }> = ({ x, y, w, h, a, b = 9999, t, c = ORG, label }) => {
  const p = pr(t, a, a + 10) * (1 - pr(t, b, b + 8));
  return (<div style={{ position: "absolute", left: x - 8, top: y - 8, width: w + 16, height: h + 16, border: `5px solid ${c}`, borderRadius: 12, boxShadow: `0 0 28px ${c}aa`, opacity: p, transform: `scale(${0.94 + 0.06 * p})`, zIndex: 8 }}>
    {label ? <div style={{ position: "absolute", left: -5, top: -38, background: c, color: "#06101c", fontFamily: sans, fontWeight: 900, fontSize: 22, padding: "2px 12px", borderRadius: 8 }}>{label}</div> : null}</div>);
};
const bg = "radial-gradient(ellipse at 70% 15%, #1b2440, #060A14)";
const Title: React.FC<{ text: string; c?: string }> = ({ text, c = K.white }) => (<div style={{ position: "absolute", left: 50, top: 24, fontFamily: sans, fontWeight: 900, fontSize: 46, letterSpacing: 2, color: c }}>{text}</div>);

/* ---------- 1 · scattered tasks -> one workflow, number 11 ---------- */
const TASKS: [string, string][] = [["RESEARCH", ACC], ["SCRIPT", ORG], ["EDIT", RED], ["PLAN", GRN], ["PUBLISH PREP", VIO]];
export const ScrTasks: React.FC<{ t: number }> = ({ t }) => {
  const org = pr(t, 26, 52); const n = roll(11, t, 56, 84);
  return (<div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
    <Title text="ONE YOUTUBE CHANNEL. FIVE JOBS." />
    {TASKS.map(([n2, c], i) => { const sx = [200, 1180, 420, 1280, 760][i], sy = [300, 220, 640, 560, 420][i], rot = [-12, 9, 7, -8, 5][i]; const tx = 70 + i * 300, ty = 560;
      const x = sx + (tx - sx) * org, y = sy + (ty - sy) * org, r = rot * (1 - org) + Math.sin(t / 6 + i) * 2 * (1 - org);
      return (<div key={n2} style={{ position: "absolute", left: x, top: y, width: 270, height: 110, borderRadius: 20, border: `5px solid ${c}`, background: "rgba(10,16,32,.94)", transform: `rotate(${r}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 38, color: c, boxShadow: `0 0 26px ${c}55` }}>{n2}</div>); })}
    <div style={{ position: "absolute", left: 70, top: 690, width: 1460, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${ACC}, ${ORG}, ${RED}, ${GRN}, ${VIO})`, opacity: org, transform: `scaleX(${org})`, transformOrigin: "0 50%" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, opacity: pr(t, 54, 66) }}>
      <span style={{ fontSize: 330, lineHeight: 1, color: LIME, textShadow: `0 0 70px ${LIME}77` }}>{n}</span><span style={{ fontSize: 70, marginLeft: 24, color: K.white }}>SKILLS</span></div>
    <Badge text="CONCEPT · TASKS ORGANISED INTO ONE WORKFLOW · 11 = REPO README" c={ORG} y={830} /></div>);
};

/* ---------- 2 · the real GitHub page ---------- */
export const ScrRepo: React.FC<{ t: number; tc: { dev: number; mit: number; third: number } }> = ({ t, tc }) => {
  const zoom = 1 + 0.55 * pr(t, tc.mit - 6, tc.mit + 14) * (1 - pr(t, tc.third - 10, tc.third + 14));
  return (<div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "1100px 420px", transform: `scale(${zoom})` }}>
      <Img src={staticFile("ep43/rec/gh_top.png")} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900 }} />
      <Box x={20} y={90} w={270} h={24} a={tc.dev - 30} b={tc.dev + 70} t={t} c={ACC} label="Jakeschincariol / youtube-agent-skill" />
      <Box x={1134} y={296} w={276} h={222} a={tc.dev + 20} b={tc.mit - 6} t={t} c={GRN} label="ABOUT: ELEVEN SKILLS" />
      <Box x={1134} y={554} w={112} h={24} a={tc.mit} b={tc.mit + 80} t={t} c={ORG} label="MIT" />
      <Box x={222} y={776} w={840} h={24} a={tc.third - 4} b={tc.third + 90} t={t} c={LIME} label="FREE · NO SIGNUP · NO API KEY" /></div>
    <div style={{ position: "absolute", left: 40, bottom: 56, background: "#0b1224", border: `5px solid ${RED}`, borderRadius: 22, padding: "10px 28px", fontFamily: sans, fontWeight: 900, fontSize: 54, color: RED, opacity: pr(t, tc.third, tc.third + 10) * (1 - pr(t, tc.third + 130, tc.third + 140)), boxShadow: "0 0 40px rgba(255,93,108,.45)" }}>THIRD-PARTY · NOT BUILT INTO CLAUDE CODE</div>
    <Badge text="REAL GITHUB PAGE · CAPTURED 2026-12-11" c={ACC} x={30} y={20} r /></div>);
};

/* ---------- terminal helpers ---------- */
const Term: React.FC<{ t: number; lines: { at: number; text: string; c?: string; type?: boolean }[]; size?: number; top?: number }> = ({ t, lines, size = 40, top = 110 }) => (
  <div style={{ position: "absolute", left: 40, top, right: 40, fontFamily: mono, fontSize: size, lineHeight: 1.42, color: "#d8e4ff" }}>
    {lines.map((l, i) => { const p = l.type ? Math.max(0, Math.min(1, (t - l.at) / (l.text.length / 1.1 + 2))) : (t >= l.at ? 1 : 0); const shown = l.text.slice(0, Math.floor(l.text.length * p)); if (t < l.at) return null;
      const cur = l.type && p < 1 ? "▍" : ""; return <div key={i} style={{ color: l.c ?? "#d8e4ff", whiteSpace: "pre", opacity: l.type ? 1 : pr(t, l.at, l.at + 6) }}>{shown}{cur}</div>; })}</div>);

/* ---------- 3 · install (commands from the README, listing from a real run) ---------- */
export const ScrInstall: React.FC<{ t: number }> = ({ t }) => {
  const ls = REAL.ls.trim().split("\n");
  return (<div style={{ position: "absolute", inset: 0, background: "#070b16" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, background: "#101830", borderBottom: `2px solid ${K.line}`, fontFamily: sans, fontWeight: 800, fontSize: 28, color: K.dim, display: "flex", alignItems: "center", paddingLeft: 30 }}>TERMINAL · INSTALL FROM THE README</div>
    <Term t={t} size={36} top={96} lines={[
      { at: 4, text: "$ git clone https://github.com/Jakeschincariol/", c: LIME, type: true },
      { at: 34, text: "    youtube-agent-skill.git", c: LIME, type: true },
      { at: 58, text: "$ cp -r youtube-agent-skill/skills/yt-* .claude/skills/", c: LIME, type: true },
      { at: 120, text: "$ ls .claude/skills", c: LIME, type: true }]} />
    <div style={{ position: "absolute", left: 40, top: 478, width: 1520, display: "flex", flexWrap: "wrap", gap: "10px 22px", fontFamily: mono, fontSize: 38, fontWeight: 700 }}>
      {ls.map((n, i) => (<div key={n} style={{ color: n === "yt-script" ? ORG : "#d8e4ff", background: "rgba(56,214,245,.08)", border: `2px solid ${ACC}55`, borderRadius: 10, padding: "2px 14px", opacity: pr(t, 140 + i * 5, 148 + i * 5) }}>{n}</div>))}</div>
    <div style={{ position: "absolute", right: 50, top: 100, textAlign: "right", fontFamily: sans, fontWeight: 900, opacity: pr(t, 190, 206) }}>
      <div style={{ fontSize: 150, color: LIME, lineHeight: 1 }}>{roll(11, t, 196, 214)}</div><div style={{ fontSize: 36, color: K.white }}>SKILL FOLDERS</div></div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 760, fontFamily: sans, fontWeight: 800, fontSize: 28, color: K.dim, opacity: pr(t, 214, 230) }}>Or ask Claude: “Install this skill, then confirm /yt-script works.” (README)</div>
    <Badge text="README COMMANDS · LISTING FROM A REAL RUN" c={ORG} y={830} /></div>);
};

/* ---------- 4 · hookscore (verbatim) ---------- */
const parseHook = () => { const bl = REAL.hook.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); return bl.filter((b) => !b.startsWith("winner")).map((b) => { const ln = b.split("\n").map((s) => s.trim()); const get = (k: string) => { const l = ln.find((x) => x.startsWith(k)); return l ? parseInt(l.split(/\s+/)[1], 10) : 0; };
  return { hook: ln[0], spec: get("SPECIFICITY"), addr: get("ADDRESS"), stakes: get("STAKES"), cur: get("CURIOSITY"), brev: get("BREVITY"), verdict: get("VERDICT"), formula: (ln.find((x) => x.startsWith("formula")) ?? "").replace(/^formula\s+/, ""), weakest: (ln.find((x) => x.startsWith("weakest")) ?? "").replace(/^weakest\s+/, "") }; }); };
export const ScrHook: React.FC<{ t: number; tc: { score: number; why: number } }> = ({ t, tc }) => {
  const H = parseHook(); const ours = H.find((h) => h.hook.startsWith("What if Claude Code"))!; const bars: [string, number][] = [["SPECIFICITY", ours.spec], ["ADDRESS", ours.addr], ["STAKES", ours.stakes], ["CURIOSITY", ours.cur], ["BREVITY", ours.brev]];
  return (<div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="/yt-script · hookscore.py" c={ORG} />
    <div style={{ position: "absolute", left: 50, top: 100, width: 1500, fontFamily: sans, fontWeight: 800, fontSize: 36, color: K.white, lineHeight: 1.2, opacity: pr(t, 6, 18) }}>“{ours.hook}”</div>
    {bars.map(([k, v], i) => { const p = pr(t, 16 + i * 8, 40 + i * 8); const weak = k === "STAKES" && t > tc.why - 6; const c = weak ? RED : v >= 70 ? GRN : v >= 40 ? ORG : RED;
      return (<div key={k} style={{ position: "absolute", left: 50, top: 230 + i * 84, width: 1000, display: "flex", alignItems: "center", gap: 20, fontFamily: mono, fontWeight: 700, fontSize: 34 }}>
        <div style={{ width: 290, color: K.dim }}>{k}</div><div style={{ width: 560, height: 36, borderRadius: 10, background: "rgba(255,255,255,.08)" }}><div style={{ width: `${v * p}%`, height: "100%", borderRadius: 10, background: c, boxShadow: weak ? `0 0 30px ${RED}` : undefined }} /></div><div style={{ color: c, width: 110 }}>{Math.round(v * p)}</div></div>); })}
    <div style={{ position: "absolute", left: 1080, top: 220, width: 470, textAlign: "center", opacity: pr(t, tc.score - 4, tc.score + 12) }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.dim, letterSpacing: 3 }}>VERDICT</div>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 250, lineHeight: 1, color: RED, textShadow: `0 0 60px ${RED}66` }}>{roll(ours.verdict, t, tc.score, tc.score + 26)}</div>
      <div style={{ display: "inline-block", marginTop: 6, fontFamily: sans, fontWeight: 900, fontSize: 70, color: "#06101c", background: RED, padding: "0 30px", borderRadius: 14 }}>WEAK</div></div>
    <div style={{ position: "absolute", left: 50, top: 668, width: 1500, fontFamily: mono, fontWeight: 700, fontSize: 32, color: ORG, opacity: pr(t, tc.why, tc.why + 12) }}>formula  {ours.formula}<br />weakest  {ours.weakest}</div>
    <Badge text="VERBATIM TOOL OUTPUT · RUN IN THIS PROJECT" c={LIME} y={830} /></div>);
};

/* ---------- 5 · title + thumbnail pairing (verbatim) ---------- */
export const ScrPkg: React.FC<{ t: number }> = ({ t }) => {
  const rows = REAL.title.split("\n").map((s) => s.trim()).filter(Boolean);
  return (<div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="/yt-package · title.py" c={ACC} />
    <div style={{ position: "absolute", left: 50, top: 120, fontFamily: mono, fontSize: 30, fontWeight: 700, color: K.white, lineHeight: 1.5, width: 1520 }}>
      {rows.map((r, i) => { const bad = r.startsWith("x"); const ok = r.startsWith("ok"); return (<div key={i} style={{ opacity: pr(t, 8 + i * 22, 20 + i * 22), color: bad ? RED : ok ? GRN : i === 1 ? ORG : K.white, whiteSpace: "pre-wrap" }}>{r}</div>); })}</div>
    <div style={{ position: "absolute", left: 50, top: 520, display: "flex", gap: 40, alignItems: "center", opacity: pr(t, 40, 56) }}>
      <div style={{ border: `5px solid ${ACC}`, borderRadius: 20, padding: "20px 30px", fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.white, width: 760 }}>Claude Code Can Run Your YouTube Channel</div>
      <div style={{ fontSize: 60, color: K.dim }}>+</div>
      <div style={{ border: `5px solid ${ORG}`, borderRadius: 20, padding: "20px 30px", fontFamily: sans, fontWeight: 900, fontSize: 60, color: ORG }}>11 SKILLS</div></div>
    <div style={{ position: "absolute", left: 50, top: 700, fontFamily: sans, fontWeight: 800, fontSize: 28, color: K.dim, width: 1500, opacity: pr(t, 70, 84) }}>The pairing is the unit. Title and thumbnail carry different words. (title.py)</div>
    <Badge text="VERBATIM TOOL OUTPUT · OUR EXAMPLE PAIRING" c={LIME} y={830} /></div>);
};

/* ---------- 6 · edit decision list (verbatim) + timeline ---------- */
const CUES: [number, number, string][] = [[0, 3.2, "speech"], [3.3, 4.1, "filler"], [8.4, 11.0, "repeat"], [11.1, 14.0, "speech"], [19.5, 22.6, "speech"]];
export const ScrEdit: React.FC<{ t: number }> = ({ t }) => {
  const dl = REAL.dead.split("\n").map((s) => s.trimEnd()).filter((s) => s.trim() && !s.includes("transcript") && !s.includes("sample.srt"));
  const X0 = 60, W = 1480, tot = 22.6, sx = (s: number) => X0 + (s / tot) * W; const cuts = pr(t, 120, 170);
  return (<div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="/yt-edit · deadair.py" c={RED} />
    <div style={{ position: "absolute", left: 50, top: 100, fontFamily: mono, fontSize: 29, fontWeight: 700, lineHeight: 1.5, width: 1520 }}>
      {dl.map((l, i) => { const k = l.trim().split(/\s+/)[0]; const c = k === "DEAD" ? RED : k === "FILLER" ? ORG : k === "REPEAT" ? VIO : GRN; return <div key={i} style={{ whiteSpace: "pre", color: i === dl.length - 1 ? LIME : c, opacity: pr(t, 8 + i * 14, 18 + i * 14) }}>{l}</div>; })}</div>
    <div style={{ position: "absolute", left: X0, top: 520, width: W, height: 120, borderRadius: 14, background: "rgba(255,255,255,.07)", border: `2px solid ${K.line}`, opacity: pr(t, 70, 84) }}>
      {CUES.map(([a, b, kind], i) => (<div key={i} style={{ position: "absolute", left: sx(a) - X0, top: 24, width: ((b - a) / tot) * W, height: 72, borderRadius: 8, background: kind === "speech" ? ACC : kind === "filler" ? ORG : VIO, opacity: kind === "speech" ? 0.92 : 0.92 - 0.8 * cuts }} />))}
      {([[4.33, 8.18], [14.22, 19.27]] as [number, number][]).map(([a, b], i) => (<div key={i} style={{ position: "absolute", left: sx(a) - X0, top: 10, width: ((b - a) / tot) * W, height: 100, border: `4px dashed ${RED}`, borderRadius: 10, background: `rgba(255,93,108,${0.28 * (1 - cuts)})`, opacity: 1 - 0.85 * cuts }} />))}</div>
    <div style={{ position: "absolute", left: X0, top: 660, fontFamily: sans, fontWeight: 900, fontSize: 56, color: K.white, opacity: pr(t, 150, 168) }}>22.6 s → 10.3 s <span style={{ color: LIME }}>· 54.4% shorter</span></div>
    <div style={{ position: "absolute", right: 60, top: 668, fontFamily: sans, fontWeight: 900, fontSize: 34, color: RED, border: `4px solid ${RED}`, borderRadius: 14, padding: "6px 22px", opacity: pr(t, 180, 194) }}>PRINTS CUTS · DOES NOT RENDER VIDEO</div>
    <Badge text="REAL RUN ON A SAMPLE TRANSCRIPT WE WROTE · TIMELINE DRAWN FROM ITS OUTPUT" c={LIME} y={830} /></div>);
};

/* ---------- 7 · a week plan (format only) ---------- */
const WEEK: [string, string, string][] = [["ANCHOR VIDEO", "The video the week is for. Most time.", ORG], ["ONE CHEAP VIDEO", "Built from something that already exists.", ACC], ["SHORT 1", "Cut from the anchor.", GRN], ["SHORT 2", "Cut from the anchor.", GRN], ["SHORT 3", "Cut from the anchor.", GRN]];
export const ScrPlan: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="/yt-plan" c={GRN} />
    <div style={{ position: "absolute", left: 50, top: 92, fontFamily: sans, fontWeight: 800, fontSize: 32, color: K.dim }}>“A week that fits the hours you actually have.”</div>
    {WEEK.map(([a, b, c], i) => { const p = pr(t, 14 + i * 20, 32 + i * 20); return (<div key={a} style={{ position: "absolute", left: 50, top: 160 + i * 112, width: 1500, height: 96, borderRadius: 18, border: `4px solid ${c}`, background: "rgba(10,16,32,.94)", display: "flex", alignItems: "center", gap: 30, padding: "0 30px", opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: c, width: 480 }}>{a}</div><div style={{ fontFamily: sans, fontWeight: 700, fontSize: 32, color: K.white }}>{b}</div></div>); })}
    <div style={{ position: "absolute", left: 50, top: 730, fontFamily: sans, fontWeight: 900, fontSize: 46, color: K.white, opacity: pr(t, 130, 146) }}>3 uploads on a 7-day week, <span style={{ color: LIME }}>not 7.</span></div>
    <Badge text="FORMAT FROM THE SKILL DOC · NO REAL CALENDAR RECORDED" c={ORG} y={830} /></div>);

/* ---------- 8 · viral research flow ---------- */
const FLOW: [string, string, string][] = [["COLLECTED LIST", "≥ 4 videos per channel in collected.json", ACC], ["RANK", "multiple over each channel's own median", ORG], ["LABEL", "the title's formula (a judgement)", VIO], ["YOUR VERSION", "your voice, your script", GRN]];
export const ScrViral: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="/yt-viral" c={VIO} />
    {FLOW.map(([a, b, c], i) => { const p = pr(t, 10 + i * 24, 28 + i * 24); return (<React.Fragment key={a}>
      <div style={{ position: "absolute", left: 40 + i * 392, top: 250, width: 360, height: 330, borderRadius: 22, border: `5px solid ${c}`, background: "rgba(10,16,32,.95)", padding: 24, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, boxShadow: `0 0 30px ${c}44` }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 42, color: c }}>{a}</div><div style={{ marginTop: 18, fontFamily: sans, fontWeight: 700, fontSize: 32, color: K.white, lineHeight: 1.25 }}>{b}</div></div>
      {i < 3 ? <div style={{ position: "absolute", left: 404 + i * 392, top: 390, fontFamily: sans, fontWeight: 900, fontSize: 60, color: K.dim, opacity: p }}>→</div> : null}</React.Fragment>); })}
    <div style={{ position: "absolute", left: 50, top: 640, width: 1500, fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, opacity: pr(t, 120, 138) }}>Learn the structure. <span style={{ color: RED }}>Don't copy the script.</span></div>
    <div style={{ position: "absolute", left: 50, top: 710, width: 1500, fontFamily: sans, fontWeight: 700, fontSize: 28, color: K.dim, opacity: pr(t, 140, 156) }}>Works from public listings you collect. A pasted single link is not what the README describes.</div>
    <Badge text="DIAGRAM · FROM THE SKILL DOC" c={ORG} y={830} /></div>);

/* ---------- 9 · voice profile ---------- */
const VOICE = ["how they talk on camera", "the words they never use", "who they are talking to", "what they will not claim"];
export const ScrVoice: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="YOUR VOICE PROFILE" c={LIME} />
    <div style={{ position: "absolute", left: 50, top: 100, fontFamily: mono, fontWeight: 700, fontSize: 34, color: ACC, opacity: pr(t, 4, 16) }}>~/.claude/youtube/voice.md</div>
    {VOICE.map((v, i) => { const p = pr(t, 16 + i * 18, 32 + i * 18); return (<div key={v} style={{ position: "absolute", left: 50, top: 190 + i * 118, width: 1400, height: 98, borderRadius: 18, border: `4px solid ${LIME}`, background: "rgba(10,16,32,.94)", padding: "0 30px", display: "flex", alignItems: "center", fontFamily: sans, fontWeight: 900, fontSize: 48, color: K.white, opacity: p, transform: `translateX(${(1 - p) * 100}px)` }}><span style={{ color: LIME, marginRight: 22 }}>{i + 1}</span>{v}</div>); })}
    <div style={{ position: "absolute", left: 50, top: 690, fontFamily: sans, fontWeight: 700, fontSize: 28, color: K.dim, width: 1500, opacity: pr(t, 100, 116) }}>No file yet? The skills ask for three of your own videos and infer the voice. (SKILL.md)</div>
    <Badge text="FROM THE SKILL DOC (SKILL.md)" c={ORG} y={830} /></div>);

/* ---------- 10 · all eleven skills ---------- */
const ELEVEN = ["/yt-script", "/yt-package", "/yt-edit", "/yt-comment", "/yt-plan", "/yt-viral", "/yt-retention", "/yt-shorts", "/yt-seo", "/yt-chapters", "/yt-audit"];
export const ScrGrid: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg }}>
    <Title text="THE ELEVEN SKILLS" c={LIME} />
    {ELEVEN.map((n, i) => { const p = pr(t, 8 + i * 6, 22 + i * 6); const col = i % 4, row = Math.floor(i / 4); return (<div key={n} style={{ position: "absolute", left: 50 + col * 385, top: 110 + row * 150, width: 360, height: 124, borderRadius: 20, border: `4px solid ${i < 5 ? ORG : ACC}`, background: "rgba(10,16,32,.95)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontWeight: 800, fontSize: 40, color: i < 5 ? ORG : ACC, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>{n}</div>); })}
    <div style={{ position: "absolute", left: 50, top: 580, width: 1500, fontFamily: sans, fontWeight: 900, fontSize: 50, color: K.white, opacity: pr(t, 84, 100) }}>“Nothing gets published until <span style={{ color: LIME }}>you do it.</span>”</div>
    <div style={{ position: "absolute", left: 50, top: 660, fontFamily: sans, fontWeight: 700, fontSize: 28, color: K.dim, opacity: pr(t, 100, 114) }}>These skills write. You upload. (README)</div>
    <Badge text="COMMAND NAMES + QUOTE FROM THE README" c={ORG} y={830} /></div>);

/* ---------- 11 · final ---------- */
export const ScrFinal: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: sans, fontWeight: 900 }}>
    <div style={{ fontSize: 120, color: K.white, lineHeight: 1.05, opacity: pr(t, 4, 18) }}>BUILD IT ONCE.</div>
    <div style={{ fontSize: 150, color: LIME, lineHeight: 1.05, opacity: pr(t, 20, 34), textShadow: `0 0 60px ${LIME}66` }}>REUSE IT.</div>
    <div style={{ marginTop: 40, fontSize: 52, color: ACC, opacity: pr(t, 44, 58) }}>github.com/Jakeschincariol/youtube-agent-skill</div></div>);

/* ---------- laptop: slash command typed (concept; Claude Code was not recorded) ---------- */
export const LapCmd: React.FC<{ t: number; cmd: string; sub: string; c: string }> = ({ t, cmd, sub, c }) => {
  const n = Math.max(0, Math.min(cmd.length, Math.floor((t - 4) / 2.2)));
  return (<div style={{ position: "absolute", inset: 0, background: "#0a0f1e", fontFamily: mono }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 80, background: "#151d38", display: "flex", alignItems: "center", paddingLeft: 36, fontSize: 38, fontWeight: 800, color: K.dim, fontFamily: sans }}>Claude Code · slash command</div>
    <div style={{ position: "absolute", left: 50, top: 190, right: 50, fontSize: cmd.length > 40 ? 44 : cmd.length > 24 ? 50 : cmd.length > 14 ? 72 : 96, fontWeight: 800, color: K.white, wordBreak: "break-all", lineHeight: 1.15 }}><span style={{ color: K.dim }}>&gt; </span><span style={{ color: c }}>{cmd.slice(0, n)}</span><span style={{ opacity: Math.floor(t / 8) % 2 ? 0 : 1 }}>▍</span></div>
    <div style={{ position: "absolute", left: 50, top: 520, right: 50, fontFamily: sans, fontSize: 56, fontWeight: 800, color: K.white, lineHeight: 1.2, opacity: pr(t, 50, 66) }}>{sub}</div>
    <div style={{ position: "absolute", left: 50, bottom: 70, fontFamily: sans, fontSize: 34, fontWeight: 900, color: "#06101c", background: ORG, padding: "4px 18px", borderRadius: 10, opacity: pr(t, 8, 20) }}>CONCEPT · COMMAND NAME FROM THE README</div></div>);
};
