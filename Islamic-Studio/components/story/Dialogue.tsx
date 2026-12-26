// A respectful discussion between two ordinary scholars, with symbols for the argument they make.
// No prophet, no crucifixion imagery and no religious emblem is ever drawn. Everything sits below the captions.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Figure } from "./Figure";
import { CompassMark } from "./Compass";

const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const GOLD = "#d8b36a";
const sage = { robe: "#1c5044", cloak: "#0f2e29" };
const clay = { robe: "#6a3a2c", cloak: "#331a15" };

const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const Glow = ({ x, y, r, o = 1, color = "255,212,138" }: { x: number; y: number; r: number; o?: number; color?: string }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, rgba(${color},${0.55 * o}), rgba(${color},0) 70%)` }} />
);

/** A shaft of light from a high window, with drifting dust. */
const Beam = ({ f, o = 1 }: { f: number; o?: number }) => (
  <Svg>
    <defs><linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe2ad" stopOpacity={0.3} /><stop offset="1" stopColor="#ffe2ad" stopOpacity={0} /></linearGradient></defs>
    <path d="M1080 720 L1080 960 L360 1660 L120 1500 Z" fill="url(#beam)" opacity={o * (0.85 + Math.sin(f / 22) * 0.15)} />
    {Array.from({ length: 26 }, (_, i) => {
      const k = ((f * 0.9 + i * 61) % 700) / 700;
      return <circle key={i} cx={980 - k * 700 + Math.sin(f / 30 + i) * 18 + (i % 5) * 26} cy={820 + k * 700} r={2 + (i % 3)} fill="#ffe2ad" opacity={o * Math.sin(k * Math.PI) * 0.7} />;
    })}
  </Svg>
);

/** Low reading table with manuscripts and an oil lamp. */
const Table = ({ f, y = 1500 }: { f: number; y?: number }) => (
  <>
    <Svg>
      <path d={`M300 ${y} L780 ${y} L800 ${y + 34} L280 ${y + 34} Z`} fill="#6b4426" stroke={GOLD} strokeWidth={2.5} />
      <rect x={310} y={y + 34} width={22} height={150} fill="#4a2e1a" /><rect x={748} y={y + 34} width={22} height={150} fill="#4a2e1a" />
      <path d={`M430 ${y - 6} Q490 ${y - 40} 540 ${y - 8} Q590 ${y - 40} 650 ${y - 6} L640 ${y} L440 ${y} Z`} fill="#f1e4c2" stroke="#b89657" strokeWidth={2} />
      {[0, 1, 2].map((i) => <rect key={i} x={318 + i * 4} y={y - 20 - i * 18} width={86 - i * 8} height={17} rx={3} fill={["#1f5a4c", "#7a3b2e", "#23406a"][i]} stroke={GOLD} strokeWidth={1.5} />)}
      <path d={`M700 ${y - 4} q30 -26 60 0 Z M722 ${y - 22} l16 0 l-2 -10 l-12 0 Z`} fill="#b98e48" />
      <path d={`M730 ${y - 32} q${-10 + Math.sin(f / 5) * 3} -20 0 -36 q${10 + Math.sin(f / 7) * 3} 18 0 36 Z`} fill="#ffd27a" />
    </Svg>
    <Glow x={730} y={y - 52} r={130} o={0.8 + Math.sin(f / 6) * 0.1} />
  </>
);

/** The two scholars. `who` speaks: that one gestures and is lit. */
const Pair = ({ f, who, urgency = 1 }: { f: number; who: "left" | "right" | "both"; urgency?: number }) => {
  const talk = (side: "left" | "right") => (who === side || who === "both" ? ease(c(f, 4, 18)) : 0);
  const gesture = (k: number, p: number) => k * (0.55 + 0.28 * Math.sin(f / 8 + p) * urgency);
  const l = talk("left"), r = talk("right");
  return (
    <>
      <Glow x={210} y={1180} r={260} o={l * 0.6} />
      <Glow x={870} y={1180} r={260} o={r * 0.6} />
      <Figure x={190} y={1680} h={700} frame={f} face={1} arm={gesture(l, 0)} arm2={l * 0.25 * (1 + Math.sin(f / 13))} lean={l * 4} turn={-0.1} {...sage} />
      <Figure x={890} y={1680} h={700} frame={f + 17} face={-1} arm={gesture(r, 2)} arm2={r * 0.25 * (1 + Math.sin(f / 11))} lean={r * 4} turn={-0.1} {...clay} />
    </>
  );
};

const Scholars = ({ who, urgency }: { who: "left" | "right" | "both"; urgency?: number }) => {
  const f = useCurrentFrame();
  return <><Beam f={f} o={0.8} /><Pair f={f} who={who} urgency={urgency} /><Table f={f} /></>;
};
export const Ask = () => <Scholars who="left" />;
export const Reply = () => <Scholars who="right" />;
export const Debate = () => <Scholars who="both" urgency={0.6} />;

/** "Why?": the compass wavers over an open manuscript while light comes through the window. */
export const Question = () => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const needle = Math.sin(f / 7) * 70 * (1 - ease(c(f, d * 0.55, d * 0.95)));
  return (
    <>
      <Beam f={f} />
      <Glow x={540} y={1080} r={340} />
      <div style={{ position: "absolute", left: 540 - 190, top: 850 + Math.sin(f / 20) * 6 }}><CompassMark size={380} needle={needle} draw={c(f, 0, 26)} /></div>
      <Table f={f} y={1540} />
    </>
  );
};

/** "Already decided": a large manuscript; its lines are written one by one and a seal closes it. */
export const Written = () => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const seal = ease(c(f, d * 0.6, d * 0.75));
  return (
    <>
      <Beam f={f} o={0.9} />
      <Glow x={540} y={1180} r={420} />
      <Svg>
        <g transform={`translate(0 ${(1 - ease(c(f, 0, 18))) * 50})`}>
          <path d="M400 1560 L680 1560 L760 1660 L320 1660 Z" fill="#5a3820" stroke={GOLD} strokeWidth={2.5} />
          <path d="M130 960 Q340 900 540 968 Q740 900 950 960 L950 1490 Q740 1440 540 1520 Q340 1440 130 1490 Z" fill="#f1e4c2" stroke="#b89657" strokeWidth={5} />
          <line x1={540} y1={968} x2={540} y2={1520} stroke="#b89657" strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1].map((side) => {
            const k = c(f, 6 + (side * 6 + i) * d * 0.045, 16 + (side * 6 + i) * d * 0.045);
            const x = side ? 590 : 180;
            return <line key={`${side}-${i}`} x1={x + 310} y1={1040 + i * 60} x2={x + 310 - k * (310 - (i % 3) * 30)} y2={1040 + i * 60} stroke="#4a3a22" strokeWidth={7} strokeDasharray="34 9 18 9 52 9" opacity={k * 0.75} />;
          }))}
          <g transform={`translate(760 1390) scale(${seal ? 1.5 - 0.5 * seal : 0})`} opacity={seal}>
            <circle r={52} fill="#8d2f24" /><circle r={36} fill="none" stroke="#e9c277" strokeWidth={4} />
            <path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#e9c277" />
          </g>
        </g>
      </Svg>
    </>
  );
};

/** Perspective road ending in a lit arch: the errand of the analogy. */
const Road = ({ f, glow = 1 }: { f: number; glow?: number }) => (
  <>
    <Glow x={540} y={1050} r={300} o={glow} />
    <Svg>
      <path d="M496 1130 L584 1130 L900 1920 L180 1920 Z" fill="#cdb486" opacity={0.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const k = ((f * 0.008 + i / 6) % 1) ** 2; return <rect key={i} x={540 - 4 - k * 9} y={1140 + k * 760} width={8 + k * 18} height={18 + k * 50} fill="#fff0c8" opacity={0.35} />; })}
      <path d="M440 1130 L440 990 C420 940 480 880 540 870 C600 880 660 940 640 990 L640 1130 Z" fill="#0b1426" stroke={GOLD} strokeWidth={5} />
      <path d="M482 1130 L482 1010 C470 978 505 940 540 934 C575 940 610 978 598 1010 L598 1130 Z" fill="#ffd48a" opacity={0.85} />
    </Svg>
  </>
);

/** A sealed letter: the task the traveller was given. */
const Letter = ({ x, y, k, f }: { x: number; y: number; k: number; f: number }) => (
  <Svg>
    <g transform={`translate(${x} ${y + Math.sin(f / 15) * 6}) rotate(${-6 + k * 6}) scale(${k})`} opacity={k}>
      <rect x={-110} y={-74} width={220} height={148} rx={8} fill="#f1e4c2" stroke="#b89657" strokeWidth={4} />
      <path d="M-110 -70 L0 16 L110 -70" fill="none" stroke="#b89657" strokeWidth={4} />
      <circle cy={20} r={26} fill="#8d2f24" /><circle cy={20} r={15} fill="none" stroke="#e9c277" strokeWidth={3} />
    </g>
  </Svg>
);

/** Sent on an errand: the traveller walks toward the far arch. */
export const Envoy = () => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const k = ease(c(f, 0, d));
  return (
    <>
      <Road f={f} glow={0.8} />
      <Figure x={300 + 130 * k} y={1800 - 240 * k} h={620 - 180 * k} frame={f} face={1} walk={1} swing {...sage} />
    </>
  );
};

/** "Go to this place and carry out this task." */
export const Task = () => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (
    <>
      <Road f={f} glow={0.6 + 0.6 * c(f, 0, 30)} />
      <Figure x={260} y={1760} h={660} frame={f} face={1} arm={ease(c(f, d * 0.3, d * 0.55)) * 0.8} {...sage} />
      <Letter x={640 - 130 * ease(c(f, d * 0.45, d * 0.8))} y={1330} k={ease(c(f, 6, 30))} f={f} />
    </>
  );
};

/** Would he now ask not to go? He stops where the road forks and looks back and forth. */
export const Crossroads = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Glow x={540} y={1150} r={360} />
      <Svg>
        <path d="M430 1920 L500 1400 L60 1120 L150 1090 L540 1330 L930 1090 L1020 1120 L580 1400 L650 1920 Z" fill="#cdb486" opacity={0.5} />
        <g stroke={GOLD} strokeWidth={8} fill="#22385c">
          <line x1={540} y1={1330} x2={540} y2={1040} />
          <path d="M540 1060 L380 1060 L350 1090 L380 1120 L540 1120 Z" /><path d="M540 1140 L700 1140 L730 1170 L700 1200 L540 1200 Z" />
        </g>
      </Svg>
      <Figure x={540} y={1780} h={600} frame={f} face={1} turn={Math.sin(f / 17) * 0.9} {...sage} />
    </>
  );
};

/** "Answer me": both wait, and the compass settles. */
export const Answer = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Beam f={f} />
      <Pair f={f} who="left" urgency={0.3} />
      <Table f={f} />
      <Glow x={540} y={1000} r={250} />
      <div style={{ position: "absolute", left: 540 - 130, top: 870 }}><CompassMark size={260} needle={-60 * (1 - ease(c(f, 0, 40)))} draw={c(f, 0, 18)} /></div>
    </>
  );
};
