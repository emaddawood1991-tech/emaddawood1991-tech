import React from "react";
import { Img, staticFile, spring } from "remotion";
import { clamp } from "../fx/math";
import { pr } from "../ep31/screens";
import { S5, serif, sans, Glass, Tag, Big } from "../ep54/graphics54";
import { OfficialY, PathBar, Banner } from "../ep56/graphics56";
export { S5, serif, sans, Glass, Tag, Big, OfficialY, PathBar, Banner };

/** STYLE 5 · CLASS 04 "STOP USING CLAUDE WITHOUT CONNECTORS" (repo episode 57) motion-graphics package.
 *  Real material: crops of three official help articles (support.claude.com) and of the public claude.ai/directory connector pages (logos, names, "by Google"), read 2026-12-22.
 *  Everything else is an ILLUSTRATION or an EXAMPLE PROMPT and is labelled. Colour language: Claude orange hub, cyan data flow, amber permissions, emerald OK, red caution. */
export const P4 = { hub: "#D97757", flow: "#3FD8FF", perm: "#FFB347", ok: "#36D399", warn: "#FF5D6C", violet: "#A78BFA" };
export const A57 = (n: string) => `ep57/src/${n}`;
export const LG = (n: string) => `ep57/logos/${n}.png`;
const APPS = [
  { id: "drive", name: "Google Drive", card: "card-drive" }, { id: "gmail", name: "Gmail", card: "card-gmail" }, { id: "cal", name: "Google Calendar", card: "card-cal" },
  { id: "slack", name: "Slack", card: "card-slack" }, { id: "notion", name: "Notion", card: "card-notion" },
] as const;

