#!/usr/bin/env python3
"""Tematické stránky (content/temata/*.json): vybrané fotky s komentářem, vlastní půdorysy a rozpočet z výměr.
Volá je pages.py. Rozměry v metrech, počátek vlevo nahoře uvnitř místnosti."""
import html

esc = lambda s: html.escape(str(s), quote=True)
M = 100  # px na metr
W_ = 0.10  # tloušťka obvodových příček v kresbě


def cz(x, n=2):
    return ('%.*f' % (n, x)).replace('.', ',')


def kc(x):
    return '{:,.0f}'.format(round(x / 100.0) * 100).replace(',', '\u00a0')


def _r(x, y, w, h, cls, rx=0):
    return '<rect class="%s" x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%d"/>' % (cls, x * M, y * M, w * M, h * M, rx)


def _t(x, y, s, cls='pt', rot=0):
    ls = s.split('|')
    y0 = y * M - (len(ls) - 1) * 6.5
    return '<text class="%s" x="%.1f" y="%.1f"%s>%s</text>' % (
        cls, x * M, y0, ' transform="rotate(%d %.1f %.1f)"' % (rot, x * M, y * M) if rot else '',
        ''.join('<tspan x="%.1f" dy="%s">%s</tspan>' % (x * M, '0' if i == 0 else '13', esc(l)) for i, l in enumerate(ls)))


def _wc(x, y, w, h, r):
    """WC zády ke stěně r: h(orní), p(ravá), d(olní), l(evá)."""
    a, b = (w, h) if r in 'hd' else (h, w)  # šířka, hloubka
    return '<path class="pf" transform="translate(%.1f %.1f) rotate(%d)" d="M%.1f %.1fh%.1fv%.1fa%.1f %.1f 0 0 1 %.1f 0z"/>' % (
        (x + w / 2) * M, (y + h / 2) * M, {'h': 0, 'p': 90, 'd': 180, 'l': 270}[r], -a * M / 2, -b * M / 2, a * M, (b - a * .6) * M, a * M / 2, a * M * .6, -a * M)


def _hrana(x, y, w, h, st):
    """Úsečka na hraně obdélníku: h, d, l, p."""
    x1, y1, x2, y2 = {'h': (x, y, x + w, y), 'd': (x, y + h, x + w, y + h), 'l': (x, y, x, y + h), 'p': (x + w, y, x + w, y + h)}[st]
    return 'M%.1f %.1fL%.1f %.1f' % (x1 * M, y1 * M, x2 * M, y2 * M)


def _fix(f):
    """Zařizovací předmět: druh k, x, y, šířka w, výška h, popisek t."""
    k, x, y, w, h = f['k'], f['x'], f['y'], f['w'], f['h']
    s = ''
    if k == 'vana':
        s = _r(x, y, w, h, 'pf', 4) + _r(x + .07, y + .07, w - .14, h - .14, 'pi', 24)
        cx, cy = (x + w - .22, y + h / 2) if w > h else (x + w / 2, y + .22)
        s += '<circle class="pi" cx="%.1f" cy="%.1f" r="3"/>' % (cx * M, cy * M)
    elif k == 'sprcha':
        s = _r(x, y, w, h, 'pw')
        s += {'h': _r(x + .08, y + .06, w - .16, .06, 'pi', 2), 'd': _r(x + .08, y + h - .12, w - .16, .06, 'pi', 2),
              'l': _r(x + .06, y + .08, .06, h - .16, 'pi', 2), 'p': _r(x + w - .12, y + .08, .06, h - .16, 'pi', 2)}[f.get('zlab', 'h')]
        for g in f.get('sklo', ['p']):  # strana, nebo [x, y, délka, 'v'|'s'] pro kus skla
            s += '<path class="pg" d="%s"/>' % (_hrana(x, y, w, h, g) if isinstance(g, str) else 'M%.1f %.1f%s%.1f' % (g[0] * M, g[1] * M, 'h' if g[3] == 'v' else 'v', g[2] * M))
    elif k == 'umyvadlo':
        s = _r(x, y, w, h, 'pf', 3)
        s += '<ellipse class="pi" cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f"/>' % ((x + w / 2) * M, (y + h / 2) * M, min(w * .33, .3) * M, min(h * .33, .3) * M)
    elif k == 'pracka':
        s = _r(x, y, w, h, 'pf', 3) + '<circle class="pi" cx="%.1f" cy="%.1f" r="%.1f"/>' % ((x + w / 2) * M, (y + h / 2) * M, min(w, h) * M * .32)
    elif k == 'wc':
        s = _wc(x, y, w, h, f.get('r', 'h'))
    elif k in ('skrin', 'linka'):  # skříň, kus linky, ostrůvek
        s = _r(x, y, w, h, 'pf' if k == 'linka' else 'pt2')
    elif k == 'drez':
        s = _r(x, y, w, h, 'pi', 6) + '<circle class="pi" cx="%.1f" cy="%.1f" r="3"/>' % ((x + w / 2) * M, (y + h / 2) * M)
    elif k == 'varna':
        s = _r(x, y, w, h, 'pi', 4) + ''.join('<circle class="pi" cx="%.1f" cy="%.1f" r="%.1f"/>' % ((x + w * i) * M, (y + h * j) * M, min(w, h) * M * .17) for i in (.27, .73) for j in (.27, .73))
    elif k == 'stul':
        s = _r(x, y, w, h, 'pn', 6)
    elif k == 'zidle':
        s = _r(x, y, w, h, 'pi', 10)
    elif k == 'pohovka':
        s = _r(x, y, w, h, 'pn', 10) + _r(x + .12, y + .12, w - .24, h - .24, 'pi', 8)
    if f.get('t'):
        s += _t(f.get('tx', x + w / 2), f.get('ty', y + h / 2) + .04, f['t'], 'pt', -90 if f.get('rot') else 0)
    return s


