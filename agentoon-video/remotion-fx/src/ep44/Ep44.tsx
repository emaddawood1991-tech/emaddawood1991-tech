import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import { AM, SANS, MONO, Rect, blendRect, prg, Waveform, ClaudeMark, ParticipantTile, LiveCaptions, ControlBar } from "../fx/AIMeeting";
import TL from "../../public/data/ep44-timeline.json";
import BOX from "../../public/ep44/rec/boxes.json";

/** Episode 44 (Style 2): YOUR NEXT TEAM MEETING COULD BE WITH AI AGENTS. PREVIEW.
 *  Engine: Remotion only (no Blender, no office, no HyperFrames). The four-agent meeting is an ILLUSTRATIVE custom workflow, not Anthropic's Claude Meetings UI.
 *  Real material: the official claude.com announcement page (capture 2026-12-11), the real Claude mark (claude.com favicon), facts from anthropic.com/research/building-c-compiler. */
export const EP44_FRAMES = TL.frames as number;
type Ln = { id: string; who: string; scene: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; who: string; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const LA = TL.lipA as { fps: number; a: number[] }; const SPK = TL.spk as Record<string, number[]>;
const lipAt = (f: number) => { const t = (f / 30) * LA.fps; const i = Math.floor(t); const a = LA.a[i] ?? 0, b = LA.a[i + 1] ?? a; return a + (b - a) * (t - i); };
const NAMES: Record<string, string> = { A: "Agentoon", E: "Email Agent", R: "Researcher", S: "Strategist", D: "Editor" };
const COL = (w: string) => (w === "A" ? AM.cyan : AM.claude);
const speakerAt = (f: number) => LINES.find((l) => f >= l.sf - 3 && f <= l.ef + 3)?.who ?? "";
const levelOf = (w: string, f: number) => (w === "A" ? lipAt(f) : (SPK[w]?.[f] ?? 0));

/* ---------- layout: hero (S1, S3, S9) / official (S2) / work (S4-S8) ---------- */
const HERO: Record<string, Rect> = { robot: { x: 40, y: 360, w: 1000, h: 430 }, E: { x: 40, y: 810, w: 490, h: 215 }, R: { x: 550, y: 810, w: 490, h: 215 }, S: { x: 40, y: 1040, w: 490, h: 215 }, D: { x: 550, y: 1040, w: 490, h: 215 } };
const WORK: Record<string, Rect> = { robot: { x: 40, y: 230, w: 380, h: 270 }, E: { x: 440, y: 230, w: 295, h: 125 }, R: { x: 745, y: 230, w: 295, h: 125 }, S: { x: 440, y: 375, w: 295, h: 125 }, D: { x: 745, y: 375, w: 295, h: 125 } };
const LK: [number, number][] = [[0, 0], [LN("l02").sf - 8, 0], [LN("l02").sf + 6, 1], [LN("l03").sf - 8, 1], [LN("l03").sf + 6, 0], [LN("l04").sf - 14, 0], [LN("l04").sf + 2, 2], [LN("l15").sf - 14, 2], [LN("l15").sf + 4, 0]];
const W3 = (f: number): number[] => { const w = [0, 0, 0]; for (let i = 0; i < LK.length - 1; i++) { const [fa, sa] = LK[i], [fb, sb] = LK[i + 1]; if (f >= fa && f <= fb) { const t = fb === fa ? 1 : prg(f, fa, fb); if (sa === sb) w[sa] = 1; else { w[sa] += 1 - t; w[sb] += t; } return w; } } w[LK[LK.length - 1][1]] = 1; return w; };
const rectsAt = (f: number, id: string): Rect => { const w = W3(f); return blendRect([HERO[id], WORK[id], WORK[id]], [w[0], w[1] + w[2], 0]); };
const agentOpacity = (f: number) => 1 - W3(f)[1];
const wsRect: Rect = { x: 40, y: 520, w: 1000, h: 730 };

/* ---------- robot ---------- */
const A_LINES = LINES.filter((l) => l.who === "A");
const ADDR: Record<string, string> = { l04: "E", l06: "R", l08: "S", l10: "D" };
const RGEST: Gest2[] = (() => { const g: Gest2[] = []; let alt = 0;
  A_LINES.forEach((l) => { let t = l.sf + 4; while (t < l.ef - 8) { const len = Math.min(l.ef - t, 36 + (alt % 3) * 10); g.push({ type: alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present", from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 4; alt++; } });
  Object.keys(ADDR).forEach((id) => g.push({ type: "point", from: LN(id).sf + 16, to: LN(id).sf + 62, hand: "R", angle: -50 }));
  return g; })();
const clampN = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const RobotTile: React.FC<{ f: number }> = ({ f }) => {
  const r = rectsAt(f, "robot"); const sp = speakerAt(f); const active = sp === "A"; const w = W3(f);
  const speaking: [number, number][] = A_LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: RGEST, walks: [], seed: 77 });
  // look at the addressed agent
  const tgt = Object.entries(ADDR).find(([id]) => f >= LN(id).sf - 6 && f <= LN(id).sf + 90)?.[1]; p.lookX = 0; p.lookY = 0;
  if (tgt && (w[2] > 0.5)) { const a = rectsAt(f, tgt); p.lookX = clampN(((a.x + a.w / 2) - (r.x + r.w / 2)) / 30, -12, 12); p.lookY = clampN(((a.y + a.h / 2) - (r.y + r.h / 2)) / 60, -3, 4); }
  else if (tgt) { p.lookX = tgt === "E" || tgt === "S" ? -8 : 8; p.lookY = 4; }
  else if (sp && sp !== "A") { const a = rectsAt(f, sp); p.lookX = clampN(((a.x + a.w / 2) - (r.x + r.w / 2)) / 40, -10, 10); p.lookY = clampN(((a.y + a.h / 2) - (r.y + r.h / 2)) / 70, -2, 4); p.mouth = "flat"; }
  const rw = r.h * 1.2; const glow = active ? 0.5 + 0.5 * lipAt(f) : 0;
  return (<div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 28, background: "linear-gradient(160deg, rgba(40,44,52,.92), rgba(18,20,24,.92))", border: `${active ? 4 : 2}px solid ${active ? AM.cyan : AM.line}`, boxShadow: active ? `0 0 ${26 + 40 * glow}px ${AM.cyan}88` : "0 16px 36px rgba(0,0,0,.5)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: (r.w - rw) / 2, top: r.h * 0.06 }}><Robot2 pose={{ ...p, legL: 0, legR: 0 }} width={rw} shadow={false} /></div>
    <div style={{ position: "absolute", left: 18, bottom: 14, display: "flex", gap: 12, alignItems: "center", background: "rgba(10,10,12,.72)", borderRadius: 14, padding: "5px 16px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: w[0] > 0.5 ? 30 : 24, color: AM.white }}>AGENTOON</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: w[0] > 0.5 ? 22 : 18, color: AM.cyan }}>TEAM LEADER</div></div>
    {active ? <div style={{ position: "absolute", right: 18, ...(r.w > 600 ? { bottom: 16 } : { top: 14 }) }}><Waveform f={f} level={lipAt(f)} active w={r.w > 600 ? 180 : 100} h={r.w > 600 ? 44 : 28} color={AM.cyan} bars={r.w > 600 ? 18 : 10} /></div> : null}</div>);
};

/* ---------- agent tiles ---------- */
const AGENTS: { id: string; name: string; role: string; join: number }[] = [{ id: "E", name: "Email Agent", role: "inbox", join: 22 }, { id: "R", name: "Researcher", role: "sources", join: 38 }, { id: "S", name: "Strategist", role: "plan", join: 54 }, { id: "D", name: "Editor", role: "script", join: 70 }];
const STATUS: Record<string, string> = { E: "3 drafts · test data", R: "4 sources found", S: "week plan drafted", D: "script outline" };
const AgentTile: React.FC<{ f: number; a: (typeof AGENTS)[number] }> = ({ f, a }) => {
  const r = rectsAt(f, a.id); const sp = speakerAt(f); const active = sp === a.id; const lvl = levelOf(a.id, f); const w = W3(f); const hero = w[0] > 0.5; const op = agentOpacity(f);
  const status = f >= LN("l15").sf - 2 && f <= LN("l15").ef + 80 ? { text: STATUS[a.id], c: AM.green } : (a.id === "E" && f > LN("l05").ef ? { text: "DONE", c: AM.green } : a.id === "R" && f > LN("l07").ef ? { text: "DONE", c: AM.green } : a.id === "S" && f > LN("l09").ef ? { text: "DONE", c: AM.green } : a.id === "D" && f > LN("l11").ef ? { text: "DONE", c: AM.green } : null);
  const sz = Math.min(r.h * 0.5, 120);
  return (<ParticipantTile rect={r} f={f} name={a.name} role={hero ? a.role : undefined} active={active} level={lvl} accent={AM.claude} joinAt={a.join} opacity={op} chip={status} compact={!hero}>
    <div style={{ position: "absolute", left: 0, right: 0, top: r.h * 0.14, display: "flex", justifyContent: "center" }}><ClaudeMark size={sz} pulse={active ? lvl : 0} dim={!active && !hero} /></div></ParticipantTile>);
};

/* ---------- workspace panel shell ---------- */
const Panel: React.FC<{ f: number; a: number; b: number; title: string; tag?: { t: string; c: string }; children: React.ReactNode; fromX?: number }> = ({ f, a, b, title, tag, children, fromX = 160 }) => {
  const i = prg(f, a, a + 14), o = 1 - prg(f, b - 10, b); const op = i * o; if (op <= 0.01) return null;
  const bob = Math.sin(f / 38) * 4;
  return (<div style={{ position: "absolute", left: wsRect.x, top: wsRect.y, width: wsRect.w, height: wsRect.h, borderRadius: 30, background: "rgba(24,26,30,.94)", border: `2px solid ${AM.line}`, boxShadow: "0 30px 60px rgba(0,0,0,.55)", overflow: "hidden", opacity: op, transform: `perspective(1600px) translateX(${(1 - i) * fromX + (o < 1 ? -(1 - o) * 60 : 0)}px) translateY(${bob}px) rotateY(${(1 - i) * -18 - 2}deg) scale(${0.96 + 0.04 * i})`, transformOrigin: "50% 50%" }}>
    <div style={{ height: 68, borderBottom: `1.5px solid ${AM.line}`, display: "flex", alignItems: "center", gap: 18, padding: "0 26px", background: "rgba(255,255,255,.04)" }}>
      <div style={{ display: "flex", gap: 8 }}>{[AM.red, AM.amber, AM.green].map((c, k) => <span key={k} style={{ width: 14, height: 14, borderRadius: 7, background: c, display: "inline-block" }} />)}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AM.white, letterSpacing: 1 }}>{title}</div><div style={{ flex: 1 }} />
      {tag ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 20, color: "#101113", background: tag.c, borderRadius: 10, padding: "3px 14px" }}>{tag.t}</div> : null}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 68, bottom: 0 }}>{children}</div></div>);
};
const Lab: React.FC<{ text: string; c?: string; x?: number; y?: number; r?: boolean }> = ({ text, c = AM.amber, x = 22, y = 640, r }) => (<div style={{ position: "absolute", [r ? "right" : "left"]: x, top: y, fontFamily: SANS, fontWeight: 900, fontSize: 22, color: "#101113", background: c, borderRadius: 10, padding: "4px 14px", letterSpacing: 0.5, maxWidth: 940 }}>{text}</div>);