/** real connector card (icon + name crop from claude.ai/directory) in a light tile */
const CardImg: React.FC<{ id: string; w: number; style?: React.CSSProperties }> = ({ id, w, style }) => {
  const a = APPS.find((x) => x.id === id)!;
  return (<div style={{ width: w, height: w * 0.16 + 16, borderRadius: 14, background: "#F6F3EC", border: "2px solid rgba(20,28,50,.18)", boxShadow: "0 8px 22px rgba(0,0,0,.38)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={staticFile(A57(a.card + ".png"))} style={{ width: w - 14, height: (w - 14) * 0.156, objectFit: "contain" }} /></div>);
};
const HubTile: React.FC<{ w?: number; label?: boolean }> = ({ w = 220, label = true }) => (
  <div style={{ width: w, borderRadius: 22, background: "linear-gradient(160deg, rgba(34,48,86,.97), rgba(12,20,42,.96))", border: `3px solid ${P4.hub}`, boxShadow: `0 0 34px ${P4.hub}66, 0 14px 36px rgba(0,0,0,.5)`, padding: "14px 12px", textAlign: "center" }}>
    <Img src={staticFile(LG("claude-mark"))} style={{ width: w * 0.42, height: w * 0.42 }} />
    {label ? <div style={{ fontFamily: serif, fontWeight: 700, fontSize: w * 0.19, color: S5.ivory, marginTop: 2 }}>Claude</div> : null}</div>);

/** HOOK: five real connector cards are scattered like loose documents, then snap into one connected workflow around Claude. */
export const Pile: React.FC<{ f: number; cues: number[]; snap: number; out: number }> = ({ f, cues, snap, out }) => {
  const o = 1 - pr(f, out - 10, out); const k = pr(f, snap, snap + 18); const E = k * k * (3 - 2 * k);
  const scat: [number, number, number][] = [[40, 470, -7], [610, 452, 5], [70, 610, 4], [600, 600, -5], [330, 540, -2]];
  const W = 340;
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>{APPS.map((a, i) => { const y = 452 + i * 58 + 22; const d = `M ${50 + W} ${y} C ${640} ${y} ${660} 590 ${700} 590`; return <path key={a.id} d={d} fill="none" stroke={P4.flow} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-f * 2.4} opacity={k * pr(f, snap + 8 + i * 3, snap + 20 + i * 3)} />; })}</svg>
    {APPS.map((a, i) => {
      const on = clamp((f - cues[i]) / 6); const s = scat[i]; const tx = 50, ty = 452 + i * 58;
      const x = s[0] + (tx - s[0]) * E, y = s[1] + (ty - s[1]) * E + Math.sin((f + i * 19) / 14) * 4 * (1 - E), r = s[2] * (1 - E);
      return <div key={a.id} style={{ position: "absolute", left: x, top: y, opacity: on, transform: `rotate(${r}deg) scale(${0.9 + 0.1 * on})` }}><CardImg id={a.id} w={W} /></div>; })}
    <div style={{ position: "absolute", left: 700, top: 500, opacity: k, transform: `scale(${0.85 + 0.15 * E})` }}><HubTile w={250} /></div>
    <div style={{ position: "absolute", left: 40, top: 392, fontFamily: sans, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: P4.warn, opacity: (1 - k) * pr(f, cues[0], cues[0] + 8) }}>COPY. PASTE. REPEAT.</div>
  </div>);
};

/** l2: Claude at the centre, five real logo tiles around it, connection paths drawn on the words. */
export const Network: React.FC<{ f: number; cues: number[]; hub: number; perm: number; out: number }> = ({ f, cues, hub, perm, out }) => {
  const o = 1 - pr(f, out - 10, out); const cx = 540, cy = 700;
  const pts: [number, number][] = [[200, 620], [540, 540], [880, 620], [790, 810], [290, 810]];
  const hp = spring({ frame: f - hub, fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } });
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
      {pts.map(([x, y], i) => <path key={i} d={`M ${cx} ${cy} L ${x} ${y}`} stroke={P4.flow} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-f * 2.6} fill="none" opacity={pr(f, cues[i] + 2, cues[i] + 16) * 0.9} />)}</svg>
    <div style={{ position: "absolute", left: cx - 90, top: cy - 70, transform: `scale(${0.7 + 0.3 * hp})`, opacity: clamp((f - hub) / 6) }}><HubTile w={180} /></div>
    {pts.map(([x, y], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 12, stiffness: 160, mass: 0.7 } }); const on = clamp((f - cues[i]) / 6);
      return (<div key={i} style={{ position: "absolute", left: x - 62, top: y - 62, width: 124, opacity: on, transform: `scale(${0.7 + 0.3 * p}) translateY(${Math.sin((f + i * 13) / 16) * 4}px)`, textAlign: "center" }}>
        <div style={{ width: 124, height: 124, borderRadius: 26, background: "#F6F3EC", border: "2px solid rgba(20,28,50,.2)", boxShadow: `0 10px 26px rgba(0,0,0,.45), 0 0 22px ${P4.flow}44`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile(LG(APPS[i].id))} style={{ width: 96, height: 96 }} /></div>
        <div style={{ marginTop: 6, fontFamily: sans, fontWeight: 900, fontSize: 24, color: S5.ivory, textShadow: "0 3px 0 rgba(0,0,0,.7)", whiteSpace: "nowrap", marginLeft: -20, marginRight: -20 }}>{APPS[i].name}</div></div>); })}
    <div style={{ position: "absolute", left: 140, right: 140, top: 398 + 0, textAlign: "center", opacity: 0 }} />
    <div style={{ position: "absolute", left: 120, right: 120, top: 902, textAlign: "center", opacity: pr(f, perm, perm + 10) }}>
      <span style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, border: `3px solid ${P4.perm}`, background: "rgba(8,13,28,.92)", fontFamily: sans, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: S5.ivory }}>USING <span style={{ color: P4.perm }}>YOUR</span> PERMISSIONS</span></div>
  </div>);
};

