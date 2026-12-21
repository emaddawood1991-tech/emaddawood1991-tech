import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sky } from "./Sky";
import { Campfire } from "./Campfire";
import { Beads } from "./Beads";
import { timeline } from "./timeline";
import { bold, regular } from "./fonts";
import type video from "../videos/hasbiyallah.json";
import type style from "../styles/night-campfire.json";

export type Style = typeof style;
export type VideoProps = { video: typeof video & { audio?: string }; style: Style };

// Plain CSS @font-face with inlined data: no delayRender handle that can stall in a recycled tab.
const fontCss = [[bold, 700], [regular, 400]]
  .map(([url, weight]) => `@font-face{font-family:Amiri;src:url(${url}) format("truetype");font-weight:${weight};font-display:block}`)
  .join("");

const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Video = ({ video, style }: VideoProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames: total, fps } = useVideoConfig();
  const { breath, pop, done } = timeline(frame, fps, total, video.repetitions);
  const appear = (from: number) => ({ opacity: fade(frame, from, from + 30), transform: `translateY(${(1 - fade(frame, from, from + 30)) * 34}px)` });
  const glow = 18 + 22 * breath + 30 * pop;
  const line = { fontFamily: "Amiri", direction: "rtl" as const, textAlign: "center" as const, color: "#fff" };
  return (
    <AbsoluteFill style={{ background: "#040b18" }}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * (frame / total)})` }}>
        <Sky style={style} />
      </AbsoluteFill>
      <Campfire scale={style.fireScale} sparks={style.sparks} />
      <AbsoluteFill style={{ top: 230, ...line }}>
        {video.phraseLines.map((t, i) => (
          <div key={t} style={{ ...appear(12 + i * 18), fontSize: 118, fontWeight: 700, lineHeight: 1.6, color: i ? "#ffe2a6" : "#fff", textShadow: `0 0 ${glow}px ${i ? "rgba(255,184,80,0.75)" : "rgba(90,235,225,0.65)"}, 0 4px 18px rgba(0,0,0,0.8)` }}>
            {t}
          </div>
        ))}
        <div style={{ ...appear(55), fontSize: 42, color: "#dbe5f5", marginTop: 6 }}>{video.sourceLabel}</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 718, left: 190, ...appear(45) }}>
        <Beads reps={video.repetitions} total={total} accent={style.accent} glow={style.glow} />
      </div>
      <div style={{ position: "absolute", top: 1385, width: 1080, ...line, fontSize: 44, color: "#e9eef8", textShadow: "0 2px 12px #000, 0 0 20px #000", opacity: fade(frame, 60, 90) }}>
        {done ? video.closingLine : video.practiceLabel}
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55))" }} />
      {video.audio ? <Audio src={staticFile(video.audio)} /> : null}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(1 - fade(frame, 0, 18), fade(frame, total - 24, total - 1)) }} />
    </AbsoluteFill>
  );
};
