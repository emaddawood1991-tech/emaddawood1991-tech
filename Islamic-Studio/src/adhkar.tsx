// A sequence of adhkar over the pre-rendered courtyard: each item has its own counter, beads and DhikrPulse.
import { AbsoluteFill, interpolate, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ArabicText, Fonts } from "../components/typography/text";
import { arabicDigits, Tasbih } from "../components/tasbih/Tasbih";
import { BrandEnding } from "../components/story/Compass";
import { LongDhikr } from "./demos";

export type AdhkarItem = { pages: string[][]; source: string; label: string; size: number; start: number; duration: number; /** local frames */ ticks: number[] };
export type AdhkarProps = { title: string; items: AdhkarItem[]; introFrames: number; endStart: number; durationFrames: number; plate: string; plateFrames: number };

const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const letters = (lines: string[]) => lines.join("").replace(/[^\u0621-\u064A]/g, "").length;

const Item = ({ it, n, total }: { it: AdhkarItem; n: number; total: number }) => {
  const f = useCurrentFrame();
  const out = 1 - fade(f, it.duration - 8, it.duration);
  const sum = it.pages.reduce((a, p) => a + letters(p), 0);
  let at = 0;
  return (
    <AbsoluteFill style={{ opacity: fade(f, 0, 10) * out }}>
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", font: "600 30px Cairo", color: "#D8B36A", direction: "rtl", textShadow: "0 2px 8px #000" }}>
        {`أذكار ما بعد الصلاة · ${arabicDigits(n)} من ${arabicDigits(total)}`}
      </div>
      <div style={{ position: "absolute", top: 150, width: "100%", height: 610, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ position: "relative", height: Math.max(...it.pages.map((p) => p.length)) * it.size * 1.75 }}>
          {it.pages.length === 1 ? (
            <LongDhikr lines={it.pages[0]} starts={[30, ...it.ticks.slice(0, -1)]} ends={it.ticks} size={it.size} />
          ) : it.pages.map((p, i) => {
            // one recitation across several pages: each page gets time in proportion to its letters
            const whole = it.ticks[0] - 30, from = 30 + Math.round((at / sum) * whole);
            at += letters(p);
            const to = 30 + Math.round((at / sum) * whole);
            return (
              <Sequence key={i} from={i ? from : 0} durationInFrames={(i === it.pages.length - 1 ? it.duration : to) - (i ? from : 0)} layout="none">
                <div style={{ position: "absolute", top: 0, width: "100%" }}><LongDhikr lines={p} starts={[i ? 0 : 30]} ends={[(i ? to - from : to) + 12]} size={it.size} fadeIn={i ? [0, 9] : undefined} /></div>
              </Sequence>
            );
          })}
        </div>
        <ArabicText text={it.source} preset="source" anim="opacity" from={6} />
      </div>
      <div style={{ position: "absolute", top: 800 }}>
        <Tasbih ticks={it.ticks} material="turquoise" practiceLabel={it.label} lead={it.ticks[0] - 30} />
      </div>
    </AbsoluteFill>
  );
};

export const Adhkar = ({ title, items, introFrames, endStart, durationFrames, plate, plateFrames }: AdhkarProps) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <Loop durationInFrames={plateFrames}><OffthreadVideo src={staticFile(plate)} muted /></Loop>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,22,0.55), rgba(4,10,22,0.66) 30%, rgba(4,10,22,0.25) 45%, rgba(4,10,22,0.55) 75%, rgba(4,10,22,0.4))" }} />
      <Sequence durationInFrames={introFrames}>
        <AbsoluteFill style={{ justifyContent: "center", paddingBottom: 500, opacity: 1 - fade(frame, introFrames - 12, introFrames) }}>
          <ArabicText text={title} preset="title" anim="opacity" from={-2} dur={20} size={96} />
        </AbsoluteFill>
      </Sequence>
      {items.map((it, i) => (
        <Sequence key={i} from={it.start} durationInFrames={it.duration}><Item it={it} n={i + 1} total={items.length} /></Sequence>
      ))}
      <Sequence from={endStart}><BrandEnding name="بوصلة الحياة" /></Sequence>
      <AbsoluteFill style={{ background: "#000", opacity: fade(frame, durationFrames - 14, durationFrames - 1) }} />
    </AbsoluteFill>
  );
};
