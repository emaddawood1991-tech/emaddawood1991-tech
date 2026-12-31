import * as K from "./Knowledge";
import * as W from "./Waqt";
import * as H from "./Hall";
import * as D from "./Dialogue";
// Symbolic scenes for moral stories (Style 09). 1080x1920 space, ground line at GROUND.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Figure } from "./Figure";
import { Motion } from "../motion/library";
import * as G from "./Guidance";
import * as Q from "./Souq";
import * as T from "./Thabat";
import * as Z from "./Time";
import * as R from "./Ramadan";

const GROUND = 1600;
const c = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = (k: number) => k * k * (3 - 2 * k);
const sage = { robe: "#173f39", cloak: "#0c2523" };
const clay = { robe: "#5a2f25", cloak: "#2c1613" };

const Glow = ({ x, y, r, color = "#ffd48a", o = 1 }: { x: number; y: number; r: number; color?: string; o?: number }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}66 25%, transparent 70%)`, opacity: o, mixBlendMode: "screen" }} />
);

/** The idea: a warm light. The manner: a rough dark shell around or beside it. */
const Idea = ({ x, y, r, f }: { x: number; y: number; r: number; f: number }) => (
  <>
    <Glow x={x} y={y} r={r * 3.4 + Math.sin(f / 11) * 6} />
    <svg style={{ position: "absolute", left: x - r, top: y - r }} width={r * 2} height={r * 2} viewBox="-50 -50 100 100">
      <path d="M0 -46 L11 -11 L46 0 L11 11 L0 46 L-11 11 L-46 0 L-11 -11 Z" fill="#fff1cc" transform={`rotate(${f * 0.5})`} />
      <circle r={17} fill="#fff8e6" />
    </svg>
  </>
);
const Shell = ({ x, y, r, o = 1, rot = 0 }: { x: number; y: number; r: number; o?: number; rot?: number }) => (
  <svg style={{ position: "absolute", left: x - r, top: y - r, opacity: o }} width={r * 2} height={r * 2} viewBox="-50 -50 100 100">
    <path d="M-6 -46 L16 -30 L42 -34 L34 -10 L48 10 L28 22 L26 44 L4 34 L-22 46 L-28 24 L-48 14 L-34 -6 L-42 -30 L-18 -28 Z" fill="#2b2a33" stroke="#8d7f6c" strokeWidth={2} transform={`rotate(${rot})`} />
    <path d="M-16 -14 L2 -2 L-6 14 M10 -22 L20 -4" stroke="#8d7f6c" strokeWidth={1.6} fill="none" transform={`rotate(${rot})`} />
  </svg>
);

const Meet = ({ f, d }: { f: number; d: number }) => {
  const k = ease(c(f, 0, d * 0.75));
  const walking = 1 - c(f, d * 0.62, d * 0.78);
  return (
    <>
      <Figure x={70 + 270 * k} y={GROUND} h={600} frame={f} walk={walking} {...sage} />
      <Figure x={1010 - 270 * k} y={GROUND} h={600} frame={f + 20} face={-1} walk={walking} {...clay} />
    </>
  );
};

const Harsh = ({ f }: { f: number; d: number }) => {
  const burst = c(f, 14, 30);
  const jab = Math.sin(f / 4.2) * 0.16 * burst;
  return (
    <>
      <Figure x={335} y={GROUND} h={600} frame={f} bow={0.55 * c(f, 30, 70)} {...sage} />
      <Figure x={760} y={GROUND} h={650} frame={f} face={-1} arm={1.15 * burst + jab} lean={7 * burst} {...clay} />
      <svg style={{ position: "absolute", left: 440, top: GROUND - 620, opacity: burst }} width={220} height={220} viewBox="0 0 220 220">
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 9) % 27) / 27;
          return <path key={i} d="M0 0 L-24 -12 L-14 6 L-40 2" transform={`translate(${200 - k * 170} ${50 + i * 55 + Math.sin(f / 3 + i) * 5}) scale(1.5)`} stroke="#d8745a" strokeWidth={4} fill="none" opacity={1 - k} />;
        })}
      </svg>
    </>
  );
};

const Separate = ({ f, d }: { f: number; d: number }) => {
  const k = ease(c(f, 20, d * 0.7));
  return (
    <>
      <Figure x={540} y={GROUND + 40} h={560} frame={f} arm={0.55 * c(f, 6, 30)} {...sage} />
      <Shell x={540 - 250 * k} y={880 + 40 * k} r={110} rot={-30 * k} o={1 - 0.35 * k} />
      <Idea x={540 + 230 * k} y={880 - 70 * k} r={55} f={f} />
    </>
  );
};

const Offer = ({ f, d }: { f: number; d: number }) => {
  const reach = ease(c(f, 15, 55));
  const move = ease(c(f, 50, d * 0.8));
  return (
    <>
      <Figure x={310} y={GROUND} h={620} frame={f} arm={0.95 * reach} {...sage} />
      <Figure x={790} y={GROUND} h={600} frame={f} face={-1} arm={0.85 * c(f, d * 0.45, d * 0.75)} bow={0.2 * c(f, d * 0.7, d)} />
      <Idea x={455 + 180 * move} y={GROUND - 390 - 40 * Math.sin(move * Math.PI)} r={40} f={f} />
    </>
  );
};

const Receive = ({ f, d }: { f: number; d: number }) => {
  const move = ease(c(f, 20, d * 0.55));
  const open = ease(c(f, d * 0.55, d * 0.8));
  const x = 650 - 190 * move, y = GROUND - 410;
  return (
    <>
      <Figure x={300} y={GROUND} h={610} frame={f} arm={0.75 * c(f, 25, 55)} {...sage} />
      <Figure x={790} y={GROUND} h={640} frame={f} face={-1} arm={1.05} lean={6} {...clay} />
      <Idea x={x} y={y} r={38} f={f} />
      <Shell x={x - 60 * open} y={y + 80 * open} r={70} o={1 - open} rot={-50 * open} />
      <Shell x={x + 60 * open} y={y + 80 * open} r={70} o={(1 - open) * 0.8} rot={60 * open} />
    </>
  );
};

/** Sitting quietly by moving water; the reflection settles as the heart does. */
const Patience = ({ f, d }: { f: number; d: number }) => {
  const calm = 1 - 0.85 * ease(c(f, 0, d));
  const person = <Figure x={540} y={1340} h={520} frame={f} sit bow={0.35} {...sage} />;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1338, width: 1080, height: 582, background: "linear-gradient(180deg,#0e3550,#061527)", borderTop: "10px solid #d9c9a5" }} />
      <AbsoluteFill style={{ clipPath: "inset(1350px 0 0 0)", opacity: 0.55, filter: `url(#water-${Math.round(f)})` }}>
        <div style={{ position: "absolute", inset: 0, transform: "scaleY(-1)", transformOrigin: "0 1350px" }}>{person}</div>
      </AbsoluteFill>
      <svg width={0} height={0}>
        <filter id={`water-${Math.round(f)}`}>
          <feTurbulence type="fractalNoise" baseFrequency={`0.006 ${0.05 + 0.006 * Math.sin(f / 20)}`} numOctaves={2} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale={8 + 60 * calm} />
        </filter>
      </svg>
      <svg style={{ position: "absolute", left: 0, top: 1338 }} width={1080} height={582}>
        {[0, 1, 2, 3].map((i) => {
          const k = ((f + i * 34) % 136) / 136;
          return <ellipse key={i} cx={540} cy={230} rx={40 + k * 430} ry={8 + k * 74} fill="none" stroke="#f3e2b8" strokeWidth={2} opacity={(1 - k) * 0.4} />;
        })}
      </svg>
      {person}
    </>
  );
};

