# -*- coding: utf-8 -*-
"""Statické stránky pro Google a AI vyhledávače.

Z data.json (a _prices.json, pokud existuje) vytvoří:
  /inspirace/<slug>/index.html  – každá galerie zvlášť
  /inspirace/index.html         – přehled všech inspirací
  /clanky/<slug>/index.html     – články z content/clanky/*.md s datem <= dnes
  /clanky/index.html            – seznam článků
  sitemap.xml                   – všechny stránky s lastmod
  blok Novinky v index.html     – 3 nejnovější články (mezi <!--NOVINKY--> a <!--/NOVINKY-->)
Spouští robot po každém běhu; lze spustit i ručně: python scripts/pages.py
"""
import datetime as dt
import hashlib
import html
import json
import os
import re
import shutil
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://stavba.tojako.cz'
TEL = '774 152 624'
TELH = 'tel:+420774152624'
GA = 'G-HMTGFLSY3T'
os.chdir(ROOT)

try:
    from zoneinfo import ZoneInfo
    TODAY = dt.datetime.now(ZoneInfo('Europe/Prague')).date()
except Exception:
    TODAY = dt.date.today()
if os.environ.get('PAGES_TODAY'):
    TODAY = dt.date.fromisoformat(os.environ['PAGES_TODAY'])

D = json.load(open('data.json', encoding='utf-8'))
P, G = D['P'], D['G']
PR = json.load(open('_prices.json', encoding='utf-8')) if os.path.exists('_prices.json') else {}
APP = open('app.js', encoding='utf-8').read()
INDEX = open('index.html', encoding='utf-8').read()


def js_obj(name):
    """Načte jednoduchý objekt `const NAME={...}` z app.js (texty a pole textů)."""
    m = re.search(r'const ' + name + r'=(\{.*?\})\n', APP) or re.search(r'const ' + name + r'=(\{[^\n]*?\})(?:;|\n)', APP)
    s = m.group(1)
    s = re.sub(r"([{,])\s*([A-Za-z_]\w*):", r'\1"\2":', s)
    s = s.replace("'", '"')
    return json.loads(s)


R = js_obj('R')
MW = js_obj('MW')
CTAW = js_obj('CTAW')
M = js_obj('M')
S = {}
for k, n, f, mm, lead in re.findall(r"(\w+):\{n:'([^']*)',f:'([^']*)',m:'([^']*)',slug:'[^']*',lead:'([^']*)'", APP):
    S[k] = {'n': n, 'f': f, 'm': mm, 'lead': lead}
LOGO = re.search(r'<svg class="lg".*?</svg>', INDEX, re.S).group(0)

# ------------------------------------------------------------------ pomocné
esc = lambda s: html.escape(str(s), quote=True)


def kc(p):
    if p >= 1e6:
        return ('%.1f' % (round(p / 1e5) / 10)).replace('.', ',') + ' mil. Kč'
    return '{:,}'.format(int(p)).replace(',', ' ') + ' Kč'


def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def fotek(n):
    return '%d %s' % (n, 'fotka' if n == 1 else 'fotky' if n < 5 else 'fotek')


def s_adj(g):
    r = R[g['r']]
    st = S.get(g['s']) or {'f': '', 'm': '', 'n': ''}
    if r[2] == 'f':
        return st['f']
    if r[2] == 'n':
        return re.sub('ý$', 'é', st['m'])
    return st['m']


def old_title(g):
    t = (s_adj(g) + ' ' + R[g['r']][1] + ' ' + MW.get(g['m'], '')).strip()
    return t[:1].upper() + t[1:]


TITLES = json.load(open('titles.json', encoding='utf-8')) if os.path.exists('titles.json') else {}


def title(g):
    t = TITLES.get(g['ids'][0]) if g.get('ids') else None
    if not t:
        return old_title(g)
    return t[:1].upper() + t[1:]


def img(id, w=1200):
    return P[id]['url'] + '&w=%d' % w


def credit(id):
    p = P[id]
    if p.get('src') == 'p':
        a, s = 'https://www.pexels.com/photo/%s/' % p['s'], ('Pexels', 'https://www.pexels.com')
    else:
        a, s = 'https://unsplash.com/@%s?utm_source=tojako_stavba&utm_medium=referral' % p.get('u', ''), ('Unsplash', 'https://unsplash.com/?utm_source=tojako_stavba&utm_medium=referral')
    return 'Foto: <a href="%s" rel="noopener">%s</a> / <a href="%s" rel="noopener">%s</a>' % (esc(a), esc(p.get('n', '')), esc(s[1]), s[0])


def price(g):
    x = PR.get(g['ids'][0]) or {}
    return x.get('p') or g.get('p') or 0, x.get('a') or g.get('a') or 0, x.get('i') or g['g'] + 1


GA_TAG = """<script async src="https://www.googletagmanager.com/gtag/js?id=%s"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var tjS=null;try{tjS=localStorage.getItem('tj_cookies')}catch(e){}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:tjS==='ano'?'granted':'denied'});gtag('js',new Date());gtag('config','%s');</script>
<script src="/stavba-log.js?v=4" defer></script>""" % (GA, GA)

CSS = """:root{--or:#f25c19;--ord:#c9450b;--ink:#1b1714;--mut:#6d6359;--line:#ebe4db;--sand:#f6f1ea;--dark:#17120e}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:#fff}
main a{color:var(--ord)}h1,h2,h3{font-family:Archivo,Inter,system-ui,sans-serif;line-height:1.15;margin:0 0 .5em}h1{font-size:clamp(28px,4.4vw,46px);font-weight:900}h2{font-size:26px;font-weight:800;margin-top:1.6em}
main.w{max-width:1120px;margin:0 auto 60px;padding:0 20px}
.crumb{font-size:14px;color:var(--mut);margin:22px 0 10px}.crumb a{color:var(--mut)}
.meta{color:var(--mut);margin-bottom:18px}
.lay{display:grid;grid-template-columns:1.5fr 1fr;gap:32px;align-items:start}@media(max-width:860px){.lay{grid-template-columns:1fr}}
.ph figure{margin:0 0 18px}.ph img{width:100%;height:auto;border-radius:14px;display:block;background:var(--sand)}.ph figcaption{font-size:12px;color:var(--mut);margin-top:4px}
.box{position:sticky;top:16px;background:var(--sand);border-radius:16px;padding:22px}.box .p{font-family:Archivo,sans-serif;font-size:34px;font-weight:900}.box small{display:block;color:var(--mut);font-size:13px;margin-bottom:14px}
main .btn{display:block;text-align:center;background:var(--or);color:#fff;text-decoration:none;font-weight:800;font-size:18px;padding:14px 18px;border-radius:12px;margin:10px 0}main .btn:hover{background:var(--ord)}
main .btn.o{background:#fff;color:var(--ink);border:2px solid var(--ink);font-size:16px}
.pal{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.pal span{font-size:13px;display:flex;align-items:center;gap:6px;background:#fff;border-radius:999px;padding:3px 10px 3px 4px}.pal i{width:18px;height:18px;border-radius:50%;display:inline-block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px;margin:12px 0 30px}
.card{text-decoration:none;color:var(--ink);display:block}.card img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block;background:var(--sand)}.card b{display:block;margin-top:8px;line-height:1.3}.card small{color:var(--mut)}
.list{columns:3 260px;padding:0;list-style:none}.list li{margin:0 0 6px;break-inside:avoid}
.art{max-width:760px}.art img{max-width:100%;border-radius:14px}.art p,.art li{font-size:18px}
.cta{background:var(--sand);border-radius:16px;padding:24px;margin:34px 0}
.cen{width:100%;border-collapse:collapse;margin:8px 0 10px}.cen td{padding:9px 6px;border-bottom:1px solid var(--line);font-size:17px;vertical-align:top}
"""


# ------------------------------------------------------------------ jednotná hlavička a patička z index.html
def _css_rules(css):
    """Rozdělí CSS na (prelude, tělo) včetně @media bloků."""
    out, i, n = [], 0, len(css)
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    n = len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        pre = css[i:j].strip()
        d, k = 1, j + 1
        while k < n and d:
            d += {'{': 1, '}': -1}.get(css[k], 0)
            k += 1
        out.append((pre, css[j + 1:k - 1]))
        i = k
    return out


