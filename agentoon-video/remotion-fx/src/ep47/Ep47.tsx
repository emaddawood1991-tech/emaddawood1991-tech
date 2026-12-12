import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOutCubic, easeOutCubic } from "../fx/math";
import { theme } from "../fx/theme";
import { Robot2, pose2, Gest2 } from "../fx/RobotRig2";
import TL from "../../public/data/ep47-timeline.json";
import ICONS from "./icons.json";
import { wordFrame, wordIndex } from "../style4/dawoud/visemes";

/**
 * STYLE 2 · "Meet Muse" · 35 s PREVIEW.
 * Facts: ai.meta.com/muse and muse.ai (read via Firecrawl); availability per press reports. NOT official footage: Meta's videos and the Muse logo could not be fetched
 * (about.fb.com / muse.ai blocked), so every graphic is an ILLUSTRATIVE animation, labelled. Brand colours from muse.ai (#0064D4 / #FCFCFC / #111112).
 * Instagram and WhatsApp glyphs: simple-icons (CC0 data; trademarks belong to their owners).
 */
export const EP47_FRAMES = TL.frames;
const BLUE = "#0064D4", BLUE2 = "#005ABF", PALE = "#FCFCFC", INK = "#111112", SOFT = "#D7DCEB", DEEP = "#071a3a", CYAN = "#35F2FF", FONT = theme.body;
const SC = Object.fromEntries(TL.scenes.map((s) => [s.id, s])) as Record<string, { id: string; start: number; len: number }>;
const line = (id: string) => TL.lines.find((l) => l.id === id)!;
const wf = (id: string, w: string) => { const l = line(id); return wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - SC[l.scene].start; };
const sp = (f: number, at: number, d = 14) => easeOutCubic((f - at) / d);

