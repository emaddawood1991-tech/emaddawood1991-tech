// ONE continuous episode: the speaker's talk, a guided dua over fountain light, then the signature ending.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Fonts } from "../components/typography/text";
import { Story, StoryProps } from "./story";
import { GuidedDua, GuidedDuaProps } from "./dua";
import { SignatureEnding } from "../components/story/Compass";
import { English } from "../components/typography/English";

export type CombinedProps = {
  story: StoryProps; dua: GuidedDuaProps; duaFrom: number; endingFrom: number; durationFrames: number;
  ending: { name: string; ar: string; en: string; credit?: string };
};
const Fade = ({ children, frames = 24 }: { children: React.ReactNode; frames?: number }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};
export const Combined = (p: CombinedProps) => {
  const { durationInFrames: d } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#081525" }}>
      <Fonts />
      <Sequence durationInFrames={Math.round(p.story.duration * 30)}><Story {...p.story} /></Sequence>
      <Sequence from={p.duaFrom} durationInFrames={p.endingFrom + 20 - p.duaFrom}><Fade><GuidedDua {...p.dua} /></Fade></Sequence>
      <Sequence from={p.endingFrom} durationInFrames={d - p.endingFrom}>
        <SignatureEnding name={p.ending.name} ar={p.ending.ar} en={<English text={p.ending.en} size={46} />} credit={p.ending.credit} />
      </Sequence>
    </AbsoluteFill>
  );
};
