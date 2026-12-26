// STYLE 09 — Andalusian Moral Stories: speaker's narration, word-synced captions, symbolic scenes.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Environment3D } from "../environments/Environment3D";
import { Vignette, VignetteName } from "../components/story/Vignettes";
import { Fonts } from "../components/typography/text";
import { BrandEnding, CompassMark } from "../components/story/Compass";
import { BILINGUAL, English } from "../components/typography/English";

export type Word = { w: string; t: number; gold?: boolean };
export type Line = { words: Word[]; end: number; /** English translation shown under the Arabic */ en?: string; /** in the SRT only: a verse card shows this text */ hidden?: boolean };
export type Scene = { start: number; end: number; environment: string; move?: string; vignette: VignetteName; shade?: number };
export type StoryProps = {
  title: string; duration: number; scenes: Scene[]; lines: Line[];
  verse?: string; verseRef?: string; verseAt?: [number, number]; credit: string; endAt: number; brand?: string;
  /** editorial question, clearly not a quotation */ reflection?: string; reflectionEn?: string; reflectionAt?: [number, number];
  note?: string; noteAt?: [number, number];
  /** several verified verse cards */ verses?: { text: string; reference: string; at: [number, number]; top?: number; en?: string }[];
  /** opening title in both languages */ heading?: { ar: string; en: string; at: [number, number] };
  /** verified hadith card, shown apart from the speaker's own words */ hadith?: string; hadithRef?: string; hadithAt?: [number, number];
};

const X = 18; // crossfade frames
const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const SceneView = ({ scene, first }: { scene: Scene; first: boolean }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: first ? 1 : c(f, 0, X) }}>
      <AbsoluteFill style={{ transform: `scale(${1.02 + f * 0.00012})` }}>
        <Environment3D name={scene.environment} move={scene.move} quality={0.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#040a16", opacity: scene.shade ?? 0.2 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,18,0.82), rgba(3,8,18,0.62) 24%, transparent 40%, transparent 74%, rgba(3,8,18,0.6))" }} />
      <Vignette name={scene.vignette} />
    </AbsoluteFill>
  );
};

const Caption = ({ line, start }: { line: Line; start: number }) => {
  const f = useCurrentFrame() + start;
  const { fps } = useVideoConfig();
  // in after the previous line is gone, out before the next one starts: lines never overlap
  const fade = Math.min(c(f, line.words[0].t * fps - 1, line.words[0].t * fps + 4), 1 - c(f, line.end * fps - 5, line.end * fps - 1));
  const two = line.en !== undefined; // bilingual layout: larger Arabic, English directly underneath
  return (
    <div style={{ position: "absolute", top: two ? 240 : 270, left: two ? 60 : 70, right: two ? 60 : 70, textAlign: "center", opacity: fade }}>
    <div style={{ direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: two ? BILINGUAL.ar : 90, lineHeight: two ? 1.65 : 1.75, textWrap: "balance" }}>
      {line.words.map((w, i) => {
        const on = c(f, w.t * fps - 2, w.t * fps + 5);
        const next = line.words[i + 1]?.t ?? line.end;
        const now = f >= w.t * fps - 2 && f < next * fps - 2;
        return (
          <span key={i}>
            <span style={{ display: "inline-block", opacity: 0.42 + 0.58 * on, color: w.gold && on > 0.4 ? "#e9c277" : "#fff5dc", transform: `translateY(${(1 - on) * 6}px)`, textShadow: `0 3px 8px rgba(2,6,14,0.95), 0 0 30px rgba(2,6,14,0.9)${now ? ", 0 0 24px rgba(216,179,106,0.9)" : ""}` }}>{w.w}</span>
            {i < line.words.length - 1 ? " " : null}
          </span>
        );
      })}
    </div>
    {two && <English text={line.en!} style={{ marginTop: 14 }} />}
    </div>
  );
};