const Tag: React.FC<{ t: string; dark?: boolean }> = ({ t, dark }) => <div style={{ position: "absolute", left: 40, right: 40, top: 62, fontFamily: theme.mono, fontSize: 23, letterSpacing: ".05em", color: dark ? "#9fc4ff" : "#4a5a7a" }}>{t}</div>;
const Glyph: React.FC<{ d: string; c: string; s: number }> = ({ d, c, s }) => <svg width={s} height={s} viewBox="0 0 24 24"><path d={d} fill={c} /></svg>;
const Card: React.FC<{ x: number; y: number; w: number; h?: number; at: number; dark?: boolean; rot?: [number, number]; children: React.ReactNode; z?: number }> = ({ x, y, w, h, at, dark, rot = [0, 0], children, z = 0 }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = sp(f, at, 16); const fl = Math.sin((f + x) / 24) * 6;
  return <div style={{ position: "absolute", left: x, top: y + (1 - k) * 60 + fl, width: w, height: h, opacity: k, transform: `perspective(1200px) rotateX(${rot[0]}deg) rotateY(${rot[1]}deg) translateZ(${z}px)`, background: dark ? "#0d2a5acc" : "#ffffffee", border: `2px solid ${dark ? "#2f6fd0" : SOFT}`, borderRadius: 26, boxShadow: dark ? "0 28px 60px #0008" : "0 24px 60px #0a3a8a33", padding: "18px 24px", boxSizing: "border-box", fontFamily: FONT }}>{children}</div>;
};
const Big: React.FC<{ t: string; at: number; y: number; size?: number; c?: string; w?: number }> = ({ t, at, y, size = 84, c = INK, w = 960 }) => {
  const f = useCurrentFrame(); if (f < at) return null; const k = sp(f, at, 14);
  return <div style={{ position: "absolute", left: (1080 - w) / 2, width: w, top: y + (1 - k) * 40, textAlign: "center", opacity: k, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-.02em", color: c }}>{t}</div>;
};
const Mail: React.FC<{ s: number; c: string }> = ({ s, c }) => <svg width={s} height={s} viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none" stroke={c} strokeWidth="1.8" /><path d="M3 7l9 7 9-7" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round" /></svg>;
const Cal: React.FC<{ s: number; c: string }> = ({ s, c }) => <svg width={s} height={s} viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2.5" fill="none" stroke={c} strokeWidth="1.8" /><path d="M3 10h18M8 3v4M16 3v4" stroke={c} strokeWidth="1.8" strokeLinecap="round" /><circle cx="9" cy="14.5" r="1.2" fill={c} /><circle cx="14" cy="14.5" r="1.2" fill={c} /><circle cx="9" cy="18" r="1.2" fill={c} /></svg>;
const Bg: React.FC<{ dark?: boolean; f: number }> = ({ dark, f }) => <AbsoluteFill style={{ background: dark ? `radial-gradient(circle at ${50 + 10 * Math.sin(f / 90)}% 30%, #0e3a86 0%, ${DEEP} 70%)` : `radial-gradient(circle at ${50 + 8 * Math.sin(f / 80)}% 22%, #dbe9ff 0%, ${PALE} 62%)` }} />;

// ---- S1 hook: official site copy as kinetic cards, robot enters and reacts
const TASKS = ["SORTS YOUR EMAIL", "BOOKS RESERVATIONS", "SHOPS FOR YOU", "MANAGES CALENDARS"];
const S1: React.FC = () => {
  const f = useCurrentFrame(); const z = 1 + 0.08 * (f / SC.s1.len);
  return <AbsoluteFill><Bg f={f} />
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <Big t="MEET META'S" at={4} y={250} size={92} c={BLUE} /><Big t="AI AGENT" at={10} y={350} size={150} c={INK} />
      {TASKS.map((t, i) => <Card key={t} x={i % 2 ? 560 : 70} y={640 + i * 130 + (i % 2) * 40} w={450} at={10 + i * 9} rot={[8, i % 2 ? -14 : 14]} z={i * 12}><div style={{ fontWeight: 900, fontSize: 36, color: BLUE }}>{t}</div></Card>)}
    </AbsoluteFill>
    <Tag t="TASKS AS DESCRIBED ON MUSE.AI · ILLUSTRATIVE ANIMATION, NOT MUSE FOOTAGE" />
  </AbsoluteFill>;
};

// ---- S2 cloud computer + browser (diagram of Meta's description)
const S2: React.FC = () => {
  const f = useCurrentFrame(); const t = easeInOutCubic(f / SC.s2.len); const cl = wf("l2", "cloud"), br = wf("l2", "browser");
  return <AbsoluteFill><Bg dark f={f} />
    <AbsoluteFill style={{ transform: `perspective(1400px) rotateX(${10 - 6 * t}deg) scale(${1 + 0.1 * t})` }}>
      <Big t="MUSE" at={2} y={190} size={170} c="#ffffff" />
      <Big t="has its own cloud computer" at={cl - 4} y={380} size={52} c={CYAN} />
      {f > cl - 4 && <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: "absolute", left: 0, top: 480, opacity: sp(f, cl - 4, 16) }}>
        <path d="M330 300c-60 0-96-40-86-86 8-38 44-62 82-54 22-54 100-70 150-30 20-24 62-22 84 4 52 4 82 52 62 90-14 28-42 36-70 36z" fill="#0f4fb0" stroke="#7fb6ff" strokeWidth="4" />
        <text x="540" y="260" textAnchor="middle" fontSize="44" fontWeight={900} fill="#fff" fontFamily="Inter, Arial">SECURE VM</text>
      </svg>}
      {f > br - 4 && <div style={{ position: "absolute", left: 120, top: 840, width: 840, height: 440, opacity: sp(f, br - 4, 16), transform: `translateY(${(1 - sp(f, br - 4, 16)) * 50}px)`, background: "#0a1f45ee", border: "3px solid #4d8ff0", borderRadius: 24, boxShadow: "0 30px 70px #0009", overflow: "hidden" }}>
        <div style={{ height: 56, background: "#12306a", display: "flex", alignItems: "center", gap: 12, padding: "0 20px" }}>{["#ff6b6b", "#ffd166", "#6ee7a8"].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}<div style={{ marginLeft: 16, flex: 1, height: 30, borderRadius: 15, background: "#0a1f45", color: "#9fc4ff", fontFamily: theme.mono, fontSize: 20, display: "flex", alignItems: "center", padding: "0 16px" }}>full browser</div></div>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ margin: "26px 34px 0", height: 28, width: `${40 + ((i * 37) % 50)}%`, borderRadius: 14, background: "#2e6fd9", opacity: 0.35 + 0.5 * clamp((f - br - i * 8) / 10) }} />)}
        <div style={{ position: "absolute", left: 130 + ((f * 5) % 520), top: 170 + 40 * Math.sin(f / 14), width: 0, height: 0, borderLeft: "16px solid #fff", borderTop: "10px solid transparent", borderBottom: "10px solid transparent", transform: "rotate(-20deg)" }} />
      </div>}
      {["PERSISTENT, ISOLATED LINUX COMPUTER", "YOU CAN INTERVENE AT ANY POINT"].map((c, i) => <Card key={c} x={110} y={1330 + i * 96} w={860} h={78} at={br + 20 + i * 18} dark><div style={{ fontWeight: 800, fontSize: 30, color: "#cfe3ff", letterSpacing: ".03em" }}>{c}</div></Card>)}
    </AbsoluteFill>
    <Tag dark t="PER META'S DESCRIPTION (AI.META.COM/MUSE) · DIAGRAM, NOT MUSE UI" />
  </AbsoluteFill>;
};

