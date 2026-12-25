# MUST RECORD · Windows + R Part 8 (commands 56-60) · status PREVIEW
Record on a Windows 11 laptop that has a battery. Hide the user name, computer name, Wi-Fi name, IP addresses and file names. Helper script: `episodes/26-windows-run-part9/scripts/record_windows.ps1`. Note the Windows build in data/QC-REPORT.md.

| # | Command | Record |
|---|---|---|
| hook | battery report | Open the generated battery-report.html; zoom on DESIGN CAPACITY and FULL CHARGE CAPACITY (real numbers) |
| 56 | `cmd /k powercfg /batteryreport` | Win+R, type, Enter; show the real "Battery life report saved to file path ..." line (blur user name); open the file from that path; zoom Design Capacity, Full Charge Capacity, Cycle Count (if present), Battery capacity history. Compute % from the real values and write it in data/QC-REPORT.md. No battery (desktop PC) = report error: use a laptop |
| 57 | `cmd /k netstat -abno` | Win+R, type, Ctrl+Shift+Enter, answer the permission prompt with Yes; show the real table; blur Local/Foreign addresses; zoom Proto, State, PID and the [program.exe] lines. If you skip admin, record the "requires elevation" message instead |
| 58 | `ms-settings:clipboard` | Win+R, type, Enter; show Clipboard history ON; copy three demo text lines (e.g. "Demo text 1/2/3") and press Win+V to show them; never copy passwords |
| 59 | `dccw` | Win+R, type, Enter; step through Gamma, Brightness, Contrast, Color balance; press Cancel at the end (do not finish, nothing is saved) |
| 60 | `ms-settings:appsfeatures` | Win+R, type, Enter; type a search term; open the "..." menu on one app and show Uninstall WITHOUT clicking it |
| all | keyboard | Macro shot of the physical laptop keyboard: finger on the Windows key, another on R |