/** Verse card: text comes only from the verified dataset (see sources.json). */
const Verse = ({ text, reference, top = 900, en }: { text: string; reference: string; top?: number; en?: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, padding: "34px 30px 30px", borderRadius: 34, border: "3px solid #d8b36a", outline: "1px solid #d8b36a", outlineOffset: 10, background: "rgba(8,21,37,0.88)", direction: "rtl", textAlign: "center", opacity: c(f, 0, Math.min(20, d * 0.15)) * (1 - c(f, d - Math.min(14, d * 0.1), d)), transform: `translateY(${(1 - c(f, 0, 24)) * 30}px)` }}>
      <div style={{ fontFamily: "'Cairo'", fontSize: 34, color: "#4fb8ad" }}>قال الله تعالى</div>
      <div style={{ fontFamily: "'Amiri Quran'", fontSize: 68, lineHeight: 2.05, color: "#fff5dc", margin: "8px 0" }}>﴿{text}﴾</div>
      {en && <English text={en} size={48} style={{ margin: "0 0 14px" }} />}
      <div style={{ fontFamily: "'Cairo'", fontSize: 34, color: "#d8b36a" }}>{reference}</div>
    </div>
  );
};

const Hadith = ({ text, reference }: { text: string; reference: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 1330, left: 56, right: 56, padding: "24px 26px 22px", borderRadius: 34, border: "3px solid #d8b36a", outline: "1px solid #d8b36a", outlineOffset: 10, background: "rgba(8,21,37,0.9)", direction: "rtl", textAlign: "center", opacity: c(f, 0, 20) * (1 - c(f, d - 14, d)), transform: `translateY(${(1 - c(f, 0, 24)) * 30}px)` }}>
      <div style={{ fontFamily: "'Cairo'", fontSize: 34, color: "#4fb8ad" }}>قال رسول الله ﷺ</div>
      <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 58, lineHeight: 1.75, color: "#fff5dc", margin: "6px 0", textShadow: `0 0 ${26 * c(f, 10, 45)}px rgba(216,179,106,0.8)` }}>«{text}»</div>
      <div style={{ fontFamily: "'Cairo'", fontSize: 32, color: "#d8b36a" }}>{reference}</div>
    </div>
  );
};

const Reflection = ({ text, en }: { text: string; en?: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 1020, left: 80, right: 80, direction: "rtl", textAlign: "center", opacity: c(f, 8, 30) * (1 - c(f, d - 10, d)) }}>
      <div style={{ fontFamily: "'Cairo'", fontSize: 34, color: "#7fe0d4", marginBottom: 18, textShadow: "0 2px 6px #000, 0 0 14px #000" }}>وقفة للتأمل</div>
      <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 88, lineHeight: 1.7, color: "#fff5dc", textShadow: "0 3px 10px #000, 0 0 30px #000", whiteSpace: "pre-line" }}>{text}</div>
      {en && <English text={en} size={60} style={{ marginTop: 16 }} />}
    </div>
  );
};

/** Small editor's note, visibly separate from the speaker's words. */
const Note = ({ text }: { text: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <div style={{ position: "absolute", bottom: 130, left: 50, right: 50, padding: "12px 24px", borderRadius: 18, background: "rgba(5,12,24,0.78)", border: "1px solid rgba(216,179,106,0.6)", direction: "rtl", textAlign: "center", whiteSpace: "pre-line", fontFamily: "'Cairo'", fontSize: 30, textWrap: "balance", lineHeight: 1.6, color: "#e8dcc0", opacity: c(f, 0, 15) * (1 - c(f, d - 10, d)) }}>{text}</div>
  );
};

const Heading = ({ ar, en }: { ar: string; en: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <div style={{ position: "absolute", bottom: 90, left: 60, right: 60, padding: "20px 30px 24px", borderRadius: 30, border: "2px solid rgba(216,179,106,0.75)", background: "rgba(5,12,24,0.82)", textAlign: "center", opacity: c(f, 0, 14) * (1 - c(f, d - 12, d)) }}>
      <div style={{ direction: "rtl", fontFamily: "'Amiri'", fontWeight: 700, fontSize: 58, lineHeight: 1.7, color: "#e9c277" }}>{ar}</div>
      <English text={en} size={40} />
    </div>
  );
};

