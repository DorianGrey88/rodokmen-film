# Porota: nezávislé a kritické hodnocení

Štáb po týdnu práce chyby nevidí. Porota přijde zvenku, nic neví o záměru a musí každou známku doložit.
Kontrola filmu hledá **chyby**. Porota odpovídá na jinou otázku: **stojí to za to vidět, a co by to zvedlo?**

## Co porota není
Řekni to uživateli dřív, než ukážeš první známku:
- Je to umělá inteligence v roli diváka. **Živého diváka nenahradí.** Nevidí film v čase, jen snímky a text; nezažije nudu, smích ani dojetí.
- **Zvuk neslyší.** Hudbu, hlas a ruchy posuzuje jen z plánu a naměřených čísel, a tak o nich nedává známku.
- Všichni porotci jsou tentýž model. Shoda pěti posudků není pět nezávislých důkazů, mohou sdílet stejnou slepotu.
- Známka není cena. Slouží k porovnání dvou verzí a k výběru oprav.

Nejcennější zkouška stojí jeden večer: pustit film někomu, kdo rodinu nezná, a dívat se na něj, ne na film. Kde uhne pohledem, tam krátit.

## Kdy ji svolat
| Kdy | Kolik porotců | Proč |
|---|---|---|
| Po vzorové scéně | nikdo, nebo 1 (rodina-laik) | styl schvaluje uživatel |
| **Hrubý střih** | malá sestava 3, plná 5 | změny jsou ještě levné |
| Hotový film po kontrole | 3–5 | výběr posledních úprav |
| Po opravách | jen role, kterých se týkaly, a jedna nová | ověřit posun |

Napřed vždy odstraň kritické nálezy kontroly. Porota nemá ztrácet čas chybou, o které se ví.

## Porotci
| Role | Kdo to je | Hlediska | Typická otázka |
|---|---|---|---|
| **rodina-laik** | teta kolem šedesátky, u televize, rodokmen nezná, bez brýlí hůř čte | srozumitelnost, kdo je kdo, dojetí, úcta | „A kdo to pro nás je?“ |
| **teenager** | patnáct let, telefon v ruce, přišel, protože musel | první minuta, tempo, humor, „proč by mě to mělo zajímat“ | „Kdy bych odešel?“ |
| **kritik** | viděl stovky animovaných filmů, rodinu nezná | stavba, obraz, herectví postav, původnost, závěr | „Co je tu vlastní a co klišé?“ |
| **historik** | zná dobu a kraj, nesnáší legendy vydávané za fakta | pravdivost, reálie, míra jistoty, život doby | „Odkud to víte?“ |
| **zvuk-pozornost** | mistr zvuku a střihač, posuzuje rytmus | rytmus řeči, ticha, švy, plán hudby a ruchů, dech filmu | „Co se děje v téhle pauze?“ |

Podle příležitosti přidej šestého: dítě kolem deseti let, pamětník, člověk z jiné země, nebo host na oslavě.
Role **zvuk-pozornost** známkuje rytmus z časů a plánu, ne to, jak film zní.

## Jak zajistit nezávislost
1. Každý porotce je samostatný agent s čistou pamětí. Všichni dostanou stejný balíček.
2. Balíček **neobsahuje** zadání, záměr, starší známky, cizí posudky ani větu „hodně jsme na tom pracovali“. Nepiš, která verze je novější.
3. Posudky se čtou, až když jsou hotové všechny. Nikdo svou známku nemění podle ostatních.
4. Producent do známek nezasahuje. Nesmí posudek poslat zpět, protože se mu nelíbí; jen když chybí důkaz.
5. V malé sestavě jsou porotci tři čerství agenti po sobě, nikdy hlavní konverzace. Méně pohledů přiznej v souhrnu.

### Balíček
`npm run balicek -- out/film/film.mp4 --verze 1` ho vyrobí do `out/porota/verze-1/`. Zvládne to i na rychlé verzi `--scale 0.5`.
- `film-*.jpg`: snímky celého filmu po 2 s s časy (hustěji `--every 1`), `sceny.jpg`: jeden snímek z každé scény,
- `svy-*.jpg`: vteřina před každým švem a po něm,
- `balicek.md`: text s časy, ticha nad limit, rozdíl na švech, hudební plán, měření obrazu a zvuku.

Producent přidá hustší archy hlavních gest (`npm run nahled -- <číslo> --every 5 --from … --to …`), pro historika dobové karty a list reálií.
Označení verze ať neprozradí, která je novější opravou. Zapiš, jak hustě se snímkovalo: z řídkých snímků nejde soudit pohyb.

## Stupnice
Půlbody jsou povolené. Každé hledisko začíná na **5** a nahoru se jde jen s důkazem.

| Známka | Co znamená | Jak se pozná |
|---|---|---|
| 1–2 | nedá se sledovat | nerozumím, na co se dívám |
| 3–4 | vážné vady | chyby přehlušují příběh |
| **5** | průměr: funguje jako prezentace | rozumím, ale cizí člověk by po dvou minutách odešel; pamatuji si údaje, ne lidi |
| 6 | místy film | jedna až dvě scény mě chytily, mezi nimi hluchá místa |
| **7** | dobré: dokoukám rád | pamatuji si aspoň dva lidi a jeden obraz; vidím 3–5 míst, která ruší |
| 8 | velmi dobré | cizí člověk dokouká bez pobízení; chyby musím hledat |
| **9** | výjimečné | aspoň dvě místa bych chtěl vidět znovu, postavy hrají, konec odpoví na otázku; žádné hledisko pod 8 |
| **10** | neumím navrhnout zlepšení, které by nic nepokazilo | obstálo by vedle nejlepších krátkých filmů, které porotce umí jmenovat; AI porota ji nedává bez potvrzení živými diváky |

