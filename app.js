{
const {P,G}=window.__D;
// Rozpočet po položkách: cena každé inspirace = součet reálných položek (materiál + práce, Plzeňský kraj 2026), podle standardu, který je na fotce vidět
const DA={koupelna:6,kuchyne:12,obyvak:28,loznice:16,jidelna:18,detsky:14,ostatni:10,podkrovi:40,dum:130,drevostavba:120};
const SM={lux:1.6,min:1.25,mod:1.2,klas:1.2,ind:1.12,prir:1.08,skan:1.05,rust:1.0};
const MM={mramor:1.15,kamen:1.12,beton:1.06,sklo:1.08,drevo:1.04,kov:1.04,lak:1.05};
const hs=g=>{let h=0;for(const c of String(g.ids&&g.ids[0]||g.g))h=(h*31+c.charCodeAt(0))>>>0;return h};
const TIER=g=>{const v=.94+(hs(g)%13)/100;return (SM[g.s]||1.1)*(MM[g.m]||1)*v};
const TL=t=>t<1.12?'střední standard':t<1.35?'vyšší standard':'nadstandard';
const r5=(x,s)=>Math.round(x/s)*s;
function BUD(g){const A=g.a||DA[g.r]||20,t=TIER(g),m=g.m,I=[],add=(n,q,u,p,grp,note)=>I.push({n,q,u,p:Math.round(p*t),grp:grp||'s',note,sum:Math.round(q*p*t)}),
 fl={drevo:['Dřevěná podlaha (dub)',2900],kamen:['Velkoformátová dlažba',3300],mramor:['Velkoformátová dlažba v dekoru kamene',3400],beton:['Stěrka / mikrocement',3600]}[m]||['Vinylová nebo laminátová podlaha',1500];
 const bump=(x,y)=>x;
 switch(g.r){
 case 'koupelna':{const W=Math.round(A*3.4);
  add('Vybourání obkladů, sanity, odvoz suti',1,'kpl',28000);add('Rozvody vody a odpadů',1,'kpl',38000);add('Elektroinstalace, ventilátor',1,'kpl',22000);
  add('Hydroizolace podlahy a sprchy',A+4,'m²',950);add('Obklady a dlažby (materiál + pokládka)',W+A,'m²',m=='mramor'||m=='kamen'?3600:2700);
  add('Sanita: závěsné WC, umyvadlo, sprcha nebo vana',1,'kpl',62000,'v');add('Baterie (podomítková sprcha, umyvadlo)',1,'kpl',24000,'v');
  add('Sprchová zástěna na míru',1,'ks',26000,'v');add('Koupelnový nábytek a zrcadlo',1,'kpl',34000,'v');add('Topný žebřík a osvětlení',1,'kpl',19000,'v');
  add('Dveře se zárubní',1,'ks',14000);break}
 case 'kuchyne':{const bm=Math.max(3,Math.round(A*.38*10)/10);
  add('Demontáž staré linky, úprava stěn',1,'kpl',18000);add('Přívody vody, odpadu a elektro pro spotřebiče',1,'kpl',36000);
  add('Kuchyňská linka na míru',bm,'bm',m=='lak'?26000:22000,'v');add(m=='kamen'||m=='mramor'?'Kamenná pracovní deska':'Pracovní deska (kompakt / dýha)',bm,'bm',m=='kamen'||m=='mramor'?16000:7000,'v');
  add('Spotřebiče (trouba, deska, digestoř, myčka, lednice)',1,'kpl',115000,'v');add('Zástěna za linkou',Math.round(bm*.6*10)/10,'m²',4200);
  add(fl[0],A,'m²',fl[1]);add('Osvětlení linky a stropu',1,'kpl',22000,'v');add('Malby a štuky',A*2.6,'m²',220);break}
 case 'podkrovi':
  add('Zateplení střechy minerální vatou 300 mm',A*1.3,'m²',1150);add('Sádrokartonové podkroví a příčky',A*1.9,'m²',1050);
  add('Střešní okna',Math.max(2,Math.round(A/14)),'ks',36000);add('Elektroinstalace a osvětlení',A,'m²',1500);add('Rozvody topení a otopná tělesa',1,'kpl',65000);
  add(fl[0],A,'m²',fl[1]);add('Schodiště',1,'ks',95000);add('Malby',A*2.4,'m²',220);add('Vestavěné skříně do šikmin',1,'kpl',70000,'v');add('Dveře se zárubněmi',2,'ks',14000);break;
 case 'dum': case 'drevostavba':{const dv=g.r=='drevostavba';
  add('Projekt a stavební povolení (TOJAKO ateliér)',1,'kpl',260000);add('Základová deska a zemní práce',A*.75,'m²',5200);
  add(dv?'Dřevostavba: obvodové stěny, příčky, strop (montáž)':'Hrubá stavba: zdivo, věnce, strop',A,'m²',dv?13500:14500);add('Střecha vč. klempířských prvků',A*.85,'m²',4800);
  add(g.m=='sklo'?'Okna a vstupní dveře (velkoformátová)':'Okna a vstupní dveře (trojsklo)',A*.22,'m²',m=='sklo'?17000:12000);
  add('Fasáda a zateplení',A*1.25,'m²',2400);add('Elektro, voda, odpady',A,'m²',3800);add('Tepelné čerpadlo a podlahové topení',1,'kpl',420000);add('Rekuperace',1,'kpl',190000);
  add('Omítky a sádrokartony',A*2.6,'m²',480);add('Podlahy a obklady',A,'m²',2600);add('Koupelny a WC (sanita)',2,'ks',95000,'v');add('Interiérové dveře',Math.round(A/18),'ks',13000);add('Kuchyňská linka se spotřebiči',1,'kpl',260000,'v');break}
 default:{const big=g.r=='obyvak'||g.r=='jidelna';
  add('Příprava: vyklizení, demontáž, ochrana',1,'kpl',big?18000:12000);add('Elektroinstalace, zásuvky, osvětlení ve stropě',A,'m²',1350);
  add('Štuky, opravy omítek, malby',A*2.7,'m²',260);add(fl[0],A,'m²',fl[1]);add('Lišty a přechody',Math.round(Math.sqrt(A)*4),'bm',350);
  if(m=='kamen'||m=='mramor'||m=='beton'||m=='drevo'||m=='obklad')add({kamen:'Dekorativní kamenná stěna',mramor:'Obklad stěny v dekoru mramoru',beton:'Betonová stěrka na stěnu',drevo:'Dřevěné lamely na stěnu',obklad:'Obkladová stěna'}[m],Math.round(A*.35),'m²',m=='drevo'?3800:5200);
  if(g.r=='obyvak'&&(g.s=='lux'||g.s=='min'||g.s=='mod'))add('Sádrokartonový podhled s nepřímým LED osvětlením',Math.round(A*.5),'m²',2300);
  add('Interiérové dveře se zárubní',1,'ks',14000);
  if(g.r=='obyvak'){add('Vestavěný nábytek: TV stěna a úložné prostory',1,'kpl',95000,'v');add('Sedačka',1,'ks',65000,'v');add('Konferenční stolek, koberec, svítidla',1,'kpl',45000,'v')}
  else if(g.r=='loznice'){add('Vestavěná skříň na míru',2.4,'bm',24000,'v');add('Postel s matracemi',1,'ks',42000,'v');add('Noční stolky a svítidla',1,'kpl',18000,'v')}
  else if(g.r=='jidelna'){add('Jídelní stůl a židle',1,'kpl',65000,'v');add('Závěsná svítidla',1,'kpl',16000,'v');add('Příborník / vestavba',1,'kpl',45000,'v')}
  else if(g.r=='detsky'){add('Nábytek na míru: skříň, psací stůl, postel',1,'kpl',85000,'v')}
  else {add('Vestavěné skříně a botník na míru',1,'kpl',75000,'v')}}}
 I.push({n:'Doprava, přesun hmot, úklid',q:1,u:'kpl',p:0,grp:'s',sum:Math.round(I.reduce((a,x)=>a+x.sum,0)*.035)});
 const tot=I.reduce((a,x)=>a+x.sum,0);return {I,tot,t,A,lab:Math.round(I.filter(x=>x.grp=='s').reduce((a,x)=>a+x.sum,0)*.45+I.filter(x=>x.grp=='v').reduce((a,x)=>a+x.sum,0)*.12)}}
const NIC={koupelna:'stavební úpravy příček, výměna stoupaček v domě',kuchyne:'bourání příček, nové okno',obyvak:'výměna oken, statické úpravy, krb',loznice:'výměna oken, klimatizace',jidelna:'výměna oken',detsky:'výměna oken',ostatni:'výměna vchodových dveří',podkrovi:'výměna krytiny a krovu, statika',dum:'pozemek, přípojky, oplocení, zahrada, nábytek',drevostavba:'pozemek, přípojky, oplocení, zahrada, nábytek'};
G.forEach(g=>{const b=BUD(g),s=b.tot>2e6?50000:b.tot>3e5?5000:1000;g.p=r5(b.tot,s);if(!g.a&&g.r!='kuchyne')g.a=b.A;g.l=Math.min(.6,Math.max(.25,b.lab/b.tot))});
const CTAW={koupelna:'Chci takovou koupelnu',kuchyne:'Chci takovou kuchyň',obyvak:'Chci takový obývák',loznice:'Chci takovou ložnici',jidelna:'Chci takovou jídelnu',detsky:'Chci takový dětský pokoj',podkrovi:'Chci takové podkroví',ostatni:'Chci to taky u sebe',dum:'Chci takový dům',drevostavba:'Chci takovou dřevostavbu'};
function cta(g){return CTAW[g&&g.r]||'Chci to taky u sebe'}

const R={koupelna:['Koupelny','koupelna','f','koupelny'],kuchyne:['Kuchyně','kuchyně','f','kuchyne'],obyvak:['Obýváky','obývák','m','obyvaky'],loznice:['Ložnice','ložnice','f','loznice'],dum:['Domy','dům','m','domy'],drevostavba:['Dřevostavby','dřevostavba','f','drevostavby'],jidelna:['Jídelny','jídelna','f','jidelny'],detsky:['Dětské pokoje','dětský pokoj','m','detske-pokoje'],podkrovi:['Podkroví','podkroví','n','podkrovi'],ostatni:['Předsíně a pracovny','předsíň a pracovna','f','predsine']};
const S={mod:{n:'Moderní',f:'Moderní',m:'Moderní',slug:'moderni',lead:'Čisté linie, velké formáty a skoro žádné dekorace. Moderní interiér stojí na přesném provedení detailů.',look:['Rovné plochy bez lišt a říms, bezúchytková dvířka','Velkoformátový obklad a dlažba s minimem spár','Nepřímé LED osvětlení ve stropě a nikách','Kontrast světlého základu a černých detailů'],cols:['#f3f1ec','#c8c8c5','#8e8e8b','#3e3e3e','#b18b5f'],mats:['Velkoformátová keramika 60×120 cm','Lakované MDF nebo dýha','Černý kov na rámech a bateriích','Kompaktní nebo kamenná pracovní deska'],care:['Velký formát potřebuje rovný podklad. Na starých zdech v paneláku se vyplatí stěny nejdřív vyrovnat.','Skryté zárubně a bezrámové dveře se musí osadit před omítkami, dodatečně to nejde.','Bez úchytek je potřeba počítat s mechanismy tip-on nebo s lištou, jinak se plochy ohmatávají.'],who:'Pro ty, kdo chtějí klid, málo věcí na očích a snadný úklid.'},
skan:{n:'Skandinávský',f:'Skandinávská',m:'Skandinávský',slug:'skandinavsky',lead:'Světlo, světlé dřevo a útulné textilie. Severský styl je praktický, vlídný a dobře stárne.',look:['Bílé nebo krémové stěny a hodně denního světla','Světlá dubová podlaha a dřevěný nábytek','Vlna, len a pletené doplňky','Rostliny a jednoduchá svítidla'],cols:['#f3f1ec','#e9dfcc','#b18b5f','#9bab90','#3e3e3e'],mats:['Dubová podlaha nebo kvalitní vinyl v dekoru dubu','Bílé lakované nebo dýhované plochy','Metro obklad a matná keramika','Přírodní textilie'],care:['Světlá podlaha ukáže každou nerovnost, pod vinyl je nutná stěrka.','Bílá není jedna barva: s architektem vyberte teplý odstín, studená bílá působí v našem světle šedě.','Dřevo v koupelně jen olejované nebo lakované do vlhka.'],who:'Pro rodiny a všechny, kdo chtějí světlý a útulný domov.'},
prir:{n:'Japandi a přírodní',f:'Japandi',m:'Japandi',slug:'japandi',lead:'Spojení japonské střídmosti a severské útulnosti. Zemité tóny, kámen a dřevo, nic navíc. Patří k hlavním trendům roku 2026.',look:['Teplé neutrální barvy: písková, taupe, krémová','Travertin, vápenné omítky a matné povrchy','Nízký nábytek a čisté linie','Málo dekorací, zato kvalitních'],cols:['#e9dfcc','#c4a882','#8c7e6c','#6a4a30','#3e3e3e'],mats:['Travertin nebo dlažba v jeho imitaci','Vápenná nebo mikrocementová stěrka','Dub, ořech, bambus','Len a rattan'],care:['Pravý travertin je nasákavý, v koupelně se musí impregnovat a obnovovat.','Stěrky (mikrocement) dělá jen zkušená parta, jinak praskají. Počítejte s vyšší cenou práce.','Teplé světlo 2700–3000 K, studené světlo styl zabije.'],who:'Pro ty, kdo chtějí klid, přírodu doma a nadčasový interiér.'},
min:{n:'Minimalistický',f:'Minimalistická',m:'Minimalistický',slug:'minimalisticky',lead:'Co nemusí být vidět, je schované. Monochromatické plochy, úložné stěny a dokonalé detaily.',look:['Jedna až dvě barvy na celý byt','Úložné stěny až do stropu','Skryté spotřebiče a bezúchytková dvířka','Velké neděleně plochy'],cols:['#f3f1ec','#e9dfcc','#c8c8c5','#8c7e6c','#161616'],mats:['Lakované MDF','Stěrky a velkoformát','Skryté zárubně','Integrované LED profily'],care:['Minimalismus je drahý na detail: každá spára a lišta je vidět.','Úložné stěny až do stropu musí být navržené na míru už ve fázi projektu.','Málo textilu znamená ozvěnu: počítejte s akustickým podhledem nebo koberci.'],who:'Pro pořádkumilovné a ty, kdo chtějí, aby byt působil větší.'},
lux:{n:'Luxusní',f:'Luxusní',m:'Luxusní',slug:'luxusni',lead:'Kámen, mosaz, velké formáty a vše na míru. Interiér jako z hotelu, kde rozhoduje kvalita každého detailu.',look:['Mramor nebo jeho velkoformátová imitace','Mosazné nebo zlaté baterie a úchytky','Volně stojící vana, walk-in sprcha','Osvětlení ve více vrstvách'],cols:['#f3f1ec','#d4c0a1','#8c7e6c','#161616','#c59a3b'],mats:['Velkoformátová keramika v dekoru mramoru','Přírodní kámen na deskách','Dýha a lakované plochy na míru','Kartáčovaná mosaz'],care:['Volně stojící vana potřebuje přívody a odpad v podlaze, plánujte je před betonováním.','Přírodní mramor se nehodí na pracovní desku v kuchyni, citlivě reaguje na kyseliny.','U velkých formátů počítejte s větším prořezem a dražší pokládkou.'],who:'Pro ty, kdo chtějí to nejlepší a počítají s vyšším rozpočtem.'},
klas:{n:'Klasický',f:'Klasická',m:'Klasický',slug:'klasicky',lead:'Rámová dvířka, lišty, metro obklad a teplé dřevo. Nadčasový styl, který nezestárne za pět let.',look:['Kazetová (shaker) dvířka kuchyně','Metro obklad a šachovnicová dlažba','Lišty, profilované rámy, dřevo','Mosazné nebo chromové detaily'],cols:['#f3f1ec','#e9dfcc','#7f95a9','#b18b5f','#2f4a3a'],mats:['Masiv nebo dýha','Metro obklad 7,5×15','Teraco nebo šachovnice','Klasické baterie'],care:['Metro obklad má hodně spár: zvolte kvalitní spárovačku, jinak zešedne.','Kazetová dvířka se hůř udržují, prach sedá do rámů.','Klasický styl snese i menší rozpočet, šetřit se dá na dlažbě, ne na baterii.'],who:'Pro ty, kdo chtějí útulný domov bez experimentů.'},
rust:{n:'Rustikální a chalupářský',f:'Rustikální',m:'Rustikální',slug:'rustikalni',lead:'Trámy, masivní dřevo, kamna a cihla. Styl pro chalupy, dřevostavby i podkroví.',look:['Viditelné trámy a dřevěné obklady','Kamna nebo krb jako střed místnosti','Masivní dřevo, kůže a vlna','Teplé, tlumené světlo'],cols:['#e9dfcc','#b18b5f','#6a4a30','#47301f','#6b6e3e'],mats:['Masivní dřevo a staré trámy','Pálená cihla a kámen','Krbová kamna','Vápenná omítka'],care:['Kamna potřebují revizi komína a správný přívod vzduchu, v novostavbě externí.','Staré trámy nechte posoudit statikem a ošetřit proti škůdcům.','Dřevo v interiéru tmavne, počítejte s tím při výběru odstínu.'],who:'Pro chalupáře a milovníky dřeva a ohně.'},
ind:{n:'Industriální',f:'Industriální',m:'Industriální',slug:'industrialni',lead:'Beton, cihla a černý kov. Styl loftů a starých továren, který se hodí i do mezonetů.',look:['Přiznaný beton a režné zdivo','Černé kovové rámy a schodiště','Vysoké stropy a velká okna','Kůže a tmavé dřevo'],cols:['#c8c8c5','#8e8e8b','#3e3e3e','#8e3f2c','#47301f'],mats:['Betonová stěrka nebo pohledový beton','Režná cihla nebo cihelné pásky','Ocel a kov','Tmavé dřevo'],care:['Cihelné pásky na zeď musí sedět na pevném podkladu, jinak odpadávají.','Pohledový beton je potřeba impregnovat, jinak práší a saje skvrny.','Kovové schodiště potřebuje statický výpočet.'],who:'Pro ty, kdo mají rádi surové materiály a výrazný charakter.'}};
const C={bila:['Bílá','#f3f1ec'],bez:['Béžová a písková','#d4c0a1'],seda:['Šedá','#9a9a97'],cerna:['Černá a grafit','#2a2a2a'],hneda:['Dřevo a hnědá','#8a5a35'],zelena:['Zelená','#6b7e5a'],modra:['Modrá','#4f6f8f'],barevna:['Terakota a barvy','#b5613f']};
const M={lak:'Lakované plochy',malba:'Malba a textil',drevo:'Dřevo',obklad:'Obklad a dlažba',mramor:'Mramor',kamen:'Kámen',beton:'Beton a stěrka',sklo:'Velká okna a sklo',kov:'Kov',cihla:'Cihla',omitka:'Omítka a zdivo'};
const MW={lak:'s lakovanými dvířky',malba:'s čistými stěnami',drevo:'se dřevem',obklad:'s velkým obkladem',mramor:'s mramorem',kamen:'s kamenem',beton:'s betonovou stěrkou',sklo:'s velkými okny',kov:'s kovovými detaily',cihla:'s cihlou',omitka:'s omítnutou fasádou'};
const PR=[['do150','do 150 tis.',0,150e3],['150-300','150–300 tis.',150e3,300e3],['300-600','300–600 tis.',300e3,600e3],['600-3m','600 tis. – 3 mil.',600e3,3e6],['3m','nad 3 mil.',3e6,1e12]];
const O={rec:'Doporučené',lo:'Od nejlevnějších',hi:'Od nejdražších',ph:'Nejvíc fotek'};
const INC={jidelna:['Nová podlaha a lišty','Štuky a malba','Elektro a světlo nad stůl','Úprava příček podle statika','Úklid'],detsky:['Nová podlaha, štuky a malba','Elektro, zásuvky a osvětlení','Vestavěná skříň nebo patro na míru','Zvuková izolace příčky podle výběru','Úklid'],podkrovi:['Statické posouzení krovu','Zateplení a parozábrana','Střešní okna','Sádrokartonové podkroví, podlahy, elektro','Topení a schodiště'],ostatni:['Nová podlaha a lišty','Vestavné skříně na míru','Štuky, malba, elektro','Nové dveře a zárubně','Úklid'],koupelna:['Vybourání starých obkladů nebo umakartového jádra','Nové rozvody vody, odpadů a elektro','Hydroizolace a podlahové vytápění podle výběru','Obklad, dlažba, sanita a baterie','Osvětlení, zrcadlo, úklid'],kuchyne:['Kuchyňská linka na míru s pracovní deskou','Zástěna mezi linkou','Přívody vody, odpadu a elektro','Osvětlení pod linkou','Montáž a úklid (spotřebiče zvlášť)'],obyvak:['Nová podlaha s lištami','Štuky, malba, opravy omítek','Elektro, zásuvky a osvětlení','Úprava příček podle statika','Nové dveře a zárubně'],loznice:['Nová podlaha','Malba a opravy omítek','Osvětlení a zásuvky u postele','Vestavěná skříň na míru'],dum:['Projekt a povolení z TOJAKO ateliéru','Základy, hrubá stavba, střecha','Okna, fasáda, zateplení','Rozvody, tepelné čerpadlo, rekuperace','Dokončení na klíč (bez pozemku a přípojek)'],drevostavba:['Projekt z TOJAKO ateliéru','Základová deska','Dřevostavba s montáží','Okna, fasáda, střecha','Dokončení na klíč (bez pozemku a přípojek)']};
const TIP={jidelna:['Světlo nad stolem chce vývod přesně nad středem stolu. Rozměř stůl dřív, než se dělá elektro.'],detsky:['Plánujte zásuvky i pro dospívání: psací stůl, počítač, lampička. Dodělávat je později znamená sekat do hotových zdí.'],podkrovi:['Půdní vestavba stojí na zateplení a parozábraně. Chyba v ní se ukáže až plísní za dvě zimy.','Než se začne, ověříme statikem krov a strop pod ním. Starší domy často potřebují zesílení.'],ostatni:['Vestavná skříň až do stropu pobere o třetinu víc než volně stojící a nesbírá prach.'],koupelna:['Hydroizolaci dáváme v celé sprchové zóně a na celou podlahu, ne jen pod vanu.','Sprchový žlab místo vaničky potřebuje spád podlahy. Řeší se hned po vybourání, ne až při obkladu.','V paneláku se vyplatí měnit i stoupačky, pokud to SVJ dovolí. Jinak hrozí, že se bude bourat znovu.'],kuchyne:['Přívody a zásuvky rozkreslíme podle konkrétní linky ještě před omítkami.','Digestoř s odtahem ven potřebuje prostup ve fasádě. V paneláku to často nejde a zbývá recirkulace.','Ostrůvek chce přívod elektro a často i vody v podlaze. Musí se naplánovat před novou podlahou.'],obyvak:['Bourání příček v paneláku vždy jen se statikem. Nosné stěny bez posudku nesahat.','Světlo plánujte ve vrstvách: strop, nepřímé LED, lampy. Kabely se musí natáhnout před štukem.','Pod podlahové topení patří podlaha s nízkým tepelným odporem, ne každý vinyl je vhodný.'],loznice:['Zásuvky a vypínače u postele dáváme podle šířky postele, ne „někam ke zdi“.','Vestavěná skříň do stropu zabere méně místa než volně stojící a nezaprašuje se nahoře.','Koberec a závěsy zlepší akustiku i spánek.'],dum:['Začíná se územním plánem: určí výšku, tvar střechy i odstupy od hranic.','Obytné místnosti na jih a západ ušetří energie, technické na sever.','Rozpočet držte s rezervou 10–15 %, něco se vždycky najde.'],drevostavba:['Hrubá stavba dřevostavby stojí za týdny, ale projekt a povolení trvají stejně jako u zděné.','Rozhoduje skladba stěny: difuzně otevřená bez parozábrany dýchá lépe.','Dřevěná fasáda šedne. Buď to chtějte, nebo počítejte s nátěrem.']};
const cfgL={jidelna:'rekonstrukce',detsky:'rekonstrukce',podkrovi:'půdní vestavby',ostatni:'rekonstrukce',koupelna:'rekonstrukce',kuchyne:'rekonstrukce',obyvak:'rekonstrukce',loznice:'rekonstrukce',dum:'stavby na klíč',drevostavba:'stavby na klíč'};
const BASE=[49.695,13.258];
const TOWNS=[['Plzeň',49.7475,13.3776,['301','302','303','304','305','306','307','308','309','310','311','312','313','314','315','316','317','318','319','320','321','322','323','324','325','326']],['Nýřany',49.711,13.212,['330']],['Plasy',49.934,13.390,['331']],['Šťáhlavy',49.675,13.505,['332']],['Stod',49.639,13.165,['333']],['Přeštice',49.573,13.334,['334']],['Nepomuk',49.486,13.582,['335']],['Blovice',49.582,13.540,['336']],['Rokycany',49.743,13.594,['337']],['Zbiroh',49.860,13.772,['338']],['Klatovy',49.395,13.295,['339']],['Nýrsko',49.294,13.144,['340']],['Horažďovice',49.321,13.701,['341']],['Sušice',49.231,13.520,['342']],['Domažlice',49.440,12.930,['344']],['Kdyně',49.391,13.040,['345']],['Horšovský Týn',49.530,12.944,['346']],['Tachov',49.795,12.633,['347']],['Planá',49.868,12.744,['348']],['Stříbro',49.753,13.004,['349']]];
const u=id=>P[id].url+'&w=1000';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('cs-CZ');
const kc=p=>p>=1e6?(Math.round(p/1e5)/10).toLocaleString('cs-CZ')+' mil. Kč':nf.format(p)+' Kč';
const tis=p=>p>=1e6?(Math.round(p/1e5)/10).toLocaleString('cs-CZ')+' mil.':Math.round(p/1e3)+' tis.';
const med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const utm='?utm_source=tojako&utm_medium=referral';
const $=id=>document.getElementById(id);
const sAdj=g=>{const r=R[g.r];return r[2]=='f'?S[g.s].f:r[2]=='n'?S[g.s].m.replace(/ý$/,'é'):S[g.s].m};
const title=g=>{const r=R[g.r][1];return sAdj(g)+' '+r+' '+MW[g.m]};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fotek=n=>n+(n==1?' fotka':n<5?' fotky':' fotek');
const img=(id,alt,lazy=true)=>`<img src="${u(id)}" alt="${esc(alt)}" ${lazy?'loading="lazy"':''} width="1000" height="${Math.round(1000/P[id].ar)}">`;
const srcUrl=id=>{const p=P[id];return p.src=='p'?`https://www.pexels.com/photo/${esc(p.s)}/`:`https://unsplash.com/photos/${esc(p.s)}${utm}`};
const credit=id=>{const p=P[id];return `<a href="${srcUrl(id)}" target="_blank" rel="noopener">${esc(p.n)} / ${p.src=='p'?'Pexels':'Unsplash'}</a>`};
G.forEach(g=>{g.cover=g.ids[0];g.n=g.ids.length});
let fav=[];try{fav=JSON.parse(localStorage.getItem('tojako-fav2')||'[]')}catch(e){}
const saveFav=()=>{try{localStorage.setItem('tojako-fav2',JSON.stringify(fav))}catch(e){}};
const byRoom={};G.forEach(g=>(byRoom[g.r]=byRoom[g.r]||[]).push(g));
// recommended: interleave, galleries with more photos first in each room
for(const k in byRoom)byRoom[k].sort((a,b)=>b.n-a.n||a.g-b.g);
const rec=[];{const idx={};const seq=['koupelna','kuchyne','obyvak','koupelna','loznice','kuchyne','dum','obyvak','jidelna','koupelna','kuchyne','loznice','detsky','obyvak','drevostavba','podkrovi','ostatni'];while(rec.length<G.length)for(const k of seq){idx[k]=idx[k]||0;if(byRoom[k]&&idx[k]<byRoom[k].length)rec.push(byRoom[k][idx[k]++])}}
const st={r:'',s:new Set(),c:new Set(),m:new Set(),p:'',o:'rec',n:30};
// hero
const heroG=byRoom.obyvak.find(g=>P[g.cover].ar>1.3)||G[0];
$('heroImg').src=u(heroG.cover);$('heroCr').innerHTML='ⓘ '+credit(heroG.cover);
$('hsR').innerHTML+=Object.keys(R).map(k=>`<option value="${k}">${R[k][0]}</option>`).join('');
$('hsS').innerHTML+=Object.keys(S).map(k=>`<option value="${k}">${S[k].n}</option>`).join('');
$('hstats').innerHTML=`<div>${Object.keys(P).length}<small>fotek</small></div><div>${G.length}<small>interiérů a domů</small></div><div>${tis(Math.min(...G.map(g=>g.p)))} Kč<small>nejlevnější inspirace</small></div><div>48 h<small>na rozpočet</small></div>`;
$('hsearch').onsubmit=e=>{e.preventDefault();st.r=$('hsR').value;st.s=new Set($('hsS').value?[$('hsS').value]:[]);st.n=30;const z=$('hsP').value;if(z){$('psc').value=z;$('fz').value=z;where()}update();$('galerie').scrollIntoView({behavior:'smooth'})};
// categories
const catCover=k=>(byRoom[k].find(g=>P[g.cover].ar>=1)||byRoom[k][0]).cover;
function renderCats(){$('cats').innerHTML=[['','Vše',G.length,byRoom.koupelna[0].cover],...Object.keys(R).map(k=>[k,R[k][0],byRoom[k].length,catCover(k)])].map(([k,l,n,c])=>`<button class="cat" type="button" data-r="${k}" aria-pressed="${st.r==k}"><img src="${u(c)}" alt="">${l}<i>${n} interiérů</i></button>`).join('');document.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{setRoom(b.dataset.r);$('galerie').scrollIntoView({behavior:'smooth'})})}
// trends
const TR=[{t:'Teplé zemité tóny místo studené šedé',p:'Terakota, čokoládová, olivová a krémová. Studené šedé a bílé ustupují.',sw:['#b5613f','#47301f','#6b6e3e','#e9dfcc'],f:g=>['hneda','barevna','zelena'].includes(g.c)&&g.r!='dum'},{t:'Jedna barva na stěnách, stropě i lištách',p:'Color drenching: střední a tmavé tóny bez kontrastu sjednotí místnost.',sw:['#2f4a3a','#6b6e3e','#263548','#3e3e3e'],f:g=>['zelena','modra','cerna'].includes(g.c)&&['obyvak','loznice','kuchyne','koupelna'].includes(g.r)},{t:'Přírodní materiály a matné povrchy',p:'Dřevo, kámen, matná keramika a len. Poctivé materiály, které stárnou s grácií.',sw:['#b18b5f','#c4a882','#8c7e6c','#6a4a30'],f:g=>['kamen','drevo'].includes(g.m)&&['prir','skan','rust'].includes(g.s)},{t:'Teplý minimalismus',p:'Krémová, taupe a písková, málo věcí a hodně klidu. Japandi je jeho nejznámější podoba.',sw:['#f3f1ec','#e9dfcc','#c4a882','#8c7e6c'],f:g=>['prir','min'].includes(g.s)}];
$('trends').innerHTML=TR.map((t,i)=>{const a=G.filter(t.f);const c=(a.find(g=>P[g.cover].ar<1)||a[0]);return `<button class="trend" type="button" data-t="${i}">${c?`<img src="${u(c.cover)}" alt="" loading="lazy">`:''}<div><b>${a.length}</b><span class="small" style="color:#fff;opacity:.8">interiérů v galerii</span><h3>${esc(t.t)}</h3><p>${esc(t.p)}</p><div class="sws">${t.sw.map(h=>`<span style="background:${h}"></span>`).join('')}</div></div></button>`}).join('');
let trendF=null;
document.querySelectorAll('.trend').forEach(b=>b.onclick=()=>{trendF=TR[+b.dataset.t];st.r='';st.s.clear();st.c.clear();st.m.clear();st.p='';st.n=30;update();$('galerie').scrollIntoView({behavior:'smooth'})});
// palettes: pick 6 distinct
{const used=new Set();const pk=[];for(const g of rec){const key=g.pal.slice(0,3).map(x=>x[0]).sort().join();if(g.pal.length>=4&&!used.has(key)&&!used.has(g.c+g.r)){used.add(key);used.add(g.c+g.r);pk.push(g)}if(pk.length==6)break}
$('palg').innerHTML=pk.map(g=>`<button class="pal" type="button" data-g="${g.g}"><img src="${u(g.cover)}" alt="" loading="lazy"><div><b>${esc(cap(title(g)))}</b><ul>${g.pal.slice(0,5).map(([n,h])=>`<li><i style="background:${h}"></i>${esc(n)}<small>${h}</small></li>`).join('')}</ul></div></button>`).join('');
document.querySelectorAll('.pal').forEach(b=>b.onclick=()=>openD(+b.dataset.g))}
// filters
const renderChips=()=>{$('roomChips').innerHTML=[['','Vše',G.length],...Object.keys(R).map(k=>[k,R[k][0],byRoom[k].length])].map(([k,l,n])=>`<button class="chip" type="button" data-r="${k}" aria-pressed="${st.r==k}">${l}<i>${n}</i></button>`).join('');document.querySelectorAll('#roomChips .chip').forEach(b=>b.onclick=()=>setRoom(b.dataset.r))};
const SRC={s:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v.n])),c:C,m:M};
const inP=(g,v)=>{const x=PR.find(p=>p[0]==v);return g.p>=x[2]&&g.p<x[3]};
const filtered=skip=>rec.filter(g=>(!trendF||trendF.f(g))&&(skip=='r'||!st.r||g.r==st.r)&&(skip=='s'||!st.s.size||st.s.has(g.s))&&(skip=='c'||!st.c.size||st.c.has(g.c))&&(skip=='m'||!st.m.size||st.m.has(g.m))&&(skip=='p'||!st.p||inP(g,st.p)));
function renderPops(){
 for(const k of ['s','c','m']){const src=SRC[k];$('p-'+k).innerHTML=Object.keys(src).map(v=>{const lab=k=='c'?`<span class="sw" style="background:${src[v][1]}"></span>${src[v][0]}`:src[v];const n=filtered(k).filter(g=>g[k]==v).length;return `<button class="chip" type="button" data-v="${v}" aria-pressed="${st[k].has(v)}" ${n?'':'disabled style="opacity:.4"'}>${lab}<i>${n}</i></button>`}).join('');
  $('p-'+k).querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const s=st[k];s.has(b.dataset.v)?s.delete(b.dataset.v):s.add(b.dataset.v);st.n=30;update()});
  const b=$('b-'+k);b.textContent={s:'Styl',c:'Barva',m:'Materiál'}[k]+(st[k].size?` (${st[k].size})`:'')+' ▾';b.classList.toggle('on',st[k].size>0)}
 $('p-p').innerHTML=PR.map(([v,l])=>{const n=filtered('p').filter(g=>inP(g,v)).length;return `<button class="chip" type="button" data-v="${v}" aria-pressed="${st.p==v}" ${n?'':'disabled style="opacity:.4"'}>${l}<i>${n}</i></button>`}).join('');
 $('p-p').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{st.p=st.p==b.dataset.v?'':b.dataset.v;st.n=30;update()});
 $('b-p').textContent=(st.p?PR.find(x=>x[0]==st.p)[1]:'Cena')+' ▾';$('b-p').classList.toggle('on',!!st.p);
 $('p-o').innerHTML=Object.keys(O).map(v=>`<button class="chip" type="button" data-v="${v}" aria-pressed="${st.o==v}">${O[v]}</button>`).join('');
 $('p-o').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{st.o=b.dataset.v;update();closePops()});
 $('b-o').textContent=O[st.o]+' ▾';
 $('reset').hidden=!(st.r||st.s.size||st.c.size||st.m.size||st.p||trendF);
}
const closePops=()=>document.querySelectorAll('.pop').forEach(p=>{p.hidden=true;$('b-'+p.id.slice(2)).setAttribute('aria-expanded','false')});
['s','c','m','p','o'].forEach(k=>$('b-'+k).onclick=e=>{e.stopPropagation();const p=$('p-'+k),o=p.hidden;closePops();p.hidden=!o;$('b-'+k).setAttribute('aria-expanded',String(o))});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))closePops()});
const setRoom=r=>{st.r=r;st.n=30;update()};
const reset=()=>{trendF=null;st.r='';st.s.clear();st.c.clear();st.m.clear();st.p='';st.n=30;update()};
$('reset').onclick=reset;$('reset2').onclick=reset;
let list=[];
const card=g=>`<div class="card" role="button" tabindex="0" data-g="${g.g}"><div class="im">${img(g.cover,title(g))}${g.n>1?`<span class="cnt">${fotek(g.n)}</span>`:''}<button class="ht" type="button" data-fav="${g.g}" aria-label="Uložit do výběru" aria-pressed="${fav.includes(g.g)}">♥</button><span class="bld">Postavíme vám to</span><span class="go">${cta(g)} →</span></div><div class="tx"><div><h3>${esc(cap(title(g)))}</h3><div class="meta">${esc(S[g.s].n)} · ${esc(R[g.r][0])}</div><div class="dots">${g.pal.slice(0,5).map(([n,h])=>`<i style="background:${h}" title="${esc(n)}"></i>`).join('')}</div></div><div class="pr">${kc(g.p)}<small>na klíč u nás</small></div></div></div>`;
const ctas=[`<div class="cta-card how"><span class="kick" style="color:#fff;opacity:.85">TOJAKO stavba · Plzeňský kraj</span><h3>Líbí se vám? Postavíme vám to.</h3><ol><li><b>1</b>Kliknete na „Chci to taky“</li><li><b>2</b>Do 48 h pošleme orientační cenu</li><li><b>3</b>Přijedeme zdarma na prohlídku</li><li><b>4</b>Postavíme na klíč, s jedním termínem a cenou</li></ol><a class="btn" href="#poptavka" style="background:#fff;color:var(--or)">Chci cenu zdarma</a></div>`,`<div class="cta-card dk"><h3>Nevíte, co se vám líbí?</h3><p>Kvíz: 8× vyberte hezčí ze dvou fotek. Za minutu víte, jaký styl je váš a kolik stojí.</p><button class="btn" type="button" data-quiz>Najít svůj styl</button></div>`,`<div class="cta-card"><h3>Pošlete nám svůj interiér</h3><p>Máte fotku, která se vám líbí, nebo svůj byt před rekonstrukcí? Pošlete ji přes WhatsApp a do 48 h víte cenu.</p><a class="btn" href="https://wa.me/420774152624?text=${encodeURIComponent('Dobrý den, posílám fotku interiéru a chci odhad ceny:')}" target="_blank" rel="noopener">Poslat fotku</a></div>`,`<div class="cta-card"><h3>Kupujete byt?</h3><p>Vložte odkaz na inzerát (Sreality, Bezrealitky…) a do 48 h víte, kolik bude stát rekonstrukce. Ještě než ho koupíte.</p><button class="btn" type="button" data-ask-byt>Spočítat rekonstrukci bytu</button></div>`,`<div class="cta-card dk"><h3>Jedna parta, jedna cena</h3><p>Bourání, rozvody, obklady, sanita i kuchyň. Architekt z TOJAKO ateliéru hlídá kvalitu od projektu po úklid.</p><a class="btn" href="#poptavka">Chci nabídku</a></div>`,`<div class="cta-card"><h3>Nevíte, jaký styl je váš?</h3><p>Přečtěte si průvodce styly, nebo zavolejte. Poradíme zdarma: 774 152 624.</p><a class="btn" href="#styly">Průvodce styly</a></div>`,`<div class="cta-card dk"><h3>Dům na klíč v Plzeňském kraji</h3><p>Projekt z vlastního ateliéru, stavba s naší partou. Ukažte nám dům, který se vám líbí.</p><a class="btn" href="#poptavka">Poptat dům</a></div>`];
function update(){
 renderChips();renderCats();
 list=filtered();
 if(st.o=='lo')list=[...list].sort((a,b)=>a.p-b.p);if(st.o=='hi')list=[...list].sort((a,b)=>b.p-a.p);if(st.o=='ph')list=[...list].sort((a,b)=>b.n-a.n);
 renderPops();
 let h='';list.slice(0,st.n).forEach((g,i)=>{h+=card(g);if(i%10==5)h+=ctas[Math.floor(i/10)%ctas.length]});
 const act=st.s.size+st.c.size+st.m.size+(st.p?1:0);
 if(list.length<24&&act){const ids=new Set(list.map(g=>g.g));const sc=g=>(st.s.has(g.s)?1.2:0)+(st.c.has(g.c)?1:0)+(st.m.has(g.m)?1:0)+(st.p&&inP(g,st.p)?.8:0);
  const near=rec.filter(g=>!ids.has(g.g)&&(!st.r||g.r==st.r)&&sc(g)>0).sort((a,b)=>sc(b)-sc(a)).slice(0,36);
  if(near.length)h+=`<div class="near"><b>${list.length?'Přesně tohle máme '+list.length+'×.':'Přesná shoda zatím chybí.'} Tady jsou podobné:</b><span>${near.length} interiérů, které splňují většinu filtrů</span></div>`+near.map(card).join('')}
 $('grid').innerHTML=h;$('empty').hidden=list.length>0||h.includes('class="near"');$('more').parentNode.hidden=list.length<=st.n;
 stats();
}
function stats(){
 if(!list.length){$('stats').innerHTML='';return}
 const ps=list.map(g=>g.p),mn=Math.min(...ps),mx=Math.max(...ps);const ar=list.filter(g=>g.a);const ppm=ar.length?med(ar.map(g=>g.p/g.a)):0;
 const B=16,lo=Math.log(mn),hi=Math.log(mx)+1e-9,cnt=Array(B).fill(0);ps.forEach(p=>cnt[Math.min(B-1,Math.floor((Math.log(p)-lo)/(hi-lo||1)*B))]++);const m=Math.max(...cnt);
 $('stats').innerHTML=`<div class="big">${list.length}<small>${trendF?esc(trendF.t):st.r?esc(R[st.r][0].toLowerCase()):'interiérů a domů'}</small></div><div><div class="n">${kc(med(ps))}</div><small>typická cena</small></div><div><div class="n">${tis(mn)} – ${tis(mx)}</div><small>rozpětí</small></div>${ppm?`<div><div class="n">${nf.format(Math.round(ppm/100)*100)} Kč</div><small>typicky za m²</small></div>`:''}<div><div class="n">${med(list.map(g=>g.w))} týd.</div><small>typická doba</small></div><div class="hist" title="Rozložení cen">${cnt.map(c=>`<span style="height:${c/m*100}%"></span>`).join('')}</div>`;
}
$('more').onclick=()=>{st.n+=30;update()};
const io=new IntersectionObserver(e=>{if(e[0].isIntersecting&&list.length>st.n){st.n+=30;update()}},{rootMargin:'900px'});io.observe($('more'));
$('grid').addEventListener('click',e=>{if(e.target.closest('[data-quiz]')){quiz();return}const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(+f.dataset.fav);return}const c=e.target.closest('.card');if(c)openD(+c.dataset.g)});
$('grid').addEventListener('keydown',e=>{const c=e.target.closest('.card');if(c&&e.target==c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();openD(+c.dataset.g)}});
function toggleFav(id){fav.includes(id)?fav=fav.filter(x=>x!=id):fav.push(id);saveFav();document.querySelectorAll(`[data-fav="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',fav.includes(id)));favUI()}
function favUI(){$('favN').textContent=fav.length;const ds=fav.map(i=>G[i]).filter(Boolean);$('picked').innerHTML=ds.map(g=>`<img src="${u(g.cover)}" alt="${esc(title(g))}">`).join('');$('pickedT').textContent=ds.length?`${ds.length} vybráno, dohromady orientačně ${kc(ds.reduce((s,g)=>s+g.p,0))}`:'Zatím nic. Klikněte na ♥ u interiérů, které se vám líbí.'}
$('favBtn').onclick=()=>boardsUI();
// detail
const dlg=$('dlg');let cur=null,ci=0;
function desc(g){const s=S[g.s];const pn=g.pal.slice(0,3).map(x=>x[0].toLowerCase());return `${s.lead} Tenhle interiér drží pohromadě odstíny ${pn.slice(0,-1).join(', ')} a ${pn[pn.length-1]}. Hlavní materiál: ${M[g.m].toLowerCase()}.`}
function openD(id){if(!G[id])return;cur=G[id];const g=cur;ci=0;
 $('car').innerHTML=g.ids.map((p,i)=>`<figure>${img(p,title(g)+' – fotka '+(i+1),i>0)}</figure>`).join('');
 $('thumbs').innerHTML=g.n>1?g.ids.map((p,i)=>`<button type="button" data-i="${i}" class="${i?'':'on'}" aria-label="Fotka ${i+1}"><img src="${u(p)}" alt="" loading="lazy"></button>`).join(''):'';
 $('thumbs').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.i));
 $('prev').hidden=$('next').hidden=g.n<2;
 const lab=Math.round(g.p*g.l/5000)*5000;const tip=TIP[g.r][g.g%TIP[g.r].length];
 const same=G.filter(x=>x.home==g.home&&x.g!=g.g);const sim=rec.filter(x=>x.g!=g.g&&x.s==g.s&&x.r==g.r&&x.home!=g.home).slice(0,6);
 const mini=a=>`<div class="minis">${a.map(x=>`<button type="button" data-g="${x.g}"><img src="${u(x.cover)}" alt="" loading="lazy">${esc(cap(title(x)))}<br><span class="small">${kc(x.p)}</span></button>`).join('')}</div>`;
 $('dBd').innerHTML=`<span class="kick">${esc(R[g.r][0])} · <button class="lnk" type="button" data-art="${g.s}">${esc(S[g.s].n)} styl</button> · ${fotek(g.n)}</span><h2>${esc(cap(title(g)))}</h2>
 <div class="dpal">${g.pal.slice(0,5).map(([n,h])=>`<div style="background:${h}"></div>`).join('')}</div><div class="dpall">${g.pal.slice(0,5).map(([n,h])=>`<span>${esc(n)}<small>${h}</small></span>`).join('')}</div>
 <p class="desc">${esc(desc(g))} <button class="lnk" type="button" data-art="${g.s}">Přečíst článek o stylu</button></p>
 <div class="price">${kc(g.p)}<small>orientační cena ${cfgL[g.r]} v Plzeňském kraji · s materiálem a prací</small></div>
 <div class="wecan"><b>Tohle vám postavíme.</b> Jsme stavební firma z Plzně. Stavby a rekonstrukce na klíč v celém Plzeňském kraji: bourání, zednické práce, obklady a dlažby, elektro, voda, topení i zateplení. Vlastní parta a ověření řemeslníci. Cenu pošleme do 48 hodin zdarma.</div>
 <div class="split"><span style="width:${g.l*100}%"></span><span style="width:${100-g.l*100}%"></span></div><div class="splitl"><span>Práce ${kc(lab)}</span><span>Materiál ${kc(g.p-lab)}</span></div>
 <div class="kpis">${g.a?`<div>${g.a} m²<small>plocha</small></div><div>${nf.format(Math.round(g.p/g.a/100)*100)}<small>Kč za m²</small></div>`:`<div>na míru<small>linka</small></div><div>${esc(M[g.m])}<small>hlavní materiál</small></div>`}<div>${g.w} týd.<small>doba realizace</small></div></div>
 <div class="acts"><button class="btn big" type="button" id="want">${cta(g)}</button><button class="ghost" type="button" id="dfav">${fav.includes(g.g)?'♥ Líbí se mi':'♡ Líbí se mi'}</button></div><div class="acts2"><button class="ghost" type="button" id="dpin">📌 Na nástěnku</button><button class="ghost" type="button" id="dshare">↗ Sdílet</button></div><div id="pinbox" hidden></div><div id="sharebox" hidden></div>
 <div class="tip"><strong>Rada od architekta:</strong> ${esc(tip)}</div>
 <h3 style="margin:8px 0">Co je v ceně</h3><ul class="inc">${INC[g.r].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 ${same.length?`<h3 style="margin:22px 0 4px">Další místnosti ze stejného domu</h3>${mini(same)}`:''}
 ${sim.length?`<h3 style="margin:22px 0 4px">Podobné interiéry</h3>${mini(sim)}`:''}
 <details class="src"><summary>ⓘ Zdroj fotek</summary>Inspirace, ne naše realizace: ${[...new Set(g.ids)].map(credit).join(', ')}. Cenu upřesníme podle vašeho bytu nebo domu.</details>`;
 $('dBd').querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>openArt(b.dataset.art));
 $('dBd').querySelectorAll('.minis button').forEach(b=>b.onclick=()=>openD(+b.dataset.g));
 $('want').onclick=()=>{dlg.close();openAsk(g);return;if(!fav.includes(g.g))toggleFav(g.g);dlg.close();if(!$('fm').value)$('fm').value=`${cap(title(g))} jako v inspiraci č. ${g.g+1} (orientačně ${kc(g.p)})`;$('poptavka').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('fl').focus({preventScroll:true}),600)};
 $('dfav').onclick=()=>{toggleFav(g.g);$('dfav').textContent=fav.includes(g.g)?'♥ Líbí se mi':'♡ Líbí se mi'};$('dpin').onclick=()=>pinUI(g.g);$('dshare').onclick=()=>shareUI(g);
 $('dBd').scrollTop=0;$('car').scrollLeft=0;if(!dlg.open)dlg.showModal();
}
function go(i){if(!cur)return;ci=(i+cur.n)%cur.n;const f=$('car').children[ci];$('car').scrollTo({left:f.offsetLeft,behavior:'smooth'});$('thumbs').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j==ci))}
$('car').addEventListener('scroll',()=>{const i=Math.round($('car').scrollLeft/$('car').clientWidth);if(i!=ci){ci=i;$('thumbs').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j==ci))}},{passive:true});
$('prev').onclick=()=>go(ci-1);$('next').onclick=()=>go(ci+1);$('x').onclick=()=>dlg.close();
dlg.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')go(ci-1);if(e.key=='ArrowRight')go(ci+1)});
// articles
const art=$('art');
function styleCost(k){return Object.keys(R).map(r=>{const a=G.filter(g=>g.s==k&&g.r==r);return a.length?[r,med(a.map(g=>g.p)),a.length]:null}).filter(Boolean)}
function openArt(k){const s=S[k];const gs=rec.filter(g=>g.s==k);const hero=gs.find(g=>P[g.cover].ar>1.2&&g.r!='dum'&&g.r!='drevostavba')||gs[0];const cost=styleCost(k);const mx=Math.max(...cost.filter(c=>c[0]!='dum'&&c[0]!='drevostavba').map(c=>c[1]),1);
 $('arBody').innerHTML=`<div class="arh">${hero?`<img src="${u(hero.cover)}" alt="">`:''}<div class="w"><span class="kick" style="color:#ff9a66">Průvodce styly</span><h1 style="font-size:clamp(40px,6vw,80px)">${esc(s.n)} styl</h1><p>${esc(s.lead)}</p></div></div>
 <div class="arb"><div class="arcols"><div><h3>Jak ho poznáte</h3><ul>${s.look.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Materiály</h3><ul>${s.mats.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
 <h3>Barvy stylu</h3><div class="ppx">${s.cols.map(h=>`<div><i style="background:${h}"></i><span>${h}</span></div>`).join('')}</div>
 <h3>Na co si dát pozor při rekonstrukci</h3><ul>${s.care.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <p><strong>Pro koho:</strong> ${esc(s.who)}</p>
 ${cost.length?`<h3>Kolik to stojí u nás</h3><p class="small">Typická ukázková cena interiérů tohoto stylu v galerii.</p><div class="cost">${cost.map(([r,p,n])=>`<div><span>${esc(R[r][0])}</span>${r=='dum'||r=='drevostavba'?'<span class="small">stavba na klíč</span>':`<i style="width:${p/mx*100}%"></i>`}<span>${kc(p)}</span></div>`).join('')}</div>`:''}
 <h3>${gs.length} interiérů v tomto stylu</h3><div class="minis" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${gs.slice(0,12).map(x=>`<button type="button" data-g="${x.g}"><img src="${u(x.cover)}" alt="" loading="lazy">${esc(cap(title(x)))}<br><span class="small">${kc(x.p)}</span></button>`).join('')}</div>
 <div class="acts" style="margin-top:30px"><button class="btn big" type="button" id="artAll">Zobrazit všechny v galerii</button><a class="ghost" href="#poptavka" id="artAsk">Chci rozpočet v tomto stylu</a></div></div>`;
 $('arBody').querySelectorAll('.minis button').forEach(b=>b.onclick=()=>{art.close();openD(+b.dataset.g)});
 $('artAll').onclick=()=>{art.close();if(dlg.open)dlg.close();trendF=null;st.s=new Set([k]);st.n=30;update();$('galerie').scrollIntoView({behavior:'smooth'})};
 $('artAsk').onclick=()=>{art.close();if(dlg.open)dlg.close()};
 $('arBody').scrollTop=0;if(!art.open)art.showModal()}
$('ax').onclick=()=>art.close();
$('styles').innerHTML=Object.keys(S).map(k=>{const gs=rec.filter(g=>g.s==k);const c=gs.find(g=>P[g.cover].ar<1.1)||gs[0];return `<button class="stc" type="button" data-art="${k}"><div class="im">${c?`<img src="${u(c.cover)}" alt="" loading="lazy">`:''}<div class="sws">${S[k].cols.map(h=>`<span style="background:${h}"></span>`).join('')}</div></div><h3>${esc(S[k].n)}</h3><p>${esc(S[k].lead.split('. ')[0])}. ${gs.length} interiérů.</p></button>`}).join('');
document.querySelectorAll('.stc').forEach(b=>b.onclick=()=>openArt(b.dataset.art));
// map + psc
const mx0=12.32,mx1=14.02,my0=50.14,my1=49.0;const X=lo=>(lo-mx0)/(mx1-mx0)*600+20,Y=la=>(la-my0)/(my1-my0)*560+20;
const KRAJ=[[49.97,12.45],[49.99,12.75],[50.02,13.0],[50.1,13.25],[50.1,13.45],[50.05,13.65],[49.95,13.78],[49.85,13.95],[49.7,13.9],[49.55,13.82],[49.4,13.85],[49.25,13.75],[49.08,13.55],[49.1,13.3],[49.13,13.15],[49.25,13.0],[49.33,12.8],[49.45,12.6],[49.55,12.45],[49.7,12.4],[49.85,12.4]];
function drawMap(t){const ring=km=>{const rx=X(BASE[1]+km/(111*Math.cos(BASE[0]*Math.PI/180)))-X(BASE[1]),ry=Y(BASE[0]-km/111)-Y(BASE[0]);return `<ellipse cx="${X(BASE[1])}" cy="${Y(BASE[0])}" rx="${rx}" ry="${ry}" fill="none" stroke="#f26a1b" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 6"/><text x="${X(BASE[1])+rx-4}" y="${Y(BASE[0])-4}" text-anchor="end" style="fill:#d9540c;font-size:12px;font-weight:800">${km} km</text>`};
 $('map').innerHTML=`<polygon points="${KRAJ.map(([a,b])=>X(b)+','+Y(a)).join(' ')}" fill="#fff" stroke="#d9cbb8" stroke-width="3" stroke-linejoin="round"/><text x="${X(12.5)}" y="${Y(49.12)}" style="font-size:13px;font-weight:800;fill:#b3a593;letter-spacing:.12em">PLZEŇSKÝ KRAJ</text>${ring(25)}${ring(50)}${t?`<line x1="${X(BASE[1])}" y1="${Y(BASE[0])}" x2="${X(t[2])}" y2="${Y(t[1])}" stroke="#1f9d55" stroke-width="4" stroke-dasharray="8 6"/>`:''}${TOWNS.filter(w=>w[0]!='Nýřany').map(w=>`<circle cx="${X(w[2])}" cy="${Y(w[1])}" r="${w[0]=='Plzeň'?9:5}" class="${t&&t[0]==w[0]?'you':''}"/><text x="${X(w[2])+9}" y="${Y(w[1])+4}"${w[0]=='Plzeň'?' style="font-size:17px;font-weight:900"':''}>${w[0]}</text>`).join('')}<circle cx="${X(BASE[1])}" cy="${Y(BASE[0])}" r="11" class="base"/><text x="${X(BASE[1])-14}" y="${Y(BASE[0])+50}" text-anchor="end" style="font-weight:800;fill:var(--or)">Líně · naše základna</text>`}
drawMap();
const hav=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function where(){const z=$('psc').value.replace(/\D/g,'');if(z.length<3){$('wres').innerHTML='<span>Zadejte aspoň první tři číslice PSČ.</span>';return}
 const t=TOWNS.find(w=>w[3].includes(z.slice(0,3)));
 if(!t){$('wres').innerHTML=`<strong>Tohle PSČ není v Plzeňském kraji.</strong><span>Větší zakázky bereme i mimo kraj. Zavolejte na 774 152 624 a domluvíme se.</span><a class="btn" href="#poptavka">Poslat poptávku</a>`;drawMap();return}
 const km=Math.round(hav(BASE[0],BASE[1],t[1],t[2])*1.3);const min=Math.max(10,Math.round(km*1.1/5)*5);
 $('wres').innerHTML=`<span class="small">Oblast ${esc(t[0])}</span><div class="km">${km} km</div><span>Orientačně ${min} minut autem z Líní.</span><span class="ok">✓ Jste v oblasti, kde stavíme a rekonstruujeme.</span><a class="btn" href="#poptavka">Chci rozpočet pro ${esc(t[0])}</a><span class="small">Vzdálenost je odhad podle PSČ, ne přesná trasa.</span>`;
 $('fz').value=$('psc').value;drawMap(t)}
$('pscGo').onclick=where;$('psc').addEventListener('keydown',e=>{if(e.key=='Enter')where()});
// form
let msg='';
$('form').onsubmit=e=>{e.preventDefault();const ds=fav.map(i=>G[i]).filter(Boolean);
 msg=`Dobrý den, chci rozpočet od TOJAKO stavba.\nJméno: ${$('fn').value}\nTelefon: ${$('fp').value}\nPSČ: ${$('fz').value||'–'}\nInzerát: ${$('fl').value||'–'}\nCo chci: ${$('fm').value||'–'}\nMůj výběr: ${ds.length?ds.map(g=>'č. '+(g.g+1)+' '+title(g)+' ('+kc(g.p)+')').join('; '):'–'}`;
 $('wa').href='https://wa.me/420774152624?text='+encodeURIComponent(msg);$('res').hidden=false;$('res').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(msg);$('copyT').textContent='Zkopírováno. Vložte do SMS nebo e-mailu, telefon 774 152 624.'}catch(e){$('copyT').textContent='Kopírování nešlo, napište nám prosím na 774 152 624.'}};
// hash for rooms and style articles
const fromHash=()=>{const h=location.hash.slice(1);let m;if((m=h.match(/^i-(\d+)$/))){openD(+m[1]-1);return}if(h.startsWith('n=')){openShared(h.slice(2));return}if(h=='kviz'){quiz();return}const r=Object.keys(R).find(k=>R[k][3]==h);if(r){st.r=r;st.n=30;update();$('galerie').scrollIntoView()}const s=Object.keys(S).find(k=>'styl-'+S[k].slug==h);if(s)openArt(s)};
window.addEventListener('hashchange',fromHash);
update();favUI();fromHash();

// ---------- boards (nástěnky), share, quiz
let boards={};try{boards=JSON.parse(localStorage.getItem('tojako-boards')||'{}')}catch(e){}
const saveB=()=>{try{localStorage.setItem('tojako-boards',JSON.stringify(boards))}catch(e){}};
const baseUrl=()=>location.href.split('#')[0];
const allBoards=()=>[['Líbí se mi',fav],...Object.entries(boards)];
const coll=ids=>`<div class="coll">${[0,1,2,3].map(i=>ids[i]!=null&&G[ids[i]]?`<img src="${u(G[ids[i]].cover)}" alt="" loading="lazy">`:'<span></span>').join('')}</div>`;
function pinUI(id){const b=$('pinbox');if(!b.hidden){b.hidden=true;return}$('sharebox').hidden=true;
 const draw=()=>{b.innerHTML=`<b>Uložit na nástěnku</b>${Object.keys(boards).map(n=>`<button type="button" class="chip" data-b="${esc(n)}" aria-pressed="${boards[n].includes(id)}">${boards[n].includes(id)?'✓ ':''}${esc(n)}<i>${boards[n].length}</i></button>`).join('')}<div class="nb"><input id="nbName" placeholder="Nová nástěnka, např. Koupelna nahoře" maxlength="40" aria-label="Název nové nástěnky"><button class="btn" type="button" id="nbGo">Vytvořit</button></div>`;
  b.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{const a=boards[x.dataset.b];a.includes(id)?a.splice(a.indexOf(id),1):a.push(id);saveB();draw();favUI()});
  $('nbGo').onclick=()=>{const n=$('nbName').value.trim();if(!n)return $('nbName').focus();boards[n]=boards[n]||[];if(!boards[n].includes(id))boards[n].push(id);saveB();draw();favUI()};
  $('nbName').onkeydown=e=>{if(e.key=='Enter')$('nbGo').click()}};
 draw();b.hidden=false}
function shareBox(el,url,text){const I={wa:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',fb:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>',ml:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.4V17h16V7.4l-8 5.3-8-5.3zM5.6 7 12 11.3 18.4 7H5.6z"/></svg>',ln:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-2 2-1.4-1.4 2-2a1 1 0 0 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 1 1-4.2-4.2l2-2 1.4 1.4-2 2a1 1 0 0 0 1.4 1.4L12 10.6a1 1 0 0 1 1.4 0z"/></svg>'};
 el.innerHTML=`<b>Poslat dál</b><div class="shr"><a class="s-wa" href="https://wa.me/?text=${encodeURIComponent(text+' '+url)}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a><a class="s-fb" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">${I.fb}<span>Facebook</span></a><a class="s-ml" href="mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}">${I.ml}<span>E-mail</span></a><button class="s-ln" type="button" data-copy>${I.ln}<span>Kopírovat odkaz</span></button></div><span class="small" data-ct></span>`;
 el.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(url);el.querySelector('[data-ct]').textContent='Odkaz zkopírován.'}catch(e){el.querySelector('[data-ct]').textContent=url}};el.hidden=false}
function shareUI(g){const b=$('sharebox');if(!b.hidden){b.hidden=true;return}$('pinbox').hidden=true;shareBox(b,baseUrl()+'#i-'+(g.g+1),cap(title(g))+' za '+kc(g.p)+' – TOJAKO stavba')}
function boardCard(n,ids,own){const ds=ids.map(i=>G[i]).filter(Boolean);return `<div class="bc">${coll(ids)}<div class="bcx"><h3>${esc(n)}</h3><span class="small">${fotek(ds.length).replace('fot','inspira').replace('inspiraky','inspirace').replace('inspiraek','inspirací').replace('inspiraka','inspirace')} · orientačně ${kc(ds.reduce((s,g)=>s+g.p,0))}</span>
 <div class="minis">${ds.map(x=>`<button type="button" data-g="${x.g}"><img src="${u(x.cover)}" alt="" loading="lazy">${esc(cap(title(x)))}<br><span class="small">${kc(x.p)}</span></button>`).join('')||'<span class="small">Zatím prázdná. V detailu interiéru klikněte na 📌 Na nástěnku.</span>'}</div>
 <div class="row">${ds.length?`<button class="btn" type="button" data-ask="${esc(n)}">Chci rozpočet na celou nástěnku</button><button class="ghost" type="button" data-sh="${esc(n)}">↗ Sdílet nástěnku</button>`:''}${own&&n!='Líbí se mi'?`<button class="ghost" type="button" data-del="${esc(n)}">Smazat</button>`:''}</div><div data-shb="${esc(n)}" hidden></div></div></div>`}
function wireBoards(root,get){root.querySelectorAll('.minis button').forEach(b=>b.onclick=()=>{$('brd').close();openD(+b.dataset.g)});
 root.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{const ids=get(b.dataset.ask);ids.forEach(i=>{if(!fav.includes(i))fav.push(i)});saveFav();favUI();$('fm').value=`Nástěnka „${b.dataset.ask}“: ${ids.map(i=>'č. '+(i+1)).join(', ')}`;$('brd').close();$('poptavka').scrollIntoView({behavior:'smooth'})});
 root.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const n=b.dataset.sh;shareBox(root.querySelector(`[data-shb="${CSS.escape(n)}"]`),baseUrl()+'#n='+encodeURIComponent(n)+'~'+get(n).map(i=>i+1).join('.'),'Moje nástěnka „'+n+'“ – TOJAKO stavba')});
 root.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{delete boards[b.dataset.del];saveB();boardsUI();favUI()})}
