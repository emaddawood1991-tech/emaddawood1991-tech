# MUST RECORD — Windows + R Part 6 (commands 46–50)
Status: PREVIEW. No Windows PC was available, so every Windows window in the video is a labelled ORIGINAL ILLUSTRATION. Replace with genuine recordings (Windows 11) before FINAL.

Rules: do not change any setting, delete/modify any file, or click cleanup/Apply/OK-with-changes. Hide Wi-Fi name, IP/MAC, username, email, file paths showing the user name. Time-compress only the perfmon wait (label it).

| # | Run command | Record |
|---|---|---|
| 46 | `shell:startup` | Win+R, type, Enter → Startup folder opens; zoom on shortcut list / address bar |
| 47 | `perfmon /report` | Win+R, type, Enter → Resource and Performance Monitor "Collecting data" (~60 s, time-compress) → completed System Diagnostics Report; scroll sections (blur computer name) |
| 48 | `ms-settings:storagesense` | Settings → Storage usage bar and category list; do not open Cleanup recommendations actions |
| 49 | `SystemPropertiesPerformance` | Performance Options → Visual Effects tab; close with Cancel |
| 50 | `ms-settings:network-status` | Network status page; blur network name/IP; show Network troubleshooter entry only |

Also record: physical laptop + keyboard close-up (Win key, R key) for the hook, and verify each command on the target Windows build; note the Windows version in data/QC-REPORT.md.
Use `scripts/record_windows.ps1` from episode 26 (agentoon-video/episodes/26-windows-run-part9/scripts) as the recording helper.