/* ---------- S2: official announcement page (real capture) ---------- */
const OFF = BOX as any;
const OfficialPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l02").sf, b = LN("l02").ef + 6;
  const tG = cue("l02", "google"), tB = cue("l02", "builds"), tBeta = cue("l02", "beta");
  const pages: { k: string; from: number; to: number; box: number[]; hi?: number[]; chip: string }[] = [
    { k: "head", from: a, to: tG - 6, box: OFF.head.box, hi: OFF.date.box, chip: "NOVEMBER 12, 2026" },
    { k: "start", from: tG - 6, to: tB - 6, box: OFF.start.box, hi: [89, 167, 1320, 100], chip: "GOOGLE MEET FIRST" },
    { k: "intro", from: tB - 6, to: tBeta - 6, box: OFF.intro.box, chip: "VISIBLE PARTICIPANT · DOCS · WHITEBOARDS" },
    { k: "beta", from: tBeta - 6, to: b, box: OFF.beta.box, chip: "BETA · TEAM + ENTERPRISE" }];
  const SC = wsRect.w / 1520;
  return (<Panel f={f} a={a} b={b} title="claude.com · Claude Meetings" tag={{ t: "OFFICIAL PAGE", c: AM.claude }}>
    {pages.map((p) => { const i = prg(f, p.from, p.from + 10) * (1 - prg(f, p.to - 6, p.to)); if (i <= 0.01) return null; const hb = p.box;
      return (<div key={p.k} style={{ position: "absolute", left: 0, top: 0, width: wsRect.w, height: wsRect.h - 68 - 60, overflow: "hidden", opacity: i, transform: `translateX(${(1 - i) * 40}px)` }}>
        <Img src={staticFile(`ep44/rec/art_${p.k}.png`)} style={{ position: "absolute", left: 0, top: p.k === "head" ? -30 : 0, width: wsRect.w, display: "block" }} />
        {(() => { const top = p.k === "head" ? -30 : 0; const hp = prg(f, p.from + 8, p.from + 22); const bx = (p.hi ?? hb); return (<>
          <div style={{ position: "absolute", left: hb[0] * SC - 12, top: hb[1] * SC - 10 + top, width: hb[2] * SC + 24, height: hb[3] * SC + 20, border: `5px solid ${AM.claude}`, borderRadius: 14, boxShadow: `0 0 26px ${AM.claude}aa`, opacity: hp * (p.hi ? 0.0 : 1) }} />
          {p.hi ? <div style={{ position: "absolute", left: bx[0] * SC - 12, top: bx[1] * SC - 10 + top, width: bx[2] * SC + 24, height: bx[3] * SC + 20, border: `5px solid ${AM.claude}`, borderRadius: 14, boxShadow: `0 0 26px ${AM.claude}aa`, opacity: hp }} /> : null}</>); })()}
        <div style={{ position: "absolute", left: 24, bottom: 14, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#101113", background: AM.amber, borderRadius: 12, padding: "4px 18px" }}>{p.chip}</div></div>); })}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "rgba(10,10,12,.96)", borderTop: `1.5px solid ${AM.line}`, fontFamily: MONO, fontWeight: 700, fontSize: 19, color: AM.dim, padding: "8px 22px", lineHeight: 1.25 }}>SOURCE claude.com/resources/articles/claude-meetings · PAGE CAPTURE 2026-12-11 · official video not used in this build</div></Panel>);
};

/* ---------- S4: email agent (test data) ---------- */
const MAILS: { from: string; subj: string; pri: "HIGH" | "MED" | "LOW" | "SPAM"; reply?: string }[] = [
  { from: "Promo Deals", subj: "50% off tools this week", pri: "SPAM" }, { from: "Maya · Partnerships", subj: "Collab proposal for January", pri: "HIGH", reply: "Thanks Maya, happy to talk Tuesday." },
  { from: "Weekly AI Digest", subj: "This week in AI", pri: "LOW" }, { from: "Studio Billing", subj: "Invoice 2041 due Friday", pri: "HIGH", reply: "Received, I'll confirm payment today." }, { from: "Sam · Editor", subj: "Feedback on cut v2", pri: "MED" }];
const PRI: Record<string, string> = { HIGH: AM.red, MED: AM.amber, LOW: AM.cyan, SPAM: "#6b7078" };
const EmailPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l04").sf - 4, b = LN("l06").sf - 2; const sortAt = cue("l05", "organized"), draftAt = cue("l05", "prepared");
  const order = [1, 3, 4, 2, 0]; const sort = prg(f, sortAt, sortAt + 24); const ys = (i: number) => 14 + i * 120;
  return (<Panel f={f} a={a} b={b} title="INBOX · Email Agent" tag={{ t: "TEST DATA", c: AM.amber }}>
    {MAILS.map((m, i) => { const pos = order.indexOf(i); const y = ys(i) + (ys(pos) - ys(i)) * sort; const hi = m.pri === "HIGH"; const dr = m.reply ? prg(f, draftAt + (m.pri === "HIGH" && i === 1 ? 0 : 14), draftAt + 24 + (i === 1 ? 0 : 14)) : 0; const ent = prg(f, a + 8 + i * 6, a + 20 + i * 6);
      return (<div key={i} style={{ position: "absolute", left: 24, right: 24, top: y, height: 114, opacity: ent * (m.pri === "SPAM" ? 1 - 0.55 * sort : 1), transform: `translateX(${(1 - ent) * 140}px)`, borderRadius: 18, border: `3px solid ${sort > 0.5 ? PRI[m.pri] : AM.line}`, background: "rgba(255,255,255,.05)", padding: "10px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 28, color: AM.white }}>{m.from}</div><div style={{ flex: 1 }} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 20, color: "#101113", background: PRI[m.pri], borderRadius: 9, padding: "2px 12px", opacity: sort }}>{m.pri}</div></div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: AM.dim }}>{m.subj}</div>
        {m.reply && dr > 0.05 ? <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 700, fontSize: 24, color: AM.green, opacity: dr }}>↳ Draft: {m.reply} <span style={{ color: "#101113", background: AM.amber, borderRadius: 8, padding: "1px 10px", fontSize: 18, fontWeight: 900 }}>NOT SENT · NEEDS YOUR OK</span></div> : null}</div>); })}
    <Lab text="TEST DATA · NOTHING IS SENT WITHOUT APPROVAL" c={AM.amber} y={622} /></Panel>);
};

/* ---------- S5: researcher (real sources, verified 2026-12-11) ---------- */
const SRC: { topic: string; src: string; date: string }[] = [
  { topic: "Claude Meetings: Claude joins your call", src: "claude.com/resources/articles", date: "Nov 12, 2026" }, { topic: "Agent teams: 16 Claudes build a C compiler", src: "anthropic.com/research", date: "Feb 5, 2026" },
  { topic: "Use Claude Meetings: setup and limits", src: "support.claude.com", date: "Help Center" }, { topic: "Five new ways to use Claude at work", src: "claude.com/resources/videos", date: "Official video" }];
const ResearchPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l06").sf - 4, b = LN("l08").sf - 2; const T = cue("l07", "collected"); const q = "AI topics for our audience"; const nq = Math.floor(clampN((f - a - 12) / 2, 0, q.length)); const tr = prg(f, T, T + 26);
  return (<Panel f={f} a={a} b={b} title="RESEARCH · Researcher" tag={{ t: "REAL OFFICIAL SOURCES", c: AM.green }}>
    <div style={{ position: "absolute", left: 24, right: 24, top: 18, height: 72, borderRadius: 36, border: `3px solid ${AM.cyan}`, background: "rgba(56,214,245,.08)", display: "flex", alignItems: "center", padding: "0 28px", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: AM.white }}>🔍&nbsp;{q.slice(0, nq)}<span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>▍</span></div>
    {SRC.map((s, i) => { const e = prg(f, a + 36 + i * 12, a + 52 + i * 12); const y0 = 110 + i * 78, y1 = 108 + i * 118;
      return (<div key={i} style={{ position: "absolute", left: 24, right: 24, top: y0 + (y1 - y0) * tr, height: 74 + 36 * tr, opacity: e, transform: `translateX(${(1 - e) * 120}px)`, borderRadius: 18, border: `3px solid ${tr > 0.5 ? AM.green : AM.line}`, background: "rgba(255,255,255,.05)", padding: "8px 22px" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 28, color: AM.white }}>{s.topic}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, color: AM.dim }}>{s.src}</div>
        {tr > 0.3 ? <div style={{ marginTop: 6, display: "flex", gap: 10, opacity: tr }}><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 19, background: AM.green, color: "#101113", borderRadius: 8, padding: "1px 10px" }}>SOURCE ✓</span><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 19, background: AM.cyan, color: "#101113", borderRadius: 8, padding: "1px 10px" }}>{s.date}</span></div> : null}</div>); })}
    <Lab text="PAGES READ 2026-12-11 · TITLES AS PUBLISHED" c={AM.green} y={622} /></Panel>);
};

