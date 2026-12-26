import { English } from "../components/typography/English";
import { AbsoluteFill, interpolate, Loop, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Environment3D } from "../environments/Environment3D";
import { ArabicText, Fonts } from "../components/typography/text";
import { evenTicks, Material, Tasbih } from "../components/tasbih/Tasbih";
import { Motion, motion } from "../components/motion/library";
import { Dip } from "../components/transitions/transitions";

export type DhikrProps = { environment: string; phrase: string; source: string; practiceLabel: string; repetitions: number; material: Material; ticks?: number[];
  /** long dhikr: lines shown together, words lit in reading order once per repetition (ticks = end of each) */
  lines?: string[]; cycleStart?: number; closing?: string; closingAt?: number; durationFrames?: number;
  /** pre-rendered seamless environment loop under public/, used for long counts instead of live 3D */ plate?: string; plateFrames?: number; lineSize?: number; holdEnd?: boolean;
  /** bilingual default: English meaning, one entry per paragraph */ english?: string[]; header?: string };

export const LongDhikr = ({ lines, starts, ends, size = 96, fadeIn = [4, 36] }: { lines: string[]; starts: number[]; ends: number[]; size?: number; fadeIn?: number[] }) => {
  const frame = useCurrentFrame();
  const words = lines.map((l) => l.split(" "));
  // time per word follows its length in letters, so long words get longer
  const weight = words.flat().map((w) => w.replace(/[\u064B-\u0652\u0670]/g, "").length + 1);
  const total = weight.reduce((a, b) => a + b, 0);
  const i = Math.max(starts.filter((s) => frame >= s).length - 1, 0);
  const span = ends[i] - starts[i] - 20; // a breath before the next repetition
  let n = 0, done = 0;
  return (
    <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: size, lineHeight: size > 120 ? 1.6 : 1.75, direction: "rtl", textAlign: "center", opacity: interpolate(frame, fadeIn, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
      {words.map((line, l) => (
        <div key={l} style={{ whiteSpace: "nowrap" }}>
          {line.map((w, k) => {
            const at = starts[i] + (done / total) * span;
            done += weight[n++];
            const on = interpolate(frame, [at - 3, at + 9, ends[i] - 8, ends[i] + 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={k}>
                <span style={{ display: "inline-block", color: on > 0.45 ? "#ffd98a" : "#fff5dc", textShadow: `0 3px 10px #000, 0 0 26px rgba(3,8,18,0.9), 0 0 ${34 * on}px rgba(216,179,106,${0.95 * on})` }}>{w}</span>
                {k < line.length - 1 ? " " : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Text over environment: the reusable dhikr layout (9:16). */
export const Dhikr = ({ environment, phrase, source, practiceLabel, repetitions, material, ticks, lines, cycleStart = 60, closing, closingAt, plate, plateFrames = 600, lineSize, holdEnd , english, header }: DhikrProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames: d, width, height } = useVideoConfig();
  const beats = ticks ?? evenTicks(repetitions, 60, d - 45);
  const wide = width > height;
  const pulse = beats.reduce((m, t) => Math.max(m, frame >= t ? 1 - Math.min((frame - t) / 20, 1) : 0), 0);
  return (
    <AbsoluteFill>
      <Fonts />
      {plate ? <Loop durationInFrames={plateFrames}><OffthreadVideo src={staticFile(plate)} muted /></Loop> : <Environment3D name={environment} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,22,0.35), rgba(4,10,22,0.62) 25%, rgba(4,10,22,0.25) 45%, rgba(4,10,22,0.55) 75%, rgba(4,10,22,0.4))" }} />
      {english && lines ? (
        // bilingual: Arabic, then the English meaning, then the source, all above the counter
        <>
          {header && <div style={{ position: "absolute", top: 56, width: "100%", textAlign: "center", font: "600 30px Cairo", color: "#D8B36A", textShadow: "0 2px 8px #000", direction: "rtl" }}>{header}</div>}
          <div style={{ position: "absolute", top: 130, width: "100%" }}>
            <LongDhikr lines={lines} starts={[cycleStart, ...beats.slice(0, -1)]} ends={beats} size={lineSize} />
            <div style={{ margin: "14px 60px 0" }}>{english.map((l) => <English key={l} text={l} size={Math.round((lineSize ?? 76) * 0.62)} />)}</div>
            <ArabicText text={source} preset="source" anim="opacity" from={15} />
          </div>
        </>
      ) : (
        <div style={{ position: "absolute", top: wide ? 60 : lines ? 165 : 250, width: "100%" }}>
        {lines ? <LongDhikr lines={lines} starts={[cycleStart, ...beats.slice(0, -1)]} ends={beats} size={lineSize} /> :
          <ArabicText text={phrase} preset="dhikr" anim="highlight" from={10} dur={30} size={wide ? 120 : 168} style={{ textShadow: `0 3px 10px #000, 0 0 ${30 + 40 * pulse}px rgba(216,179,106,${0.55 + 0.4 * pulse})` }} />}
        <ArabicText text={source} preset="source" anim="opacity" from={lines ? 15 : 35} />
      </div>
      )}
      <div style={{ position: "absolute", top: wide ? 420 : 800, left: (width - 1080) / 2, opacity: interpolate(frame, [15, 45], [0, 1], { extrapolateRight: "clamp" }) }}>
        <Tasbih ticks={beats} material={material} practiceLabel={practiceLabel} lead={lines ? beats[0] - cycleStart : undefined} />
      </div>
      {closing && closingAt !== undefined && (
        <div style={{ position: "absolute", top: 1520, width: "100%", opacity: interpolate(frame, [closingAt, closingAt + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <ArabicText text={closing} preset="dua" anim="opacity" from={-40} dur={1} size={66} />
        </div>
      )}
      <Dip frame={frame} total={holdEnd ? d * 2 : d} frames={14} />
    </AbsoluteFill>
  );
};

/** Contact sheet of the motion library, for visual QA. */
export const MotionSheet = () => {
  const frame = useCurrentFrame();
  const names = Object.keys(motion);
  return (
    <AbsoluteFill style={{ background: "#081525", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", padding: 16, gap: 8 }}>
      <Fonts />
      {names.map((name) => (
        <div key={name} style={{ width: 302, border: "1px solid rgba(216,179,106,0.35)", textAlign: "center", color: "#FFF5DC", font: "20px Cairo" }}>
          <Motion name={name} p={Math.min(frame / 90, 1)} f={frame} size={300} />
          {name}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const TypeSheet = () => {
  const rows = [["quran", "وَقَالُوا حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ"], ["hadith", "حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ"], ["dhikr", "سُبْحَانَ اللَّهِ"], ["dua", "رَبِّ زِدْنِي عِلْمًا"], ["lesson", "دَرْسٌ مِنَ الْقَلْبِ"], ["title", "الْأَنْدَلُس"], ["subtitle", "رِحْلَةُ النُّورِ"], ["source", "صحيح مسلم ٢١٣٧"], ["counter", "٣٣ / ١٠٠"]] as const;
  const materials: Material[] = ["pearl", "turquoise", "gold", "amber", "olivewood"];
  return (
    <AbsoluteFill style={{ background: "#081525", flexDirection: "row" }}>
      <Fonts />
      <div style={{ width: 1080, paddingTop: 30 }}>
        {rows.map(([preset, t]) => <div key={preset}><div style={{ color: "#4FB8AD", font: "22px Cairo", textAlign: "center" }}>{preset}</div><ArabicText text={t} preset={preset} anim="opacity" dur={1} from={-2} size={preset === "counter" ? 90 : undefined} style={{ lineHeight: 1.5 }} /></div>)}
      </div>
      <div style={{ width: 840 }}>
        {materials.map((m) => <div key={m} style={{ height: 384, transform: "scale(0.6)", transformOrigin: "top left", marginLeft: 96 }}><div style={{ color: "#D8B36A", font: "36px Cairo", textAlign: "center", width: 1080 }}>{m}</div><Tasbih ticks={evenTicks(33, -200, 400)} material={m} /></div>)}
      </div>
    </AbsoluteFill>
  );
};