function boardsUI(){const all=allBoards();$('brdBody').innerHTML=`<div class="arb"><span class="kick">Moje nástěnky</span><h2 style="font-size:clamp(32px,4vw,52px)">Co se vám líbí</h2><p class="small">Nástěnky se ukládají jen ve vašem prohlížeči. Pošlete je partnerovi, rodině nebo nám, odkaz otevře stejnou nástěnku.</p>${all.map(([n,ids])=>boardCard(n,ids,true)).join('')}</div>`;
 const get=n=>n=='Líbí se mi'?fav:boards[n];wireBoards($('brdBody'),get);if(!$('brd').open)$('brd').showModal()}
function openShared(s){const [n,ids]=decodeURIComponent(s).split('~');const a=(ids||'').split('.').map(x=>+x-1).filter(i=>G[i]);if(!a.length)return;
 $('brdBody').innerHTML=`<div class="arb"><span class="kick">Sdílená nástěnka</span><h2 style="font-size:clamp(32px,4vw,52px)">Někdo vám poslal inspiraci</h2>${boardCard(n||'Nástěnka',a,false)}<div class="row"><button class="btn big" type="button" id="keepB">Uložit si tuhle nástěnku</button></div></div>`;
 wireBoards($('brdBody'),()=>a);$('keepB').onclick=()=>{boards[n||'Sdílená nástěnka']=a;saveB();favUI();boardsUI()};if(!$('brd').open)$('brd').showModal()}
