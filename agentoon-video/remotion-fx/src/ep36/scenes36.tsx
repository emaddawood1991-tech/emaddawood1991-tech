import React from "react";
import { Img, Sequence, staticFile } from "remotion";
import { K, sans, mono, TOOLS } from "./tokens";
import { E, pr, clamp, easeOut, cue, LN, ACC, fmt, Tag, Typed, Rolling, Panel, Rec, Crop, Pill } from "./fx36";
import DATA from "../../public/data/ep36-data.json";

/** All scene bodies render inside the 1000x700 stage. `t` = frames since the scene started, `S` = absolute start frame. */
type SP = { t: number; S: number };
const rel = (S: number, id: string, w: string, n = 0) => cue(id, w, n) - S;
const STARS: Record<string, string> = { playwright: DATA.stars.playwright.stars, omniroute: DATA.stars.omniroute.stars, headroom: DATA.stars.headroom.stars, humanizer: DATA.stars.humanizer.stars, marketing: DATA.stars.skills.stars };
const P = (i: number, t: number, children: React.ReactNode) => {
  const T = TOOLS[i]; const acc = (ACC as any)[T.id];
  return <Panel accent={acc} n={T.n} name={T.name} kind={T.kind} stars={STARS[T.id]} logo={T.logo} logoKind={T.logoKind} t={t}>{children}</Panel>;
};
const slide = (t: number, a: number, dx = 80) => { const k = easeOut((t - a) / 14); return { opacity: k, transform: `translateX(${(1 - k) * dx}px)` } as React.CSSProperties; };
const out = (t: number, a: number, dx = -120) => { const k = pr(t, a, a + 12); return { opacity: 1 - k, transform: `translateX(${k * dx}px)`, filter: `blur(${k * 8}px)` } as React.CSSProperties; };
const both = (t: number, a: number, b: number, dx = 90) => { const k = easeOut((t - a) / 14), o = pr(t, b, b + 12); return { opacity: k * (1 - o), transform: `translateX(${(1 - k) * dx - o * 120}px)`, filter: `blur(${o * 8}px)` } as React.CSSProperties; };
const absBox = (x: number, y: number, w: number, h: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });
const Card: React.FC<{ x: number; y: number; w: number; h: number; c?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, c = K.line, style, children }) => (
  <div style={{ ...absBox(x, y, w, h), borderRadius: 20, background: "#070d12", border: `2px solid ${c}`, overflow: "hidden", boxShadow: "0 18px 50px rgba(0,0,0,.55)", ...style }}>{children}</div>
);

/* ---------------- HOOK ---------------- */
const RESULTS = [
  { big: "1 console error", sub: "caught by Playwright MCP, then fixed", color: ACC.playwright, tag: "REAL MCP SESSION · LOCAL TEST APP", img: "ep36/cap/pw_02_bug.png", h: 960 },
  { big: "429 → answered", sub: "OmniRoute fallback: provider A limit, B answers", color: ACC.omniroute, tag: "CONTROLLED TEST · LOCAL MOCK PROVIDERS", img: "ep36/cap/omni_logs.png", h: 1350 },
  { big: "22,189 → 252", sub: "tokens, fatal error kept (Headroom 0.45.0)", color: ACC.headroom, tag: "MEASURED · DEMO LOG", img: "", h: 0 },
  { big: "7/13 → 13/13", sub: "SEO checks on a local test landing page", color: ACC.marketing, tag: "LOCAL TEST SITE", img: "ep36/cap/mk_after.png", h: 1920 },
];
export const Hook: React.FC<SP> = ({ t }) => {
  const k0 = easeOut(t / 18);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 6, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, opacity: k0, transform: `scale(${0.8 + 0.2 * k0})` }}>
        <div style={{ fontSize: 66, letterSpacing: 3 }}>5 CLAUDE CODE</div>
        <div style={{ fontSize: 118, lineHeight: 0.95, color: K.green, textShadow: `0 0 50px ${K.green}88`, letterSpacing: 2 }}>UPGRADES</div>
      </div>
      {RESULTS.map((r, i) => {
        const a = 6 + i * 58; const k = easeOut((t - a) / 12); const o = pr(t, a + 48, a + 58); if (t < a - 1 || t > a + 60) return null;
        const flash = Math.max(0, 1 - (t - a) / 8);
        return (
          <div key={i} style={{ ...absBox(50, 260, 900, 380), opacity: k * (1 - o), transform: `translateX(${(1 - k) * 220 - o * 160}px) rotate(${(1 - k) * 3}deg)`, filter: `blur(${(1 - k) * 8 + o * 6}px)` }}>
            <Card x={0} y={0} w={900} h={380} c={r.color} style={{ boxShadow: `0 0 60px ${r.color}44` }}>
              {r.img ? <Img src={staticFile(r.img)} style={{ position: "absolute", right: 20, top: 20, height: 340, width: 340 * 540 / 960, objectFit: "cover", objectPosition: "top", borderRadius: 14, border: `2px solid ${r.color}88`, ...(i === 1 ? { width: 400, height: 250, top: 120, objectPosition: "40% 70%" } : {}), ...(i === 3 ? { width: 191 } : {}) }} /> : null}
              <div style={{ position: "absolute", left: 34, top: 56, right: r.img ? 440 : 34, fontFamily: sans, fontWeight: 900, color: r.color, fontSize: r.img ? 64 : 96, lineHeight: 1, textShadow: `0 0 30px ${r.color}66`, letterSpacing: -1 }}>{r.big}</div>
              <div style={{ position: "absolute", left: 34, top: r.img ? 190 : 200, right: r.img ? 440 : 34, fontFamily: sans, fontWeight: 700, color: K.white, fontSize: 30, lineHeight: 1.2 }}>{r.sub}</div>
              <div style={{ position: "absolute", left: 34, bottom: 28 }}><Tag color={r.color}>{r.tag}</Tag></div>
              <div style={{ position: "absolute", inset: 0, background: r.color, opacity: flash * 0.35 }} />
            </Card>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 64, color: K.white, letterSpacing: 4, opacity: pr(t, 243, 256), transform: `scale(${1 + 0.05 * Math.sin(t / 3)})`, textShadow: `0 0 40px ${K.green}` }}>SWITCH THEM ON</div>
    </div>
  );
};

