import React from "react";
import { C, E, EO, clamp, lerp, mono, sans, serif, pr, logo } from "./kit";
import { LOGO_PATH } from "./logos";

/** ILLUSTRATIVE recreations of platform interfaces (clearly labelled on screen). Real site screenshots are NOT available in this container (network blocked); see data/OFFICIAL-SOURCES.md. */
export const Card: React.FC<{ w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties; bg?: string }> = ({ w, h, children, style, bg = "#fff" }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: bg, border: `4px solid ${C.ink}`, boxShadow: "0 22px 40px rgba(60,40,10,.22), 8px 8px 0 rgba(17,19,24,.9)", overflow: "hidden", position: "relative", ...style }}>{children}</div>);
export const Label: React.FC<{ t: string; c?: string; bg?: string; s?: number }> = ({ t, c = "#fff", bg = C.ink, s = 20 }) => (
  <div style={{ display: "inline-block", padding: "6px 14px", borderRadius: 10, background: bg, color: c, fontFamily: mono, fontWeight: 700, fontSize: s, letterSpacing: 1.5 }}>{t}</div>);
export const Brand: React.FC<{ id: "google" | "apple" | "yelp" | "bing" | "bbb"; s: number; col?: string }> = ({ id, s, col }) => {
  const c = col ?? { google: "#4285F4", apple: "#111318", yelp: "#D32323", bing: "#00809D", bbb: "#00608A" }[id];
  if (id === "bing") return <span style={{ fontFamily: sans, fontWeight: 800, fontSize: s * 0.95, color: c }}>Bing</span>;
  if (id === "bbb") return <span style={{ fontFamily: sans, fontWeight: 900, fontSize: s * 1.05, color: c, letterSpacing: -2 }}>BBB</span>;
  return <svg width={s} height={s} viewBox="0 0 24 24"><path d={LOGO_PATH[id]} fill={c} /></svg>;
};
export const Stars: React.FC<{ n: number; p: number; s?: number }> = ({ n, p, s = 34 }) => (
  <div style={{ display: "flex", gap: 4 }}>{Array.from({ length: n }).map((_, i) => { const k = EO(p * n - i); return <svg key={i} width={s} height={s} viewBox="0 0 24 24" style={{ transform: `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -40}deg)`, opacity: k }}><path d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.4L12 18l-6.6 3.9 1.8-7.4L1.5 9.6 9 9z" fill="#F2A31B" stroke={C.ink} strokeWidth={1.4} strokeLinejoin="round" /></svg>; })}</div>);
export const typed = (s: string, f: number, a: number, cps = 17) => s.slice(0, clamp(Math.floor(((f - a) / 30) * cps), 0, s.length));
const Caret: React.FC<{ f: number }> = ({ f }) => <span style={{ display: "inline-block", width: 3, height: "1em", background: C.ink, marginLeft: 2, verticalAlign: "middle", opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />;
const Skel: React.FC<{ w: number; h?: number; c?: string }> = ({ w, h = 14, c = "#E4DDCF" }) => <div style={{ width: w, height: h, borderRadius: h / 2, background: c }} />;
const Pin: React.FC<{ s?: number; c?: string }> = ({ s = 40, c = C.red }) => <svg width={s} height={s * 1.3} viewBox="0 0 24 31"><path d="M12 1C6 1 2 5.5 2 11c0 8 10 19 10 19s10-11 10-19C22 5.5 18 1 12 1z" fill={c} stroke={C.ink} strokeWidth={2} /><circle cx={12} cy={11} r={4} fill="#fff" /></svg>;

export const GoogleProfileCard: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const k = EO((f - a) / 18); const strength = clamp((f - a - 12) / 40);
  return (
    <div style={{ transform: `translateY(${(1 - k) * 90}px) rotate(${(1 - k) * 4}deg)`, opacity: k }}>
      <Card w={430} h={560}>
        <div style={{ padding: "18px 22px", display: "flex", alignItems: "center", gap: 12, borderBottom: "3px solid #eee" }}><Brand id="google" s={34} /><div style={{ flex: 1, height: 40, borderRadius: 20, background: "#F1EEE8", padding: "6px 16px", fontFamily: sans, fontSize: 22, color: "#555" }}>your business</div></div>
        <div style={{ height: 150, background: "linear-gradient(120deg,#CFE8F3,#F7E3C8)", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, padding: 14 }}>{["#E5484D", "#F28C28", "#1B9B54"].map((c, i) => <div key={i} style={{ width: 92, height: 60 + i * 12, background: c, border: `3px solid ${C.ink}`, borderRadius: 8 }} />)}</div>
        <div style={{ padding: "16px 24px" }}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 36 }}>Your Business</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}><span style={{ fontFamily: sans, fontWeight: 700, fontSize: 24 }}>4.8</span><Stars n={5} p={1} s={22} /><span style={{ fontFamily: sans, fontSize: 21, color: "#666" }}>Local business</span></div>
          <div style={{ fontFamily: sans, fontSize: 24, marginTop: 6 }}><b style={{ color: C.green }}>Open</b> · Closes 6 PM</div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>{["Call", "Directions", "Website", "Save"].map((t) => <div key={t} style={{ flex: 1, height: 52, borderRadius: 14, border: `3px solid ${C.ink}`, fontFamily: sans, fontWeight: 700, fontSize: 19, display: "flex", alignItems: "center", justifyContent: "center" }}>{t}</div>)}</div>
          <div style={{ marginTop: 16, fontFamily: mono, fontSize: 18, color: "#555" }}>PROFILE STRENGTH</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}><div style={{ flex: 1, height: 18, borderRadius: 9, background: "#E4DDCF", overflow: "hidden", border: `2px solid ${C.ink}` }}><div style={{ width: `${strength * 100}%`, height: "100%", background: C.green }} /></div><span style={{ fontFamily: sans, fontWeight: 800, fontSize: 24, color: C.green }}>{Math.round(strength * 100)}%</span></div>
        </div>
      </Card>
      <div style={{ marginTop: 14 }}><Label t="ILLUSTRATIVE PROFILE" bg="#fff" c={C.ink} s={17} /></div>
    </div>);
};
export const SearchCard: React.FC<{ f: number; a: number; q: string; kind: "maps" | "web" | "ai"; w?: number }> = ({ f, a, q, kind, w = 800 }) => {
  const k = EO((f - a) / 16); const t = typed(q, f, a + 8, 16); const done = t.length >= q.length; const r = EO((f - a - 8 - (q.length / 16) * 30) / 14);
  return (
    <div style={{ transform: `translateX(${(1 - k) * 160}px)`, opacity: k }}>
      <Card w={w} h={190}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 26px" }}><div style={{ width: 44, height: 44, borderRadius: 22, background: kind === "ai" ? C.ink : "#F1EEE8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: sans, fontWeight: 800, fontSize: 20 }}>{kind === "ai" ? "AI" : <svg width={24} height={24} viewBox="0 0 24 24"><circle cx={10} cy={10} r={6} fill="none" stroke={C.ink} strokeWidth={3} /><path d="M15 15l6 6" stroke={C.ink} strokeWidth={3} strokeLinecap="round" /></svg>}</div><div style={{ flex: 1, fontFamily: sans, fontWeight: 600, fontSize: 31 }}>{t}{!done && <Caret f={f} />}</div><Label t={kind === "maps" ? "MAPS" : kind === "ai" ? "AI ASSISTANT" : "SEARCH"} s={16} /></div>
        <div style={{ margin: "0 26px", opacity: r, transform: `translateY(${(1 - r) * 20}px)`, display: "flex", alignItems: "center", gap: 16, padding: "10px 14px", borderRadius: 16, background: "#F7F3EA", border: `2px solid ${C.ink}` }}><Pin s={30} /><div style={{ flex: 1 }}><Skel w={250} h={16} c="#CFC6B4" /><div style={{ height: 8 }} /><Skel w={170} h={12} /></div><Stars n={5} p={r} s={22} /></div>
      </Card>
    </div>);
};
export const AIDiagram: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const chips = ["MAPS", "SEARCH ENGINES", "REVIEW SITES", "DIRECTORIES"]; const k = (i: number) => EO((f - a - i * 8) / 14); const o = EO((f - a - 44) / 16);
  return (
    <div style={{ position: "relative", width: 940, height: 470 }}>
      {chips.map((c, i) => <div key={c} style={{ position: "absolute", left: 0, top: i * 112, transform: `translateX(${(1 - k(i)) * -140}px)`, opacity: k(i) }}><Card w={290} h={86} style={{ borderRadius: 20 }}><div style={{ fontFamily: mono, fontWeight: 800, fontSize: 24, padding: "26px 24px" }}>{c}</div></Card></div>)}
      <svg width={940} height={470} style={{ position: "absolute", left: 0, top: 0 }}>{chips.map((c, i) => <g key={c}><path d={`M290 ${43 + i * 112} C 380 ${43 + i * 112} 360 235 450 235`} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="10 10" strokeDashoffset={-f * 1.4} opacity={k(i)} strokeLinecap="round" /></g>)}</svg>
      <div style={{ position: "absolute", left: 450, top: 160, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}><div style={{ width: 150, height: 150, borderRadius: 75, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", border: `5px solid ${C.orange}` }}><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 56, color: "#fff" }}>AI</span></div></div>
      <div style={{ position: "absolute", left: 650, top: 110, opacity: o, transform: `translateX(${(1 - o) * 80}px)` }}><Card w={290} h={250}><div style={{ padding: 20 }}><div style={{ fontFamily: mono, fontWeight: 700, fontSize: 17, color: "#777" }}>EXAMPLE ANSWER</div><div style={{ marginTop: 12, display: "flex", gap: 10, alignItems: "center" }}><Pin s={28} /><Skel w={150} h={16} c="#CFC6B4" /></div><div style={{ height: 10 }} /><Skel w={230} h={12} /><div style={{ height: 8 }} /><Skel w={200} h={12} /><div style={{ height: 8 }} /><Skel w={150} h={12} /><div style={{ marginTop: 18, fontFamily: mono, fontSize: 16, color: C.red }}>NO GUARANTEES</div></div></Card></div>
    </div>);
};
export const PhoneMap: React.FC<{ f: number; a: number; hl: number }> = ({ f, a, hl }) => {
  const k = EO((f - a) / 20); const chips = ["LOCATION", "HOURS", "PHOTOS", "CONTACT"]; const act = Math.floor(hl);
  return (
    <div style={{ transform: `translateY(${(1 - k) * 160}px) rotate(${(1 - k) * -5}deg)`, opacity: k, position: "relative", width: 470, height: 760 }}>
      <div style={{ width: 470, height: 760, borderRadius: 64, background: "#111318", padding: 14, boxShadow: "0 30px 50px rgba(60,40,10,.3)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 50, overflow: "hidden", position: "relative", background: "#EAF1E4" }}>
          <svg width={442} height={732} style={{ position: "absolute", inset: 0 }}><rect width={442} height={732} fill="#E8EFE0" /><path d="M-10 160 L460 90 M-10 330 L460 290 M120 -10 L180 740 M310 -10 L260 740" stroke="#fff" strokeWidth={26} /><path d="M-10 500 L460 470" stroke="#F6D88A" strokeWidth={14} /><rect x={20} y={380} width={90} height={70} rx={10} fill="#CFE3C0" /><rect x={330} y={170} width={90} height={80} rx={10} fill="#BFE0EE" /></svg>
          <div style={{ position: "absolute", left: 190, top: 120 + Math.sin(f / 10) * 4 }}><Pin s={66} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 410, background: "#fff", borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: "24px 28px", boxShadow: "0 -10px 30px rgba(0,0,0,.18)" }}>
            <div style={{ width: 60, height: 6, borderRadius: 3, background: "#D5D0C6", margin: "-8px auto 14px" }} />
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 38 }}>Your Business</div>
            <div style={{ fontFamily: sans, fontSize: 24, color: "#555", marginTop: 4 }}>Shop · 12 Palm St</div>
            <div style={{ fontFamily: sans, fontSize: 26, marginTop: 8 }}><b style={{ color: C.green }}>Open</b> · 9 AM – 9 PM</div>
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>{["#E5484D", "#F28C28", "#1B9B54"].map((c, i) => <div key={i} style={{ flex: 1, height: 96, borderRadius: 14, background: c, border: `3px solid ${C.ink}` }} />)}</div>
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>{["Call", "Website", "Directions"].map((t) => <div key={t} style={{ flex: 1, height: 54, borderRadius: 27, background: "#EFEAE0", fontFamily: sans, fontWeight: 700, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center" }}>{t}</div>)}</div>
          </div>
        </div>
      </div>
      {chips.map((c, i) => { const on = clamp(hl - i); const sl = EO((f - a - 10 - i * 6) / 12); return <div key={c} style={{ position: "absolute", left: i % 2 ? 360 : -150, top: 130 + i * 150, opacity: sl, transform: `translateX(${(1 - sl) * (i % 2 ? 60 : -60)}px) scale(${1 + 0.1 * on})` }}><Label t={c} bg={i === act ? C.orange : "#fff"} c={C.ink} s={22} /></div>; })}
    </div>);
};
export const Browser: React.FC<{ f: number; a: number; url: string; q: string; brand: "bing" }> = ({ f, a, url, q }) => {
  const k = EO((f - a) / 18); const t = typed(q, f, a + 14, 15); const r = EO((f - a - 14 - (q.length / 15) * 30) / 16);
  return (
    <div style={{ transform: `translateY(${(1 - k) * 140}px)`, opacity: k }}>
      <Card w={900} h={680}>
        <div style={{ height: 66, background: "#EDE7D9", borderBottom: `4px solid ${C.ink}`, display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>{["#E5484D", "#F2C94C", "#1B9B54"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, border: `2px solid ${C.ink}` }} />)}<div style={{ flex: 1, marginLeft: 12, height: 38, borderRadius: 19, background: "#fff", border: `2px solid ${C.ink}`, fontFamily: mono, fontSize: 20, padding: "6px 18px" }}>{url}</div></div>
        <div style={{ padding: "28px 36px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Brand id="bing" s={44} /><div style={{ flex: 1, height: 58, borderRadius: 29, border: `3px solid ${C.ink}`, fontFamily: sans, fontWeight: 600, fontSize: 28, padding: "10px 24px" }}>{t}<Caret f={f} /></div></div>
          <div style={{ marginTop: 26, display: "flex", gap: 26, opacity: r, transform: `translateY(${(1 - r) * 40}px)` }}>
            <div style={{ flex: 1 }}><Card w={470} h={330} style={{ boxShadow: "0 10px 20px rgba(60,40,10,.16)" }}><div style={{ padding: 22 }}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 34 }}>Your Business</div><div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6 }}><span style={{ fontFamily: sans, fontWeight: 700, fontSize: 23 }}>4.7</span><Stars n={5} p={r} s={22} /></div><div style={{ fontFamily: sans, fontSize: 22, marginTop: 8 }}><b style={{ color: C.green }}>Open</b> · 12 Palm St · +971 4 555 0142</div><div style={{ display: "flex", gap: 10, marginTop: 16 }}>{["Website", "Directions", "Call"].map((x) => <div key={x} style={{ padding: "10px 18px", borderRadius: 18, border: `2px solid ${C.ink}`, fontFamily: sans, fontWeight: 700, fontSize: 19 }}>{x}</div>)}</div><div style={{ marginTop: 18 }}><Skel w={380} h={12} /><div style={{ height: 8 }} /><Skel w={300} h={12} /></div></div></Card></div>
            <div style={{ width: 300, height: 330, borderRadius: 24, border: `3px solid ${C.ink}`, background: "#E8EFE0", position: "relative", overflow: "hidden" }}><svg width={300} height={330}><path d="M-10 90 L310 60 M-10 220 L310 200 M90 -10 L120 340 M210 -10 L190 340" stroke="#fff" strokeWidth={20} /></svg><div style={{ position: "absolute", left: 125, top: 100 }}><Pin s={52} /></div></div>
          </div>
        </div>
      </Card>
    </div>);
};
export const YelpCard: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const k = EO((f - a) / 18); const st = clamp((f - a - 24) / 34); const rv = (i: number) => EO((f - a - 40 - i * 14) / 14);
  return (
    <div style={{ transform: `translateY(${(1 - k) * 140}px) rotate(${(1 - k) * 3}deg)`, opacity: k }}>
      <Card w={760} h={700}>
        <div style={{ height: 84, background: "#D32323", display: "flex", alignItems: "center", gap: 14, padding: "0 28px" }}><Brand id="yelp" s={44} col="#fff" /><span style={{ fontFamily: sans, fontWeight: 900, fontSize: 38, color: "#fff" }}>yelp</span></div>
        <div style={{ display: "flex", gap: 10, padding: "20px 28px 0" }}>{["#E5484D", "#F28C28", "#1B9B54", "#5B8DEF"].map((c, i) => <div key={i} style={{ flex: 1, height: 130, borderRadius: 14, background: c, border: `3px solid ${C.ink}`, opacity: 0.9 }} />)}</div>
        <div style={{ padding: "14px 30px" }}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40 }}>Your Business</div><div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}><Stars n={5} p={st} s={38} /><span style={{ fontFamily: sans, fontSize: 24, color: "#666" }}>reviews from real customers</span></div></div>
        <div style={{ padding: "0 30px" }}>{[0, 1, 2].map((i) => <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", padding: "14px 0", borderTop: "2px solid #EEE7D8", opacity: rv(i), transform: `translateX(${(1 - rv(i)) * 60}px)` }}><div style={{ width: 54, height: 54, borderRadius: 27, background: "#D9D2C2", border: `3px solid ${C.ink}` }} /><div style={{ flex: 1 }}><Stars n={5} p={rv(i)} s={22} /><div style={{ height: 8 }} /><Skel w={440 - i * 60} h={13} /><div style={{ height: 6 }} /><Skel w={340 - i * 40} h={13} /></div></div>)}</div>
        <div style={{ position: "absolute", left: 28, bottom: 20 }}><Label t="NO REAL REVIEW TEXT SHOWN: ONLY YOUR CUSTOMERS' OWN" bg="#fff" c={C.ink} s={15} /></div>
      </Card>
    </div>);
};
export const BbbCard: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const k = EO((f - a) / 18); const r = (i: number) => EO((f - a - 18 - i * 10) / 14); const m = EO((f - a - 34) / 20);
  return (
    <div style={{ transform: `translateY(${(1 - k) * 140}px)`, opacity: k }}>
      <Card w={800} h={700}>
        <div style={{ height: 84, background: "#00608A", display: "flex", alignItems: "center", padding: "0 30px" }}><span style={{ fontFamily: sans, fontWeight: 800, fontSize: 36, color: "#fff", letterSpacing: 1 }}>BETTER BUSINESS BUREAU</span></div>
        <div style={{ padding: "20px 30px" }}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 38 }}>Your Business</div><div style={{ fontFamily: mono, fontSize: 20, color: "#666", marginTop: 4 }}>EXAMPLE BUSINESS PROFILE</div>
          <div style={{ display: "flex", gap: 14, marginTop: 18 }}>{[["BUSINESS INFO", "i"], ["BBB RATING", "A"], ["COMPLAINTS", "!"]].map(([t, g], i) => <div key={t} style={{ flex: 1, opacity: r(i), transform: `translateY(${(1 - r(i)) * 30}px)`, borderRadius: 20, border: `3px solid ${C.ink}`, padding: "16px 14px", textAlign: "center", background: "#FBF7EE" }}><div style={{ fontFamily: sans, fontWeight: 900, fontSize: 52, color: i === 2 ? C.orange : "#00608A" }}>{g === "A" ? "·" : g}</div><div style={{ fontFamily: mono, fontWeight: 700, fontSize: 17 }}>{t}</div></div>)}</div>
          <div style={{ marginTop: 22, opacity: m }}>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 19, marginBottom: 10 }}>SERVES</div>
            <div style={{ display: "flex", gap: 12 }}>{["UNITED STATES", "CANADA"].map((t) => <div key={t} style={{ padding: "14px 22px", borderRadius: 14, background: "#00608A", color: "#fff", fontFamily: sans, fontWeight: 800, fontSize: 24 }}>{t}</div>)}<div style={{ padding: "14px 22px", borderRadius: 14, border: `3px dashed ${C.red}`, color: C.red, fontFamily: sans, fontWeight: 800, fontSize: 24 }}>UAE: NOT COVERED</div></div>
            <div style={{ marginTop: 14, fontFamily: sans, fontSize: 22, color: "#444" }}>Source: bbb.org (United States and Canada)</div>
          </div>
          <div style={{ marginTop: 18, opacity: m }}><Label t="PROFILE ≠ PAID ACCREDITATION" bg={C.orange} c={C.ink} s={22} /></div>
        </div>
      </Card>
    </div>);
};
type Bad = { name: string; addr: string; phone: string };
export const NapCards: React.FC<{ f: number; a: number; fix: number[]; plat: ("apple" | "bing" | "yelp" | "bbb")[] }> = ({ f, a, fix, plat }) => {
  const bad: Bad[] = [{ name: "Your Business Ltd", addr: "Palm Street 12", phone: "+971 4 555 0142" }, { name: "Your Biz LLC", addr: "12 Palm Street", phone: "04 555 0142" }, { name: "YourBusiness", addr: "Palm St 12", phone: "(971) 4-555-0142" }, { name: "Your Business Co.", addr: "12 Palm St.", phone: "0555-0142" }];
  const good: Bad = { name: "Your Business", addr: "12 Palm St", phone: "+971 4 555 0142" };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, width: 980 }}>
      {plat.map((p, i) => {
        const k = EO((f - a - i * 6) / 16); const fx = clamp((f - fix[i]) / 14); const done = fx >= 1; const b = bad[i];
        const rowS = (v: string, g: string, mism: boolean) => <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 14px", marginTop: 6, borderRadius: 12, background: done ? "#E6F5EA" : mism ? "#FBE4E4" : "#F6F1E7", border: `2px solid ${done ? C.green : mism ? C.red : "#D9D2C2"}`, fontFamily: sans, fontWeight: 700, fontSize: 24 }}><span>{done || fx > 0.5 ? g : v}</span>{done ? <span style={{ color: C.green }}>✓</span> : mism ? <span style={{ color: C.red }}>≠</span> : <span style={{ color: C.green }}>✓</span>}</div>;
        return <div key={p} style={{ opacity: k, transform: `translateY(${(1 - k) * 70}px)` }}><Card w={477} h={338}><div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 12, borderBottom: `3px solid ${C.ink}`, background: "#FBF7EE" }}><Brand id={p} s={32} /><span style={{ fontFamily: mono, fontWeight: 800, fontSize: 20 }}>{p === "apple" ? "APPLE MAPS" : p.toUpperCase()}</span></div><div style={{ padding: "8px 16px" }}>{rowS(b.name, good.name, b.name !== good.name)}{rowS(b.addr, good.addr, b.addr !== good.addr)}{rowS(b.phone, good.phone, b.phone !== good.phone)}</div></Card></div>; })}
    </div>);
};