$('bx').onclick=()=>$('brd').close();
const _favUI=favUI;favUI=function(){_favUI();$('favN').textContent=fav.length+Object.values(boards).reduce((s,a)=>s+a.length,0)};
// quiz
const QS=['skan','prir','min','mod','lux','klas','rust','ind'];
function quiz(){const pool={};QS.forEach(k=>pool[k]=rec.filter(g=>g.s==k&&!['dum','drevostavba'].includes(g.r)&&P[g.cover].ar>.9).sort(()=>Math.random()-.5));
 const score={};let round=0;const N=8;
 const next=()=>{if(round==N)return result();const ks=QS.filter(k=>pool[k].length).sort(()=>Math.random()-.5).slice(0,2);const pair=ks.map(k=>pool[k].pop());round++;
  $('qzBody').innerHTML=`<div class="qh"><span class="kick">Najděte svůj styl · ${round}/${N}</span><h2>Kde byste chtěli bydlet?</h2><div class="qbar"><i style="width:${(round-1)/N*100}%"></i></div></div><div class="qp">${pair.map((g,i)=>`<button type="button" data-k="${g.s}"><img src="${u(g.cover)}" alt="Možnost ${i+1}"><span>${i?'Tohle':'Tohle'}</span></button>`).join('')}</div><button class="lnk" type="button" id="qskip">Ani jedno, další ›</button>`;
  $('qzBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{score[b.dataset.k]=(score[b.dataset.k]||0)+1;next()});$('qskip').onclick=()=>{round--;next()}};
 const result=()=>{const tot=Object.values(score).reduce((a,b)=>a+b,0)||1;const top=Object.entries(score).sort((a,b)=>b[1]-a[1]);const k=top[0]?top[0][0]:'skan';const s=S[k];const gs=rec.filter(g=>g.s==k);const c=styleCost(k).filter(x=>!['dum','drevostavba'].includes(x[0])).slice(0,4);
  $('qzBody').innerHTML=`<div class="qh"><span class="kick">Váš styl</span><h2>${esc(s.n)}</h2><p>${esc(s.lead)}</p></div><div class="qr">${top.slice(0,3).map(([x,n])=>`<div><span>${esc(S[x].n)}</span><i style="width:${n/tot*100}%"></i><b>${Math.round(n/tot*100)} %</b></div>`).join('')}</div>
  <div class="ppx">${s.cols.map(h=>`<div><i style="background:${h}"></i><span>${h}</span></div>`).join('')}</div>${c.length?`<p><strong>Typicky u nás v kraji:</strong> ${c.map(([r,p])=>esc(R[r][0].toLowerCase())+' '+kc(p)).join(', ')}.</p>`:''}
  <div class="row"><button class="btn big" type="button" id="qAll">Ukázat ${gs.length} interiérů ve stylu</button><button class="ghost" type="button" id="qArt">Přečíst článek</button><button class="ghost" type="button" id="qAgain">Znovu</button></div><div id="qsh"></div>`;
  $('qAll').onclick=()=>{$('qz').close();trendF=null;st.r='';st.c.clear();st.m.clear();st.p='';st.s=new Set([k]);st.n=30;update();$('galerie').scrollIntoView({behavior:'smooth'})};
  $('qArt').onclick=()=>{$('qz').close();openArt(k)};$('qAgain').onclick=quiz;shareBox($('qsh'),baseUrl()+'#kviz','Můj styl bydlení je '+s.n+'. Jaký je ten tvůj?')};
 next();if(!$('qz').open)$('qz').showModal()}
$('qx').onclick=()=>$('qz').close();
document.addEventListener('click',e=>{if(e.target.closest('[data-quiz]')&&!e.target.closest('#grid'))quiz()});

// ---------- feed (TikTok-like)
const feed=$('feed');let fq=[],fpos=0,fseen=new Set(),likes={};
function feedPick(n){const src=list.length>5?list:rec;if(src.filter(g=>!fseen.has(g.g)).length<n)fseen.clear();const pool=src.filter(g=>!fseen.has(g.g));const tot=Object.values(likes).reduce((a,b)=>a+b,0);
 const w=g=>1+(likes[g.s]||0)*3/(tot||1)*2+(likes[g.r]||0)/(tot||1)+Math.random()*.8;
 const out=pool.map(g=>[w(g),g]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);out.forEach(g=>fseen.add(g.g));return out}
const slide=g=>`<section class="sl" data-g="${g.g}"><img class="bg" src="${u(g.cover)}" alt="" loading="lazy"><img class="fg" src="${u(g.cover)}" alt="${esc(title(g))}" loading="lazy">
 <div class="ov"><span class="fbadge">Postavíme vám to · Plzeňský kraj</span><span class="tag">${esc(S[g.s].n)} · ${esc(R[g.r][0])}${g.n>1?' · '+fotek(g.n):''}</span><h3>${esc(cap(title(g)))}</h3><div class="fp">${kc(g.p)}<small>orientačně v Plzeňském kraji</small></div><div class="dots">${g.pal.slice(0,5).map(([n,h])=>`<i style="background:${h}" title="${esc(n)}"></i>`).join('')}</div><button class="btn big" type="button" data-want="${g.g}">${cta(g)}</button><span class="fsub">Cena do 48 h zdarma · nebo volejte <a href="tel:+420774152624">774 152 624</a></span></div>
 <div class="rail"><button type="button" data-like="${g.g}" aria-pressed="${fav.includes(g.g)}" aria-label="Líbí se mi"><b>♥</b><span>Líbí</span></button><button type="button" data-pin="${g.g}" aria-label="Na nástěnku"><b>📌</b><span>Uložit</span></button><button type="button" data-shr="${g.g}" aria-label="Poslat"><b>↗</b><span>Sdílet</span></button><button type="button" data-det="${g.g}" aria-label="Detail"><b>ⓘ</b><span>Detail</span></button></div><div class="burst">♥</div></section>`;
function feedMore(){const a=feedPick(8);if(!a.length)return;$('fl2').insertAdjacentHTML('beforeend',a.map(slide).join(''));const last=$('fl2').lastElementChild;fio.observe(last)}
const fio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){fio.unobserve(e.target);feedMore()}}),{root:null,rootMargin:'200% 0px'});
function openFeed(){fseen=new Set();$('fl2').innerHTML='';feedMore();if(!feed.open)feed.showModal();$('fl2').scrollTop=0;$('fhint').hidden=false;setTimeout(()=>$('fhint').hidden=true,2600)}
function likeG(id,el){if(!fav.includes(id))toggleFav(id);const g=G[id];likes[g.s]=(likes[g.s]||0)+1;likes[g.r]=(likes[g.r]||0)+1;if(el){el.classList.remove('boom');void el.offsetWidth;el.classList.add('boom')}feed.querySelectorAll(`[data-like="${id}"]`).forEach(b=>b.setAttribute('aria-pressed','true'))}
$('fl2').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.like){fav.includes(+d.like)?(toggleFav(+d.like),t.setAttribute('aria-pressed','false')):likeG(+d.like,t.closest('.sl').querySelector('.burst'))}
 if(d.want){likeG(+d.want);openAsk(G[+d.want])}
 if(d.det){openD(+d.det)}
 if(d.pin){openD(+d.pin);pinUI(+d.pin)}
 if(d.shr){const g=G[+d.shr];const url=baseUrl()+'#i-'+(g.g+1);if(navigator.share)navigator.share({title:'TOJAKO stavba',text:cap(title(g))+' za '+kc(g.p),url}).catch(()=>{});else{openD(g.g);shareUI(g)}}});
