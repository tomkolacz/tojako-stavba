"""Jedinečné titulky inspirací podle toho, co je na fotce (styl, místnost, prvek, materiál, barvy).
Výstup titles.json: {id_titulni_fotky: "titulek s malým písmenem na začátku"}.
Už přidělené titulky se nemění (kvůli Googlu), nové galerie dostanou první volnou variantu.
Spouští robot po robot.py a před pages.py: python scripts/titles.py"""
import json,os,re
D=json.load(open('data.json',encoding='utf-8'));G=D['G'];P=D['P']
FT=json.load(open('content/ft.json',encoding='utf-8')) if os.path.exists('content/ft.json') else {}
OLD=json.load(open('titles.json',encoding='utf-8')) if os.path.exists('titles.json') else {}
R={'koupelna':('koupelna','f'),'kuchyne':('kuchyně','f'),'obyvak':('obývák','m'),'loznice':('ložnice','f'),'dum':('dům','m'),'drevostavba':('dřevostavba','f'),'jidelna':('jídelna','f'),'detsky':('dětský pokoj','m'),'podkrovi':('podkroví','n'),'ostatni':('předsíň a pracovna','f')}
S={'mod':('moderní','moderní'),'skan':('skandinávská','skandinávský'),'prir':('japandi','japandi'),'min':('minimalistická','minimalistický'),'lux':('luxusní','luxusní'),'klas':('klasická','klasický'),'rust':('rustikální','rustikální'),'ind':('industriální','industriální')}
MW={'lak':'s lakovanými dvířky','malba':'s čistými stěnami','drevo':'se dřevem','obklad':'s velkým obkladem','mramor':'s mramorem','kamen':'s kamenem','beton':'s betonovou stěrkou','sklo':'s velkými okny','kov':'s kovovými detaily','cihla':'s cihlou','omitka':'s omítnutou fasádou'}
FEAT={'os':'s ostrůvkem','kr':'s krbem','tr':'s trámy','sc':'se schodištěm','va':'s vanou','sp':'se sprchovým koutem','dv':'se dvěma umyvadly','pd':'s LED podhledem','vs':'s vestavěnými skříněmi','tv':'s TV stěnou','sa':'se saunou','ok':'s velkými okny','st':'s jídelním stolem','kv':'s koupelnovým nábytkem'}
FORDER=['kv','os','kr','tr','sc','sa','dv','va','sp','vs','tv','pd','ok','st']
GEN0={'Bílá':'bílé','Krémová':'krémové','Béžová':'béžové','Písková':'pískové','Taupe':'taupe','Světle šedá':'světle šedé','Šedá':'šedé','Grafitová':'grafitové','Černá':'černé','Ořech':'ořechu','Dub':'dubu','Čokoládová':'čokoládové','Terakota':'terakoty','Cihlová':'cihlové','Pudrová':'pudrové','Hořčicová':'hořčicové','Olivová':'olivové','Šalvějová':'šalvějové','Lahvově zelená':'lahvově zelené','Petrolejová':'petrolejové','Námořnická':'námořnické modré','Holubí modrá':'holubí modré','Mátová':'mátové'}
GEN={'Bílá':('bílých','w'),'Krémová':('krémových','w'),'Béžová':('béžových','b'),'Písková':('pískových','b'),'Taupe':('tlumeně béžových','b'),'Pudrová':('pudrových','b'),'Světle šedá':('světle šedých','g'),'Šedá':('šedých','g'),'Grafitová':('grafitových','k'),'Černá':('černých','k'),'Ořech':('ořechových','d'),'Dub':('dubových','d'),'Čokoládová':('čokoládových','d'),'Terakota':('terakotových','t'),'Cihlová':('cihlových','t'),'Hořčicová':('hořčicových','y'),'Olivová':('olivových','z'),'Šalvějová':('šalvějových','z'),'Lahvově zelená':('lahvově zelených','z'),'Mátová':('mátových','z'),'Petrolejová':('petrolejových','m'),'Námořnická':('tmavě modrých','m'),'Holubí modrá':('šedomodrých','m')}
ROOMF={'kv':{'koupelna'},'os':{'kuchyne','jidelna','obyvak'},'dv':{'koupelna'},'va':{'koupelna'},'sp':{'koupelna'},'kr':{'obyvak','jidelna','loznice','podkrovi','kuchyne'},'tv':{'obyvak','loznice','podkrovi'},'st':{'kuchyne','obyvak'},'sa':{'koupelna','podkrovi','ostatni'}}
def adj(g):
    r=R[g['r']];a=S.get(g.get('s'),('moderní','moderní'))
    if r[1]=='f':return a[0]
    if r[1]=='n':return re.sub('ý$','é',a[1])
    return a[1]