_SH = re.compile(r'\.(top|logo|lg|lt|loc|claim|cl2|fl|fav|ftx[\w-]*|fmap)(?![\w-])')


def _shell_css(css):
    keep = []
    for pre, body in _css_rules(css):
        if pre.startswith('@media'):
            inner = [(p, b) for p, b in _css_rules(body) if _SH.search(p)]
            if inner:
                keep.append('%s{%s}' % (pre, ''.join('%s{%s}' % x for x in inner)))
        elif pre == ':root':
            keep.append(':root{%s}' % re.sub(r'light-dark\(([^,]+),[^)]*\)', r'\1', body).replace('color-scheme:light dark', 'color-scheme:light'))
        elif pre == '.btn':
            keep.append('.top .btn{%s}' % body)
        elif _SH.search(pre):
            keep.append('%s{%s}' % (pre, body))
    return '\n'.join(keep)


_ST = re.search(r'<style>(.*?)</style>', INDEX, re.S).group(1)
SHELL_CSS = _shell_css(_ST) + '\n.claim .w,.top .w,.ftx .w{max-width:2000px;margin:0 auto;padding:0 clamp(16px,2.4vw,40px)}.top a{color:inherit}.top{position:sticky;top:0;z-index:40}body{overflow-x:clip}'
CLAIM = re.search(r'<div class="claim">.*?</div></div>', INDEX, re.S).group(0)
HEADER = re.search(r'<header class="top">.*?</header>', INDEX, re.S).group(0)
HEADER = re.sub(r'<button class="fav".*?</button>\s*', '', HEADER, flags=re.S)
HEADER = HEADER.replace('class="logo" href="#"', 'class="logo" href="/"')
HEADER = re.sub(r'href="#(\w+)"', r'href="/#\1"', HEADER)
HEADER = HEADER.replace('<a href="/#styly">Styly</a>', '<a href="/#styly">Styly</a><a href="/clanky/">Články</a>')
# mobilní menu bez JS (checkbox): stejné odkazy jako ☰ na úvodní stránce
_NAV = re.search(r'<nav aria-label="Sekce">(.*?)</nav>', HEADER, re.S).group(1)
_NAV = _NAV.replace('<a href="https://tojako.cz/">Návrh</a>', '<a href="/#postup">Jak to probíhá</a><a href="/#realizace">Naše projekty</a><a href="https://tojako.cz/">Návrh</a>')
SMN = ('<input type="checkbox" id="smn" class="smn" aria-hidden="true" tabindex="-1">'
       '<label for="smn" class="mnb" role="button" aria-label="Menu"><i>☰</i><span>Menu</span></label>'
       '<label for="smn" class="smbg" aria-hidden="true"></label>'
       '<div class="smp" role="dialog" aria-label="Menu"><div class="mnh"><b>Menu</b><label for="smn" class="mnx" role="button">× Zavřít</label></div>'
       '<nav>' + _NAV + '</nav><div class="mnc"><a class="mask" href="/#poptavka">Chci nabídku</a>'
       '<a class="mtel" href="tel:+420774152624">☎ 774 152 624</a>'
       '<a class="mwa" href="https://wa.me/420774152624" target="_blank" rel="noopener">WhatsApp</a>'
       '<small>Ozveme se do 48 hodin · jen Plzeňský kraj</small></div></div>')
HEADER = HEADER.replace('<a class="btn" href="/#poptavka">', SMN + '<a class="btn" href="/#poptavka">', 1)
SMN_CSS = """.smn{position:absolute;opacity:0;pointer-events:none;width:0;height:0}
.mnb{display:none;align-items:center;gap:6px;border:0;border-radius:14px;background:#2a2622;color:#fff;font:inherit;font-weight:800;font-size:15px;padding:0 14px;height:46px;cursor:pointer;flex:none;user-select:none}
.mnb i{font-style:normal;font-size:20px;line-height:1}
@media(max-width:1230px){.mnb{display:inline-flex}}@media(max-width:420px){.mnb span{display:none}.mnb{padding:0 13px}}
.smbg,.smp{display:none}
.smn:checked~.smbg{display:block;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:90}
.smn:checked~.smp{display:flex;flex-direction:column;position:fixed;top:0;right:0;bottom:0;width:min(380px,88vw);background:#1d1a17;color:#fff;z-index:91;padding:18px 20px 24px;box-sizing:border-box;overflow-y:auto}
.smp .mnh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.smp .mnh b{font-size:15px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.smp .mnx{background:#fff;color:#1d1a17;border-radius:999px;padding:9px 15px;font-weight:800;cursor:pointer}
.top .smp nav{display:flex!important;flex-direction:column;gap:0;margin:0}
.top .smp nav a{color:#fff;text-decoration:none;font-size:20px;font-weight:800;padding:13px 2px;border-bottom:1px solid rgba(255,255,255,.1);opacity:1}
.smp .mnc{margin-top:auto;padding-top:20px;display:flex;flex-direction:column;gap:10px}
.top .smp .mnc a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:14px;font-weight:800;font-size:17px;text-decoration:none}
.top .smp .mtel{background:#fff;color:#1d1a17}.top .smp .mwa{background:#25d366;color:#fff}.top .smp .mask{background:#f25c19;color:#fff}
.smp small{opacity:.65;text-align:center;font-size:13px}
"""
FOOTER = re.search(r'<footer class="ftx">.*?</footer>', INDEX, re.S).group(0)
FOOTER_JS = """<script>document.addEventListener('click',function(e){var b=e.target.closest('[data-cookies]');if(b){try{localStorage.removeItem('tj_cookies')}catch(x){}location.href='/'}})</script>"""


IMGS = {}  # cesta -> obrázky stránky pro image sitemap