const Card = ({ title, sub }: { title: string; sub?: string }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", textAlign: "center", opacity: c(f, 0, 18), background: "rgba(3,8,18,0.55)" }}>
      <div style={{ width: 320, height: 2, background: "#d8b36a", marginBottom: 46 }} />
      <div style={{ fontFamily: "'Amiri'", fontWeight: 700, fontSize: 78, lineHeight: 1.7, color: "#fff5dc", padding: "0 80px" }}>{title}</div>
      <div style={{ width: 320, height: 2, background: "#d8b36a", marginTop: 46 }} />
      {sub && <div style={{ fontFamily: "'Cairo'", fontSize: 32, color: "#cdbf9c", marginTop: 60, padding: "0 60px" }}>{sub}</div>}
    </AbsoluteFill>
  );
};

export const Story = ({ title, scenes, lines, verse, verseRef, verseAt, credit, endAt, duration, brand, reflection, reflectionAt, reflectionEn, note, noteAt, hadith, hadithRef, hadithAt, verses, heading }: StoryProps) => {
  const { fps } = useVideoConfig();
  const at = (s: number) => Math.round(s * fps);
  const total = at(duration);
  return (
    <AbsoluteFill style={{ background: "#081525" }}>
      <Fonts />
      {scenes.map((s, i) => (
        <Sequence key={i} from={at(s.start)} durationInFrames={Math.min(at(s.end) + X, total) - at(s.start)}>
          <SceneView scene={s} first={i === 0} />
        </Sequence>
      ))}
      {lines.map((l, i) => {
        if (l.hidden) return null;
        const from = Math.max(at(l.words[0].t) - 8, 0);
        return <Sequence key={i} from={from} durationInFrames={at(l.end) - from}><Caption line={l} start={from} /></Sequence>;
      })}
      {verse && verseRef && verseAt && (
        <Sequence from={at(verseAt[0])} durationInFrames={at(verseAt[1]) - at(verseAt[0])}><Verse text={verse} reference={verseRef} /></Sequence>
      )}
      {hadith && hadithRef && hadithAt && (
        <Sequence from={at(hadithAt[0])} durationInFrames={at(hadithAt[1]) - at(hadithAt[0])}><Hadith text={hadith} reference={hadithRef} /></Sequence>
      )}
      {verses?.map((v, i) => (
        <Sequence key={"v" + i} from={at(v.at[0])} durationInFrames={at(v.at[1]) - at(v.at[0])}><Verse text={v.text} reference={v.reference} top={v.top} en={v.en} /></Sequence>
      ))}
      {heading && (
        <Sequence from={at(heading.at[0])} durationInFrames={at(heading.at[1]) - at(heading.at[0])}><Heading ar={heading.ar} en={heading.en} /></Sequence>
      )}
      {reflection && reflectionAt && (
        <Sequence from={at(reflectionAt[0])} durationInFrames={at(reflectionAt[1]) - at(reflectionAt[0])}><Reflection text={reflection} en={reflectionEn} /></Sequence>
      )}
      {note && noteAt && (
        <Sequence from={at(noteAt[0])} durationInFrames={at(noteAt[1]) - at(noteAt[0])}><Note text={note} /></Sequence>
      )}
      {brand && (
        <Sequence durationInFrames={at(endAt)}>
          <div style={{ position: "absolute", top: 92, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.62, fontFamily: "'Amiri'", fontSize: 34, color: "#e9c277", direction: "rtl", textShadow: "0 2px 6px #000" }}>
            <CompassMark size={70} />{brand}
          </div>
        </Sequence>
      )}
      <Sequence from={at(endAt)}>{brand ? <BrandEnding name={brand} credit={credit} /> : <Card title={title} sub={credit} />}</Sequence>
    </AbsoluteFill>
  );
};
