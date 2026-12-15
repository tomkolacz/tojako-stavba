"""TOJAKO robot: nightly adds new Unsplash photos, removes dead links. Run: UNSPLASH_KEY=... python scripts/robot.py"""
import json,os,re,io,hashlib,urllib.request,urllib.parse,colorsys,random,datetime
from PIL import Image
NAMED=[('Bílá','#f3f1ec','bila'),('Krémová','#e9dfcc','bila'),('Béžová','#d4c0a1','bez'),('Písková','#c4a882','bez'),('Taupe','#8c7e6c','bez'),('Světle šedá','#c8c8c5','seda'),('Šedá','#8e8e8b','seda'),('Grafitová','#3e3e3e','cerna'),('Černá','#161616','cerna'),('Ořech','#6a4a30','hneda'),('Dub','#b18b5f','hneda'),('Čokoládová','#47301f','hneda'),('Terakota','#b5613f','barevna'),('Cihlová','#8e3f2c','barevna'),('Pudrová','#d8b6aa','bez'),('Hořčicová','#c59a3b','barevna'),('Olivová','#6b6e3e','zelena'),('Šalvějová','#9bab90','zelena'),('Lahvově zelená','#2f4a3a','zelena'),('Petrolejová','#2e5a5e','modra'),('Námořnická','#263548','modra'),('Holubí modrá','#7f95a9','modra'),('Mátová','#bfe0cf','zelena')]
def hx(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
def tolab(rgb):
    def f(c):
        c/=255;return ((c+0.055)/1.055)**2.4 if c>0.04045 else c/12.92
    r,g,b=map(f,rgb);x=(r*.4124+g*.3576+b*.1805)/.95047;y=r*.2126+g*.7152+b*.0722;z=(r*.0193+g*.1192+b*.9505)/1.08883
    F=lambda t:t**(1/3) if t>.008856 else 7.787*t+16/116
    return (116*F(y)-16,500*(F(x)-F(y)),200*(F(y)-F(z)))
def near(rgb):
    L=tolab(rgb);return min(NAMED,key=lambda n:sum((a-b)**2 for a,b in zip(L,tolab(hx(n[1])))))
def palette(path):
    im=Image.open(path).convert('RGB');im.thumbnail((120,120))
    q=im.quantize(colors=8,method=Image.Quantize.MEDIANCUT);pal=q.getpalette();cnt=sorted(q.getcolors(),reverse=True)
    out=[]
    for c,i in cnt:
        rgb=tuple(pal[i*3:i*3+3])
        if all(sum((a-b)**2 for a,b in zip(rgb,o[0]))>900 for o in out): out.append((rgb,c))
    tot=sum(c for _,c in out)
    return [('#%02x%02x%02x'%r,round(c/tot,3)) for r,c in out[:6]]
K=os.environ['UNSPLASH_KEY'];D=json.load(open('data.json'));P=D['P'];G=D['G']
# vyrazene fotky (rucni kontrola): smazat z dat a uz nikdy nepridat
BLOCK=set(json.load(open('blocked.json'))) if os.path.exists('blocked.json') else set()
for g in G:g['ids']=[i for i in g['ids'] if i not in BLOCK]
G[:]=[g for g in G if g['ids']]
for k in list(P):
    if k in BLOCK or P[k].get('s') in BLOCK:P.pop(k)
# rucne prerazene kategorie (napr. podkrovni loznice -> podkrovi), klic = prvni fotka galerie
RR=json.load(open('content/reroom.json')) if os.path.exists('content/reroom.json') else {}
for g in G:
    if g['ids'][0] in RR:g['r']=RR[g['ids'][0]]
Q=[('koupelna','scandinavian bathroom'),('koupelna','modern bathroom apartment'),('koupelna','small bathroom'),('koupelna','bathroom tiles wood'),('koupelna','walk-in shower'),
('kuchyne','scandinavian kitchen'),('kuchyne','small apartment kitchen'),('kuchyne','wood kitchen'),('kuchyne','white kitchen'),('kuchyne','green kitchen'),
('obyvak','scandinavian living room'),('obyvak','apartment living room'),('obyvak','japandi interior'),('obyvak','minimalist living room'),
('loznice','scandinavian bedroom'),('loznice','minimalist bedroom'),('loznice','attic bedroom'),('jidelna','dining room interior'),
('detsky','kids room'),('podkrovi','modern attic bedroom'),('ostatni','hallway interior'),('ostatni','home office'),
('dum','modern family house exterior'),('dum','gable house'),('drevostavba','modern timber house exterior'),('drevostavba','modern wooden house facade'),
('dum','european family house'),('dum','modern bungalow'),('dum','white house black roof'),('dum','brick house modern'),('dum','house with garden terrace'),('dum','scandinavian house exterior'),('dum','single family home facade'),
('drevostavba','modern timber frame house'),('drevostavba','wooden facade family house'),('drevostavba','scandinavian modern wooden house'),('drevostavba','larch cladding modern house'),('drevostavba','black wooden house modern'),
('podkrovi','attic bedroom skylight'),('podkrovi','loft bedroom skylight'),('podkrovi','modern attic living room'),('podkrovi','attic apartment interior'),('podkrovi','attic home office'),
('detsky','children bedroom'),('detsky','nursery interior'),('detsky','kids bedroom scandinavian'),('detsky','teen bedroom'),
('jidelna','dining table interior'),('jidelna','scandinavian dining room'),('jidelna','dining area kitchen'),
('podkrovi','attic bathroom'),('podkrovi','attic kitchen'),('podkrovi','sloped ceiling bedroom'),('podkrovi','skylight living room'),('podkrovi','mansard bedroom'),('podkrovi','loft conversion interior'),('podkrovi','dormer bedroom'),('podkrovi','slanted ceiling interior'),('podkrovi','roof window bedroom'),('podkrovi','attic kids room'),
('dum','minimalist house exterior'),('dum','modern house europe'),('dum','house gable roof modern'),('dum','white plaster house'),('dum','new build family house'),
('drevostavba','prefab wooden house'),('drevostavba','modern wooden cabin'),('drevostavba','wooden house scandinavia'),('drevostavba','timber clad house'),
('detsky','scandinavian kids room'),('detsky','girls bedroom interior'),('jidelna','modern dining room'),('jidelna','dining room pendant lamp'),('ostatni','modern hallway'),('ostatni','mudroom'),
('ostatni','entryway interior'),('ostatni','staircase interior'),('ostatni','walk-in closet'),('ostatni','laundry room')]
MIN_PER_ROOM=100
BAD=re.compile(r'\b(man|woman|person|people|girl|boy|dog|cat|hotel|restaurant|cafe|store|shop|church|cathedral|chapel|dome|basilica|mosque|temple|monastery|castle|palace|station|railway|train|museum|library|warehouse|factory|mall|airport|office building|skyscraper|tower|atrium|abandoned|derelict|ruin|ruins|decay|decaying|dilapidated|dusty|haunted|creepy|spooky|barn|shed|hut|treehouse|tree house|tent|camping|birdhouse|construction|scaffold|scaffolding|frame of|framing|close-up|closeup|book|laptop|toy|drawing|illustration|render|3d|palm|palms|beach|pool|villa|mansion|new york|texas|california|florida)\b',re.I)
# pokojove fotky musi ukazovat zarizeny obytny interier
ROOMOK=re.compile(r'\b(bed|beds|bedroom|sofa|couch|armchair|chair|chairs|table|desk|bathtub|tub|shower|sink|toilet|vanity|cabinet|cabinets|counter|countertop|kitchen|bathroom|living room|dining|shelf|shelves|bookshelf|wardrobe|closet|crib|bunk)\b',re.I)
HOUSEOK=re.compile(r'\b(house|home|cottage|bungalow|cabin|residence|facade)\b',re.I)
OLD=re.compile(r'\b(old|antique|historic|vintage|rustic|log|traditional|ancient|weathered)\b',re.I)
SQ=[('scandinav','skan'),('nordic','skan'),('japandi','prir'),('minimal','min'),('industrial','ind'),('loft','ind'),('rustic','rust'),('cabin','rust'),('wood','prir'),('luxur','lux'),('marble','lux'),('classic','klas'),('vintage','klas')]
KW=[('marble','mramor'),('stone','kamen'),('concrete','beton'),('brick','cihla'),('tile','obklad'),('wood','drevo'),('glass','sklo')]
DEFM={'koupelna':'obklad','kuchyne':'lak','obyvak':'malba','loznice':'malba','jidelna':'drevo','detsky':'malba','podkrovi':'drevo','ostatni':'malba','dum':'omitka','drevostavba':'drevo'}
AREA={'koupelna':(4,9),'kuchyne':(8,16),'obyvak':(18,32),'loznice':(11,18),'jidelna':(10,18),'detsky':(9,14),'podkrovi':(25,50),'ostatni':(6,12),'dum':(100,160),'drevostavba':(80,140)}
PPM={'koupelna':46000,'kuchyne':21000,'obyvak':9000,'loznice':8000,'jidelna':9000,'detsky':8000,'podkrovi':16000,'ostatni':8000,'dum':44000,'drevostavba':40000}
def get(u,hdr=True):
    r=urllib.request.Request(u,headers={'Authorization':'Client-ID '+K,'Accept-Version':'v1'} if hdr else {'User-Agent':'tojako-robot'})
    return urllib.request.urlopen(r,timeout=30)
# 1) dead links: check a rotating slice of photos each night
ids=sorted(P);random.seed(datetime.date.today().toordinal());dead=[]
for k in random.sample(ids,min(150,len(ids))):
    try:
        req=urllib.request.Request(P[k]['url']+'&w=40',method='HEAD',headers={'User-Agent':'tojako-robot'});urllib.request.urlopen(req,timeout=20)
    except urllib.error.HTTPError as e:
        if e.code in(404,410):dead.append(k)
    except Exception:pass
if dead:
    G[:]=[g for g in G if not any(i in dead for i in g['ids'])]
    for k in dead:P.pop(k,None)
# 2) new photos: a few queries per night, next result page each time
st=D.setdefault('robot',{'page':{}});added=0;budget=int(os.environ.get('ROBOT_QUERIES','12'))
import collections
cnt=collections.Counter(g['r'] for g in G);weak=[x for x in Q if cnt[x[0]]<MIN_PER_ROOM];rest=[x for x in Q if cnt[x[0]]>=MIN_PER_ROOM]
random.shuffle(weak);random.shuffle(rest);weak.sort(key=lambda x:cnt[x[0]])
print('weak rooms',{r:cnt[r] for r in sorted({x[0] for x in weak})})
KNOWN={v.get('s') for v in P.values()}  # stejná fotka může být v P pod jiným klíčem (id fotky vs. slug)
# kontrola obsahu fotky modelem CLIP (scripts/clipcheck.py); bez modelu robot nic nepřidá
try:
    import sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from clipcheck import check as vcheck
except Exception as e:
    print('CLIP nedostupny, nove fotky se nepridaji:',e);vcheck=None
REJ=st.setdefault('rej',{})
for room,q in ((weak+rest)[:budget] if vcheck else []):
    pg=st['page'].get(q,0)+1;st['page'][q]=pg
    try:d=json.load(get('https://api.unsplash.com/search/photos?'+urllib.parse.urlencode(dict(query=q,per_page=30,page=pg,content_filter='high'))))
    except Exception as e:print('api',e);break
    for x in d['results']:
        k=x['id'];alt=x.get('alt_description') or ''
        if k in P or k in KNOWN or k in BLOCK or k in REJ or BAD.search(alt) or x.get('likes',0)<3:continue
        if room in('dum','drevostavba'):
            if not HOUSEOK.search(alt) or OLD.search(alt):continue
        elif not ROOMOK.search(alt) and cnt[room]>=MIN_PER_ROOM:continue  # slabé kategorie hlídá hlavně CLIP
        try:
            im=Image.open(get(x['urls']['raw']+'&w=360&h=260&fit=crop&fm=jpg&q=60',False)).convert('RGB');buf='/tmp/r.jpg';im.save(buf)
            from PIL import ImageStat
            if sum(ImageStat.Stat(im.convert('L')).mean)<85:continue  # tmave fotky (pudy, sklepy) nechceme
            ok,info=vcheck(Image.open(get(x['urls']['raw']+'&w=400&fm=jpg&q=70',False)),room)
            if not ok:
                REJ[k]=info.get('why','');print('vyrazeno',room,k,info);continue
            pal=palette(buf)
        except Exception as e:print('chyba',k,e);continue
        t=(q+' '+alt).lower();s=next((v for a,v in SQ if a in t),'mod');m=next((v for a,v in KW if a in t),DEFM[room])
        h=int(hashlib.md5(k.encode()).hexdigest(),16);a0,a1=AREA[room];area=a0+h%(a1-a0+1)
        named=[];seen=set()
        for hh,_ in pal:
            nm=near(hx(hh))
            if nm[0] not in seen:seen.add(nm[0]);named.append([nm[0],hh])
        p=area*PPM[room];p=int(round(p/1e5)*1e5 if p>2e6 else round(p/5000)*5000)
        P[k]=dict(f=k,ar=round(x['width']/x['height'],3),n=x['user']['name'],u=x['user']['username'],s=k,pal=pal,src='u',url=x['urls']['raw']+'&auto=format&fm=webp&q=70',new=str(datetime.date.today()))
        G.append(dict(g=len(G),home=max(g['home'] for g in G)+1,r=room,ids=[k],s=s,c=near(hx(named[0][1]))[2],m=m,t=2,p=p,a=area,w=3,l=0.45,pal=named[:5]));added+=1
for i,g in enumerate(G):g['g']=i
from merge import dedupe,apply_split
apply_split(D);dedupe(D)
if added:
    from merge import merge
    merge(D,only={k for k,v in P.items() if v.get('new')==str(datetime.date.today())})
D['v']=D.get('v',1)+1
json.dump(D,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
print('dead',len(dead),'added',added,'total',len(G))