def page(path, t, desc, body, og=None, ld=None, typ='website', alt=None, robots='index,follow,max-image-preview:large'):
    url = SITE + path
    ogimg = og or 'https://images.unsplash.com/photo-1758565811522-86b7ba4d5300?auto=format&fit=crop&w=1200&h=630&q=75&fm=jpg'
    alt = alt or re.sub(r'\s*\|\s*TOJAKO stavba$', '', t)
    # obrázky z těla stránky (fotky z Unsplash/Pexels) pro image sitemap, nejvýš 5
    found = []
    for u in re.findall(r'<img src="((?:https://images\.(?:unsplash|pexels)\.com/|/realizace/img/)[^"]+)"', body):
        if u.startswith('/'):
            u = SITE + u
        u = html.unescape(u)
        if u not in found:
            found.append(u)
    IMGS[path] = ([html.unescape(ogimg)] + [u for u in found if u != html.unescape(ogimg)])[:5]
    ld = list(ld or []) + [{'@context': 'https://schema.org', '@type': 'WebPage', 'url': url, 'name': t, 'description': desc, 'inLanguage': 'cs',
                            'primaryImageOfPage': {'@type': 'ImageObject', 'url': html.unescape(ogimg), 'width': 1200, 'height': 630, 'caption': alt},
                            'image': html.unescape(ogimg),
                            'isPartOf': {'@type': 'WebSite', 'url': SITE + '/', 'name': 'TOJAKO stavba'},
                            'publisher': {'@type': 'GeneralContractor', 'name': 'TOJAKO stavba', 'url': SITE + '/', 'telephone': '+420774152624'}}]
    lds = ''.join('<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False) for x in (ld or []))
    return """<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only">
<title>%(t)s</title><meta name="description" content="%(d)s"><meta name="robots" content="%(robots)s"><link rel="canonical" href="%(u)s">
<meta property="og:type" content="%(typ)s"><meta property="og:site_name" content="TOJAKO stavba"><meta property="og:locale" content="cs_CZ">
<meta property="og:title" content="%(t)s"><meta property="og:description" content="%(d)s"><meta property="og:url" content="%(u)s"><meta property="og:image" content="%(og)s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="%(alt)s">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="%(t)s"><meta name="twitter:description" content="%(d)s"><meta name="twitter:image" content="%(og)s"><meta name="twitter:image:alt" content="%(alt)s">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#17120e">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>%(css)s
%(shcss)s</style>%(ld)s
%(ga)s
</head><body>
%(claim)s
%(header)s
<main class="w">%(body)s</main>
%(footer)s%(fjs)s
</body></html>
""" % dict(t=esc(t), d=esc(desc), u=esc(url), og=esc(ogimg), alt=esc(alt), robots=robots, typ=typ, css=CSS, ld=lds, ga=GA_TAG, telh=TELH, tel=TEL, logo=LOGO, body=body, shcss=SHELL_CSS + SMN_CSS, claim=CLAIM, header=HEADER, footer=FOOTER, fjs=FOOTER_JS)


# ------------------------------------------------------------------ inspirace
items = []
for g in G:
    if g['r'] not in R or not g['ids'] or g['ids'][0] not in P:
        continue
    t = title(g)
    cover = g['ids'][0]
    slug = slugify(old_title(g)) + '-' + slugify(cover)[:10].strip('-')  # slug ze starého titulku, URL se nemění
    p, a, hi = price(g)
    items.append(dict(g=g, t=t, slug=slug, cover=cover, p=p, a=a, hi=hi))

seen = set()
for it in items:  # jistota jedinečnosti
    while it['slug'] in seen:
        it['slug'] += '-x'
    seen.add(it['slug'])


def similar(it, n=6):
    g = it['g']
    c = [x for x in items if x is not it and x['g']['r'] == g['r']]
    c.sort(key=lambda x: (x['g']['s'] != g['s']) * 1.0 + abs((x['p'] or 1) - (it['p'] or 1)) / max(it['p'] or 1, 1))
    return c[:n]


def card(x):
    return '<a class="card" href="/inspirace/%s/"><img src="%s" alt="%s" loading="lazy" width="400" height="300"><b>%s</b></a>' % (
        x['slug'], esc(img(x['cover'], 500) + '&h=375&fit=crop'), esc(x['t']), esc(x['t']))


out = {}  # cesta -> html

# služby (SEO stránky „kuchyně Plzeň“ apod.)
SV = json.load(open('content/sluzby.json', encoding='utf-8')) if os.path.exists('content/sluzby.json') else []
SV_BY_R = {}
for sv in SV:
    SV_BY_R.setdefault(sv['r'], sv)
SV_ROOM = {'kuchyne': 'kuchyne', 'koupelna': 'koupelna', 'podkrovi': 'podkrovi', 'dum': 'dum', 'drevostavba': 'dum',
           'obyvak': 'obyvak', 'loznice': 'obyvak', 'jidelna': 'obyvak', 'detsky': 'obyvak', 'ostatni': 'obyvak'}


def sv_for(r):
    return SV_BY_R.get(SV_ROOM.get(r, ''))


def best(r=None):
    # nejvíc fotek, pak pořadí galerie
    xs = [x for x in items if r is None or x['g']['r'] == r]
    return sorted(xs, key=lambda x: (-len(x['g']['ids']), items.index(x)))


# ~60 nejlepších inspirací do indexu: nejvíc fotek, váha podle poptávky (kuchyně a koupelny nejvíc)
CAP = {'kuchyne': 15, 'koupelna': 15, 'dum': 8, 'drevostavba': 6, 'podkrovi': 4, 'obyvak': 5, 'loznice': 3, 'detsky': 2, 'jidelna': 1, 'ostatni': 1}
INDEXED = set()
for rk, n in CAP.items():
    INDEXED |= {x['slug'] for x in best(rk)[:n]}
# 24. 12. 2026: Google po 17. 12. vyřadil většinu webu (Procházeno – neindexováno). Detaily inspirací jsou
# stock fotky se šablonovým textem, proto všechny noindex; indexují se služby, galerie podle místností, poradna, ceník, články.
INDEXED = set()
TAK = {'f': 'Takovou', 'm': 'Takový', 'n': 'Takové'}
# služba podle místnosti: (titulek, 4. pád do popisku, sloveso, stránka, text odkazu)
_BYT = ('Rekonstrukce bytu Plzeň', 'Rekonstrukci bytu', 'uděláme', 'rekonstrukce-bytu-plzen', 'Rekonstrukce bytu v Plzni')
SVCR = {'koupelna': ('Rekonstrukce koupelny Plzeň', 'Rekonstrukci koupelny', 'uděláme', 'koupelny-plzen', 'Rekonstrukce koupelny v Plzni'),
        'kuchyne': ('Kuchyně na míru Plzeň', 'Kuchyni na míru', 'postavíme', 'kuchyne-plzen', 'Kuchyně na míru v Plzni'),
        'obyvak': _BYT, 'loznice': _BYT, 'jidelna': _BYT, 'detsky': _BYT, 'ostatni': _BYT,
        'podkrovi': ('Půdní vestavba Plzeň', 'Půdní vestavbu', 'postavíme', 'podkrovi-plzen', 'Půdní vestavba v Plzni'),
        'dum': ('Dům na klíč Plzeň', 'Dům na klíč', 'postavíme', 'stavba-domu-plzen', 'Dům na klíč v Plzni'),
        'drevostavba': ('Dřevostavba na klíč Plzeň', 'Dřevostavbu na klíč', 'postavíme', 'stavba-domu-plzen', 'Dřevostavba na klíč v Plzni')}
SLUGS = {str(it['hi'] - 1): it['slug'] for it in items}  # app.js: tjSlug[g.g] → /inspirace/<slug>/
for it in items:
    g, t = it['g'], it['t']
    room, style = R[g['r']], S.get(g['s'], {'n': '', 'lead': ''})
    cta = CTAW.get(g['r'], 'Chci to taky u sebe')
    link = '%s/#i-%d' % (SITE, it['hi'])
    n = len(g['ids'])
    _l1 = (re.split(r'(?<=[.!?])\s', style.get('lead') or '') or [''])[0].strip()
    _sc = SVCR.get(g['r'], _BYT)
    _tail = '%s vám %s v Plzni a celém Plzeňském kraji. ☎ %s' % (_sc[1], _sc[2], TEL)
    desc = '%s. %s%s' % (t, (_l1 + ' ') if _l1 else '', _tail)
    if len(desc) > 160:
        desc = '%s. %s' % (t, _tail)
    ptitle = '%s | %s' % (t, _sc[0])
    if len(ptitle + ' – TOJAKO') <= 60:
        ptitle += ' – TOJAKO'
    svlink = ''
    svh = '<p class="svl"><a href="/%s/" style="font-weight:800;color:var(--or)">%s →</a></p>' % (_sc[3], esc(_sc[4]))
    figs = ''.join('<figure><img src="%s" alt="%s" %s width="1200" height="%d"><figcaption>%s</figcaption></figure>' % (
        esc(img(id)), esc('%s – inspirace, Plzeňský kraj' % t if i == 0 else '%s – fotka %d' % (t, i + 1)), 'loading="lazy"' if i else 'fetchpriority="high"', round(1200 / (P[id].get('ar') or 1.5)), credit(id))
        for i, id in enumerate(g['ids']) if id in P)
    pal = ''.join('<span><i style="background:%s"></i>%s</span>' % (esc(h), esc(nm)) for nm, h in (g.get('pal') or [])[:5])
    area = ('cca %d m² · ' % it['a']) if it['a'] else ''
    body = """<p class="crumb"><a href="/">Galerie</a> › <a href="/inspirace/">Inspirace</a> › <a href="/galerie/%(rs)s/">%(rn)s</a></p>
<h1>%(t)s</h1>%(svh)s<p class="meta">%(sn)s styl · %(rn)s · %(nf)s · stavíme v Plzni a celém Plzeňském kraji</p>
<div class="lay"><div class="ph">%(figs)s</div>
<aside class="box"><div class="p" style="font-size:26px;line-height:1.15">Postavíme vám to v Plzeňském kraji</div><small>Rekonstrukce i stavby na klíč, vlastní parta, 15 let zkušeností.</small>
<a class="btn" href="%(link)s">%(cta)s →</a><a class="btn o" href="%(telh)s">☎ Zavolat %(tel)s</a>%(svlink)s
<p><strong>Postavíme vám to.</strong> Inspirujte se a pošlete nám poptávku. Do 48 hodin se ozveme s hrubým odhadem, přesnou cenu dáme po zaměření. Máte vlastní projekt nebo představu? Navrhneme to i na míru.</p>
<p><strong>Barvy z fotky</strong></p><div class="pal">%(pal)s</div>
<p><strong>Materiál:</strong> %(mat)s</p></aside></div>
<h2>%(sn)s styl</h2><p>%(lead)s</p>
<h2>Kolik zhruba stojí podobný interiér</h2><p>Ukázkový výpočet: %(area)sorientačně %(kc)s s materiálem, prací a DPH. Přesnou cenu určí až zaměření.</p>
<h2>Podobné inspirace</h2><div class="grid">%(sim)s</div>
<p><a href="/inspirace/">← Zpět na inspirace</a> · <a href="/">Galerie s filtry a cenami</a></p>""" % dict(
        rs=room[3], rn=esc(room[0]), t=esc(t), sn=esc(style['n']), nf=fotek(n), figs=figs, kc=kc(it['p']), area=area, link=esc(link), cta=esc(cta),
        telh=TELH, tel=TEL, pal=pal, mat=esc(M.get(g['m'], '')), lead=esc(style['lead']), sim=''.join(card(x) for x in similar(it)), svlink=svlink, svh=svh)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Galerie', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Inspirace', 'item': SITE + '/inspirace/'},
        {'@type': 'ListItem', 'position': 3, 'name': t}]}]
    path = '/inspirace/%s/' % it['slug']
    out[path] = page(path, ptitle, desc, body, img(it['cover'], 1200) + '&h=630&fit=crop&fm=jpg', ld, alt='%s – inspirace, Plzeň' % t,
                     robots='index,follow,max-image-preview:large' if it['slug'] in INDEXED else 'noindex,follow')

