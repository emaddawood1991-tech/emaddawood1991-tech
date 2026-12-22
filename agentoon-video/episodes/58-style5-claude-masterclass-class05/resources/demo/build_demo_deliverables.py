#!/usr/bin/env python3
"""Builds the EXAMPLE deliverables (Excel tracker + Word report) from the three demo files with openpyxl and python-docx.
These files are made by this script, NOT by Claude Cowork. They show the kind of result a viewer should check against the sources."""
import csv, re, datetime as dt
from collections import Counter
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from docx import Document
from docx.shared import Pt, Cm, RGBColor
rows = list(csv.DictReader(open("project_tasks.csv")))
notes = open("meeting_notes.txt").read(); brief = open("project_brief.txt").read()
# --- apply what the meeting notes say (each rule traced to a line in meeting_notes.txt) ---
changes = []
for r in rows:
    if r["Task ID"] == "T-04" and "moves to 2027-01-14" in notes:
        changes.append(("T-04", "Due date", r["Due date"], "2027-01-14", "meeting_notes.txt: contact form moves because the payment-provider question is open")); r["Due date"] = "2027-01-14"
if "legal review of the privacy page" in notes:
    rows.append({"Task ID": "T-11", "Task": "Legal review of privacy page", "Owner": "Ahmed", "Due date": "2027-01-20", "Priority": "Medium", "Status": "Not started"})
    changes.append(("T-11", "New task", "", "Added", "meeting_notes.txt: new task, owner Ahmed, due before 2027-01-20 (the notes say 'before', so the date is the latest allowed)"))
missing = []
for r in rows:
    if not r["Owner"]: missing.append((r["Task ID"], r["Task"], "Owner", "No owner in project_tasks.csv; meeting_notes.txt says Sara will ask the studio"))
    if not r["Due date"]: missing.append((r["Task ID"], r["Task"], "Due date", "No due date in project_tasks.csv; meeting_notes.txt says Layla will propose one"))
missing.append(("-", "Total budget", "Amount", "Not stated in project_brief.txt; meeting_notes.txt says Ahmed must confirm it"))
cnt = Counter(r["Status"] for r in rows)
# --- Excel ---
wb = Workbook(); ws = wb.active; ws.title = "Tracker"
hdr = ["Task ID", "Task", "Owner", "Due date", "Priority", "Status", "Flag"]
ws.append(hdr)
fills = {"Done": "C6EFCE", "In progress": "FFEB9C", "Not started": "E7E6E6"}
for r in rows:
    flag = "MISSING OWNER" if not r["Owner"] else "MISSING DATE" if not r["Due date"] else ""
    ws.append([r["Task ID"], r["Task"], r["Owner"] or "-", r["Due date"] or "-", r["Priority"], r["Status"], flag])
th = Side(style="thin", color="BBBBBB")
for c in ws[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F3A5F"); c.alignment = Alignment(horizontal="center")
for row in ws.iter_rows(min_row=2):
    for c in row: c.border = Border(top=th, bottom=th, left=th, right=th)
    row[5].fill = PatternFill("solid", fgColor=fills[row[5].value])
    if row[6].value: row[6].font = Font(bold=True, color="C00000")
for col, w in zip("ABCDEFG", [8, 27, 9, 12, 9, 12, 15]): ws.column_dimensions[col].width = w
for row in ws.iter_rows():
    for c in row: c.font = Font(name="Calibri", size=14, bold=c.font.bold, color=c.font.color)
for r_ in range(1, ws.max_row + 1): ws.row_dimensions[r_].height = 24
ws.freeze_panes = "A2"
ws.sheet_properties.pageSetUpPr.fitToPage = True; ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1
w2 = wb.create_sheet("Missing information"); w2.append(["Item", "What", "Field", "Source note"])
for m in missing: w2.append(list(m))
for c in w2[1]: c.font = Font(bold=True)
for col, w in zip("ABCD", [8, 28, 10, 90]): w2.column_dimensions[col].width = w
w3 = wb.create_sheet("Changes from notes"); w3.append(["Item", "Field", "Before", "After", "Source"])
for m in changes: w3.append(list(m))
for c in w3[1]: c.font = Font(bold=True)
for col, w in zip("ABCDE", [8, 12, 12, 12, 100]): w3.column_dimensions[col].width = w
wb.save("Project_Tracker.xlsx")
# --- Word (one page) ---
d = Document(); s = d.sections[0]; s.top_margin = s.bottom_margin = Cm(1.6); s.left_margin = s.right_margin = Cm(1.9)
st = d.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(10.5)
h = d.add_heading("Harbor Lane Website Relaunch: Progress Report", 0)
p = d.add_paragraph("Prepared from project_tasks.csv, meeting_notes.txt (2026-12-18) and project_brief.txt. Fictional demonstration project."); p.runs[0].italic = True
d.add_heading("Status", 1)
d.add_paragraph(f"{len(rows)} tasks: {cnt['Done']} done, {cnt['In progress']} in progress, {cnt['Not started']} not started. Launch (go live) is planned for 2027-01-30.")
d.add_heading("Key deadlines", 1)
t = d.add_table(rows=1, cols=4); t.style = "Light Grid Accent 1"
for i, x in enumerate(["Task", "Owner", "Due", "Status"]): t.rows[0].cells[i].text = x
for r in sorted([r for r in rows if r["Priority"] == "High" and r["Status"] != "Done"], key=lambda r: r["Due date"] or "9"):
    c = t.add_row().cells; c[0].text = f"{r['Task ID']} {r['Task']}"; c[1].text = r["Owner"] or "-"; c[2].text = r["Due date"] or "-"; c[3].text = r["Status"]
d.add_heading("Changes since the task list", 1)
for m in changes: d.add_paragraph((f"{m[0]}: new task added (owner Ahmed, due 2027-01-20)." if m[1] == "New task" else f"{m[0]}: {m[1].lower()} moved from {m[2]} to {m[3]}."), style="List Bullet")
d.add_heading("Missing information (not invented)", 1)
for m in missing: d.add_paragraph(f"{m[1]}: {m[3]}.", style="List Bullet")
d.add_heading("Next steps", 1)
for x in ["Assign an owner to product photography (T-05).", "Agree an analytics date (T-06).", "Confirm the budget figure with the sponsor."]: d.add_paragraph(x, style="List Bullet")
d.save("Progress_Report.docx")
import json; json.dump({"tasks": len(rows), "done": cnt["Done"], "in_progress": cnt["In progress"], "not_started": cnt["Not started"], "missing": len(missing), "changes": len(changes)}, open("facts.json", "w"))
print(cnt, len(rows), "tasks;", len(missing), "missing;", len(changes), "changes")
