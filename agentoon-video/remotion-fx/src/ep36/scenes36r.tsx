import React from "react";
import { Img, Sequence, staticFile } from "remotion";
import { K, sans, mono, TOOLS } from "./tokens";
import { E, pr, clamp, easeOut, cue, ACC, fmt, Tag, Typed, Rolling, Panel, Rec, Crop, Pill } from "./fx36r";
import DATA from "../../public/data/ep36-data.json";

/** EP36 revision 2. Scene bodies render inside the 1000x700 stage. t = frames since scene start, S = absolute start frame. */
type SP = { t: number; S: number };
const STARS: Record<string, string> = { playwright: DATA.stars.playwright.stars, omniroute: DATA.stars.omniroute.stars, headroom: DATA.stars.headroom.stars, humanizer: DATA.stars.humanizer.stars, marketing: DATA.stars.skills.stars };
const P = (i: number, t: number, children: React.ReactNode) => {
  const T = TOOLS[i]; const acc = (ACC as any)[T.id];
  return <Panel accent={acc} n={T.n} name={T.name} kind={T.kind} stars={STARS[T.id]} logo={T.logo} logoKind={T.logoKind} t={t}>{children}</Panel>;
};
const slide = (t: number, a: number, dx = 80): React.CSSProperties => { const k = easeOut((t - a) / 12); return { opacity: k, transform: `translateX(${(1 - k) * dx}px)` }; };
const both = (t: number, a: number, b: number, dx = 90): React.CSSProperties => { const k = easeOut((t - a) / 12), o = pr(t, b, b + 10); return { opacity: k * (1 - o), transform: `translateX(${(1 - k) * dx - o * 120}px)`, filter: `blur(${o * 8}px)` }; };
const box = (x: number, y: number, w: number, h: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });
const Card: React.FC<{ x: number; y: number; w: number; h: number; c?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, c = K.line, style, children }) => (
  <div style={{ ...box(x, y, w, h), borderRadius: 20, background: "#070d12", border: `2px solid ${c}`, overflow: "hidden", boxShadow: "0 18px 50px rgba(0,0,0,.55)", ...style }}>{children}</div>
);
const GH: React.FC<{ t: number; S: number; src: string; label: string; acc: string; outAt: number }> = ({ t, S, src, label, acc, outAt }) => (
  <div style={{ position: "absolute", inset: 0, ...both(t, 2, outAt, -90) }}>
    <Card x={26} y={22} w={450} h={530} c={`${acc}99`}>
      <Sequence from={S} layout="none"><Rec src={src} w={450} h={530} /></Sequence>
      <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={acc}>{label}</Tag></div>
    </Card>
  </div>
);
const Node: React.FC<{ t: number; x: number; y: number; w: number; h: number; label: string; sub: string; c: string; at: number; glow?: boolean; shake?: boolean }> = ({ t, x, y, w, h, label, sub, c, at, glow, shake }) => {
  const k = easeOut((t - at) / 12); const sk = shake && t > at ? Math.sin(t * 2.2) * 4 * Math.max(0, 1 - (t - at) / 20) : 0;
  return (<div style={{ ...box(x + sk, y + (1 - k) * -40, w, h), opacity: k, borderRadius: 20, background: "#09121a", border: `3px solid ${c}`, boxShadow: glow ? `0 0 60px ${c}66` : `0 0 24px ${c}33`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
    <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, textAlign: "center", lineHeight: 1.05 }}>{label}</div>
    <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: c, textAlign: "center" }}>{sub}</div></div>);
};
const Link: React.FC<{ t: number; x1: number; y1: number; x2: number; y2: number; c: string; at: number; dash?: boolean }> = ({ t, x1, y1, x2, y2, c, at, dash }) => {
  const k = pr(t, at, at + 12);
  return <svg style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }} width={1000} height={614}><line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={c} strokeWidth={5} strokeLinecap="round" strokeDasharray={dash ? "14 12" : undefined} strokeDashoffset={dash ? -t * 1.6 : 0} opacity={0.9} /></svg>;
};
/** looping packet along a line (constant motion) */
const Flow: React.FC<{ t: number; x1: number; y1: number; x2: number; y2: number; a: number; b: number; c: string; every?: number }> = ({ t, x1, y1, x2, y2, a, b, c, every = 26 }) => {
  if (t < a || t > b) return null;
  return (<>{[0, 1, 2].map((i) => { const k = (((t - a) + i * every) % (every * 3)) / (every * 3); const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; return <div key={i} style={{ ...box(x - 9, y - 9, 18, 18), borderRadius: 9, background: c, boxShadow: `0 0 18px ${c}`, opacity: Math.sin(k * Math.PI) }} />; })}</>);
};

/* ---------------- HOOK phase 2 (stage) ---------------- */
export const Hook: React.FC<SP> = ({ t, S }) => {
  const cs = (w: string, n = 0) => cue("h2", w, n) - S;
  const chips = [["PLAYWRIGHT", ACC.playwright, cs("five")], ["OMNIROUTE", ACC.omniroute, cs("tools")], ["HEADROOM", ACC.headroom, cs("that")], ["HUMANIZER", ACC.humanizer, cs("make")], ["MARKETING SKILLS", ACC.marketing, cs("Claude")]] as [string, string, number][];
  const k0 = easeOut((t - 76) / 14);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, opacity: k0, transform: `scale(${0.85 + 0.15 * k0})` }}>
        <div style={{ fontSize: 66, letterSpacing: 3 }}>5 CLAUDE CODE</div>
        <div style={{ fontSize: 128, lineHeight: 0.95, color: K.green, textShadow: `0 0 50px ${K.green}88`, letterSpacing: 2 }}>UPGRADES</div>
      </div>
      <div style={{ ...box(30, 330, 940, 330), display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", alignContent: "flex-start" }}>
        {chips.map(([n, c, at], i) => { const k = easeOut((t - at) / 10); return <div key={n} style={{ opacity: k, transform: `translateY(${(1 - k) * 40}px) scale(${0.8 + 0.2 * k})` }}><Pill color={c} solid style={{ fontSize: 34, padding: "10px 24px" }}>{String(i + 1).padStart(2, "0")} · {n}</Pill></div>; })}
      </div>
      <div style={{ ...box(30, 480, 940, 100), textAlign: "center", fontFamily: mono, fontWeight: 800, fontSize: 24, color: K.mut, letterSpacing: 2, opacity: pr(t, cs("even"), cs("even") + 8) }}>REAL DEMOS · LABELLED TESTS · MEASURED RESULTS</div>
    </div>
  );
};