def _otvor(d, A, B, okno=False):
    """Dveře (s: stěna h/d/l/p, x: poloha podél stěny, w: šířka, pant l/p = začátek/konec, ven) nebo okno."""
    s, x, w = d.get('s', 'd'), d['x'], d['w']
    P = {'d': lambda t, o: (t, B + o), 'h': lambda t, o: (t, -o), 'l': lambda t, o: (-o, t), 'p': lambda t, o: (A + o, t)}[s]
    (x1, y1), (x2, y2) = P(x, -.005), P(x + w, W_ + .005)
    o = _r(min(x1, x2), min(y1, y2), abs(x2 - x1), abs(y2 - y1), 'pp')
    q = lambda p: '%.1f %.1f' % (p[0] * M, p[1] * M)
    if okno:
        return o + ''.join('<path class="po" d="M%sL%s"/>' % (q(P(x, k)), q(P(x + w, k))) for k in (0, W_ / 2, W_))
    if d.get('volny'):  # průchod bez dveří
        return o
    hz, jm = (x, x + w) if d.get('pant', 'l') == 'l' else (x + w, x)
    o0, o1 = (W_, W_ + w) if d.get('ven', True) else (0, -w)
    H, L, J = P(hz, o0), P(hz, o1), P(jm, o0)
    cr = (L[0] - H[0]) * (J[1] - H[1]) - (L[1] - H[1]) * (J[0] - H[0])
    return o + '<path class="pd" d="M%sL%s"/><path class="pa" d="M%sA%.1f %.1f 0 0 %d %s"/>' % (q(H), q(L), q(L), w * M, w * M, 1 if cr > 0 else 0, q(J))


def pudorys(v):
    """SVG půdorys varianty."""
    A, B = v['a'], v['b']
    o = [_r(-W_, -W_, A + 2 * W_, B + 2 * W_, 'pz'), _r(0, 0, A, B, 'pp')]
    for x, y, w, h in v.get('pricky', []):
        o.append(_r(x, y, w, h, 'pz'))
    for x, y, w, h, t in v.get('plochy', []):  # předstěny, police
        o.append(_r(x, y, w, h, 'ps') + (_t(x + w / 2, y + h / 2 + .04, t) if t else ''))
    s = v.get('sachta')
    if s:
        o.append(_r(s[0], s[1], s[2], s[3], 'ps') + _t(s[0] + s[2] / 2, s[1] + s[3] / 2 + .04, 'šachta'))
    o += [_otvor(d, A, B, True) for d in v.get('okna', [])]
    o += [_fix(f) for f in v['vybaveni']]
    for y, t, x in v.get('vysky', []):  # čára výšky pod šikminou
        o.append('<path class="ph" d="M0 %.1fH%.1f"/>' % (y * M, A * M) + _t(x, y - .04, t, 'pq'))
    for x, y, t in v.get('texty', []):
        o.append(_t(x, y, t))
    o += [_otvor(d, A, B) for d in v['dvere']]
    for x1, x2, y in v.get('koty', []):  # vodorovné kóty
        o.append('<path class="pk" d="M%.1f %.1fH%.1fM%.1f %.1fv8M%.1f %.1fv8"/>' % (x1 * M, y * M, x2 * M, x1 * M, y * M - 4, x2 * M, y * M - 4))
        o.append(_t((x1 + x2) / 2, y - .06, cz(x2 - x1), 'pq'))
    x = -.32
    o.append('<path class="pk" d="M%.1f 0V%.1fM%.1f 0h8M%.1f %.1fh8"/>' % (x * M, B * M, x * M - 4, x * M - 4, B * M) + _t(x - .06, B / 2, cz(B), 'pq', -90))
    for y1, y2, x in v.get('kotyv', []):  # svislé kóty uvnitř
        o.append('<path class="pk" d="M%.1f %.1fV%.1fM%.1f %.1fh8M%.1f %.1fh8"/>' % (x * M, y1 * M, y2 * M, x * M - 4, y1 * M, x * M - 4, y2 * M) + _t(x + .17, (y1 + y2) / 2 + .04, cz(y2 - y1), 'pq'))
    ven = lambda st: max([d['w'] * M for d in v['dvere'] if d.get('s', 'd') == st and d.get('ven', True) and not d.get('volny')] or [0])
    R, D = 24 + ven('p'), 24 + ven('d')
    lv = 62 if v.get('pismo') else 52  # místo na větší kótu vlevo
    sir = A * M + lv + R
    pis = v.get('pismo') or min(16, max(13, 10.5 * sir / 335))  # písmo na mobilu: široký půdorys se zmenší víc, proto větší
    return '<svg class="pud" style="--pm:%.1fpx%s" viewBox="%d %d %d %d" role="img" aria-label="%s">%s</svg>' % (pis, ';--pd:16px' if v.get('pismo') else '', -lv, -48, sir, B * M + 48 + D, esc(v['alt']), ''.join(o))