/** CONNECT → AUTHORIZE → USE progress banner (y 1056). */
export const Steps3: React.FC<{ f: number; a: number; t2: number; t3: number; out: number }> = ({ f, a, t2, t3, out }) => {
  const o = pr(f, a, a + 10) * (1 - pr(f, out - 8, out)); const act = f >= t3 ? 2 : f >= t2 ? 1 : 0; const S = ["CONNECT", "AUTHORIZE", "USE"]; const C = [P4.flow, P4.perm, P4.ok];
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 1056, height: 84, zIndex: 72, opacity: o, borderRadius: 22, background: "rgba(8,13,28,.95)", border: `3px solid ${S5.line}`, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 20px" }}>
    {S.map((s, i) => (<React.Fragment key={s}>{i ? <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 36, color: S5.dim }}>→</span> : null}
      <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 38, letterSpacing: 1, padding: "4px 16px", borderRadius: 14, color: i === act ? "#101010" : i < act ? C[i] : S5.dim, background: i === act ? C[i] : "transparent", border: `2px solid ${i <= act ? C[i] : "transparent"}` }}>{i < act ? "✓ " : ""}{s}</span></React.Fragment>))}</div>);
};

/** real claude.ai/directory page for the connector (logged out), as a panel beside the insert. */
export const DirPanel: React.FC<{ f: number; a: number; out: number }> = ({ f, a, out }) => {
  const o = pr(f, a, a + 12) * (1 - pr(f, out - 8, out));
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 24, overflow: "hidden", background: "#FAFAF8", border: `3px solid ${P4.flow}`, zIndex: 70, opacity: o, boxShadow: `0 0 40px ${P4.flow}44`, transform: `translateY(${(1 - o) * 24}px)` }}>
    <Img src={staticFile(A57("dir-drive.png"))} style={{ position: "absolute", left: -10, top: -8, width: 670, height: 266 }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 62, background: "rgba(10,17,36,.95)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory }}>
      <span style={{ color: S5.emerald }}>REAL SCREENSHOT · claude.ai/directory</span><span style={{ color: S5.dim }}>Made by Google · logged out</span></div></div>);
};