// ---- S3 connection network (3D tilt, data pathways)
const NODES = [{ k: "Instagram", x: 190, y: 760, w: "Instagram" }, { k: "email", x: 540, y: 600, w: "email" }, { k: "calendar", x: 890, y: 760, w: "calendar" }] as const;
const S3: React.FC = () => {
  const f = useCurrentFrame(); const cx = 540, cy = 1000; const t = easeInOutCubic(f / SC.s3.len);
  const wa = wf("l3", "WhatsApp"), bg = wf("l3", "background");
  const icon = (k: string) => k === "Instagram" ? <Glyph d={ICONS.instagram} c="#E4405F" s={78} /> : k === "email" ? <Mail s={80} c={BLUE} /> : <Cal s={80} c={BLUE} />;
  return <AbsoluteFill><Bg f={f} />
    <AbsoluteFill style={{ transform: `perspective(1500px) rotateX(${14 - 8 * t}deg) rotateZ(${-2 + 4 * t}deg) scale(${1 + 0.06 * t})`, transformOrigin: "540px 1000px" }}>
      <Big t="CONNECT" at={2} y={190} size={110} c={BLUE} />
      <svg width={1080} height={1500} style={{ position: "absolute", left: 0, top: 0 }}>
        {NODES.map((n, i) => { const at = wf("l3", n.w) - 6; if (f < at) return null; const k = clamp((f - at) / 22); const px = n.x + (cx - n.x) * k, py = n.y + 60 + (cy - n.y - 60) * k;
          return <g key={n.k}><line x1={n.x} y1={n.y + 60} x2={px} y2={py} stroke={BLUE} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" />
            {k >= 1 && [0, 1, 2].map((j) => { const q = ((f - at) / 40 + j / 3) % 1; return <circle key={j} cx={n.x + (cx - n.x) * q} cy={n.y + 60 + (cy - n.y - 60) * q} r={9} fill={CYAN} stroke={BLUE} strokeWidth={3} />; })}</g>; })}
        {f > wa - 6 && <path d={`M540 1130 C540 1250 270 1230 250 1380`} fill="none" stroke="#25D366" strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-f * 3} opacity={sp(f, wa - 6, 12)} />}
      </svg>
      {NODES.map((n) => { const at = wf("l3", n.w) - 8; return <Card key={n.k} x={n.x - 85} y={n.y - 80} w={170} h={140} at={at} z={30}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>{icon(n.k)}<div style={{ fontWeight: 800, fontSize: 24, color: INK }}>{n.k === "email" ? "Email" : n.k === "calendar" ? "Calendar" : "Instagram"}</div></div></Card>; })}
      <div style={{ position: "absolute", left: cx - 120, top: cy - 100, width: 240, height: 240, borderRadius: 120, background: `radial-gradient(circle at 35% 30%, #4aa0ff, ${BLUE})`, boxShadow: "0 30px 70px #0064d466", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.04 * Math.sin(f / 10)})` }}><span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "#fff", letterSpacing: "-.03em" }}>Muse</span></div>
      <Card x={50} y={1330} w={270} h={130} at={wa - 4} z={30}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><Glyph d={ICONS.whatsapp} c="#25D366" s={64} /><div style={{ fontWeight: 800, fontSize: 24, color: INK, lineHeight: 1.1 }}>Chat channel<br />WhatsApp</div></div></Card>
      {["RESEARCH", "ORGANIZE TASKS", "WORKS IN THE BACKGROUND"].map((c, i) => <Card key={c} x={340} y={1300 + i * 74} w={410} h={62} at={bg - 24 + i * 22}><div style={{ fontWeight: 900, fontSize: 23, color: BLUE, letterSpacing: ".02em", whiteSpace: "nowrap" }}>{c}</div></Card>)}
    </AbsoluteFill>
    <Tag t="CONNECTORS PER MUSE.AI · LOGOS: INSTAGRAM, WHATSAPP (OWNERS' TRADEMARKS) · ILLUSTRATIVE" />
  </AbsoluteFill>;
};

// ---- S4 saved Reel -> shopping list (illustrative example)
const ITEMS = ["Pasta", "Garlic", "Olive oil", "Parmesan"];
const S4: React.FC = () => {
  const f = useCurrentFrame(); const reel = wf("l4", "Reel"), list = wf("l4", "shopping");
  return <AbsoluteFill><Bg f={f} />
    <Big t="REEL → LIST" at={2} y={190} size={110} c={BLUE} />
    <Card x={80} y={430} w={420} h={640} at={Math.min(reel - 10, 16)} rot={[6, 16]} z={20}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Glyph d={ICONS.instagram} c="#E4405F" s={44} /><div style={{ fontWeight: 800, fontSize: 26, color: INK }}>Saved Reel</div></div>
      <div style={{ marginTop: 18, height: 380, borderRadius: 20, background: "linear-gradient(160deg,#ffe0a8,#ff9a76)", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 0, height: 0, borderLeft: "62px solid #fff", borderTop: "38px solid transparent", borderBottom: "38px solid transparent", opacity: 0.9 }} /></div>
      <div style={{ marginTop: 16, fontWeight: 800, fontSize: 28, color: INK }}>Pasta recipe</div><div style={{ fontWeight: 600, fontSize: 22, color: "#5b6b8a" }}>EXAMPLE</div>
    </Card>
    {ITEMS.map((it, i) => { const at = list + 4 + i * 9; if (f < at) return null; const k = clamp((f - at) / 26); const x = 330 + (640 - 330) * easeInOutCubic(k), y = 560 + i * 70 - 90 * Math.sin(k * Math.PI);
      return k < 1 ? <div key={it} style={{ position: "absolute", left: x, top: y, padding: "8px 18px", borderRadius: 20, background: BLUE, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 28, opacity: 1 - 0.2 * k }}>{it}</div> : null; })}
    <Card x={560} y={430} w={440} h={640} at={list - 6} rot={[6, -16]} z={20}>
      <div style={{ fontWeight: 900, fontSize: 36, color: BLUE }}>Shopping list</div>
      {ITEMS.map((it, i) => { const on = f > list + 4 + i * 9 + 26; return <div key={it} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 24, fontWeight: 800, fontSize: 34, color: INK, opacity: on ? 1 : 0.25 }}><span style={{ width: 40, height: 40, borderRadius: 10, border: `3px solid ${BLUE}`, color: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{on ? "✓" : ""}</span>{it}</div>; })}
    </Card>
    <Big t="ILLUSTRATIVE EXAMPLE · NOT A REAL MUSE RESULT" at={list + 50} y={1150} size={34} c="#4a5a7a" />
    <Tag t="SAVED-REEL SHOPPING LIST IS AN ANIMATED IDEA, NOT MUSE FOOTAGE" />
  </AbsoluteFill>;
};

// ---- S5 how to start: muse.ai, connect, delegate, approve
const S5: React.FC = () => {
  const f = useCurrentFrame(); const si = wf("l5", "sign"), ch = wf("l5", "choose"), ac = wf("l5", "access");
  const steps: [string, number][] = [["CONNECT.", si], ["DELEGATE.", ch], ["APPROVE.", ac]];
  return <AbsoluteFill><Bg dark f={f} />
    <Big t="Visit" at={2} y={190} size={60} c="#9fc4ff" /><Big t="muse.ai" at={8} y={260} size={170} c="#ffffff" />
    {steps.map(([t, at], i) => <Big key={t} t={t} at={at - 6} y={500 + i * 130} size={104} c={i === 2 ? CYAN : "#ffffff"} />)}
    {["Instagram", "Email", "Calendar"].map((n, i) => { const on = f > ch + 6 + i * 14; return <Card key={n} x={110} y={920 + i * 100} w={860} h={84} at={ch - 6 + i * 6} dark><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: 800, fontSize: 32, color: "#fff" }}>{n}</div><div style={{ width: 90, height: 44, borderRadius: 22, background: on ? "#2f8bff" : "#3a4a6a", position: "relative" }}><div style={{ position: "absolute", top: 5, left: on ? 51 : 5, width: 34, height: 34, borderRadius: 17, background: "#fff" }} /></div></div></Card>; })}
    {["ALLOW ONCE", "ALWAYS ALLOW", "DENY"].map((c, i) => <Card key={c} x={110 + i * 290} y={1250} w={270} h={74} at={ac - 4 + i * 10} dark><div style={{ textAlign: "center", fontWeight: 900, fontSize: 22, whiteSpace: "nowrap", color: i === 2 ? "#ff9a9a" : CYAN, letterSpacing: ".02em" }}>{c}</div></Card>)}
    <Tag dark t="STEPS AND CHOICES PER MUSE.AI / META FAQ · CONTROLS ILLUSTRATED, NOT MUSE SCREENS" />
  </AbsoluteFill>;
};

// ---- S6 closing
const S6: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Bg f={f} />
    <Big t="WOULD YOU" at={6} y={210} size={120} c={INK} /><Big t="USE MUSE?" at={14} y={330} size={150} c={BLUE} />
    <Big t="@agentoon.ai" at={50} y={620} size={72} c={INK} />
    <Big t="Availability varies by country. Check muse.ai. Agentoon.ai is not affiliated with Meta; Muse is a Meta product." at={60} y={1420} size={26} c="#4a5a7a" w={880} />
    <Tag t="SOURCES: MUSE.AI · AI.META.COM/MUSE · PRESS REPORTS (EU 7 DEC 2026, UK NOV, US 8 SEP)" />
  </AbsoluteFill>;
};
const Scn: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6 };

// ---- robot (present in every scene) + captions + wipes
const GE: Record<string, [string, "present" | "explain" | "point", number][]> = { l1: [["things", "explain", 40]], l2: [["Meta", "present", 40], ["cloud", "point", 40]], l3: [["Instagram", "point", 30], ["email", "point", 30], ["WhatsApp", "present", 36], ["background", "explain", 40]], l4: [["Reel", "present", 36], ["shopping", "point", 40]], l5: [["sign", "point", 36], ["choose", "present", 40]], l6: [["trust", "explain", 40], ["Follow", "point", 40]] };
const Cast: React.FC = () => {
  const f = useCurrentFrame(); const sc = TL.scenes.find((s) => f >= s.start && f < s.start + s.len)!.id; const big = sc === "s6";
  const gests: Gest2[] = TL.lines.flatMap((l) => (GE[l.id] ?? []).map(([w, t, hold]) => { const wi = Math.max(0, wordIndex(l.text, w)); const a = wordFrame(l.text, l.sf, l.ef, wi) - 4; return { type: t, from: a, to: a + hold, hand: "R" as const }; }));
  const p = pose2(f, { lip: { fps: 30, a: TL.lip }, speaking: TL.lines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 5 });
  const enter = easeOutCubic((f - 8) / 18); const W = big ? 380 : 250;
  const x = big ? 350 : 760 + (1 - enter) * 300; const y = big ? 720 : 1290;
  return <div style={{ position: "absolute", left: x, top: y, opacity: clamp(enter * 3) }}><Robot2 pose={p} width={W} shadow /></div>;
};
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const l = TL.lines.find((q) => f >= q.sf && f <= q.ef + 4); if (!l) return null;
  const parts = (l.text.replace(/\.ai/g, "․ai").match(/[^.?!]+[.?!]*\s*/g) ?? [l.text]).map((x) => x.replace(/․/g, "."));
  const tot = parts.reduce((n, x) => n + x.length, 0); let acc = l.sf; let cur = parts[parts.length - 1];
  for (const x of parts) { const d = ((l.ef - l.sf) * x.length) / tot; if (f < acc + d) { cur = x; break; } acc += d; }
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1660, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.18, color: "#fff", textShadow: "0 3px 12px #000c" }}><div style={{ display: "inline-block", background: "#0b2a60ee", borderRadius: 18, padding: "10px 24px", maxWidth: 940 }}>{cur}</div></div>;
};
const Wipe: React.FC = () => {
  const f = useCurrentFrame(); const s = TL.scenes.find((q) => q.start > 0 && Math.abs(f - q.start) <= 8); if (!s) return null;
  const k = (f - s.start + 8) / 16; const x = interpolate(k, [0, 0.5, 1], [-1200, 0, 1200]);
  return <div style={{ position: "absolute", top: 0, bottom: 0, left: x, width: 1200, background: `linear-gradient(90deg, ${BLUE}00, ${BLUE}, ${BLUE}00)`, opacity: 0.9, filter: "blur(14px)" }} />;
};
export const Ep47: React.FC = () => (
  <AbsoluteFill style={{ background: PALE }}>
    {TL.scenes.map((s) => { const C = Scn[s.id]; return <Sequence key={s.id} from={s.start} durationInFrames={s.len}><C /></Sequence>; })}
    <Cast /><Subs /><Wipe />
    <Audio src={staticFile("audio/ep47-mix.wav")} />
  </AbsoluteFill>
);