/* ---------------- 01 PLAYWRIGHT ---------------- */
export const Playwright: React.FC<SP> = ({ t, S }) => {
  const cNav = rel(S, "v2", "navigate"), cTest = rel(S, "v2", "test"), cInsp = rel(S, "v2", "inspect");
  const chips = [["BROWSE", cNav], ["TEST", cTest], ["FIX", rel(S, "v3", "fix,")]] as [string, number][];
  const calls = [
    ["browser_navigate", "http://localhost:4173", K.green, 140],
    ["browser_snapshot", "page structure → accessibility tree", K.green, 158],
    ["browser_click", "“Pricing nav button”", K.green, 176],
    ["browser_console_messages", "error  ·  1 TypeError", K.red, 196],
  ] as [string, string, string, number][];
  const bugT = 231, diffT = 301, fixT = 337;
  return P(0, t,
    <div style={{ position: "absolute", inset: 0 }}>
      {/* GitHub recording + command */}
      <div style={{ ...out(t, 138), position: "absolute", inset: 0 }}>
        <Card x={26} y={22} w={450} h={530} c={`${ACC.playwright}99`}>
          <Sequence from={S} layout="none"><Rec src="ep36/rec/gh_playwright.mp4" w={450} h={530} /></Sequence>
          <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={ACC.playwright}>REAL GITHUB PAGE · microsoft/playwright-mcp</Tag></div>
        </Card>
        <div style={{ ...absBox(500, 40, 480, 300), ...slide(t, 40) }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: K.white, lineHeight: 1.05 }}>GIVE CLAUDE CODE <span style={{ color: ACC.playwright }}>A BROWSER</span></div>
          <div style={{ marginTop: 26, padding: 18, borderRadius: 16, background: "#02060a", border: `2px solid ${ACC.playwright}66` }}>
            <Typed text="claude mcp add playwright npx @playwright/mcp@latest" t={t} a={62} b={122} size={25} />
          </div>
          <div style={{ marginTop: 14 }}><Tag color={K.mut}>README COMMAND</Tag></div>
        </div>
      </div>
      {/* tool-call log */}
      <div style={{ ...absBox(40, 26, 920, 480), ...both(t, 140, 226, 120) }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.mut, letterSpacing: 2, marginBottom: 10 }}>MCP TOOL CALLS · @playwright/mcp 0.0.86</div>
        {calls.map(([n, a, c, at], i) => {
          const k = easeOut((t - at) / 10); const shake = c === K.red && t > at && t < at + 14 ? Math.sin(t * 2.4) * 6 : 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 96, marginBottom: 14, padding: "0 24px", borderRadius: 16, background: "#070d12", border: `2px solid ${c}88`, opacity: k, transform: `translateX(${(1 - k) * 70 + shake}px)`, boxShadow: c === K.red ? `0 0 40px ${K.red}44` : "none" }}>
              <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 30, color: c }}>{c === K.red ? "✕" : "✓"}</div>
              <div><div style={{ fontFamily: mono, fontWeight: 800, fontSize: 31, color: K.white }}>{n}</div><div style={{ fontFamily: mono, fontSize: 22, color: K.mut, fontWeight: 700 }}>{a}</div></div>
            </div>
          );
        })}
        <Tag color={ACC.playwright}>REAL MCP SESSION · LOCAL TEST APP</Tag>
      </div>
      {/* bug → diff → fixed */}
      <div style={{ ...absBox(0, 0, 1000, 560), opacity: pr(t, bugT - 4, bugT + 8) }}>
        <Card x={40} y={20} w={292} h={520} c={t >= fixT ? K.green : K.red} style={{ transition: "none", boxShadow: `0 0 60px ${(t >= fixT ? K.green : K.red)}55` }}>
          {t < fixT ? <Sequence from={S + bugT} layout="none"><Rec src="ep36/rec/site_bugged.mp4" w={292} h={520} /></Sequence>
            : <Sequence from={S + fixT} layout="none"><Rec src="ep36/rec/site_fixed.mp4" w={292} h={520} /></Sequence>}
          <div style={{ position: "absolute", left: 10, top: 10 }}><Tag color={t >= fixT ? K.green : K.red}>{t >= fixT ? "AFTER FIX" : "BEFORE · BUG"}</Tag></div>
        </Card>
        <div style={{ ...absBox(364, 20, 600, 520), ...slide(t, bugT + 4, 90), ...(t >= diffT ? { opacity: 0 } : {}) }}>
          <Tag color={K.red}>CONSOLE · ERROR</Tag>
          <div style={{ marginTop: 14, padding: 22, borderRadius: 16, background: "#14070a", border: `2px solid ${K.red}`, boxShadow: `0 0 50px ${K.red}33` }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 32, color: K.red, lineHeight: 1.25 }}>TypeError: Cannot read properties of null (reading ‘classList’)</div>
            <div style={{ marginTop: 14, fontFamily: mono, fontSize: 22, color: K.mut, fontWeight: 700 }}>at showPanel · localhost:4173</div>
          </div>
          <div style={{ marginTop: 24, fontFamily: sans, fontWeight: 900, fontSize: 42, color: K.white }}>ONE WRONG <span style={{ color: K.red }}>ID</span></div>
        </div>
        <div style={{ ...absBox(364, 20, 600, 520), ...slide(t, diffT, 90), ...(t >= fixT ? { opacity: 0 } : {}) }}>
          <Tag color={K.amber}>THE FIX · 1 LINE</Tag>
          <div style={{ marginTop: 14, borderRadius: 16, overflow: "hidden", border: `2px solid ${K.line}`, fontFamily: mono, fontWeight: 800, fontSize: 24 }}>
            <div style={{ padding: "18px 18px", background: "#2a0c10", color: "#ff9aa2" }}>- &lt;section id="panel-pricing<span style={{ background: K.red, color: "#000" }}>-plan</span>"</div>
            <div style={{ padding: "18px 18px", background: "#0b2a18", color: "#8dffbd" }}>+ &lt;section id="panel-pricing"</div>
          </div>
        </div>
        <div style={{ ...absBox(364, 20, 600, 520), ...slide(t, fixT + 6, 90) , opacity: pr(t, fixT + 6, fixT + 18) }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 84, color: K.green, lineHeight: 0.95, textShadow: `0 0 40px ${K.green}77`, transform: `scale(${1 + 0.06 * Math.max(0, 1 - (t - fixT - 6) / 10)})` }}>RETEST<br />PASSED</div>
          <div style={{ marginTop: 26, display: "flex", gap: 14, flexWrap: "wrap" }}><Pill color={K.green}>0 console errors</Pill><Pill color={K.green}>Pricing panel opens</Pill></div>
          <div style={{ marginTop: 22 }}><Tag color={K.mut}>LOCAL TEST APP · REAL RE-RUN</Tag></div>
        </div>
      </div>
      {/* BROWSE → TEST → FIX */}
      <div style={{ ...absBox(26, 556, 948, 48), display: "flex", gap: 14, alignItems: "center" }}>
        {chips.map(([c, at], i) => { const on = t >= at; return (
          <React.Fragment key={c}>
            <div style={{ padding: "4px 20px", borderRadius: 10, fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: on ? "#05080b" : K.mut, background: on ? ACC.playwright : "transparent", border: `2px solid ${on ? ACC.playwright : K.line}`, transform: `scale(${on ? 1 + 0.12 * Math.max(0, 1 - (t - at) / 8) : 1})` }}>{c}</div>
            {i < 2 ? <div style={{ color: K.mut, fontFamily: mono, fontSize: 26 }}>→</div> : null}
          </React.Fragment>); })}
        <div style={{ flex: 1 }} />
        <div style={{ opacity: pr(t, cInsp, cInsp + 8) }}><Tag color={ACC.playwright}>NAVIGATE · TEST · INSPECT</Tag></div>
      </div>
    </div>);
};

