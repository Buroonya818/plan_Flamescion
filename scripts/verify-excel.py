"""Offline verification; run using uv-managed Python 3.12, no third-party packages."""
from ast import literal_eval
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import re

root = Path(__file__).resolve().parents[1]
ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
source = (root / "src/data/programs.ts").read_text(encoding="utf-8")
rows = literal_eval("[" + source.split("= [", 1)[1].split("\n]", 1)[0] + "]")
plan = (root / "docs/archive/PLAN-through-1.2.md").read_text(encoding="utf-8")
program_section = plan.split("## 二、", 1)[1].split("### Excel 基础指标清单", 1)[0]
links = re.findall(r"https?://[^\s*]+", program_section)
priority_text, difficulty_text = source.split("export const PRIORITY_COLORS:", 1)[1].split("export const DIFFICULTY_COLORS:", 1)
priority_colors = dict(re.findall(r"\b([A-E]): '(#[0-9A-F]{6}|transparent)'", priority_text))
difficulty_colors = dict(re.findall(r"\b([A-D]\d*): '(#[0-9A-F]{6})'", difficulty_text))

with ZipFile(root / "programs.xlsx") as z:
    strings = ["".join(t.text or "" for t in si.findall(".//m:t", ns))
               for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", ns)]
    sheet = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
    styles = ET.fromstring(z.read("xl/styles.xml"))
    xfs, fills = styles.find("m:cellXfs", ns), styles.find("m:fills", ns)
    records = []
    for row in sheet.findall("m:sheetData/m:row", ns)[1:]:
        values, colors = {}, {}
        for cell in row.findall("m:c", ns):
            value = cell.find("m:v", ns)
            if value is None:
                continue
            column = re.match(r"[A-Z]+", cell.get("r"))[0]
            values[column] = strings[int(value.text)] if cell.get("t") == "s" else value.text
            fill = fills[int(xfs[int(cell.get("s", "0"))].get("fillId", "0"))]
            fg = fill.find("m:patternFill/m:fgColor", ns)
            colors[column] = "#" + fg.get("rgb")[-6:] if fg is not None and fg.get("rgb") else "transparent"
        if "A" in values:
            records.append((values, colors))

assert len(rows) == len(records) == len(links) and len(rows) > 0, "Seed, Excel and plan record/link counts must match"
for serial, (actual, (expected, colors)) in enumerate(zip(rows, records), 1):
    assert int(expected["A"]) == serial, (serial, "original serial")
    assert actual[:5] == [expected[k] for k in ["B", "F", "E", "C", "D"]], (serial, "seed metadata")
    assert actual[5] == links[serial - 1], (serial, "official link")
    if expected.get("G"):
        assert actual[5] == expected["G"], (serial, "Excel official link")
    assert priority_colors[actual[3]] == colors["C"], (serial, "priority color")
    code = re.match(r"[A-Z]+\d*", actual[4])[0]
    if code == "D":
        code = "D1"  # User-authorized 1.10.0 label/code migration, original Excel and fill preserved.
    assert difficulty_colors[code] == colors["D"], (serial, "difficulty color")

print(f"PASS: all {len(rows)} original serials, school codes, Chinese/English names, priorities, difficulties and links match.")
print("PASS: every priority/difficulty fill matches Excel, including unfilled priority E.")
