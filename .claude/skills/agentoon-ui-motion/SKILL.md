---
name: agentoon-ui-motion
description: >-
  Agentoon.ai software-demo motion: browser windows with a self-typing URL, terminal windows with character-by-character typing, cursor glide and click
  ripples, file-tree builds, before/after wipes, text scanning that flags phrases, and a perspective screen insert that expands the monitor to full width.
  Use for tutorials about real tools. Type /agentoon-ui-motion.
argument-hint: <tool or website to demonstrate>
---

# /agentoon-ui-motion

Code: `agentoon-video/remotion-fx/src/lib4/ui.tsx` and `typography.tsx`; screen insert: `src/ep31/screens.tsx` (`ScreenSurface`, `lerpQ`). Demo: Showcase4 Style 1 and Style 2.

| Component | Key props | Behaviour |
|---|---|---|
| `BrowserWindow` | `url,typeStart,cps,w,h,label` | chrome + URL typed per frame; children = page area |
| `TerminalType` | `lines[{text,at,cps,prompt,color}]` | typed lines, blinking cursor; output lines use `prompt=""` |
| `CursorClick` | `keys[{x,y,t,click}]` | eased glide, click ripple |
| `FileTree` | `items[{depth,name,at,file,hot}]` | items slide in at `at` |
| `BeforeAfter` | `before,after,w,h,start,dur,labels` | wipe with a handle; label flips |
| `TextScan` | `parts[{t,flag}],start,each` | flagged phrases highlighted one after another |
| `StrikeThrough` / `MaskReveal` / `TechniqueChip` | see `typography.tsx` | rejected word, masked line reveal, component label |
| `ScreenSurface` + `lerpQ` | `quad,w,h,glow,on,flat` | homography onto a Blender screen quad; `lerpQ` expands it to a full-width insert |

## Rules
- Real tools need real material: terminal output must be copied from a command that was actually run; recreated browser chrome is labelled "recreated, not a screen recording". Never show keys, codes or emails.
- Insert text must read at phone size: content authored at 1600x900 is shown at about 1020 px wide, so use ≥ 36 px type.
- Keep chips/captions off code and UI (bottom band y 1640-1800 is free in Showcase4).

## Verify before you claim it
- Re-run the command whose output you show, and paste the real output into the component.
- Read the frame at 360 px width: text must stay legible and clear of captions.
- Label recreated UI as recreated; label real recordings as recordings.
- Check typing speed (cps 22-30 reads naturally) and that the cursor lands on the narrated item.