/* ---------- S6: strategist (illustrative plan from the researcher's topics) ---------- */
const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
const PLAN: { d: number; t: string; c: string }[] = [{ d: 0, t: "Claude Meetings: what it is and isn't", c: AM.claude }, { d: 2, t: "16 Claudes, one compiler", c: AM.cyan }, { d: 4, t: "Build your own agent workflow", c: AM.green }];
const StrategyPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l08").sf - 4, b = LN("l10").sf - 2; const T = cue("l09", "prioritize");
  return (<Panel f={f} a={a} b={b} title="CONTENT PLAN · Strategist" tag={{ t: "ILLUSTRATIVE", c: AM.amber }}>
    <div style={{ position: "absolute", left: 24, right: 24, top: 16, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AM.dim }}>NEXT WEEK</div>
    {DAYS.map((d, i) => (<div key={d} style={{ position: "absolute", left: 24 + i * 194, top: 64, width: 182, height: 470, borderRadius: 18, border: `2px solid ${AM.line}`, background: "rgba(255,255,255,.04)" }}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 26, color: AM.dim, textAlign: "center", marginTop: 12 }}>{d}</div></div>))}
    {PLAN.map((p, i) => { const e = prg(f, T + i * 22, T + 22 + i * 22); const rank = ["#1", "#2", "#3"][i]; return (<div key={i} style={{ position: "absolute", left: 28 + p.d * 194, top: 120 + (1 - e) * -90 + i * 20, width: 174, minHeight: 190, opacity: e, borderRadius: 16, background: p.c, padding: "10px 12px", transform: `scale(${0.9 + 0.1 * e})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, color: "#101113" }}>{rank} PRIORITY</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 25, color: "#101113", lineHeight: 1.12, marginTop: 4 }}>{p.t}</div></div>); })}
    <div style={{ position: "absolute", left: 24, top: 552, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AM.white, opacity: prg(f, T + 70, T + 86) }}>From the Researcher's real topics → 3 posts</div>
    <Lab text="ILLUSTRATIVE SCHEDULE · NOT A REAL CALENDAR" c={AM.amber} y={622} /></Panel>);
};

/* ---------- S7: editor (script + timeline: a PLAN, nothing rendered) ---------- */
const EditorPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l10").sf - 4, b = LN("l12").sf - 2; const T = cue("l11", "develop") - 6;
  const hook = "Your next team meeting could be with AI agents."; const n = Math.floor(clampN((f - T) / 1.4, 0, hook.length));
  const tracks: [string, string, number[][]][] = [["VIDEO", AM.cyan, [[0, 24], [26, 60], [62, 100]]], ["CAPTIONS", AM.amber, [[4, 30], [34, 58], [64, 96]]], ["AUDIO", AM.green, [[0, 100]]]];
  return (<Panel f={f} a={a} b={b} title="SCRIPT + EDIT PLAN · Editor" tag={{ t: "PLAN ONLY", c: AM.amber }}>
    <div style={{ position: "absolute", left: 24, right: 24, top: 14, height: 250, borderRadius: 18, border: `3px solid ${AM.line}`, background: "rgba(255,255,255,.05)", padding: "14px 22px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, color: AM.claude, letterSpacing: 2 }}>HOOK</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: AM.white, lineHeight: 1.15, minHeight: 84 }}>{hook.slice(0, n)}<span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>▍</span></div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, color: AM.claude, letterSpacing: 2, opacity: prg(f, T + 40, T + 52) }}>EDITING PLAN</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: AM.dim, opacity: prg(f, T + 44, T + 58) }}>cut on the join · captions on · 3 markers</div></div>
    <div style={{ position: "absolute", left: 24, right: 24, top: 290, height: 250 }}>
      {tracks.map(([nm, c, cl], i) => (<div key={nm} style={{ position: "absolute", left: 0, right: 0, top: i * 78, height: 66, borderRadius: 12, background: "rgba(255,255,255,.05)" }}>
        <div style={{ position: "absolute", left: 10, top: 18, fontFamily: SANS, fontWeight: 900, fontSize: 20, color: AM.dim }}>{nm}</div>
        {cl.map(([x0, x1], k) => { const e = prg(f, T + 56 + i * 10 + k * 6, T + 70 + i * 10 + k * 6); return <div key={k} style={{ position: "absolute", left: 150 + x0 * 8.2, top: 8, width: (x1 - x0) * 8.2 * e, height: 50, borderRadius: 9, background: c, opacity: 0.9 }} />; })}</div>))}
      {[22, 58, 94].map((m, i) => <div key={i} style={{ position: "absolute", left: 150 + m * 8.2, top: -8, width: 4, height: 250, background: AM.red, opacity: prg(f, T + 90 + i * 8, T + 100 + i * 8) }} />)}</div>
    <Lab text="PLAN ONLY · NO VIDEO WAS EDITED OR RENDERED" c={AM.amber} y={622} /></Panel>);
};

/* ---------- S8: how it really works ---------- */
const TechPanel: React.FC<{ f: number }> = ({ f }) => {
  const a = LN("l12").sf - 4, b = LN("l15").sf - 2; const T13 = LN("l13").sf, T14 = LN("l14").sf;
  const part1 = prg(f, a, a + 12) * (1 - prg(f, T13 - 8, T13)); const part2 = prg(f, T13, T13 + 12) * (1 - prg(f, T14 - 8, T14)); const part3 = prg(f, T14, T14 + 12);
  const roll = (v: number, a2: number, b2: number) => Math.round(v * prg(f, a2, b2));
  const FL = ["RESEARCH", "STRATEGY", "SCRIPT", "REVIEW"]; const ac = clampN((f - T14 - 8) / 22, 0, 3);
  return (<Panel f={f} a={a} b={b} title="HOW IT REALLY WORKS" tag={{ t: "OFFICIAL SOURCES", c: AM.claude }}>
    <div style={{ position: "absolute", inset: 0, opacity: part1 }}>
      {[{ x: 24, t: "CLAUDE MEETINGS", c: AM.claude, pts: ["A product from Anthropic", "Beta · Team + Enterprise", "Joins Google Meet calls", "Asks permission for tools"] }, { x: 520, t: "AGENTS YOU BUILD", c: AM.cyan, pts: ["Your own tools", "Your own permissions", "A human supervising", "Built with Claude Code / Platform"] }].map((c, i) => (
        <div key={i} style={{ position: "absolute", left: c.x, top: 16, width: 456, height: 540, borderRadius: 20, border: `3px solid ${c.c}`, background: "rgba(255,255,255,.04)", padding: "18px 22px" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, color: c.c }}>{c.t}</div>
          {c.pts.map((p, k) => <div key={k} style={{ marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: AM.white, opacity: prg(f, a + 20 + i * 36 + k * 14, a + 34 + i * 36 + k * 14), transform: `translateX(${(1 - prg(f, a + 20 + i * 36 + k * 14, a + 34 + i * 36 + k * 14)) * 50}px)` }}><span style={{ color: c.c }}>✓ </span>{p}</div>)}</div>))}
      <Lab text="SOURCE: claude.com announcement · Help Center (2026-12-11)" c={AM.claude} y={622} /></div>
    <div style={{ position: "absolute", inset: 0, opacity: part2 }}>
      <div style={{ position: "absolute", left: 24, right: 24, top: 10, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AM.dim }}>A TEAM OF PARALLEL CLAUDES WROTE A C COMPILER</div>
      {[["16", "parallel Claudes", roll(16, T13 + 14, T13 + 40)], ["≈2,000", "Claude Code sessions", roll(2000, T13 + 30, T13 + 70)], ["100,000", "lines of Rust", roll(100000, T13 + 50, T13 + 100)]].map(([big, lab, v], i) => (
        <div key={i} style={{ position: "absolute", left: 24 + i * 330, top: 70, width: 316, height: 200, borderRadius: 20, border: `3px solid ${AM.cyan}`, background: "rgba(56,214,245,.07)", padding: "14px 18px", opacity: prg(f, T13 + 10 + i * 16, T13 + 24 + i * 16) }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 58, color: AM.white, lineHeight: 1 }}>{i === 0 ? v : i === 1 ? "≈" + Number(v).toLocaleString("en-US") : Number(v).toLocaleString("en-US")}</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: AM.cyan, marginTop: 8 }}>{lab}</div></div>))}
      <div style={{ position: "absolute", left: 24, top: 296, width: 960, borderRadius: 20, border: `3px solid ${AM.amber}`, background: "rgba(255,180,84,.07)", padding: "14px 22px", opacity: prg(f, T13 + 110, T13 + 126) }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AM.amber }}>REAL LIMITS (per Anthropic)</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 29, color: AM.white, lineHeight: 1.3, marginTop: 6 }}>Not a drop-in replacement for a real compiler · a human designed the tests that kept the agents on track · cost just under $20,000 in API usage</div></div>
      <Lab text="SOURCE: anthropic.com/research/building-c-compiler · Feb 5, 2026" c={AM.cyan} y={622} /></div>
    <div style={{ position: "absolute", inset: 0, opacity: part3 }}>
      {FL.map((s, i) => { const on = ac >= i; return (<React.Fragment key={s}><div style={{ position: "absolute", left: 24 + i * 240, top: 120, width: 204, height: 170, borderRadius: 20, border: `4px solid ${on ? (i === 3 ? AM.green : AM.claude) : AM.line}`, background: on ? "rgba(217,119,87,.14)" : "rgba(255,255,255,.04)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 32, color: AM.white, transform: `scale(${on ? 1 : 0.92})` }}>{s}</div>
        {i < 3 ? <div style={{ position: "absolute", left: 230 + i * 240, top: 184, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: ac > i + 0.3 ? AM.claude : AM.dim }}>→</div> : null}</React.Fragment>); })}
      <div style={{ position: "absolute", left: 24 + 3 * 240 - 20, top: 330, width: 264, whiteSpace: "nowrap", borderRadius: 16, background: AM.green, color: "#101113", fontFamily: SANS, fontWeight: 900, fontSize: 28, textAlign: "center", padding: "8px 0", opacity: prg(f, T14 + 50, T14 + 64) }}>HUMAN CHECKS ✓</div>
      <div style={{ position: "absolute", left: 24, top: 410, width: 940, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: AM.white, opacity: prg(f, T14 + 70, T14 + 86) }}>Agents need <span style={{ color: AM.amber }}>tools</span>, <span style={{ color: AM.amber }}>permissions</span> and <span style={{ color: AM.amber }}>supervision</span>.</div>
      <Lab text="ILLUSTRATIVE LOOP · YOUR TOOLS DECIDE WHAT IS POSSIBLE" c={AM.amber} y={622} /></div></Panel>);
};

/* ---------- hand-off chip (task transfer between tiles) ---------- */
const HANDOFFS: { from: string; to: string; at: number; label: string }[] = [{ from: "E", to: "A", at: LN("l05").ef - 24, label: "REPLIES" }, { from: "R", to: "S", at: LN("l07").ef - 20, label: "TOPICS" }, { from: "S", to: "D", at: LN("l09").ef - 20, label: "PLAN" }];
const Handoff: React.FC<{ f: number }> = ({ f }) => (<>{HANDOFFS.map((h, i) => { const t = prg(f, h.at, h.at + 30); if (t <= 0.01 || t >= 0.995) return null; const a = rectsAt(f, h.from === "A" ? "robot" : h.from), b = rectsAt(f, h.to === "A" ? "robot" : h.to); const x0 = a.x + a.w / 2, y0 = a.y + a.h / 2, x1 = b.x + b.w / 2, y1 = b.y + b.h / 2; const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 60;
  return (<div key={i} style={{ position: "absolute", left: x - 70, top: y - 22, zIndex: 40 }}>
    {[0.06, 0.12, 0.18].map((d, k) => <div key={k} style={{ position: "absolute", left: 70 - (x1 - x0) * d * 0.4, top: 22 - 0, width: 14 - k * 3, height: 14 - k * 3, borderRadius: 8, background: AM.claude, opacity: 0.7 - k * 0.2 }} />)}
    <div style={{ position: "absolute", left: 0, top: 0, background: AM.claude, color: "#101113", fontFamily: SANS, fontWeight: 900, fontSize: 22, borderRadius: 12, padding: "5px 16px", boxShadow: `0 0 22px ${AM.claude}` }}>{h.label} ➜</div></div>); })}</>);

/* ---------- headline / captions / end ---------- */
const Kin: React.FC<{ text: string; a: number; b: number; y: number; size?: number; c?: string }> = ({ text, a, b, y, size = 88, c = AM.white }) => {
  const f = useCurrentFrame(); const o = 1 - prg(f, b - 8, b); if (f < a - 2 || o <= 0.01) return null;
  return (<div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: size, color: c, letterSpacing: 2, opacity: o, zIndex: 60, whiteSpace: "nowrap" }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 1.1, fps: 30, config: { damping: 11, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -75}deg) translateY(${(1 - s) * 36}px)`, opacity: Math.min(1, s * 2) }}>{ch}</span>; })}</div>);
};
const Caps: React.FC<{ f: number }> = ({ f }) => {
  const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("l15").ef + 14) return null;
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 6) * 6; const shown = line.slice(chunk, chunk + 6);
  return <LiveCaptions speaker={w0.who === "A" ? "AGENTOON" : NAMES[w0.who]} color={COL(w0.who)} words={shown.map((w) => w.w)} active={lw - chunk} rect={{ x: 40, y: 1296, w: 1000, h: 176 }} />;
};
const End: React.FC<{ f: number }> = ({ f }) => { const a = LN("l15").ef + 2; const o = prg(f, a, a + 14); if (o <= 0.01) return null;
  return (<div style={{ position: "absolute", inset: 0, background: `rgba(10,10,12,${0.92 * o})`, zIndex: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, textAlign: "center" }}>
    <div style={{ opacity: prg(f, a + 4, a + 18), transform: `scale(${0.8 + 0.2 * prg(f, a + 4, a + 20)})`, fontSize: 96, color: AM.white, letterSpacing: 4 }}>AGENTOON<span style={{ color: AM.cyan }}>.AI</span></div>
    <div style={{ marginTop: 26, fontSize: 60, color: AM.claude, opacity: prg(f, a + 24, a + 38) }}>Follow @agentoon.ai</div>
    <div style={{ marginTop: 18, fontSize: 36, color: AM.dim, letterSpacing: 2, opacity: prg(f, a + 40, a + 54) }}>Real AI Tools • Skills • Automation</div></div>); };

