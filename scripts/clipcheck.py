"""Kontrola obsahu fotky bez placené AI: open-source model CLIP (běží zdarma v GitHub Actions).
check(img, room) -> (ok, info). Fotka projde, jen když model pozná, že ukazuje danou místnost / dům,
a ne ruinu, kresbu, hračku, člověka, notebook, letecký pohled, tropickou vilu apod."""
import os
from PIL import Image, ImageStat
POS = {
 'koupelna': ['a photo of a modern bathroom interior', 'a photo of a bathroom with a shower or bathtub'],
 'kuchyne': ['a photo of a modern kitchen interior', 'a photo of a kitchen with cabinets and countertop'],
 'obyvak': ['a photo of a modern living room interior', 'a photo of a living room with a sofa'],
 'loznice': ['a photo of a modern bedroom interior', 'a photo of a bedroom with a bed'],
 'jidelna': ['a photo of a dining room interior', 'a photo of a dining table with chairs in a home'],
 'detsky': ['a photo of a children\'s room interior', 'a photo of a nursery with a crib'],
 'podkrovi': ['a photo of an attic room interior with a sloped ceiling', 'a photo of a loft bedroom under the roof'],
 'ostatni': ['a photo of a home office interior', 'a photo of a hallway or entryway interior', 'a photo of a walk-in closet', 'a photo of a laundry room', 'a photo of a staircase in a home'],
 'dum': ['a photo of a modern family house exterior', 'a photo of a new family home with a garden'],
 'drevostavba': ['a photo of a modern wooden house exterior', 'a photo of a new timber frame family house'],
}
NEG = ['a photo of an abandoned ruined house', 'a photo of a derelict decaying building', 'a black and white photo',
 'a painting', 'a drawing or sketch', 'a photo of toy houses or a miniature model', 'an aerial drone photo of a neighborhood',
 'a close-up photo of a laptop on a desk', 'a close-up photo of an object', 'a photo of a person', 'a photo of a child',
 'a photo of a tropical villa with palm trees', 'a photo of an american suburban house', 'a photo of a big modern mansion in india',
 'a photo of a construction site', 'a close-up photo of a wall texture', 'a photo of a church', 'a photo of a hotel lobby',
 'a photo of a shop or restaurant', 'a photo of an office building', 'a photo of a barn or shed', 'a photo of an empty white wall',
 'a photo of a dark gloomy room', 'a close-up of a building facade detail', 'a photo of a mediterranean villa', 'a photo of a luxury villa on a hillside', 'a photo of an apartment block', 'a photo of a log cabin', 'a close-up of wooden cladding', 'a photo of a roof detail against the sky', 'a photo of a desert house with cactus', 'a close-up photo of children toys', 'a photo of clothes hanging on a wall', 'a photo of a large american house with a garage and driveway', 'a photo of an old historic townhouse', 'a photo of a row of old houses', 'a close-up photo of a desk with a laptop and plants', 'a photo of a ceiling', 'an abstract architectural detail', 'a photo of skylights seen from below', 'a photo of an empty unfurnished room', 'a photo of a hunting lodge with animal trophies', 'a photo of an american log cabin interior', 'a photo of a landscape without a house', 'a photo of a castle or historic building']
_M = None
def _load():
    global _M
    if _M is None:
        import torch, open_clip
        m, _, pre = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
        tok = open_clip.get_tokenizer('ViT-B-32'); m.eval()
        allp = [p for v in POS.values() for p in v] + NEG
        with torch.no_grad():
            t = m.encode_text(tok(allp)); t = t / t.norm(dim=-1, keepdim=True)
        _M = (torch, m, pre, allp, t)
    return _M
def gray(img):
    """průměrná sytost 0-255; černobílé fotky mají < 3 (bílé interiéry ~6+)"""
    return ImageStat.Stat(img.convert('RGB').convert('HSV')).mean[1]
def scores(img, room):
    torch, m, pre, allp, t = _load()
    with torch.no_grad():
        f = m.encode_image(pre(img.convert('RGB')).unsqueeze(0)); f = f / f.norm(dim=-1, keepdim=True)
        pr = (100 * f @ t.T).softmax(dim=-1)[0].tolist()
    d = dict(zip(allp, pr))
    pos = sum(d[p] for p in POS[room])
    neg = sum(d[p] for p in NEG)
    top = max(d, key=d.get)
    best = max(POS, key=lambda r: sum(d[p] for p in POS[r]))
    return dict(pos=round(pos, 3), neg=round(neg, 3), top=top, topp=round(d[top], 3), best=best)
NEG_MAX = float(os.environ.get('CLIP_NEG_MAX', '0.4'))
def check(img, room):
    s = gray(img)
    if s < 3: return False, dict(why='cernobila', sat=round(s, 1))
    sc = scores(img, room); sc['sat'] = round(s, 1)
    # junk (ruina, kresba, hracka, clovek, notebook, vila s palmami...) = vysoka suma negativnich popisku;
    # interier vs. exterier se musi shodovat (mistnost uvnitr interieru se splest muze, kuchyne s jidelnou je OK)
    ext = room in ('dum', 'drevostavba'); bext = sc['best'] in ('dum', 'drevostavba')
    ok = sc['neg'] < NEG_MAX and ext == bext
    if room == 'podkrovi' and sc['best'] != 'podkrovi': ok = False  # podkroví musí být opravdu pod střechou
    if not ok: sc['why'] = 'clip'
    return ok, sc