/* ---------------- 02 OMNIROUTE ---------------- */
export const OmniRoute: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.omniroute;
  const cEnd = rel(S, "v4", "endpoint"), cMany = rel(S, "v4", "providers"), cFb = rel(S, "v4", "fallbacks"), cHit = rel(S, "v4", "hits"), cNext = rel(S, "v4", "next");
  const aFail = t >= cHit + 12, bOk = t >= cNext + 4;
  const node = (x: number, y: number, w: number, h: number, label: string, sub: string, c: string, at: number, glow = false) => {
    const k = easeOut((t - at) / 12); return (
      <div style={{ ...absBox(x, y, w, h), opacity: k, transform: `scale(${0.85 + 0.15 * k})`, borderRadius: 20, background: "#09121a", border: `3px solid ${c}`, boxShadow: glow ? `0 0 60px ${c}66` : `0 0 24px ${c}33`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 32, color: K.white, textAlign: "center", lineHeight: 1.05 }}>{label}</div>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 17, color: c, textAlign: "center" }}>{sub}</div></div>); };
  const line = (x1: number, y1: number, x2: number, y2: number, c: string, at: number, dash = false) => {
    const k = pr(t, at, at + 14); const len = Math.hypot(x2 - x1, y2 - y1);
    return <svg style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }} width={1000} height={614}><line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={c} strokeWidth={5} strokeLinecap="round" strokeDasharray={dash ? "14 12" : undefined} opacity={0.85} data-len={len} /></svg>; };
  const packet = (x1: number, y1: number, x2: number, y2: number, a: number, b: number, c: string) => { const k = clamp((t - a) / (b - a)); if (k <= 0 || k >= 1) return null; const x = x1 + (x2 - x1) * E(k), y = y1 + (y2 - y1) * E(k); return <div style={{ ...absBox(x - 14, y - 14, 28, 28), borderRadius: 14, background: c, boxShadow: `0 0 26px ${c}`, zIndex: 5 }} />; };
  const CL = { x: 28, y: 245, w: 200, h: 120 }, OM = { x: 360, y: 215, w: 250, h: 180 }, PA = { x: 770, y: 70 }, PB = { x: 770, y: 255 }, PC = { x: 770, y: 440 };
  const cy = (n: { y: number; h?: number }) => n.y + (n.h ?? 110) / 2;
  const dash = t >= 225;
  return P(1, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, ...out(t, 214), opacity: 1 - pr(t, 214, 226) }}>
        <div style={{ ...out(t, 62), position: "absolute", inset: 0 }}>
          <Card x={26} y={22} w={450} h={530} c={`${acc}99`}>
            <Sequence from={S} layout="none"><Rec src="ep36/rec/gh_omniroute.mp4" w={450} h={530} /></Sequence>
            <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={acc}>REAL GITHUB PAGE · omniroute</Tag></div>
          </Card>
          <div style={{ ...absBox(500, 80, 480, 300), ...slide(t, 18) }}>
            <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: K.white, lineHeight: 1.02 }}>AN <span style={{ color: acc }}>AI GATEWAY</span> FOR CLAUDE CODE</div>
            <div style={{ marginTop: 22 }}><Tag color={K.mut}>v3.8.55 · LOCAL DASHBOARD :20128</Tag></div>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: pr(t, 60, 74) }}>
          {line(CL.x + CL.w, 305, OM.x, 305, acc, cEnd - 6)}
          {line(OM.x + OM.w, 305, PA.x, cy(PA), aFail ? K.red : K.mut, cMany)}
          {line(OM.x + OM.w, 305, PB.x, cy(PB), bOk ? K.green : K.mut, cMany + 6)}
          {line(OM.x + OM.w, 305, PC.x, cy(PC), K.mut, cMany + 12)}
          {node(CL.x, CL.y, CL.w, CL.h, "CLAUDE CODE", "your terminal", K.orange, 62)}
          {node(OM.x, OM.y, OM.w, OM.h, "OMNIROUTE", "localhost:20128/v1", acc, cEnd - 6, true)}
          {node(PA.x, PA.y, 200, 110, "PROVIDER A", aFail ? "429 · LIMIT" : "primary", aFail ? K.red : K.cyan, cMany)}
          {node(PB.x, PB.y, 200, 110, "PROVIDER B", bOk ? "200 · ANSWERS" : "fallback", bOk ? K.green : K.cyan, cMany + 6)}
          {node(PC.x, PC.y, 200, 110, "PROVIDER C", "fallback", K.cyan, cMany + 12)}
          {packet(CL.x + CL.w, 305, OM.x, 305, cHit - 30, cHit - 12, K.orange)}
          {packet(OM.x + OM.w, 305, PA.x, cy(PA), cHit - 12, cHit + 12, K.orange)}
          {packet(OM.x + OM.w, 305, PB.x, cy(PB), cNext, cNext + 22, K.green)}
          {packet(PB.x, cy(PB), CL.x + CL.w, 360, cNext + 24, cNext + 60, K.green)}
          {t > cFb ? <div style={{ ...absBox(300, 520, 400, 50), textAlign: "center", opacity: pr(t, cFb, cFb + 10) }}><Pill color={acc}>FALLBACKS · priority strategy</Pill></div> : null}
        </div>
      </div>
      {/* real dashboard log */}
      <div style={{ position: "absolute", inset: 0, ...slide(t, 226, 120) }}>
        <Card x={40} y={18} w={920} h={340} c={`${acc}88`}>
          <Crop src="ep36/cap/omni_logs.png" iw={1920} ih={1350} x={430} y={870} w={1100} h={410} outW={920} />
          <div style={{ position: "absolute", left: 12, top: 12 }}><Tag color={acc}>REAL OMNIROUTE REQUEST LOGS</Tag></div>
          <div style={{ ...absBox(6, 168, 908, 74), border: `4px solid ${K.red}`, borderRadius: 12, opacity: pr(t, rel(S, "v5", "provider"), rel(S, "v5", "provider") + 8) * (0.7 + 0.3 * Math.sin(t / 4)) }} />
        </Card>
        <div style={{ ...absBox(40, 372, 920, 230), display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            [rel(S, "v5", "limit"), `Provider A → ${DATA.omni.status_a}`, "limit hit (mock)", K.red],
            [rel(S, "v5", "took"), "Provider B → 200", "took over", K.green],
          ].map(([at, a, b, c], i) => (<div key={i} style={{ opacity: pr(t, at as number, (at as number) + 8), transform: `translateX(${(1 - pr(t, at as number, (at as number) + 10)) * 60}px)`, display: "flex", alignItems: "center", gap: 18, padding: "10px 22px", borderRadius: 14, border: `2px solid ${c}`, background: "#070d12" }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 34, color: c as string }}>{a as string}</div><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 28, color: K.white }}>{b as string}</div></div>))}
          <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: pr(t, rel(S, "v5", "took") + 8, rel(S, "v5", "took") + 18) }}>
            <Tag color={acc}>x-omniroute-fallback-attempts: {DATA.omni.fallback_attempts}</Tag>
            <Tag color={K.mut}>CONTROLLED TEST · LOCAL MOCK PROVIDERS</Tag></div>
          <div style={{ opacity: pr(t, rel(S, "v5", "costs"), rel(S, "v5", "costs") + 8), fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.amber }}>⚠ Provider costs still apply.</div>
        </div>
      </div>
      {dash ? null : null}
    </div>);
};