let lastTap=0;$('fl2').addEventListener('pointerup',e=>{if(e.target.closest('button,.ov'))return;const s=e.target.closest('.sl');if(!s)return;const n=Date.now();if(n-lastTap<320)likeG(+s.dataset.g,s.querySelector('.burst'));lastTap=n});
$('fx').onclick=()=>feed.close();
document.addEventListener('click',e=>{if(e.target.closest('[data-feed]'))openFeed()});
// ---------- big ask popup, one clear step tailored to what they want
const ask=$('askD');let askFiles=[],askG=null,askW='',askPlot='';
const AW={koupelna:['koupelnu','Vyfoťte současnou koupelnu','Chci rozpočet na koupelnu'],kuchyne:['kuchyň','Vyfoťte současnou kuchyň','Chci rozpočet na kuchyň'],byt:['rekonstrukci bytu','Vyfoťte byt, jak je teď','Chci rozpočet na byt'],dum:['dům na klíč','Máte projekt nebo fotku domu? Přidejte ji','Chci nabídku na dům'],podkrovi:['podkroví','Vyfoťte půdu a krov','Chci rozpočet na podkroví'],jine:['stavbu nebo rekonstrukci','Přidejte fotky, ať víme, o co jde','Chci rozpočet']};
const R2W={koupelna:'koupelna',kuchyne:'kuchyne',dum:'dum',drevostavba:'dum',podkrovi:'podkrovi'};
function setW(w){askW=w;const a=AW[w];document.querySelectorAll('#akWhat button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==w));$('akPhL').textContent=askFiles.length?$('akPhL').textContent:a[1];$('akGo').textContent=a[2];$('akPlot').hidden=w!='dum';$('akLink').hidden=w!='byt';$('akRest').hidden=false;if(!askG)$('akH').textContent='Chci '+a[0]+'.'}
function openAsk(g){askG=g||null;askFiles=[];askPlot='';$('akThumbs').innerHTML='';$('akPh').value='';$('akErr').hidden=true;
 document.querySelectorAll('#akPlot button').forEach(b=>b.setAttribute('aria-pressed','false'));
 if(g){$('akKick').textContent='Chci to taky';$('akH').textContent='Kolik by to stálo u vás?';$('akIns').innerHTML=`<div class="aki"><img src="${u(g.cover)}" alt=""><div><b>${esc(cap(title(g)))}</b><span>orientačně ${kc(g.p)} v Plzeňském kraji</span></div></div>`;$('akWhat').hidden=true;setW(R2W[g.r]||'byt')}
 else{$('akKick').textContent='Zdarma a nezávazně';$('akH').textContent='Co chcete postavit nebo předělat?';$('akIns').innerHTML='';$('akWhat').hidden=false;$('akRest').hidden=true;askW='';document.querySelectorAll('#akWhat button').forEach(b=>b.setAttribute('aria-pressed','false'))}
 $('akDone').hidden=true;$('akForm').hidden=false;showEst();if(!ask.open)ask.showModal()}
document.querySelectorAll('#akWhat button').forEach(b=>b.onclick=()=>setW(b.dataset.w));
document.querySelectorAll('#akPlot button').forEach(b=>b.onclick=()=>{askPlot=b.textContent;document.querySelectorAll('#akPlot button').forEach(x=>x.setAttribute('aria-pressed',x==b))});
$('akPh').onchange=()=>{askFiles=[...$('akPh').files].slice(0,10);$('akThumbs').innerHTML=askFiles.map(f=>`<img src="${URL.createObjectURL(f)}" alt="">`).join('');if(askFiles.length)$('akPhL').textContent=`${askFiles.length} ${askFiles.length==1?'fotka':askFiles.length<5?'fotky':'fotek'} připraveno`};
// automatic orientational budget, so every enquiry lands pre-evaluated
const W2R={koupelna:['koupelna'],kuchyne:['kuchyne'],byt:['obyvak','loznice','jidelna','detsky','kuchyne'],dum:['dum','drevostavba'],podkrovi:['podkrovi','loznice'],jine:['obyvak','loznice']};
const DEFA={koupelna:5,kuchyne:10,byt:60,dum:120,podkrovi:40,jine:30};
const ppmOf=w=>{const l=G.filter(g=>g.a&&W2R[w].includes(g.r));return l.length?med(l.map(g=>g.p/g.a)):0};
function estimate(){const w=askW||'jine',m=parseFloat(($('akM2').value||'').replace(',','.'));const area=m>0&&m<2000?m:DEFA[w];
 const ppm=askG&&askG.a?askG.p/askG.a:ppmOf(w);if(!ppm)return null;const mid=ppm*area,rd=x=>Math.round(x/1e4)*1e4;
 return {w,area,given:m>0,ppm:Math.round(ppm/100)*100,lo:rd(mid*.85),hi:rd(mid*1.2)}}
const inKraj=z=>{const n=+(z||'').replace(/\D/g,'').slice(0,3);return !n?'?':(n>=301&&n<=349?'ano':'ne')};
function showEst(){const e=estimate();if(!e||!askW){$('akEst').hidden=true;return}$('akEst').hidden=false;
 $('akEst').innerHTML=`<b>Orientačně ${kc(e.lo)} až ${kc(e.hi)}</b><span>${e.given?'pro '+e.area+' m²':'pro běžných '+e.area+' m², upřesněte plochu'} · přesný rozpočet po položkách pošleme do 48 h</span>`}
['akM2'].forEach(id=>$(id).addEventListener('input',showEst));
const _setW=setW;setW=function(w){_setW(w);showEst()};
let aiS=null;(async()=>{try{if(window.claude&&claude.use)aiS=await claude.use('sample')}catch(e){}})();
$('akForm').onsubmit=async e=>{e.preventDefault();const tel=$('akTel').value.replace(/\D/g,''),mail=$('akMail').value.trim();
 if(tel.length<9&&!/.+@.+\..+/.test(mail)){$('akTel').focus();$('akErr').hidden=false;return}$('akErr').hidden=true;
 const E=estimate(),zip=$('akZip').value,desc=$('akDesc').value.trim();
 let ai='';if(aiS&&(askFiles.length||desc)){$('akGo').disabled=true;$('akGo').textContent='Vyhodnocuji poptávku…';
  try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),25000);
   const r=await aiS(`Jsi rozpočtář stavební firmy TOJAKO stavba (Plzeňský kraj). Přišla poptávka: ${AW[askW||'jine'][0]}, plocha ${E?E.area+' m²':'neuvedena'}, popis zákazníka: "${desc||'bez popisu'}". ${askFiles.length?'Přiložené fotky ukazují současný stav.':''} Napiš česky pro firmu (ne pro zákazníka) max. 70 slov bez markdownu: současný stav, pravděpodobný rozsah prací po řemeslech (bourání, rozvody, obklady…), rizika a co se zeptat při telefonu. Nevymýšlej ceny.`,{signal:ctl.signal,modelTier:'default',images:askFiles.length?askFiles.slice(0,4):undefined});clearTimeout(t);ai=(r.text||'').trim()}catch(x){}
  $('akGo').disabled=false;$('akGo').textContent=AW[askW||'jine'][2]}
 const text=`Dobrý den, chci ${AW[askW||'jine'][0]} od TOJAKO stavba.
${askG?'Líbí se mi: '+cap(title(askG))+' (inspirace č. '+(askG.g+1)+', orientačně '+kc(askG.p)+')\n':''}${desc?'Popis: '+desc+'\n':''}${$('akLink').value&&askW=='byt'?'Inzerát: '+$('akLink').value+'\n':''}${askPlot?'Pozemek: '+askPlot+'\n':''}Jméno: ${$('akName').value||'–'}
Telefon: ${$('akTel').value||'–'}
E-mail: ${mail||'–'}
PSČ: ${zip||'–'}

— Automatické vyhodnocení —
Typ: ${AW[askW||'jine'][0]}, ${E?E.area+' m²'+(E.given?'':' (odhad, nezadáno)'):'plocha ?'}
Orientační rozpočet: ${E?kc(E.lo)+' až '+kc(E.hi)+' ('+nf.format(E.ppm)+' Kč/m²)':'–'}
Plzeňský kraj: ${inKraj(zip)} · Fotky: ${askFiles.length} · Kontakt: ${tel.length>=9?'telefon':''}${tel.length>=9&&mail?' + ':''}${mail?'e-mail':''}${ai?'\nAI posouzení: '+ai:''}`;
 $('akEst2').innerHTML=E?`<b>Orientačně ${kc(E.lo)} až ${kc(E.hi)}</b><span>Přesný rozpočet po položkách pošleme do 48 hodin.</span>`:'';
 $('akGo').disabled=true;$('akGo').textContent='Odesílám…';const sent=await sendMail(text,{name:$('akName').value.trim(),mail,tel});$('akGo').disabled=false;$('akGo').textContent=AW[askW||'jine'][2];const dh=document.querySelector('#akDone h2'),dp=document.querySelector('#akDone p');if(sent){dh.textContent='Poptávka odeslána ✓';dp.textContent='Přišla nám e-mailem i s fotkami. Ozveme se do 48 hodin. Chcete to rychleji? Napište nám i přes WhatsApp, nebo zavolejte.'}else{dh.textContent='Skoro hotovo';dp.textContent='Zprávu odešlete přes WhatsApp a do 48 hodin se ozveme.'}
 $('akWa').href='https://wa.me/420774152624?text='+encodeURIComponent(text);$('akNote').textContent=askFiles.length?'Fotky pak přiložte ve WhatsAppu.':'';done();
 function done(){$('akForm').hidden=true;$('akDone').hidden=false}};
