"""Offline, literal DOCX catalogue extraction. Never executes macros or relationships."""
import hashlib
import json
import pathlib
import re
import xml.etree.ElementTree as ET
import zipfile

base = pathlib.Path(__file__).resolve().parents[1]
source = base / '学院与专业大全.docx'
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with zipfile.ZipFile(source) as archive:
    body = ET.fromstring(archive.read('word/document.xml')).find('w:body', ns)
schools = []
for node in body:
    if node.tag.endswith('}p'):
        text = ''.join(t.text or '' for t in node.findall('.//w:t', ns))
        match = re.fullmatch(r'\d+\.\s*(.+)（(.+)）', text.strip())
        if match:
            schools.append({'id': 'school-' + str(len(schools) + 1), 'zh': match[1], 'en': match[2], 'majors': []})
    elif node.tag.endswith('}tbl'):
        for row in node.findall('w:tr', ns)[1:]:
            cells = [''.join(t.text or '' for t in cell.findall('.//w:t', ns)).strip() for cell in row.findall('w:tc', ns)]
            if len(cells) != 2 or not all(cells) or not schools:
                raise ValueError('Invalid catalogue row')
            schools[-1]['majors'].append({'code': cells[1], 'zh': cells[0]})
if len(schools) != 12 or sum(len(s['majors']) for s in schools) != 52:
    raise ValueError('Unexpected catalogue coverage')
for school in schools:
    school['majors'].sort(key=lambda m: m['code'].casefold())
schools.sort(key=lambda s: s['en'].casefold())
output = {'source': source.name, 'sha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'schools': schools}
destination = base / 'data' / 'catalog.json'
destination.parent.mkdir(exist_ok=True)
destination.write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Catalogue: 12 schools / 52 majors; offline extraction complete')