/* ---------------- 03 HEADROOM ---------------- */
export const Headroom: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.headroom; const R = DATA.headroom.results;
  const cTw = rel(S, "v7", "twenty-two"), cShrank = rel(S, "v7", "shrank"), cFatal = rel(S, "v7", "fatal"), cFile = rel(S, "v7", "file"), cNpm = rel(S, "v7", "npm");
  const v6 = ["logs", "tool", "before"].map((w) => rel(S, "v6", w));
  const tokens = t < cShrank ? 22189 * E((t - (cTw - 6)) / 30) : 22189 - (22189 - 252) * E((t - cShrank) / 34);
  const fill = t < cShrank ? E((t - (cTw - 6)) / 30) : 1 - (1 - 252 / 22189) * E((t - cShrank) / 34);
  const comp = t >= cShrank + 34;
  const rows: [string, number, number, string][] = [["SERVER LOG", 98.9, cShrank + 40, "FATAL ✓ kept"], ["FILE LIST (JSON)", 42.4, cFile + 14, ""], ["npm ls TREE", 0, cNpm + 6, "nothing to cut"]];
  return P(2, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, ...out(t, 136) }}>
        <div style={{ ...slide(t, 4, -90) }}>
          <Card x={26} y={22} w={450} h={530} c={`${acc}99`}>
            <Sequence from={S} layout="none"><Rec src="ep36/rec/gh_headroom.mp4" w={450} h={530} /></Sequence>
            <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={acc}>REAL GITHUB PAGE · headroom</Tag></div>
          </Card>
        </div>
        <div style={{ ...absBox(500, 30, 480, 560) }}>
          {[["LOGS", v6[0]], ["TOOL OUTPUT", v6[1]]].map(([l, at], i) => (<div key={l as string} style={{ ...slide(t, at as number, 60), ...absBox(0, 20 + i * 86, 200, 66), borderRadius: 14, border: `2px solid ${K.mut}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontWeight: 800, fontSize: 26, color: K.white, background: "#0a1218" }}>{l as string}</div>))}
          <div style={{ ...slide(t, v6[2], 70), ...absBox(250, 36, 230, 130), borderRadius: 20, border: `3px solid ${acc}`, background: `${acc}14`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px ${acc}55` }}>
            <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 34, color: acc }}>HEADROOM</div><div style={{ fontFamily: mono, fontSize: 18, color: K.white, fontWeight: 800 }}>compress first</div></div>
          <div style={{ ...absBox(0, 220, 480, 150), ...slide(t, v6[2] + 6, 60), padding: 18, borderRadius: 16, background: "#02060a", border: `2px solid ${acc}66` }}>
            <Typed text="pip install headroom-ai" t={t} a={96} b={126} size={28} />
            <div style={{ marginTop: 12 }}><Tag color={K.mut}>README COMMAND</Tag></div></div>
          <div style={{ ...absBox(0, 400, 480, 120), fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, lineHeight: 1.1, opacity: pr(t, v6[2] + 10, v6[2] + 22) }}>LESS CONTEXT WASTE<br /><span style={{ color: acc }}>BEFORE</span> THE MODEL READS</div>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, 140, 156) }}>
        <div style={{ ...absBox(36, 14, 928, 62), display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 20, color: K.mut, letterSpacing: 2 }}>CONTEXT WINDOW · TOKENS</div>
          <div style={{ marginLeft: "auto" }}><Rolling v={tokens} size={74} color={comp ? K.green : t < cShrank ? K.red : K.amber} /></div></div>
        <div style={{ ...absBox(36, 96, 928, 54), borderRadius: 14, border: `2px solid ${K.line}`, background: "#070d12", overflow: "hidden" }}>
          <div style={{ width: `${Math.max(0.6, fill * 100)}%`, height: "100%", background: comp ? K.green : `linear-gradient(90deg, ${K.amber}, ${K.red})`, boxShadow: `0 0 30px ${comp ? K.green : K.red}`, borderRadius: 12 }} /></div>
        <div style={{ ...absBox(36, 156, 928, 30), fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.mut }}>{comp ? "after Headroom: 252 tokens" : "raw server log: 22,189 tokens (77,522 characters)"}</div>
        {rows.map(([l, pct, at, note], i) => { const k = easeOut((t - at) / 14); const fillK = pr(t, at, at + 26); return (
          <div key={l} style={{ ...absBox(36, 205 + i * 128, 928, 112), borderRadius: 18, border: `2px solid ${i === 2 ? K.mut : acc}88`, background: "#070d12", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, padding: "12px 22px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 30, color: K.white }}>{l}</div>
              {note ? <Pill color={i === 2 ? K.mut : acc} style={{ fontSize: 20, padding: "2px 12px" }}>{note}</Pill> : null}
              <div style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 900, fontSize: 52, color: i === 2 ? K.mut : acc, fontVariantNumeric: "tabular-nums" }}>{(pct * fillK).toFixed(1)}%</div></div>
            <div style={{ height: 16, borderRadius: 8, background: "#0e1a22", marginTop: 4, overflow: "hidden" }}><div style={{ width: `${pct * fillK}%`, height: "100%", background: acc, boxShadow: `0 0 16px ${acc}` }} /></div>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 17, color: K.mut, marginTop: 4 }}>{R[i].tokens_before.toLocaleString("en-US")} → {R[i].tokens_after.toLocaleString("en-US")} tokens</div>
          </div>); })}
        <div style={{ ...absBox(36, 590, 928, 24), opacity: pr(t, cFatal, cFatal + 10) }}><Tag color={K.mut}>DEMO · NOT GUARANTEED SAVINGS · headroom-ai 0.45.0 offline</Tag></div>
      </div>
    </div>);
};

