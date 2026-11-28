import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Robot2, pose2, Gest2, Walk, walkDistance } from "../fx/RobotRig2";
import { clamp } from "../fx/math";
import TL from "../../public/data/ep32-timeline.json";
import CC from "../../public/data/ep32-cc.json";

/** Episode 32 · Style 2: 3 UI LIBRARIES THAT MAKE YOUR WEBSITES LOOK EXPENSIVE. PREVIEW.
 *  Engines: Blender 5.3 (three studio environments), Remotion (3D browser windows, typography, counters, transitions, robot rig, captions).
 *  All browser footage is REAL (Playwright recordings of the official sites / our local demo); animation around it is our own and is labelled. NOT an office episode. */
export const EP32_FRAMES = TL.frames as number;
type Ln = { id: string; who: "A" | "C"; scene: string; sf: number; ef: number };
const LINES = TL.lines as Ln[]; const WORDS = TL.words as { w: string; who: "A" | "C"; line: string; s: number; e: number }[];
const LN = (id: string) => LINES.find((l) => l.id === id)!;
const cue = (id: string, word: string, nth = 0) => { const ws = WORDS.filter((w) => w.line === id); const m = ws.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9@-]/g, "").includes(word.toLowerCase())); return (m[nth] ?? m[0] ?? { s: LN(id).sf }).s; };
const K = { ink: "#05060C", violet: "#8B5CF6", blue: "#38BDF8", orange: "#FF7A1A", white: "#F5F7FF", dim: "#9BA6C7", paper: "#FAFAFB", line: "rgba(160,180,255,.25)" };
const sans = '"Inter","DejaVu Sans",Arial,sans-serif'; const mono = '"DejaVu Sans Mono",ui-monospace,Menlo,monospace';
const E = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const pr = (f: number, a: number, b: number) => E((f - a) / (b - a));
const POP = { damping: 13, stiffness: 150, mass: 0.8 };
const useSp = (a: number, cfg = POP) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - a, fps, config: cfg }); };
const LA = TL.lipA as { fps: number; a: number[] };

/* ============ scenes (frames) ============ */
const SC = { hook: 0, skiper: LN("v2").sf - 6, anim: LN("v4").sf - 6, three: LN("v6").sf - 6, how: LN("v8").sf - 6, close: LN("v10").sf - 6 };
type Sc = keyof typeof SC; const SCN = Object.keys(SC) as Sc[];
const sceneAt = (f: number): Sc => { let r: Sc = "hook"; for (const s of SCN) if (f >= SC[s]) r = s; return r; };
const S1 = (s: Sc) => { const i = SCN.indexOf(s); return i === SCN.length - 1 ? EP32_FRAMES : SC[SCN[i + 1]]; };
const PLATE: Record<Sc, string> = { hook: "S1_dark", skiper: "S1_dark", anim: "S2_white", three: "S3_space", how: "S1_dark", close: "S3_space" };
const light = (s: Sc) => s === "anim";