# přehled inspirací
sec = []
for rk, r in R.items():
    xs = [x for x in items if x['g']['r'] == rk]
    if not xs:
        continue
    xs.sort(key=lambda x: x['t'])
    sec.append('<h2 id="%s">%s <small style="color:#6d6359;font-size:16px">(%d)</small></h2><ul class="list">%s</ul>' % (
        r[3], esc(r[0]), len(xs), ''.join('<li><a href="/inspirace/%s/">%s</a></li>' % (x['slug'], esc(x['t'])) for x in xs)))
out['/inspirace/'] = page('/inspirace/', 'Inspirace pro rekonstrukci a stavbu: koupelny, kuchyně, domy | TOJAKO stavba',
                          'Všech %d inspirací: koupelny, kuchyně, obýváky, ložnice, domy a dřevostavby. Postavíme vám to na klíč v Plzni a celém Plzeňském kraji. 15 let zkušeností, volné termíny.' % len(items),
                          '<p class="crumb"><a href="/">Galerie</a> › Inspirace</p><h1>Inspirace pro rekonstrukci a stavbu</h1><p>%d inspirací z koupelen, kuchyní, obýváků i celých domů. Vyberte, co se vám líbí, a postavíme vám to v Plzni a celém Plzeňském kraji.</p>%s' % (len(items), ''.join(sec)), robots='noindex,follow')

# ------------------------------------------------------------------ články


def md(s):
    """Jednoduchý převod Markdownu (nadpisy, odstavce, seznamy, tučné, kurzíva, odkazy, obrázky)."""
    def inline(t):
        t = esc(t)
        t = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)\)', r'<img src="\2" alt="\1" loading="lazy">', t)
        t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', r'<a href="\2">\1</a>', t)
        t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
        t = re.sub(r'(?<!\*)\*(?!\s)(.+?)\*', r'<em>\1</em>', t)
        return t
    outl, buf, lst = [], [], None

    def flush():
        nonlocal buf, lst
        if buf:
            outl.append('<p>%s</p>' % inline(' '.join(buf)))
            buf = []
        if lst:
            outl.append('<%s>%s</%s>' % (lst[0], ''.join('<li>%s</li>' % inline(x) for x in lst[1]), lst[0]))
            lst = None
    for line in s.splitlines():
        l = line.strip()
        h = re.match(r'(#{2,4})\s+(.*)', l)
        ul = re.match(r'[-*]\s+(.*)', l)
        ol = re.match(r'\d+[.)]\s+(.*)', l)
        if not l:
            flush()
        elif h:
            flush()
            outl.append('<h%d>%s</h%d>' % (len(h.group(1)), inline(h.group(2)), len(h.group(1))))
        elif ul or ol:
            if buf:
                flush()
            k = 'ul' if ul else 'ol'
            if not lst or lst[0] != k:
                flush()
                lst = (k, [])
            lst[1].append((ul or ol).group(1))
        else:
            if lst:
                flush()
            buf.append(l)
    flush()
    return '\n'.join(outl)


def front(txt):
    m = re.match(r'---\s*\n(.*?)\n---\s*\n(.*)', txt, re.S)
    if not m:
        return {}, txt
    meta = {}
    for line in m.group(1).splitlines():
        if ':' in line:
            k, v = line.split(':', 1)
            v = v.strip()
            if v.startswith('[') and v.endswith(']'):
                v = [x.strip().strip('"\'') for x in v[1:-1].split(',') if x.strip()]
            else:
                v = v.strip('"\'')
            meta[k.strip()] = v
    return meta, m.group(2)


# 26. 12. 2026 (Tom): automatické vydávání pozastaveno, dokud se web nevrátí do Googlu. Články s pozdějším datem čekají.
# Obnovit: CLANKY_DO = None
CLANKY_DO = dt.date(2026, 12, 26)
arts = []
cdir = os.path.join('content', 'clanky')
for fn in sorted(os.listdir(cdir)) if os.path.isdir(cdir) else []:
    mm = re.match(r'(\d{4}-\d{2}-\d{2})-(.+)\.md$', fn)
    if not mm:
        continue
    meta, text = front(open(os.path.join(cdir, fn), encoding='utf-8').read())
    try:
        d = dt.date.fromisoformat(str(meta.get('date') or mm.group(1))[:10])
    except ValueError:
        continue
    if d > TODAY or (CLANKY_DO and d > CLANKY_DO):
        continue
    cov = meta.get('cover')
    arts.append(dict(slug=slugify(mm.group(2)), date=d, t=meta.get('title') or mm.group(2), desc=meta.get('description', ''),
                     cover=img(cov, 1200) if cov in P else (cov if cov and str(cov).startswith('http') else None), cid=cov if cov in P else None,
                     tags=meta.get('tags') or [], html=md(text), order=int(meta.get('poradi') or 50)))
arts.sort(key=lambda a: (-a['date'].toordinal(), a['order'], a['slug']))


def dcz(d):
    return '%d. %d. %d' % (d.day, d.month, d.year)


for a in arts:
    path = '/clanky/%s/' % a['slug']
    cov = '<img src="%s" alt="%s" width="1200" height="675" style="width:100%%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:14px">%s' % (
        esc(a['cover']), esc(a['t']), ('<p style="font-size:12px;color:#6d6359">%s</p>' % credit(a['cid'])) if a['cid'] else '') if a['cover'] else ''
    more = ''.join(['<li><a href="/clanky/%s/">%s</a></li>' % (b['slug'], esc(b['t'])) for b in arts if b is not a][:5])
    body = """<article class="art"><p class="crumb"><a href="/">Galerie</a> › <a href="/clanky/">Články</a></p>
<h1>%s</h1><p class="meta">%s · TOJAKO stavba, Plzeňský kraj</p>%s%s
<div class="cta"><h2 style="margin-top:0">Postavíme vám to</h2><p>Stavby a rekonstrukce na klíč v Plzni a celém Plzeňském kraji. Ozveme se do 48 h, přesnou cenu dáme po zaměření.</p>
<a class="btn" href="/#poptavka">Chci nabídku →</a><a class="btn o" href="%s">☎ Zavolat %s</a></div>
%s<p><a href="/clanky/">← Všechny články</a></p></article>""" % (
        esc(a['t']), dcz(a['date']), cov, a['html'], TELH, TEL, ('<h2>Další články</h2><ul>%s</ul>' % more) if more else '')
    ld = [{'@context': 'https://schema.org', '@type': 'Article', 'headline': a['t'], 'description': a['desc'], 'datePublished': a['date'].isoformat(),
           'image': a['cover'] or None, 'inLanguage': 'cs', 'mainEntityOfPage': SITE + path,
           'author': {'@type': 'Organization', 'name': 'TOJAKO stavba', 'url': SITE + '/'},
           'publisher': {'@type': 'Organization', 'name': 'TOJAKO stavba', 'logo': {'@type': 'ImageObject', 'url': SITE + '/icon-512.png'}}}]
    out[path] = page(path, '%s | TOJAKO stavba' % a['t'], a['desc'] or a['t'], body, (a['cover'] + '&h=630&fit=crop&fm=jpg') if a['cid'] else a['cover'], ld, 'article')