/** A flower opening through hard stone: accepting the truth however it arrives. */
const Flower = ({ f, d }: { f: number; d: number }) => {
  const crack = c(f, 8, 45), grow = ease(c(f, 35, d * 0.7)), bloom = ease(c(f, d * 0.55, d * 0.9));
  return (
    <>
      <Glow x={540} y={1300 - 330 * grow} r={330} o={0.75 * grow} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d="M110 1600 L150 1520 L175 1455 L250 1430 L285 1370 L380 1350 L430 1310 L495 1335 L530 1372 L585 1305 L660 1318 L705 1366 L790 1360 L835 1435 L915 1460 L940 1535 L985 1600 Z" fill="#4a4852" stroke="#b7a684" strokeWidth={4} />
        <path d="M250 1430 L330 1470 L300 1540 M790 1360 L735 1440 L770 1510 L720 1590 M430 1310 L410 1380" stroke="#2c2a33" strokeWidth={5} fill="none" />
        <path d="M530 1360 L500 1420 L548 1470 L515 1540 L560 1600" stroke="#f7d99a" strokeWidth={10 * crack} fill="none" opacity={crack} />
        <path d={`M535 1365 C500 ${1365 - 150 * grow} 590 ${1365 - 260 * grow} 540 ${1365 - 400 * grow}`} stroke="#5fae86" strokeWidth={14 * Math.min(grow * 3, 1)} fill="none" strokeLinecap="round" opacity={grow > 0.01 ? 1 : 0} />
        {[[-1, 130], [1, 230]].map(([s, h]) => (
          <path key={h} d={`M0 0 C${s * 60} -46 ${s * 126} -26 ${s * 130} -52 C${s * 100} 6 ${s * 50} 18 0 0 Z`} fill="#3f9170" transform={`translate(${540 + s * 8} ${1365 - h * grow}) scale(${grow})`} />
        ))}
        <g transform={`translate(540 ${1365 - 400 * grow}) scale(${0.25 + 0.75 * bloom})`} opacity={grow}>
          {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={0} cy={-52 * (0.5 + 0.5 * bloom)} rx={27} ry={56 * (0.6 + 0.4 * bloom)} fill="#fff5dc" stroke="#d8b36a" strokeWidth={2} transform={`rotate(${i * 45 + f * 0.12})`} />)}
          <circle r={28} fill="#e9a93d" />
        </g>
      </svg>
    </>
  );
};