def rozpocet(v):
    """Řádky [název, výměra nebo None, jednotka, cena od, cena do] -> tabulka a součet."""
    lo = hi = 0
    tr = []
    for n, q, j, a, b in v['polozky']:
        k = q or 1
        lo += a * k
        hi += b * k
        tr.append('<tr><td>%s</td><td>%s</td><td>%s–%s</td></tr>' % (esc(n), ('%s\u00a0%s' % (cz(q, 1), esc(j))) if q else esc(j), kc(a * k), kc(b * k)))
    r = lambda x: int(round(x / 5000.0) * 5000)
    return tr, r(lo), r(hi)


CSS = """<style>.tm{max-width:1120px}.tm h2{margin-top:52px}.tm .tx{max-width:760px}.tm .auth{color:var(--mut);font-size:15px}
.pfs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin:18px 0}.pfs>section{border:1px solid var(--line);border-radius:14px;padding:20px;background:#fff}
.pfs h3{margin:0 0 4px;font-size:22px}@media(min-width:821px){.pfs h3{min-height:2.4em}}.pfs p{margin:8px 0}.pud{display:block;width:100%;height:auto;max-height:440px;margin:12px 0}
.pud .pz{fill:#3a332d}.pud .pp{fill:#fff}.pud .ps{fill:#e3dcd3;stroke:#3a332d;stroke-width:1}.pud .pf{fill:#fbf6ef;stroke:#3a332d;stroke-width:1.5}.pud .pi{fill:#fff;stroke:#8d8378;stroke-width:1}
.pud .pw{fill:#e4eef2;stroke:#3a332d;stroke-width:1}.pud .pg{stroke:#2b7fa3;stroke-width:4;fill:none}.pud .pt2{fill:#efe4d3;stroke:#3a332d;stroke-width:1.5}.pud .pn{fill:#ead9c2;stroke:#3a332d;stroke-width:1.2}.pud .po{stroke:#2b7fa3;stroke-width:1.5;fill:none}.pud .ph{stroke:#b5470f;stroke-width:1.5;stroke-dasharray:7 5;fill:none}.pud .pd{stroke:#3a332d;stroke-width:3}.pud .pa{stroke:#8d8378;stroke-width:1;fill:none;stroke-dasharray:4 3}
.pud .pk{stroke:#b5470f;stroke-width:1;fill:none}.pud text{font:600 var(--pd,11.5px) Inter,Arial,sans-serif;text-anchor:middle;fill:#1d1a17;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}.pfs>section{display:flex;flex-direction:column}.pud .pq{fill:#b5470f;font-weight:800;font-size:var(--pd,12.5px)}
.tbl{overflow-x:auto}.tm table{border-collapse:collapse;width:100%;font-size:16px;font-variant-numeric:tabular-nums}.tm td,.tm th{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.tm .cen td:nth-child(n+2),.tm .cen th:nth-child(n+2){text-align:right;white-space:nowrap}.tm .cen tr.sum td{font-weight:800;border-bottom:0;border-top:2px solid #1d1a17}
.fts{columns:3 300px;column-gap:20px;margin:18px 0}.fts figure{break-inside:avoid;margin:0 0 22px;display:inline-block;width:100%}.fts img{width:100%;height:auto;display:block;border-radius:12px}
.fts figcaption{font-size:16px;line-height:1.5;margin-top:8px}.fts figcaption b{display:block;font-size:17px}.fts small{display:block;color:var(--mut);font-size:12px;margin-top:4px}
.kom{border-radius:14px;background:var(--sand);padding:22px 24px;margin:26px 0}.kom p{margin:6px 0;font-size:19px}
.hr{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:36px;align-items:center}.hr figure{margin:0}.hr img{width:100%;height:auto;max-height:520px;object-fit:cover;border-radius:14px;display:block}.hr figcaption{font-size:15px;line-height:1.5;margin-top:8px}.hr figcaption b{display:block;font-size:17px}.hr small{display:block;color:var(--mut);font-size:12px;margin-top:4px}@media(max-width:820px){.hr,.pfs{grid-template-columns:minmax(0,1fr);gap:20px}.hr img{max-height:420px}.pfs>section{padding:16px 12px}.tm .tbl td,.tm .tbl th{font-size:14px;padding:8px 3px}.tm .cen td,.tm .cen th{font-size:13px}.pud{width:calc(100% + 16px);margin-left:-8px}.pud text,.pud .pq{font-size:var(--pm,13px)}}</style>"""