/* ---------------- 04 HUMANIZER ---------------- */
const PATTERNS = ["Not X but Y", "Forced triads", "Dashes as the connector", "Stock AI words", "One-line closers", "Bold as decoration", "Inflated significance", "Chatbot residue"];
export const Humanizer: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.humanizer; const c26 = rel(S, "v8", "twenty-six"), cWiki = rel(S, "v8", "wikipedia");
  const cRun = rel(S, "v9", "humanizer"), cUnd = rel(S, "v9", "undetectable"), cBetter = rel(S, "v9", "better");
  const Hl: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => { const k = pr(t, at, at + 8); return <span style={{ background: `rgba(255,75,75,${0.3 * k})`, textDecoration: k > 0.5 ? "line-through" : "none", textDecorationColor: K.red, textDecorationThickness: 3, color: k > 0.5 ? "#ff9aa2" : K.white, padding: "0 2px", borderRadius: 4 }}>{children}</span>; };
  const b0 = cRun + 22;
  return P(3, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, ...out(t, 136) }}>
        <div style={{ ...slide(t, 4, -90) }}>
          <Card x={26} y={22} w={450} h={530} c={`${acc}99`}>
            <Sequence from={S} layout="none"><Rec src="ep36/rec/gh_humanizer.mp4" w={450} h={530} /></Sequence>
            <div style={{ position: "absolute", left: 12, bottom: 12 }}><Tag color={acc}>REAL GITHUB PAGE · blader/humanizer</Tag></div>
          </Card></div>
        <div style={{ ...absBox(500, 50, 480, 500) }}>
          <div style={{ ...slide(t, 30, 60) }}><Pill color={acc} solid>AGENT SKILL</Pill></div>
          <div style={{ ...slide(t, cWiki - 6, 60), marginTop: 26, fontFamily: sans, fontWeight: 900, fontSize: 50, color: K.white, lineHeight: 1.04 }}>BUILT ON <span style={{ color: acc }}>WIKIPEDIA’S</span> SIGNS OF AI WRITING</div>
          <div style={{ ...slide(t, cWiki + 36, 60), marginTop: 20 }}><Tag color={K.mut}>SKILL.md v4.0.0 · MIT</Tag></div>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, 140, 154) * (1 - pr(t, 232, 244)) }}>
        <div style={{ ...absBox(30, 30, 340, 300), textAlign: "center" }}>
          <div style={{ transform: `scale(${1 + 0.1 * Math.max(0, 1 - (t - c26 - 14) / 10)})` }}><Rolling v={26 * E((t - c26) / 26)} size={230} color={acc} style={{ textShadow: `0 0 50px ${acc}77` }} /></div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, letterSpacing: 4 }}>PATTERNS</div></div>
        <div style={{ ...absBox(390, 24, 590, 560), display: "flex", flexWrap: "wrap", gap: 12, alignContent: "flex-start" }}>
          {PATTERNS.map((p, i) => { const at = c26 + 8 + i * 6; const k = easeOut((t - at) / 10); return <div key={p} style={{ opacity: k, transform: `scale(${0.7 + 0.3 * k}) rotate(${(1 - k) * -4}deg)` }}><Pill color={acc} style={{ fontSize: 28 }}>{p}</Pill></div>; })}
          <div style={{ opacity: pr(t, c26 + 70, c26 + 80), fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, marginTop: 14 }}>+ 18 more → clearer rewrites</div>
        </div>
        <div style={{ ...absBox(30, 380, 340, 150), opacity: pr(t, c26 + 20, c26 + 34) }}><Tag color={K.mut}>26 NUMBERED PATTERNS IN SKILL.md</Tag></div>
      </div>
      <div style={{ position: "absolute", inset: 0, ...slide(t, cRun - 6, 100) }}>
        <div style={{ ...absBox(30, 14, 940, 74), borderRadius: 14, background: "#02060a", border: `2px solid ${acc}88`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 20 }}>
          <Typed text="/humanizer" t={t} a={cRun - 2} b={cRun + 18} size={34} prompt="›" />
          <div style={{ marginLeft: "auto" }}><Tag color={K.mut}>SAMPLE TEXT · REWRITE FOLLOWING SKILL.md</Tag></div></div>
        <div style={{ ...absBox(30, 106, 940, 246), padding: "16px 22px", borderRadius: 18, border: `2px solid ${K.red}88`, background: "#12080b", opacity: pr(t, b0, b0 + 10) }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.red, letterSpacing: 2, marginBottom: 6 }}>BEFORE · AI TELLS MARKED</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 25, color: K.white, lineHeight: 1.32 }}>
            Pocket Notes <Hl at={b0 + 12}>isn’t just a notes app — it’s a game-changer</Hl> for your workflow. Whether you’re <Hl at={b0 + 20}>a student, a freelancer, or a founder</Hl>, it <Hl at={b0 + 28}>seamlessly empowers</Hl> you to capture ideas and <Hl at={b0 + 34}>unlock your full potential</Hl>. <Hl at={b0 + 42}>In today’s fast-paced world, that’s what really matters.</Hl></div></div>
        <div style={{ ...absBox(30, 372, 940, 190), padding: "16px 22px", borderRadius: 18, border: `2px solid ${K.green}`, background: "#071a10", boxShadow: `0 0 50px ${K.green}33`, opacity: pr(t, b0 + 58, b0 + 70), transform: `translateY(${(1 - pr(t, b0 + 58, b0 + 70)) * 40}px)` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.green, letterSpacing: 2, marginBottom: 6 }}>AFTER · READS BETTER</div>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 29, color: K.white, lineHeight: 1.32 }}>Pocket Notes saves a note in one tap and finds it again when you type a word from it. It works offline and exports in one tap.</div></div>
        <div style={{ ...absBox(30, 574, 940, 40), display: "flex", gap: 14 }}>
          <div style={{ opacity: pr(t, cUnd, cUnd + 8) }}><Pill color={K.amber} style={{ fontSize: 22, padding: "2px 16px" }}>NOT A DETECTOR-BYPASS TOOL</Pill></div>
          <div style={{ opacity: pr(t, cBetter, cBetter + 8) }}><Pill color={K.green} style={{ fontSize: 22, padding: "2px 16px" }}>CLEARER, MORE NATURAL WRITING</Pill></div></div>
      </div>
    </div>);
};