/** l4: Drive → Claude, with empty summary slots (the real answer is NOT shown; this is an illustration). */
export const DemoFlow: React.FC<{ f: number; find: number; slots: number[]; src: number; out: number }> = ({ f, find, slots, src, out }) => {
  const o = pr(f, find - 8, find + 4) * (1 - pr(f, out - 10, out)); const t = pr(f, find, find + 26); const E = t * t * (3 - 2 * t);
  const S = ["OBJECTIVES", "DEADLINES", "DELIVERABLES"]; const C = [P4.flow, P4.perm, P4.ok];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    <div style={{ position: "absolute", left: 40, top: 436 }}><CardImg id="drive" w={420} /></div>
    <div style={{ position: "absolute", left: 770, top: 424 }}><HubTile w={250} label={false} /></div>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}><path d="M 470 480 L 765 480" stroke={P4.flow} strokeWidth={6} strokeDasharray="12 9" strokeDashoffset={-f * 2.8} fill="none" /></svg>
    <div style={{ position: "absolute", left: 470 + (765 - 470 - 70) * E, top: 452 + Math.sin(E * Math.PI) * -26, width: 62, height: 78, borderRadius: 8, background: "#F6F1E7", border: "2px solid #c9c1ae", boxShadow: "0 8px 18px rgba(0,0,0,.45)", opacity: t > 0.98 ? 0 : 1, transform: `rotate(${(1 - E) * -12}deg)` }}>{[0, 1, 2, 3].map((r) => <div key={r} style={{ position: "absolute", left: 9, right: 9 - r * 3, top: 14 + r * 13, height: 6, borderRadius: 3, background: "#c9c1ae" }} />)}</div>
    {S.map((s, i) => { const p = pr(f, slots[i], slots[i] + 10); return <div key={s} style={{ position: "absolute", left: 40 + i * 330, top: 552, width: 310, height: 84, borderRadius: 16, border: `3px dashed ${C[i]}`, background: `${C[i]}18`, opacity: p, transform: `translateY(${(1 - p) * 22}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 31, letterSpacing: 2, color: S5.ivory }}>{s}</div>; })}
    <div style={{ position: "absolute", left: 40, top: 650, width: 1000, height: 44, borderRadius: 12, border: `3px solid ${P4.hub}`, background: `${P4.hub}1F`, opacity: pr(f, src, src + 10), display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", fontFamily: sans, fontWeight: 900, fontSize: 25, color: S5.ivory }}>
      <span>↗ LINK TO THE ORIGINAL DOCUMENT</span><Tag text="ILLUSTRATION · NOT A RESULT" c={S5.amber} size={19} /></div>
  </div>);
};

/** l4b: what the Drive connector may change (official wording). */
export const PermPanel: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 10, cues[0]) * (1 - pr(f, out - 8, out)); const R: [string, string][] = [["SEARCH + READ  ✓", P4.ok], ["CHANGE: ONLY FILES CLAUDE CREATED", P4.perm], ["OTHER FILES: YOU CHANGE THEM IN DRIVE", P4.warn]];
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 24, background: "linear-gradient(160deg, rgba(20,30,58,.95), rgba(10,17,36,.93))", border: `3px solid ${P4.perm}`, zIndex: 70, opacity: o, padding: "16px 22px", transform: `translateY(${(1 - o) * 24}px)` }}>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 32, color: P4.perm, marginBottom: 2, whiteSpace: "nowrap" }}>GOOGLE DRIVE CONNECTOR</div>
    {R.map(([t, c], i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ marginTop: 10, padding: "12px 14px", borderRadius: 14, border: `3px solid ${c}`, background: `${c}22`, fontFamily: sans, fontWeight: 900, fontSize: 25, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}>{t}</div>; })}</div>);
};

/** l5: three example prompts, each with its real logo. They are examples, not runs. */
export const UseCases: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out);
  const D: [string, string, string][] = [["gmail", "Gmail", "Summarize the unread project-related emails in my demonstration inbox."], ["cal", "Google Calendar", "Show tomorrow's meetings and summarize their agendas where available."], ["slack", "Slack", "Summarize recent messages in the demonstration project channel."]];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o }}>
    {D.map(([id, name, prompt], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 14, stiffness: 150, mass: 0.8 } }); const on = clamp((f - cues[i]) / 6);
      return (<div key={id} style={{ position: "absolute", left: 40, top: 436 + i * 118, width: 1000, height: 108, borderRadius: 22, background: "linear-gradient(160deg, rgba(24,36,68,.96), rgba(10,17,36,.94))", border: `3px solid ${P4.flow}`, boxShadow: `0 0 26px ${P4.flow}44`, opacity: on, transform: `translateX(${(1 - p) * 90}px)`, display: "flex", alignItems: "center", gap: 18, padding: "0 20px" }}>
        <div style={{ width: 80, height: 80, flex: "none", borderRadius: 18, background: "#F6F3EC", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin((f + i * 9) / 12) * 3}deg)` }}><Img src={staticFile(LG(id))} style={{ width: 62, height: 62 }} /></div>
        <div><div style={{ fontFamily: serif, fontWeight: 700, fontSize: 34, color: P4.flow }}>{name} <span style={{ fontFamily: sans, fontSize: 19, letterSpacing: 2, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 8, padding: "1px 8px", marginLeft: 8, verticalAlign: "middle" }}>EXAMPLE PROMPT · NOT RUN</span></div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 27, lineHeight: 1.12, color: S5.ivory, marginTop: 4 }}>“{prompt}”</div></div></div>); })}
  </div>);
};