$('akx').onclick=()=>ask.close();
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#poptavka"],[data-ask-open]');if(a){e.preventDefault();if(dlg.open)dlg.close();if($('art').open)$('art').close();openAsk(null)}});

document.addEventListener('click',e=>{if(e.target.closest('[data-ask-byt]')){e.preventDefault();openAsk(null);setW('byt');$('akWhat').hidden=true;$('akKick').textContent='Kupujete byt?';$('akH').textContent='Kolik bude stát rekonstrukce?'}});
const QA=[
['koupelna','Kolik stojí rekonstrukce koupelny v paneláku?','Malá koupelna v paneláku (4 až 6 m²) vychází u nás v kraji orientačně od 170 do 300 tisíc korun včetně práce a materiálu. Cenu nejvíc mění obklady, sanita a to, jestli se mění i stoupačky.','koupelna'],
['koupelna','Jak dlouho trvá rekonstrukce koupelny?','Běžná koupelna trvá 2 až 3 týdny: bourání a rozvody zhruba týden, hydroizolace a obklady další týden, sanita a dokončení pár dní. Velká koupelna s podlahovým topením 4 týdny.','koupelna'],
['koupelna','Vana, nebo sprchový kout?','Do malé koupelny se většinou vyplatí sprcha se žlabem: ušetří místo a lépe se uklízí. Vanu nechte, pokud máte malé děti nebo se rádi koupete. Kompromis je vana se zástěnou.','koupelna'],
['koupelna','Co je to bezbariérový sprchový kout se žlabem?','Sprcha bez vaničky, kde dlažba plynule přechází do sprchy a voda odtéká do žlabu u stěny. Potřebuje spád podlahy a pečlivou hydroizolaci, proto se řeší hned po vybourání.','koupelna'],
['koupelna','Je potřeba hydroizolace v celé koupelně?','Ve sprchové zóně vždy, včetně stěn do výšky sprchy. Na podlaze doporučujeme celou plochu. Je to levná vrstva, která šetří drahé opravy u sousedů pod vámi.','koupelna'],
['koupelna','Jaký obklad je teď v módě?','Velké formáty s minimem spár, teplé tóny písku a travertinu, matné povrchy a zelené nebo terakotové akcenty. Studená šedá a lesklá bílá ustupují.','koupelna'],
['koupelna','Vyplatí se podlahové topení v koupelně?','Elektrická topná rohož pod dlažbou stojí v malé koupelně pár tisíc a dlažba je příjemná na bosé nohy. Jako jediné topení ale nestačí, nechte i žebřík na ručníky.','koupelna'],
['koupelna','Můžu mít koupelnu z umakartového jádra hotovou bez bourání celého bytu?','Ano. Umakartové jádro se rozebere, postaví se nové příčky z pórobetonu nebo sádrokartonu a koupelna se udělá samostatně. Zbytek bytu může zůstat obydlený, jen počítejte s prachem.','koupelna'],
['koupelna','Co je v ceně rekonstrukce koupelny?','U nás vybourání, odvoz suti, nové rozvody vody, odpadů a elektro, hydroizolace, obklady a dlažba, sanita, baterie, osvětlení a úklid. Nábytek na míru a spotřebiče počítáme zvlášť.','koupelna'],
['koupelna','Potřebuji souhlas SVJ k rekonstrukci koupelny?','Rekonstrukci uvnitř bytu stačí obvykle oznámit správě domu. Pokud se sahá na stoupačky nebo společné rozvody, je potřeba se domluvit s SVJ nebo družstvem. Pomůžeme s tím.','koupelna'],
['kuchyne','Kolik stojí nová kuchyň na míru?','Kuchyňská linka na míru vychází orientačně od 140 do 680 tisíc korun podle délky, materiálu dvířek a pracovní desky. Spotřebiče jsou zvlášť.','kuchyne'],
['kuchyne','Lamino, lak, nebo dýha?','Lamino je nejlevnější a odolné. Lak vypadá luxusně a dá se v jakékoli barvě, ale je citlivější na oděrky. Dýha je pravé dřevo, teplá a drahá. Na pracovní desku doporučujeme kompakt nebo kámen.','kuchyne'],
['kuchyne','Jde v paneláku udělat kuchyňský ostrůvek?','Jde, pokud je kam vést přívod vody, odpad se spádem a elektro v podlaze. V paneláku je podlaha tenká, proto se ostrůvek často dělá bez dřezu, jen s varnou deskou nebo jako pracovní plocha.','kuchyne'],
['kuchyne','Jak dlouho trvá výroba a montáž kuchyně?','Výroba linky na míru trvá obvykle 4 až 8 týdnů od zaměření. Montáž pak 2 až 4 dny. Rozvody a zástěnu chystáme předem, aby kuchyň šla rovnou na hotové.','kuchyne'],
['kuchyne','Spojit kuchyň s obývákem?','Otevřený prostor je světlejší a lépe se v něm žije s rodinou. Potřebuje ale silnou digestoř a promyšlené světlo. Bourání příčky vždy posoudí statik, v paneláku jsou některé stěny nosné.','kuchyne'],
['kuchyne','Jaká digestoř do paneláku?','Odtah ven většinou nejde, proto recirkulace s uhlíkovým filtrem. Vyplatí se výkonnější motor a pravidelná výměna filtrů. Nově jsou oblíbené desky s integrovaným odsáváním.','kuchyne'],
['kuchyne','Co dát za kuchyňskou linku na zeď?','Obklad, sklo nebo pracovní deska vytažená na zeď. Nejpraktičtější je velkoformátová keramika nebo stejný materiál jako deska, bez spár na úklid.','kuchyne'],
['byt','Kolik stojí kompletní rekonstrukce bytu 3+1?','Kompletní rekonstrukce panelákového bytu 3+1 v Plzeňském kraji vychází orientačně od 650 tisíc do 1,5 milionu korun podle rozsahu a materiálů. Přesný rozpočet dáme po prohlídce.','obyvak'],
['byt','V jakém pořadí se dělá rekonstrukce bytu?','Bourání, nové rozvody elektro a vody, příčky a omítky, koupelna a WC, podlahy, malba, kuchyň a dveře, nakonec úklid. Dobrá parta to drží v jednom harmonogramu.','obyvak'],
['byt','Můžu bydlet v bytě během rekonstrukce?','Krátké práce ano, kompletní rekonstrukci nedoporučujeme. Bez vody, s prachem a hlukem to je pro všechny pomalejší. Typicky počítejte se 6 až 10 týdny mimo byt.','obyvak'],
['byt','Je potřeba měnit elektřinu v paneláku?','Ve starém paneláku jsou často hliníkové rozvody a málo okruhů. Při kompletní rekonstrukci je měníme vždy, později by se muselo znovu sekat do hotových zdí.','obyvak'],
['byt','Co je stěrka a proč ne obyčejná malba?','Stěrka vyrovná nerovné panelové stěny do roviny a malba pak vypadá jako nová. Na hladké stěny se dá dát i dekorativní vápenná nebo mikrocementová stěrka.','obyvak'],
['byt','Jakou podlahu do bytu?','Vinyl je odolný, tichý a dá se i do kuchyně. Dřevěná podlaha je teplejší a dá se přebrousit. V paneláku nezapomeňte na kročejovou izolaci kvůli sousedům.','obyvak'],
['byt','Vyplatí se koupit starší byt a zrekonstruovat ho?','Často ano, rozdíl v ceně mezi starým a novým bytem bývá vyšší než cena rekonstrukce. Pošlete nám odkaz na inzerát, spočítáme, kolik by stála rekonstrukce, než se rozhodnete.','obyvak'],
['byt','Jak rychle dostanu rozpočet?','Orientační rozpočet podle fotek do 48 hodin. Závazný rozpočet po prohlídce a zaměření.','obyvak'],
['loznice','Jak udělat malou ložnici větší?','Vestavná skříň až do stropu, světlé barvy, postel s úložným prostorem a světla na zdi místo nočních lampiček. Zrcadlová dvířka opticky zdvojí prostor.','loznice'],
['loznice','Jakou barvu do ložnice?','Uklidňující tlumené tóny: šalvějová, písková, pudrová nebo holubí modrá. Tmavá stěna za postelí dodá útulnost a nevadí, protože se v ložnici hlavně spí.','loznice'],
['detsky','Jak navrhnout dětský pokoj, aby vydržel do puberty?','Neutrální základ, nábytek, který roste s dítětem, a dost zásuvek u budoucího psacího stolu. Barevné jsou jen doplňky, ty se vymění levně.','detsky'],
['podkrovi','Kolik stojí půdní vestavba?','Půdní vestavba vychází orientačně od 14 do 26 tisíc korun za m² podle stavu krovu, zateplení a oken. U menšího podkroví to bývá 500 tisíc až 1,5 milionu.','podkrovi'],
['podkrovi','Potřebuji na podkroví stavební povolení?','Záleží na rozsahu. Pokud se mění vzhled střechy, přidávají vikýře nebo se zasahuje do nosných konstrukcí, je potřeba projekt a povolení. Projekt připraví náš ateliér.','podkrovi'],
['podkrovi','Jak zateplit podkroví, aby v létě nebylo horko?','Dostatečná vrstva izolace (alespoň 30 cm), pečlivá parozábrana a venkovní stínění oken. Izolace z dřevovláken drží v létě teplo venku déle než minerální vata.','podkrovi'],
['podkrovi','Kolik střešních oken potřebuji?','Plocha oken by měla být aspoň desetina podlahové plochy místnosti. Lepší je víc menších oken nebo okno s nástavcem než jedno velké.','podkrovi'],
['podkrovi','Unese strop půdní vestavbu?','To musí posoudit statik. Starší stropy z dřevěných trámů často potřebují zesílení. Vždy začínáme prohlídkou krovu a stropu.','podkrovi'],
['dum','Kolik stojí rodinný dům na klíč v Plzeňském kraji?','Dům 110 až 140 m² vychází orientačně od 4 do 8 milionů korun bez pozemku a přípojek, podle standardu. Přesnou cenu spočítáme z projektu.','dum'],
['dum','Zděný dům, nebo dřevostavba?','Dřevostavba se staví rychleji a má tenčí stěny se stejnou izolací. Zděný dům má větší akumulaci tepla a lépe drží chlad v létě. Cenově jsou dnes podobně, rozhoduje projekt.','drevostavba'],
['dum','Jak dlouho se staví rodinný dům?','Hrubá stavba 3 až 5 měsíců, dokončení dalších 4 až 6 měsíců. Dřevostavba bývá rychlejší. Delší je často vyřízení povolení než samotná stavba.','dum'],
['dum','Co všechno potřebuji, než začneme stavět?','Pozemek, projekt, stavební povolení a vyřízené přípojky. Projekt i povolení zařídí náš ateliér TOJAKO, takže máte projekt i stavbu z jedné ruky.','dum'],
['dum','Kolik stojí projekt rodinného domu?','Projekt pro povolení a provedení stavby bývá zhruba 3 až 5 % ceny stavby. Typový projekt je levnější, individuální lépe sedí na pozemek.','dum'],
['dum','Jaký tvar domu je nejlevnější na stavbu?','Jednoduchý obdélník se sedlovou střechou. Každý roh, výstupek a vikýř přidává práci a tepelné mosty. Jednoduchý dům se dá krásně vyřešit detaily.','dum'],
['dum','Jaké vytápění do novostavby?','Dnes nejčastěji tepelné čerpadlo vzduch-voda s podlahovým topením. V dobře zatepleném domě vychází provoz levně. Fotovoltaika na střeše ho dobře doplní.','dum'],
['dum','Dá se v kraji ještě stavět levně?','Levněji se staví tam, kde jsou dostupné pozemky s přípojkami, a s jednoduchým projektem. Pomůžeme posoudit pozemek ještě před koupí.','dum'],
['drevostavba','Jak dlouho vydrží dřevostavba?','Správně postavená dřevostavba vydrží stejně jako zděný dům. Klíčová je ochrana dřeva před vlhkostí, tedy parozábrana a odvětraná fasáda.','drevostavba'],
['drevostavba','Je dřevostavba hlučná?','Lehká konstrukce přenáší kroky víc než beton. Řeší se to izolací v příčkách a stropech a kročejovou izolací pod podlahou. Dobře udělaná dřevostavba je tichá.','drevostavba'],
['ceny','Proč jsou ceny v galerii jen orientační?','Každý byt a dům je jiný: stav rozvodů, rozměry, výběr materiálu. Ceny v galerii ukazují řád, závazný rozpočet dáme po prohlídce.',''],
['ceny','Co ovlivní cenu rekonstrukce nejvíc?','Rozsah bourání a rozvodů, velikost plochy a výběr obkladů, sanity a dvířek kuchyně. Práce tvoří zhruba polovinu ceny, materiál druhou.',''],
['ceny','Dáváte pevnou cenu?','Po prohlídce a výběru materiálů dostanete rozpočet položku po položce. Změny během stavby vždy odsouhlasíme předem.',''],
['ceny','Kde všude stavíte?','Jen v Plzeňském kraji: Plzeň a okolí, Rokycany, Klatovy, Domažlice, Tachov, Stříbro, Přeštice, Nepomuk. Zadejte PSČ a uvidíte vzdálenost.',''],
['ceny','Jak to u vás probíhá?','Pošlete, co se vám líbí, a pár fotek. Zavoláme, přijedeme na prohlídku, architekt připraví rozpočet a návrh a parta postaví. Jeden kontakt od začátku do konce.',''],
['ceny','Musím si materiál vybírat sám?','Nemusíte. Architekt z ateliéru připraví výběr obkladů, sanity a barev podle stylu, který se vám líbí, a vy jen schválíte.','']];
const QC={koupelna:'Koupelny',kuchyne:'Kuchyně',byt:'Byty',loznice:'Ložnice',detsky:'Dětské pokoje',podkrovi:'Podkroví',dum:'Domy',drevostavba:'Dřevostavby',ceny:'Ceny a průběh'};

// ---------- poradna
let qaC='',qaQ='';
const qaHit=q=>(!qaC||q[0]==qaC)&&(!qaQ||(q[1]+' '+q[2]).toLowerCase().includes(qaQ));
let qaAll=false;
function renderQA(){const cnt=k=>QA.filter(q=>!k||q[0]==k).length;
 $('qaCats').innerHTML=[['','Všechna témata'],...Object.entries(QC)].map(([k,l])=>`<button class="qcat" type="button" data-c="${k}" aria-pressed="${qaC==k}">${l}<i>${cnt(k)}</i></button>`).join('');
 $('qaCats').querySelectorAll('.qcat').forEach(b=>b.onclick=()=>{qaC=b.dataset.c;qaAll=false;renderQA()});
 const a=QA.filter(qaHit),lim=qaAll||qaQ?a.length:6;
 $('qaList').innerHTML=a.slice(0,lim).map((q,i)=>`<details class="qa"${i==0&&qaQ?' open':''}><summary>${esc(q[1])}</summary><p>${esc(q[2])}</p><div class="row">${q[3]&&byRoom[q[3]]?`<button class="ghost" type="button" data-qr="${q[3]}">Inspirace: ${esc(R[q[3]][0])} (${byRoom[q[3]].length})</button>`:''}<button class="btn" type="button" data-ask-open>Chci rozpočet</button></div></details>`).join('')+(a.length>lim?`<button class="ghost qmore" type="button" id="qaMore">Zobrazit dalších ${a.length-lim} otázek</button>`:'')||'<p>Na tohle zatím odpověď nemáme. Zeptejte se Tojíka, nebo zavolejte 774 152 624.</p>';
 if($('qaMore'))$('qaMore').onclick=()=>{qaAll=true;renderQA()};
 $('qaList').querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>{trendF=null;setRoom(b.dataset.qr);$('galerie').scrollIntoView({behavior:'smooth'})});
 $('qaN').textContent=`${QA.length} odpovědí architekta v ${Object.keys(QC).length} tématech`}