**Pojistky**
- Nejslabší hledisko drží strop: celková známka nejvýš o 1,5 bodu nad ním.
- Nepravda vydávaná za fakt nebo prozrazený žijící člověk = nejvýš 4, dokud se to neopraví.
- Kdo viděl jen řídké snímky, dá celku nejvýš „střední jistotu“ a pohyb nehodnotí.
- Běžný dobrý rodinný film má 6 až 7. Samé osmičky znamenají, že porota nepracovala.

## Důkaz
Každá známka i výtka má **čas a snímek**, nebo **přesně citovanou větu**, nebo **změřené číslo**. Bez toho neplatí a producent ji vrátí.

| Neplatí | Platí (vymyšlení Novákovi) |
|---|---|
| „Úvod je silný.“ | „0:06 třetí úder nepřijde a obraz ztmavne. Chci vědět proč. +1 za háček.“ |
| „Postavy jsou krásné.“ | „1:12 a 2:40: Jan i Václav mají stejný profil, bez popisku je nerozeznám. Herectví 5.“ |
| „Místy to je pomalé.“ | „1:48–1:55, sedm vteřin prázdného dvora, nic se nezmění. Tady bych sáhl po telefonu.“ |
| „Hudba je dojemná.“ | „Podle plánu hraje táž skladba 0:40–3:10 bez změny. Neslyšel jsem, k ověření poslechem.“ |

### Zákaz líbivého hodnocení
- Žádná pochvala bez důkazu, žádné „pro rodinu to bude krásné“, žádná polehčující okolnost za námahu.
- Porotce nejdřív napíše, co film **neudělal**, teprve potom známku.
- Každý musí uvést aspoň tři místa ke zlepšení, i při osmičce. Zároveň aspoň dvě, na která se nemá sahat (SPO-08).
- Přísnost není krutost: výtka míří na záběr, ne na předky ani na autora.
- Zkouška výměny: dal bych totéž cizímu filmu?

## Souhrn a rozptyl
Producent nesmí vydávat průměr za výsledek. Ukáže:
```
POROTA · <verze> · <počet> porotců (AI, zvuk neslyšeli)
| porotce | známka | jistota | nejslabší hledisko | kde by odešel |
MEDIÁN: …   ROZPĚTÍ: <nejnižší–nejvyšší>
SHODA (aspoň 2 porotci, stejné místo): …
SPOR (rozdíl 2 body a víc): <kdo × kdo, o co jde>
MIMO POROTU: <co musí posoudit uživatel nebo živý divák>
```

- **Rozpětí do 1 bodu:** shoda. Zkontroluj, že nechválí všichni totéž stejnými slovy; pak je to jeden názor pětkrát.
- **1 až 2 body:** běžné, vyplývá z různých rolí.
- **2 a víc:** neprůměruj. Buď jeden viděl chybu, kterou ostatní minuli, nebo film mluví jen k části publika. Rozhodne, pro koho film podle zadání je.
- Jedna výtka s jasným důkazem má větší váhu než pět mlhavých pochval.

## Co konkrétně zvedne známku
Porotce neřekne „víc emocí“. Napíše:
```
<čas> · DNES: <co je vidět> · ZMĚNA: <co přesně udělat> · PROČ: <které hledisko>
PRACNOST: malá / střední / velká · NOVÝ HLAS: ano / ne · RIZIKO: <co to může rozbít> · ODHAD: +0,0
POTŘEBUJE RODINU: <vzpomínku, fotku, souhlas> / ne
```
Producent návrhy spojí, vyškrtne ty, které porušují pravdu, soukromí nebo přání uživatele, a seřadí je podle přínosu k ceně. Předloží nejvýš **pět**, s odhadem a doporučením; i odmítnuté uvede s důvodem.
Odhady jsou tipy AI. Nesčítej je, přínosy se překrývají.

Obvyklé páky od nejlevnější: škrtnout hluché místo → přesunout silnou věc dopředu → jedna přesná vzpomínka rodiny → záběr zblízka v hlavním okamžiku → postava, které se něco změní ve tváři → jeden konec místo tří.

## Kdy skončit
Skonči, když platí kterákoli z podmínek:
1. Nejsou kritické nálezy, medián je aspoň **7,5** (krátký film **7**) a žádný porotce nemá pod **6**.
2. Nové kolo zvedlo medián o méně než **0,3**. To už je šum, ne zlepšení.
3. Proběhla **dvě kola** (krátký film jedno).
4. Zbylé návrhy potřebují něco, co nemáte: vzpomínku, jiný styl, další peníze.
5. Uživatel je spokojený. Film je jeho; porota nemá právo veta.

Prahy jsou výchozí návrh, zatím nevyzkoušený na víc filmech. Nehoň devítku. Peníze za třetí kolo mají větší cenu v jednom rozhovoru s pamětníkem.

Po skončení zapiš do `docs/porota/<verze>/souhrn.md`: známky, co se změnilo, co se vědomě nechalo a proč. Obecné poučení patří mezi pravidla podle oddílu „Jak přidat novou připomínku“ v `co-hlidat.md`.
