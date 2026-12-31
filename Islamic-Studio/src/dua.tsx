// GUIDED DUA — دعاء بدون عدد محدد: for authentic supplications with no prescribed count.
// One guided reading, a progress ring, one completion pulse. Never shows a repetition number.
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Environment3D } from "../environments/Environment3D";
import { Fonts } from "../components/typography/text";
import { English } from "../components/typography/English";
import { Tasbih } from "../components/tasbih/Tasbih";
import { CompassMark } from "../components/story/Compass";
import { Dip } from "../components/transitions/transitions";

export type Symbol3 = "manuscript" | "olive" | "light";
export type GuidedDuaProps = {
  environment: string; title: string; titleEn: string; header: string; source: string;
  /** one entry per phrase: Arabic, meaning, reading window in frames, and its symbolic moment */
  phrases: { ar: string; en: string; from: number; to: number; symbol?: Symbol3 }[];
  /** beads: advance one after the pulse, travelling light */ lively?: boolean; /** joined to another scene: no dip from black */ noDip?: boolean;
  pulseAt: number; closing: string; closingEn: string; closingAt: number; durationFrames: number;
};
const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const shadow = "0 3px 10px #000, 0 0 26px rgba(3,8,18,0.9)";

const Phrase = ({ ar, from, to }: { ar: string; from: number; to: number }) => {
  const f = useCurrentFrame();
  const words = ar.split(" ");
  const sizes = words.map((w) => w.replace(/[\u064B-\u0652\u0670]/g, "").length + 1);
  const total = sizes.reduce((a, b) => a + b, 0);
  let done = 0;
  return (
    <div style={{ whiteSpace: "nowrap" }}>
      {words.map((w, k) => {
        const at = from + (done / total) * (to - from) * 0.82;
        done += sizes[k];
        const read = c(f, at - 3, at + 9);
        const now = read * (1 - c(f, to - 4, to + 12));
        return (
          <span key={k}>
            <span style={{ display: "inline-block", color: now > 0.45 ? "#ffd98a" : "#fff5dc", opacity: 0.55 + 0.45 * read, textShadow: `${shadow}, 0 0 ${34 * now}px rgba(216,179,106,${0.95 * now})` }}>{w}</span>
            {k < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </div>
  );
};

/** Subtle symbol under the beads: an opening manuscript, or an olive branch bearing fruit. */
const Symbol = ({ kind, k }: { kind: Symbol3; k: number }) => {
  if (kind === "manuscript") return (
    <g transform={`translate(540 1680) scale(${0.7 + 0.3 * k})`}>
      <circle r={190 * k} fill="#ffdc8a" opacity={0.18 * k} />
      {[-1, 1].map((s) => <g key={s} transform={`scale(${s * (0.1 + 0.9 * k)} 1)`}><path d="M0 -40 Q70 -82 170 -56 V60 Q70 34 0 76 Z" fill="#f1e4c2" stroke="#b89657" strokeWidth={5} />{[0, 1, 2].map((i) => <line key={i} x1={24} y1={-16 + i * 24} x2={144} y2={-34 + i * 24} stroke="#4a3a22" strokeWidth={5} strokeDasharray="24 8 40 8" opacity={0.6} />)}</g>)}
    </g>
  );
  if (kind === "olive") return (
    <g transform="translate(540 1690)">
      <path d="M-230 40 Q-40 -20 230 -50" fill="none" stroke="#7a5a34" strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(k * 1.6, 1)} />
      {Array.from({ length: 11 }, (_, i) => { const x = -200 + i * 40, y = 34 - (i * 40) * 0.2, g = c(k, i * 0.06, i * 0.06 + 0.25), s = i % 2 ? -1 : 1; return <ellipse key={i} cx={x + 18} cy={y + s * 30} rx={36 * g} ry={11 * g} fill={i % 3 ? "#7ea36a" : "#a9c48a"} transform={`rotate(${s * 34} ${x + 18} ${y + s * 30})`} />; })}
      {[-130, -30, 80, 160].map((x, i) => { const g = c(k, 0.5 + i * 0.1, 0.75 + i * 0.08); return <ellipse key={x} cx={x} cy={46 - (x + 230) * 0.2} rx={15 * g} ry={21 * g} fill="#c9b53f" stroke="#6b5a14" strokeWidth={3} />; })}
    </g>
  );
  return null;
};

export const GuidedDua = (p: GuidedDuaProps) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const first = p.phrases[0]?.from ?? 90, last = p.phrases.at(-1)?.to ?? p.pulseAt;
  const intro = 1 - c(f, first - 18, first);
  const body = c(f, first - 14, first + 6);
  const light = p.phrases.find((x) => x.symbol === "light");
  const spread = light ? c(f, light.from, light.to) : 0;
  return (
    <AbsoluteFill style={{ background: "#081525" }}>
      <Fonts />
      <Environment3D name={p.environment} quality={0.6} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,22,0.62), rgba(4,10,22,0.66) 42%, rgba(4,10,22,0.2) 56%, rgba(4,10,22,0.45) 82%, rgba(4,10,22,0.6))" }} />
      {/* deeds accepted, shown only as light over the courtyard */}
      <AbsoluteFill style={{ opacity: spread * (1 - 0.45 * c(f, p.closingAt, d)), background: `radial-gradient(circle at 50% 78%, rgba(255,214,140,0.5), rgba(255,214,140,0) ${18 + 62 * spread}%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 46, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", font: "34px Amiri", color: "#e9c277", direction: "rtl", textShadow: "0 2px 6px #000" }}><CompassMark size={62} />بوصلة الحياة</div>
      <div style={{ position: "absolute", top: 560, left: 60, right: 60, textAlign: "center", opacity: intro * c(f, 0, 16) }}>
        <div style={{ direction: "rtl", font: "700 104px Amiri", lineHeight: 1.6, color: "#fff5dc", textShadow: shadow }}>{p.title}</div>
        <English text={p.titleEn} size={60} />
      </div>
      <div style={{ opacity: body }}>
        <div style={{ position: "absolute", top: 192, width: "100%", textAlign: "center", font: "600 30px Cairo", color: "#D8B36A", textShadow: "0 2px 8px #000" }}>{p.header}</div>
        <div style={{ position: "absolute", top: 244, width: "100%", textAlign: "center", direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: 80, lineHeight: 1.75 }}>
          {p.phrases.map((x) => <Phrase key={x.ar} ar={x.ar} from={x.from} to={x.to} />)}
        </div>
        <div style={{ position: "absolute", top: 690, left: 60, right: 60 }}>{p.phrases.map((x) => <English key={x.en} text={x.en} size={46} />)}</div>
        <div style={{ position: "absolute", top: 880, width: "100%", textAlign: "center", direction: "rtl", font: "32px 'Noto Naskh Arabic'", color: "#d8b36a", textShadow: "0 2px 8px #000" }}>{p.source}</div>
      </div>
      <div style={{ position: "absolute", top: 940, left: 0, opacity: c(f, 15, 45) }}>
        <Tasbih ticks={[p.pulseAt]} reading={{ from: first, to: last }} advance={p.lively} shimmer={p.lively} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {p.phrases.map((x, i) => x.symbol ? <g key={i} opacity={c(f, x.from, x.from + 12) * (1 - c(f, x.to - 8, x.to + 6))}><Symbol kind={x.symbol} k={c(f, x.from, x.from + (x.to - x.from) * 0.8)} /></g> : null)}
      </svg>
      <div style={{ position: "absolute", top: 1570, left: 60, right: 60, textAlign: "center", opacity: c(f, p.closingAt, p.closingAt + 18) }}>
        <div style={{ direction: "rtl", font: "700 66px Amiri", lineHeight: 1.7, color: "#e9c277", textShadow: shadow }}>{p.closing}</div>
        <English text={p.closingEn} size={44} />
      </div>
      {!p.noDip && <Dip frame={f} total={d * 2} frames={14} />}
    </AbsoluteFill>
  );
};