/* ---------- backdrop ---------- */
const Backdrop: React.FC<{ f: number }> = ({ f }) => (<div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 15% 8%, rgba(217,119,87,.22), rgba(16,17,19,0) 46%), radial-gradient(ellipse at 90% 95%, rgba(56,214,245,.16), rgba(16,17,19,0) 50%), ${AM.bg}` }}>
  <div style={{ position: "absolute", left: -200, right: -200, bottom: -80, height: 900, opacity: 0.18, backgroundImage: "linear-gradient(rgba(255,255,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.22) 1px, transparent 1px)", backgroundSize: "90px 90px", transform: `perspective(700px) rotateX(62deg) translateY(${(f * 0.6) % 90}px)`, transformOrigin: "50% 100%" }} /></div>);

export const Ep44: React.FC = () => {
  const f = useCurrentFrame(); const rot = `perspective(2000px) rotateY(${1.4 * Math.sin(f / 95)}deg) rotateX(${0.9 * Math.sin(f / 120 + 1)}deg) scale(${1 + 0.012 * Math.sin(f / 150)})`;
  return (<AbsoluteFill style={{ background: AM.bg }}>
    <Audio src={staticFile("audio/ep44-mix.wav")} />
    <Backdrop f={f} />
    <div style={{ position: "absolute", inset: 0, transform: rot, transformOrigin: "50% 45%" }}>
      <div style={{ position: "absolute", left: 40, top: 92, fontFamily: SANS, fontWeight: 900, fontSize: 32, color: AM.white, letterSpacing: 3, zIndex: 50 }}>AGENTOON<span style={{ color: AM.cyan }}>.AI</span></div>
      <div style={{ position: "absolute", right: 40, top: 96, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: AM.dim, letterSpacing: 1.5, zIndex: 50 }}>TEAM UPDATE MEETING · ILLUSTRATIVE</div>
      <RobotTile f={f} />
      {AGENTS.map((a) => <AgentTile key={a.id} f={f} a={a} />)}
      <OfficialPanel f={f} /><EmailPanel f={f} /><ResearchPanel f={f} /><StrategyPanel f={f} /><EditorPanel f={f} /><TechPanel f={f} />
      <Handoff f={f} />
      <Caps f={f} /><ControlBar y={1500} />
      <Kin text="YOUR NEW AI TEAM" a={14} b={LN("l01").ef + 6} y={232} size={78} c={AM.white} />
      <Kin text="NOT THE SAME THING" a={LN("l03").sf + 4} b={LN("l03").sf + 118} y={228} size={72} c={AM.claude} />
      <Kin text="WHO DOES WHAT" a={LN("l15").sf - 4} b={LN("l15").sf + 90} y={228} size={80} c={AM.cyan} />
      {f > LN("l03").sf + 20 && f < LN("l04").sf ? <div style={{ position: "absolute", left: 40, right: 40, top: 1262, textAlign: "center", zIndex: 55 }}><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 22, color: "#101113", background: AM.amber, borderRadius: 10, padding: "4px 14px", whiteSpace: "nowrap" }}>ILLUSTRATIVE WORKFLOW · NOT A BUILT-IN CLAUDE FEATURE</span></div> : null}
    </div>
    <End f={f} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1776, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "rgba(244,241,234,.72)", zIndex: 90 }}>Illustrative custom multi-agent workflow, not Anthropic's Claude Meetings interface · test data only · Claude mark: official claude.com favicon · Claude Meetings facts: claude.com + Help Center, 2026-12-11 · agent-team facts: anthropic.com/research/building-c-compiler</div>
  </AbsoluteFill>);
};
export const Ep44Cover: React.FC = () => (<AbsoluteFill style={{ background: AM.bg }}>
  <Sequence from={-LN("l03").sf - 60} layout="none"><AbsoluteFill><Backdrop f={0} /><RobotTile f={LN("l03").sf + 60} />{AGENTS.map((a) => <AgentTile key={a.id} f={LN("l03").sf + 60} a={a} />)}</AbsoluteFill></Sequence>
  <div style={{ position: "absolute", left: 40, top: 70, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: AM.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: AM.cyan }}>.AI</span></div>
  <div style={{ position: "absolute", left: 30, right: 30, top: 1260, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: AM.white }}>
    <div style={{ fontSize: 66, color: AM.claude, letterSpacing: 4 }}>YOUR NEXT TEAM MEETING</div><div style={{ fontSize: 100, lineHeight: 1.0, textShadow: `0 0 50px ${AM.cyan}55` }}>COULD BE WITH</div><div style={{ fontSize: 130, lineHeight: 1.0, color: AM.cyan }}>AI AGENTS</div></div>
  <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 17, color: "rgba(244,241,234,.65)" }}>Illustrative custom workflow, not Anthropic's Claude Meetings interface</div></AbsoluteFill>);