/** l6b: Claude → MCP → your app (illustration), plus the three honest requirements. */
export const Mcp3D: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = 1 - pr(f, out - 10, out); const N: [string, string, string, number][] = [["CLAUDE", "in Anthropic's cloud", P4.hub, 18], ["MCP", "open standard", P4.flow, 0], ["YOUR APP", "public HTTPS address", P4.ok, -18]];
  const chips: [string, string][] = [["PUBLIC ADDRESS (HTTPS)", P4.flow], ["ACCOUNT OR API KEY MAY BE NEEDED", P4.perm], ["FREE PLAN: 1 CUSTOM CONNECTOR", P4.violet]];
  return (<div style={{ position: "absolute", inset: 0, zIndex: 66, opacity: o, perspective: 1100 }}>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>{[[340, 385], [685, 730]].map(([a, b], i) => <path key={i} d={`M ${a} 555 L ${b} 555`} stroke={P4.flow} strokeWidth={6} strokeDasharray="12 9" strokeDashoffset={-f * 2.6} fill="none" opacity={pr(f, cues[i + 1] - 6, cues[i + 1] + 8)} />)}</svg>
    {N.map(([t, sub, c, rot], i) => { const p = spring({ frame: f - cues[i], fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }); const on = clamp((f - cues[i]) / 6);
      return (<div key={t} style={{ position: "absolute", left: 40 + i * 345, top: 440 + Math.sin((f + i * 24) / 20) * 5, width: 300, height: 232, borderRadius: 28, background: "linear-gradient(160deg, rgba(24,36,68,.96), rgba(10,17,36,.94))", border: `3px solid ${c}`, boxShadow: `0 22px 50px rgba(0,0,0,.55), 0 0 32px ${c}55`, opacity: on, transform: `rotateY(${rot * (1 - 0.35 * p)}deg) translateY(${(1 - p) * 44}px)`, textAlign: "center", padding: "20px 12px" }}>
        {i === 0 ? <Img src={staticFile(LG("claude-mark"))} style={{ width: 92, height: 92 }} /> : i === 1 ? <svg viewBox="0 0 100 100" width="92" height="92"><g stroke={c} strokeWidth="7" fill="none" strokeLinecap="round"><path d="M32 18v20M68 18v20M22 38h56v14a28 28 0 0 1-56 0z" /><path d="M50 80v12" /></g></svg> : <svg viewBox="0 0 100 100" width="92" height="92"><g stroke={c} strokeWidth="7" fill="none" strokeLinejoin="round"><rect x="14" y="20" width="72" height="60" rx="10" /><path d="M14 40h72M36 40v40" /></g></svg>}
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 38, color: c, marginTop: 6, whiteSpace: "nowrap" }}>{t}</div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, marginTop: 2, whiteSpace: "nowrap" }}>{sub}</div></div>); })}
    {chips.map(([t, c], i) => { const p = pr(f, cues[3 + i], cues[3 + i] + 9); return <div key={t} style={{ position: "absolute", left: 40 + i * 345, top: 706, width: 318, height: 78, borderRadius: 16, border: `3px solid ${c}`, background: `${c}20`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px", fontFamily: sans, fontWeight: 900, fontSize: 23, lineHeight: 1.1, color: S5.ivory, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>{t}</div>; })}
    <div style={{ position: "absolute", left: 40, top: 792, opacity: pr(f, cues[0], cues[0] + 8) }}><Tag text="ILLUSTRATION" c={S5.amber} size={19} /></div>
  </div>);
};

/** l7: shield with the four safety habits (official guidance: permissions, approvals, trusted servers, verify). */
export const Shield: React.FC<{ f: number; cues: number[]; out: number }> = ({ f, cues, out }) => {
  const o = pr(f, cues[0] - 12, cues[0]) * (1 - pr(f, out - 10, out)); const R: [string, string][] = [["REVIEW THE PERMISSIONS", P4.perm], ["APPROVE SENDS + CHANGES", P4.flow], ["TRUSTED SERVERS ONLY", P4.violet], ["VERIFY THE RESULT", P4.ok]];
  return (<div style={{ position: "absolute", left: 392, top: 1150, width: 650, height: 330, borderRadius: 24, background: "linear-gradient(160deg, rgba(24,36,68,.96), rgba(10,17,36,.94))", border: `3px solid ${P4.warn}`, zIndex: 70, opacity: o, boxShadow: `0 0 36px ${P4.warn}44`, transform: `translateY(${(1 - o) * 24}px)` }}>
    <svg viewBox="0 0 120 140" width="120" height="140" style={{ position: "absolute", left: 14, top: 60 }}><path d="M60 8 L108 26 V70 C108 100 86 120 60 132 C34 120 12 100 12 70 V26 Z" fill={`${P4.warn}22`} stroke={P4.warn} strokeWidth="6" strokeLinejoin="round" /><path d="M38 70 L54 86 L84 52" fill="none" stroke={S5.ivory} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity={pr(f, cues[0] + 6, cues[0] + 22)} /></svg>
    <div style={{ position: "absolute", left: 22, top: 12, fontFamily: serif, fontWeight: 700, fontSize: 31, color: P4.warn, whiteSpace: "nowrap" }}>CONNECTED ≠ UNSUPERVISED</div>
    {R.map(([t, c], i) => { const p = pr(f, cues[i], cues[i] + 9); return <div key={t} style={{ position: "absolute", left: 150, top: 62 + i * 65, width: 484, height: 54, borderRadius: 13, border: `3px solid ${c}`, background: `${c}20`, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: sans, fontWeight: 900, fontSize: 23, color: S5.ivory, opacity: p, transform: `translateX(${(1 - p) * 50}px)`, whiteSpace: "nowrap" }}><span style={{ color: c, marginRight: 8 }}>✓</span>{t}</div>; })}</div>);
};

/** recreated screens (labelled) for the office laptop. */
export const ScrPrompt57: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const P = "Find my Agentoon Demo Project Brief in Google Drive. Summarize the objectives, deadlines and deliverables. Include a link to the original document. Do not modify any files."; const n = Math.max(0, Math.min(P.length, Math.floor((f - a) * 1.5)));
  return (<div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, padding: "34px 50px", fontFamily: sans, color: S5.ivory }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 44, fontWeight: 700, color: P4.hub }}>New chat</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 14px" }}>RECREATED UI · PROMPT ONLY</div></div>
    <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: 14, border: `2px solid ${P4.ok}`, background: `${P4.ok}1F`, fontSize: 27, fontWeight: 800 }}><Img src={staticFile(LG("drive"))} style={{ width: 34, height: 34 }} />Google Drive connector: ON</div>
    <div style={{ marginTop: 16, padding: "20px 26px", borderRadius: 20, background: "rgba(255,255,255,.06)", border: `3px solid ${P4.flow}`, fontSize: 40, fontWeight: 700, lineHeight: 1.18, minHeight: 280 }}>{P.slice(0, n)}<span style={{ color: S5.amber }}>▌</span></div>
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 22, fontSize: 25, fontWeight: 800, color: S5.dim }}>YOUR ACCOUNT, YOUR RESULT · NO RESPONSE IS SHOWN HERE</div>
  </div>);
};
export const ScrConnIdle: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${S5.navy2}, ${S5.navy})`, fontFamily: sans, color: S5.ivory, padding: "34px 50px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontFamily: serif, fontSize: 50, fontWeight: 700 }}>Connectors</div><div style={{ fontSize: 22, fontWeight: 800, color: S5.amber, border: `2px solid ${S5.amber}`, borderRadius: 12, padding: "4px 14px" }}>RECREATED UI</div></div>
    {APPS.map((a, i) => (<div key={a.id} style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 18, padding: "10px 22px", borderRadius: 16, background: i === Math.floor(f / 60) % 5 ? `${P4.flow}22` : "rgba(255,255,255,.05)", border: `2px solid ${i === Math.floor(f / 60) % 5 ? P4.flow : "rgba(255,255,255,.12)"}`, fontSize: 40, fontWeight: 700 }}><Img src={staticFile(LG(a.id))} style={{ width: 54, height: 54 }} />{a.name}</div>))}
  </div>);

export const ClassRail57: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 40, top: 112, zIndex: 96, display: "flex", alignItems: "center", gap: 18, opacity: pr(f, 0, 10) }}>
    <span style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: S5.ivory, letterSpacing: 3 }}>AGENTOON<span style={{ color: S5.cyan }}>.AI</span></span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.amber, letterSpacing: 3 }}>CLAUDE MASTERCLASS</span>
    <span style={{ display: "flex", gap: 6 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 22, height: 8, borderRadius: 4, background: i < 4 ? S5.amber : "rgba(255,255,255,.22)" }} />)}</span>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 21, color: S5.ivory, letterSpacing: 2 }}>04 / 08</span></div>);