def feats(g):
    tags=set()
    for i in g['ids']:tags|=set((FT.get(i) or '').split())
    if g.get('m')=='sklo':tags.discard('ok')
    if g['r']=='jidelna':tags.discard('st')
    if g['r']=='koupelna' and 'va' in tags:tags.discard('sp')
    return [FEAT[t] for t in FORDER if t in tags and (t not in ROOMF or g['r'] in ROOMF[t])]
def cols(g):
    out=[];fam=set()
    for n,_ in g.get('pal') or []:
        x=GEN.get(n)
        if x and x[1] not in fam:fam.add(x[1]);out.append(x[0])
    return out
def odst(c):
    return ('ve ' if c[0].startswith(('sv','vř','f')) else 'v ')+(c[0] if len(c)==1 else ', '.join(c[:-1])+' a '+c[-1])+' tónech'
def cands(g):
    base=adj(g)+' '+R[g['r']][0];m=MW.get(g.get('m'),'');f=feats(g);c=cols(g)
    L=[]
    if m:L.append(f'{base} {m}')
    for x in f:L.append(f'{base} {x}')
    for x in f:
        if m:L.append(f'{base} {m} a {x[2:] if x.startswith("s ") else x[3:] if x.startswith("se ") else x}')
    for k in (1,2,3):
        if len(c)>=k:
            if m:L.append(f'{base} {m} {odst(c[:k])}')
            for x in f:L.append(f'{base} {x} {odst(c[:k])}')
            L.append(f'{base} {odst(c[:k])}')
    for x in c[1:]:
        if m:L.append(f'{base} {m} {odst([x])}')
        L.append(f'{base} {odst([x])}')
        for y in f:L.append(f'{base} {y} {odst([x])}')
    raw=[GEN[n][0] for n,_ in g.get('pal') or [] if n in GEN]
    for x in raw:
        if x in c:continue
        if m:L.append(f'{base} {m} {odst([x])}')
        for y in f:L.append(f'{base} {y} {odst([x])}')
    if len(raw)>=2 and raw[0]!=raw[1]:
        for y in ([m] if m else [])+f:L.append(f'{base} {y} {odst(raw[:2])}')
    if len(f)>=2:L.append(f'{base} {f[0]} a {f[1][2:] if f[1].startswith("s ") else f[1][3:]}')
    return L
# klíč = titulní fotka
used={};res={}
live={g['ids'][0] for g in G if g['ids']}
for k,t in OLD.items():
    if k in live and t not in used:used[t]=k;res[k]=t
order=sorted([g for g in G if g['ids'] and g['ids'][0] not in res and g['r'] in R],key=lambda g:(-len(g['ids']),g['g']))
for g in order:
    k=g['ids'][0]
    t=next((x for x in cands(g) if x not in used),None)
    if not t:
        b=(cands(g) or [adj(g)+' '+R[g['r']][0]])[0];n=g['g']+1
        while f'{b} – inspirace {n}' in used:n+=1000
        t=f'{b} – inspirace {n}'
    used[t]=k;res[k]=t
json.dump(res,open('titles.json','w',encoding='utf-8'),ensure_ascii=False,indent=0,sort_keys=True)
print('titulky',len(res),'unikatnich',len(set(res.values())),'cisla',sum('– inspirace' in t for t in res.values()))
