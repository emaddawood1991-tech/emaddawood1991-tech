# OFFICIAL SOURCES & REAL ASSETS (Windows + R Part 7, commands 51-55; checked 2026-12-11)

| # | Run command | Verified against | Result |
|---|---|---|---|
| 51 | `ms-settings:recovery` | Microsoft Learn "Launch Windows Settings" URI table: Recovery = ms-settings:recovery  https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings | VERIFIED (URI exists) |
| 52 | `cmd /k ipconfig /flushdns` | Microsoft Learn ipconfig reference: /flushdns "Flushes and resets the contents of the DNS client resolver cache ... during DNS troubleshooting"  https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig . `cmd /k` runs the command and keeps the window open. | VERIFIED (flag + purpose). Elevation: the doc gives no elevation note; the video only says "if Windows asks for elevation, run as administrator". |
| 53 | `shell:recent` | Windows shell folder alias for the Recent Items folder (shortcuts to recent files). | NOT re-checked on a live PC (no Windows available) |
| 54 | `ms-settings:windowsdefender` | Microsoft Learn URI table: Windows Security = ms-settings:windowsdefender | VERIFIED (URI exists) |
| 55 | `charmap` | Character Map (charmap.exe) is the built-in Windows tool for copying special characters. | NOT re-checked on a live PC |

Registry check: commands 51-55 do not appear in documented episodes 05/06/09/17/26/33 (Part 6 covered 46-50).

## Testing on genuine Windows 11 (BLOCKER)
Done in a Linux cloud container: NO Windows 11 PC was available, so none of the five commands were run on Windows by me. Every Windows window in the video is an ORIGINAL ILLUSTRATION labelled "ILLUSTRATION - NOT A REAL WINDOWS RECORDING". The ipconfig text shown is the standard documented message wording and is labelled "typical message - your PC's wording may differ".

## Assets
- No Microsoft logos or screenshots used. Robot = original Agentoon rig (src/fx/RobotRig2.tsx). Keyboard/laptop = original CSS-3D graphics (no Blender laptop model exists in the repo).