if True:
    lst = ''.join('<a class="card" href="/clanky/%s/">%s<b>%s</b><small>%s</small></a>' % (
        a['slug'], ('<img src="%s" alt="" loading="lazy" width="400" height="300">' % esc((P[a['cid']]['url'] + '&w=500&h=375&fit=crop') if a['cid'] else a['cover'])) if a['cover'] else '',
        esc(a['t']), dcz(a['date'])) for a in arts)
    out['/clanky/'] = page('/clanky/', 'Články o stavbě a rekonstrukci | TOJAKO stavba',
                           'Praktické články o stavbě domu a rekonstrukci bytu, koupelny a kuchyně v Plzeňském kraji: ceny, postup, materiály. TOJAKO stavba.',
                           '<p class="crumb"><a href="/">Galerie</a> › Články</p><h1>Články o stavbě a rekonstrukci</h1>%s' % ('<div class="grid">%s</div>' % lst if lst else '<p>První články připravujeme. Zatím se podívejte do <a href="/#poradna">poradny</a> nebo na <a href="/inspirace/">inspirace</a>.</p>'))

# ------------------------------------------------------------------ průvodce styly
ST = json.load(open('_styles.json', encoding='utf-8')) if os.path.exists('_styles.json') else {}
ul = lambda xs: '<ul>%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in xs) if xs else ''
cards_s = []
for k, st in ST.items():
    if not st.get('slug'):
        continue
    xs = [x for x in items if x['g'].get('s') == k]
    xs.sort(key=lambda x: (x['g']['r'], x['p']))
    pick = []
    for r in R:  # z každé místnosti něco
        pick += [x for x in xs if x['g']['r'] == r][:2]
    pick = pick[:12]
    cov = pick[0]['cover'] if pick else None
    cols = ''.join('<span><i style="background:%s"></i>%s</span>' % (esc(c), esc(c)) for c in st.get('cols', []))
    path = '/styly/%s/' % st['slug']
    name = st.get('n', k)
    body = """<article class="art"><p class="crumb"><a href="/">Galerie</a> › <a href="/styly/">Průvodce styly</a></p>
<h1>%s styl v interiéru</h1><p class="meta">Průvodce styly · TOJAKO stavba, Plzeňský kraj</p>%s
<p style="font-size:20px">%s</p>
%s%s<h2>Barvy</h2><div class="pal" style="background:#f6f1ea;padding:10px;border-radius:12px">%s</div>%s%s
<div class="cta"><h2 style="margin-top:0">Chcete interiér v tomhle stylu?</h2><p>Postavíme vám ho v Plzni a celém Plzeňském kraji. Ozveme se do 48 h, přesnou cenu dáme po zaměření.</p>
<a class="btn" href="/#styl-%s">Prohlédnout styl v galerii →</a><a class="btn o" href="%s">☎ Zavolat %s</a></div></article>
<h2>Inspirace ve stylu %s</h2><div class="grid">%s</div><p><a href="/styly/">← Všechny styly</a></p>""" % (
        esc(name), ('<img src="%s" alt="%s" width="1200" height="675" style="width:100%%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:14px">' % (esc(img(cov, 1200) + '&h=675&fit=crop'), esc(name))) if cov else '',
        esc(st.get('lead', '')), ('<h2>Jak ho poznáte</h2>' + ul(st.get('look'))) if st.get('look') else '',
        ('<h2>Materiály</h2>' + ul(st.get('mats'))) if st.get('mats') else '', cols,
        ('<h2>Na co si dát pozor</h2>' + ul(st.get('care'))) if st.get('care') else '',
        ('<h2>Pro koho je</h2><p>%s</p>' % esc(st['who'])) if st.get('who') else '',
        esc(st['slug']), TELH, TEL, esc(name.lower()), ''.join(card(x) for x in pick))
    desc = '%s styl v interiéru: %s Barvy, materiály a inspirace. Postavíme vám to v Plzeňském kraji.' % (name, st.get('lead', ''))
    out[path] = page(path, '%s styl v interiéru: barvy, materiály, inspirace | TOJAKO stavba' % name, desc[:300], body,
                     (img(cov, 1200) + '&h=630&fit=crop&fm=jpg') if cov else None, None, 'article')
    cards_s.append('<a class="card" href="%s">%s<b>%s</b><small>%s</small></a>' % (path, ('<img src="%s" alt="" loading="lazy" width="400" height="300">' % esc(img(cov, 500) + '&h=375&fit=crop')) if cov else '', esc(name), esc(st.get('lead', '')[:90])))
if cards_s:
    out['/styly/'] = page('/styly/', 'Průvodce interiérovými styly | TOJAKO stavba', 'Moderní, skandinávský, japandi, minimalistický, luxusní, klasický, rustikální a industriální styl: jak je poznat, barvy, materiály a inspirace. TOJAKO stavba, Plzeňský kraj.',
                          '<p class="crumb"><a href="/">Galerie</a> › Průvodce styly</p><h1>Průvodce interiérovými styly</h1><div class="grid">%s</div>' % ''.join(cards_s))

# ------------------------------------------------------------------ orientační ceník /cenik/
if os.path.exists('content/cenik.json'):
    CEN = json.load(open('content/cenik.json', encoding='utf-8'))
    secs = []
    for g in CEN.get('groups', []):
        rows = ''.join('<tr><td>%s</td><td style="text-align:right;white-space:nowrap;font-weight:700">%s</td></tr>' % (esc(a), esc(b)) for a, b in g.get('items', []))
        secs.append('<h2 id="%s">%s</h2><p>%s</p><table class="cen">%s</table>' % (esc(g['id']), esc(g['n']), esc(g.get('d', '')), rows))
    doj = ''.join('<li><b>%s</b> – zhruba %d minut</li>' % (esc(m), n) for m, n in CEN.get('dojezd', []))
    body = """<article class="art"><p class="crumb"><a href="/">Galerie</a> › Ceník</p>
<h1>Orientační ceník stavebních prací – Plzeňský kraj</h1><p style="font-size:19px">%s</p>%s
<h2>Dojezd z Líní u Plzně</h2><p>Stavíme a rekonstruujeme jen v Plzni a Plzeňském kraji.</p><ul>%s</ul>
<div class="cta"><h2 style="margin-top:0">Chcete přesnou cenu?</h2><p>Pošlete nám poptávku nebo zavolejte. Ozveme se do 48 h, přesnou cenu dáme po zaměření.</p>
<a class="btn" href="/#poptavka">Chci nabídku →</a><a class="btn o" href="%s">☎ Zavolat %s</a></div></article>""" % (esc(CEN.get('note', '')), ''.join(secs), doj, TELH, TEL)
    out['/cenik/'] = page('/cenik/', 'Orientační ceník stavebních prací – Plzeňský kraj | TOJAKO stavba',
                          'Orientační ceny bourání, zednických prací, obkladů, zateplení, sádrokartonu a podlah v Plzni a Plzeňském kraji.', body)

# ------------------------------------------------------------------ naše realizace /realizace/
if os.path.exists('realizace/realizace.json'):
    RL = json.load(open('realizace/realizace.json', encoding='utf-8'))
    blk = []
    for p in RL:
        cap = p.get('c') or []
        figs = ''.join('<figure><img src="/%s" alt="%s" %s width="1600" height="1200">%s</figure>' % (
            esc(f.lstrip('/')), esc('%s – %s' % (p['n'], cap[i] if i < len(cap) else 'fotka %d' % (i + 1))), 'loading="lazy"' if (i or blk) else 'fetchpriority="high"', ('<figcaption>%s</figcaption>' % esc(cap[i])) if i < len(cap) else '') for i, f in enumerate(p['f']))
        blk.append('<h2>%s</h2><p class="meta">%s · %s</p>%s<div class="rlg">%s</div>' % (
            esc(p['n']), esc(p.get('t', '')), esc(p.get('m', '')), ('<p>%s</p>' % esc(p['d'])) if p.get('d') else '', figs))
    first = SITE + '/' + RL[0]['f'][0].lstrip('/')
    out['/realizace/'] = page('/realizace/', 'Stavby podle našich projektů: rodinné domy | TOJAKO stavba',
                              'Stavby podle našich projektů, jen skutečné fotky přímo ze stavby: %s. Stavby a rekonstrukce na klíč v Plzni a celém Plzeňském kraji. ☎ %s' % (', '.join(p['n'].replace('Rodinný dům ', '') for p in RL), TEL),
                              '<style>.rlg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:12px 0 34px}.rlg figure{margin:0}.rlg img{width:100%%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block}.rlg figcaption{font-size:14px;color:var(--mut);margin-top:6px}</style>'
                              '<p class="crumb"><a href="/">Galerie</a> › Stavby podle našich projektů</p><h1>Stavby podle našich projektů</h1><p>Rodinné domy podle projektů ateliéru TOJAKO, jen skutečné fotky přímo ze stavby. Žádné vizualizace.</p>%s'
                              '<p><a class="btn" href="/#poptavka">Chci podobný dům →</a> <a class="btn o" href="%s">☎ Zavolat %s</a></p>' % (''.join(blk), TELH, TEL),
                              first, None, 'website', 'Stavby podle našich projektů – %s' % RL[0]['n'])