$('qaS').oninput=()=>{qaQ=$('qaS').value.trim().toLowerCase();renderQA()};
renderQA();
// AI poradce (Claude via sample capability); hidden when unavailable
(async()=>{if(!window.claude||!claude.use)return;let sample=null;try{sample=await claude.use('sample')}catch(e){}if(!sample)return;
 $('ai').hidden=false;let ctl=null,imgs=[];
 try{const lim=await sample.limits();if(lim&&lim.images)$('aiPhW').hidden=false}catch(e){}
 $('aiPh').onchange=()=>{imgs=[...$('aiPh').files].slice(0,3);$('aiPhL').textContent=imgs.length?`📷 ${imgs.length} ${imgs.length==1?'fotka':'fotky'}`:'📷 Přidat fotku'};
 const prices=Object.keys(R).map(r=>`${R[r][0]}: typicky ${kc(med(byRoom[r].map(g=>g.p)))} (rozpětí ${kc(Math.min(...byRoom[r].map(g=>g.p)))} až ${kc(Math.max(...byRoom[r].map(g=>g.p)))})`).join('\n');
 const base=QA.map(q=>'Otázka: '+q[1]+'\nOdpověď: '+q[2]).join('\n\n');
 $('aiF').onsubmit=async e=>{e.preventDefault();const q=$('aiQ').value.trim();if(!q&&!imgs.length)return $('aiQ').focus();
  if(ctl)ctl.abort();ctl=new AbortController();$('aiA').hidden=false;$('aiA').textContent='Přemýšlím…';$('aiGo').disabled=true;
  const prompt=`Jsi poradce firmy TOJAKO stavba (architektonický ateliér TOJAKO a vlastní stavební parta, Líně u Plzně). Stavíme a rekonstruujeme jen v Plzeňském kraji: koupelny, kuchyně, byty, podkroví, rodinné domy a dřevostavby.
Odpověz česky, věcně a lidsky, maximálně 120 slov, bez nadpisů a bez markdownu. Ceny uváděj jen orientačně a jen podle dat níže. Nevymýšlej reference, hodnocení, dotace ani zákony, které si nejsi jistý. U právních a statických věcí doporuč ověření. Na konci jednou větou nabídni rozpočet zdarma do 48 hodin (tel. 774 152 624). Pokud je přiložená fotka, popiš, co na ní vidíš (stav, styl, co by šlo zlepšit) a odhadni rozsah prací.
Orientační ceny z naší galerie:
${prices}
Naše odpovědi na časté otázky:
${base}

Otázka zákazníka: ${q||'Co byste udělali s tímhle prostorem a kolik by to stálo?'}`;
  try{const r=await sample(prompt,{signal:ctl.signal,modelTier:'default',images:imgs.length?imgs:undefined,onText:({text})=>{$('aiA').textContent=text}});$('aiA').textContent=r.text;$('aiCta').hidden=false}
  catch(x){if(x&&x.code=='not_granted'){$('ai').hidden=true}else $('aiA').textContent=x&&x.code=='rate_limited'?'Teď je moc dotazů najednou, zkuste to prosím za chvíli.':'Odpověď se nepodařilo načíst. Zavolejte nám na 774 152 624.'}
  finally{$('aiGo').disabled=false}}})();

// back button / swipe-back closes popups instead of leaving the page
(()=>{const P=HTMLDialogElement.prototype,sm=P.showModal;
P.showModal=function(){sm.call(this);if(!this.dataset.h){this.dataset.h=1;this.addEventListener('close',()=>{const d=this;if(d._pop){d._pop=false;return}setTimeout(()=>{if(!document.querySelector('dialog[open]')&&history.state&&history.state.dlg)history.back()},0)})}
 if(!(history.state&&history.state.dlg===this.id))history.pushState({dlg:this.id},'')};
addEventListener('popstate',()=>{const keep=history.state&&history.state.dlg;document.querySelectorAll('dialog[open]').forEach(d=>{if(d.id!==keep){d._pop=true;d.close()}})})})();
// lock page scroll under any open popup (one scroll only)
new MutationObserver(()=>document.documentElement.classList.toggle('lock',!!document.querySelector('dialog[open]'))).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});

// gallery filter bar only sticks while you are in the gallery
(()=>{const fb=document.querySelector('.fbar'),gr=$('grid');if(!fb||!gr)return;const chk=()=>{const r=gr.getBoundingClientRect();fb.classList.toggle('hid',r.bottom<200)};addEventListener('scroll',chk,{passive:true});chk()})();


// ===== v4: tags, natural-language + AI search, related Q&A, always-visible contact
const CN={'Bílá':'bila','Krémová':'bila','Béžová':'bez','Písková':'bez','Taupe':'bez','Světle šedá':'seda','Šedá':'seda','Grafitová':'cerna','Černá':'cerna','Ořech':'hneda','Dub':'hneda','Čokoládová':'hneda','Terakota':'barevna','Cihlová':'barevna','Pudrová':'bez','Hořčicová':'barevna','Olivová':'zelena','Šalvějová':'zelena','Lahvově zelená':'zelena','Petrolejová':'modra','Námořnická':'modra','Holubí modrá':'modra','Mátová':'zelena'};
const deacc=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const KWR=[[/koupel/,'r','koupelna'],[/kuch/,'r','kuchyne'],[/obyv/,'r','obyvak'],[/lozn/,'r','loznice'],[/drevostav|drevene? dom/,'r','drevostavba'],[/\bdum\b|\bdomy?\b|domu|rodinn|bungalov|novostavb/,'r','dum'],[/jidel/,'r','jidelna'],[/detsk/,'r','detsky'],[/podkrov|puda|pudni/,'r','podkrovi'],[/predsin|pracovn/,'r','ostatni'],
[/modern/,'s','mod'],[/skandin|seversk/,'s','skan'],[/japandi|prirodn/,'s','prir'],[/minimal/,'s','min'],[/luxus/,'s','lux'],[/klasic|tradicn/,'s','klas'],[/rustik|chalup|venkov|selsk/,'s','rust'],[/industri|loft/,'s','ind'],
[/\bbil|svetl/,'c','bila'],[/\bbez|pisk|kremov/,'c','bez'],[/\bsed/,'c','seda'],[/cern|grafit|tmav/,'c','cerna'],[/hned|orech|cokolad/,'c','hneda'],[/zelen|oliv|salvej/,'c','zelena'],[/modr|namornick|petrol/,'c','modra'],[/terakot|cihlov|cerven|oranz|barevn|horcic/,'c','barevna'],
[/drev|\bdub/,'m','drevo'],[/mramor/,'m','mramor'],[/kamen/,'m','kamen'],[/beton|sterk/,'m','beton'],[/sklo|prosklen|velka okna/,'m','sklo'],[/cihl/,'m','cihla'],[/obklad|dlazb/,'m','obklad']];
function parseQ(q){const t=deacc(q),f={r:'',s:[],c:[],m:[],max:0};
 KWR.forEach(([re,k,v])=>{if(re.test(t)){if(k=='r'){if(!f.r)f.r=v}else if(!f[k].includes(v))f[k].push(v)}});
 const mm=t.match(/do\s*(\d+[\d\s,.]*)\s*(mil|milion|tis|tisic|k\b|kc)?/);if(mm){let n=parseFloat(mm[1].replace(/\s/g,'').replace(',','.'));const u=mm[2]||'';n=u.startsWith('mil')?n*1e6:(u.startsWith('tis')||u=='k'||n<5000?n*1e3:n);f.max=n}
 return f}
function relax(f){const order=['m','c','s','max'];const cnt=()=>rec.filter(g=>(!f.r||g.r==f.r)&&(!f.s.length||f.s.includes(g.s))&&(!f.c.length||f.c.includes(g.c))&&(!f.m.length||f.m.includes(g.m))&&(!f.max||g.p<=f.max)).length;
 const drop=[];for(const k of order){if(cnt()>=12)break;if(k=='max'?f.max:f[k].length){drop.push(k=='m'?f.m.map(x=>M[x]).join(', '):k=='c'?f.c.map(x=>C[x][0]).join(', '):k=='s'?f.s.map(x=>S[x].n).join(', '):'cenu');if(k=='max')f.max=0;else f[k]=[]}}return drop}
function applyF(f,label){trendF=f.max?{t:label||('do '+kc(f.max)),f:g=>g.p<=f.max}:null;st.r=f.r||'';st.s=new Set(f.s||[]);st.c=new Set(f.c||[]);st.m=new Set(f.m||[]);st.p='';st.n=30;update();
 [...document.querySelectorAll('.cats button')].forEach(b=>b.setAttribute('aria-pressed',(b.dataset.r||'')==st.r));
 if(dlg.open)dlg.close();$('galerie').scrollIntoView({behavior:'smooth'})}
const descF=f=>[f.r&&R[f.r][0],...f.s.map(k=>S[k].n),...f.c.map(k=>C[k][0]),...f.m.map(k=>M[k]),f.max&&'do '+kc(f.max)].filter(Boolean).join(' · ');
// hero: one big search box (+ AI if allowed)
let aiQ=null;(async()=>{try{if(window.claude&&claude.use)aiQ=await claude.use('sample')}catch(e){}})();
$('hsQform').onsubmit=async e=>{e.preventDefault();const q=$('hsQ').value.trim();if(!q){$('hsQ').focus();return}
 let f=parseQ(q),note='';
 if(aiQ){$('hsQgo').disabled=true;$('hsQgo').textContent='Hledám…';
  try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),12000);
   const r=await aiQ(`Převeď přání zákazníka na filtry galerie. Vrať jen JSON {"r":"","s":[],"c":[],"m":[],"max":0,"say":""}. r jedna z: ${Object.keys(R).join(',')} nebo "". s z: ${Object.keys(S).join(',')}. c z: ${Object.keys(C).join(',')}. m z: ${Object.keys(M).join(',')}. max = maximální cena v Kč nebo 0. say = jedna krátká česká věta, co jsi našel a proč (bez cen). Přání: "${q.replace(/"/g,"'")}"`,{signal:ctl.signal,modelTier:'fast'});clearTimeout(t);
   const j=JSON.parse((r.text||'').match(/\{[\s\S]*\}/)[0]);const ok=(a,o)=>(a||[]).filter(x=>o[x]);
   f={r:R[j.r]?j.r:'',s:ok(j.s,S),c:ok(j.c,C),m:ok(j.m,M),max:+j.max||0};note=j.say||''}catch(x){}
  $('hsQgo').disabled=false;$('hsQgo').textContent='Hledat'}
 const dr=relax(f);applyF(f,'„'+q+'“');const d=descF(f)+(dr.length?` (volněji: bez „${dr.join('“, „')}“, ať je z čeho vybírat)`:'');$('aiSay').hidden=false;$('aiSay').innerHTML=`<b>Hledáte:</b> ${esc(q)}${d?` <span class="small">→ ${esc(d)}</span>`:''}${note?`<br>${esc(note)}`:''} <button class="lnk" type="button" id="aiSayX">Zrušit</button>`;$('aiSayX').onclick=()=>{$('aiSay').hidden=true;reset()}};
document.querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>{$('hsQ').value=b.textContent;$('hsQform').requestSubmit()});
// detail: clickable tags, related Q&A, contact
const _openD=openD;openD=function(i){_openD(i);const g=G[i];if(!g)return;const bd=$('dBd');
 bd.querySelectorAll('.dpall span').forEach((s,k)=>{const nm=g.pal[k]&&g.pal[k][0],c=CN[nm];if(!c)return;s.classList.add('tagc');s.title='Ukázat interiéry v odstínu '+nm;s.onclick=()=>applyF({r:g.r,s:[],c:[c],m:[],max:0})});
 const tags=`<div class="tags">${[['r',g.r,'#'+R[g.r][1]],['s',g.s,'#'+S[g.s].n.split(' ')[0].toLowerCase()],['c',g.c,'#'+C[g.c][0].split(' ')[0].toLowerCase()],['m',g.m,'#'+M[g.m].split(' ')[0].toLowerCase()],['p','',`#do ${tis(Math.ceil(g.p*1.2/1e5)*1e5)} Kč`]].map(([k,v,l])=>`<button type="button" data-tk="${k}" data-tv="${v}">${esc(l)}</button>`).join('')}</div>`;
 bd.querySelector('h2').insertAdjacentHTML('afterend',tags);
 bd.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{const k=b.dataset.tk,v=b.dataset.tv,f={r:'',s:[],c:[],m:[],max:0};if(k=='r')f.r=v;else if(k=='p'){f.r=g.r;f.max=Math.ceil(g.p*1.2/1e5)*1e5}else{f.r=g.r;f[k]=[v]}applyF(f)});
 const qr=g.r=='obyvak'||g.r=='jidelna'||g.r=='ostatni'?'byt':g.r;const rel=QA.filter(q=>q[0]==qr||q[3]==g.r).slice(0,3).concat(QA.filter(q=>q[0]=='ceny').slice(0,1));
 const box=`<div class="relqa"><h3>Lidé se k tomu ptají</h3>${rel.map(q=>`<details><summary>${esc(q[1])}</summary><p>${esc(q[2])}</p></details>`).join('')}<button class="lnk" type="button" id="relAll">Celá poradna ›</button></div>
 <div class="dcall"><div><b>Chcete to taky?</b><span>Architekt vám zavolá a do 48 h pošle rozpočet.</span></div><a class="btn" href="tel:+420774152624"><svg class="phi" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg> 774 152 624</a><button class="ghost" type="button" id="want2">Napsat poptávku</button></div>`;
 bd.querySelector('.tip').insertAdjacentHTML('afterend',box);
 $('relAll').onclick=()=>{dlg.close();$('poradna').scrollIntoView({behavior:'smooth'})};$('want2').onclick=()=>{dlg.close();openAsk(g)}};
