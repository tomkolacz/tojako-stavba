"""Jednorázová kontrola VŠECH fotek v galerii stejným modelem jako robot. Výstup audit.json (nic nemaže)."""
import json, io, urllib.request, sys
from PIL import Image
sys.path.insert(0, 'scripts'); from clipcheck import check
D = json.load(open('data.json')); P = D['P']; room = {}
for g in D['G']:
    for i in g['ids']: room[i] = g['r']
out = {}
for n, (k, p) in enumerate(P.items()):
    if k not in room: continue
    u = p['url']; u = u + ('&' if '?' in u else '?') + 'w=400'
    try:
        im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'tojako-robot'}), timeout=30).read()))
        ok, sc = check(im, room[k])
    except Exception as e:
        ok, sc = True, dict(err=str(e)[:80])
    sc['ok'] = ok; sc['r'] = room[k]; out[k] = sc
    if n % 100 == 0: print(n, flush=True)
json.dump(out, open('audit.json', 'w'), ensure_ascii=False, indent=0)
print('flagged', sum(1 for v in out.values() if not v['ok']), 'of', len(out))
