"""Offline factual references from exact institution P625s, explicit overrides and CC BY GeoNames."""
import json
import math
import os
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent.parent
catalog = json.loads((ROOT / 'src/data/universities.json').read_text(encoding='utf-8'))
facts = json.loads((ROOT / 'scripts/data/university-visual-facts.json').read_text(encoding='utf-8'))
review = json.loads((ROOT / 'scripts/data/sailing-location-review.json').read_text(encoding='utf-8'))
references = json.loads((ROOT / 'scripts/data/sailing-city-reference.json').read_text(encoding='utf-8'))
cache = max((Path(os.environ['LOCALAPPDATA']) / 'Temp' / 'opencode').glob('flamescion-geography-*'), key=lambda p: p.stat().st_mtime)
with zipfile.ZipFile(cache / 'cities5000.zip') as archive:
    cities = [line.split('\t') for line in archive.read('cities5000.txt').decode('utf-8').splitlines()]
country_codes = dict(zip('ARE AUS AUT CAN CHE CHN DEU DNK ESP FIN FRA GBR HKG ITA JPN KOR MAC MYS NLD NZL QAT RUS SGP SWE THA USA'.split(), 'AE AU AT CA CH CN DE DK ES FI FR GB HK IT JP KR MO MY NL NZ QA RU SG SE TH US'.split()))

def distance(lat, lon, target):
    a, b = math.radians(lat), math.radians(float(target[4]))
    c = math.sin((a-b)/2)**2 + math.cos(a)*math.cos(b)*math.sin(math.radians(lon-float(target[5]))/2)**2
    return math.asin(math.sqrt(min(1, c))) * 12742.0176

records = []
audit = []
for university in catalog:
    uid = university['id']
    if uid in review['unavailable']:
        continue
    override = review['overrides'].get(uid)
    if override:
        if override.get('geonames'):
            ref = next(r for r in references if r['geonames'] == override['geonames'])
            lat, lon, source = ref['latitude'], ref['longitude'], ref['source']
        else:
            lat, lon, source = override['latitude'], override['longitude'], override['source']
        granularity = override['granularity']
    else:
        row = next(r for r in facts['rows'] if r['id'] == uid and r['wikidata'] == university['wikidata'])
        coordinates = [c for c in row['coordinates'] if c['globe'] == 'http://www.wikidata.org/entity/Q2']
        if not coordinates:
            raise ValueError('Missing coordinate review: ' + uid)
        lat, lon = coordinates[0]['latitude'], coordinates[0]['longitude']
        source = 'https://www.wikidata.org/wiki/' + university['wikidata']
        granularity = 'reference'
    if not math.isfinite(lat) or not math.isfinite(lon) or abs(lat) > 90 or abs(lon) > 180:
        raise ValueError('Invalid coordinate: ' + uid)
    nearby = min((c for c in cities if c[8] == country_codes[university['country']]), key=lambda c: distance(lat, lon, c))
    km = distance(lat, lon, nearby)
    if km > 150:
        raise ValueError('Coordinate far from institution destination: ' + uid)
    records.append({'id': uid, 'latitude': round(lat, 6), 'longitude': round(lon, 6), 'place': nearby[1], 'source': source, 'granularity': granularity})
    audit.append({'id': uid, 'source': source, 'geonames': nearby[0], 'nearestPlace': nearby[1], 'distanceKm': round(km, 3), 'granularity': granularity, **({'identitySource': override['identitySource'], 'note': override['note']} if override else {})})

assert len(records) + len(review['unavailable']) == len(catalog)
assert len({r['id'] for r in records}) == len(records)
(ROOT / 'src/data/sailingLocations.json').write_text(json.dumps({'version': 1, 'records': records, 'unavailable': list(review['unavailable'])}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
(ROOT / 'scripts/data/sailing-location-sources.json').write_text(json.dumps({'policy': review['policy'], 'records': audit, 'unavailable': review['unavailable']}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'locations': len(records), 'cityReferences': sum(r['granularity'] == 'city' for r in records), 'unavailable': list(review['unavailable'])}))