# ------------------------------------------------------------------ služby /kuchyne-plzen/ …
CEN_ALIAS = {'zdeni': 'zednicke', 'voda': 'instalace', 'elektro': 'instalace', 'topeni': 'instalace'}
STEPS = [('Pošlete poptávku', 'Inspiraci z galerie nebo vlastní představu. Stačí telefon, pár fotek a přibližný rozpočet.', 'zdarma'),
         ('Do 48 h vám zavoláme', 'Probereme, co chcete, řekneme, v jakém rozmezí se cena pohybuje, a domluvíme termín zaměření.', 'zdarma'),
         ('Zaměření a konzultace u vás', 'Přijedeme, změříme a poradíme. Do 5 pracovních dnů dostanete přesnou nabídku po položkách.', '1 990 Kč do 30 min od Líní, 2 490 Kč dál. Dojezd v ceně. Při podpisu smlouvy odečteme.'),
         ('Návrh na míru (pokud chcete)', 'Architekti z ateliéru TOJAKO připraví 2 varianty, abyste věděli, jak to bude vypadat.', 'koupelna 4 900 Kč, byt 9 900 Kč. Při podpisu smlouvy odečteme.'),
         ('Smlouva s pevnou cenou', 'Cena, harmonogram a termín dokončení černé na bílém. Pak už jen stavíme.', 'zakázky od 100 000 Kč')]
_CENG = {g['id']: g for g in (json.load(open('content/cenik.json', encoding='utf-8')).get('groups', []) if os.path.exists('content/cenik.json') else [])}
SV_CSS = ('<style>.sv h2{margin-top:38px}.chk{list-style:none;padding:0}.chk li{position:relative;padding-left:32px;margin:8px 0}'
          '.chk li:before{content:"✓";position:absolute;left:0;top:0;color:var(--or);font-weight:900}'
          '.svc{background:var(--sand);border-radius:14px;padding:16px 20px;margin:18px 0}.svc ul{margin:6px 0 8px;padding-left:20px}.svc li{font-size:16px}'
          '.stp{counter-reset:s;list-style:none;padding:0}.stp li{counter-increment:s;position:relative;padding:0 0 14px 46px}'
          '.stp li:before{content:counter(s);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:var(--or);color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center}'
          '.stp em{display:block;color:var(--mut);font-style:normal;font-size:15px}'
          '.own{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:12px 0}.own figure{margin:0}.own img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block}.own figcaption{font-size:14px;color:var(--mut);margin-top:6px}'
          '.faq details{border-bottom:1px solid var(--line);padding:12px 0}.faq summary{cursor:pointer;font-weight:800;font-size:18px}.faq details p{margin:8px 0 0}</style>')
_used = {}
for sv in SV:
    r = sv['r']
    pool = best(r)
    off = _used.get(r, 0)
    pick = pool[off:off + 12] if len(pool) >= off + 12 else pool[:12]
    _used[r] = off + 12
    cov = pick[0]['cover'] if pick else None
    path = '/%s/' % sv['slug']
    cens, seen_c = [], set()
    for c in sv.get('cen', []):
        c = CEN_ALIAS.get(c, c)
        if c in _CENG and c not in seen_c:
            seen_c.add(c)
            cens.append('<li><a href="/cenik/#%s">%s</a></li>' % (esc(c), esc(_CENG[c]['n'])))
    faq = sv.get('faq', [])
    body = SV_CSS + """<article class="art sv"><p class="crumb"><a href="/">Galerie</a> › %(h1)s</p>
<h1>%(h1)s</h1>%(cov)s<p style="font-size:20px">%(lead)s</p>%(body)s
<h2>Co pro vás uděláme</h2><ul class="chk">%(do)s</ul>
<h2>Na co si dát pozor</h2><ul>%(tips)s</ul>
%(sek)s%(foto)s<div class="svc"><b>Orientační ceník</b><ul>%(cen)s</ul><a href="/cenik/">Celý ceník →</a></div>
<h2>Jak to probíhá</h2><ol class="stp">%(steps)s</ol>
</article>
<h2>Inspirace: %(rn)s</h2><div class="grid">%(grid)s</div><p><a class="btn o" href="/galerie/%(rf)s/">Všechny inspirace →</a></p>
<article class="art sv"><h2>Časté otázky</h2><div class="faq">%(faq)s</div>
<div class="cta"><h2 style="margin-top:0">Chcete nabídku?</h2><p>Ozveme se do 48 hodin, přesnou cenu dáme po zaměření. Stavíme v Plzni a celém Plzeňském kraji.</p>
<a class="btn" href="/#poptavka">Chci nabídku →</a><a class="btn o" href="%(telh)s">☎ Zavolat %(tel)s</a><a class="btn o" href="https://wa.me/420774152624" rel="noopener">WhatsApp</a></div></article>""" % dict(
        h1=esc(sv['h1']), lead=esc(sv.get('lead', '')), body=''.join('<p>%s</p>' % esc(x) for x in sv.get('body', [])),
        cov=('<img src="%s" alt="%s" width="1200" height="675" fetchpriority="high" style="width:100%%;height:auto;aspect-ratio:16/9;object-fit:cover">' % (esc(img(cov, 1200) + '&h=675&fit=crop'), esc(sv['h1']))) if cov else '',
        sek=''.join('<h2>%s</h2>%s' % (esc(a), ''.join('<p>%s</p>' % esc(x) for x in b)) for a, b in sv.get('sekce', [])),
        foto=('<h2>Ze staveb podle našich projektů</h2><p>Skutečné fotky ze stavby domů, které navrhl ateliér TOJAKO.</p><div class="own">%s</div><p><a href="/realizace/">Všechny čtyři domy →</a></p>' % ''.join(
            '<figure><img src="/%s" alt="%s" loading="lazy" width="1600" height="1200"><figcaption>%s</figcaption></figure>' % (esc(f), esc(c), esc(c)) for f, c in sv['foto'])) if sv.get('foto') else '',
        do=''.join('<li>%s</li>' % esc(x) for x in sv.get('do', [])), tips=''.join('<li>%s</li>' % esc(x) for x in sv.get('tips', [])),
        cen=''.join(cens), steps=''.join('<li><b>%s</b><br>%s<em>%s</em></li>' % (esc(a), esc(b), esc(c)) for a, b, c in STEPS),
        rn=esc(R[r][0]), rf=R[r][3], grid=''.join(card(x) for x in pick[:6]),
        faq=''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), esc(a)) for q, a in faq), telh=TELH, tel=TEL)
    ld = [{'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
              {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]},
          {'@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', 'name': 'TOJAKO stavba', 'url': SITE + '/',
           'telephone': '+420774152624', 'image': (img(cov, 1200) + '&h=630&fit=crop&fm=jpg') if cov else SITE + '/icon-512.png',
           'address': {'@type': 'PostalAddress', 'addressLocality': 'Líně', 'addressRegion': 'Plzeňský kraj', 'addressCountry': 'CZ'},
           'areaServed': {'@type': 'AdministrativeArea', 'name': 'Plzeňský kraj'},
           'makesOffer': {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': sv['h1'], 'areaServed': 'Plzeňský kraj'}}},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'Galerie', 'item': SITE + '/'},
              {'@type': 'ListItem', 'position': 2, 'name': sv['h1']}]}]
    out[path] = page(path, sv['title'], sv['desc'], body, (img(cov, 1200) + '&h=630&fit=crop&fm=jpg') if cov else None, ld, alt=sv['h1'])