/* ---------------- 05 MARKETING SKILLS ---------------- */
const SK = DATA.skills as string[];
const LIGHT: Record<string, string[]> = { SEO: ["seo-audit", "ai-seo", "programmatic-seo", "schema"], COPYWRITING: ["copywriting", "copy-editing"], CONVERSION: ["cro", "signup", "popups", "paywalls"], "CONTENT STRATEGY": ["content-strategy", "marketing-plan"], EMAIL: ["emails", "cold-email"] };
export const Marketing: React.FC<SP> = ({ t, S }) => {
  const acc = ACC.marketing; const c53 = rel(S, "v10", "fifty-three");
  const keys: [string, number][] = [["SEO", rel(S, "v10", "seo")], ["COPYWRITING", rel(S, "v10", "copywriting")], ["CONVERSION", rel(S, "v10", "conversion")], ["CONTENT STRATEGY", rel(S, "v10", "strategy") - 8], ["EMAIL", rel(S, "v10", "email")]];
  const lit = new Map<string, string>(); keys.forEach(([k, at]) => { if (t >= at) LIGHT[k].forEach((s) => lit.set(s, k)); });
  const cSEO = rel(S, "v11", "check"), cSev = rel(S, "v11", "seven"), cAll = rel(S, "v11", "all"), cHead = rel(S, "v11", "headline"), cMail = rel(S, "v11", "email.");
  const score = t < cAll ? 7 : 7 + 6 * E((t - cAll) / 20);
  const B = DATA.seo.before.checks as { c: string; p: boolean }[];
  return P(4, t,
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - pr(t, 196, 210), pointerEvents: "none" }}>
        <div style={{ ...absBox(30, 12, 500, 120) }}><Rolling v={53 * E((t - c53 + 6) / 24)} size={110} color={acc} style={{ textShadow: `0 0 40px ${acc}77` }} /><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.white, marginLeft: 14 }}>SKILLS</span></div>
        <div style={{ ...absBox(540, 18, 430, 112), padding: "12px 16px", borderRadius: 14, background: "#02060a", border: `2px solid ${acc}66`, ...slide(t, 70, 60) }}>
          <Typed text="npx skills add coreyhaines31/marketingskills" t={t} a={75} b={135} size={19} />
          <div style={{ marginTop: 6 }}><Tag color={K.mut} style={{ fontSize: 14 }}>README COMMAND</Tag></div></div>
        <div style={{ ...absBox(24, 138, 760, 470), display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {SK.map((s, i) => { const at = 18 + i * 1.6; const k = easeOut((t - at) / 8); const l = lit.get(s); return (
            <div key={s} style={{ height: 36, borderRadius: 9, border: `1.5px solid ${l ? acc : K.line}`, background: l ? acc : "#09121a", color: l ? "#1a0a05" : K.mut, fontFamily: mono, fontWeight: 800, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", whiteSpace: "nowrap", padding: "0 4px", opacity: k, transform: `scale(${0.6 + 0.4 * k}) ${l ? "scale(1.08)" : ""}`, boxShadow: l ? `0 0 22px ${acc}88` : "none" }}>{s}</div>); })}
        </div>
        <div style={{ ...absBox(800, 150, 180, 460), display: "flex", flexDirection: "column", gap: 10 }}>
          {keys.map(([k, at]) => (<div key={k} style={{ opacity: pr(t, at, at + 6), transform: `translateX(${(1 - pr(t, at, at + 10)) * 40}px)` }}><Pill color={acc} solid style={{ fontSize: 17, padding: "6px 12px" }}>{k}</Pill></div>))}
        </div>
        <div style={{ ...absBox(800, 450, 190, 150), opacity: pr(t, 60, 76) }}>
          <Card x={0} y={0} w={186} h={146} c={`${acc}99`}><Sequence from={S} layout="none"><Rec src="ep36/rec/gh_skills.mp4" w={186} h={146} /></Sequence></Card></div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: pr(t, 198, 212) }}>
        <div style={{ ...absBox(30, 20, 262, 524), ...slide(t, cSEO - 20, -60) }}>
          <Card x={0} y={0} w={262} h={466} c={K.red}><Img src={staticFile("ep36/cap/mk_before.png")} style={{ width: 262, height: 466, objectFit: "cover" }} /><div style={{ position: "absolute", left: 8, top: 8 }}><Tag color={K.red}>BEFORE</Tag></div></Card>
          <div style={{ marginTop: 8, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.mut }}>generic headline</div></div>
        <div style={{ ...absBox(306, 20, 262, 524), opacity: pr(t, cAll - 6, cAll + 8), transform: `translateX(${(1 - pr(t, cAll - 6, cAll + 8)) * 80}px)` }}>
          <Card x={0} y={0} w={262} h={466} c={K.green} style={{ boxShadow: `0 0 50px ${K.green}55` }}><Img src={staticFile("ep36/cap/mk_after.png")} style={{ width: 262, height: 466, objectFit: "cover" }} /><div style={{ position: "absolute", left: 8, top: 8 }}><Tag color={K.green}>AFTER</Tag></div>
            <div style={{ position: "absolute", left: 10, top: 112, width: 242, height: 130, border: `4px solid ${acc}`, borderRadius: 10, opacity: pr(t, cHead, cHead + 8) * (0.65 + 0.35 * Math.sin(t / 3)) }} /></Card>
          <div style={{ marginTop: 8, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.green }}>sharper headline + CTA</div></div>
        <div style={{ ...absBox(590, 14, 390, 290), ...slide(t, cSEO, 80) }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 18, color: K.mut, letterSpacing: 2 }}>SEO CHECK · 13 AUTOMATED CHECKS</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 130, lineHeight: 1, color: score >= 13 ? K.green : t >= cSev ? K.amber : K.white, textShadow: score >= 13 ? `0 0 40px ${K.green}88` : "none", fontVariantNumeric: "tabular-nums" }}>{Math.round(score)}<span style={{ fontSize: 66, color: K.mut }}>/13</span></div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", width: 380 }}>{B.map((c, i) => { const done = c.p || t >= cAll + (i % 7) * 2; return <div key={i} style={{ width: 28, height: 28, borderRadius: 7, background: done ? K.green : K.red, opacity: 0.9, boxShadow: `0 0 10px ${done ? K.green : K.red}66` }} />; })}</div></div>
        <div style={{ ...absBox(590, 316, 390, 258), padding: "16px 20px", borderRadius: 18, background: "#fff", color: "#111", boxShadow: `0 0 50px ${acc}55`, opacity: pr(t, cMail - 8, cMail + 6), transform: `translateY(${(1 - pr(t, cMail - 8, cMail + 8)) * 60}px) rotate(${(1 - pr(t, cMail - 8, cMail + 8)) * 4}deg)` }}>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 14, color: "#888", letterSpacing: 1 }}>WELCOME EMAIL · DRAFT</div>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 26, marginTop: 6, lineHeight: 1.1 }}>Your first note takes one tap</div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 17, color: "#444", marginTop: 8 }}>Open Pocket Notes, type a thought, find it later by typing a word.</div>
          <div style={{ marginTop: 12, display: "inline-block", padding: "8px 18px", borderRadius: 10, background: acc, color: "#1a0a05", fontFamily: sans, fontWeight: 900, fontSize: 19 }}>Capture your first note</div></div>
        <div style={{ ...absBox(30, 566, 940, 34) }}><Tag color={K.mut}>LOCAL TEST SITE · CLAUDE FOLLOWING SKILL.md GUIDANCE · NOT A CUSTOMER RESULT</Tag></div>
      </div>
    </div>);
};