/* ---------------- 01 PLAYWRIGHT ---------------- */
export const Playwright: React.FC<SP> = ({ t, S }) => {
  const c1 = (w: string, n = 0) => cue("p1", w, n) - S, c2 = (w: string, n = 0) => cue("p2", w, n) - S;
  const acc = ACC.playwright; const cThis = c1("This"), cOpen = c1("open"), cClick = c1("click,"), cCons = c1("console"), cErr = c2("error:"), cLine = c2("line"), cFix = c2("fixed"), cRet = c2("retest");
  const bugT = c2("It"), diffT = cLine - 4, passT = cRet - 2;
  const calls = [["browser_navigate", "http://localhost:4173", K.green, cOpen], ["browser_click", "“Pricing nav button”", K.green, cClick], ["browser_console_messages", "error · 1 TypeError", K.red, cCons]] as [string, string, string, number][];
  const chips = [["BROWSE", cOpen], ["TEST", cClick], ["FIX", cFix]] as [string, number][];
  return P(0, t,
    <div style={{ position: "absolute", inset: 0 }}>
      {/* beat 1: real GitHub + command */}
      <GH t={t} S={S} src="ep36/rec/gh_playwright.mp4" label="REAL GITHUB PAGE · microsoft/playwright-mcp" acc={acc} outAt={88} />
      <div style={{ ...box(500, 40, 480, 330), ...both(t, 10, 88, 60) }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 46, color: K.white, lineHeight: 1.05 }}>GIVE CLAUDE CODE <span style={{ color: acc }}>A BROWSER</span></div>
        <div style={{ marginTop: 24, padding: 18, borderRadius: 16, background: "#02060a", border: `2px solid ${acc}66` }}>
          <Typed text="claude mcp add playwright npx @playwright/mcp@latest" t={t} a={29} b={83} size={25} /></div>
        <div style={{ marginTop: 14 }}><Tag color={K.mut}>README COMMAND</Tag></div>
      </div>
      {/* beat 2: the problem and the connector */}
      <div style={{ position: "absolute", inset: 0, ...both(t, 92, cOpen - 6) }}>
        <Node t={t} x={30} y={150} w={230} h={130} label="CLAUDE CODE" sub="your terminal" c={K.orange} at={94} />
        <Node t={t} x={740} y={150} w={230} h={130} label="REAL BROWSER" sub="pages · clicks · console" c={K.cyan} at={104} />
        <Link t={t} x1={260} y1={215} x2={740} y2={215} c={t >= cThis + 10 ? K.green : K.red} at={110} dash={t < cThis + 10} />
        {t < cThis ? <div style={{ ...box(300, 100, 400, 60), textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.red, opacity: pr(t, 118, 128) * (0.7 + 0.3 * Math.sin(t / 3)) }}>✕ NO LINK BY DEFAULT</div> : null}
        <Node t={t} x={375} y={130} w={250} h={170} label="PLAYWRIGHT MCP" sub="the missing link" c={acc} at={cThis} glow />
        <Flow t={t} x1={260} y1={215} x2={740} y2={215} a={cThis + 12} b={cOpen + 20} c={K.green} />
        <div style={{ ...box(30, 340, 940, 120), textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.white, opacity: pr(t, cThis + 4, cThis + 14) }}>OPEN · CLICK · <span style={{ color: acc }}>READ THE CONSOLE</span></div>
      </div>
      {/* beat 3: real MCP tool calls */}
      <div style={{ ...box(40, 30, 920, 440), ...both(t, cOpen - 4, bugT - 4, 110) }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.mut, letterSpacing: 2, marginBottom: 12 }}>MCP TOOL CALLS · @playwright/mcp 0.0.86</div>
        {calls.map(([n, a, c, at], i) => { const k = easeOut((t - at) / 9); const shake = c === K.red && t > at && t < at + 14 ? Math.sin(t * 2.4) * 6 : 0;
          return (<div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 104, marginBottom: 14, padding: "0 24px", borderRadius: 16, background: "#070d12", border: `2px solid ${c}88`, opacity: k, transform: `translateX(${(1 - k) * 70 + shake}px)`, boxShadow: c === K.red ? `0 0 40px ${K.red}44` : "none" }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 34, color: c }}>{c === K.red ? "✕" : "✓"}</div>
            <div><div style={{ fontFamily: mono, fontWeight: 800, fontSize: 32, color: K.white }}>{n}</div><div style={{ fontFamily: mono, fontSize: 22, color: K.mut, fontWeight: 700 }}>{a}</div></div></div>); })}
        <Tag color={acc}>REAL MCP SESSION · LOCAL TEST APP</Tag>
      </div>
      {/* beats 4-6: bug → one-line fix → retest */}
      <div style={{ ...box(0, 0, 1000, 570), opacity: pr(t, bugT - 4, bugT + 6) }}>
        <Card x={40} y={20} w={292} h={520} c={t >= passT ? K.green : K.red} style={{ boxShadow: `0 0 60px ${(t >= passT ? K.green : K.red)}55` }}>
          {t < passT ? <Sequence from={S + bugT + 8} layout="none"><Rec src="ep36/rec/site_bugged.mp4" w={292} h={520} /></Sequence> : <Sequence from={S + passT} layout="none"><Rec src="ep36/rec/site_fixed.mp4" w={292} h={520} /></Sequence>}
          <div style={{ position: "absolute", left: 10, top: 10 }}><Tag color={t >= passT ? K.green : K.red}>{t >= passT ? "AFTER FIX" : "BEFORE · BUG"}</Tag></div>
        </Card>
        <div style={{ ...box(364, 20, 600, 520), ...both(t, bugT + 6, diffT, 90) }}>
          <Tag color={K.red}>CONSOLE · ERROR</Tag>
          <div style={{ marginTop: 14, padding: 22, borderRadius: 16, background: "#14070a", border: `2px solid ${K.red}`, boxShadow: `0 0 50px ${K.red}33`, transform: `translateX(${t > cErr && t < cErr + 12 ? Math.sin(t * 2.6) * 7 : 0}px)` }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 32, color: K.red, lineHeight: 1.25 }}>TypeError: Cannot read properties of null (reading ‘classList’)</div>
            <div style={{ marginTop: 14, fontFamily: mono, fontSize: 22, color: K.mut, fontWeight: 700 }}>at showPanel · localhost:4173</div></div>
          <div style={{ marginTop: 24, fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.white, opacity: pr(t, c2("one"), c2("one") + 8) }}>ONE WRONG <span style={{ color: K.red }}>ID</span></div>
        </div>
        <div style={{ ...box(364, 20, 600, 520), ...both(t, diffT, passT - 2, 90) }}>
          <Tag color={K.amber}>THE FIX · 1 LINE</Tag>
          <div style={{ marginTop: 14, borderRadius: 16, overflow: "hidden", border: `2px solid ${K.line}`, fontFamily: mono, fontWeight: 800, fontSize: 24 }}>
            <div style={{ padding: "18px", background: "#2a0c10", color: "#ff9aa2" }}>- &lt;section id="panel-pricing<span style={{ background: K.red, color: "#000" }}>-plan</span>"</div>
            <div style={{ padding: "18px", background: "#0b2a18", color: "#8dffbd" }}>+ &lt;section id="panel-pricing"</div></div>
        </div>
        <div style={{ ...box(364, 20, 600, 520), opacity: pr(t, passT, passT + 6), transform: `translateX(${(1 - pr(t, passT, passT + 8)) * 70}px)` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 84, color: K.green, lineHeight: 0.95, textShadow: `0 0 40px ${K.green}77` }}>RETEST<br />PASSED</div>
          <div style={{ marginTop: 26, display: "flex", gap: 14, flexWrap: "wrap" }}><Pill color={K.green}>0 console errors</Pill><Pill color={K.green}>Pricing panel opens</Pill></div>
          <div style={{ marginTop: 22 }}><Tag color={K.mut}>LOCAL TEST APP · REAL RE-RUN</Tag></div></div>
      </div>
      <div style={{ ...box(26, 566, 948, 44), display: "flex", gap: 14, alignItems: "center", opacity: pr(t, cOpen - 8, cOpen) }}>
        {chips.map(([c, at], i) => { const on = t >= at; return (<React.Fragment key={c}>
          <div style={{ padding: "2px 20px", borderRadius: 10, fontFamily: sans, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: on ? "#05080b" : K.mut, background: on ? acc : "transparent", border: `2px solid ${on ? acc : K.line}`, transform: `scale(${on ? 1 + 0.12 * Math.max(0, 1 - (t - at) / 8) : 1})` }}>{c}</div>
          {i < 2 ? <div style={{ color: K.mut, fontFamily: mono, fontSize: 26 }}>→</div> : null}</React.Fragment>); })}
      </div>
    </div>);
};

