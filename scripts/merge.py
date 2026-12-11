"""Group photos of the same interior/house into one gallery.
Same photographer + same room type (houses together) + very similar colours = one gallery
with one price. Run: python scripts/merge.py  (robot.py calls merge(D) after adding photos)."""
import json,os,io,collections,statistics,urllib.request,concurrent.futures as cf
from PIL import Image
LINK,ALL,MAXN=0.76,0.70,10
EXT=0.45  # house exteriors vary more (sky, angle): looser, but same named photographer only
GENERIC={'Pexels','?',''}
RG={'dum':'ext','drevostavba':'ext'}
def _thumb(p):
    u=p['url']
    u=u.split('?')[0]+'?auto=compress&w=96&h=96&fit=crop' if p.get('src')=='p' else u+('&' if '?' in u else '?')+'w=96&h=96&fit=crop&fm=jpg&q=60'
    try:
        im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'tojako-robot'}),timeout=30).read())).convert('RGB').resize((48,48))
    except Exception:return None
    h=[0]*512
    for r,g,b in im.getdata():h[(r>>5)*64+(g>>5)*8+(b>>5)]+=1
    n=sum(h);return [x/n for x in h]
HERE=os.path.dirname(os.path.abspath(__file__))
def _split_map():
    f=os.path.join(HERE,'..','split.json')
    return json.load(open(f,encoding='utf-8')) if os.path.exists(f) else {}
def _when(p,i):
    """Čas nahrání (Unsplash, s) nebo číslo fotky (Pexels): fotky z jednoho focení jsou blízko sebe."""
    import re
    if p.get('src')=='p':
        n=re.sub(r'\D','',str(p.get('s') or i));return ('p',int(n) if n else None)
    m=re.search(r'photo-(\d{13})',p.get('url',''));return ('u',int(m.group(1))//1000 if m else None)
NEAR={'u':3600,'p':60}  # stejné focení: do hodiny (Unsplash), čísla fotek do 60 (Pexels)
def _near(P,a,b):
    x=[_when(P[i],i) for i in a];y=[_when(P[i],i) for i in b]
    return any(k1==k2 and v1 is not None and v2 is not None and abs(v1-v2)<=NEAR[k1] for k1,v1 in x for k2,v2 in y)
def apply_split(D,log=print):
    """Ručně prošlé rozdělení (split.json: id fotky -> skupina): fotky různých skupin nesmí být v jedné galerii."""
    SP=_split_map();P,G=D['P'],D['G'];add=[];top=max([g.get('home',0) for g in G]+[0])
    for g in G:
        if len(g['ids'])<2:continue
        L=[SP.get(i) for i in g['ids']]
        if not any(L):continue
        first=next(l for l in L if l);by={}
        for i,l in zip(g['ids'],L):by.setdefault(l or first,[]).append(i)
        if len(by)<2:continue
        k0=L[0] or first;g['ids']=by[k0]
        for k,ids in by.items():
            if k==k0:continue
            n=dict(g);n['ids']=ids;n.pop('f',None);top+=1;n['home']=top;add.append(n)
    for n in add:n['g']=len(G);G.append(n)
    if add:log('split: %d nových galerií z ručního rozdělení'%len(add))
    return len(add)
def dedupe(D,log=print):
    """Stejná fotka pod dvěma klíči (id fotky a slug z Unsplash): nechá první výskyt, druhý smaže."""
    P,G=D['P'],D['G'];key=lambda i:P[i].get('s') or i;seen={};drop=set()
    for g in sorted(G,key=lambda g:g['g']):
        keep=[]
        for i in g['ids']:
            if i not in P:continue
            k=key(i)
            if k in seen and seen[k]!=i:drop.add(i);continue
            seen.setdefault(k,i)
            if i not in keep:keep.append(i)
        g['ids']=keep
    for i in drop:
        if i not in seen.values():P.pop(i,None)
    n0=len(G);G[:]=[g for g in G if g['ids']]
    for i,g in enumerate(G):g['g']=i
    if drop or n0!=len(G):log('dedupe: odstraněno duplicitních fotek %d, prázdných galerií %d'%(len(drop),n0-len(G)))
    return len(drop)

def merge(D,only=None,log=print):
    """only: set of photo ids added this run -> look only at their groups (full pass when None)"""
    P,G=D['P'],D['G'];SP=_split_map()
    who=lambda g:(P[g['ids'][0]].get('u') or P[g['ids'][0]].get('n') or '?')
    by=collections.defaultdict(list)
    for g in G:by[(who(g),RG.get(g['r'],g['r']))].append(g)
    if only is not None:by={k:v for k,v in by.items() if any(i in only for g in v for i in g['ids'])}
    need={i for gs in by.values() if len(gs)>1 for g in gs for i in g['ids']}
    with cf.ThreadPoolExecutor(12) as ex:F=dict(zip(need,ex.map(lambda k:_thumb(P[k]),need)))
    sim=lambda a,b:sum(min(x,y) for x,y in zip(a,b))
    gone=set();merged=0
    for (w,grp),gs in by.items():
        if len(gs)<2 or w in GENERIC:continue
        L,A=(EXT,EXT) if grp=='ext' else (LINK,ALL)
        cl=[[g] for g in gs]
        fe=lambda c:[F[i] for g in c for i in g['ids'] if F.get(i)]
        changed=True
        while changed:
            changed=False;best=None
            for i in range(len(cl)):
                for j in range(i+1,len(cl)):
                    a,b=fe(cl[i]),fe(cl[j])
                    if not a or not b or len(a)+len(b)>MAXN:continue
                    ia=[x for g in cl[i] for x in g['ids']];ib=[x for g in cl[j] for x in g['ids']]
                    la={SP[x] for x in ia if x in SP};lb={SP[x] for x in ib if x in SP}
                    if la and lb and la!=lb:continue  # ručně rozdělené
                    if not _near(P,ia,ib):continue  # jen fotky ze stejného focení
                    s=[sim(x,y) for x in a for y in b]
                    if max(s)>=L and min(s)>=A and (best is None or max(s)>best[0]):best=(max(s),i,j)
            if best:
                _,i,j=best;cl[i]+=cl.pop(j);changed=True
        for c in cl:
            if len(c)<2:continue
            c.sort(key=lambda g:g['g']);k=c[0]
            for g in c[1:]:
                k['ids']+= [i for i in g['ids'] if i not in k['ids']];gone.add(g['g'])
            k['p']=int(statistics.median(g['p'] for g in c));k['a']=int(statistics.median(g['a'] for g in c)) if all(g.get('a') for g in c) else k.get('a')
            k['p']=int(round(k['p']/1e5)*1e5 if k['p']>2e6 else round(k['p']/5000)*5000)
            merged+=1
    G[:]=[g for g in G if g['g'] not in gone]
    for i,g in enumerate(G):g['g']=i
    log('merge: %d galleries formed, %d removed, total %d'%(merged,len(gone),len(G)))
if __name__=='__main__':
    D=json.load(open('data.json',encoding='utf-8'));apply_split(D);dedupe(D)
    D['v']=D.get('v',1)+1;json.dump(D,open('data.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