# ------------------------------------------------------------------ poradna /poradna/ a galerie podle místností /galerie/<místnost>/
HEADER = HEADER.replace('href="/#poradna"', 'href="/poradna/"')
FOOTER = FOOTER.replace('href="/#poradna"', 'href="/poradna/"').replace('<a href="/#galerie">Inspirace</a>', '<a href="/galerie/">Inspirace podle místností</a>')
_qa = APP[APP.index('const QA=['):]
_qa = _qa[:_qa.index('\nconst QC')]
QA = re.findall(r"\['(\w+)','((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'(?:,'([^']*)')?\]", _qa)
QC = js_obj('QC')
if QA:
    secs = []
    for ck, cn in QC.items():
        qs = [q for q in QA if q[0] == ck]
        if qs:
            secs.append('<h2 id="%s">%s</h2>%s' % (ck, esc(cn), ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q[1]), esc(q[2])) for q in qs)))
    body = SV_CSS + """<article class="art sv"><p class="crumb"><a href="/">Galerie</a> › Poradna</p>
<h1>Poradna: rekonstrukce a stavba v Plzeňském kraji</h1>
<p style="font-size:20px">%d odpovědí na otázky, které nám lidé kladou nejčastěji: kolik co stojí, jak dlouho to trvá a na co si dát pozor. Odpovídáme z praxe ateliéru TOJAKO a naší party, která staví v Plzni a celém Plzeňském kraji.</p>
<p>%s</p><div class="faq">%s</div>
<div class="cta"><h2 style="margin-top:0">Nenašli jste odpověď?</h2><p>Zavolejte nebo pošlete poptávku. Ozveme se do 48 hodin.</p>
<a class="btn" href="/#poptavka">Poslat dotaz →</a><a class="btn o" href="%s">☎ Zavolat %s</a></div></article>""" % (
        len(QA), ' · '.join('<a href="#%s">%s</a>' % (k, esc(v)) for k, v in QC.items() if any(q[0] == k for q in QA)), ''.join(secs), TELH, TEL)
    ld = [{'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': html.unescape(q[1].replace("\\'", "'")), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(q[2].replace("\\'", "'"))}} for q in QA]},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Galerie', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Poradna'}]}]
    out['/poradna/'] = page('/poradna/', 'Poradna: kolik stojí rekonstrukce a stavba v Plzni | TOJAKO stavba',
                            'Odpovědi na %d nejčastějších otázek: ceny rekonstrukce koupelny, kuchyně a bytu, dřevostavby, půdní vestavby a jak to probíhá. Plzeň a Plzeňský kraj.' % len(QA), body, None, ld)

# ------------------------------------------------------------------ tematické stránky /galerie/koupelny/<téma>/ (content/temata/*.json)
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import temata
_TD = os.path.join('content', 'temata')
TEMATA = []
_bys = {x['cover']: x for x in items}


def _foto(i):
    x, r = _bys.get(i), P[i].get('ar') or 1.33
    return img(i, 800), 800, int(round(800 / r)), '/inspirace/%s/' % x['slug'] if x else '/galerie/koupelny/', credit(i)


for fn in sorted(os.listdir(_TD)) if os.path.isdir(_TD) else []:
    if not fn.endswith('.json'):
        continue
    t = json.load(open(os.path.join(_TD, fn), encoding='utf-8'))
    t['fotky'] = [f for f in t['fotky'] if f['id'] in P]  # fotku mohl robot vyřadit
    if not t['fotky']:
        continue
    for k in ('title', 'desc', 'lead', 'hfot'):
        t[k] = t[k].replace('{N1}', str(len(t['fotky']) - 1)).replace('{N}', str(len(t['fotky'])))
    path = '/galerie/%s/%s/' % (t.get('mistnost', 'koupelny'), t['slug'])
    TEMATA.append((path, t))
    cta = """<div class="cta"><h2 style="margin-top:0">Chcete to u sebe?</h2><p>%s Do 48 hodin zavoláme, přesnou cenu dáme po zaměření. Pracujeme v Plzni a celém Plzeňském kraji.</p>
<a class="btn" href="/#poptavka">Poslat fotky →</a><a class="btn o" href="%s">☎ Zavolat %s</a></div>""" % (t.get('vyzva', 'Pošlete nám pár fotek dnešního jádra.'), TELH, TEL)
    og = t['fotky'][0]['id']
    out[path] = page(path, t['title'], t['desc'], SV_CSS + temata.stranka(t, _foto, cta, bool(os.environ.get('NAHLED'))), img(og, 1200) + '&h=630&fit=crop&fm=jpg',
                     [{'@context': 'https://schema.org', '@type': 'Article', 'headline': t['h1'], 'description': t['desc'], 'inLanguage': 'cs', 'mainEntityOfPage': SITE + path, 'image': img(og, 1200),
                       'author': {'@type': 'Organization', 'name': 'TOJAKO', 'url': 'https://tojako.cz/'}, 'publisher': {'@type': 'Organization', 'name': 'TOJAKO stavba', 'url': SITE + '/'}}], 'article', alt=t['h1'])


def tema_karty(hub):
    xs = [(p, t) for p, t in TEMATA if p.startswith(hub)]
    if not xs:
        return ''
    return '<h2>S půdorysem a rozpočtem</h2><div class="grid">%s</div><h2>Všechny inspirace</h2>' % ''.join(
        '<a class="card" href="%s"><img src="%s" alt="%s" loading="lazy" width="400" height="300"><b>%s</b></a>' % (
            p, esc(img(t['fotky'][0]['id'], 500) + '&h=375&fit=crop'), esc(t['fotky'][0]['alt']), esc(t['h1'])) for p, t in xs)


