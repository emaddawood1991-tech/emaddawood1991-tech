import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Environment3D } from "../environments/Environment3D";
import { ArabicText, Fonts } from "../components/typography/text";
import { evenTicks, Material, Tasbih } from "../components/tasbih/Tasbih";
import { Motion, motion } from "../components/motion/library";
import { Dip } from "../components/transitions/transitions";

export type DhikrProps = { environment: string; phrase: string; source: string; practiceLabel: string; repetitions: number; material: Material; ticks?: number[] };

/** Text over environment: the reusable dhikr layout (9:16). */
export const Dhikr = ({ environment, phrase, source, practiceLabel, repetitions, material, ticks }: DhikrProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames: d, width, height } = useVideoConfig();
  const beats = ticks ?? evenTicks(repetitions, 60, d - 45);
  const wide = width > height;
  const pulse = beats.reduce((m, t) => Math.max(m, frame >= t ? 1 - Math.min((frame - t) / 20, 1) : 0), 0);
  return (
    <AbsoluteFill>
      <Fonts />
      <Environment3D name={environment} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,22,0.35), rgba(4,10,22,0.62) 25%, rgba(4,10,22,0.25) 45%, rgba(4,10,22,0.55) 75%, rgba(4,10,22,0.4))" }} />
      <div style={{ position: "absolute", top: wide ? 60 : 250, width: "100%" }}>
        <ArabicText text={phrase} preset="dhikr" anim="highlight" from={10} dur={30} size={wide ? 120 : 168} style={{ textShadow: `0 3px 10px #000, 0 0 ${30 + 40 * pulse}px rgba(216,179,106,${0.55 + 0.4 * pulse})` }} />
        <ArabicText text={source} preset="source" anim="opacity" from={35} />
      </div>
      <div style={{ position: "absolute", top: wide ? 420 : 800, left: (width - 1080) / 2, opacity: interpolate(frame, [15, 45], [0, 1], { extrapolateRight: "clamp" }) }}>
        <Tasbih ticks={beats} material={material} practiceLabel={practiceLabel} />
      </div>
      <Dip frame={frame} total={d} frames={14} />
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
