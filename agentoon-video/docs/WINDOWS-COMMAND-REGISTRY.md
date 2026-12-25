# Windows + R command registry (persistent)
One row per command used in an Agentoon.ai Windows tutorial. Check this list before writing a new part so no command repeats. Status: PREVIEW = shown as a labelled illustration; REAL = recorded on a Windows PC.
Part numbering follows the 2026 series (Part 6 = 46-50, Part 7 = 51-55, Part 8 = 56-60). Older parts used a different numbering (episodes 06, 09, 17, 26); only commands that could be read from the repo are listed. Earlier commands marked "see episode" were not extracted.

| # | Command | What it opens | Episode | Status |
|---|---|---|---|---|
| 27 | `powercfg.cpl` | Power Options | 06 (old Part 3) | PREVIEW |
| 28 | `perfmon /rel` | Reliability Monitor | 06 | PREVIEW |
| 29 | `rstrui.exe` | System Restore wizard | 06 | PREVIEW |
| 30 | `mdsched.exe` | Memory Diagnostic | 06 | PREVIEW |
| 41 | `taskschd.msc` | Task Scheduler | 26 | PREVIEW |
| 42 | `shrpubw` | Create A Shared Folder wizard | 26 | PREVIEW |
| 43 | `SystemPropertiesRemote` | Remote settings | 26 | PREVIEW |
| 44 | `ms-settings:signinoptions` | Sign-in options | 26 | PREVIEW |
| 45 | `ms-settings:windowsupdate-history` | Update history | 26 | PREVIEW |
| 46 | `shell:startup` | Startup folder | 33 (Part 6) | PREVIEW |
| 47-49 | see episode 33 | | 33 | PREVIEW |
| 48 | `ms-settings:storagesense` | Storage | 33 | PREVIEW |
| 50 | `ms-settings:network-status` | Network status | 33 | PREVIEW |
| 51 | `ms-settings:recovery` | Recovery options | 45 (Part 7) | PREVIEW |
| 52 | `cmd /k ipconfig /flushdns` | Clear DNS cache | 45 | PREVIEW |
| 53 | `shell:recent` | Recent files | 45 | PREVIEW |
| 54 | `ms-settings:windowsdefender` | Windows Security | 45 | PREVIEW |
| 55 | `charmap` | Character Map | 45 | PREVIEW |
| 56 | `cmd /k powercfg /batteryreport` | Writes battery-report.html (current folder) | 59 (Part 8) | PREVIEW |
| 57 | `cmd /k netstat -abno` (Ctrl+Shift+Enter) | Connections, PIDs, executables (needs administrator for -b) | 59 | PREVIEW |
| 58 | `ms-settings:clipboard` | Clipboard history settings (then Win+V) | 59 | PREVIEW |
| 59 | `dccw` | Display Color Calibration wizard | 59 | PREVIEW |
| 60 | `ms-settings:appsfeatures` | Installed apps | 59 | PREVIEW |

Duplicate check for 56-60 against every command above and in episodes 06, 09, 17, 26, 33, 45: none repeat (`powercfg.cpl` in 27 is the Power Options window, not `powercfg /batteryreport`).
