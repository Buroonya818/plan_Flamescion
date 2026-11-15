"""Normalize only the explicitly reviewed 2.6 additions; never modify source artwork."""
import hashlib
import io
import json
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
read = lambda path: json.loads((root / path).read_text(encoding='utf-8'))
review260 = read('scripts/data/university-branding260-review.json')
assert review260['status'] == 'accepted-six-only' and len(review260['accepted']) == 6
staged = read('scripts/data/university-branding260-staged.json')['records']
downloads = read('scripts/data/university-branding-downloads.json')
review = read('scripts/data/university-branding-review.json')
themes = {row['id']: row for row in read('src/data/universityThemes.json')['records']}
accepted = []
for source in staged:
    identity = source['id']
    if identity not in review260['accepted']:
        continue
    image = Image.open(root / source['staged']).convert('RGBA')
    image.thumbnail((192, 192), Image.Resampling.LANCZOS)
    buffer = io.BytesIO(); image.save(buffer, format='PNG', optimize=True); png = buffer.getvalue()
    path = f'/university-logos/{identity}.png'; target = root / f'public{path}'
    if target.exists():
        assert target.read_bytes() == png, f'Do not overwrite different pre-existing artwork: {target}'
    else:
        target.write_bytes(png)
    artist, credit = source['artist'], source['credit']
    if identity == 'gbr-londonschoolofhygieneandtropicalmedicinelshtm':
        artist = 'Allan Gairdner Wyon (original school seal); Russell Sewell Design Associates (graphic credited by source)'
    accent = themes[identity]['accent']
    background = '#' + ''.join(f'{round(int(accent[i:i+2], 16) * .1 + 255 * .9):02x}' for i in (1, 3, 5))
    record = dict(id=identity, nameEn=source['nameEn'], path=path, width=image.width, height=image.height,
                  accent=accent, background=background,
                  monochrome=all(r == g == b for r,g,b,a in getattr(image, 'get_flattened_data', image.getdata)() if a),
                  bytes=len(png), sha256=hashlib.sha256(png).hexdigest(), source=source['commonsUrl'],
                  sourceFile=source['title'], originalUrl=source['originalUrl'], license=source['license'],
                  licenseUrl=source['licenseUrl'], artist=artist, credit=credit, restrictions=source['restrictions'],
                  modifications='Resized and rasterized to PNG; artwork and colors not redrawn.',
                  collectedAt=datetime.now(timezone.utc).isoformat(), reviewedAt=review260['reviewedAt'])
    downloads['records'] = [row for row in downloads['records'] if row['id'] != identity] + [record]
    review['preferred'][identity] = source['title'].removeprefix('File:')
    if identity in review['excluded']:
        review.setdefault('retiredExclusions', {})[identity] = review['excluded'].pop(identity)
    accepted.append(identity)
review['reviewedAt'] = review260['reviewedAt']
review['release260Review'] = {'path': 'scripts/data/university-branding260-review.json', 'added': accepted}
for path, value in [('scripts/data/university-branding-downloads.json', downloads), ('scripts/data/university-branding-review.json', review)]:
    (root / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'accepted': accepted, 'newImages': len(accepted)}, ensure_ascii=False))
