import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Dawoud } from "./DawoudRig";
import { dawoudState, State } from "./dawoudPose";
import { mouthAt, wordFrame, wordIndex } from "./visemes";
import { Studio } from "../studio/Studio";
import { Robot2, pose2, Gest2 } from "../../fx/RobotRig2";
import TL from "../../../public/data/ep41-timeline.json";

/** 10 s conversation test: studio + Dawoud (phoneme visemes, keyword-anchored gestures) + original robot. Voices = local Kokoro stand-ins (ElevenLabs audio not downloadable here). */
export const STUDIO_TEST_FRAMES = 330;
const LINES = TL.lines.filter((l) => l.sf < STUDIO_TEST_FRAMES);
// gesture triggers anchored to spoken words (line id → [word, gesture, hold frames])
const KEY: Record<string, [string, string, number][]> = {
  l1: [["budget", "openPalm", 26], ["penthouse", "pointUp", 40], ["ten", "explain", 60]],
  l3: [["ten", "countThree", 34], ["spread", "explain", 70]],
};
const RKEY: Record<string, [string, "present" | "explain" | "point", number][]> = { l2: [["different", "present", 50]], l4: [["diversify", "explain", 60]] };
const EH = 560, EW = (EH * 400) / 900, FEET = 1655;
export const DawoudStudioTest: React.FC = () => {
  const f = useCurrentFrame();
  const cur = LINES.find((l) => f >= l.sf - 2 && f <= l.ef + 3);
  let state: State = "idle"; let gesture = "openPalm"; let gT = 0; let look = 0.3; let mouth = {} as any;
  if (cur?.who === "D") {
    state = "talking"; look = 0.55; mouth = mouthAt(cur.text, cur.sf, cur.ef, f, TL.lipE[f] ?? 0);
    for (const [w, g, hold] of KEY[cur.id] ?? []) { const wi = wordIndex(cur.text, w); if (wi < 0) continue; const wf = wordFrame(cur.text, cur.sf, cur.ef, wi); const d = f - (wf - 6); if (d >= 0 && d <= hold) { gesture = g; gT = Math.min(1, d / 8, (hold - d) / 8); } }
  } else if (cur?.who === "A") { state = "listening"; look = 0.95; }
  const nod = cur?.who === "A" ? Math.sin(((f - cur.sf) / 14) * Math.PI) * 3 : 0;
  const p = dawoudState(state, f, { env: 0, look, gesture, gT: Math.max(0, gT), seed: 1 }); Object.assign(p, mouth); p.hy += nod;
  const aLines = LINES.filter((l) => l.who === "A");
  const gests: Gest2[] = aLines.flatMap((l) => (RKEY[l.id] ?? []).map(([w, t, hold]) => ({ type: t, from: wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - 4, to: wordFrame(l.text, l.sf, l.ef, Math.max(0, wordIndex(l.text, w))) - 4 + hold, hand: "R" as const })));
  const rp = { ...pose2(f, { lip: { fps: 30, a: TL.lipR }, speaking: aLines.map((l) => [l.sf, l.ef] as [number, number]), gestures: gests, seed: 3 }) };
  rp.lookX = cur?.who === "D" ? -5 : rp.lookX;
  const drift = Math.sin(f / 90) * 6;
  return (
    <AbsoluteFill style={{ background: "#050a18" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${drift}px) scale(1.02)` }}><Studio f={f} chartA={Math.min(1, f / 150)} chartB={Math.min(1, f / 120)} /></div>
      <div style={{ position: "absolute", left: 20, top: FEET - EH, width: EW, height: EH }}><Dawoud p={p} view={[0, 20, 400, 900]} style={{ width: "100%", height: "100%" }} /></div>
      <div style={{ position: "absolute", left: 610, top: FEET - 262 * (270 / 200) }}><Robot2 pose={rp} width={270} shadow /></div>
      <div style={{ position: "absolute", left: 40, top: 46, fontFamily: "Inter, Arial, sans-serif", color: "#8ea0c4", fontSize: 26, letterSpacing: ".06em" }}>DAWOUD & AGENTOON · STUDIO + VOICE TEST</div>
      {cur && <div style={{ position: "absolute", left: 50, right: 50, top: 1730, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 700, fontSize: 38, color: "#fff", lineHeight: 1.2, textShadow: "0 3px 14px #000d" }}><span style={{ color: cur.who === "D" ? "#C9A24B" : "#C8F031", fontSize: 26 }}>{cur.who === "D" ? "DAWOUD" : "AGENTOON"}</span><br />{cur.text}</div>}
      <div style={{ position: "absolute", left: 40, bottom: 30, fontFamily: "Inter, Arial, sans-serif", fontSize: 21, color: "#6f7fa0" }}>Voices: local Kokoro stand-ins (not ElevenLabs Adam) · illustrative studio</div>
      <Audio src={staticFile("audio/dawoud-convo.wav")} />
    </AbsoluteFill>);
};