HUB = {
 'koupelna': ('Koupelny: inspirace a fotky moderních koupelen', 'Moderní koupelny od malých koupelen v paneláku po velké koupelny v rodinných domech. Sprchy se žlabem, velkoformátové obklady, dřevo i beton. Vyberte styl, který se vám líbí, a rekonstrukci koupelny vám uděláme v Plzni a celém Plzeňském kraji.'),
 'kuchyne': ('Kuchyně: inspirace a fotky kuchyní na míru', 'Kuchyně na míru do bytu i domu: s ostrůvkem, do L, do U i na jednu stěnu. Dřevo, matné lakované dvířka, kámen i keramika. Najděte kuchyni, která se vám líbí, a postavíme vám ji v Plzni a celém Plzeňském kraji.'),
 'obyvak': ('Obývací pokoje: inspirace a fotky obýváků', 'Obývací pokoje v různých stylech: skandinávský, japandi, minimalistický i industriální. Inspirace pro rekonstrukci bytu nebo nový dům, od podlah a osvětlení po vestavěné skříně a krby.'),
 'loznice': ('Ložnice: inspirace a fotky moderních ložnic', 'Klidné ložnice se dřevem, látkami a tlumenými barvami. Vestavěné skříně, čela postelí na míru, nepřímé osvětlení. Inspirace pro rekonstrukci bytu v Plzni a Plzeňském kraji.'),
 'jidelna': ('Jídelny: inspirace a fotky jídelních koutů', 'Jídelní kouty propojené s kuchyní i samostatné jídelny. Velké stoly, závěsná svítidla, lavice a vestavby. Inspirace pro rekonstrukci bytu nebo domu v Plzeňském kraji.'),
 'detsky': ('Dětské pokoje: inspirace a fotky dětských pokojů', 'Dětské pokoje od pokojíčku pro miminko po pokoj pro teenagera. Patrové postele, úložné prostory, pracovní kout a barvy, které děti nepřerostou za rok.'),
 'podkrovi': ('Podkroví: inspirace a fotky půdních vestaveb', 'Ložnice, obýváky a pracovny pod střechou. Střešní okna, viditelné trámy, šikminy využité pro úložné prostory. Půdní vestavbu vám postavíme v Plzni a celém Plzeňském kraji.'),
 'ostatni': ('Předsíně a pracovny: inspirace a fotky', 'Předsíně s vestavěnými skříněmi, domácí pracovny, šatny a prádelny. Malé místnosti, na kterých záleží každý den.'),
 'dum': ('Rodinné domy: inspirace a fotky moderních domů', 'Moderní rodinné domy, jaké se dnes staví v Česku: bungalovy, domy se sedlovou střechou, omítka, dřevo i cihla. Dům na klíč vám postavíme v Plzni a celém Plzeňském kraji.'),
 'drevostavba': ('Dřevostavby: inspirace a fotky moderních dřevostaveb', 'Moderní dřevostavby s modřínovým i černým obkladem, sedlové střechy a velká okna do zahrady. Dřevostavbu na klíč vám postavíme v Plzni a celém Plzeňském kraji.'),
}
hubs = []
for rk, (h1, lead) in HUB.items():
    if rk not in R:
        continue
    xs = best(rk)
    if not xs:
        continue
    slug = R[rk][3]
    path = '/galerie/%s/' % slug
    sc = SVCR.get(rk, _BYT)
    qk = {'obyvak': 'byt', 'jidelna': 'byt', 'ostatni': 'byt'}.get(rk, rk)
    qs = [q for q in QA if q[0] == qk][:4]
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q[1]), esc(q[2])) for q in qs)
    body = SV_CSS + """<p class="crumb"><a href="/">Galerie</a> › <a href="/galerie/">Podle místností</a> › %(rn)s</p>
<h1>%(h1)s</h1><p style="font-size:19px;max-width:820px">%(lead)s</p>
<p class="svl"><a href="/%(svp)s/" style="font-weight:800;color:var(--or)">%(svt)s →</a> · <a href="/#%(slug)s" style="font-weight:800;color:var(--or)">Všech %(n)d s filtry podle stylu a barvy →</a></p>
%(tem)s<div class="grid">%(grid)s</div>
<p><a class="btn" href="/#%(slug)s">Zobrazit všechny (%(n)d) →</a> <a class="btn o" href="/#poptavka">Chci to taky u sebe</a></p>
%(faqb)s""" % dict(rn=esc(R[rk][0]), h1=esc(h1), lead=esc(lead), svp=sc[3], svt=esc(sc[4]), slug=slug, n=len(xs), grid=''.join(card(x) for x in xs[:48]), tem=tema_karty(path),
                   faqb=('<article class="art sv"><h2>Časté otázky</h2><div class="faq">%s</div><p><a href="/poradna/">Celá poradna →</a></p></article>' % faq) if faq else '')
    ld = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': h1, 'url': SITE + path, 'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(xs[:48]),
           'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': '%s/inspirace/%s/' % (SITE, x['slug']), 'name': x['t']} for i, x in enumerate(xs[:48])]}},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'Galerie', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Podle místností', 'item': SITE + '/galerie/'},
              {'@type': 'ListItem', 'position': 3, 'name': R[rk][0]}]}]
    cov = xs[0]['cover']
    out[path] = page(path, '%s – inspirace a fotky | Plzeň, TOJAKO stavba' % h1.split(':')[0], ('%s %d inspirací.' % (lead.split('.')[0] + '.', len(xs)))[:160], body,
                     img(cov, 1200) + '&h=630&fit=crop&fm=jpg', ld, alt=h1)
    hubs.append('<a class="card" href="%s"><img src="%s" alt="%s" loading="lazy" width="400" height="300"><b>%s (%d)</b></a>' % (path, esc(img(cov, 500) + '&h=375&fit=crop'), esc(R[rk][0]), esc(R[rk][0]), len(xs)))
out['/galerie/'] = page('/galerie/', 'Inspirace podle místností: koupelny, kuchyně, domy | TOJAKO stavba',
                        '%d inspirací pro rekonstrukci a stavbu podle místností: koupelny, kuchyně, obýváky, ložnice, podkroví, domy a dřevostavby. Plzeň a Plzeňský kraj.' % len(items),
                        '<p class="crumb"><a href="/">Galerie</a> › Podle místností</p><h1>Inspirace podle místností</h1><p style="font-size:19px">%d fotek a galerií pro rekonstrukci bytu, domu i novostavbu. Vyberte místnost, najděte, co se vám líbí, a postavíme vám to v Plzni a celém Plzeňském kraji.</p><div class="grid">%s</div>' % (len(items), ''.join(hubs)))

# odkazy ze stránek služeb na tematické stránky (před závěrečnou výzvu)
for p, t in TEMATA:
    for z in t.get('odkaz_z', []):
        if '<div class="cta">' in out.get(z, ''):
            out[z] = out[z].replace('<div class="cta">', '<p><a href="%s" style="font-weight:800;color:var(--or)">%s: půdorysy a rozpočet →</a></p><div class="cta">' % (p, esc(t['kratce'])), 1)

# ------------------------------------------------------------------ zápis, úklid, sitemap
MAN = '_pages.json'
man = json.load(open(MAN, encoding='utf-8')) if os.path.exists(MAN) else {}
today = TODAY.isoformat()
for path, h in out.items():
    hs = hashlib.sha1(re.sub(r'G-\w+', '', h).encode()).hexdigest()[:16]
    if man.get(path, [None])[0] != hs:
        man[path] = [hs, today]
    fp = os.path.join(ROOT, path.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    old = open(fp, encoding='utf-8').read() if os.path.exists(fp) else None
    if old != h:
        open(fp, 'w', encoding='utf-8', newline='\n').write(h)

# stránky, které zmizely (sloučené galerie): smazat a vyřadit ze sitemapy
for base in ('inspirace', 'clanky', 'styly'):
    bd = os.path.join(ROOT, base)
    if not os.path.isdir(bd):
        continue
    for sub in os.listdir(bd):
        p = '/%s/%s/' % (base, sub)
        if os.path.isdir(os.path.join(bd, sub)) and p not in out:
            shutil.rmtree(os.path.join(bd, sub))
for p in list(man):
    if p not in out:
        del man[p]
json.dump(man, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)

home_mod = max([v[1] for v in man.values()] + [today])
# /inspirace/ jsou noindex (cizí fotky, podobné texty): do sitemapy nepatří
urls = [(SITE + '/', home_mod, '1.0')] + [(SITE + p, man[p][1], '0.8' if p.count('/') == 2 else '0.6') for p in sorted(out) if not p.startswith('/inspirace/') or p.split('/')[2] in INDEXED]
_hi = re.search(r'"image": \[([^\]]*)\]', open('index.html', encoding='utf-8').read())
HOME_IMGS = re.findall(r'"(https://images[^"]+)"', _hi.group(1))[:3] if _hi else []
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + ''.join(
    '<url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority>%s</url>\n' % (
        esc(u), m, pr, ''.join('<image:image><image:loc>%s</image:loc></image:image>' % esc(i) for i in (IMGS.get(u[len(SITE):]) or (HOME_IMGS if u == SITE + '/' else []))[:5]))
    for u, m, pr in urls) + '</urlset>\n'
open('sitemap.xml', 'w', encoding='utf-8', newline='\n').write(sm)
open('inspirace/slugs.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(SLUGS, ensure_ascii=False, separators=(',', ':')))

# blok Novinky v index.html (3 nejnovější články)
nov = ''
if arts:
    nov = ('<section id="novinky"><div class="w"><h2>Novinky a články</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;margin:14px 0">%s</div>'
           '<p><a href="/clanky/" style="font-weight:800;color:var(--or)">Všechny články →</a></p></div></section>') % ''.join(
        '<a href="/clanky/%s/" style="text-decoration:none;color:inherit">%s<b style="display:block;margin-top:8px;line-height:1.3">%s</b><small style="color:var(--mut)">%s</small></a>' % (
            a['slug'], ('<img src="%s" alt="" loading="lazy" style="width:100%%;aspect-ratio:4/3;object-fit:cover;border-radius:12px">' % esc((P[a['cid']]['url'] + '&w=500&h=375&fit=crop') if a['cid'] else a['cover'])) if a['cover'] else '',
            esc(a['t']), dcz(a['date'])) for a in arts[:3])
new_index = re.sub(r'<!--NOVINKY-->.*?<!--/NOVINKY-->', lambda m: '<!--NOVINKY-->' + nov + '<!--/NOVINKY-->', INDEX, flags=re.S)
if new_index != INDEX:
    open('index.html', 'w', encoding='utf-8', newline='').write(new_index)

print('stránek:', len(out), '· inspirací:', len(items), '· článků:', len(arts), '· v sitemapě:', len(urls), '· ceny z webu:', len(PR))