// ===== Tojík: interactive mascot advisor (follows you, comments on what you look at)
(()=>{const face=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="22" fill="#ffd9b8"/><path d="M8 30a24 24 0 0 1 48 0z" fill="#f26a1b"/><rect x="5" y="28" width="54" height="6" rx="3" fill="#d9540c"/><rect x="29" y="9" width="6" height="16" rx="3" fill="#ffb27a"/><circle cx="24" cy="40" r="3" fill="#1d1a17"/><circle cx="40" cy="40" r="3" fill="#1d1a17"/><path d="M24 48q8 7 16 0" stroke="#1d1a17" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="18" cy="46" r="3" fill="#ffb0a0" opacity=".7"/><circle cx="46" cy="46" r="3" fill="#ffb0a0" opacity=".7"/></svg>`;
 const w=document.createElement('div');w.id='tj';w.innerHTML=`<div class="tjb" id="tjB" hidden><button class="tjbx" type="button" aria-label="Skrýt">×</button><span id="tjBt"></span></div><button class="tjf" id="tjF" type="button" aria-label="Rádce Tojík">${face}</button>
 <aside class="tjp" id="tjP" hidden aria-label="Rádce Tojík"><header>${face}<div><b>Tojík</b><span>stavební rádce TOJAKO</span></div><button type="button" id="tjX" class="tjx">✕ Zavřít</button></header><div class="tjm" id="tjM" aria-live="polite"></div><div class="tjs" id="tjS"></div><form id="tjForm"><input id="tjI" placeholder="Zeptejte se na cokoli…" aria-label="Otázka pro Tojíka"><button class="btn" type="submit">➤</button></form><div class="tjc"><a href="tel:+420774152624"><svg class="phi" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg> 774 152 624</a><button type="button" class="lnk" id="tjAsk">Chci rozpočet</button></div></aside>`;
 document.body.appendChild(w);const M_=$('tjM');let ctx=null,said=new Set();
 const add=(t,me)=>{const d=document.createElement('div');d.className=me?'me':'tj';d.textContent=t;M_.appendChild(d);M_.scrollTop=1e6;return d};
 const sugg=a=>{$('tjS').innerHTML=a.map(x=>`<button type="button">${esc(x)}</button>`).join('');$('tjS').querySelectorAll('button').forEach(b=>b.onclick=()=>ask(b.textContent))};
 const bubble=t=>{if(!$('tjP').hidden)return;$('tjBt').textContent=t;$('tjB').hidden=false;clearTimeout(bubble.t);bubble.t=setTimeout(()=>$('tjB').hidden=true,9000)};
 const open=()=>{$('tjP').hidden=false;$('tjB').hidden=true;if(!M_.children.length){add('Ahoj, jsem Tojík. Pomůžu vám najít styl, odhadnout cenu a domluvit se s naší partou. Na co se chcete zeptat?');}
  sugg(ctx?['Kolik by to stálo u mě?','Co všechno je v ceně?','Jak dlouho to trvá?','Najdi mi podobné']:['Kolik stojí koupelna?','Co je teď v módě?','Jak probíhá rekonstrukce?','Chci rozpočet']);$('tjI').focus()};
 $('tjF').onclick=()=>$('tjP').hidden?open():($('tjP').hidden=true);$('tjB').onclick=e=>{if(e.target.closest('.tjbx')){$('tjB').hidden=true;return}open()};$('tjX').onclick=()=>$('tjP').hidden=true;
 $('tjAsk').onclick=()=>{$('tjP').hidden=true;if(dlg.open)dlg.close();openAsk(ctx)};
 const local=q=>{const t=deacc(q);if(/podobn/.test(t)&&ctx){applyF({r:ctx.r,s:[ctx.s],c:[],m:[],max:0});return 'Hotovo, ukazuji podobné interiéry ve stylu '+S[ctx.s].n.toLowerCase()+'.'}
  if(/rozpocet|nabidk|cenov/.test(t)&&!/kolik/.test(t)){setTimeout(()=>$('tjAsk').click(),400);return 'Otevírám formulář. Stačí telefon a pár fotek, rozpočet pošleme do 48 hodin.'}
  if(ctx&&/kolik|cen|stal/.test(t))return `${cap(title(ctx))} vychází orientačně na ${kc(ctx.p)}${ctx.a?` při ${ctx.a} m² (asi ${nf.format(Math.round(ctx.p/ctx.a/100)*100)} Kč/m²)`:''}. Přesnou cenu spočítáme podle vašich fotek a rozměrů.`;
  if(ctx&&/v cene|zahrnut/.test(t))return 'V ceně je: '+INC[ctx.r].join(', ').toLowerCase()+'.';
  if(ctx&&/dlouho|trva|termin/.test(t))return `Zhruba ${ctx.w} týdnů od začátku prací. Termín vám řekneme hned při telefonu.`;
  if(/mod|trend/.test(t))return 'Teď letí teplé zemité tóny, dřevo, mikrocement a matné černé baterie. Studená šedá ustupuje. Zkuste kvíz a najdete svůj styl za minutu.';
  const words=t.split(/\W+/).filter(x=>x.length>3);let best=null,bs=0;QA.forEach(q=>{const s=words.filter(x=>deacc(q[1]+' '+q[2]).includes(x.slice(0,5))).length;if(s>bs){bs=s;best=q}});
  return best&&bs?best[2]:'Tohle raději probereme osobně. Zavolejte na 774 152 624, nebo mi nechte kontakt přes „Chci rozpočet“.'};
 async function ask(q){if(!q)return;add(q,true);const d=add('…');
  if(aiQ&&!/podobn|rozpocet/.test(deacc(q))){try{const base=QA.map(x=>x[1]+' '+x[2]).join('\n');const r=await aiQ(`Jsi Tojík, veselý a věcný stavební rádce firmy TOJAKO stavba (architekt a vlastní parta, jen Plzeňský kraj, tel. 774 152 624). Odpovídej česky, max 70 slov, tykat ne, bez markdownu. Ceny jen orientačně a jen z dat. Nevymýšlej reference. Když je to vhodné, nabídni rozpočet zdarma do 48 h.
${ctx?`Zákazník si právě prohlíží: ${cap(title(ctx))}, styl ${S[ctx.s].n}, orientačně ${kc(ctx.p)}${ctx.a?', '+ctx.a+' m²':''}, realizace ${ctx.w} týdnů. V ceně: ${INC[ctx.r].join(', ')}.`:''}
Naše znalosti:\n${base}\n\nOtázka: ${q}`,{modelTier:'fast',onText:({text})=>{d.textContent=text;M_.scrollTop=1e6}});d.textContent=r.text;return}catch(x){}}
  d.textContent=local(q)}
 $('tjForm').onsubmit=e=>{e.preventDefault();const q=$('tjI').value.trim();$('tjI').value='';ask(q)};
 // context awareness
 const _o=openD;openD=function(i){_o(i);ctx=G[i];const k='d'+ctx.r;const lines={koupelna:'Tahle koupelna se vám líbí? Řeknu vám, kolik by stála u vás.',kuchyne:'Pěkná kuchyň. Chcete vědět, co všechno je v ceně?',dum:'Dům na klíč? Poradím s pozemkem i projektem.',drevostavba:'Dřevostavba stojí rychle. Zeptejte se mě, jak dlouho.'};bubble(lines[ctx.r]||'Zeptejte se mě na cokoli k tomuhle interiéru.')};
 setTimeout(()=>bubble('Ahoj, jsem Tojík. Nevíte si rady? Zeptejte se mě.'),7000);
 // keep Tojík above any open popup
 new MutationObserver(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const host=d&&d.id!='feed'?d:document.body;if(w.parentNode!==host)host.appendChild(w);if(!d)ctx=null;$('tjF').hidden=!!(d&&d.id=='feed')}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
})();
// click outside a popup closes it
document.addEventListener('click',e=>{const t=e.target;
 if(t.tagName=='DIALOG'&&t.open&&t.id!='feed'){const r=t.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){t.close();return}}
 if(dlg.open&&t.closest('#dlg .car figure')&&matchMedia('(hover:hover)').matches){let out=t.tagName!='IMG';
  if(!out&&t.naturalWidth&&getComputedStyle(t).objectFit=='contain'){const r=t.getBoundingClientRect(),k=Math.min(r.width/t.naturalWidth,r.height/t.naturalHeight),w=t.naturalWidth*k,h=t.naturalHeight*k,x0=r.left+(r.width-w)/2,y0=r.top+(r.height-h)/2;out=e.clientX<x0||e.clientX>x0+w||e.clientY<y0||e.clientY>y0+h}
  if(out){dlg.close();return}}
 if(!$('tjP').hidden&&!t.closest('#tj')){$('tjP').hidden=true}});
// visible photographer credit (Unsplash/Pexels guidelines)
const cr=id=>{const p=P[id];return `Foto: <a href="${p.src=='p'?'https://www.pexels.com/photo/'+p.s+'/':'https://unsplash.com/@'+p.u+'?utm_source=tojako_stavba&utm_medium=referral'}" target="_blank" rel="noopener">${esc(p.n)}</a> / <a href="${p.src=='p'?'https://www.pexels.com':'https://unsplash.com/?utm_source=tojako_stavba&utm_medium=referral'}" target="_blank" rel="noopener">${p.src=='p'?'Pexels':'Unsplash'}</a>`};
{const _oc=openD;openD=function(i){_oc(i);const g=G[i];if(!g)return;[...$('car').children].forEach((f,k)=>{if(!f.querySelector('.pcr'))f.insertAdjacentHTML('beforeend',`<span class="pcr">${cr(g.ids[k]||g.cover)}</span>`)})}}
new MutationObserver(()=>document.querySelectorAll('#fl2 .sl:not([data-cr])').forEach(s=>{s.dataset.cr=1;const g=G[+s.dataset.g];if(g)s.insertAdjacentHTML('beforeend',`<span class="pcr fcr">${cr(g.cover)}</span>`)})).observe(document.body,{childList:true,subtree:true});
window.__t={openD:i=>openD(i),G};

// Viditelný odkaz na inspiraci v detailu + adresa v liště prohlížeče
{const st=document.createElement('style');st.textContent=`.lnkrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;background:#f4efe8;border-radius:16px;padding:10px 12px;margin:0 0 16px}.lnkrow span{font-weight:800;font-size:14px;flex:1 1 100%}.lnkrow input{flex:1 1 200px;min-width:0;border:2px solid #e2d9cd;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;color:#1d1a17;background:#fff}.lnkrow .btn{min-height:44px;padding:0 16px;font-size:15px}`;document.head.appendChild(st);
const _o6=openD;openD=function(i){_o6(i);const g=G[i];const d=$('dBd');if(!g||!d||d.querySelector('.lnkrow'))return;
 const url=baseUrl()+'#i-'+(g.g+1);const html=`<div class="lnkrow"><span>🔗 Odkaz na tuto inspiraci</span><input readonly value="${esc(url)}" aria-label="Odkaz"><button class="btn" type="button">Kopírovat odkaz</button></div>`;
 const pv=d.querySelector('.pvb');if(pv)pv.insertAdjacentHTML('afterend',html);else{const a=d.querySelector('.acts2');a?a.insertAdjacentHTML('afterend',html):d.insertAdjacentHTML('afterbegin',html)}
 const lr=d.querySelector('.lnkrow'),li=lr.querySelector('input'),lb=lr.querySelector('button');li.onclick=()=>li.select();
 lb.onclick=async()=>{try{await navigator.clipboard.writeText(url)}catch(e){li.select();document.execCommand&&document.execCommand('copy')}lb.textContent='✓ Zkopírováno';setTimeout(()=>lb.textContent='Kopírovat odkaz',2200)};
 try{history.replaceState(history.state,'',url)}catch(e){}};
const dl=$('dlg');dl&&dl.addEventListener('close',()=>{if(/^#i-/.test(location.hash))try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}});}

// Poptávka: logické pořadí kroků 1 situace → 2 o projektu → 3 fotky → 4 kontakt; posuvník uvnitř okna
{const st=document.createElement('style');st.textContent=`
#askD[open]{overflow:hidden;display:flex;flex-direction:column}#askD .akb{overflow-y:auto;overscroll-behavior:contain;max-height:calc(100dvh - 40px);scrollbar-width:thin;scrollbar-color:#d9cfc3 transparent;scrollbar-gutter:stable;flex:1}
@media(max-width:700px){#askD .akb{max-height:100dvh}}
.akst{display:flex;align-items:center;gap:8px;font-weight:900;font-size:15px;margin:8px 0 -4px}.akst i{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--or);color:#fff;font-size:13px}.akst small{font-weight:600;opacity:.6}
#akPlot .akw button{flex:1 1 150px}.aknote{background:#f4efe8;border-radius:14px;padding:10px 14px;font-size:14px;margin:8px 0 0}`;document.head.appendChild(st);
const akb=document.querySelector('#askD .akb'),x=$('akx'),rest=$('akRest'),f=rest&&rest.querySelector('.akf');
if(akb&&x)akb.prepend(x);
if(rest&&f){const H=(n,t,s)=>{const d=document.createElement('div');d.className='akst';d.innerHTML=`<i>${n}</i>${t}${s?` <small>${s}</small>`:''}`;return d};
 const plot=$('akPlot'),ph=rest.querySelector('.akph'),th=$('akThumbs'),desc=$('akDesc'),r2=f.querySelectorAll('.r2'),mail=$('akMail');
 const hSit=H(1,'Jaká je vaše situace?'),hPr=H('','O projektu','stačí odhad'),hPh=H('','Fotky','nepovinné'),hK=H('','Kam se vám ozveme?');
 const note=document.createElement('div');note.className='aknote';note.hidden=true;
 plot.querySelector('.small').remove();
 f.prepend(hSit,plot,note,hPr,$('akLink'),desc,r2[0],hPh,ph,th,hK,r2[1],mail);
 const B=plot.querySelectorAll('button');B[0].textContent='Mám pozemek';B[1].textContent='Pozemek teprve hledám';B[2].textContent='Mám starý dům na přestavbu';
 const num=()=>{let n=1;[hSit,hPr,hPh,hK].forEach(h=>{if(h.hidden||(h==hSit&&plot.hidden))h.hidden=h==hSit&&plot.hidden;if(!h.hidden)h.querySelector('i').textContent=n++})};
 const PH={ano:['Máte projekt, náčrt nebo fotku pozemku? Přidejte je','Pošlete i číslo parcely nebo obec, prověříme, co se na pozemku dá postavit.'],hledam:['Máte vyhlédnutý pozemek? Přidejte fotku nebo inzerát','Pomůžeme s výběrem: řekneme, jestli se na pozemku dá stavět a kolik budou stát přípojky.'],dum:['Vyfoťte dům, jak je teď','Starý dům posoudíme na místě: co zachovat, co zbourat, a jestli se víc vyplatí přestavba, nebo novostavba.']};
 const ps=setW;setW=function(w){ps(w);const d=w=='dum';hSit.hidden=!d;plot.hidden=!d;note.hidden=true;hPh.hidden=d&&!askPlot;ph.hidden=d&&!askPlot;
  $('akM2').placeholder=d?'Velikost domu m² (stačí odhad)':'Plocha m² (stačí odhad)';
  desc.placeholder=d?'Jaký dům chcete? Třeba: přízemní, 4+kk, garáž (nepovinné)':w=='byt'?'Co chcete předělat? Třeba: jádro, kuchyň, podlahy (nepovinné)':'Krátce popište, co chcete (nepovinné)';num()};
 B.forEach(b=>b.addEventListener('click',()=>{const p=PH[b.dataset.p];askPlot=b.textContent;if(!askFiles.length)$('akPhL').textContent=p[0];note.textContent=p[1];note.hidden=false;hPh.hidden=false;ph.hidden=false;num()}));}}

// Poptávka v2: vzor s křížkem, situace podle typu (byt vyhlédnutý → odkaz), fotky hned potom, cena až po zadání plochy a s vysvětlením
{const st=document.createElement('style');st.textContent=`.aki{position:relative}.aki .akvz{display:block;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:var(--or);margin-bottom:2px}.aki .akxx{position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:50%;border:0;background:#fff;color:#1d1a17;font-weight:900;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}.akest.hint{background:#f4efe8}.akest.hint b{color:#1d1a17;font-size:16px}#askD .akb h2{padding-right:120px}@media(max-width:700px){#askD .akb h2{padding-right:0;margin-top:44px}}.akest small{display:block;font-size:12.5px;color:#6b625a;margin-top:4px;line-height:1.4}`;document.head.appendChild(st);
const f=document.querySelector('#akRest .akf'),plot=$('akPlot');if(f&&plot){
 const hs=[...f.querySelectorAll('.akst')],[hSit,hPr,hPh,hK]=hs,note=f.querySelector('.aknote'),ph=f.querySelector('.akph'),th=$('akThumbs'),link=$('akLink'),desc=$('akDesc'),r2=f.querySelectorAll('.r2');
 f.prepend(hSit,plot,note,link,hPh,ph,th,hPr,desc,r2[0],hK);
 const wrap=plot.querySelector('.akw');
 const SIT={dum:[['ano','Mám pozemek'],['hledam','Pozemek teprve hledám'],['dum','Mám starý dům na přestavbu']],byt:[['muj','Bydlím v něm'],['vyhl','Mám vyhlédnutý byt ke koupi'],['novy','Kupuji novostavbu']],koupelna:[['panel','V paneláku'],['cihla','V cihlovém bytě'],['rd','V rodinném domě']],kuchyne:[['panel','V paneláku'],['cihla','V cihlovém bytě'],['rd','V rodinném domě']],podkrovi:[['rd','Rodinný dům'],['byt','Půda v bytovém domě']]};
 const NOTE={vyhl:['Vyfoťte byt z inzerátu nebo z prohlídky','Vložte odkaz na inzerát. Spočítáme rekonstrukci ještě předtím, než byt koupíte.'],novy:['Přidejte půdorys nebo vizualizaci','Úpravy novostavby (klientské změny, koupelny, kuchyň) řešíme i s developerem.'],muj:['Vyfoťte byt, jak je teď',''],panel:['Vyfoťte, jak to vypadá teď','V paneláku řešíme i umakartové jádro a souhlas SVJ.'],cihla:['Vyfoťte, jak to vypadá teď',''],rd:['Vyfoťte, jak to vypadá teď',''],byt:['Vyfoťte půdu a krov','']};
 const num=()=>{let n=1;[hSit,hPh,hPr,hK].forEach(h=>{if(!h.hidden)h.querySelector('i').textContent=n++})};
 const ps=setW;setW=function(w){ps(w);const L=SIT[w]||[];hSit.hidden=plot.hidden=!L.length;if(L.length){wrap.innerHTML=L.map(([k,t])=>`<button type="button" data-p="${k}" aria-pressed="false">${t}</button>`).join('')}
  link.hidden=true;note.hidden=true;hPh.hidden=ph.hidden=false;hSit.firstChild.nextSibling&&(hSit.childNodes[1].textContent=w=='dum'?'Jaká je vaše situace?':w=='byt'?'O jaký byt jde?':L.length?'Kde to bude?':'');num()};
 wrap.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopImmediatePropagation();askPlot=b.textContent;wrap.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));const k=b.dataset.p,n=NOTE[k];
  link.hidden=k!='vyhl';if(n){if(!askFiles.length)$('akPhL').textContent=n[0];note.textContent=n[1];note.hidden=!n[1]}num()},true);
 // vzor s křížkem a jasným popisem
 const _oa2=openAsk;openAsk=function(g){_oa2(g);if(!g)return;$('akH').textContent='Chci to v tomhle stylu';const a=document.querySelector('#akIns .aki');if(a){const d=a.querySelector('div');d.innerHTML=`<span class="akvz">Váš vzor</span><b>${esc(cap(title(g)))}</b><span>${esc(S[g.s].n)} styl${g.a?` · u vzoru ${g.a} m² vychází orientačně na ${kc(g.p)}`:''}</span>`;a.insertAdjacentHTML('beforeend','<button type="button" class="akxx" aria-label="Odebrat vzor">×</button>');a.querySelector('.akxx').onclick=()=>{askG=null;$('akIns').innerHTML='';$('akKick').textContent='Zdarma a nezávazně';$('akH').textContent='Co chcete postavit nebo předělat?';showEst()}}};
 // cena až po zadání plochy + z čeho vychází
 estimate=function(){const w=askW||'jine',m=parseFloat(($('akM2').value||'').replace(',','.'));const area=m>0&&m<2000?m:(askG&&askG.a)||DEFA[w];const ppm=askG&&askG.a?askG.p/askG.a:ppmOf(w);if(!ppm)return null;const mid=ppm*area,rd=x=>Math.round(x/1e4)*1e4;return {w,area,given:m>0,ppm:Math.round(ppm/100)*100,lo:rd(mid*.9),hi:rd(mid*1.15)}};
 showEst=function(){const e=estimate(),el=$('akEst');if(!askW||!e){el.hidden=true;return}el.hidden=false;
  if(!e.given){el.className='akest hint';el.innerHTML=`<b>Zadejte plochu a hned uvidíte orientační cenu ${askG?'v tomhle stylu':''}.</b><small>${askG&&askG.a?`Pro představu: vzor má ${askG.a} m² a vychází na ${kc(askG.p)}. Z čeho se cena skládá, najdete v detailu inspirace pod „Z čeho je cena“.`:'Počítáme z průměrné ceny za m² u podobných inspirací.'}</small>`;return}
  el.className='akest';el.innerHTML=`<b>Orientačně ${kc(e.lo)} až ${kc(e.hi)}</b><small>Pro ${e.area} m² ${askG?'v tomhle stylu':''}. Vychází z ${askG?'rozpočtu vzoru':'průměru podobných inspirací'}: asi ${nf.format(e.ppm)} Kč za m² s materiálem, prací${askG&&/obyvak|loznice|jidelna|detsky/.test(askG.r)?' a nábytkem':''}. Přesný rozpočet po položkách pošleme do 48 hodin zdarma.</small>`}}}

// Hledání: viditelný text, samopsací nápověda, upozornění při prázdném/nesmyslném dotazu
{const st=document.createElement('style');st.textContent=`.hq2{position:relative}.hq2 input{color:#1d1a17!important;caret-color:var(--or)}.hq2 input::placeholder{color:#8a8076;opacity:1}
.qtip{position:absolute;left:12px;top:calc(100% + 10px);z-index:5;background:#1d1a17;color:#fff;border-radius:14px;padding:10px 14px;font-size:15px;font-weight:700;max-width:min(520px,90vw);box-shadow:0 10px 30px rgba(0,0,0,.3)}.qtip:before{content:"";position:absolute;left:24px;top:-7px;border:8px solid transparent;border-top:0;border-bottom-color:#1d1a17}
.hq2.shk{animation:shk .4s}@keyframes shk{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}.sugs.pulse button{animation:pls 1s 2}@keyframes pls{50%{background:var(--or);color:#fff;border-color:var(--or)}}`;document.head.appendChild(st);
const inp=$('hsQ'),fm=$('hsQform');if(inp&&fm){
 const EX=['světlá koupelna se dřevem do 300 tisíc','dům pro 4 osoby do 6 milionů','dřevostavba se sedlovou střechou','tmavá kuchyň s ostrůvkem','rekonstrukce paneláku 3+1','skandinávský obývák v bílé','podkroví s trámy pro děti','koupelna v betonu a černé'];
 let ei=0,ci=0,del=false,tm;const base='Napište, co hledáte… např. ';
 const tick=()=>{if(inp.value){tm=setTimeout(tick,800);return}const w=EX[ei];if(!del){ci++;if(ci>w.length){del=true;tm=setTimeout(tick,1800);inp.placeholder=base+w;return}}else{ci-=2;if(ci<=0){ci=0;del=false;ei=(ei+1)%EX.length}}inp.placeholder=base+w.slice(0,ci)+(del?'':'▍');tm=setTimeout(tick,del?25:55)};tick();
 let tip;const say=(h,ms=6000)=>{tip&&tip.remove();tip=document.createElement('div');tip.className='qtip';tip.innerHTML=h;fm.appendChild(tip);fm.classList.remove('shk');void fm.offsetWidth;fm.classList.add('shk');const sg=document.querySelector('.sugs');if(sg){sg.classList.remove('pulse');void sg.offsetWidth;sg.classList.add('pulse')}clearTimeout(say.t);say.t=setTimeout(()=>tip&&tip.remove(),ms)};
 inp.addEventListener('input',()=>tip&&tip.remove());
 fm.addEventListener('submit',()=>{const q=inp.value.trim();if(!q){say('Napište, co byste chtěli: třeba <b>„'+EX[ei]+'“</b>. Nebo klikněte na některý návrh pod polem.');return}
  const f=parseQ(q);if(!f.r&&!f.s.length&&!f.c.length&&!f.m.length&&!f.max&&!aiQ)setTimeout(()=>{say('Tomuhle jsme nerozuměli. Zkuste napsat <b>místnost</b> (koupelna, dům…), <b>barvu</b>, <b>materiál</b> nebo <b>cenu</b>. Ukazujeme zatím všechno.',8000);$('aiSay').hidden=true},50);
  else document.getElementById('galerie').scrollIntoView({behavior:'smooth'})});}}

// Mobil: kompaktní úvod s pásem fotek hned nahoře, plovoucí tlačítka se nepřekrývají
{const st=document.createElement('style');st.textContent=`.hstrip{display:none}
@media(max-width:700px){.hero{min-height:0!important}.hero .w{padding-top:18px!important;padding-bottom:18px!important}.hero p{display:none}.hloc{font-size:13px!important;padding:6px 12px!important;margin-bottom:10px!important}.hero h1{font-size:38px;margin:0 0 12px}
.hstrip{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px 14px;padding:0 16px 4px;scrollbar-width:none}.hstrip::-webkit-scrollbar{display:none}
.hstrip button{flex:none;width:150px;height:200px;border:0;padding:0;border-radius:16px;overflow:hidden;position:relative;scroll-snap-align:start;background:#333;color:#fff;text-align:left;font:inherit}.hstrip img{width:100%;height:100%;object-fit:cover;display:block}.hstrip span{position:absolute;left:0;right:0;bottom:0;padding:24px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.8));font-size:12px;font-weight:800;line-height:1.25}.hstrip span b{display:block;color:#ff9a66;font-size:14px}
.hbtns [data-quiz],.hbtns button+button,.hbtns a+a{display:none}
.fab{left:12px!important;transform:none!important;bottom:14px!important;font-size:15px!important;min-height:46px!important;padding:0 16px!important}
#tj{bottom:80px!important}.tjb{bottom:62px!important;right:0!important;width:200px!important}
body.inhero .fab,body.inhero .tjb{display:none!important}main,footer{padding-bottom:70px}}`;document.head.appendChild(st);
const h1=document.querySelector('.hero h1');if(h1){const pick=[...G].filter(g=>g.p&&g.pal).sort((a,b)=>((a.g*7919)%97)-((b.g*7919)%97)).slice(0,14);
 h1.insertAdjacentHTML('afterend',`<div class="hstrip">${pick.map(g=>`<button type="button" data-hs="${g.g}"><img src="${u(g.cover)}" alt="" loading="lazy"><span><b>${kc(g.p)}</b>${esc(cap(title(g)))}</span></button>`).join('')}</div>`);
 document.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>openD(+b.dataset.hs))}
const he=document.querySelector('.hero');if(he)new IntersectionObserver(es=>document.body.classList.toggle('inhero',es[0].isIntersecting),{threshold:.25}).observe(he);}

