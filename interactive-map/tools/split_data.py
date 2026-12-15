"""Split the prototype's data.json into map geometry (data/map.json) and stand-in
landmark content (stand-in/landmarks.json).

Geometry stays in code. Landmark text and images will come from Sanity; until then
the stand-in file plays that part. Both are joined by a landmark key (a slug of the name).

    python3 tools/split_data.py path/to/data.json
"""
import json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = json.load(open(sys.argv[1]))

def key(name):
    s = name.lower().replace('é', 'e').replace('&', 'and')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

CONTENT = ('name', 'kind', 'lead', 'facts', 'body', 'imgs', 'src', 'page')
zones, features, landmarks = [], [], []
for kind, items, out in (('zone', src['zones'], zones), ('feature', src.get('features', []), features)):
    for it in items:
        k = key(it['name'])
        out.append({'key': k, **{a: b for a, b in it.items() if a not in CONTENT}})
        landmarks.append({
            'key': k,
            'name': it['name'],
            'type': kind,
            'status': (it.get('kind') or '').lower() or None,
            'summary': it.get('lead', ''),
            'facts': [{'value': v, 'label': l} for v, l in it.get('facts', [])],
            'body': it.get('body', []),
            'images': it.get('imgs', []),
            'source': it.get('src', ''),
        })

geo = {k: v for k, v in src.items() if k not in ('zones', 'features', 'hot')}
geo['zones'], geo['features'] = zones, features
json.dump(geo, open(root / 'data/map.json', 'w'), separators=(',', ':'))
json.dump(landmarks, open(root / 'stand-in/landmarks.json', 'w'), indent=1, ensure_ascii=False)
print(len(zones), 'zones,', len(features), 'features ->', [l['key'] for l in landmarks])
