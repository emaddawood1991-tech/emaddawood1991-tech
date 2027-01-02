import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./fx/theme";
import { AlMutaridMall, MALL_FRAMES } from "./nine/AlMutaridMall";
import { RobotWalkTest, WALK_FRAMES } from "./nine/RobotWalkTest";
import { RobotMeetsClaude, RMC_FRAMES } from "./nine/RobotMeetsClaude";
import { AiConcepts, AC_FRAMES } from "./nine/AiConcepts";
import { WinRun, WIN_FRAMES } from "./nine/WinRun";
import { ClaudeAssistant, CA_FRAMES } from "./nine/ClaudeAssistant";
import { ReelTemplate, REEL_FRAMES, reelDefaults } from "./ep28/ReelTemplate";
import { Ep28, EP28_FRAMES } from "./ep28/Ep28";
import { Ep29, EP29_FRAMES } from "./ep29/Ep29";
import { Ep30, Ep30Cover, EP30_FRAMES } from "./ep30/Ep30";
import { Ep31, Ep31Cover, EP31_FRAMES } from "./ep31/Ep31";
import { Ep32, Ep32Cover, EP32_FRAMES } from "./ep32/Ep32";
import { Ep34, Ep34Cover, Ep34QC, EP34_FRAMES } from "./ep34/Ep34";
import { Ep43, Ep43QC, Ep43Cover, EP43_FRAMES } from "./ep43/Ep43";
import { Ep60, Ep60QC, Ep60Cover, EP60_FRAMES } from "./ep60/Ep60";
import { Ep61, Ep61QC, Ep61Cover, EP61_FRAMES } from "./ep61/Ep61";
import { Ep62, Ep62Cover, EP62_FRAMES } from "./ep62/Ep62";
import { Ep63, Ep63Cover, EP63_FRAMES } from "./ep63/Ep63";
import { Ep64, Ep64Cover, EP64_FRAMES } from "./ep64/Ep64";
import { Ep65, Ep65Cover, EP65_FRAMES } from "./ep65/Ep65";
import { Ep44, Ep44Cover, EP44_FRAMES } from "./ep44/Ep44";
import { SkyArt } from "./fx/DubaiSkylineArt";
import { Ep35, Ep35Cover, Ep35QC, EP35_FRAMES } from "./ep35/Ep35";
import { Ep36Cover } from "./ep36/Ep36Cover";
import { Ep36, EP36_FRAMES } from "./ep36/Ep36";
import { Ep36R, EP36R_FRAMES } from "./ep36/Ep36r";
import { Ep37, EP37_FRAMES } from "./ep37/Ep37";
import { Ep38, EP38_FRAMES } from "./ep38/Ep38";
import { Ep38R, EP38R_FRAMES } from "./ep38r/Ep38R";
import { Ep38V, EP38V_FRAMES } from "./ep38v/Ep38V";
import { Ep39, EP39_FRAMES } from "./ep39/Ep39";
import { Ep40, EP40_FRAMES } from "./ep40/Ep40";
import { Ep41Graphics, EP41G_FRAMES } from "./ep41/Ep41Graphics";
import { Ep41, EP41_FRAMES } from "./ep41/Ep41";
import { Ep41B, EP41B_FRAMES } from "./ep41/Ep41B";
import { Ep41C, EP41C_FRAMES } from "./ep41/Ep41C";
import { Ep42, EP42_FRAMES } from "./ep42/Ep42";
import { Ep42V2, EP42V2_FRAMES } from "./ep42/Ep42V2";
import { Ep46, EP46_FRAMES } from "./ep46/Ep46";
import { Ep48, EP48_FRAMES } from "./ep48/Ep48";
import { Ep49, EP49_FRAMES } from "./ep49/Ep49";
import { Ep51, EP51_FRAMES, Ep51Cover } from "./ep51/Ep51";
import { Ep53, EP53_FRAMES, Ep53Cover } from "./ep53/Ep53";
import { Ep54, EP54_FRAMES, Ep54Cover, Ep54QC } from "./ep54/Ep54";
import { Ep55, EP55_FRAMES, Ep55Cover, Ep55QC } from "./ep55/Ep55";
import { Ep56, EP56_FRAMES, Ep56Cover, Ep56QC } from "./ep56/Ep56";
import { Ep57, EP57_FRAMES, Ep57Cover, Ep57QC } from "./ep57/Ep57";
import { Ep58, EP58_FRAMES, Ep58Cover, Ep58QC } from "./ep58/Ep58";
import { OutlineTest } from "./outlinetest/OutlineTest";
import { Ep52, EP52_FRAMES, Ep52Cover } from "./ep52/Ep52";
import { Ep50, EP50_FRAMES } from "./ep50/Ep50";
import { Ep50Cover } from "./ep50/Ep50Cover";
import { Ep47, EP47_FRAMES } from "./ep47/Ep47";
import { StudioPreview } from "./style4/studio/Studio";
import { DawoudStudioTest, STUDIO_TEST_FRAMES } from "./style4/dawoud/DawoudStudioTest";
import { DawoudHeads, DawoudSheet1, DawoudSheet2, DawoudSheet3, DawoudConvo, DAWOUD_CONVO_FRAMES } from "./style4/dawoud/DawoudSheets";
import { WinRun6, WIN6_FRAMES } from "./nine/WinRun6";
import { WinRun7, WIN7_FRAMES } from "./nine/WinRun7";
import { WinRun8, WIN8_FRAMES, WinRun8Cover } from "./nine/WinRun8";
import { Gta6Parents, GTA_FRAMES, Gta6RobotTest, ROBOT_TEST_FRAMES } from "./nine/Gta6Parents";
import { FounderSkill, FSK_FRAMES } from "./nine/FounderSkill";
import { FindSkills, FS_FRAMES } from "./nine/FindSkills";
import { NinePreview, PREVIEW_FRAMES } from "./nine/Preview";
import { PaperRaw } from "./fx/ScrapbookCollage";
import { TestA } from "./tests/TestA";
import { TestB } from "./tests/TestB";
import { TestC } from "./tests/TestC";
import { Showcase, SHOWCASE_FRAMES } from "./showcase/Showcase";
import { Showcase4, SHOWCASE4_FRAMES } from "./showcase4/Showcase4";
import { Showcase4B, SHOWCASE4B_FRAMES } from "./showcase4/Showcase4B";
import { SCENES } from "./showcase/scenes";
import { RobotTake } from "./nine/RobotTake";
import { DEMOS, DEMO_FRAMES } from "./nine/demos";

