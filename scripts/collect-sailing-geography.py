"""Development-only vendoring. No accounts, device location or applicant information is used."""
import hashlib
import io
import json
import os
from pathlib import Path
import tempfile
import sys
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent.parent
TEMP = Path(os.environ['LOCALAPPDATA']) / 'Temp' / 'opencode'
CACHE = max(TEMP.glob('flamescion-geography-*'), key=lambda p: p.stat().st_mtime) if '--reuse' in sys.argv else Path(tempfile.mkdtemp(prefix='flamescion-geography-', dir=TEMP))
sources = []

def download(url, name):
    if '--reuse' in sys.argv and (CACHE / name).is_file():
        data = (CACHE / name).read_bytes()
    else:
        request = urllib.request.Request(url, headers={'User-Agent': 'PlanFlamescion/2.4.1 public geography reference'})
        with urllib.request.urlopen(request, timeout=90) as response:
            data = response.read(40 * 1024 * 1024)
    if len(data) >= 40 * 1024 * 1024:
        raise ValueError('Source too large')
    (CACHE / name).write_bytes(data)
    sources.append({'url': url, 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
    return data

admin = download('https://download.geonames.org/export/dump/admin1CodesASCII.txt', 'admin1.txt').decode('utf-8')
admin2 = download('https://download.geonames.org/export/dump/admin2Codes.txt', 'admin2.txt').decode('utf-8')
raw = download('https://download.geonames.org/export/dump/cities5000.zip', 'cities5000.zip')
with zipfile.ZipFile(io.BytesIO(raw)) as archive:
    info = archive.getinfo('cities5000.txt')
    if info.file_size > 100 * 1024 * 1024:
        raise ValueError('Unexpected uncompressed data size')
    cities = archive.read(info).decode('utf-8')

allowed = {'CN', 'HK', 'MO', 'TW', 'SG', 'MY', 'US', 'GB', 'DE', 'FR', 'ES', 'ID', 'IN'}
regions = {parts[0]: parts[1] for line in admin.splitlines() if len(parts := line.split('\t')) >= 4 and parts[0].split('.')[0] in allowed}
regions.update({parts[0]: parts[1] for line in admin2.splitlines() if len(parts := line.split('\t')) >= 4 and parts[0].startswith('TW.')})
regions.update({'SG.all': 'Singapore', 'MO.all': 'Macau'})
records = []
city_references = []
for line in cities.splitlines():
    fields = line.split('\t')
    if len(fields) == 19 and fields[1] in {'Shantou', 'Dubai', 'Iskandar Puteri', 'Nusajaya'}:
        city_references.append({'geonames': fields[0], 'name': fields[1], 'country': fields[8], 'latitude': float(fields[4]), 'longitude': float(fields[5]), 'source': 'https://www.geonames.org/' + fields[0]})
    if len(fields) != 19 or fields[8] not in allowed or fields[6] != 'P':
        continue
    country = fields[8]
    code = country + '.' + (fields[10] or '00')
    # Taiwan's legacy admin1 names are historical; use the current county/municipality level instead.
    if country == 'TW':
        code += '.' + fields[11]
    # City-state/local territory: do not invent missing province assignments from legacy codes.
    if country in {'SG', 'MO'}:
        code = country + '.all'
    # No invented administrative affiliation if the source omits it.
    if code not in regions:
        regions[code] = '—'
    aliases = [s for s in fields[3].split(',') if s and len(s) <= 30 and any('\u3400' <= c <= '\u9fff' for c in s)]
    records.append([fields[0], fields[1], code, round(float(fields[4]), 5), round(float(fields[5]), 5), ','.join(dict.fromkeys(aliases))[:300]])

if len({r[0] for r in records}) != len(records):
    raise ValueError('Duplicate GeoNames IDs')
if {r[2].split('.')[0] for r in records} != allowed:
    raise ValueError('Missing supported departure region')
used = {r[2] for r in records}
output = {'version': 1, 'source': 'https://www.geonames.org/', 'license': 'CC BY 4.0', 'regions': {k: v for k, v in sorted(regions.items()) if k in used}, 'cities': sorted(records, key=lambda r: (r[2], r[1], r[0]))}
(ROOT / 'src/data/sailingCities.json').write_text(json.dumps(output, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')

land_url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson'
land = json.loads(download(land_url, 'land-50m.geojson'))
polygons = []
for feature in land['features']:
    geometry = feature['geometry']
    shapes = [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else []
    for shape in shapes:
        polygons.append([[[round(point[0], 3), round(point[1], 3)] for point in ring] for ring in shape])
(ROOT / 'src/data/sailingLand.json').write_text(json.dumps(polygons, separators=(',', ':')) + '\n', encoding='utf-8')
(ROOT / 'scripts/data/sailing-geography-sources.json').write_text(json.dumps({'sources': sources, 'cities': len(records), 'regions': len(used), 'countries': {country: sum(r[2].startswith(country + '.') for r in records) for country in sorted(allowed)}, 'land': {'polygons': len(polygons), 'source': land_url, 'license': 'Public domain', 'terms': 'https://www.naturalearthdata.com/about/terms-of-use/'}, 'cityTerms': 'https://download.geonames.org/export/dump/readme.txt'}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(ROOT / 'scripts/data/sailing-city-reference.json').write_text(json.dumps(city_references, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'cities': len(records), 'regions': len(used), 'polygons': len(polygons), 'countries': len(allowed)}, ensure_ascii=True))