def stranka(t, foto, cta, nahled=False):
    """Tělo stránky. foto(id) -> (url obrázku, šířka, výška, odkaz na detail, HTML autora)."""
    ps = lambda xs: ''.join('<p>%s</p>' % x for x in xs)
    V = []
    for v in t['varianty']:
        V.append('<section><h3>%s</h3><p>%s</p>%s%s</section>' % (esc(v['n']), v['pro'], pudorys(v), ps(v['text'])))
    B, S = [], []
    for v in t['varianty']:
        tr, lo, hi = rozpocet(v)
        S.append((v['n'], lo, hi))
        B.append('<section><h3>%s</h3><div class="tbl"><table class="cen"><tr><th>Položka</th><th>Rozsah</th><th>Kč s DPH</th></tr>%s<tr class="sum"><td>Celkem zhruba</td><td colspan="2">%s–%s</td></tr></table></div></section>' % (
            esc(v['n']), ''.join(tr), kc(lo), kc(hi)))
    P = t['porovnani']
    por = '<div class="tbl"><table><tr>%s</tr>%s<tr><td>Orientační cena</td>%s</tr></table></div>' % (
        ''.join('<th>%s</th>' % esc(x) for x in P[0]), ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % esc(x) for x in r) for r in P[1:]),
        ''.join('<td>%s–%s\u00a0Kč</td>' % (kc(a), kc(b)) for _, a, b in S))
    F = []
    for f in t['fotky']:
        u, w, h, odk, aut = foto(f['id'])
        F.append('<figure><a href="%s"><img src="%s" alt="%s" loading="lazy" width="%d" height="%d"></a><figcaption><b>%s</b>%s<small>%s</small></figcaption></figure>' % (
            esc(odk), esc(u), esc(f['alt']), w, h, esc(f['n']), esc(f['t']), aut))
    kom = ''
    if t.get('komentar'):
        kom = '<div class="kom"><b>Komentář architekta</b>%s</div>' % ps(t['komentar'])
    elif nahled:
        kom = '<div class="kom" style="outline:2px dashed #b5470f"><b>Komentář architekta</b><p>Sem přijde Tomův komentář: co lidé u malé koupelny nejčastěji zkazí. Dokud ho nemáme, na ostrém webu se tenhle rámeček neukáže.</p></div>'
    return CSS + """<article class="art tm"><p class="crumb"><a href="/">Galerie</a> › <a href="/galerie/%(ms)s/">%(mn)s</a> › %(kr)s</p>
<div class="hr"><div><h1>%(h1)s</h1><p style="font-size:20px">%(lead)s</p><p class="auth">%(auth)s</p></div>%(hero)s</div>
<h2>%(hv)s</h2><div class="tx">%(uv)s</div><div class="pfs">%(v)s</div>%(por)s%(kom)s
<h2>%(hf)s</h2><div class="tx">%(uf)s</div><div class="fts">%(f)s</div>
<h2>%(hb)s</h2><div class="tx">%(ub)s</div><div class="pfs">%(b)s</div>
<div class="tx">%(sek)s<h2>Časté otázky</h2><div class="faq">%(faq)s</div>%(cta)s</div></article>""" % dict(
        kr=esc(t['kratce']), ms=t.get('mistnost', 'koupelny'), mn={'koupelny': 'Koupelny', 'kuchyne': 'Kuchyně'}[t.get('mistnost', 'koupelny')], h1=esc(t['h1']), lead=t['lead'], auth=esc(t['autor']), hv=esc(t['hvar']), uv=ps(t['uvar']), v=''.join(V), por=por, kom=kom,
        hf=esc(t['hfot']), uf=ps(t['ufot']), f=''.join(F[1:]), hero=F[0].replace(' loading="lazy"', ''), hb=esc(t['hroz']), ub=ps(t['uroz']), b=''.join(B),
        sek=''.join('<h2>%s</h2>%s' % (esc(a), ps(b)) for a, b in t['sekce']),
        faq=''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), esc(a)) for q, a in t['faq']), cta=cta)