export const Root: React.FC = () => (
  <>
    <Composition id="TestA" component={TestA} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="TestB" component={TestB} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="TestC" component={TestC} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="Showcase4B" component={Showcase4B} durationInFrames={SHOWCASE4B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Showcase4" component={Showcase4} durationInFrames={SHOWCASE4_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Showcase" component={Showcase} durationInFrames={SHOWCASE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RobotTake" component={RobotTake} durationInFrames={170} fps={FPS} width={W} height={H} />
    <Composition id="AlMutaridMall" component={AlMutaridMall} durationInFrames={MALL_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RobotMeetsClaude" component={RobotMeetsClaude} durationInFrames={RMC_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="AiConcepts" component={AiConcepts} durationInFrames={AC_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WinRun" component={WinRun} durationInFrames={WIN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ClaudeAssistant" component={ClaudeAssistant} durationInFrames={CA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ReelTemplate" component={ReelTemplate} durationInFrames={REEL_FRAMES} fps={FPS} width={W} height={H} defaultProps={reelDefaults} />
    <Composition id="Ep28" component={Ep28} durationInFrames={EP28_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep29" component={Ep29} durationInFrames={EP29_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep30Cover" component={Ep30Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WinRun6" component={WinRun6} durationInFrames={WIN6_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WinRun7" component={WinRun7} durationInFrames={WIN7_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WinRun8" component={WinRun8} durationInFrames={WIN8_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WinRun8Cover" component={WinRun8Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep34Cover" component={Ep34Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SkyArt" component={SkyArt} durationInFrames={1} fps={FPS} width={2400} height={1400} defaultProps={{ layer: "sky" as const }} calculateMetadata={({ props }: any) => ({ width: props.layer === "sky" ? 2400 : String(props.layer).startsWith("clouds") ? 3000 : 3040, height: 1400 })} />
    <Composition id="Ep44Cover" component={Ep44Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep44" component={Ep44} durationInFrames={EP44_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep43Cover" component={Ep43Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep60Cover" component={Ep60Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep60" component={Ep60} durationInFrames={EP60_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep60QC" component={Ep60QC} durationInFrames={EP60_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "B" as const, s: 1.2, ox: 560, oy: 1250 }} />
    <Composition id="Ep61Cover" component={Ep61Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep61" component={Ep61} durationInFrames={EP61_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep62" component={Ep62} durationInFrames={EP62_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep62Cover" component={Ep62Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep63" component={Ep63} durationInFrames={EP63_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep63Cover" component={Ep63Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep64" component={Ep64} durationInFrames={EP64_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep64Cover" component={Ep64Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep65" component={Ep65} durationInFrames={EP65_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep65Cover" component={Ep65Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep61QC" component={Ep61QC} durationInFrames={EP61_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "B" as const, s: 1.2, ox: 560, oy: 1250 }} />
    <Composition id="Ep43" component={Ep43} durationInFrames={EP43_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep43QC" component={Ep43QC} durationInFrames={EP43_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "A" as const, s: 1.7, ox: 450, oy: 1250 }} />
    <Composition id="Ep34" component={Ep34} durationInFrames={EP34_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep34QC" component={Ep34QC} durationInFrames={EP34_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "A" as const, s: 1.7, ox: 450, oy: 1250 }} />
    <Composition id="Ep36Cover" component={Ep36Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep36" component={Ep36} durationInFrames={EP36_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep36R" component={Ep36R} durationInFrames={EP36R_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep37" component={Ep37} durationInFrames={EP37_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep38" component={Ep38} durationInFrames={EP38_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep38R" component={Ep38R} durationInFrames={EP38R_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep38V" component={Ep38V} durationInFrames={EP38V_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep39" component={Ep39} durationInFrames={EP39_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep40" component={Ep40} durationInFrames={EP40_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep41Graphics" component={Ep41Graphics} durationInFrames={EP41G_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep41" component={Ep41} durationInFrames={EP41_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep41B" component={Ep41B} durationInFrames={EP41B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep41C" component={Ep41C} durationInFrames={EP41C_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep42" component={Ep42} durationInFrames={EP42_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep42V2" component={Ep42V2} durationInFrames={EP42V2_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep46" component={Ep46} durationInFrames={EP46_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep48" component={Ep48} durationInFrames={EP48_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep49" component={Ep49} durationInFrames={EP49_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep51" component={Ep51} durationInFrames={EP51_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep51Cover" component={Ep51Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep53" component={Ep53} durationInFrames={EP53_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep53Cover" component={Ep53Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep54" component={Ep54} durationInFrames={EP54_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep54QC" component={Ep54QC} durationInFrames={EP54_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep54Cover" component={Ep54Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep55" component={Ep55} durationInFrames={EP55_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep55QC" component={Ep55QC} durationInFrames={EP55_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep55Cover" component={Ep55Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep56" component={Ep56} durationInFrames={EP56_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep56QC" component={Ep56QC} durationInFrames={EP56_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep56Cover" component={Ep56Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep57" component={Ep57} durationInFrames={EP57_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep57QC" component={Ep57QC} durationInFrames={EP57_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep57Cover" component={Ep57Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep58" component={Ep58} durationInFrames={EP58_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep58QC" component={Ep58QC} durationInFrames={EP58_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep58QCA" component={Ep58QC} durationInFrames={EP58_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "A", s: 1, ox: 540, oy: 1280 }} />
    <Composition id="Ep58Cover" component={Ep58Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep52" component={Ep52} durationInFrames={EP52_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep52Cover" component={Ep52Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="OutlineTest" component={OutlineTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep50" component={Ep50} durationInFrames={EP50_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep50Cover" component={Ep50Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep47" component={Ep47} durationInFrames={EP47_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="DawoudStudioTest" component={DawoudStudioTest} durationInFrames={STUDIO_TEST_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="StudioPreview" component={StudioPreview} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="DawoudHeads" component={DawoudHeads} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="DawoudSheet1" component={DawoudSheet1} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="DawoudSheet2" component={DawoudSheet2} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="DawoudSheet3" component={DawoudSheet3} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="DawoudConvo" component={DawoudConvo} durationInFrames={DAWOUD_CONVO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Ep35Cover" component={Ep35Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep35" component={Ep35} durationInFrames={EP35_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep35QC" component={Ep35QC} durationInFrames={EP35_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ pk: "A" as const, s: 1.7, ox: 450, oy: 1250 }} />
    <Composition id="Ep32" component={Ep32} durationInFrames={EP32_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep32Cover" component={Ep32Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep31" component={Ep31} durationInFrames={EP31_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Ep31Cover" component={Ep31Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Ep30" component={Ep30} durationInFrames={EP30_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Gta6Parents" component={Gta6Parents} durationInFrames={GTA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Gta6RobotTest" component={Gta6RobotTest} durationInFrames={ROBOT_TEST_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RobotWalkTest" component={RobotWalkTest} durationInFrames={WALK_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="FounderSkill" component={FounderSkill} durationInFrames={FSK_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="FindSkills" component={FindSkills} durationInFrames={FS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="NinePreview" component={NinePreview} durationInFrames={PREVIEW_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="PaperBake" component={() => <PaperRaw driftX={0} driftY={0} />} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="RobotTakeAlpha" component={() => <RobotTake transparent />} durationInFrames={170} fps={FPS} width={540} height={756} />
    {DEMOS.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={DEMO_FRAMES} fps={FPS} width={W} height={H} />)}
    {SCENES.map((s) => <Composition key={s.id} id={s.id} component={s.C} durationInFrames={s.dur} fps={FPS} width={W} height={H} />)}
  </>
);
