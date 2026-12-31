import { AbsoluteFill, Composition, Freeze, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { environments } from "../environments";
import { Environment3D } from "../environments/Environment3D";
import { Dhikr, DhikrProps, MotionSheet, TypeSheet } from "./demos";
import { Story, StoryProps } from "./story";
import { Adhkar, AdhkarProps } from "./adhkar";
import { GuidedDua, GuidedDuaProps } from "./dua";
import { Combined, CombinedProps } from "./combined";
import demo from "../episodes/tech-demo-subhanallah/episode.json";

const EnvClip = ({ name }: { name: string }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const black = interpolate(f, [0, 20, d - 20, d - 1], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Environment3D name={name} />
      <AbsoluteFill style={{ background: "#000", opacity: black }} />
    </AbsoluteFill>
  );
};

/** 10 s by default; narrated episodes stretch to fit the last spoken repetition. */
const length = ({ props }: { props: DhikrProps }) => ({ durationInFrames: props.durationFrames ?? Math.max(300, (props.ticks?.at(-1) ?? 0) + 60) });

/** Shows story frame frames[n] at frame n. Keeps the story's full length so scene progress is unchanged; render with --frames 0-(count-1). */
const Patch = ({ frames, ...p }: StoryProps & { frames: number[] }) => {
  const n = useCurrentFrame();
  return <Freeze frame={frames[Math.min(n, frames.length - 1)]}><Story {...p} /></Freeze>;
};

/** Seamless camera loop (there and back) of an environment; scripts/make-plate.sh closes the seam. */
const Plate = ({ name, period }: { name: string; period: number }) => {
  const f = useCurrentFrame();
  return <Environment3D name={name} at={0.5 - 0.5 * Math.cos((2 * Math.PI * f) / period)} />;
};

// No episode content as default: input props are merged over these, so anything here would leak into other videos.
const EMPTY: StoryProps = { title: "", duration: 2, scenes: [], lines: [], credit: "", endAt: 2 };

export const Root = () => (
  <>
    <Composition id="dhikr" component={Dhikr} calculateMetadata={length} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={demo.props as never} />
    <Composition id="dhikr-wide" component={Dhikr} calculateMetadata={length} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={demo.props as never} />
    <Composition id="adhkar" component={Adhkar} width={1080} height={1920} fps={30} durationInFrames={300} calculateMetadata={({ props }: { props: AdhkarProps }) => ({ durationInFrames: props.durationFrames })} defaultProps={{ title: "", items: [], introFrames: 60, endStart: 200, durationFrames: 300, plate: "plates/moonlight.mp4", plateFrames: 600 }} />
    <Composition id="guided-dua" component={GuidedDua} width={1080} height={1920} fps={30} durationInFrames={720} calculateMetadata={({ props }: { props: GuidedDuaProps }) => ({ durationInFrames: props.durationFrames })} defaultProps={{ environment: "fajr", title: "", titleEn: "", header: "", phrases: [], source: "", pulseAt: 600, closing: "", closingEn: "", closingAt: 630, durationFrames: 720 }} />
    <Composition id="combined" component={Combined} width={1080} height={1920} fps={30} durationInFrames={2358} calculateMetadata={({ props }: { props: CombinedProps }) => ({ durationInFrames: props.durationFrames })} defaultProps={{ story: EMPTY, dua: { environment: "moonlight", title: "", titleEn: "", header: "", phrases: [], source: "", pulseAt: 1, closing: "", closingEn: "", closingAt: 2, durationFrames: 3 }, duaFrom: 1, endingFrom: 2, durationFrames: 30, ending: { name: "", ar: "", en: "" } }} />
    <Composition id="story" component={Story} width={1080} height={1920} fps={30} durationInFrames={1660} calculateMetadata={({ props }: { props: StoryProps }) => ({ durationInFrames: Math.round(props.duration * 30) })} defaultProps={EMPTY} />
    {/* re-render chosen frames of the story: props.frames lists them */}
    <Composition id="story-patch" component={Patch} width={1080} height={1920} fps={30} durationInFrames={1660} defaultProps={{ ...EMPTY, frames: [0] } as never} />
    <Composition id="plate" component={Plate} width={1080} height={1920} fps={30} durationInFrames={630} defaultProps={{ name: "moonlight", period: 600 }} />
    <Composition id="motion-sheet" component={MotionSheet} width={1920} height={2200} fps={30} durationInFrames={120} />
    <Composition id="type-sheet" component={TypeSheet} width={1920} height={1920} fps={30} durationInFrames={60} />
    {Object.keys(environments).flatMap((name) =>
      ([["", 1080, 1920], ["-wide", 1920, 1080]] as const).map(([suffix, w, h]) => (
        <Composition key={name + suffix} id={`env-${name}${suffix}`} component={EnvClip} width={w} height={h} fps={30} durationInFrames={450} defaultProps={{ name }} />
      )),
    )}
  </>
);
