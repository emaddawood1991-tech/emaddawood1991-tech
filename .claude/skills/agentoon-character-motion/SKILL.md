---
name: agentoon-character-motion
description: >-
  Agentoon.ai character animation reference: the original Agentoon robot rig (Robot2 + pose2 gestures, walk, lip), the Dawoud 2D presenter rig (states,
  gestures, text-derived visemes), the Style 3 articulated arms for cube handling, and the approved orange Claude mascot rules. Use to pick the right rig and
  the verified props. It adds no new character. Type /agentoon-character-motion.
argument-hint: <scene and which character acts>
---

# /agentoon-character-motion

Never redesign or replace a character; never mix styles unless asked.

| Character | Code | How to drive it |
|---|---|---|
| Agentoon robot (original) | `src/fx/RobotRig2.tsx` | `pose2(frame,{speaking:[[a,b]],gestures:[{type:"point"\|"present"\|"explain"\|"invite"\|"both",from,to,hand}],walks,lip,seed})` → `<Robot2 pose width/>`; seated shots: set `legL/legR: 0` |
| Robot arms/cubes (Style 3) | `src/style3/arms.tsx`, `cubes.tsx`, `teacher.tsx` | two-bone IK, grip, 11-step cube sequence; timeline from `scripts/make_ep38*_data.py` |
| Dawoud (Style 4, approved 2026-12-11) | `src/style4/dawoud/DawoudRig.tsx`, `dawoudPose.ts`, `visemes.ts` | `dawoudState(state,frame,{env,look,gesture,gT})` → `<Dawoud p view/>`; gestures `point, openPalm, explain, pinch, presentChart, ...`; mouth from text visemes gated by the voice envelope |
| Claude mascot | `agentoon-video/assets/claude-mascot/` | blocky terracotta body, two square eyes, four short legs; label "Agentoon.ai animated interpretation, not an official Anthropic production" |

## Rules
- Gestures are anchored to narrated words (frame of the word), not random loops; hands never pass through objects; seated shots show the upper body only.
- Lip-sync needs the real voice envelope; without audio (showcase tests) say "no voice".
- Dawoud is always "Dawoud". Robot voice = ElevenLabs Adam only (never silently replaced; Kokoro stand-ins are disclosed).
- Verified rendering: Showcase4 Style 1 (robot present/explain), Style 4 (Dawoud talking/pointing + robot).

## Verify before you claim it
- Render stills of the gesture, a silent frame and a speaking frame; confirm the mouth differs and the hands are not in the face or objects.
- Check the arm never stretches (IK `clamped` flag for Style 3) and feet do not float or slide.
- Check names: Dawoud in all labels and dialogue; the robot addresses him as Dawoud.
- Report which voices are real (ElevenLabs Adam) and which are disclosed stand-ins.

## Which rig for which style (permanent)
- Style 1 (Blender office): robot (seated, upper body) + approved orange Claude mascot; plates in `public/ep34/plates_fix`, robot placement per plate in `src/ep43/Ep43.tsx` (`PL`).
- Style 2 (tech tutorials, no office): robot only unless the topic is Claude; Claude uses the mascot above.
- Style 3 (Creator Growth Academy): robot only, articulated arms, physical cubes; no Claude, no human.
- Style 4 (Dawoud & Agentoon): Dawoud 2D + robot; they look at each other, turn to camera for key points only.
