"""Offline-only CPT import. Never executes document content or follows its links.

Usage: uv run --no-project --no-config --offline --python 3.12 python scripts/import-cpt-document.py [cpt1031.docx]
Only explicit current-USA identity matches are exported. Document ranks are ignored.
"""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile

path = Path(sys.argv[1] if len(sys.argv) > 1 else "cpt1031.docx")
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
with ZipFile(path) as archive:
    root = ET.fromstring(archive.read("word/document.xml"))
paragraphs = ["".join(t.text or "" for t in p.findall(".//w:t", ns)).strip()
              for p in root.findall(".//w:body/w:p", ns)]
statuses = {"无变化": "normal", "审查加强": "review", "暂停/收紧": "suspend"}
headings = {"一、无变化/维持现行政策": "normal", "二、审核加强/内部复核": "review", "三、暂停/收紧审批": "suspend"}
records = {}
section = None
for index, text in enumerate(paragraphs):
    if text in headings:
        section = headings[text]
    if text not in statuses:
        continue
    # The preceding English institution name identifies a row. The rank two
    # paragraphs before it is intentionally neither parsed nor exported.
    name = paragraphs[index - 1]
    if section != statuses[text] or not name or not name.isascii() or name in records:
        raise ValueError(f"Invalid, misplaced or duplicate CPT institution at paragraph {index + 1}")
    records[name] = {"nameEn": name, "status": statuses[text], "documentStatus": text, "sourceParagraph": index + 1}
if len(records) != 335 or Counter(r["status"] for r in records.values()) != {"normal": 177, "review": 20, "suspend": 138}:
    raise ValueError("Unexpected document structure or incomplete CPT snapshot; review rather than silently import")
universities = json.loads(Path("src/data/universities.json").read_text(encoding="utf-8"))
mapping = json.loads(Path("scripts/data/university-cpt-mapping.json").read_text(encoding="utf-8"))["matches"]
usa = [u for u in universities if u["country"] == "USA"]
matched = []
uncovered = []
for u in usa:
    name = mapping.get(u["id"])
    if name:
        if name not in records:
            raise ValueError(f"Previously reviewed identity absent from document: {u['id']}")
        matched.append({"id": u["id"], **records[name]})
    else:
        uncovered.append(u["id"])
snapshot = {
    "sourceType": "user-document", "source": path.name,
    "sha256": sha256(path.read_bytes()).hexdigest(), "importedAt": "2026-10-31",
    "sourceUpdated": None, "method": "User-supplied document only; no external CPT verification; all document rankings ignored.",
    "sourceRecords": len(records), "sourceCounts": dict(Counter(r["status"] for r in records.values())),
    "records": matched, "uncovered": uncovered,
}
Path("scripts/data/cpt-document-reference.json").write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"matched": len(matched), "uncovered": len(uncovered), "matchedCounts": dict(Counter(r["status"] for r in matched))}))