const LightDoor = ({ f, d }: { f: number; d: number }) => {
  const open = ease(c(f, 0, d * 0.55));
  return (
    <>
      <AbsoluteFill style={{ background: "#030812", opacity: 0.74 - 0.42 * open }} />
      <div style={{ position: "absolute", left: 540 - 420 * open, top: 0, width: 840 * open, height: 1920, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", background: "linear-gradient(180deg, rgba(255,222,160,0.5), rgba(255,222,160,0.08))", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, top: 1150, width: 1080, height: 700, opacity: 0.7 }}><div style={{ marginLeft: 190 }}><Motion name="dust" p={1} f={f} size={700} /></div></div>
    </>
  );
};

/** A soul set upright grows like a tree. */
const Upright = ({ f, d }: { f: number; d: number }) => (
  <>
    <Glow x={540} y={1200} r={520} o={0.45} />
    <div style={{ position: "absolute", left: 90, top: 800 }}><Motion name="seedToTree" p={ease(c(f, 0, d * 0.5))} f={f} size={900} /></div>
  </>
);

/** Leaving peacefully towards the light of the far arch. */
const WalkAway = ({ f, d }: { f: number; d: number }) => {
  const k = c(f, 0, d);
  return (
    <>
      <Glow x={540} y={1090} r={420} o={0.35 + 0.35 * k} />
      <Figure x={540} y={GROUND + 110 - 350 * k} h={600 - 270 * k} frame={f} walk={0.9} {...sage} />
    </>
  );
};

export const vignettes = { meet: Meet, harsh: Harsh, separate: Separate, offer: Offer, receive: Receive, patience: Patience, flower: Flower, light: LightDoor, upright: Upright, walkaway: WalkAway, book: G.OpenBook, lanterns: G.Lanterns, compass: G.Compass, gap: G.Gap, pages: G.Pages, bridge: G.Bridge, roots: G.Roots, mist: G.Mist, path: G.Path, method: G.Method, souqHook: Q.Hook, merchant: Q.Merchant, sells: Q.Sells, transform: Q.Transform, popularity: Q.Popularity, mystery: Q.Mystery, storyteller: Q.Storyteller, neglected: Q.Neglected, message: Q.Message, reflect: Q.Reflect, doors: T.Doors, crossroads: T.Crossroads, ember: T.Ember, storm: T.Storm, temptations: T.Temptations, guided: T.Guided, hourglass: T.Hourglass, fading: T.Fading, arrival: T.Arrival, question: Z.Question, dlgAsk: D.Ask, dlgReply: D.Reply, dlgQuestion: D.Question, dlgDebate: D.Debate, dlgWritten: D.Written, dlgEnvoy: D.Envoy, dlgTask: D.Task, dlgCrossroads: D.Crossroads, dlgAnswer: D.Answer, hallOpening: H.Opening, hallQuran: H.QuranStand, hallAsk: H.Ask, hallAnswer: H.Answer, hallPurchase: H.Purchase, hallCongratulate: H.Congratulate, hallWedding: H.Wedding, hallMedicine: H.GraduateMedicine, hallEngineering: H.GraduateEngineering, hallGift: H.Gift, hallNeighbours: H.Neighbours, hallBalance: H.GoldenBalanceScale, hallLibrary: H.CinematicLibraryTransition, hallStudyOpen: H.StudyOpen, hallStudyPoint: H.StudyPoint, hallStudyReply: H.StudyReply, hallStudyBoth: H.StudyBoth, hallSearch: H.Search, hallEvidence: H.Evidence, hallCompass: H.GoldenCompassReflection, hallEnding: H.CalmEnding, kAstrolabe: K.Astrolabe, kScales: K.StatusScales, kMap: K.ByzantineMap, kVerse: K.VerseStand, kOpen: K.OpenLight, kPaths: K.LightPaths, kParallel: K.ParallelStorytelling, kWriting: K.Writing, kDistance: K.Distance, kStairs: K.CommunityConnection, kRanking: K.HistoricalRankingBoard, kService: K.ServeSociety, kGathering: K.Gathering, kPrivileges: K.Privileges, kEmpty: K.EmptyClass, kWeight: K.Weight, kTwo: K.TwoManuscripts, kReturn: K.LightReturns, ramOpening: R.Opening, ramSharing: R.Sharing, ramQuran: R.QuranStand, ramPath: R.TaqwaPath, ramPact: R.Agreement, ramSchool: R.School, ramRestraint: R.Restraint, ramChoices: R.Choices, ramWater: R.WaterDay, ramCharacter: R.Character, ramIftar: R.Iftar, records: Z.Records, unknowns: Z.Unknowns, subtraction: Z.Subtraction, waiting: Z.Waiting, tenVs950: Z.TenVersus950, passage: Z.PassageOfTime, steadfast: Z.Steadfast, planting: Z.Planting, growth: Z.Growth, wClock: W.ClockTower, wGather: W.Gathering, wRooms: W.Rooms, wOuting: W.Outing, wWords: W.HarmfulWords, wWise: W.WiseChoice, wWindows: W.Windows, wCafe: W.Cafe, wScreen: W.Screen, wSteps: W.Steps, wGarden: W.Garden, wMosque: W.Mosque, none: () => null } as const;
export type VignetteName = keyof typeof vignettes;

export const Vignette = ({ name }: { name: VignetteName }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const V = vignettes[name] as React.FC<{ f: number; d: number }>;
  return <AbsoluteFill><V f={f} d={d} /></AbsoluteFill>;
};