/* ---------------- 02 OMNIROUTE ---------------- */
export const OmniRoute: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.omniroute; const c1 = (w: string, n = 0) => cue("o1", w, n) - S, c2 = (w: string, n = 0) => cue("o2", w, n) - S;
  const cLimit = c1("limit,"), cStops = c1("stops."), cGate = c1("OmniRoute", 1), cFb = c1("fallbacks."), cHit = c2("hit"), cAns = c2("answered."), cCost = c2("costs");
  const aFail = t >= cLimit; const bOk = t >= cAns - 18;
  const CL = { x: 28, w: 210 }, PA = { x: 770, y: 40 }, PB = { x: 770, y: 250 }, PC = { x: 770, y: 460 };
  const diag = pr(t, 26, 34) * (1 - pr(t, c2("In") - 6, c2("In") + 4));
  const dashIn = t >= c2("In") - 4;
  return P(1, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <GH t={t} S={S} src="ep36/rec/gh_omniroute.mp4" label="REAL GITHUB PAGE · omniroute" acc={acc} outAt={66} />
      <div style={{ ...box(500, 90, 480, 300), ...both(t, 8, 66, 60) }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: K.white, lineHeight: 1.02 }}>ONE ENDPOINT.<br /><span style={{ color: acc }}>MANY PROVIDERS.</span></div>
        <div style={{ marginTop: 22 }}><Tag color={K.mut}>v3.8.55 · LOCAL DASHBOARD :20128</Tag></div></div>
      <div style={{ position: "absolute", inset: 0, opacity: diag }}>
        <Node t={t} x={CL.x} y={235} w={CL.w} h={130} label="CLAUDE CODE" sub={t >= cStops ? "✕ STOPPED" : "your terminal"} c={t >= cStops ? K.red : K.orange} at={28} shake={t >= cStops && t < cStops + 22} />
        <Node t={t} x={PA.x} y={PA.y} w={200} h={110} label="PROVIDER A" sub={aFail ? "429 · LIMIT HIT" : "primary"} c={aFail ? K.red : K.cyan} at={36} shake={t >= cLimit && t < cLimit + 20} />
        {t < cGate ? <>
          <Link t={t} x1={CL.x + CL.w} y1={300} x2={PA.x} y2={PA.y + 55} c={aFail ? K.red : K.mut} at={40} />
          <Flow t={t} x1={CL.x + CL.w} y1={300} x2={PA.x} y2={PA.y + 55} a={44} b={cLimit} c={K.orange} />
          {t >= cStops ? <div style={{ ...box(300, 400, 400, 80), textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.red, opacity: pr(t, cStops, cStops + 8) }}>THE AGENT STOPS</div> : null}
        </> : <>
          <Node t={t} x={370} y={205} w={260} h={190} label="OMNIROUTE" sub="localhost:20128/v1" c={acc} at={cGate} glow />
          <Link t={t} x1={CL.x + CL.w} y1={300} x2={370} y2={300} c={acc} at={cGate + 4} />
          <Node t={t} x={PB.x} y={PB.y} w={200} h={110} label="PROVIDER B" sub="fallback" c={K.cyan} at={cGate + 10} />
          <Node t={t} x={PC.x} y={PC.y} w={200} h={110} label="PROVIDER C" sub="fallback" c={K.cyan} at={cGate + 18} />
          <Link t={t} x1={630} y1={300} x2={PA.x} y2={PA.y + 55} c={K.red} at={cGate + 6} dash />
          <Link t={t} x1={630} y1={300} x2={PB.x} y2={PB.y + 55} c={acc} at={cGate + 14} />
          <Link t={t} x1={630} y1={300} x2={PC.x} y2={PC.y + 55} c={acc} at={cGate + 22} dash />
          <Flow t={t} x1={CL.x + CL.w} y1={300} x2={370} y2={300} a={cGate + 10} b={c2("In") - 4} c={K.orange} />
          <Flow t={t} x1={630} y1={300} x2={PB.x} y2={PB.y + 55} a={cGate + 18} b={c2("In") - 4} c={K.green} />
          {t >= cFb ? <div style={{ ...box(270, 520, 460, 54), textAlign: "center", opacity: pr(t, cFb, cFb + 8) }}><Pill color={acc}>FALLBACKS · priority strategy</Pill></div> : null}
        </>}
      </div>
      {dashIn ? (<div style={{ position: "absolute", inset: 0, ...slide(t, c2("In") - 4, 120) }}>
        <Card x={40} y={14} w={920} h={338} c={`${acc}88`}>
          <Crop src="ep36/cap/omni_logs.png" iw={1920} ih={1350} x={430} y={870} w={1100} h={410} outW={920} />
          <div style={{ position: "absolute", left: 12, top: 12 }}><Tag color={acc}>REAL OMNIROUTE REQUEST LOGS</Tag></div>
          <div style={{ ...box(6, 168, 908, 74), border: `4px solid ${K.red}`, borderRadius: 12, opacity: pr(t, cHit - 14, cHit - 6) * (0.7 + 0.3 * Math.sin(t / 4)) }} />
          <div style={{ ...box(6, 88, 908, 72), border: `4px solid ${K.green}`, borderRadius: 12, opacity: pr(t, cAns - 14, cAns - 6) * (0.7 + 0.3 * Math.sin(t / 4)) }} />
        </Card>
        <div style={{ ...box(40, 372, 920, 232), display: "flex", flexDirection: "column", gap: 12 }}>
          {[[cHit - 8, `Provider A → ${DATA.omni.status_a}`, "limit hit (mock)", K.red], [cAns - 16, "Provider B → 200", "answered", K.green]].map(([at, a, b, c], i) => (
            <div key={i} style={{ opacity: pr(t, at as number, (at as number) + 8), transform: `translateX(${(1 - pr(t, at as number, (at as number) + 10)) * 60}px)`, display: "flex", alignItems: "center", gap: 18, padding: "10px 22px", borderRadius: 14, border: `2px solid ${c}`, background: "#070d12" }}>
              <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 34, color: c as string }}>{a as string}</div><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 28, color: K.white }}>{b as string}</div></div>))}
          <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: pr(t, cAns, cAns + 8) }}><Tag color={acc}>x-omniroute-fallback-attempts: {DATA.omni.fallback_attempts}</Tag><Tag color={K.mut}>CONTROLLED TEST · LOCAL MOCK PROVIDERS</Tag></div>
          <div style={{ opacity: pr(t, cCost, cCost + 8), fontFamily: sans, fontWeight: 900, fontSize: 36, color: K.amber, transform: `scale(${1 + 0.04 * Math.sin(t / 3)})`, transformOrigin: "0 50%" }}>⚠ Provider costs still apply.</div>
        </div>
      </div>) : null}
    </div>);
};