/* ---------------- RECAP ---------------- */
const ROWS = ["Browser access · test · fix", "Model routing + fallbacks", "Less context waste", "Clearer, more natural writing", "SEO · copywriting · growth"];
export const Recap: React.FC<SP> = ({ t, S }) => {
  const cSave = rel(S, "v12", "save"), cFol = rel(S, "v12", "follow");
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...absBox(20, 10, 960, 60), textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 50, color: K.white, letterSpacing: 3 }}>5 TOOLS · <span style={{ color: K.green }}>ONE WORKFLOW</span></div>
      {TOOLS.map((T, i) => { const at = 6 + i * 11; const k = easeOut((t - at) / 12); const acc = (ACC as any)[T.id]; return (
        <div key={T.id} style={{ ...absBox(30, 84 + i * 100, 940, 88), display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 18, border: `2.5px solid ${acc}`, background: `linear-gradient(90deg, ${acc}22, #070d12 60%)`, opacity: k, transform: `translateX(${(1 - k) * 120}px)`, boxShadow: `0 0 30px ${acc}33` }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 44, color: acc, width: 62 }}>{String(T.n).padStart(2, "0")}</div>
          <div style={{ width: 54, height: 54, borderRadius: T.logoKind === "author" ? 27 : 12, background: "#fff", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(T.logo)} style={{ width: "84%", height: "84%", objectFit: "contain" }} /></div>
          <div><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 32, color: K.white, letterSpacing: 1.5 }}>{T.name}</div><div style={{ fontFamily: sans, fontWeight: 700, fontSize: 22, color: K.mut }}>{ROWS[i]}</div></div>
          <div style={{ marginLeft: "auto", fontFamily: sans, fontWeight: 900, fontSize: 40, color: K.green }}>✓</div>
        </div>); })}
      <div style={{ ...absBox(30, 598, 940, 80), display: "flex", gap: 20, justifyContent: "center" }}>
        <div style={{ opacity: pr(t, cSave - 6, cSave + 4), transform: `scale(${1 + 0.08 * Math.sin(t / 4)})` }}><Pill color={K.green} solid style={{ fontSize: 34 }}>SAVE THIS VIDEO</Pill></div>
        <div style={{ opacity: pr(t, cFol - 8, cFol + 2), transform: `scale(${1 + 0.08 * Math.sin(t / 4)})` }}><Pill color={K.orange} solid style={{ fontSize: 34 }}>FOLLOW @AGENTOON.AI</Pill></div></div>
    </div>);
};
export { fmt };