// Mobil: detail jde posouvat prstem (vnořené prvky už nespolknou posun), dole stále tlačítko „Chci to postavit“ a telefon
{const st=document.createElement('style');st.textContent=`dialog *{overscroll-behavior:auto!important}#fl2,.tjm,#askD .akb,#dlg{overscroll-behavior:contain!important}.car{overscroll-behavior-x:contain!important}
@media(max-width:900px){#dlg .md{overflow:visible!important}#dlg .car img{max-height:46vh}#dlg .car figure{padding:10px}
.dbar{position:sticky;bottom:0;z-index:5;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(29,26,23,.96);backdrop-filter:blur(8px)}.dbar .btn{flex:1;min-height:52px;font-size:17px}.dbar a{flex:none;width:52px;height:52px;border-radius:14px;background:#25a244;display:grid;place-items:center}.dbar a svg{width:24px;height:24px}}
@media(min-width:901px){.dbar{display:none}}`;document.head.appendChild(st);
const dl=$('dlg');if(dl){dl.insertAdjacentHTML('beforeend',`<div class="dbar"><button class="btn" type="button" id="dbarGo">Chci to taky</button><a href="tel:+420774152624" aria-label="Zavolat 774 152 624"><svg viewBox="0 0 24 24"><path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></a></div>`);const _o8=openD;openD=function(i){_o8(i);const b=$('dbarGo');if(b&&G[i])b.textContent=cta(G[i])};$('dbarGo').onclick=()=>{const w=$('want');w&&w.click()}}}

// Jasný produkt hned pod úvodem + lepivý pruh „stavíme v Plzeňském kraji, máme volnou kapacitu“
{const st=document.createElement('style');st.textContent=`.top .firmbar{position:relative}.firmbar .fbgo{display:inline-block;background:#fff;color:var(--or);border-radius:99px;padding:2px 12px;margin-left:8px;text-decoration:none;font-weight:900;border:0;font:inherit;font-weight:900;cursor:pointer}
.prod{background:#1d1a17;color:#fff;padding:34px 0 30px}.prod h2{font-size:clamp(28px,4vw,46px);line-height:1.05;margin:0 0 6px}.prod h2 em{font-style:normal;color:var(--or)}.prod .sub{opacity:.8;margin:0 0 20px;font-size:17px}
.pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.pt{background:#2a2622;border-radius:20px;overflow:hidden;display:flex;flex-direction:column}.pt img{width:100%;height:150px;object-fit:cover;display:block}.pt div{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}.pt b{font-size:20px}.pt span{font-size:14px;opacity:.75}.pt .od{color:#ff9a66;font-weight:900;font-size:17px;opacity:1}.pt .btn{margin-top:auto;min-height:46px;font-size:16px}.pt .ptag{font-style:normal;align-self:flex-start;background:#3a342e;color:#ffcfb3;font-size:11px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;border-radius:6px;padding:3px 8px}.pt .ptag.nw{background:var(--or);color:#fff}.pt .psub{font-size:13px;opacity:.75}.pt .psub a{color:#fff;font-weight:800}.pt .lnk{color:#fff;opacity:.8;font-size:14px;background:none;border:0;text-decoration:underline;cursor:pointer;padding:0;text-align:left}
.pwhy{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:18px;font-weight:700;font-size:15px}.pwhy span:before{content:"✓ ";color:var(--or);font-weight:900}
@media(max-width:700px){.top .firmbar{white-space:nowrap;font-size:12px;padding:6px 8px}.firmbar .fbgo{padding:1px 10px;margin-left:6px}}
@media(max-width:900px){.pgrid{grid-template-columns:1fr 1fr}.pt img{height:110px}.pt b{font-size:17px}.pt div{padding:12px}}`;document.head.appendChild(st);
const fb=document.querySelector('.firmbar'),top=document.querySelector('header.top');if(fb&&top){top.prepend(fb);fb.innerHTML='<b>Stavební firma z Plzně</b><span class="fbx"> · Stavby a rekonstrukce na klíč v celém Plzeňském kraji · Vlastní řemeslníci · Cena do 48 h zdarma</span> · <a href="tel:+420774152624" style="color:#fff;font-weight:900">☎ 774 152 624</a>'}
const p25=r=>{const a=G.filter(g=>r.includes(g.r)&&g.p).map(g=>g.p).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length*.15)]:0};
const cov=r=>{const g=G.find(g=>g.r==r&&g.n>1)||G.find(g=>g.r==r);return g?u(g.cover):''};
const T=[['koupelna','Rekonstrukce koupelny','Vybourání, rozvody, obklady, sanita. Hotovo za 2 až 4 týdny.',['koupelna'],'koupelna','Chci novou koupelnu'],['byt','Rekonstrukce bytu','Panelák i cihla: jádro, kuchyň, podlahy, elektro, malby.',['obyvak','loznice','kuchyne'],'obyvak','Chci zrekonstruovat byt'],['kuchyne','Nová kuchyň','Linka na míru, rozvody, zástěna, podlaha a světla.',['kuchyne'],'kuchyne','Chci novou kuchyň'],['dum','Rekonstrukce domu','Starý dům: střecha, zateplení, rozvody, koupelny i dispozice.',['dum'],'dum','Chci opravit dům','dum',.45],['dum','Novostavba domu','Rodinný dům na klíč, od projektu z našeho ateliéru po úklid.',['dum'],'dum','Chci postavit dům','ano'],['dum','Dřevostavba','Rychlá stavba se suchým procesem, nízké náklady na energie.',['drevostavba'],'drevostavba','Chci dřevostavbu','ano']];
const he=document.querySelector('.hero');if(he){he.insertAdjacentHTML('afterend',`<section class="prod" id="nabizime"><div class="w"><h2>Co pro vás <em>postavíme</em></h2><p class="sub">Jsme stavební firma z Líní u Plzně. Stavíme a rekonstruujeme v Plzni a celém Plzeňském kraji. Inspirace níže jsou ukázky stylů, které pro vás umíme postavit.</p><div class="pgrid">${T.map(([w,n,d,rs,cr,bt,pl,k],ix)=>`<div class="pt"><img src="${cov(cr)}" alt="" loading="lazy"><div><i class="ptag${/Novostavba|Dřevostavba/.test(n)?' nw':''}">${/Novostavba|Dřevostavba/.test(n)?'Novostavba':'Rekonstrukce'}</i><b>${n}</b><span>${d}</span>${p25(rs)?`<span class="od">orientačně od ${kc(r5(p25(rs)*(k||1),k?50000:5000))}</span>`:''}<button class="btn" type="button" data-pw="${w}" data-pp="${pl||''}">${bt}</button><span class="psub">Nabídka do 48 h · <a href="tel:+420774152624">774 152 624</a></span><button class="lnk" type="button" data-pr="${rs[0]}">Prohlédnout inspirace</button></div></div>`).join('')}</div><div class="pwhy"><span>Vlastní parta: bourání, obklady, dlažby, zateplení</span><span>Rozpočet po položkách</span><span>Jedna firma od bourání po úklid</span><span>Máme volnou kapacitu</span></div></div></section>`);
 document.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{openAsk();setW(b.dataset.pw);const pp=b.dataset.pp&&document.querySelector('#akPlot button[data-p="'+b.dataset.pp+'"]');pp&&pp.click();$('akH').textContent=b.textContent+'.'});
 document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{applyF({r:b.dataset.pr,s:[],c:[],m:[],max:0});$('galerie').scrollIntoView({behavior:'smooth'})})}}

// Rozklikávací rozpočet v detailu
{const st=document.createElement('style');st.textContent=`.bud{border:2px solid #e8dfd3;border-radius:18px;margin:14px 0;background:#fff;color:#1d1a17}.bud summary{cursor:pointer;padding:14px 16px;font-weight:900;font-size:17px;list-style:none;display:flex;justify-content:space-between;gap:10px;align-items:center}.bud summary::-webkit-details-marker{display:none}.bud summary:after{content:"Rozbalit ▾";font-size:13px;color:var(--or);white-space:nowrap}.bud[open] summary:after{content:"Sbalit ▴"}
.bud summary small{display:block;font-weight:600;font-size:13px;color:#7a7067}.bud table{width:100%;border-collapse:collapse;font-size:14px}.bud td{padding:7px 16px;border-top:1px solid #f0e9e0;vertical-align:top}.bud td:last-child{text-align:right;white-space:nowrap;font-weight:800}.bud td small{display:block;color:#8a8076;font-size:12px}.bud tr.gh td{background:#f7f2ec;font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:.04em}.bud tr.tt td{font-size:17px;font-weight:900;border-top:2px solid #1d1a17}.bopt{padding:10px 16px;border-top:1px solid #f0e9e0;display:flex;flex-direction:column;gap:6px;font-size:14px}.bopt span{font-size:12px;color:#8a8076}.bopt label{display:flex;gap:8px;align-items:center;cursor:pointer}.bopt em{margin-left:auto;font-style:normal;font-weight:800;color:#6b625a;white-space:nowrap}.bud .bn{padding:10px 16px 14px;font-size:13px;color:#6b625a;line-height:1.45}.bud .bn b{color:#1d1a17}`;document.head.appendChild(st);
const _o7=openD;openD=function(i){_o7(i);const g=G[i];const d=$('dBd');if(!g||!d||d.querySelector('.bud'))return;const b=BUD(g),nf2=new Intl.NumberFormat('cs-CZ');
 const row=x=>`<tr><td>${esc(x.n)}<small>${x.p?`${nf2.format(Math.round(x.q*10)/10)} ${x.u} × ${nf2.format(r5(x.p,10))} Kč`:'3,5 % ze stavebních prací'}</small></td><td>${nf2.format(r5(x.sum,100))} Kč</td></tr>`;
 const A=b.A,t=b.t,OP={obyvak:[['Výměna oken / prosklená stěna',A*.35*16000],['Krb s kamenným obkladem',240000],['Klimatizace',65000]],loznice:[['Výměna oken',2*32000],['Klimatizace',55000]],jidelna:[['Výměna oken',2*32000]],detsky:[['Výměna okna',32000]],ostatni:[['Vchodové dveře',65000]],koupelna:[['Podlahové topení',26000],['Výměna okna',28000],['Výměna stoupaček v domě',45000]],kuchyne:[['Kuchyňský ostrůvek',95000],['Výměna okna',32000],['Vestavná vinotéka',38000]],podkrovi:[['Nová střešní krytina',A*1.3*1900],['Koupelna v podkroví',380000]],dum:[['Přípojky vody, kanalizace a elektro',380000],['Oplocení, vjezd, zpevněné plochy',480000],['Nábytek a vybavení',650000],['Fotovoltaika',290000]],drevostavba:[['Přípojky vody, kanalizace a elektro',380000],['Oplocení, vjezd, zpevněné plochy',420000],['Nábytek a vybavení',600000],['Fotovoltaika',290000]]},O=(OP[g.r]||[]).map(([n,v])=>[n,r5(v*t,1000)]);
 const S1=b.I.filter(x=>x.grp=='s'),V=b.I.filter(x=>x.grp=='v'),sum=a=>a.reduce((s,x)=>s+x.sum,0);
 const html=`<details class="bud"><summary><span>Z čeho je cena ${kc(g.p)}? Rozpočet po položkách<small>${TL(b.t)} · ${g.r=='kuchyne'&&!g.a?'linka na míru':nf2.format(b.A)+' m²'} · materiál i práce</small></span></summary><table>
 <tr class="gh"><td>Stavební práce a materiál</td><td>${kc(r5(sum(S1),1000))}</td></tr>${S1.map(row).join('')}
 ${V.length?`<tr class="gh"><td>Vybavení a nábytek</td><td>${kc(r5(sum(V),1000))}</td></tr>${V.map(row).join('')}`:''}
 <tr class="tt"><td>Celkem orientačně</td><td class="btot">${kc(g.p)}</td></tr></table>
 ${O.length?`<div class="bopt"><b>Na fotce může být, v ceně není</b> <span>zaškrtněte a přičte se</span>${O.map(([n,v],k)=>`<label><input type="checkbox" data-bo="${v}"> ${esc(n)} <em>+${kc(v)}</em></label>`).join('')}</div>`:''}
 <div class="bn">Ceny jsou orientační pro Plzeňský kraj, s materiálem, prací a DPH. Standard odhadujeme podle fotky. Přesný rozpočet po položkách spočítáme pro váš byt nebo dům zdarma.</div></details>`;
 const anc0=0;
 const anc=d.querySelector('.splitl')||d.querySelector('.price');anc?anc.insertAdjacentHTML('afterend',html):d.insertAdjacentHTML('beforeend',html);const bx=d.querySelector('.bud');bx.querySelectorAll('[data-bo]').forEach(c=>c.onchange=()=>{const add=[...bx.querySelectorAll('[data-bo]:checked')].reduce((a,x)=>a+ +x.dataset.bo,0);bx.querySelector('.btot').textContent=kc(g.p+add)})}}

// Scrollování inspirací: rychlý přechod (0,22 s), kolečko, šipky na klávesnici i velké šipky na klik
{const st=document.createElement('style');st.textContent=`.fnav{position:absolute;right:max(16px,calc(50vw - 380px));top:50%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;gap:12px}.fnav button{width:56px;height:56px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#1d1a17;font-size:26px;font-weight:900;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)}.fnav button:hover{background:var(--or);color:#fff}@media(max-width:900px),(hover:none){.fnav{display:none}}`;document.head.appendChild(st);
const f=$('fl2');let anim=false,last=0,acc=0,fired=false,firedAt=0;
const go=d=>{if(anim)return;const h=f.clientHeight,from=f.scrollTop,i=Math.max(0,Math.round(from/h)+d),to=Math.min(i*h,f.scrollHeight-h);if(to===from)return;anim=true;f.style.scrollSnapType='none';const t0=performance.now(),D=220;
 const tick=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);f.scrollTop=from+(to-from)*e;if(k<1)requestAnimationFrame(tick);else{f.style.scrollSnapType='';anim=false}};requestAnimationFrame(tick);const hn=$('fhint');if(hn)hn.hidden=true};
f.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;e.preventDefault();e.stopImmediatePropagation();const n=Date.now();
 if(n-last>200){fired=false;acc=0}last=n;if(fired&&n-firedAt>600){fired=false;acc=0}if(fired)return;acc+=e.deltaMode?e.deltaY*40:e.deltaY;if(Math.abs(acc)>=25){go(acc>0?1:-1);fired=true;firedAt=n;acc=0}},{passive:false,capture:true});
feed.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;const k=e.key;if(k=='ArrowDown'||k=='PageDown'||k==' '){e.preventDefault();e.stopImmediatePropagation();go(1)}else if(k=='ArrowUp'||k=='PageUp'){e.preventDefault();e.stopImmediatePropagation();go(-1)}},true);
feed.insertAdjacentHTML('beforeend','<div class="fnav"><button type="button" data-fn="-1" aria-label="Předchozí inspirace">↑</button><button type="button" data-fn="1" aria-label="Další inspirace">↓</button></div>');
feed.querySelectorAll('[data-fn]').forEach(b=>b.onclick=e=>{e.stopPropagation();go(+b.dataset.fn)});}
// Ve scrollování: klik na fotku = detail (dvojklik dál = líbí se), Tojík a telefon schované, nápověda jen poprvé
{const st=document.createElement('style');st.textContent=`html:has(#feed[open]) #tj,html:has(#feed[open]) .callfab,html:has(#feed[open]) .fab{display:none!important}#fhint{font-size:14px!important;padding:10px 16px!important;top:auto!important;bottom:22%!important}`;document.head.appendChild(st);
let tm=null,lt=0;$('fl2').addEventListener('pointerup',e=>{if(e.pointerType=='mouse'&&e.button)return;if(e.target.closest('button,a,.ov,.fnav'))return;const s=e.target.closest('.sl');if(!s)return;const n=Date.now();if(n-lt<320){clearTimeout(tm);lt=0;return}lt=n;clearTimeout(tm);tm=setTimeout(()=>{const d=s.querySelector('[data-det]');d&&d.click()},330)});
const hn=$('fhint');if(hn){try{if(localStorage.getItem('fhint'))new MutationObserver(()=>{if(!hn.hidden)hn.hidden=true}).observe(hn,{attributes:true});localStorage.setItem('fhint','1')}catch(e){}}}

// Poptávka chodí e-mailem (FormSubmit, bez serveru); WhatsApp zůstává jako rychlejší možnost
const MAILTO='info@tojako.cz';
async function sendMail(text,o){try{const fd=new FormData();fd.append('_subject','Poptávka z webu ('+(askMode||'podle inspirace')+'): '+(AW[askW||'jine']||['stavba'])[0]+(o.name?' – '+o.name:''));fd.append('_template','box');fd.append('_captcha','false');
 if(o.mail)fd.append('_replyto',o.mail);fd.append('Typ poptávky',askMode||'podle inspirace');fd.append('Jméno',o.name||'–');fd.append('Telefon',o.tel||'–');fd.append('E-mail',o.mail||'–');fd.append('Poptávka',text);fd.append('Stránka',location.href);
 (askFiles||[]).slice(0,5).forEach((f,i)=>fd.append('attachment'+(i?i:''),f,f.name));
 const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),15000);const r=await fetch('https://formsubmit.co/ajax/'+MAILTO,{method:'POST',body:fd,headers:{Accept:'application/json'},signal:ctl.signal});clearTimeout(t);
 const j=await r.json().catch(()=>({}));return r.ok&&j.success!=='false'&&j.success!==false}catch(e){return false}}

// Záložní cesta: nejen podle obrázku, ale i podle vlastního projektu nebo návrhu na míru (volba se propíše do poptávky)
var askMode='';
{const st=document.createElement('style');st.textContent=`.acts{flex-wrap:wrap!important;align-items:center}#want{white-space:nowrap}.acts .wantsub{order:5;flex-basis:100%;margin:-2px 0 0;font-size:13px;color:#6b625a}.alt{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:14px;margin:8px 0 4px;color:#6b625a}.alt button{background:none;border:0;padding:0;font:inherit;font-weight:800;color:var(--or);text-decoration:underline;cursor:pointer}.prod .alt{color:#cfc6bc;margin-top:16px;font-size:15px}.sl .ov .alt{color:#fff;opacity:.9;font-size:13px}.sl .ov .alt button{color:#ffb38a}`;document.head.appendChild(st);
const ALT='<span>Nebo:</span><button type="button" data-alt="vlastní projekt">Mám vlastní projekt nebo představu</button><button type="button" data-alt="návrh na míru">Navrhněte mi to na míru</button>';
const _oa=openAsk;openAsk=function(g){_oa(g);askMode=g?'podle inspirace':'obecná poptávka'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-alt]');if(!b)return;e.preventDefault();e.stopPropagation();const wd=dlg.open&&ctxG!=null?G[ctxG]:null;
 if(dlg.open)dlg.close();if(feed.open)feed.close();openAsk();if(wd&&R2W[wd.r])setW(R2W[wd.r]);askMode=b.dataset.alt;
 $('akKick').textContent=askMode=='vlastní projekt'?'Máte vlastní projekt':'Individuální návrh';$('akH').textContent=askMode=='vlastní projekt'?'Postavíme podle vašeho projektu.':'Navrhneme vám to na míru.';
 const l=$('akPhL');if(l)l.textContent=askMode=='vlastní projekt'?'Přidejte výkresy, projekt nebo fotky':'Přidejte fotky prostoru nebo inspirace, co se vám líbí'},true);
let ctxG=null;const _o9=openD;openD=function(i){_o9(i);ctxG=i;const w=$('want');if(w&&!document.querySelector('#dBd .alt'))(w.closest('.acts')||w).insertAdjacentHTML('afterend',`<div class="alt">${ALT}</div>`);const pv=document.querySelector('#dBd .pvb>div:first-child');if(pv&&!pv.querySelector('.alt'))pv.insertAdjacentHTML('beforeend',`<div class="alt" style="color:#cfc6bc">${ALT}</div>`)};
const pr=document.querySelector('.prod .pwhy');if(pr)pr.insertAdjacentHTML('beforebegin',`<div class="alt">${ALT}</div>`);
new MutationObserver(()=>document.querySelectorAll('#fl2 .sl .ov:not([data-altd])').forEach(o=>{o.dataset.altd=1;o.insertAdjacentHTML('beforeend',`<div class="alt">${ALT}</div>`)})).observe(document.body,{childList:true,subtree:true});}


}