/* ============ 3D browser window with REAL footage ============ */
const VDUR: Record<string, number> = { skiper_5: 280, skiper_32: 365, skiper_40: 272, skiper_docs: 265, anim_home: 555, anim_price: 450, threeui_lib: 413, threeui_tree: 550, threeui_globe: 458, threeui_halftone: 490, demo_before: 343, demo_after: 463 };
const Vid: React.FC<{ src: string; from?: number }> = ({ src, from = 0 }) => <Loop durationInFrames={Math.max(30, (VDUR[src] ?? 300) - from)}><OffthreadVideo src={staticFile(`ep32/rec/${src}.mp4`)} startFrom={from} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></Loop>;
const B3: React.FC<{ a: number; x: number; y: number; w?: number; src: string; from?: number; url: string; rx?: number; ry?: number; rz?: number; tz?: number; sway?: number; dark?: boolean; out?: number; z?: number; glow?: string }> = ({ a, x, y, w = 880, src, from = 0, url, rx = 8, ry = -14, rz = 0, tz = 0, sway = 6, dark = true, out, z = 40, glow = K.violet }) => {
  const f = useCurrentFrame(); const s = useSp(a, { damping: 16, stiffness: 110, mass: 1 }); const h = Math.round(w * 0.625) + 46; const o = (out ? 1 - pr(f, out, out + 10) : 1);
  const swx = Math.sin((f + x) / 24) * sway, swy = Math.cos((f + y) / 30) * sway * 0.6; const mx = 50 + 40 * Math.sin(f / 22), my = 50 + 30 * Math.cos(f / 17);
  return (<div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: clamp(s * 1.8) * o, zIndex: z, transform: `perspective(1800px) translateZ(${tz + (1 - s) * -500}px) rotateX(${rx + swy + (1 - s) * 20}deg) rotateY(${ry + swx + (1 - s) * 40}deg) rotateZ(${rz}deg)`, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background: dark ? "#0b0d14" : "#fff", boxShadow: `0 40px 80px rgba(0,0,0,.55), 0 0 50px ${glow}66`, border: `2px solid ${dark ? "rgba(160,180,255,.3)" : "rgba(0,0,0,.12)"}` }}>
      <div style={{ height: 46, background: dark ? "#161a26" : "#eceef4", display: "flex", alignItems: "center", gap: 10, padding: "0 16px" }}>{["#ff5f56", "#ffbd2e", "#27c93f"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: "50%", background: c }} />)}<div style={{ flex: 1, marginLeft: 12, background: dark ? "#0b0d14" : "#fff", borderRadius: 14, padding: "5px 14px", fontSize: 20, color: dark ? K.dim : "#3B4670", fontFamily: mono, whiteSpace: "nowrap", overflow: "hidden" }}>{url}</div></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0 }}><Vid src={src} from={from} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0, background: `radial-gradient(circle at ${mx}% ${my}%, rgba(255,255,255,.16), rgba(255,255,255,0) 32%)`, mixBlendMode: "overlay", pointerEvents: "none" }} />
    </div></div>);
};
const Tag: React.FC<{ x: number; y: number; text: string; c?: string; a: number; size?: number; light?: boolean }> = ({ x, y, text, c = K.blue, a, size = 26, light: lt }) => { const s = useSp(a); return <div style={{ position: "absolute", left: x, top: y, transform: `translateX(-50%) scale(${0.7 + 0.3 * s})`, opacity: clamp(s * 2), padding: "6px 16px", borderRadius: 12, border: `3px solid ${c}`, background: lt ? "rgba(255,255,255,.9)" : "rgba(6,8,16,.85)", color: lt ? "#111" : c, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", fontFamily: sans, letterSpacing: 1, zIndex: 70 }}>{text}</div>; };
const Kin: React.FC<{ text: string; a: number; y: number; size?: number; c?: string; out?: number; x?: number; align?: "center" | "left" }> = ({ text, a, y, size = 96, c = K.white, out, x = 0, align = "center" }) => { const f = useCurrentFrame(); const o = out ? 1 - pr(f, out, out + 8) : 1; return (<div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, textAlign: align, fontFamily: sans, fontWeight: 900, fontSize: size, color: c, letterSpacing: 1, zIndex: 66, opacity: o, lineHeight: 1.02 }}>{text.split("").map((ch, i) => { const s = spring({ frame: f - a - i * 1.1, fps: 30, config: { damping: 10, stiffness: 190, mass: 0.6 } }); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `perspective(700px) rotateX(${(1 - s) * -70}deg) translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>{ch}</span>; })}</div>); };
const Logo3D: React.FC<{ src: string; a: number; x: number; y: number; w: number; light?: boolean; out?: number }> = ({ src, a, x, y, w, light: lt, out }) => { const f = useCurrentFrame(); const s = useSp(a, { damping: 12, stiffness: 90, mass: 1 }); const o = out ? 1 - pr(f, out, out + 10) : 1; const spin = (1 - s) * 540; const ring = pr(f, a + 4, a + 26);
  return (<div style={{ position: "absolute", left: x - w / 2, top: y, width: w, zIndex: 68, opacity: clamp(s * 2) * o, perspective: 900 }}>
    <div style={{ position: "absolute", left: "50%", top: "50%", width: w * (0.6 + ring * 1.4), height: w * (0.6 + ring * 1.4), marginLeft: -w * (0.3 + ring * 0.7), marginTop: -w * (0.3 + ring * 0.7), borderRadius: "50%", border: `3px solid ${K.violet}`, opacity: (1 - ring) * 0.8 }} />
    <div style={{ transform: `rotateY(${spin}deg) scale(${0.6 + 0.4 * s})`, background: lt ? "rgba(255,255,255,.92)" : "rgba(8,10,20,.9)", border: `2px solid ${lt ? "rgba(0,0,0,.1)" : K.line}`, borderRadius: 20, padding: "14px 22px", boxShadow: "0 20px 50px rgba(0,0,0,.4)" }}><Img src={staticFile(src)} style={{ width: "100%", display: "block", filter: lt ? "none" : "none" }} /></div></div>); };
const Count: React.FC<{ to: number; a: number; dur: number; size: number; c: string; suffix?: string }> = ({ to, a, dur, size, c, suffix = "" }) => { const f = useCurrentFrame(); const t = pr(f, a, a + dur); const v = Math.round(to * t); const digits = String(to).length; const s = String(v).padStart(digits, "0"); return <div style={{ fontFamily: sans, fontWeight: 900, fontSize: size, color: c, fontVariantNumeric: "tabular-nums", letterSpacing: -2, display: "flex", justifyContent: "center" }}>{s.split("").map((d, i) => <span key={i} style={{ display: "inline-block", width: size * 0.62, height: size, overflow: "hidden", position: "relative" }}><span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: -((Number(d) + (i < s.length - 1 ? 0 : 0)) * size) + 0, transform: `translateY(${(1 - t) * -size * 0.2}px)`, lineHeight: 1 }}>{Array.from({ length: 10 }, (_, k) => <div key={k} style={{ height: size, lineHeight: `${size}px` }}>{k}</div>)}</span></span>)}{suffix ? <span style={{ fontSize: size * 0.5, alignSelf: "flex-end", marginLeft: 6 }}>{suffix}</span> : null}</div>; };

/* ============ robot (stage presenter, full body) ============ */
const ENTER: Walk = { from: 0, to: 70, ramp: 14, amp: 22, stepsPerSec: 2.0 };
const RGEST: Gest2[] = (() => { const g: Gest2[] = []; let alt = 0; LINES.forEach((l) => { let t = l.sf + 3; while (t < l.ef - 6) { const len = Math.min(l.ef - t, 40 + (alt % 3) * 12); const type = alt % 3 === 0 ? "explain" : alt % 3 === 1 ? "both" : "present"; g.push({ type, from: t, to: t + len, hand: alt % 2 ? "R" : "L" }); t += len + 4; alt++; } });
  g.push({ type: "point", from: LN("v2").sf + 40, to: LN("v2").sf + 110, hand: "R", angle: -50 }); g.push({ type: "point", from: LN("v4").sf + 30, to: LN("v4").sf + 100, hand: "L", angle: -50 }); g.push({ type: "point", from: LN("v6").sf + 30, to: LN("v6").sf + 100, hand: "R", angle: -50 }); g.push({ type: "point", from: LN("v9").sf + 20, to: LN("v9").sf + 80, hand: "L", angle: -50 }); return g; })();
const RX = (f: number, sc: Sc) => { const base: Record<Sc, number> = { hook: 540, skiper: 280, anim: 860, three: 300, how: 540, close: 540 }; const to = base[sc]; if (f < ENTER.to) { const d = clamp(walkDistance(Math.min(f, ENTER.to), ENTER) / walkDistance(ENTER.to, ENTER)); return 90 + (540 - 90) * d; } const ps = SCN[Math.max(0, SCN.indexOf(sc) - 1)]; const from = base[ps]; const t = pr(f, SC[sc], SC[sc] + 24); return sc === "hook" ? 540 : from + (to - from) * t; };
const Presenter: React.FC = () => { const f = useCurrentFrame(); const sc = sceneAt(f); const speaking: [number, number][] = LINES.map((l) => [l.sf, l.ef + 4]);
  const p = pose2(f, { lip: LA, speaking, gestures: RGEST, walks: [ENTER], seed: 21 }); const x = RX(f, sc); const rw = 400; const feet = 1750; const flip = sc === "skiper" || sc === "three" ? false : false;
  const hop = f > SC.close + 150 ? Math.abs(Math.sin(f / 5)) * 10 : 0; if (f > SC.close + 120) p.happy = true; if (f > SC.close + 120) { p.armL = 150; p.armR = -150; p.extL = p.extR = 1.1; }
  return (<div style={{ position: "absolute", inset: 0, zIndex: 80, pointerEvents: "none" }}><div style={{ position: "absolute", left: x - rw * 0.55, top: feet - 14 * rw / 200, width: rw * 1.1, height: 26 * rw / 200, borderRadius: "50%", background: "rgba(0,0,0,.45)", filter: "blur(8px)" }} />
    <div style={{ position: "absolute", left: x - rw / 2, top: feet - rw * 1.4 * (272 / 280) - hop, transform: flip ? "scaleX(-1)" : undefined }}><Robot2 pose={p} width={rw} shadow={false} rim /></div></div>); };

/* ============ per-scene motion graphics ============ */
const Code: React.FC<{ a: number; x: number; y: number; w: number; lines: { t: string; c?: string }[]; title: string }> = ({ a, x, y, w, lines, title }) => { const f = useCurrentFrame(); const s = useSp(a, { damping: 18, stiffness: 100, mass: 1 }); return (<div style={{ position: "absolute", left: x - w / 2, top: y + Math.sin(f / 22 + x) * 8, width: w, opacity: clamp(s * 2), transform: `perspective(1200px) rotateY(${(1 - s) * 40 - 8}deg) scale(${0.85 + 0.15 * s})`, borderRadius: 16, background: "rgba(10,12,22,.94)", border: `2px solid ${K.line}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)", fontFamily: mono, zIndex: 60 }}><div style={{ padding: "8px 16px", fontFamily: sans, fontWeight: 800, fontSize: 18, color: K.dim, letterSpacing: 1.5, borderBottom: `1px solid ${K.line}` }}>{title}</div><div style={{ padding: "12px 16px", fontSize: 22, lineHeight: 1.45, color: "#DDE4FF", whiteSpace: "pre" }}>{lines.map((l, i) => { const n = Math.floor((f - a - 10 - i * 22) * 1.6); return <div key={i} style={{ color: l.c ?? "#DDE4FF" }}>{n > 0 ? l.t.slice(0, n) : ""}</div>; })}</div></div>); };
const Xfer: React.FC<{ a: number; x1: number; y1: number; x2: number; y2: number }> = ({ a, x1, y1, x2, y2 }) => { const f = useCurrentFrame(); return (<>{Array.from({ length: 8 }, (_, i) => { const t = clamp((f - a - i * 5) / 40); if (t <= 0 || t >= 1) return null; const e = E(t); const cx = x1 + (x2 - x1) * e, cy = y1 + (y2 - y1) * e - Math.sin(Math.PI * e) * 160; return <div key={i} style={{ position: "absolute", left: cx - 22, top: cy - 9, width: 44, height: 18, borderRadius: 9, background: i % 2 ? K.blue : K.violet, boxShadow: `0 0 20px ${i % 2 ? K.blue : K.violet}`, opacity: Math.sin(Math.PI * t), zIndex: 72 }} />; })}</>); };

const Ov: Record<Sc, React.FC> = {
  hook: () => { const f = useCurrentFrame(); const flip = pr(f, 50, 88); const W = 620; const H = Math.round(W * 0.625) + 46; const out = LN("v2").sf - 14;
    return (<>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", zIndex: 30, fontFamily: sans, fontWeight: 900, fontSize: 420, color: "rgba(255,122,26,.30)", lineHeight: 1, opacity: 1 - pr(f, out, out + 10) }}>0<span style={{ display: "inline-block", transform: `translateY(${(1 - pr(f, 6, 30)) * -80}px)`, opacity: pr(f, 6, 30) }}>3</span></div>
      <B3 a={2} x={250} y={830} w={470} src="threeui_tree" url="3D website interface" rx={6} ry={22} rz={-4} sway={8} z={42} out={out} />
      <B3 a={8} x={850} y={800} w={440} src="anim_home" from={20} url="creative typography" rx={4} ry={-24} rz={3} sway={8} z={44} glow={K.orange} out={out} />
      <div style={{ position: "absolute", left: 540 - W / 2, top: 760, width: W, height: H, zIndex: 50, perspective: 1800, opacity: 1 - pr(f, out, out + 10) }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip * 180}deg)` }}>
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}><B3 a={0} x={W / 2} y={H / 2} w={W} src="demo_before" url="plain website" rx={0} ry={0} sway={0} dark={false} z={1} glow="#888" /></div>
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}><B3 a={0} x={W / 2} y={H / 2} w={W} src="skiper_5" from={10} url="skiper-ui.com · live preview" rx={0} ry={0} sway={0} z={1} glow={K.blue} /></div></div></div>
      <Kin text="3 UI LIBRARIES" a={4} y={415} size={84} c={K.white} out={out} />
      <Kin text="THAT MAKE WEBSITES" a={14} y={505} size={46} c={K.dim} out={out} /><Kin text="LOOK EXPENSIVE" a={22} y={552} size={66} c={K.orange} out={out} />
    </>); },
  skiper: () => { const f = useCurrentFrame(); const a0 = SC.skiper; const L = (x: number) => x - a0; const tDocs = L(LN("v3").sf);
    return (<>
      <Logo3D src="ep32/logos/skiper.png" a={4} x={300} y={420} w={300} light />
      <Tag x={760} y={440} text="REACT COMPONENTS" a={L(cue("v2", "animated"))} c={K.blue} /><Tag x={760} y={500} text="PREMIUM INTERACTIONS" a={L(cue("v2", "interactive")) + 6} c={K.violet} />
      <B3 a={16} x={540} y={760} w={860} src="skiper_5" from={10} url="skiper-ui.com/v1/skiper5 · public preview" rx={10} ry={-16} sway={7} out={tDocs + 10} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 90 + i * 330, top: 1060 + Math.sin((f + i * 20) / 18) * 14, width: 250, height: 120, borderRadius: 16, background: "rgba(14,16,30,.9)", border: `2px solid ${[K.blue, K.violet, K.orange][i]}`, padding: 14, color: K.white, fontFamily: sans, fontWeight: 800, fontSize: 24, opacity: pr(f, L(cue("v2", "cards")) + i * 8, L(cue("v2", "cards")) + 20 + i * 8) * (1 - pr(f, tDocs + 10, tDocs + 20)), transform: `perspective(900px) rotateY(${-14 + i * 12}deg) rotateX(8deg)`, zIndex: 56 }}>{["Interactive cards", "Creative carousels", "Smooth scroll"][i]}<div style={{ fontSize: 16, color: K.dim, marginTop: 6, fontWeight: 600 }}>skiper-ui.com</div></div>)}
      <B3 a={tDocs + 6} x={300} y={690} w={540} src="skiper_docs" url="skiper-ui.com/docs/quick-start" rx={6} ry={18} sway={5} z={44} />
      <Code a={tDocs + 16} x={760} y={900} w={470} title="TERMINAL · documented command" lines={[{ t: "$ npx shadcn add @skiper-ui/skiper40", c: "#7ee787" }, { t: "✔ Created src/components/ui/skiper-ui/skiper40.tsx", c: "#9BA6C7" }]} />
      <Xfer a={tDocs + 36} x1={380} y1={800} x2={700} y2={930} />
      <Tag x={760} y={780} text="FREE: skiper40 · PRO needs a license" a={tDocs + 50} c={K.orange} size={22} />
    </>); },
  anim: () => { const f = useCurrentFrame(); const a0 = SC.anim; const L = (x: number) => x - a0; const tc = L(cue("v4", "hundreds")); const tx = L(cue("v4", "scrolling")); const tp = L(LN("v5").sf);
    return (<>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,.0), rgba(250,250,252,.55))", zIndex: 36 }} />
      <Logo3D src="ep32/logos/anim.png" a={4} x={330} y={420} w={420} />
      <div style={{ position: "absolute", left: 740, top: 430, zIndex: 66, transform: "translateX(-50%)", opacity: pr(f, tc - 6, tc + 6) }}><Count to={300} a={tc} dur={40} size={150} c="#111" suffix="" /></div>
      <div style={{ position: "absolute", left: 380, right: 20, top: 590, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 22, color: "#111", letterSpacing: 2, opacity: pr(f, tc + 20, tc + 34), zIndex: 66 }}>PRO-LEVEL COMPONENTS · as advertised</div>
      <div style={{ position: "absolute", left: -1200 + pr(f, tx - 10, tx + 90) * 1500, top: 680, zIndex: 40, whiteSpace: "nowrap", fontFamily: sans, fontWeight: 900, fontSize: 200, letterSpacing: -6, backgroundImage: `url(${staticFile("ep32/rec/anim_home.png")})`, backgroundSize: "cover", backgroundPosition: "center 30%", WebkitBackgroundClip: "text", color: "transparent", opacity: 0.95 }}>SCROLL • TEXT • WEBGL</div>
      <B3 a={tx} x={290} y={960} w={520} src="anim_home" url="animmasterlib.dev" rx={4} ry={16} dark sway={6} z={44} glow={K.orange} out={tp} />
      <B3 a={tx + 12} x={640} y={1050} w={460} src="anim_home" from={150} url="component categories" rx={4} ry={-18} sway={6} z={46} glow={K.orange} out={tp} />
      <B3 a={tp + 2} x={540} y={900} w={820} src="anim_price" url="animmasterlib.dev · one-time purchase" rx={6} ry={-10} sway={5} z={48} glow={K.orange} />
      {["Scroll", "Text", "Mouse", "WebGL", "Page transitions"].map((t, i) => <Tag key={t} x={140 + i * 200} y={1200 + (i % 2) * 40} text={t} a={tx + 20 + i * 8} c={K.orange} size={22} light />)}
      <Tag x={540} y={1200} text="FILES AFTER PURCHASE · NO NPM PACKAGE" a={tp + 20} c="#111" size={22} light />
    </>); },
  three: () => { const f = useCurrentFrame(); const a0 = SC.three; const L = (x: number) => x - a0; const ex = pr(f, L(LN("v6").sf) + 20, L(LN("v6").sf) + 70); const fly = f - a0;
    const panels = [["threeui_tree", "Generative Tree"], ["threeui_globe", "Globe Type Study"], ["threeui_halftone", "Halftone Flow"], ["threeui_lib", "ThreeUI library"]] as const;
    return (<>
      <Logo3D src="ep32/logos/threeui.png" a={4} x={330} y={420} w={330} light out={L(cue("v6", "move")) + 30} />
      <Tag x={760} y={450} text="IMMERSIVE 3D EXPERIENCES" a={L(cue("v6", "interactive")) - 10} c={K.blue} />
      <B3 a={8} x={540} y={780} w={880} src="threeui_lib" from={20} url="21st.dev/@mengto/library/threeui" rx={ex * 18} ry={-14 + ex * 14} sway={5} z={44} glow={K.blue} out={L(LN("v6").sf) + 80} />
      {panels.map(([s, t], i) => { const t0 = L(LN("v6").sf) + 70 + i * 62; const z = -2000 + (f - t0) * 14; const p = pr(f, t0, t0 + 18); const wob = Math.sin((f + i * 30) / 26); return (<div key={s} style={{ position: "absolute", left: 540 - 420 + (i % 2 ? 110 : -110), top: 560 + (i % 2 ? 60 : -20) + wob * 18, width: 840, opacity: clamp(p * 2) * (1 - pr(f, t0 + 110, t0 + 140)), zIndex: 44 + i, transform: `perspective(1400px) translateZ(${Math.min(z, 260)}px) rotateY(${(i % 2 ? -18 : 18) + wob * 4}deg) rotateX(6deg)` }}><B3 a={0} x={420} y={266} w={840} src={s} from={30} url={`21st.dev · ${t}`} rx={0} ry={0} sway={0} z={1} glow={K.blue} /></div>); })}
      <Tag x={540} y={1170} text="REAL INTERACTIVE PREVIEWS · OPEN SOURCE (MENG TO) · SOURCE NEEDS A FREE 21ST ACCOUNT" a={L(cue("v7", "open")) - 8} c={K.violet} size={19} />
    </>); },
  how: () => { const f = useCurrentFrame(); const a0 = SC.how; const L = (x: number) => x - a0; const t8 = L(LN("v8").sf); const t9 = L(LN("v9").sf); const steps = ["FIND YOUR COMPONENT", "CHECK REQUIREMENTS AND LICENSE", "INTEGRATE WITH CLAUDE CODE", "TEST THE WEBSITE", "DEPLOY"]; const st = [cue("v8", "choose"), cue("v8", "check"), cue("v8", "ask"), cue("v9", "test"), cue("v9", "before")].map((x) => x - a0); const sl = pr(f, t9 + 40, t9 + 90); const cc = CC.steps as string[][];
    return (<>
      <Kin text="WITH CLAUDE CODE" a={2} y={420} size={60} c={K.white} out={t8 + 30} />
      {["ep32/logos/skiper.png", "ep32/logos/anim.png", "ep32/logos/threeui.png"].map((s, i) => { const p = pr(f, 4 + i * 6, 24 + i * 6) * (1 - pr(f, t8 + 20, t8 + 40)); return <div key={s} style={{ position: "absolute", left: 90 + i * 320, top: 560 + Math.sin((f + i * 24) / 18) * 12, width: 280, opacity: p, zIndex: 50, transform: `perspective(900px) rotateY(${Math.sin((f + i * 30) / 30) * 25}deg)`, background: "rgba(12,14,26,.9)", border: `2px solid ${K.line}`, borderRadius: 18, padding: 16 }}><Img src={staticFile(s)} style={{ width: "100%", display: "block" }} /></div>; })}
      {steps.map((s, i) => <div key={s} style={{ position: "absolute", left: 40, top: 430 + i * 62, width: 470, padding: "8px 14px", borderRadius: 12, border: `2px solid ${f > st[i] ? K.orange : K.line}`, background: "rgba(8,10,20,.88)", color: f > st[i] ? "#fff" : K.dim, fontFamily: sans, fontWeight: 900, fontSize: 21, letterSpacing: 1, opacity: pr(f, st[i] - 8, st[i] + 6) * (1 - pr(f, t9 + 100, t9 + 120)), transform: `translateX(${(1 - pr(f, st[i] - 8, st[i] + 6)) * -60}px)`, zIndex: 60 }}><span style={{ color: K.orange, marginRight: 10 }}>{i + 1}</span>{s}</div>)}
      <div style={{ position: "absolute", left: 540, top: 430, width: 520, zIndex: 58, opacity: pr(f, st[2] + 4, st[2] + 18) * (1 - pr(f, t9 + 34, t9 + 46)), fontFamily: mono }}>
        <div style={{ borderRadius: 16, background: "rgba(10,12,22,.95)", border: `2px solid ${K.orange}`, padding: 14, boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}>
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 17, color: K.orange, letterSpacing: 2 }}>REAL CLAUDE CODE RUN · claude -p · isolated demo</div>
          <div style={{ marginTop: 6, fontSize: 17, color: "#DDE4FF", lineHeight: 1.35 }}>“{(CC.request as string).slice(0, 118)}…”</div>
          {cc.map(([k, t], i) => { const on = f > st[2] + 24 + i * 12; return <div key={i} style={{ marginTop: 5, fontSize: 17, opacity: on ? 1 : 0, color: k === "bash" ? "#7ee787" : "#cfd8ff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{on ? "✔ " : ""}{k === "bash" ? "$ " : k + " "}{t}</div>; })}</div></div>
      <div style={{ position: "absolute", left: 100, top: 520, width: 880, height: 600, zIndex: 56, opacity: pr(f, t9 + 20, t9 + 34), transform: `perspective(1600px) rotateX(5deg) rotateY(${-6 + sl * 6}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", boxShadow: `0 40px 80px rgba(0,0,0,.55), 0 0 50px ${K.orange}55`, border: `2px solid ${K.line}`, background: "#fff" }}>
          <div style={{ position: "absolute", inset: 0 }}><Vid src="demo_before" /></div>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - sl * 100}% 0 0)` }}><Vid src="demo_after" from={90} /></div>
          <div style={{ position: "absolute", left: `${sl * 100}%`, top: 0, bottom: 0, width: 4, background: K.orange, boxShadow: `0 0 20px ${K.orange}` }} />
          <div style={{ position: "absolute", left: 14, top: 12, padding: "3px 12px", borderRadius: 8, background: "rgba(0,0,0,.75)", color: "#fff", fontFamily: sans, fontWeight: 900, fontSize: 20 }}>BEFORE · plain site</div>
          <div style={{ position: "absolute", right: 14, top: 12, padding: "3px 12px", borderRadius: 8, background: "rgba(255,122,26,.9)", color: "#111", fontFamily: sans, fontWeight: 900, fontSize: 20, opacity: sl }}>AFTER · skiper40 section</div></div></div>
      <div style={{ position: "absolute", left: 770, top: 790, width: 230, height: 470, zIndex: 62, opacity: pr(f, t9 + 60, t9 + 76), transform: `perspective(1200px) rotateY(${-16 + Math.sin(f / 30) * 4}deg)`, borderRadius: 34, border: "6px solid #1b1e2b", overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,.6)", background: "#fff" }}><Img src={staticFile("ep32/rec/mobile.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></div>
      <Tag x={540} y={1190} text="REAL RESULT · mobile layout · reduced-motion handled in code" a={t9 + 70} c={K.orange} size={20} />
    </>); },
  close: () => { const f = useCurrentFrame(); const a0 = SC.close; const L = (x: number) => x - a0; const cards = [["ep32/logos/skiper.png", "MODERN COMPONENTS", K.blue, true], ["ep32/logos/anim.png", "CREATIVE ANIMATIONS", K.orange, false], ["ep32/logos/threeui.png", "IMMERSIVE 3D", K.violet, true]] as const; const tl = L(cue("v10", "follow")); const logo = pr(f, tl + 20, tl + 60);
    return (<>
      {cards.map(([src, t, c, lt], i) => { const p = pr(f, 6 + i * 10, 30 + i * 10); const rot = Math.sin((f + i * 40) / 26) * 14; return (<div key={t} style={{ position: "absolute", left: 60 + i * 330, top: 520 + (i === 1 ? -30 : 20) + Math.sin((f + i * 30) / 20) * 10, width: 300, height: 300, zIndex: 52, opacity: p * (1 - logo), transform: `perspective(1000px) rotateY(${rot}deg) rotateX(8deg) translateZ(${(1 - p) * -400}px)`, borderRadius: 22, background: lt ? "rgba(255,255,255,.95)" : "#0c0f1c", border: `3px solid ${c}`, boxShadow: `0 30px 70px rgba(0,0,0,.5), 0 0 40px ${c}55`, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}><Img src={staticFile(src)} style={{ width: "100%", filter: lt ? "none" : "none" }} /><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 28, color: lt ? "#111" : c, letterSpacing: 1 }}>{t}</div></div>); })}
      <Kin text="SAVE THESE 3 LIBRARIES" a={L(cue("v10", "save")) - 6} y={430} size={62} c={K.white} out={tl + 40} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", zIndex: 70, opacity: logo, transform: `scale(${0.6 + 0.4 * logo})` }}>
        <div style={{ position: "relative", display: "inline-block" }}><div style={{ position: "absolute", left: "50%", top: "50%", width: 520 * (0.4 + logo), height: 520 * (0.4 + logo), marginLeft: -260 * (0.4 + logo), marginTop: -260 * (0.4 + logo), borderRadius: "50%", border: `4px solid ${K.orange}`, opacity: 1 - logo * 0.7 }} />
          <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 120, color: K.white, letterSpacing: 4, position: "relative" }}>AGENTOON<span style={{ color: K.orange }}>.AI</span></div></div>
        <div style={{ marginTop: 20, display: "inline-block", padding: "16px 46px", borderRadius: 50, background: `linear-gradient(90deg, ${K.orange}, #FFB454)`, fontFamily: sans, fontWeight: 900, fontSize: 52, color: "#1a0d05", opacity: pr(f, tl + 50, tl + 70) }}>FOLLOW @AGENTOON.AI</div>
        <div style={{ marginTop: 16, fontFamily: sans, fontWeight: 800, fontSize: 24, color: K.dim, letterSpacing: 2, opacity: pr(f, tl + 70, tl + 90) }}>Real AI Tools • Skills • Automation</div></div>
    </>); },
};

/* ============ captions ============ */
const Caps: React.FC = () => {
  const f = useCurrentFrame(); const idx = WORDS.findIndex((w) => f < w.e); const i = idx < 0 ? WORDS.length - 1 : Math.max(0, idx); const w0 = WORDS[i]; if (f < 3 || f > LN("v10").ef + 12) return null; const lt = light(sceneAt(f));
  const line = WORDS.filter((w) => w.line === w0.line); const lw = line.indexOf(w0); const chunk = Math.floor(lw / 5) * 5; const shown = line.slice(chunk, chunk + 5);
  return (<div style={{ position: "absolute", left: 30, right: 30, top: 205, height: 190, borderRadius: 28, background: lt ? "rgba(255,255,255,.92)" : "rgba(6,8,16,.88)", border: `1.5px solid ${lt ? "rgba(0,0,0,.12)" : K.line}`, zIndex: 95, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.35)" }}>
    <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: "2px 12px", fontFamily: sans, fontWeight: 900, fontSize: 56, color: lt ? "#111" : "#fff", lineHeight: 1.12 }}>
      {shown.map((w, q) => { const act = chunk + q === lw; const p = act ? spring({ frame: f - w.s, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } }) : 1; return <span key={w.s + "_" + q} style={{ padding: "0 8px", borderRadius: 10, background: act ? K.orange : "transparent", color: act ? "#111" : lt ? "#111" : "#fff", transform: `scale(${act ? 0.92 + 0.08 * p : 1})`, display: "inline-block" }}>{w.w}</span>; })}</div></div>);
};

/* ============ world: studio plate + page transitions ============ */
const Studio: React.FC = () => { const f = useCurrentFrame(); const sc = sceneAt(f); const prev = SCN[Math.max(0, SCN.indexOf(sc) - 1)]; const t = pr(f, SC[sc], SC[sc] + 18); const drift = 1.03 + 0.04 * Math.sin(f / 90);
  const Plate: React.FC<{ n: string; o?: number; clip?: string }> = ({ n, o = 1, clip }) => <div style={{ position: "absolute", inset: 0, opacity: o, clipPath: clip, transform: `scale(${drift})`, transformOrigin: "50% 80%" }}><Img src={staticFile(`ep32/plates/${n}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /></div>;
  const ang = sc === "anim" ? `polygon(0 0, ${t * 140}% 0, ${t * 140 - 40}% 100%, 0 100%)` : sc === "three" ? `circle(${t * 160}% at 50% 70%)` : sc === "how" ? `inset(0 ${100 - t * 100}% 0 0)` : sc === "close" ? `circle(${t * 160}% at 50% 40%)` : sc === "skiper" ? `inset(${100 - t * 100}% 0 0 0)` : undefined;
  return (<div style={{ position: "absolute", inset: 0, background: K.ink }}>{sc !== "hook" && t < 1 ? <Plate n={PLATE[prev]} /> : null}<Plate n={PLATE[sc]} clip={t < 1 ? ang : undefined} />{light(sc) ? null : <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,.5) 100%)" }} />}</div>); };

export const Ep32: React.FC = () => (
  <AbsoluteFill style={{ background: K.ink }}>
    <Audio src={staticFile("audio/ep32-mix.wav")} />
    <Studio />
    {SCN.map((s) => { const O = Ov[s]; return <Sequence key={s} from={SC[s]} durationInFrames={S1(s) - SC[s] + 10} layout="none"><O /></Sequence>; })}
    <Presenter />
    <div style={{ position: "absolute", left: 40, top: 92, zIndex: 96, fontFamily: sans, fontWeight: 900, fontSize: 30, color: light(sceneAt(useCurrentFrame())) ? "#111" : K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.orange }}>.AI</span></div>
    <Caps />
    <div style={{ position: "absolute", left: 30, right: 30, top: 1830, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 16, color: light(sceneAt(useCurrentFrame())) ? "rgba(0,0,0,.6)" : "rgba(245,247,255,.6)", zIndex: 96 }}>Real browser footage of the official sites and a local demo · animation around it is Agentoon.ai's own · not an endorsement</div>
  </AbsoluteFill>
);
export const Ep32Cover: React.FC = () => { const Win: React.FC<{ src: string; x: number; y: number; w: number; ry: number; rz: number; c: string }> = ({ src, x, y, w, ry, rz, c }) => (<div style={{ position: "absolute", left: x - w / 2, top: y, width: w, borderRadius: 16, overflow: "hidden", transform: `perspective(1600px) rotateY(${ry}deg) rotateZ(${rz}deg)`, boxShadow: `0 40px 80px rgba(0,0,0,.6), 0 0 50px ${c}88`, border: "2px solid rgba(160,180,255,.35)", background: "#0b0d14" }}><div style={{ height: 34, background: "#161a26", display: "flex", gap: 8, alignItems: "center", padding: "0 12px" }}>{["#ff5f56", "#ffbd2e", "#27c93f"].map((q) => <span key={q} style={{ width: 11, height: 11, borderRadius: "50%", background: q }} />)}</div><Img src={staticFile(src)} style={{ width: "100%", display: "block" }} /></div>);
  return (<AbsoluteFill style={{ background: K.ink }}><Img src={staticFile("ep32/plates/S1_dark.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 560, color: "rgba(255,122,26,.22)", lineHeight: 1 }}>03</div>
    <Win src="ep32/rec/threeui_tree.png" x={300} y={760} w={540} ry={22} rz={-4} c={K.blue} /><Win src="ep32/rec/anim_home.png" x={800} y={700} w={500} ry={-24} rz={3} c={K.orange} /><Win src="ep32/rec/skiper_32.png" x={540} y={960} w={660} ry={-6} rz={0} c={K.violet} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: sans, fontWeight: 900, color: K.white, letterSpacing: 1 }}><div style={{ fontSize: 120, lineHeight: 1 }}>3 UI LIBRARIES</div><div style={{ fontSize: 56, color: K.dim, marginTop: 10 }}>THAT MAKE YOUR WEBSITES</div><div style={{ fontSize: 100, color: K.orange, lineHeight: 1.05 }}>LOOK EXPENSIVE</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 170, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 36, color: K.white }}>SKIPER UI · ANIMMASTER LIB · THREEUI</div>
    <div style={{ position: "absolute", left: 40, top: 70, fontFamily: sans, fontWeight: 900, fontSize: 34, color: K.white, letterSpacing: 3 }}>AGENTOON<span style={{ color: K.orange }}>.AI</span></div></AbsoluteFill>); };
