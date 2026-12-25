# OFFICIAL SOURCES · Windows + R Part 8 (commands 56-60) · read 2026-12-25
No real Windows PC was available (cloud Linux container), so no command could be run here. Facts below come from Microsoft documentation only; screens in the video are original drawings labelled as illustrations.

| # | Command | Fact used in the video | Source |
|---|---|---|---|
| 56 | `cmd /k powercfg /batteryreport` | "Running powercfg /batteryreport generates an HTML report file in the current path" (the report describes battery usage characteristics over the lifetime of the system) | https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options (/batteryreport) |
| 56 | Design / full-charge estimate | Estimate = Full Charge Capacity ÷ Design Capacity × 100. The numbers on screen (50,000 / 41,000 mWh, 82%, cycle count 212) are EXAMPLE values labelled as such. Cycle Count appears only on PCs that report it. | arithmetic; labelled example |
| 57 | `cmd /k netstat -abno` | `-a` all connections and listening ports; `-b` the executable involved in each connection ("will fail unless you have sufficient permissions"); `-n` numeric addresses; `-o` process ID (PID) | https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat |
| 57 | Ctrl + Shift + Enter | Standard Windows shortcut that runs a Run-dialog command as administrator (Windows then asks permission). Not stated on the netstat page; confirm on a PC. | to verify on a real PC |
| 58 | `ms-settings:clipboard` | Official Settings URI list: Clipboard = `ms-settings:clipboard` | https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings |
| 58 | Win + V, turn on | "To turn your clipboard on for the first time, select Windows logo key + V, and then select Turn on." | https://support.microsoft.com/en-us/windows/apps/using-the-clipboard · https://www.microsoft.com/en-us/windows/tips/clipboard-history |
| 59 | `dccw` | Opens the built-in Display Color Calibration wizard (gamma, brightness, contrast, color balance). Microsoft documents the wizard via Control Panel > Color Management > Advanced > Calibrate display; `dccw` as a Run command is the commonly documented shortcut and must be confirmed on a PC. | https://www.microsoft.com/en-us/windows/learning-center/how-to-color-calibrate-your-monitor |
| 60 | `ms-settings:appsfeatures` | Official Settings URI list: Apps & Features = `ms-settings:appsfeatures` (Windows 11 shows it as Installed apps; Windows 10 as Apps & features) | https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings |

## Claims deliberately avoided
- No claim that an unfamiliar connection or program means hacking or malware ("not automatically a threat"; "unfamiliar doesn't mean dangerous").
- No battery-health verdicts or thresholds; the percentage is an estimate from two numbers.
- No promise that a calibration fixes a hardware fault; the wizard can be cancelled and nothing is changed.
- Nothing is reset, restarted, uninstalled or switched off.