/* ---------------- 03 HEADROOM ---------------- */
const LOGL = ["GET /api/session 200 14ms", "WARN retry token refresh", "INFO worker 3 heartbeat", "DEBUG cache miss key=u:4412", "INFO GET /health 200", "WARN slow query 412ms", "INFO worker 1 heartbeat", "DEBUG cache miss key=u:2210", "INFO POST /v1/chat 200", "WARN retry upstream 502", "INFO worker 2 heartbeat", "DEBUG pool size=18"];
export const Headroom: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.headroom; const R = DATA.headroom.results; const c1 = (w: string, n = 0) => cue("r1", w, n) - S, c2 = (w: string, n = 0) => cue("r2", w, n) - S;
  const cWin = c1("window."), cComp = c1("compresses"), cTw = c2("twenty-two"), cShr = c2("shrink"), cFatal = c2("fatal"), cKept = c2("kept."), cFile = c2("file"), cNpm = c2("npm");
  const tokens = t < cShr ? 22189 * E((t - cTw) / 28) : 22189 - (22189 - 252) * E((t - cShr) / 30);
  const fill = t < cShr ? E((t - cTw) / 28) : 1 - (1 - 252 / 22189) * E((t - cShr) / 30);
  const comp = t >= cShr + 30;
  const rows: [string, number, number, string][] = [["SERVER LOG", 98.9, cShr + 34, "FATAL ✓ kept"], ["FILE LIST (JSON)", 42.4, cFile + 2, ""], ["npm ls TREE", 0, cNpm + 2, "nothing to cut"]];
  const pb = (t >= 0 && t < 90) ? E((t - 6) / 70) : 1;
  return P(2, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, ...both(t, 0, 90, -60) }}>
        <Card x={26} y={22} w={450} h={530} c={`${acc}99`} style={{ opacity: 1 - pr(t, 60, 72) }}>
          <Sequence from={S} layout="none"><Rec src="ep36/rec/gh_headroom.mp4" w={450} h={530} /></Sequence>
          <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={acc}>REAL GITHUB PAGE · headroom</Tag></div></Card>
        <div style={{ ...box(500, 30, 480, 540), opacity: pr(t, 38, 48) }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 46, color: K.white, lineHeight: 1.05 }}>LONG LOGS<br /><span style={{ color: K.red }}>EAT YOUR CONTEXT</span></div>
          <div style={{ marginTop: 22, height: 54, borderRadius: 14, border: `2px solid ${K.line}`, background: "#070d12", overflow: "hidden" }}><div style={{ width: `${pb * 100}%`, height: "100%", background: `linear-gradient(90deg, ${K.amber}, ${K.red})`, boxShadow: `0 0 30px ${K.red}` }} /></div>
          <div style={{ marginTop: 10, fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.red, opacity: pr(t, cWin - 8, cWin) }}>CONTEXT WINDOW FULL</div>
          <div style={{ marginTop: 14, height: 250, overflow: "hidden", borderRadius: 12, background: "#02060a", border: `1.5px solid ${K.line}`, padding: 12 }}>
            {LOGL.map((l, i) => <div key={i} style={{ fontFamily: mono, fontSize: 17, fontWeight: 700, color: l.startsWith("WARN") ? K.amber : K.mut, whiteSpace: "nowrap", transform: `translateY(${-((t * 2.2) % 300)}px)`, marginBottom: 4 }}>{l}</div>)}
          </div></div>
      </div>
      {/* beat 2: funnel */}
      <div style={{ position: "absolute", inset: 0, ...both(t, cComp - 6, cTw - 10, 80) }}>
        {[["LOGS", c1("logs")], ["TOOL OUTPUT", c1("tool")]].map(([l, at], i) => <div key={l as string} style={{ ...box(30, 60 + i * 120, 230, 90), ...slide(t, (at as number) - 8, -60), borderRadius: 16, border: `2px solid ${K.mut}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontWeight: 800, fontSize: 28, color: K.white, background: "#0a1218" }}>{l as string}</div>)}
        <Node t={t} x={390} y={60} w={240} h={210} label="HEADROOM" sub="compress first" c={acc} at={cComp} glow />
        <Node t={t} x={760} y={90} w={210} h={150} label="MODEL" sub="reads less" c={K.cyan} at={c1("model") - 8} />
        <Link t={t} x1={260} y1={105} x2={390} y2={140} c={K.mut} at={cComp + 4} /><Link t={t} x1={260} y1={225} x2={390} y2={190} c={K.mut} at={cComp + 8} /><Link t={t} x1={630} y1={165} x2={760} y2={165} c={acc} at={c1("before") - 4} />
        <Flow t={t} x1={260} y1={105} x2={390} y2={140} a={cComp + 8} b={cTw} c={K.red} every={20} /><Flow t={t} x1={630} y1={165} x2={760} y2={165} a={c1("before")} b={cTw} c={K.green} every={20} />
        <div style={{ ...box(30, 330, 940, 130), padding: 18, borderRadius: 16, background: "#02060a", border: `2px solid ${acc}66`, opacity: pr(t, cComp + 8, cComp + 16) }}>
          <Typed text="pip install headroom-ai" t={t} a={cComp + 20} b={cComp + 60} size={34} /><div style={{ marginTop: 12 }}><Tag color={K.mut}>README COMMAND</Tag></div></div>
      </div>
      {/* beats 3-5: measured numbers */}
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, cTw - 12, cTw - 2) }}>
        <div style={{ ...box(36, 12, 928, 62), display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.mut, letterSpacing: 2 }}>CONTEXT WINDOW · TOKENS</div>
          <div style={{ marginLeft: "auto" }}><Rolling v={tokens} size={74} color={comp ? K.green : t < cShr ? K.red : K.amber} /></div></div>
        <div style={{ ...box(36, 92, 928, 50), borderRadius: 14, border: `2px solid ${K.line}`, background: "#070d12", overflow: "hidden" }}>
          <div style={{ width: `${Math.max(0.6, fill * 100)}%`, height: "100%", background: comp ? K.green : `linear-gradient(90deg, ${K.amber}, ${K.red})`, boxShadow: `0 0 30px ${comp ? K.green : K.red}`, borderRadius: 12 }} /></div>
        <div style={{ ...box(36, 148, 928, 28), fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.mut }}>{comp ? "after Headroom: 252 tokens" : "raw server log: 22,189 tokens (77,522 characters)"}</div>
        {rows.map(([l, pct, at, note], i) => { const k = easeOut((t - at) / 12); const fk = pr(t, at, at + 24); return (
          <div key={l} style={{ ...box(36, 190 + i * 128, 928, 112), borderRadius: 18, border: `2px solid ${i === 2 ? K.mut : acc}88`, background: "#070d12", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, padding: "12px 22px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white }}>{l}</div>
              {note ? <Pill color={i === 2 ? K.mut : acc} style={{ fontSize: 20, padding: "2px 12px" }}>{note}</Pill> : null}
              <div style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 900, fontSize: 52, color: i === 2 ? K.mut : acc, fontVariantNumeric: "tabular-nums" }}>{(pct * fk).toFixed(1)}%</div></div>
            <div style={{ height: 16, borderRadius: 8, background: "#0e1a22", marginTop: 4, overflow: "hidden" }}><div style={{ width: `${pct * fk}%`, height: "100%", background: acc, boxShadow: `0 0 16px ${acc}` }} /></div>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 17, color: K.mut, marginTop: 4 }}>{R[i].tokens_before.toLocaleString("en-US")} → {R[i].tokens_after.toLocaleString("en-US")} tokens</div></div>); })}
        <div style={{ ...box(36, 190, 928, 370), borderRadius: 18, background: "#02060a", border: `2px solid ${K.line}`, overflow: "hidden", opacity: pr(t, cTw - 12, cTw - 2) * (1 - pr(t, cShr + 30, cShr + 36)), padding: 14 }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: K.mut, letterSpacing: 2, marginBottom: 8 }}>RAW SERVER LOG · GENERATED FOR THE DEMO · 1 PLANTED FATAL LINE</div>
          {Array.from({ length: 16 }).map((_, i) => { const idx = Math.floor(t * 0.9) + i; const fatal = i === 8; const txt = fatal ? "2026-12-07T10:10:11Z FATAL worker-3 auth-service: JWT secret missing (AUTH_SECRET unset)" : LOGL[(((idx * 7) % LOGL.length) + LOGL.length) % LOGL.length]; return <div key={i} style={{ fontFamily: mono, fontSize: 19, fontWeight: 700, whiteSpace: "nowrap", marginBottom: 6, padding: "2px 6px", borderRadius: 6, color: fatal ? "#fff" : txt.startsWith("WARN") ? K.amber : K.mut, background: fatal ? `rgba(255,75,75,${0.35 + 0.25 * Math.sin(t / 4)})` : "transparent", opacity: fatal ? pr(t, cFatal - 4, cFatal + 2) * 0 + 1 : 0.9 }}>{txt}</div>; })}
        </div>
        <div style={{ ...box(36, 580, 928, 28), opacity: pr(t, cKept, cKept + 8) }}><Tag color={K.mut}>DEMO · NOT GUARANTEED SAVINGS · headroom-ai 0.45.0 offline</Tag></div>
        <div style={{ ...box(560, 196, 400, 60), opacity: pr(t, cFatal, cFatal + 8) * (1 - pr(t, cFile - 4, cFile + 4)) }} />
      </div>
    </div>);
};

/* ---------------- 04 HUMANIZER ---------------- */
const PATTERNS = ["Not X but Y", "Forced triads", "Dashes as the connector", "Stock AI words", "One-line closers", "Bold as decoration", "Inflated significance", "Chatbot residue"];
export const Humanizer: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.humanizer; const c1 = (w: string, n = 0) => cue("u1", w, n) - S, c2 = (w: string, n = 0) => cue("u2", w, n) - S;
  const cSt = c1("staged"), cFo = c1("forced"), cSw = c1("stock"), c26 = c1("twenty-six"), cRun = c2("/humanizer,"), cRew = c2("rewrite"), cBet = c2("better."), cUnd = c2("undetectable.");
  const Hl: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => { const k = pr(t, at, at + 8); return <span style={{ background: `rgba(255,75,75,${0.3 * k})`, textDecoration: k > 0.5 ? "line-through" : "none", textDecorationColor: K.red, textDecorationThickness: 3, color: k > 0.5 ? "#ff9aa2" : K.white, padding: "0 2px", borderRadius: 4 }}>{children}</span>; };
  const showAfter = t >= cRew - 2;
  return P(3, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <GH t={t} S={S} src="ep36/rec/gh_humanizer.mp4" label="REAL GITHUB PAGE · blader/humanizer" acc={acc} outAt={64} />
      <div style={{ ...box(500, 60, 480, 480), ...both(t, 8, 64, 60) }}>
        <Pill color={acc} solid>AGENT SKILL</Pill>
        <div style={{ marginTop: 24, fontFamily: sans, fontWeight: 900, fontSize: 52, color: K.white, lineHeight: 1.04 }}>AI WRITING<br /><span style={{ color: acc }}>HAS TELLS</span></div>
        <div style={{ marginTop: 22 }}><Tag color={K.mut}>SKILL.md v4.0.0 · MIT · built on Wikipedia’s AI-writing signs</Tag></div></div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, 62, 74) }}>
        <div style={{ ...box(30, 14, 940, 74), borderRadius: 14, background: "#02060a", border: `2px solid ${acc}88`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 20 }}>
          {t >= cRun - 4 ? <Typed text="/humanizer" t={t} a={cRun - 2} b={cRun + 28} size={34} prompt="›" /> : <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 26, color: K.mut }}>SAMPLE TEXT · AI-SOUNDING</div>}
          <div style={{ marginLeft: "auto" }}><Tag color={K.mut}>REWRITE FOLLOWING SKILL.md</Tag></div></div>
        <div style={{ ...box(30, 102, 940, 240), padding: "14px 22px", borderRadius: 18, border: `2px solid ${K.red}88`, background: "#12080b", transform: `translateY(${(1 - pr(t, 62, 76)) * 30}px)` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.red, letterSpacing: 2, marginBottom: 6 }}>BEFORE · AI TELLS MARKED</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 25, color: K.white, lineHeight: 1.32 }}>
            Pocket Notes <Hl at={cSt}>isn’t just a notes app — it’s a game-changer</Hl> for your workflow. Whether you’re <Hl at={cFo}>a student, a freelancer, or a founder</Hl>, it <Hl at={cSw}>seamlessly empowers</Hl> you to capture ideas and <Hl at={cSw + 14}>unlock your full potential</Hl>. <Hl at={c1("words.")}>In today’s fast-paced world, that’s what really matters.</Hl></div></div>
        {!showAfter ? (
          <div style={{ ...box(30, 360, 940, 240), opacity: pr(t, c26 - 14, c26 - 4) * (1 - pr(t, cRew - 8, cRew - 2)) }}>
            <div style={{ ...box(0, 0, 330, 240), textAlign: "center" }}>
              <div style={{ transform: `scale(${1 + 0.1 * Math.max(0, 1 - (t - c26 - 10) / 10)})` }}><Rolling v={26 * E((t - c26 + 6) / 24)} size={200} color={acc} style={{ textShadow: `0 0 50px ${acc}77` }} /></div>
              <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 38, color: K.white, letterSpacing: 4 }}>PATTERNS</div></div>
            <div style={{ ...box(350, 4, 590, 236), display: "flex", flexWrap: "wrap", gap: 10, alignContent: "flex-start" }}>
              {PATTERNS.map((p, i) => { const k = easeOut((t - (c26 + i * 5)) / 9); return <div key={p} style={{ opacity: k, transform: `scale(${0.7 + 0.3 * k})` }}><Pill color={acc} style={{ fontSize: 25 }}>{p}</Pill></div>; })}
              <div style={{ opacity: pr(t, c26 + 50, c26 + 58), fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white, marginTop: 6 }}>+ 18 more</div></div></div>
        ) : (
          <div style={{ ...box(30, 360, 940, 190), padding: "14px 22px", borderRadius: 18, border: `2px solid ${K.green}`, background: "#071a10", boxShadow: `0 0 ${30 + 30 * pr(t, cBet - 4, cBet + 6)}px ${K.green}55`, opacity: pr(t, cRew - 2, cRew + 8), transform: `translateY(${(1 - pr(t, cRew - 2, cRew + 10)) * 40}px)` }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.green, letterSpacing: 2, marginBottom: 6 }}>AFTER · READS BETTER</div>
            <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 29, color: K.white, lineHeight: 1.32 }}>Pocket Notes saves a note in one tap and finds it again when you type a word from it. It works offline and exports in one tap.</div></div>
        )}
        <div style={{ ...box(30, 566, 940, 44), display: "flex", gap: 14 }}>
          <div style={{ opacity: pr(t, cUnd - 4, cUnd + 4) }}><Pill color={K.amber} style={{ fontSize: 22, padding: "2px 16px" }}>NOT A DETECTOR-BYPASS TOOL</Pill></div>
          <div style={{ opacity: pr(t, cBet, cBet + 8) }}><Pill color={K.green} style={{ fontSize: 22, padding: "2px 16px" }}>CLEARER, MORE NATURAL WRITING</Pill></div></div>
      </div>
    </div>);
};

/* ---------------- 05 MARKETING SKILLS ---------------- */
const SK = DATA.skills as string[];
const LIGHT: Record<string, string[]> = { SEO: ["seo-audit", "ai-seo", "programmatic-seo", "schema"], COPYWRITING: ["copywriting", "copy-editing"], CONVERSION: ["cro", "signup", "popups", "paywalls"], EMAIL: ["emails", "cold-email"] };
export const Marketing: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.marketing; const c1 = (w: string, n = 0) => cue("m1", w, n) - S, c2 = (w: string, n = 0) => cue("m2", w, n) - S;
  const c53 = c1("Fifty-three");
  const keys: [string, number][] = [["SEO", c1("SEO,")], ["COPYWRITING", c1("copywriting,")], ["CONVERSION", c1("conversion")], ["EMAIL", c1("email.")]];
  const lit = new Map<string, string>(); keys.forEach(([k, at]) => { if (t >= at) LIGHT[k].forEach((s) => lit.set(s, k)); });
  const cLand = c2("landing"), cSEO = c2("SEO"), cSev = c2("seven"), cAll = c2("all"), cHead = c2("headline"), cMail = c2("welcome");
  const score = t < cAll ? 7 : 7 + 6 * E((t - cAll) / 22);
  const B = DATA.seo.before.checks as { c: string; p: boolean }[];
  const gridOut = pr(t, cLand - 10, cLand);
  return P(4, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <GH t={t} S={S} src="ep36/rec/gh_skills.mp4" label="REAL GITHUB PAGE · marketingskills" acc={acc} outAt={60} />
      <div style={{ ...box(500, 70, 480, 440), ...both(t, 8, 60, 60) }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 50, color: K.white, lineHeight: 1.05 }}>A SKILLS PACK<br /><span style={{ color: acc }}>FOR GROWTH</span></div>
        <div style={{ marginTop: 22, padding: "12px 16px", borderRadius: 14, background: "#02060a", border: `2px solid ${acc}66` }}><Typed text="npx skills add coreyhaines31/marketingskills" t={t} a={14} b={58} size={19} /></div>
        <div style={{ marginTop: 12 }}><Tag color={K.mut}>README COMMAND</Tag></div></div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, 56, 66) * (1 - gridOut), pointerEvents: "none" }}>
        <div style={{ ...box(30, 8, 560, 120) }}><Rolling v={53 * E((t - c53 + 4) / 24)} size={110} color={acc} style={{ textShadow: `0 0 40px ${acc}77` }} /><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, marginLeft: 14 }}>SKILLS</span></div>
        <div style={{ ...box(24, 138, 760, 470), display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {SK.map((s, i) => { const at = 58 + i * 1.1; const k = easeOut((t - at) / 8); const l = lit.get(s); return (
            <div key={s} style={{ height: 36, borderRadius: 9, border: `1.5px solid ${l ? acc : K.line}`, background: l ? acc : "#09121a", color: l ? "#1a0a05" : K.mut, fontFamily: mono, fontWeight: 800, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", whiteSpace: "nowrap", padding: "0 4px", opacity: k, transform: `scale(${0.6 + 0.4 * k}) ${l ? "scale(1.08)" : ""}`, boxShadow: l ? `0 0 22px ${acc}88` : "none" }}>{s}</div>); })}</div>
        <div style={{ ...box(800, 150, 180, 460), display: "flex", flexDirection: "column", gap: 12 }}>
          {keys.map(([k, at]) => (<div key={k} style={{ opacity: pr(t, at, at + 6), transform: `translateX(${(1 - pr(t, at, at + 10)) * 40}px)` }}><Pill color={acc} solid style={{ fontSize: 19, padding: "6px 12px" }}>{k}</Pill></div>))}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, cLand - 4, cLand + 6) }}>
        <div style={{ ...box(30, 20, 262, 524), transform: `translateX(${(1 - pr(t, cLand - 4, cLand + 8)) * -60}px)` }}>
          <Card x={0} y={0} w={262} h={466} c={K.red}><Img src={staticFile("ep36/cap/mk_before.png")} style={{ width: 262, height: 466, objectFit: "cover" }} /><div style={{ position: "absolute", left: 8, top: 8 }}><Tag color={K.red}>BEFORE</Tag></div></Card>
          <div style={{ marginTop: 8, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.mut }}>generic headline</div></div>
        <div style={{ ...box(306, 20, 262, 524), opacity: pr(t, cAll - 8, cAll + 6), transform: `translateX(${(1 - pr(t, cAll - 8, cAll + 8)) * 80}px)` }}>
          <Card x={0} y={0} w={262} h={466} c={K.green} style={{ boxShadow: `0 0 50px ${K.green}55` }}><Img src={staticFile("ep36/cap/mk_after.png")} style={{ width: 262, height: 466, objectFit: "cover" }} /><div style={{ position: "absolute", left: 8, top: 8 }}><Tag color={K.green}>AFTER</Tag></div>
            <div style={{ position: "absolute", left: 10, top: 112, width: 242, height: 130, border: `4px solid ${acc}`, borderRadius: 10, opacity: pr(t, cHead - 4, cHead + 4) * (0.65 + 0.35 * Math.sin(t / 3)) }} /></Card>
          <div style={{ marginTop: 8, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.green }}>sharper headline + CTA</div></div>
        <div style={{ ...box(590, 14, 390, 290), opacity: pr(t, cSEO - 4, cSEO + 6), transform: `translateX(${(1 - pr(t, cSEO - 4, cSEO + 8)) * 70}px)` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.mut, letterSpacing: 2 }}>SEO CHECK · 13 AUTOMATED CHECKS</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 130, lineHeight: 1, color: score >= 13 ? K.green : t >= cSev ? K.amber : K.white, textShadow: score >= 13 ? `0 0 40px ${K.green}88` : "none", fontVariantNumeric: "tabular-nums" }}>{Math.round(score)}<span style={{ fontSize: 66, color: K.mut }}>/13</span></div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", width: 380 }}>{B.map((c, i) => { const done = c.p || t >= cAll + (i % 7) * 3; return <div key={i} style={{ width: 28, height: 28, borderRadius: 7, background: done ? K.green : K.red, opacity: 0.9, boxShadow: `0 0 10px ${done ? K.green : K.red}66` }} />; })}</div></div>
        <div style={{ ...box(590, 316, 390, 258), padding: "16px 20px", borderRadius: 18, background: "#fff", color: "#111", boxShadow: `0 0 50px ${acc}55`, opacity: pr(t, cMail - 4, cMail + 6), transform: `translateY(${(1 - pr(t, cMail - 4, cMail + 8)) * 60}px) rotate(${(1 - pr(t, cMail - 4, cMail + 8)) * 4}deg)` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 14, color: "#888", letterSpacing: 1 }}>WELCOME EMAIL · DRAFT</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 26, marginTop: 6, lineHeight: 1.1 }}>Your first note takes one tap</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 17, color: "#444", marginTop: 8 }}>Open Pocket Notes, type a thought, find it later by typing a word.</div>
          <div style={{ marginTop: 12, display: "inline-block", padding: "8px 18px", borderRadius: 10, background: acc, color: "#1a0a05", fontFamily: sans, fontWeight: 900, fontSize: 19 }}>Capture your first note</div></div>
        <div style={{ ...box(30, 566, 940, 34) }}><Tag color={K.mut}>LOCAL TEST SITE · CLAUDE FOLLOWING SKILL.md GUIDANCE · NOT A CUSTOMER RESULT</Tag></div>
      </div>
    </div>);
};

/* ---------------- RECAP ---------------- */
const ROWS = ["Browser access · test · fix", "Model routing + fallbacks", "Less context waste", "Clearer, more natural writing", "SEO · copywriting · growth"];
export const Recap: React.FC<SP> = ({ t, S }) => {
  const cSave = cue("c1", "Save") - S, cFol = cue("c1", "follow") - S;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...box(20, 8, 960, 60), textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 50, color: K.white, letterSpacing: 3 }}>5 TOOLS · <span style={{ color: K.green }}>5 UPGRADES</span></div>
      {TOOLS.map((T, i) => { const at = 4 + i * 9; const k = easeOut((t - at) / 11); const acc = (ACC as any)[T.id]; return (
        <div key={T.id} style={{ ...box(30, 82 + i * 98, 940, 86), display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 18, border: `2.5px solid ${acc}`, background: `linear-gradient(90deg, ${acc}22, #070d12 60%)`, opacity: k, transform: `translateX(${(1 - k) * 120}px)`, boxShadow: `0 0 30px ${acc}33` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: acc, width: 62 }}>{String(T.n).padStart(2, "0")}</div>
          <div style={{ width: 54, height: 54, borderRadius: T.logoKind === "author" ? 27 : 12, background: "#fff", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(T.logo)} style={{ width: "84%", height: "84%", objectFit: "contain" }} /></div>
          <div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 32, color: K.white, letterSpacing: 1.5 }}>{T.name}</div><div style={{ fontFamily: sans, fontWeight: 700, fontSize: 22, color: K.mut }}>{ROWS[i]}</div></div>
          <div style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.green, transform: `scale(${1 + 0.3 * Math.max(0, 1 - (t - at - 12) / 8)})` }}>✓</div></div>); })}
      <div style={{ ...box(30, 580, 940, 80), display: "flex", gap: 20, justifyContent: "center" }}>
        <div style={{ opacity: pr(t, cSave - 4, cSave + 4), transform: `scale(${1 + 0.08 * Math.sin(t / 4)})` }}><Pill color={K.green} solid style={{ fontSize: 34 }}>SAVE THIS VIDEO</Pill></div>
        <div style={{ opacity: pr(t, cFol - 4, cFol + 4), transform: `scale(${1 + 0.08 * Math.sin(t / 4)})` }}><Pill color={K.orange} solid style={{ fontSize: 34 }}>FOLLOW @AGENTOON.AI</Pill></div></div>
    </div>);
};
export { fmt, clamp };
