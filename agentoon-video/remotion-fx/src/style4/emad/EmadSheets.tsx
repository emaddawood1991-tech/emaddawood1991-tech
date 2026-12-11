import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Emad, HANDS } from "./EmadRig";
import { EXPR, GEST, P, emadState, withGesture, State } from "./emadPose";
import { Robot2, pose2, Gest2 } from "../../fx/RobotRig2";
import TL from "../../../public/data/ep41-timeline.json";

const BG = "linear-gradient(160deg,#0b1224,#101c36 60%,#0a1020)";
const PANEL = "radial-gradient(circle at 50% 28%,#e6ebf5,#aeb9d0)";
const Label: React.FC<{ t: string; sub?: string }> = ({ t, sub }) => <div style={{ textAlign: "center", color: "#eaf0ff", fontFamily: "Inter, Arial, sans-serif", marginTop: 10 }}><div style={{ fontSize: 28, fontWeight: 800, letterSpacing: ".04em" }}>{t}</div>{sub && <div style={{ fontSize: 20, color: "#8ea0c4" }}>{sub}</div>}</div>;
const Panel: React.FC<{ w: number; h: number; children: React.ReactNode; label: string; sub?: string }> = ({ w, h, children, label, sub }) => (
  <div style={{ width: w }}><div style={{ width: w, height: h, background: PANEL, borderRadius: 18, overflow: "hidden", border: "1px solid #2a3f70" }}>{children}</div><Label t={label} sub={sub} /></div>);

/** Sheet 1: front portrait, three-quarter portrait, full body, sitting. */
export const EmadSheet1: React.FC = () => (
  <AbsoluteFill style={{ background: BG, padding: 40, flexDirection: "row", gap: 28, justifyContent: "center", alignItems: "flex-start" }}>
    <Panel w={430} h={860} label="FRONT PORTRAIT" sub="smiling"><Emad p={P({ smile: 0.9, teeth: 1, mouthOpen: 0.1, mouthW: 0.8, browL: 0.1, browR: 0.1 })} view={[96, 14, 208, 270]} style={{ width: "100%", height: "100%" }} /></Panel>
    <Panel w={430} h={860} label="THREE-QUARTER PORTRAIT" sub="neutral, looking toward partner"><Emad p={P({ turn: 0.85, lookX: 0.9, smile: 0.35, tilt: 2 })} view={[96, 14, 208, 270]} style={{ width: "100%", height: "100%" }} /></Panel>
    <Panel w={430} h={860} label="FULL BODY" sub="navy blazer · light-blue shirt · dark trousers"><Emad p={P({ smile: 0.5 })} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></Panel>
    <Panel w={430} h={860} label="SITTING POSE"><Emad p={emadState("sitting", 10)} view={[-30, 20, 460, 920]} style={{ width: "100%", height: "100%" }} /></Panel>
  </AbsoluteFill>);

const Grid: React.FC<{ items: { k: string; p: any; view: [number, number, number, number] }[]; title: string }> = ({ items, title }) => (
  <AbsoluteFill style={{ background: BG, padding: 36 }}>
    <div style={{ color: "#C8F031", fontFamily: "Inter, Arial, sans-serif", fontSize: 30, fontWeight: 800, letterSpacing: ".08em", marginBottom: 14 }}>{title}</div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" }}>
      {items.map((it) => <Panel key={it.k} w={600} h={400} label={it.k.toUpperCase()}><Emad p={it.p} view={it.view} style={{ width: "100%", height: "100%" }} /></Panel>)}
    </div>
  </AbsoluteFill>);

/** Sheet 2: six facial expressions. */
export const EmadSheet2: React.FC = () => <Grid title="EMAD · SIX FACIAL EXPRESSIONS" items={Object.keys(EXPR).map((k) => ({ k, p: P({ ...EXPR[k] }), view: [110, 20, 180, 190] as [number, number, number, number] }))} />;

/** Sheet 3: six hand gestures. */
export const EmadSheet3: React.FC = () => <Grid title="EMAD · SIX HAND GESTURES" items={["point", "openPalm", "explain", "pinch", "thumbsUp", "countThree"].map((k) => ({ k: k === "openPalm" ? "open palm · present" : k === "countThree" ? "count three" : k, p: withGesture(k, P({ smile: 0.45, lean: k === "point" ? 6 : 0 })), view: [20, 40, 360, 400] as [number, number, number, number] }))} />;

/** Ten-second conversation with the Agentoon robot (voices: local Kokoro stand-ins; text from the Ep01 dialogue). */
const N = 330;
export const EMAD_CONVO_FRAMES = N;
const E_LINES = TL.lines.filter((l) => l.sf < N);
export const EmadConvo: React.FC = () => {
  const f = useCurrentFrame();
  const cur = E_LINES.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  const env = cur ? (cur.who === "E" ? TL.lipE[f] : 0) ?? 0 : 0;
  let state: State = "idle"; let gesture = "openPalm"; let look = 0.5; let gT = 1;
  if (cur?.who === "E") {
    const k = (f - cur.sf) / Math.max(1, cur.ef - cur.sf);
    state = "talking"; look = k < 0.2 ? 0 : 0.35;
    gesture = k < 0.45 ? "openPalm" : k < 0.75 ? "explain" : "countThree";
    if (k > 0.6 && cur.id === "l1") gesture = "explain";
    gT = Math.min(1, Math.max(0, Math.min((f - cur.sf) / 8, (cur.ef - f) / 8) + 0.2));
  } else if (cur?.who === "R") { state = "listening"; look = 0.9; } else { state = "idle"; look = 0.4; }
  const nod = cur?.who === "R" ? Math.sin(((f - cur.sf) / 12) * Math.PI) * 3 : 0;
  const pe = emadState(state, f, { env, look, gesture, gT, seed: 1 }); pe.hy += nod;
  const rLines = E_LINES.filter((l) => l.who === "R");
  const gests: Gest2[] = rLines.map((l) => ({ type: "explain", from: l.sf + 6, to: l.ef - 4, hand: "R" as const }));
  const rp = pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: rLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 2 });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0a1226 0%,#12203f 55%,#0a1226 100%)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 8, background: "#C8F031", opacity: 0.0 }} />
      <div style={{ position: "absolute", left: 40, top: 60, fontFamily: "Inter, Arial, sans-serif", color: "#8ea0c4", fontSize: 28, letterSpacing: ".06em" }}>STYLE 4 · EMAD 2D RIG · 10 s CONVERSATION TEST</div>
      <div style={{ position: "absolute", left: 20, top: 360, width: 620, height: 1300 }}><Emad p={pe} view={[0, 10, 400, 920]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 620, top: 1130 }}><Robot2 pose={rp} width={380} shadow /></div>
      {cur && <div style={{ position: "absolute", left: 50, right: 50, top: 1690, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 700, fontSize: 40, color: "#fff", lineHeight: 1.2 }}><span style={{ color: cur.who === "E" ? "#C9A24B" : "#C8F031", fontSize: 28 }}>{cur.who === "E" ? "EMAD" : "AGENTOON"}</span><br />{cur.text}</div>}
      <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: "Inter, Arial, sans-serif", fontSize: 22, color: "#6f7fa0" }}>Voices: local Kokoro stand-ins (not final) · illustrated character, not a photograph</div>
      <Audio src={staticFile("audio/emad-convo.wav")} />
    </AbsoluteFill>);
};
void HANDS; void GEST;
