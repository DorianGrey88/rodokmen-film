# Co hlídat

154 pravidel. Vznikla při práci na skutečném rodinném filmu a na jedné vzorové scéně: z připomínek diváka a zadavatele, z nálezů kontroly a z posudků poroty AI kritiků.
Většina vznikla tak, že se chyba opravdu stala. Příklady jsou obecné nebo z vymyšlené rodiny Novákových. Citlivá témata jsou obecný seznam toho, na co se ptát, ne popis konkrétní rodiny.

## Jak s tím pracovat
- Každá role čte jen svá pravidla (tabulka níže) a ve zprávě uvádí jejich ID, čas ve filmu a důkaz.
- **tvrdé** = platí vždy. **tvrdé, mez se ladí** = zásada platí, číslo se posouvá podle zadání. **vkus** = nerozhoduje štáb, ale rozhovor s uživatelem.
- Čísla jsou výchozí meze z výroby jednoho filmu a jeho kontrol, ne přírodní zákon. Zadání uživatele má přednost, kromě pravdy, soukromí a licencí.
- Když se dvě připomínky uživatele liší, platí novější. Starší pravidlo oprav, nenechávej obě.
- Nález hledej v celém filmu, ne jen tam, kde ho někdo ohlásil (SPO-03).
- Co jde změřit, změř skriptem. Co nikdo neviděl nebo neslyšel, označ „neověřeno“.
- Když „Jak poznat“ chce měření a příkaz na něj v `package.json` není, neodhaduj ho: napiš „neověřeno“ a dej místo na arch nebo k poslechu.

Oblasti: PRI = příběh, TXT = text, PRA = pravda a soukromí, HLA = hlas, STY = styl a obraz, POS = postavy a ruce, FYZ = fyzika a měřítko, DOB = dobové reálie, KAM = kamera, PRE = přechody, TEM = tempo a ticho, HUD = hudba, RUC = ruchy, TIT = titulky a text v obraze, ZAV = závěr, SPO = spolupráce s uživatelem.

## Kdo co hlídá
| Role | Pravidla |
|---|---|
| Producent | PRI-21, PRA-06, PRA-07, PRA-08, PRA-09, PRA-10, HLA-01, HLA-02, HLA-07, HLA-08, HLA-09, STY-02, STY-14, POS-06, TEM-08, TEM-09, HUD-01, HUD-02, HUD-08, SPO-01, SPO-02, SPO-03, SPO-04, SPO-05, SPO-06, SPO-07, SPO-08, SPO-09, SPO-10, SPO-11, SPO-12, SPO-13, SPO-14, SPO-15, SPO-16 |
| Historik | PRI-07, PRI-09, TXT-03, TXT-10, PRA-01, PRA-02, PRA-03, PRA-04, PRA-05, PRA-06, PRA-11, PRA-12, FYZ-02, DOB-01, DOB-02, DOB-03, DOB-04, DOB-05, RUC-04, ZAV-02 |
| Scenárista | PRI-01, PRI-02, PRI-03, PRI-04, PRI-05, PRI-06, PRI-07, PRI-08, PRI-09, PRI-10, PRI-11, PRI-12, PRI-13, PRI-14, PRI-15, PRI-16, PRI-17, PRI-18, PRI-19, PRI-20, PRI-21, TXT-01, TXT-02, TXT-03, TXT-04, TXT-05, TXT-06, TXT-07, TXT-08, TXT-09, TXT-10, TXT-11, PRA-01, PRA-02, PRA-03, PRA-04, PRA-05, PRA-10, PRA-12, STY-15, DOB-04, DOB-05, TEM-01, TEM-04, RUC-03, ZAV-01, ZAV-04 |
| Dramaturg | PRI-01, PRI-02, PRI-03, PRI-04, PRI-05, PRI-06, PRI-07, PRI-08, PRI-09, PRI-10, PRI-11, PRI-12, PRI-13, PRI-14, PRI-15, PRI-16, PRI-17, PRI-18, PRI-19, PRI-20, PRI-21, TXT-01, TXT-02, TXT-03, TXT-04, TXT-05, TXT-06, TXT-07, TXT-08, TXT-09, TXT-10, TXT-11, PRA-01, PRA-02, PRA-04, PRA-05, PRA-09, PRA-10, PRA-12, DOB-04, DOB-05, TEM-01, TEM-04, TEM-06, TEM-09, ZAV-01, ZAV-04, SPO-06 |
| Režisér a výtvarník | PRI-02, PRI-10, PRI-11, PRI-15, PRI-20, PRA-05, PRA-11, STY-01, STY-02, STY-03, STY-04, STY-05, STY-06, STY-07, STY-08, STY-09, STY-10, STY-11, STY-14, STY-15, STY-16, STY-17, POS-05, POS-06, POS-09, POS-10, FYZ-03, FYZ-04, FYZ-05, FYZ-07, FYZ-08, DOB-02, KAM-01, KAM-04, PRE-02, PRE-04, PRE-06, PRE-07, TEM-02, TEM-03, TEM-04, TEM-05, TEM-08, TEM-10, HUD-07, RUC-03, TIT-01, TIT-02, TIT-04, TIT-05, ZAV-01, ZAV-02, ZAV-03, SPO-08 |
| Animátor | STY-03, STY-04, STY-07, STY-11, STY-12, STY-13, STY-16, STY-17, POS-01, POS-02, POS-03, POS-04, POS-05, POS-07, POS-08, POS-09, POS-10, FYZ-01, FYZ-02, FYZ-06, FYZ-07, FYZ-08, KAM-01, KAM-02, KAM-03, PRE-01, PRE-02, PRE-03, PRE-05, TEM-05, TEM-06, TEM-07, TEM-10, TIT-03, TIT-04, SPO-09, SPO-12 |
| Zvukař | TXT-05, HLA-01, HLA-02, HLA-03, HLA-04, HLA-05, HLA-06, HLA-07, HLA-08, DOB-04, TEM-01, TEM-02, HUD-01, HUD-02, HUD-03, HUD-04, HUD-05, HUD-06, HUD-07, HUD-08, RUC-01, RUC-02, RUC-03, RUC-04, RUC-05, RUC-06, RUC-07 |
| Kontrola filmu | PRI-06, PRI-08, TXT-04, PRA-01, PRA-02, PRA-03, PRA-06, PRA-07, PRA-08, PRA-10, PRA-11, HLA-04, HLA-05, HLA-07, HLA-08, STY-01, STY-02, STY-03, STY-04, STY-05, STY-06, STY-07, STY-08, STY-10, STY-11, STY-12, STY-13, STY-15, STY-16, STY-17, POS-01, POS-02, POS-03, POS-04, POS-05, POS-06, POS-08, POS-09, POS-10, FYZ-01, FYZ-02, FYZ-03, FYZ-04, FYZ-05, FYZ-06, FYZ-07, FYZ-08, DOB-01, DOB-02, DOB-03, KAM-01, KAM-02, KAM-03, KAM-04, PRE-01, PRE-02, PRE-03, PRE-04, PRE-05, PRE-06, PRE-07, TEM-01, TEM-02, TEM-03, TEM-05, TEM-07, TEM-10, HUD-02, HUD-03, HUD-04, HUD-05, HUD-06, HUD-07, RUC-01, RUC-02, RUC-03, RUC-04, RUC-05, RUC-06, RUC-07, TIT-01, TIT-02, TIT-03, TIT-04, TIT-05, ZAV-02, ZAV-03, SPO-01, SPO-02, SPO-03, SPO-04, SPO-06, SPO-07, SPO-08, SPO-09, SPO-10, SPO-11, SPO-12, SPO-13, SPO-14, SPO-15, SPO-16 |
| Porota | PRI-16, PRI-17, STY-09, POS-07, TEM-08, TEM-09, SPO-05, SPO-06 |

Každé pravidlo má aspoň jednoho, kdo podle něj tvoří, a jednoho jiného, kdo to po něm kontroluje (Dramaturg, Kontrola filmu, Porota). Pravidla
producenta kontroluje čerstvý agent `kontrola-filmu` v režimu `postup` před předáním celého filmu.
Výjimky, u kterých rozhoduje **sluch nebo vkus uživatele** a agent by jen hádal: HLA-01, HLA-02, HLA-03, HLA-06, HLA-09, STY-14, HUD-01, HUD-08.
Producent je uživateli předloží jako otázku a odpověď zapíše do `STAV.md`.

## PRI – Příběh

### PRI-01 Jedna otázka přes celý film · tvrdé
- **Co hlídat:** Úvod položí otázku, na kterou chce divák znát odpověď, a závěr na ni nahlas odpoví.
- **Proč:** Bez otázky je film seznam předků a po pár minutách není důvod dívat se dál.
- **Jak poznat:** Zeptej se po každé scéně: co nového vím a proč chci vidět další? Dvě scény bez odpovědi = nález. V závěru najdi větu, která na úvod odpovídá.
- **Jak opravit:** Otázku napiš do námětu jednou větou. Scénu, která k ní nic nepřidává, zkrať, nebo vypusť. Odpověď stojí jen na potvrzeném faktu; čeká-li na rodinu, napiš hned i druhou verzi závěru, která bez něj obstojí.
- **Hlídá:** Scenárista, Dramaturg

### PRI-02 Film o lidech, ne pohyblivá infografika · tvrdé
- **Co hlídat:** Mapy, stromy a časové osy jen slouží příběhu; hlavní jsou lidé, jejich práce, rozhodnutí a ztráty.
- **Proč:** Divák si nepamatuje počty a šipky, pamatuje si člověka.
- **Jak poznat:** Spočítej čas, kdy je na obraze jen mapa, strom nebo listina. Delší úsek bez lidí nebo stopy člověka = nález.
- **Jak opravit:** Údaj převeď na výjev: kdo co dělal, co chtěl a co mu stálo v cestě.
- **Hlídá:** Scenárista, Režisér a výtvarník, Dramaturg

### PRI-03 Méně jmen, více osudů · tvrdé
- **Co hlídat:** Do vyprávění patří jen člověk s jedním zapamatovatelným obrazem nebo detailem. Nejvýš tři nová jména za minutu.
- **Proč:** Výčet jmen je pro cizího diváka šum a zahltí i rodinu.
- **Jak poznat:** Spočítej nová jména v textu za minutu. U každého se zeptej, co si divák zapamatuje.
- **Jak opravit:** Jméno bez osudu přesuň do popisku, nebo vypusť. Hlavních postav drž u celého filmu asi deset, u krátkého dvě až čtyři.
- **Hlídá:** Scenárista, Dramaturg

### PRI-04 Vyprávět po rodech · tvrdé
- **Co hlídat:** Kapitola rodu: kdo to je a čí předci → nejstarší doložený člověk → hlavní postava → rychlejší průchod generacemi až k někomu, koho divák zná → dovyprávěné lákadlo z úvodu.
- **Proč:** Přeskakování mezi rody podle letopočtu diváka bez znalosti matrik ztratí.
- **Jak poznat:** U každé scény musí být do deseti vteřin jasné: který rod, která doba, čí předek. Chybí-li část kapitoly, je to nález.
- **Jak opravit:** Přeskup scény po rodech. Na začátek kapitoly dej název rodu a jednu větu, čí to je větev.
- **Hlídá:** Scenárista, Dramaturg

### PRI-05 Vztah k rodu hned · tvrdé
- **Co hlídat:** U každé osoby zazní nejpozději do dvou vět, jak patří do pokrevní linie. Kdo do ní nepatří, u toho to řekni také.
- **Proč:** Nové jméno bez vysvětlení diváka zdrží: hledá, kam ho zařadit, a neposlouchá.
- **Jak poznat:** Zakryj si rodokmen a po každém novém jménu odpověz „a kdo to pro nás je?“. Neumíš = nález.
- **Jak opravit:** Doplň jednu větu. **Při představení postavy** řekni vztah dřív než jméno: „dědeček naší prababičky, kovář Václav“. Úřední role (starosta, majitel domu) jde naopak až za jméno, viz TXT-02.
- **Hlídá:** Scenárista, Dramaturg

### PRI-06 Rozlišit manželství, dědečky a stejná jména · tvrdé
- **Co hlídat:** Které manželství, z čí strany dědeček, čí dítě, který ze dvou Janů.
- **Proč:** Divák skládá nové věty k tomu, co slyšel před minutou. Když si zdánlivě odporují, přestane sledovat děj.
- **Jak poznat:** Vyhledej v textu „žena“, „dcera“, „syn“, „dědeček“ a opakovaná křestní jména. Každé musí mít rozlišení, pokud existuje víc možností.
- **Jak opravit:** Přidej jedno slovo: „první žena“, „Jan starší, kovář“, „dědeček z matčiny strany“.
- **Hlídá:** Scenárista, Dramaturg, Kontrola filmu

### PRI-07 Nepřeskočit generaci mlčky · tvrdé
- **Co hlídat:** Mezi dvěma lidmi vždy zazní, kolik generací je mezi nimi, nebo kdo stojí uprostřed.
- **Proč:** Skok o půl století bez zmínky vypadá jako chyba a přeruší linii.
- **Jak poznat:** Vypiš posloupnost osob ve scéně a porovnej ji s rodokmenem. Chybějící článek bez zmínky = nález.
- **Jak opravit:** Doplň krátkou vazbu („jejich syn Jan, a teprve jeho dcera Anna“).
- **Hlídá:** Scenárista, Dramaturg, Historik

### PRI-08 Co úvod slíbí, film dovypráví · tvrdé
- **Co hlídat:** Každé lákadlo z úvodu se vrátí ve své kapitole. Počet věcí v obraze odpovídá počtu, o kterém se mluví.
- **Proč:** Nesplněný slib a přebytečný symbol nutí diváka hledat význam, který neexistuje.
- **Jak poznat:** Tabulka lákadlo → scéna → čas. Přepočítej světla, předměty a postavy, které něco zastupují.
- **Jak opravit:** Chybějící pokračování doplň, nebo lákadlo škrtni. Přebytečný symbol odeber.
- **Hlídá:** Scenárista, Dramaturg, Kontrola filmu

### PRI-09 Každý rod má jiný kus dějin · tvrdé
- **Co hlídat:** Každá kapitola má dobový kontext v textu i obraze a žádný motiv (válka, hlad, železnice) se neopakuje stejně.
- **Proč:** Kontext vtáhne do doby; opakovaný už jen zdržuje.
- **Jak poznat:** Rozvrh motiv × kapitola. Stejný motiv ve dvou polích = nález, prázdné pole také.
- **Jak opravit:** Rozděl motivy předem. Kontext řekni jednou až dvěma větami a ukaž ho.
- **Hlídá:** Historik, Scenárista, Dramaturg

### PRI-10 Souslednost děje nahlas · tvrdé
- **Co hlídat:** Pořadí a příčina jsou slyšet i vidět: co bylo předtím, na čí straně člověk stál, proč se vydal na cestu.
- **Proč:** Autor pořadí zná, divák ho hádá a často uhodne špatně.
- **Jak poznat:** Dej text někomu, kdo příběh nezná, a nech si ho převyprávět. Každé „a to už byl…?“ = nález. U války zazní která a za koho. Uplyne-li ve scéně víc než rok, je to v obraze vidět: světlo, roční doba, nebo věk.
- **Jak opravit:** Každému skoku dej vlastní krátkou větu a v obraze změnu (oděv, znak, místo).
- **Hlídá:** Scenárista, Dramaturg, Režisér a výtvarník

### PRI-11 Přímo vpřed · tvrdé
- **Co hlídat:** Neodbíhat k dětem nebo vedlejším lidem a pak se vracet k téže osobě.
- **Proč:** Návrat vypadá jako chyba v pořadí a rozbije pocit času.
- **Jak poznat:** Vypiš, kdo je ve kterém záběru. Vzor A–B–A bez důvodu = nález.
- **Jak opravit:** Vedlejší lidi uveď až ve chvíli, kdy s nimi děj pokračuje.
- **Hlídá:** Scenárista, Dramaturg, Režisér a výtvarník

### PRI-12 Nevytrhávat z příběhu · tvrdé
- **Co hlídat:** Uprostřed děje se nemluví o výrobě filmu, o tom, co máme doma, ani o nálezu z posledního týdne.
- **Proč:** Divák vypadne z doby do přítomnosti a věta působí jako přílepek.
- **Jak poznat:** Hledej „našli jsme“, „ve filmu“, „nedávno“, „máme doma“. Mimo úvod a závěr je to nález, pokud věta neposouvá děj.
- **Jak opravit:** Nový nález zapracuj do děje, přesuň do závěrečných čísel, nebo vypusť.
- **Hlídá:** Scenárista, Dramaturg

### PRI-13 Nic neříkat dvakrát · tvrdé
- **Co hlídat:** Informace, která za chvíli vyplyne z obrazu nebo další scény, dřív nezazní. Hlas nepopisuje, co je právě vidět („na obrázku vidíte“).
- **Proč:** Opakování ubere pointu té druhé scéně.
- **Jak poznat:** U každé věty se zeptej, zda totéž neřekne jiná scéna v okolí dvou minut.
- **Jak opravit:** Nech ji jen tam, kde má největší účinek.
- **Hlídá:** Scenárista, Dramaturg

### PRI-14 Film je o rodině, ne o autorovi · tvrdé
- **Co hlídat:** Mluví se v množném čísle; kdo rodokmen sestavil a jaký nástroj použil, patří nejvýš do jedné věty.
- **Proč:** Rodina se má poznat ve filmu, ne sledovat práci jednoho člověka. Podíl umělé inteligence se nezamlčuje.
- **Jak poznat:** Najdi první osobu jednotného čísla. Mimo skutečnou osobní vzpomínku je to nález.
- **Jak opravit:** Přepiš na „našli jsme“. Kdo co dělal, uveď pravdivě v titulcích.
- **Hlídá:** Scenárista, Dramaturg

### PRI-15 Jeden dokument, pak život · tvrdé
- **Co hlídat:** Zápis z matriky otevře dveře; hned po něm následuje, co to bylo za člověka.
- **Proč:** Několik listin za sebou je přednáška.
- **Jak poznat:** Dvě listiny po sobě bez děje mezi nimi = nález.
- **Jak opravit:** Po zápisu ukaž práci, den, dům. Další listiny jen zmiň.
- **Hlídá:** Scenárista, Režisér a výtvarník, Dramaturg

### PRI-16 Úderný začátek · tvrdé
- **Co hlídat:** Do patnácti vteřin zazní nebo je vidět nejsilnější kus příběhu; teprve potom hledání a název.
- **Proč:** Podle začátku se člověk rozhodne, zda bude dávat pozor.
- **Jak poznat:** Pusť prvních 15 a prvních 60 vteřin. Umíš říct, na co se těšíš?
- **Jak opravit:** Začni lákadly, ne obecnou úvahou nebo obracením knihy. Úvod zkoušej nejdřív na nehybných obrázcích, mění se nejčastěji.
- **Hlídá:** Scenárista, Dramaturg, Porota

### PRI-17 Drží i cizího člověka · tvrdé
- **Co hlídat:** Film funguje pro dítě, pro příbuzného bez znalosti rodokmenu i pro toho, kdo předky pamatuje. Má zaujmout, pobavit, dojmout a naučit, kdo jsme.
- **Proč:** Rodina není jeden divák.
- **Jak poznat:** Křivka pozornosti pro tři diváky po scénách, 1–10. Viditelný propad proti okolním scénám u dvou z nich = nález.
- **Jak opravit:** Doplň osobní cíl postavy, napětí, úsměv, nebo zkrať.
- **Hlídá:** Scenárista, Dramaturg, Porota

### PRI-18 Úsměv · tvrdé, mez se ladí
- **Co hlídat:** Aspoň jeden úsměv na dvě až tři minuty, nikdy z cizího neštěstí.
- **Proč:** Bez úlevy se smutek otupí a film je těžký.
- **Jak poznat:** Vyznač v textu úsměvy a změř mezery.
- **Jak opravit:** Hledej skutečnou drobnost: tvrdohlavost, zvláštní souběh, zvyk. Nevymýšlej vtip.
- **Hlídá:** Scenárista, Dramaturg

### PRI-19 Po tmě útěcha · tvrdé
- **Co hlídat:** Nejtemnější místo má pokračování: divák uvidí, co bylo potom. Závěr diváka pohladí.
- **Proč:** Rodina nemá odejít zdrcená, ale s pocitem, odkud bere sílu.
- **Jak poznat:** Najdi nejtemnější scénu a první světlejší moment po ní. Chybí, nebo přijde až po minutách = nález.
- **Jak opravit:** Doplň doložený čin toho, kdo pokračoval. Útěchu nevysvětluj, ukaž ji.
- **Hlídá:** Scenárista, Dramaturg

### PRI-20 Výjev beze slov musí něco udělat · tvrdé
- **Co hlídat:** Němý výjev posouvá děj. Jen pěkný obraz bez významu ven.
- **Proč:** Působí uměle a jako výplň.
- **Jak poznat:** Vypni zvuk: poznáš, co se změnilo mezi začátkem a koncem výjevu?
- **Jak opravit:** Zkrať, spoj s dějem, nebo zruš. Dva takové výjevy nikdy nedávej za sebe.
- **Hlídá:** Scenárista, Dramaturg, Režisér a výtvarník

### PRI-21 Osobní vzpomínka je nejcennější · tvrdé
- **Co hlídat:** Hned na začátku se zeptat na větu, zvyk, předmět, fotku nebo nahrávku hlasu lidí, které rodina pamatuje.
- **Proč:** To jediné nejde najít v archivu a kritici to označili za nejsilnější možné zlepšení.
- **Jak poznat:** V zadání je zapsaná odpověď, i záporná.
- **Jak opravit:** Ptej se konkrétně („co pořád říkal?“). Když nic není, zapiš to, znovu se neptej a nic nevymýšlej.
- **Hlídá:** Producent, Scenárista, Dramaturg

## TXT – Text

### TXT-01 Mluvená řeč · tvrdé
- **Co hlídat:** Krátké celé věty se slovesem, jako by někdo vyprávěl u stolu. Heslovitá věta jen jako vědomý úder.
- **Proč:** Zkratky a hesla znějí v ústech vypravěče uměle.
- **Jak poznat:** Přečti text nahlas. Kde zakopneš, nebo chybí sloveso, je nález.
- **Jak opravit:** „Tuhá zima, málo práce, prázdná truhla“ → „Zima byla tuhá, práce málo a v truhle nic nezbylo.“
- **Hlídá:** Scenárista, Dramaturg

### TXT-02 U zápisu nejdřív jméno, pak role · tvrdé
- **Co hlídat:** „Jan Novák je ve sčítání veden jako majitel domu“, ne „jako majitel domu je ve sčítání veden Jan Novák“. Platí pro úřední roli; vztah k rodině se při představení říká před jménem (PRI-05).
- **Proč:** Čeština i divák potřebují nejdřív vědět, o kom je řeč.
- **Jak poznat:** Zkontroluj každou větu o zápisu.
- **Jak opravit:** Přehoď slovosled a doplň, kterého domu nebo události se zápis týká.
- **Hlídá:** Scenárista, Dramaturg

### TXT-03 Správná slova oboru a přirozené vazby · tvrdé
- **Co hlídat:** Farní zápisy jsou „matriky“; „kniha“ jen tam, kde jde o jiný pramen (pozemková kniha). Rod „pokračuje“ synem nebo dcerou.
- **Proč:** Nepřesné slovo prozradí, že text nepsal člověk, který tomu rozumí.
- **Jak poznat:** Vyhledej „kniha“, „nese se“, „unesl“ a podobné ozdobné obraty.
- **Jak opravit:** Nahraď obyčejným slovem. Nevíš-li, jak se to říká, ověř úzus.
- **Hlídá:** Scenárista, Dramaturg, Historik

### TXT-04 Jména rodů a názvy jednotně · tvrdé
- **Co hlídat:** Rod má v hlase, popiscích i titulu stejný tvar („Novákovi“) a název filmu správný pád.
- **Proč:** Dva tvary jednoho jména vypadají jako dva rody.
- **Jak poznat:** Vypiš všechny výskyty jmen rodů z textu i obrazu a porovnej je.
- **Jak opravit:** Zvol jeden tvar, zapiš ho do zadání a oprav všude.
- **Hlídá:** Scenárista, Dramaturg, Kontrola filmu

### TXT-05 Čísla a názvy tak, jak se vyslovují · tvrdé
- **Co hlídat:** Čísla slovy, v tvaru, který hlas nezkomolí („sedmdesát čtyři“), místní názvy v obvyklém tvaru.
- **Proč:** Hlas přečte zkratku nebo nezvyklý tvar špatně a chyba se zaplatí dvakrát.
- **Jak poznat:** Vyhledej číslice, zkratky a názvy; poslechni je na vzorku.
- **Jak opravit:** Přepiš slovy, zvol jednoznačný tvar.
- **Hlídá:** Scenárista, Zvukař, Dramaturg

### TXT-06 Důležité vyslovit · tvrdé
- **Co hlídat:** Smrt, stejné jméno sourozenců nebo klíčový vztah zazní krátce a jasně, ne jen náznakem.
- **Proč:** Autor to z dat ví, divák náznak mine.
- **Jak poznat:** Převyprávění člověkem, který příběh nezná. Co nezmínil, to nezaznělo.
- **Jak opravit:** Přidej jednu klidnou větu se slovosledem, který vede k podstatnému.
- **Hlídá:** Scenárista, Dramaturg

### TXT-07 Nic neohlašovat naprázdno · tvrdé
- **Co hlídat:** „K tomu se ještě vrátíme“ jen když se vrátíme a divák ví, k čemu.
- **Proč:** Neurčitý slib působí důležitě a nic neříká.
- **Jak poznat:** Najdi ohlášení a k nim scénu, která je splní.
- **Jak opravit:** Řekni, co se divák dozví, nebo větu škrtni.
- **Hlídá:** Scenárista, Dramaturg

### TXT-08 Nevysvětlovat, co má divák cítit · tvrdé
- **Co hlídat:** Žádný patos a žádné hodnocení citů. Nejsilnější věta scény je krátká.
- **Proč:** Cit, který někdo pojmenuje, se neodehraje.
- **Jak poznat:** Hledej „statečný“, „strašný“, „dojemný“, závěrečná ponaučení a větu, která vykládá tu silnou před ní.
- **Jak opravit:** Nech fakt a po něm chvíli klidu.
- **Hlídá:** Scenárista, Dramaturg

### TXT-09 Příběh nese vypravěč · tvrdé
- **Co hlídat:** Vyprávění souvisle vede od začátku do konce; po vypnutí titulků film dál dává smysl.
- **Proč:** Prezentace s textem není film.
- **Jak poznat:** Pusť jen hlas bez obrazu, potom jen obraz s hlasem bez textu.
- **Jak opravit:** Děj z obrazovky přesuň do hlasu, na obraze nech jméno, vztah, rok a místo.
- **Hlídá:** Scenárista, Dramaturg

### TXT-10 Dobový detail patří i do řeči · tvrdé
- **Co hlídat:** Ověřená drobnost z dobové karty (jídlo, nářadí, cena, zvuk, počasí) vstupuje do vyprávění i do dialogu.
- **Proč:** Atmosféra jen v kulise zůstane tapetou.
- **Jak poznat:** V každé scéně podtrhni aspoň jeden konkrétní dobový detail. Žádný = nález.
- **Jak opravit:** Nahraď obecné slovo konkrétním. Vymyšlený dialog drž zjevně jako vyprávění, ne jako citát.
- **Hlídá:** Historik, Scenárista, Dramaturg

### TXT-11 Vypráví člověk a začíná se v konkrétní chvíli · tvrdé
- **Co hlídat:** Příběh vede vypravěč, ne mluvící předmět, zvíře ani dům, pokud si to uživatel sám nepřeje. První věty řeknou rok, místo, člověka a co právě dělá. Věty na sebe navazují.
- **Proč:** Mluvící věc působí jako trik a řada úseků bez spojek nezní jako vyprávění; ani dobrý hlas ji plynule nepřečte.
- **Jak poznat:** Přečti první půlminutu nahlas. Neví-li posluchač kdy, kde a o kom, nebo slyší tři úsečné věty po sobě, je to nález.
- **Jak opravit:** Začni „Píše se rok…“ nebo jinou konkrétní chvílí a úseky spoj podle děje: a tak, jenže, až, mezitím.
- **Hlídá:** Scenárista, Dramaturg

## PRA – Pravda a soukromí

### PRA-01 Nic nevymýšlet, při nejistotě se zeptat · tvrdé
- **Co hlídat:** Každé tvrzení má v datech osobu nebo zápis. Nejasný údaj se nevykládá odhadem. Platí i pro přepis, který navrhne dramaturg, kontrola nebo porota.
- **Proč:** Rodina si film zapamatuje jako pravdu.
- **Jak poznat:** Tabulka věta → klíč v datech → míra jistoty. Řádek bez klíče = nález. Že to stálo v původní větě, není opora.
- **Jak opravit:** Doplň zdroj, přidej „nejspíš“, nebo větu škrtni. Jinak se zeptej.
- **Hlídá:** Scenárista, Historik, Dramaturg, Kontrola filmu

### PRA-02 Míra jistoty je slyšet · tvrdé
- **Co hlídat:** Doložené bez změkčení, pravděpodobné „nejspíš“, rodinné „v rodině se vypráví“, nezažité i tak pojmenovat.
- **Proč:** Posluchač jinak nepozná důkaz od pověsti.
- **Jak poznat:** Porovnej stav osoby a vazby se slovy ve větě. Kontroluj hlas i titulek zvlášť.
- **Jak opravit:** Doplň nebo odeber jediné slovo. Nejistota se váže k tomu, co je nejisté (vazba, ne povolání).
- **Hlídá:** Scenárista, Historik, Dramaturg, Kontrola filmu

### PRA-03 Věky, roky a pořadí přepočítat · tvrdé
- **Co hlídat:** Věk, „rok nato“, „o půl století později“ i věk postavy v obraze sedí s daty.
- **Proč:** Jeden špatný součet podkope důvěru v celý film.
- **Jak poznat:** Vypiš všechna čísla a spočítej je znovu. Porovnej letopočet v rohu s věkem postavy.
- **Jak opravit:** Oprav číslo, nebo kresbu.
- **Hlídá:** Scenárista, Historik, Kontrola filmu

### PRA-04 Zápis číst přesně · tvrdé
- **Co hlídat:** Místo křtu není bydliště, farnost není vesnice, nájemník není majitel domu. Manželka není automaticky matka dítěte, dopis bez adresáta není dopis domů, odnesená věc není dochovaná věc.
- **Proč:** Záměna vytvoří falešný fakt.
- **Jak poznat:** Porovnej větu s přepisem zápisu slovo po slovu.
- **Jak opravit:** Oprav text podle zápisu; při rozporu dej uživateli vybrat ze dvou přesných vět.
- **Hlídá:** Scenárista, Historik, Dramaturg

### PRA-05 Pověst a důkaz vedle sebe · tvrdé
- **Co hlídat:** Rodinná pověst smí zaznít, když je hned jasné, co říkají prameny. Vymyšlený výjev hlas ani titulek nepotvrzuje.
- **Proč:** Nejistota může být napínavá, zamlčená je nepoctivá.
- **Jak poznat:** U každé inscenace se zeptej, zda ji divák pochopí jako doložený fakt.
- **Jak opravit:** Odliš pověst způsobem kresby i slovem. Souběh faktů netvrď jako příčinu.
- **Hlídá:** Scenárista, Historik, Dramaturg, Režisér a výtvarník

### PRA-06 Rodokmen je živý · tvrdé
- **Co hlídat:** Data se během výroby mění a webový výstup bývá starší než zdroj.
- **Proč:** Film může tvrdit něco, co se mezitím vyvrátilo.
- **Jak poznat:** Porovnej otisk faktů na začátku práce, před hlasem a před odevzdáním. Zkontroluj datum exportu.
- **Jak opravit:** Vypiš dotčené scény, ukaž starou a novou větu, předělej jen je.
- **Hlídá:** Historik, Producent, Kontrola filmu

### PRA-07 Rodokmen jen číst · tvrdé
- **Co hlídat:** Do složky rodokmenu se nezapisuje ani dočasně a nespouštějí se v ní skripty.
- **Proč:** Je to zdroj pravdy a možná v něm zrovna někdo pracuje.
- **Jak poznat:** Zákaz zápisu v nastavení projektu, ne jen v textu.
- **Jak opravit:** Potřebnou obnovu dat udělá uživatel ve skillu rodokmen.
- **Hlídá:** Producent, Kontrola filmu

### PRA-08 Žijící jsou chránění · tvrdé
- **Co hlídat:** Jen křestní jméno, bez data, věku, místa, příjmení a tváře. Kontroluje se export, text, popisky i závěr.
- **Proč:** Film se snadno přepošle dál, než kdo čekal.
- **Jak poznat:** Skript hledá jména chráněných osob ve všech textech. Zkontroluj i údaje, ze kterých se dá věk odvodit.
- **Jak opravit:** Odeber údaj už při exportu. Při nejistotě, zda člověk žije, zastav a zeptej se.
- **Hlídá:** Producent, Kontrola filmu

### PRA-09 Citlivé věci rozhoduje rodina · tvrdé
- **Co hlídat:** Vztahy a původ dětí, zdraví, okolnosti úmrtí, víra, spory se zákonem i s příbuznými, vynechaná větev (celý seznam je v `pribeh-a-scenar.md`): předem se zeptat a rozhodnutí zapsat.
- **Proč:** Co autorovi připadá zajímavé, může někoho zranit.
- **Jak poznat:** Dramaturg označí citlivá místa před namluvením. U každého je v zadání „ano / ne / jak“.
- **Jak opravit:** Vynech i nepřímé vodítko, třeba dvě data vedle sebe. Schválenou formulaci neměň.
- **Hlídá:** Producent, Dramaturg

### PRA-10 Škrtnuté zmizí všude · tvrdé
- **Co hlídat:** Odebraná osoba nebo fakt zmizí z hlasu, titulků, kresby, čísel i závěru.
- **Proč:** Zbytek ve výčtu mate víc než původní scéna.
- **Jak poznat:** Po škrtu vyhledej jméno, rok i odvozené číslo v celém projektu.
- **Jak opravit:** Odstraň všechny výskyty a přepočítej závěr.
- **Hlídá:** Scenárista, Dramaturg, Kontrola filmu, Producent

### PRA-11 Skutečná fotka a listina jsou nedotknutelné · tvrdé
- **Co hlídat:** Pravou fotku ani dokument nedomalovávat, neškrábat efekty a popsat jen to, co je na nich jisté.
- **Proč:** Skutečná tvář má větší sílu než jakákoli kresba a úprava ji zničí.
- **Jak poznat:** Porovnej výřez s originálem. Ověř, kdo je kdo.
- **Jak opravit:** Pouze světlo okolo a pomalá kamera. Nejisté osoby nepojmenovávej.
- **Hlídá:** Režisér a výtvarník, Historik, Kontrola filmu

### PRA-12 Souvislost ověřit, než zazní · tvrdé
- **Co hlídat:** Uživatelův tip na příbuzenství nebo význam místa se nejdřív dohledá.
- **Proč:** Paměť bývá nepřesná, ale často ukazuje správným směrem.
- **Jak poznat:** Vyhledej osobu, dům a příjmení v datech; zapiš, co sedí a co ne.
- **Jak opravit:** Doložené přidej, nejisté změkči, nedoložené nech být a řekni to.
- **Hlídá:** Scenárista, Historik, Dramaturg

## HLA – Hlas

### HLA-01 Hlas vybrat na krátkém vzorku · tvrdé
- **Co hlídat:** Dvě až čtyři ukázky téhož textu, 20–30 vteřin, neupravené. Celek se namluví až po výběru.
- **Proč:** Každý výběr naslepo znamená přemluvit celý film.
- **Jak poznat:** V zadání je zapsaný hlas, nastavení a souhlas uživatele se vzorkem.
- **Jak opravit:** Ukázky pojmenuj čísly, řekni přesně, čím se liší, a nepřidávej vlastní úpravy bez upozornění.
- **Hlídá:** Zvukař, Producent

### HLA-02 Barva, výška a tempo hlasu · vkus
- **Co hlídat:** Kdo vypráví: muž, žena, starší, hlubší, pomalejší, vlastní hlas.
- **Proč:** Je to čistě osobní volba a rozhoduje o náladě celého filmu.
- **Jak poznat:** Zeptej se: „Kdo má vyprávět a jak rychle?“
- **Jak opravit:** Tempo nastav při generování nebo čtení, ne natažením hotové nahrávky. Uměle snížená výška zní špatně.
- **Hlídá:** Zvukař, Producent

### HLA-03 U klonu podoba i plynulost · tvrdé
- **Co hlídat:** Vlastní hlas musí být k poznání a zároveň plynulý. Začni výchozím nastavením služby a modelem, na kterém se uživateli líbí jeho ukázka.
- **Proč:** Vyšší podobnost kopíruje i vady nahrávky, jiný model mění barvu.
- **Jak poznat:** Uživatel posoudí zvlášť „poznám se“ a „plyne to“. Obojí musí být ano.
- **Jak opravit:** Porovnej model a nastavení s webem služby. Když to nestačí, nahraj klidnější a čistší zdroj; další posouvání hodnot nepomůže.
- **Hlídá:** Zvukař

### HLA-04 Čistý hlas · tvrdé
- **Co hlídat:** Bez šumu a dojmu levného mikrofonu; originály zůstávají uložené.
- **Proč:** Šum pozná každý, hlavně v tichých místech.
- **Jak poznat:** `npm run zvuk -- <nahrávka>` ukáže podklad v pauzách a kolik z něj syčí mezi 2 a 8 kHz. Potom sluchátka: zní hlas po čištění pořád živě?
- **Jak opravit:** Lepší zdroj, mírné čištění, stejná hlasitost scén. Neničit originál.
- **Hlídá:** Zvukař, Kontrola filmu

### HLA-05 Pauza jen ve skutečném tichu · tvrdé
- **Co hlídat:** Vložená pauza nesmí seknout začátek slova.
- **Proč:** Zní to, jako by věta začala a hned se zarazila.
- **Jak poznat:** Změř skutečné ticho mezi slovy; časy slov nestačí, ani od služby. Měří ho nástroje na hlas při vložení a hlásí pauzu, za kterou ticho není; takový řez dej k poslechu.
- **Jak opravit:** Posuň řez doprostřed naměřeného ticha. Po každém namluvení i čištění měř znovu.
- **Hlídá:** Zvukař, Kontrola filmu

### HLA-06 Výslovnost ověřit předem · tvrdé
- **Co hlídat:** Jména, vsi, cizí slova a letopočty.
- **Proč:** Špatně vyslovené jméno předka rodinu praští do uší.
- **Jak poznat:** Dej uživateli seznam slov s časy k poslechu.
- **Jak opravit:** Slovník výslovnosti odděleně od správného pravopisu na obrazovce. Přemluv jen dotčenou scénu.
- **Hlídá:** Zvukař

### HLA-07 Namluvit až schválený text · tvrdé
- **Co hlídat:** Pořadí: fakta → dramaturg → uživatel → hlas → obraz na slova.
- **Proč:** Animace visí na slovech; změna věty znamená nový hlas i nové časování.
- **Jak poznat:** U nahrávky je uložený otisk textu. Nesedí-li, hlas je zastaralý.
- **Jak opravit:** Změny textu sbírej a namluv najednou, jen ve změněných scénách.
- **Hlídá:** Producent, Zvukař, Kontrola filmu

### HLA-08 Placená služba jen v dohodnutém rozsahu · tvrdé
- **Co hlídat:** Používat jen povolené funkce, předem říct spotřebu, klíč nikdy do chatu ani gitu, klon jen se souhlasem majitele hlasu.
- **Proč:** Široké oprávnění není souhlas s útratou.
- **Jak poznat:** Před voláním vypiš funkci, počet znaků a odhad ceny.
- **Jak opravit:** Jinou funkci nejdřív nabídni a počkej na souhlas. Přihlášení nech na uživateli.
- **Hlídá:** Producent, Zvukař, Kontrola filmu

### HLA-09 Kudy k hlasu · vkus
- **Co hlídat:** Tři cesty: namluví někdo z rodiny, placená služba včetně vlastního klonu, bez hlasu s titulky.
- **Proč:** Ne každý chce platit nebo slyšet vlastní hlas.
- **Jak poznat:** Zeptej se před scénářem, čím film namluvíte a kolik to smí stát.
- **Jak opravit:** Řekni u každé cestu, cenu a práci navíc. Volbu jde změnit po vzorové scéně.
- **Hlídá:** Producent

## STY – Styl a obraz

### STY-01 Jeden styl pro celý film · tvrdé
- **Co hlídat:** Úvod, mapy, zápisy, kapitoly i titulky mají stejnou kresbu, světlo, zrno a pečlivost.
- **Proč:** Jinak vznikne několik videí slepených za sebou.
- **Jak poznat:** Polož vedle sebe po jednom snímku z každé scény. Který vyčnívá, je nález.
- **Jak opravit:** Přestav odlišnou scénu technikami vzorové. Kniha nebo mapa je předmět uvnitř téhož světa.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### STY-02 Nejdřív jedna vzorová scéna · tvrdé
- **Co hlídat:** Styl, hlas a tempo se schválí na jedné scéně a ta je laťkou.
- **Proč:** Oprava stylu po deseti scénách stojí desetkrát tolik.
- **Jak poznat:** Existuje schválený soubor a seznam závazných technik.
- **Jak opravit:** Neschválenou vzorovou scénu předělej, další nezačínej.
- **Hlídá:** Producent, Režisér a výtvarník, Kontrola filmu

### STY-03 Kreslit, ne filtrovat · tvrdé
- **Co hlídat:** Bohatší obraz vzniká stínováním, lemem světla a detailem tvarů, ne filtrem přes celou kresbu.
- **Proč:** Filtr kresbu zašpiní a vypadá lacině.
- **Jak poznat:** Porovnej výřez se vzorovou scénou. Roztřepené hrany nebo šum na tvarech = nález.
- **Jak opravit:** Filtr odeber a dokresli konkrétní tvary. Jemné zrno přes celek je v pořádku.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### STY-04 Hloubka a vzduch · tvrdé
- **Co hlídat:** Vrstvy krajiny se při jízdě posouvají různě, mezi nimi je opar, světlo má směr a pozadí lehce žije.
- **Proč:** Právě tohle dělá z plochého obrázku film s atmosférou.
- **Jak poznat:** Zastav snímek: rozeznáš popředí, střed a dálku? Pusť pět vteřin: hýbe se něco kromě kamery?
- **Jak opravit:** Přidej vrstvu, opar, kouř, vodu, trávu nebo prach. Pohyb pozadí drž jemný.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### STY-05 Detail zůstává ve světle scény · tvrdé
- **Co hlídat:** Záběr na stůl, listinu nebo ruce drží světlo, paletu a prostor místa, ze kterého vyšel.
- **Proč:** Skok do neutrálního tmavého pozadí atmosféru přeruší.
- **Jak poznat:** Porovnej celek a detail: poznáš, že jsou ve stejné místnosti a hodině?
- **Jak opravit:** Najeď kamerou, přidej světlo z okna a stíny okolí.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### STY-06 Rekvizita čitelná napoprvé · tvrdé
- **Co hlídat:** Předmět i gesto pozná člověk, který film vidí poprvé.
- **Proč:** Co potřebuje vysvětlení, odvádí od příběhu.
- **Jak poznat:** Ukaž nehybný snímek bez zvuku a zeptej se „co to je a proč to tam je?“.
- **Jak opravit:** Překresli podle skutečné předlohy (podkova má díry na hřebíky, mince má ražbu), nebo odstraň.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### STY-07 Čára se hýbe jen s důvodem · tvrdé
- **Co hlídat:** Nit, cesta nebo rodová linie se nenatahuje sama k náhodnému předmětu. Když se linie k sobě rozběhnou, opravdu se setkají.
- **Proč:** Divák v pohybu čáry hledá význam.
- **Jak poznat:** U každé čáry řekni, co znamená její začátek, směr a konec.
- **Jak opravit:** Nedůvodný pohyb zruš, předmět nech stát. Slíbené setkání dotáhni.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### STY-08 Blízkost · tvrdé
- **Co hlídat:** Každá scéna má aspoň jeden záběr zblízka: tvář, ruku při práci nebo předmět.
- **Proč:** Vzdálené figurky nikoho nedojmou.
- **Jak poznat:** Změř výšku postavy. Když je v celé scéně do desetiny obrazu, je to nález.
- **Jak opravit:** K hlavnímu okamžiku dojeď kamerou a dokresli polotóny.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### STY-09 Střídat záběry, vrchol nechat na konec · tvrdé
- **Co hlídat:** Nejvýš dva podobné záběry po sobě a jeden velký záběr na kapitolu, pokaždé jiný. Závěr je silnější než prostředek.
- **Proč:** Opakovaný profil a stejná jízda uspí.
- **Jak poznat:** Arch snímků celého filmu; spočítej stejné kompozice.
- **Jak opravit:** Změň velikost, úhel nebo hlavní děj. Nejlepší nápad si nech na závěr.
- **Hlídá:** Režisér a výtvarník, Porota

### STY-10 Světlo a roční doba se mění · tvrdé
- **Co hlídat:** Každá scéna má vlastní hodinu, počasí a barvu, a přitom jeden styl.
- **Proč:** Tři stejné západy slunce splynou.
- **Jak poznat:** Tabulka scéna × světlo. Stejné světlo ve dvou sousedních scénách bez důvodu = nález.
- **Jak opravit:** Rozvrhni světla před výrobou.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### STY-11 Mapa je krajina · tvrdé
- **Co hlídat:** Mapa je malovaná jako zbytek filmu, řeka je řeka, popisky stojí klidně a jmenované místo je označené.
- **Proč:** Plochá mapa vypadá jako prezentace, poskočené jméno jako chyba.
- **Jak poznat:** Projdi popisky po snímcích. Ověř polohu míst.
- **Jak opravit:** Popisek při pohybu kamery nepřepínej, nech ho plynout. Přidej značku místa, o kterém se mluví.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### STY-12 Písmo patří na papír · tvrdé
- **Co hlídat:** Text zápisu leží v papíru, nepřetéká přes okraj ani hřbet knihy a okolí tvoří skutečné zápisy.
- **Proč:** Nalepený obdélník prozradí trik.
- **Jak poznat:** Výřez v plném rozlišení na začátku i konci jízdy.
- **Jak opravit:** Zmenši, zalom, srovnej perspektivu a tón.
- **Hlídá:** Animátor, Kontrola filmu

### STY-13 Žádné zbytky a technické čáry · tvrdé
- **Co hlídat:** Pod siluetami nejsou svislé čáry, okraje vrstev neprosvítají, nic není uříznuté.
- **Proč:** Čára od postavy dolů z ní udělá loutku.
- **Jak poznat:** Snímky s posíleným kontrastem, hlavně okraje a místa pod postavami. Hledej v celém filmu.
- **Jak opravit:** Oprav vrstvu nebo masku u zdroje, ne zakrytím.
- **Hlídá:** Animátor, Kontrola filmu

### STY-14 Předloha a nálada · vkus
- **Co hlídat:** Jaký film se uživateli líbí a co přesně na něm: kresba, světlo, pohyb, tempo.
- **Proč:** „Hezké“ znamená pro každého něco jiného.
- **Jak poznat:** Zeptej se na jednu až dvě ukázky a na větu „líbí se mi na tom…“.
- **Jak opravit:** Převezmi vlastnosti, ne cizí dílo. První verze skillu má jeden styl; co neumí, řekni předem.
- **Hlídá:** Producent, Režisér a výtvarník

### STY-15 Předmět, který se vrací · tvrdé
- **Co hlídat:** Jeden silný předmět ve scéně se vrátí nebo promění, ale nikdo ho nevysvětluje.
- **Proč:** Spojí generace beze slov.
- **Jak poznat:** Najdi první a druhý výskyt; při druhém má znamenat víc.
- **Jak opravit:** Vyber věc z dat nebo ji přiznej jako výtvarnou. Bez druhého výskytu ji nezdůrazňuj.
- **Hlídá:** Scenárista, Režisér a výtvarník, Kontrola filmu

### STY-16 Stopa nesmí vypadat jako věc sama · tvrdé
- **Co hlídat:** Otisk, prach nebo stín po odneseném předmětu se od něj na první pohled liší.
- **Proč:** Celý kroužek v prachu četl divák jako prsten, který pořád leží, a zmizení nepochopil.
- **Jak poznat:** Snímek po odnesení ukaž bez zvuku a zeptej se „je to tam ještě?“. Polož vedle něj snímek před odnesením.
- **Jak opravit:** Už v plánu stopu poruš: chybí kus obrysu, je tam šmouha po prstech, nemá lesk ani stín. Hotová je `RingTrace`.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### STY-17 Hlavní předmět čitelný i v celku · tvrdé
- **Co hlídat:** Věc, na které stojí děj, divák pozná v každém záběru, kde o ni jde, nejen v největším přiblížení.
- **Proč:** V detailu byla krásná a v celku z ní zbylo pár bodů. Divák ztratil, na co se má dívat.
- **Jak poznat:** Změř předmět v bodech v nejširším záběru. Pod asi 60 bodů, nebo když ho cizí člověk na snímku nenajde do vteřiny = nález. Mez je odhad.
- **Jak opravit:** Rozhodni o tom v režijní knize: tvar poznatelný z obrysu, odlesk, volné místo kolem, užší celek. Zvětšit smíš jen do poměru k ruce (FYZ-08).
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

## POS – Postavy a ruce

### POS-01 Ruka není větší než obličej · tvrdé
- **Co hlídat:** Od zápěstí po špičky nejvýš jako obličej téže postavy od brady k vlasům, u dítěte asi tři čtvrtiny.
- **Proč:** Velká ruka je nejčastěji vracená chyba kresby a rozesměje vážnou scénu.
- **Jak poznat:** Změř v pixelech každý záběr, kde je ruka i tvář, také při gestu nad hlavou, vkleče a s nářadím.
- **Jak opravit:** Zmenši ruku i předloktí, poměr nastav ve společné kresbě. Pak projdi celý film.
- **Hlídá:** Animátor, Kontrola filmu

### POS-02 Ruka patří k tělu · tvrdé
- **Co hlídat:** Paže vychází z ramene, má loket, prsty předmět opravdu svírají a při puštění pustí.
- **Proč:** Ruka bez těla působí jako vystřižená.
- **Jak poznat:** Sleduj obrys rameno → loket → zápěstí v každém gestu. U společné práce rukou zkontroluj, odkud přicházejí.
- **Jak opravit:** Oprav kostru pohybu; v detailu přidej rukáv a směr k tělu.
- **Hlídá:** Animátor, Kontrola filmu

### POS-03 Otočení hlavy je jeden pohyb · tvrdé
- **Co hlídat:** Hlava se otáčí spojitě, nikdy výměnou dvou kreseb nebo prolnutím tváří.
- **Proč:** Trhnutí je vidět i při zavřených víčkách.
- **Jak poznat:** Projdi všechny snímky otočení po sobě. Skok šířky tváře, nosu nebo úst = nález.
- **Jak opravit:** Animuj jednu hlavu s plynulým natočením; když to nejde, pohled vynech.
- **Hlídá:** Animátor, Kontrola filmu

### POS-04 Po výměně nic nezůstane · tvrdé
- **Co hlídat:** Za novou tváří nezbývají vlasy, ucho ani límec z předchozí kresby.
- **Proč:** Vypadá to jako zapomenutá vrstva.
- **Jak poznat:** Každou výměnu a natočení po dvou snímcích, hlavně odvrácenou stranu.
- **Jak opravit:** Pohybuj celou hlavou včetně vlasů, starou vrstvu vypni ve stejném snímku.
- **Hlídá:** Animátor, Kontrola filmu

### POS-05 Propracovaná silueta · tvrdé
- **Co hlídat:** Správné proporce, chůze s ohnutými koleny, došlap, oděv podle doby a světlý lem.
- **Proč:** Postavy nesou příběh; hrubá figurka stáhne dolů i krásnou krajinu.
- **Jak poznat:** Zakryj pozadí: poznáš věk, práci a náladu z obrysu?
- **Jak opravit:** Dokresli obrys, kloub, váhu břemene. Dítě není zmenšený dospělý.
- **Hlídá:** Animátor, Režisér a výtvarník, Kontrola filmu

### POS-06 Správní lidé v obraze · tvrdé
- **Co hlídat:** Počet, věk a pohlaví postav odpovídá tomu, koho představují, zvlášť u dnešní rodiny.
- **Proč:** Rodina se počítá jako první.
- **Jak poznat:** Seznam postav v záběru porovnej se zadáním.
- **Jak opravit:** Přebytečnou postavu odeber, sestavu si nech potvrdit před kresbou.
- **Hlídá:** Režisér a výtvarník, Producent, Kontrola filmu

### POS-07 Tváře a gesta se liší · tvrdé, mez se ladí
- **Co hlídat:** Hlavní postavy mají vlastní obrys a aspoň jeden okamžik, kdy se jim něco změní ve tváři nebo v držení těla.
- **Proč:** Se společnou hlavou hrají jen předměty a kamera.
- **Jak poznat:** Černé obrysy hlavních postav vedle sebe; poznáš je bez popisku?
- **Jak opravit:** Odliš čelo, nos, čelist, krk a držení. U krátkého filmu stačí hlavní postava.
- **Hlídá:** Animátor, Porota

### POS-08 Postava nezmizí a neprosvítá · tvrdé
- **Co hlídat:** Odchod je vidět a znamená to, co má. Přes tělo nejde vidět pozadí.
- **Proč:** Kdo se rozplyne v cizím ději, ten pro diváka odešel s ním.
- **Jak poznat:** Sleduj každou postavu od příchodu k odchodu.
- **Jak opravit:** Dej jí vlastní odchod, zakryj ji pevným předmětem, nebo zhasni celý záběr.
- **Hlídá:** Animátor, Kontrola filmu

### POS-09 Nástroj se drží správně · tvrdé
- **Co hlídat:** Palec a ukazovák jsou blíž k hlavě kladiva, malík u konce násady. Pravá a levá ruka, hřbet a dlaň odpovídají tomu, kde člověk stojí.
- **Proč:** Ruka byla nakreslená obráceně, a z rány nešlo poznat, kdo ji vede. Přitom stačilo určit stranu, než se začalo kreslit.
- **Jak poznat:** Zvedni předmět stejně jako postava a porovnej: kde máš palec, kterou stranu ruky vidíš, odkud jde předloktí?
- **Jak opravit:** Režisér napíše ke každému záběru s nástrojem: která ruka, hřbet nebo dlaň, kde stojí tělo, kam míří hlava nástroje. Pro kladivo je hotový `StrikeArm` a držení `hammer`.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### POS-10 Ruka nevstoupí do obrazu před tělem · tvrdé
- **Co hlídat:** Kdo přichází, přichází celý: ruka, rukáv a tělo mají jednu dráhu a jeden čas.
- **Proč:** Ruka, která naskočí v záběru dřív než postava, vypadá jako cizí věc.
- **Jak poznat:** Prvních deset snímků příchodu po jednom, stejně odchod. Kde je ruka, musí být vidět, odkud vede, nebo aspoň rukáv z okraje.
- **Jak opravit:** Dokud ruka po ničem nesahá, veď ji s tělem. Teprve od nápřahu má vlastní dráhu. Hotová je `PasserBy`.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

## FYZ – Fyzika a měřítko

### FYZ-01 Po zemi, po cestě, po kolejích · tvrdé
- **Co hlídat:** Lidé nechodí po vodě, vlak jede jen po trati a mostě, nic se nevznáší.
- **Proč:** Jedna nemožnost shodí pečlivou scénu.
- **Jak poznat:** Sleduj nohy a kola po celé dráze, nejen v prvním snímku.
- **Jak opravit:** Posuň dráhu na břeh, most nebo cestu a zkontroluj odraz ve vodě.
- **Hlídá:** Animátor, Kontrola filmu

### FYZ-02 Voda, kola a stroje dávají smysl · tvrdé
- **Co hlídat:** Voda přitéká na správnou stranu kola, kolo se točí po proudu, lopatky mají odpovídající sklon.
- **Proč:** Kdo stroj zná, uvidí to okamžitě.
- **Jak poznat:** Nakresli šipku síly a šipku pohybu. Platí i pro dálkové, noční a zrcadlené záběry.
- **Jak opravit:** Otoč proud, kolo i lopatky společně, ve společné kulise.
- **Hlídá:** Animátor, Historik, Kontrola filmu

### FYZ-03 Stíny odpovídají světlu · tvrdé
- **Co hlídat:** Délka a směr stínu sedí s výškou předmětu a polohou slunce.
- **Proč:** Obří stín ukazuje na věc, o kterou nejde.
- **Jak poznat:** Porovnej dva předměty v záběru: stejný směr, úměrná délka.
- **Jak opravit:** Zkrať, změkči, sjednoť zdroj světla.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### FYZ-04 Stavba vyrůstá z terénu · tvrdé
- **Co hlídat:** Pata domu, hradu nebo kostela je zakrytá skálou, zdí či stromy a nepřečnívá.
- **Proč:** Jinak je jen položená na kopci.
- **Jak poznat:** Výřez paty stavby ve všech scénách, kde se kulisa objevuje.
- **Jak opravit:** Dokresli podloží, uprav obrys kopce.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### FYZ-05 Měřítko a rozmístění · tvrdé
- **Co hlídat:** Postava projde dveřmi, židle stojí za stolem, světlo dopadá tam, kam může.
- **Proč:** Špatné rozmístění nejde pojmenovat, ale ruší.
- **Jak poznat:** Porovnej postavu s dveřmi, oknem, stolem a zvířetem.
- **Jak opravit:** Uprav měřítko kulisy, ne jen jednoho záběru.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### FYZ-06 Pohyb má příčinu · tvrdé
- **Co hlídat:** Věci se nehýbou, nepadají a nerozsvěcují samy.
- **Proč:** Bezdůvodný pohyb působí jako efekt z prezentace.
- **Jak poznat:** U každého pohybu řekni, co ho způsobilo.
- **Jak opravit:** Dej mu příčinu (vítr, ruka, náraz), nebo ho zastav.
- **Hlídá:** Animátor, Kontrola filmu

### FYZ-07 Tvar se mění jen pod nástrojem · tvrdé
- **Co hlídat:** Železo se ohne, dřevo rozštípne a hlína promáčkne jen ve snímcích, kdy se jich nástroj dotýká, a ve směru, kterým tlačí.
- **Proč:** Železo se mezi ranami ohýbalo samo. Kdo to viděl, přestal věřit celé práci.
- **Jak poznat:** Snímek před dotykem, při něm a po něm. Mezi ranami se tvar nemění; jinak se smí jen otočit v kleštích nebo v ruce.
- **Jak opravit:** Ke každé ráně zapiš předem: kam dopadne, kterým směrem tlačí, jaký tvar je před ní a po ní. Změnu veď 3–4 snímky od dopadu a čelo nástroje jede s ní (`strikeAim`, `press`).
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### FYZ-08 Drobná věc odpovídá prstu · tvrdé
- **Co hlídat:** Prsten, hřebík, mince nebo klíč mají k ruce stejný poměr ve všech záběrech.
- **Proč:** Věc zvětšená kvůli čitelnosti vypadala vedle ruky jako hračka. V každém záběru zvlášť přitom působila dobře.
- **Jak poznat:** Změř šířku věci a bříška prstu v bodech. Prsten je asi tak široký jako prst, který jím projde. Porovnej první a poslední záběr.
- **Jak opravit:** Velikost urči podle ruky dřív, než se kreslí detail. Bez ruky v záběru smí být věc nejvýš asi 1,5× větší a cestou k ruce se nenápadně zmenší.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

## DOB – Dobové reálie

### DOB-01 Vlajky, uniformy a znaky ověřit před kreslením · tvrdé
- **Co hlídat:** Podoba platná v daném roce a pro danou stranu, ze dvou nezávislých zdrojů.
- **Proč:** Chyba je na očích a dříve napsané pravidlo může být také špatně.
- **Jak poznat:** List reálií: předmět, rok, zdroj, potvrzeno. Příklad: korunové mince přišly v Rakousku-Uhersku až roku 1892, do té doby se platí zlatými a krejcary.
- **Jak opravit:** Oprav všude včetně pozadí. Co zdroje neřeknou, přiznej jako volbu.
- **Hlídá:** Historik, Kontrola filmu

### DOB-02 Symbol se nesmí splést · tvrdé
- **Co hlídat:** I historicky správný znak musí dnešní divák přečíst správně.
- **Proč:** Starý znak se dnes může podobat něčemu jinému nebo mezitím dostat jiný význam.
- **Jak poznat:** Ukaž snímek bez zvuku a zeptej se, co znamená.
- **Jak opravit:** Přidej jednoznačný doprovodný znak, nápis nebo děj.
- **Hlídá:** Historik, Režisér a výtvarník, Kontrola filmu

### DOB-03 Věci podle letopočtu · tvrdé
- **Co hlídat:** Domy, stroje, oděv, písmo a nápisy existovaly v uvedeném roce.
- **Proč:** Dobu divák čte hlavně z obrazu.
- **Jak poznat:** Letopočet záběru × rok vzniku každé výrazné věci.
- **Jak opravit:** Vyměň, nebo zakryj. V jednom záběru přes více let měň věci postupně.
- **Hlídá:** Historik, Kontrola filmu

### DOB-04 Dobová karta pro každou scénu · tvrdé
- **Co hlídat:** Před psaním: práce, jídlo, oděv, zvuky, ceny, počasí, události v kraji, se zdrojem. Karta vstupuje do textu, dialogu, obrazu i zvuku.
- **Proč:** Kontext je to, co z údaje udělá život; jen v obraze nestačí.
- **Jak poznat:** Ke každé scéně existuje karta a je vidět, co se z ní použilo.
- **Jak opravit:** Dohledej obecné údaje o době a kraji. Jména a údaje rodiny do vyhledávání nedávej.
- **Hlídá:** Historik, Scenárista, Zvukař, Dramaturg

### DOB-05 Kontext není důkaz o člověku · tvrdé
- **Co hlídat:** Co se dělo v zemi, nevydávat za příčinu rozhodnutí předka ani za jeho vlastní zážitek.
- **Proč:** Tak vznikají rodinné legendy.
- **Jak poznat:** Hledej „proto“, „kvůli“, „zažil“ u dobových událostí a ověř je v datech.
- **Jak opravit:** Polož obě věty vedle sebe bez „proto“; u cesty celé jednotky řekni, že jde o jednotku.
- **Hlídá:** Scenárista, Historik, Dramaturg

## KAM – Kamera

### KAM-01 Kamera nestojí bez důvodu · tvrdé, mez se ladí
- **Co hlídat:** Aspoň pomalý pohyb kamery nebo život v obraze. Bez obojího nejvýš asi 4 vteřiny.
- **Proč:** Nehybný obraz se čte jako obrázek v prezentaci.
- **Jak poznat:** Rozdíl sousedních snímků po vteřinách; úseky blízko nuly vypiš.
- **Jak opravit:** Natáhni nájezd na celou délku záběru, přidej kouř nebo světlo. Vědomé zastavení na 1–2 s je výjimka zapsaná v režijní knize.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### KAM-02 Plynulá rychlost · tvrdé
- **Co hlídat:** Kamera se nerozjíždí a nezastavuje skokem, nemění směr tam a zpět.
- **Proč:** Škubnutí připomene počítač.
- **Jak poznat:** Zastavení a škubnutí najde `npm run skoky`, směr a plynulost ukáže arch po 5–10 snímcích. Podle souřadnic kamery v kódu orientačně nejvýš 35 bodů na snímek při šířce 1920.
- **Jak opravit:** Jedna hladká křivka přes celý záběr i šev.
- **Hlídá:** Animátor, Kontrola filmu

### KAM-03 Obraz sedí na slovo · tvrdé
- **Co hlídat:** Co vypravěč jmenuje, je v tu chvíli vidět; nástup do půl vteřiny od slova.
- **Proč:** Předčasný obraz prozradí pointu, pozdní zmate.
- **Jak poznat:** Kotvy na slova a snímek v čase každého klíčového slova.
- **Jak opravit:** Posuň kotvu, ne pevnou vteřinu. Po novém hlasu zkontroluj znovu.
- **Hlídá:** Animátor, Kontrola filmu

### KAM-04 Prostor se ukáže a kamera jde za dějem · tvrdé
- **Co hlídat:** V interiéru se kamera pohybuje k tomu, o čem se mluví; celek slouží jen k zasazení.
- **Proč:** Jinak se deset řádků textu odehraje nad jedním obrazem.
- **Jak poznat:** Jedno místo déle než asi 12 s bez nové akce = nález.
- **Jak opravit:** Rozděl záběr na celek, detail a návrat, nebo zkrať text.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

## PRE – Přechody

### PRE-01 Žádné probliknutí · tvrdé
- **Co hlídat:** Přechod nejde přes prázdnou bílou, krémovou nebo černou plochu a barva se nepřepíná skokem.
- **Proč:** I třetina vteřiny prázdna vypadá jako porucha.
- **Jak poznat:** Každý šev i střih uvnitř scény po 0,1–0,2 s; rozdíly všech sousedních snímků po každém renderu.
- **Jak opravit:** Nech stále viditelný obrys, prodluž prolnutí asi na vteřinu, nebo veď kameru za předmět.
- **Hlídá:** Animátor, Kontrola filmu

### PRE-02 Jeden souvislý pohyb · tvrdé
- **Co hlídat:** Přes šev pokračuje stejný směr. Ne nahoru a hned dolů, ne zastavit a znovu rozjet.
- **Proč:** Dvojí pohyb prozradí slepené scény.
- **Jak poznat:** Arch švu z `npm run balicek` (vteřina před a po) a souřadnice kamery na konci a začátku obou scén: pokračuje směr i rychlost?
- **Jak opravit:** Navrhni přechod jako jeden záběr se společnou oblohou, světlem nebo předmětem.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### PRE-03 Co se objeví, nezmizí a nevrátí se · tvrdé
- **Co hlídat:** Jména, světla, postavy a předměty mají jednu nepřerušenou dráhu.
- **Proč:** Zmizení a nový přílet působí jako dvě různé věci.
- **Jak poznat:** Sleduj jeden prvek snímek po snímku přes střih.
- **Jak opravit:** Přenes prvek s kamerou a jeho cestu ukonči na smysluplném místě.
- **Hlídá:** Animátor, Kontrola filmu

### PRE-04 Motiv se skutečně promění · tvrdé
- **Co hlídat:** Poslední obraz scény se stane prvním obrazem další: tvarem, světlem nebo pohybem.
- **Proč:** Dva obrazy položené přes sebe nejsou přechod.
- **Jak poznat:** Poslední a první snímek vedle sebe (`svy-*.jpg` z `npm run balicek`); pojmenuj, co je spojuje.
- **Jak opravit:** Najdi společný předmět nebo polohu světla. Není-li, poctivé krátké prolnutí je lepší než násilná proměna.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### PRE-05 Šev porovnat snímek na snímek · tvrdé
- **Co hlídat:** Mraky, kouř, měsíc, stromy a tón navazují.
- **Proč:** Oko pozná poskočený mrak.
- **Jak poznat:** `npm run balicek` odečte poslední a první snímek každého švu a označí velký rozdíl. Záměrný střih je v pořádku.
- **Jak opravit:** Předej čas, polohu kamery a barvu další scéně.
- **Hlídá:** Animátor, Kontrola filmu

### PRE-06 Žádné efekty z prezentace · tvrdé
- **Co hlídat:** Nic nevyskakuje, nepřilétá, nepadá na místo a nelistuje jako snímky.
- **Proč:** Nejvíc to ubírá dojem filmu.
- **Jak poznat:** Najdi prvky, které přišly odjinud než z děje.
- **Jak opravit:** Nech je vyrůst z prostoru, světla nebo pohybu kamery.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### PRE-07 Trik se neopakuje · tvrdé
- **Co hlídat:** Stejný druh přechodu nejde dvakrát po sobě.
- **Proč:** Podruhé už divák vidí trik.
- **Jak poznat:** Seznam přechodů celého filmu v jednom sloupci.
- **Jak opravit:** Vystřídej jízdu, předmět, světlo a obyčejné prolnutí.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

## TEM – Tempo a ticho

### TEM-01 Pauza jen s dějem · tvrdé, mez se ladí
- **Co hlídat:** Mezera v řeči nad 1,8 s obstojí, jen když se v ní něco stane. Prosté doznění stačí 1–1,5 s; nad 3 s jen pár míst ve filmu.
- **Proč:** Dlouhé promlky byly nejčastější výtka při sledování celku.
- **Jak poznat:** Vypiš všechny mezery nad 1,8 s a u každé, co se v ní děje.
- **Jak opravit:** Zkrať, nebo přidej čin srozumitelný beze slov. Dvě dlouhá ticha po sobě zruš.
- **Hlídá:** Scenárista, Dramaturg, Zvukař, Kontrola filmu

### TEM-02 Šev bez prostoje · tvrdé, mez se ladí
- **Co hlídat:** Od posledního slova k prvnímu slovu další scény nejvýš asi 4 s.
- **Proč:** Na švech se pozornost ztrácí nejsnáz.
- **Jak poznat:** Změř časy slov přes každý šev.
- **Jak opravit:** Zkrať doznění, začni mluvit už do přechodu.
- **Hlídá:** Zvukař, Režisér a výtvarník, Kontrola filmu

### TEM-03 Dlouhý záběr zkrátit, nebo naplnit · tvrdé
- **Co hlídat:** Když se odebere efekt, musí se zkrátit i čas, který vyplňoval.
- **Proč:** Zbylý prázdný celek je delší než předtím.
- **Jak poznat:** Po každém škrtu změř délku záběru a počet nových událostí.
- **Jak opravit:** Zkrať, nebo nech motiv plynule pokračovat. Nepřidávej nesouvisející ozdobu.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### TEM-04 Smutné místo nenatahovat · tvrdé
- **Co hlídat:** Detail bolesti asi 4 s a krátké ticho po něm.
- **Proč:** Po splnění účinku se dojetí mění v nátlak.
- **Jak poznat:** Změř délku detailu a pauzy; porovnej s ostatními.
- **Jak opravit:** Zkrať na jeden jasný okamžik a pokračuj dalším dějem.
- **Hlídá:** Scenárista, Dramaturg, Režisér a výtvarník

### TEM-05 Nápřah krátce · tvrdé, mez se ladí
- **Co hlídat:** Ruka před činem, razítko nad papírem, dotek dvou rukou: váhání nejvýš asi vteřinu.
- **Proč:** Děj má téct; dlouhé váhání je vidět jako zpomalení.
- **Jak poznat:** Změř od začátku gesta k dotyku.
- **Jak opravit:** Zkrať nápřah a držení po činu, samotný čin nezrychluj do škubnutí.
- **Hlídá:** Animátor, Režisér a výtvarník, Kontrola filmu

### TEM-06 Metafora nesmí zdržovat · tvrdé
- **Co hlídat:** Ozdobná proměna má jasný význam, každá fáze přináší novinku a prázdno trvá nejvýš 1,5 s.
- **Proč:** Pomalá metafora působí na sílu.
- **Jak poznat:** Rozděl ji na fáze a u každé napiš, co je nového.
- **Jak opravit:** Vypusť fázi, zrychli, nebo celou metaforu škrtni.
- **Hlídá:** Dramaturg, Animátor

### TEM-07 Texty odcházejí důstojně, děj svižně · tvrdé
- **Co hlídat:** Hlavní název bledne asi 3 s; rychlé výjevy na začátku se měkce prolnou.
- **Proč:** Useknutý název i zběsilé střídání vypadají jako chyba.
- **Jak poznat:** Změř dobu blednutí a délku prolnutí.
- **Jak opravit:** Prodluž přechod, ne celý záběr.
- **Hlídá:** Animátor, Kontrola filmu

### TEM-08 Tempo a akčnost · vkus
- **Co hlídat:** Klidné vyprávění, nebo svižný film? Kolik ticha uživatel snese?
- **Proč:** Meze pauz, délky záběrů a střihu vznikly podle vkusu jednoho člověka.
- **Jak poznat:** Zeptej se na stupnici 1–5 a ověř na vzorové scéně.
- **Jak opravit:** Podle odpovědi posuň výchozí meze TEM a KAM. Srozumitelnost a plynulost zůstává.
- **Hlídá:** Producent, Režisér a výtvarník, Porota

### TEM-09 Délka filmu · vkus
- **Co hlídat:** Délka není cíl. Film smí být dlouhý, dokud drží pozornost, a krátký film může mít hluché místo.
- **Proč:** Pevná stopáž vede k natahování i k násilnému krácení.
- **Jak poznat:** Zeptej se na příležitost: oslava, večer u televize, zpráva v telefonu.
- **Jak opravit:** Začni krátkým filmem a rozšiř ho, jen když drží. Krať podle křivky pozornosti.
- **Hlídá:** Producent, Dramaturg, Porota

### TEM-10 První vteřina není černá · tvrdé
- **Co hlídat:** V prvních třech desetinách vteřiny je na co se dívat, a něco je i slyšet.
- **Proč:** Vteřina tmy na začátku vypadá doma na televizi jako porucha a na telefonu film prohraje hned.
- **Jak poznat:** `npm run skoky -- <video>` ohlásí černý začátek. Pak se podívej na první snímek: dá se poznat, že film běží?
- **Jak opravit:** I noc má od prvního snímku světlo: uhlíky, okno, lem kovadliny. Tma může zhoustnout později. První zvuk ať přijde s prvním obrazem.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

## HUD – Hudba

### HUD-01 Jaká hudba · vkus
- **Co hlídat:** Žánr, známá, nebo neznámá skladba, nástroje, kde má být ticho.
- **Proč:** Hudba určí náladu dřív než první věta.
- **Jak poznat:** Zeptej se na jednu skladbu, která sedí, a jednu, kterou nechce.
- **Jak opravit:** Navrhni dvě až tři možnosti na vzorové scéně. Kdo nechce vybírat, svěří to zvukaři.
- **Hlídá:** Producent, Zvukař

### HUD-02 Licence a zdroj předem · tvrdé
- **Co hlídat:** Každá skladba i nahrávka má autora, interpreta, licenci a odkaz. Volné dílo ještě neznamená volnou nahrávku.
- **Proč:** Bez toho se film nedá ukázat dál.
- **Jak poznat:** Soupis zdrojů odpovídá souborům ve filmu.
- **Jak opravit:** Bez jasné licence nepoužít. Stahovat až po souhlasu se seznamem; výběr uživatel smí svěřit zvukaři.
- **Hlídá:** Zvukař, Producent, Kontrola filmu

### HUD-03 Hudba nepumpuje · tvrdé
- **Co hlídat:** Pod vyprávěním zůstává v klidné hladině, nezvedá se v každé mezeře mezi větami.
- **Proč:** Kolísání nahoru a dolů ruší víc než hlasitá hudba.
- **Jak poznat:** Obálka hudby bez hlasu: změna o víc než 6 dB do 3 s tam a zpět = nález.
- **Jak opravit:** Jeden dlouhý oblouk přes celou promluvu, změny jen na předělech.
- **Hlídá:** Zvukař, Kontrola filmu

### HUD-04 Hudba přes šev plyne · tvrdé
- **Co hlídat:** Nová skladba nastupuje pod doznívající starou, asi 2–4 s, na konci fráze.
- **Proč:** Useknutí a nový začátek rozdělí film na díly.
- **Jak poznat:** `npm run zvuk -- out/film/film.mp4` vypíše hlasitost 5 s před každým švem a po něm; označený šev = k poslechu.
- **Jak opravit:** Překryj, nebo nech skladbu pokračovat přesně tam, kde skončila.
- **Hlídá:** Zvukař, Kontrola filmu

### HUD-05 Vstup musí mít čas · tvrdé
- **Co hlídat:** Téma, které se ozve, zní aspoň 15–20 s a skončí na konci fráze.
- **Proč:** Krátké zahlášení z ticha vypadá jako omyl.
- **Jak poznat:** Délka každého samostatného úseku hudby.
- **Jak opravit:** Začni dřív pod předchozí scénou, prodluž, nebo hudbu vynech.
- **Hlídá:** Zvukař, Kontrola filmu

### HUD-06 Hlas má přednost, hudba je slyšet · tvrdé
- **Co hlídat:** Hlas aspoň o 12 dB nad hudbou; po hlasu hudba nezmizí a nekončí useknutě.
- **Proč:** Nerozumět vypravěči je horší než slabá hudba.
- **Jak poznat:** Změř hlas a hudbu zvlášť, i v součtu do jednoho kanálu kvůli telefonu.
- **Jak opravit:** Ztiš celý úsek plynule, srovnej tiché nahrávky předem.
- **Hlídá:** Zvukař, Kontrola filmu

### HUD-07 Hudba sleduje stavbu filmu · tvrdé
- **Co hlídat:** Kapitoly mají vlastní hudbu, hlavní motiv se vrací na důležitých místech a závěr jednou plynule graduje.
- **Proč:** Hudba pomáhá poznat kapitolu i vrchol.
- **Jak poznat:** Plán scéna × skladba × motiv. V závěru jediná stoupající obálka.
- **Jak opravit:** Přesuň motiv k významným místům, odstraň náhodné návraty.
- **Hlídá:** Zvukař, Režisér a výtvarník, Kontrola filmu

### HUD-08 Měření není poslech · tvrdé
- **Co hlídat:** Claude zvuk neslyší. Vždy říct, co je jen změřené, a dát seznam míst k poslechu.
- **Proč:** Čísla nepoznají šum pásky ani špatnou náladu.
- **Jak poznat:** Ve zprávě je „změřeno / poslechl uživatel / neověřeno“.
- **Jak opravit:** Pošli časy k poslechu na sluchátka i televizi. Nepiš „zní dobře“.
- **Hlídá:** Zvukař, Producent

## RUC – Ruchy

### RUC-01 Jen skutečné nahrávky · tvrdé
- **Co hlídat:** Ruchy se nevyrábějí uměle.
- **Proč:** Syntetický zvuk zní divně, i když obraz je pěkný.
- **Jak poznat:** U každého souboru je zdroj nahrávky.
- **Jak opravit:** Vyměň za skutečnou nahrávku, nebo nech jen hudbu.
- **Hlídá:** Zvukař, Kontrola filmu

### RUC-02 Ruch nešumí · tvrdé
- **Co hlídat:** Nahrávka přírody nebo místnosti nemá stálý syčivý podklad.
- **Proč:** Šum pod hlasem unavuje a zní jako vada filmu.
- **Jak poznat:** `npm run zvuk -- <nahrávka>`: podklad a podíl 2–8 kHz; potom poslech.
- **Jak opravit:** Vyměň nahrávku. Silné odšumění ji většinou zničí.
- **Hlídá:** Zvukař, Kontrola filmu

### RUC-03 Zvuk odpovídá obrazu · tvrdé
- **Co hlídat:** Kohoutek nezní jako vodopád, vítr nezní jako šum pásky. V podkresu nejsou rány, kroky ani hlasy, které divák nevidí. Každý úder, krok a nástroj má v obraze svůj děj; zvuk jako symbol nebo vzpomínka je tak v plánu označený.
- **Proč:** Špatné měřítko zvuku zničí věrohodnost.
- **Jak poznat:** Poslechni ruch bez obrazu: poznáš ho? Pak s obrazem: sedí velikost a vzdálenost? Podkres změř celý: nahrávka „klidné dílny“ mívá v půlce cizí údery.
- **Jak opravit:** Vyber bližší nebo menší zdroj, ztiš, nebo vypusť. Z podkresu vezmi jen čistý úsek (`startSeconds`).
- **Hlídá:** Scenárista, Režisér a výtvarník, Zvukař, Kontrola filmu

### RUC-04 Doba a práce jsou slyšet · tvrdé
- **Co hlídat:** Decentní dobové zvuky pod hudbou: orba, kovadlina, kroky, vzdálená válka.
- **Proč:** Zvuk zasadí scénu rychleji než popisek.
- **Jak poznat:** V každé scéně aspoň jeden motivovaný ruch, slyšitelný ve výsledku. Zkontroluj ticho na začátku souboru.
- **Jak opravit:** Posuň začátek, uprav hladinu. Jeden hlavní ruch na záběr stačí.
- **Hlídá:** Zvukař, Historik, Kontrola filmu

### RUC-05 Ticho není výpadek · tvrdé
- **Co hlídat:** Pod vědomým tichem zůstává klid místnosti, asi −42 až −50 dB. Úplná nula jen v poslední vteřině.
- **Proč:** Nula zní jako porucha televize.
- **Jak poznat:** `npm run zvuk` vypíše úseky digitální nuly od 0,3 s; poslední vteřinu vynechá sám.
- **Jak opravit:** Přidej tichý prostor scény a měkké náběhy.
- **Hlídá:** Zvukař, Kontrola filmu

### RUC-06 Žádná lupnutí · tvrdé
- **Co hlídat:** Na hranách souborů, švech a ve výsledném zvuku nejsou ojedinělé výpadky.
- **Proč:** Jedno lupnutí v tichu slyší každý.
- **Jak poznat:** Po každém renderu projeď zvuk měřením; ruch přes šev musí pokračovat od správného místa.
- **Jak opravit:** Oprav zvukovou stopu a znovu spoj s obrazem.
- **Hlídá:** Zvukař, Kontrola filmu

### RUC-07 Opakovaný zvuk střídá nahrávky · tvrdé
- **Co hlídat:** Kladivo, kroky nebo cep mají aspoň tři různé nahrávky a různou sílu podle toho, jak silná je rána v obraze.
- **Proč:** Stejný úder pořád dokola zní jako stroj.
- **Jak poznat:** `npm run check` hlásí údery s jedinou nahrávkou. Potom poslech.
- **Jak opravit:** Nahrávky vypiš do `stridat`, sílu jednotlivých ran do `props.udery` (`hlasitost`). Časy nikdy neopisuj podruhé do zvuku.
- **Hlídá:** Zvukař, Kontrola filmu

## TIT – Titulky a text v obraze

### TIT-01 Přepis vyprávění není součást obrazu · tvrdé
- **Co hlídat:** Celé věty dole jen dočasně, než je hlas; pak je vypnout. Popisky jmen a míst zůstávají.
- **Proč:** Čtení odvádí oči od obrazu.
- **Jak poznat:** Film bez titulků dává smysl.
- **Jak opravit:** Drž přepis na jednom přepínači. Pro nedoslýchavé nabídni titulky jako samostatný soubor.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### TIT-02 Název jedním písmem · tvrdé
- **Co hlídat:** Všechny části názvu mají stejné písmo a odpovídající váhu.
- **Proč:** Slabší druhý řádek zanikne.
- **Jak poznat:** Přečti název z náhledu velikosti telefonu.
- **Jak opravit:** Sjednoť písmo, velikost a barvu.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### TIT-03 Čeština v písmu · tvrdé
- **Co hlídat:** Háčky a čárky sedí a nepřekrývají řádek nad sebou.
- **Proč:** Rozbitá diakritika vypadá nedbale právě u jmen.
- **Jak poznat:** Výřez dvojic jako „ář“, „Šť“, „ůž“ v plném rozlišení.
- **Jak opravit:** Zvol písmo s českou sadou, případně jiné pro jména.
- **Hlídá:** Animátor, Kontrola filmu

### TIT-04 Popisek se stihne přečíst a nepřekáží · tvrdé
- **Co hlídat:** Jméno aspoň 3 s, nic nepřes obličej, ruce, jiný text ani místo, kde se právě něco děje.
- **Proč:** Popisek je opora, ne překážka.
- **Jak poznat:** Změř dobu plné viditelnosti. Projdi snímky po celou dobu popisku: nevjede do něj nástroj, ruka nebo kamera?
- **Jak opravit:** Volný kout a čas popisku urči už v režijní knize. Posuň, ztmav podklad, nebo zkrať obsah na jméno a vztah.
- **Hlídá:** Režisér a výtvarník, Animátor, Kontrola filmu

### TIT-05 Vepisování jen když je krásné · tvrdé, mez se ladí
- **Co hlídat:** Animované psaní brkem a podobné ozdoby jen v kvalitě zbytku filmu.
- **Proč:** Nepovedené psaní vypadá hůř než prostý nápis.
- **Jak poznat:** Porovnej se vzorovou scénou při plném rozlišení.
- **Jak opravit:** Nahraď klidným vynořením textu.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

## ZAV – Závěr

### ZAV-01 Jeden závěr v jednom pohybu · tvrdé
- **Co hlídat:** Poslední věta, čísla, prameny a název tvoří jeden plynulý celek.
- **Proč:** Několik konců za sebou unaví a snímky textu připomenou prezentaci.
- **Jak poznat:** Pusť konec člověku, který film nezná: kolikrát si myslel, že je konec?
- **Jak opravit:** Spoj výčty, veď je jedním prostorem nebo pohybem kamery.
- **Hlídá:** Scenárista, Režisér a výtvarník, Dramaturg

### ZAV-02 Čísla spolu a se slovem „zatím“ · tvrdé
- **Co hlídat:** Na konci několik údajů po sobě (předci, zápisy, místa, roky) a jasně, že se hledá dál.
- **Proč:** Rodina uvidí rozsah práce a rodokmen není uzavřený.
- **Jak poznat:** Čísla přepočítej z aktuálních dat; kdo je ve stromu dvakrát, počítá se jednou.
- **Jak opravit:** Načítej je z exportu, ne ručně.
- **Hlídá:** Historik, Režisér a výtvarník, Kontrola filmu

### ZAV-03 Titulky svižně · tvrdé, mez se ladí
- **Co hlídat:** Prameny a uvedení autorů jsou čitelné, ale radši o kousek kratší.
- **Proč:** Po emoci už pozornost rychle klesá.
- **Jak poznat:** Změř dobu od poslední věty po konec a rychlost posunu.
- **Jak opravit:** Zkrať mezery, neubírej povinné zdroje a licence.
- **Hlídá:** Režisér a výtvarník, Kontrola filmu

### ZAV-04 Příběh zůstává otevřený · tvrdé
- **Co hlídat:** Naznačit, že budou psát i další, bez konkrétních plánů žijících lidí.
- **Proč:** Závěr patří i těm, kdo teprve přijdou; plány jsou soukromé.
- **Jak poznat:** Hledej v závěru jméno žijícího člověka nebo narážku na to, co se chystá.
- **Jak opravit:** Nech prázdné místo v obraze a obecnou větu.
- **Hlídá:** Dramaturg, Scenárista

## SPO – Spolupráce s uživatelem

### SPO-01 Očekávání zapsat na začátku · tvrdé
- **Co hlídat:** Pro koho, nálada, hudba, akčnost, délka, hlas, rody, co nesmí zaznít, strop útraty.
- **Proč:** Bez zadání se vkus zjišťuje drahým předěláváním.
- **Jak poznat:** Zadání má vyplněné všechny oddíly podle `ocekavani.md`.
- **Jak opravit:** Polož je ve čtyřech krátkých kolech a nabídni rozumnou výchozí volbu.
- **Hlídá:** Producent, Kontrola filmu

### SPO-02 Domluvená míra samostatnosti · tvrdé, mez se ladí
- **Co hlídat:** Které kroky schvaluje uživatel a co smí Claude rozhodnout sám.
- **Proč:** Někdo chce vidět každou větu, někdo ráno hotový výsledek.
- **Jak poznat:** V zadání je zapsáno: text, hudba, stahování, útrata, commit.
- **Jak opravit:** Výchozí stav: námět, vzorová scéna, text a hrubý střih schvaluje uživatel. Text, hrubý střih a zhlédnutí může svěřit; pak je posoudí dramaturg nebo kontrola a uživatel dostane seznam staré → nové. **Vždy** schvaluje námět, vzorovou scénu, nová fakta, citlivá místa, útratu, stahování a zveřejnění. Souhlas s textem není souhlas se zveřejněním.
- **Hlídá:** Producent, Kontrola filmu

### SPO-03 Připomínka je pravidlo pro celý film · tvrdé
- **Co hlídat:** Každou výtku převést na obecné pravidlo, najít stejná místa všude a uložit ji tomu, kdo ji hlídá.
- **Proč:** Uživatel nemá stejnou chybu hlásit dvakrát.
- **Jak poznat:** Připomínka → pravidlo → seznam všech výskytů → stav.
- **Jak opravit:** Oprav zdroj ve společné kulise nebo nastavení. Rodinná rozhodnutí ukládej do projektu, ne do skillu.
- **Hlídá:** Producent, Kontrola filmu

### SPO-04 Kontrola před každým odevzdáním · tvrdé
- **Co hlídat:** Nejdřív měření, potom nezávislá kontrola, opravy a nová kontrola změněných míst.
- **Proč:** Drobnosti má najít štáb, ne rodina.
- **Jak poznat:** Zpráva kontroly je novější než poslední změna.
- **Jak opravit:** Kritické a důležité nálezy oprav. Drobná úprava (slovo, popisek, hlasitost) stačí se skripty a pohledem producenta, agent ji zkontroluje s další dávkou; uživateli řekni „agent to ještě neviděl“. Pro soukromí, fakta a nový záběr tahle úleva neplatí.
- **Hlídá:** Kontrola filmu, Producent

### SPO-05 Porota je nezávislá a konstruktivní · tvrdé
- **Co hlídat:** Několik kritiků s různou profesí, bez znalosti záměru, dává známku s důkazem a říká, co přesně by ji zvedlo.
- **Proč:** Vlastní štáb přestane vidět chyby a pouhá známka nepomůže.
- **Jak poznat:** U každé výtky čas, důvod, náprava, cena a riziko. Zapsané je, že jde o AI a co neviděla nebo neslyšela.
- **Jak opravit:** Vyber změny s největším přínosem, ostatní odmítni s důvodem a nech rozhodnout uživatele.
- **Hlídá:** Porota, Producent

### SPO-06 Film posuzovat jako celek · tvrdé
- **Co hlídat:** Po opravách jednotlivostí pustit všechno od začátku do konce.
- **Proč:** Dobrá oprava může rozbít rytmus nebo sousední scénu.
- **Jak poznat:** Celý film v náhledu, křivka pozornosti a kontrola švů.
- **Jak opravit:** Nejdřív oprav stavbu, potom drobnosti.
- **Hlídá:** Dramaturg, Kontrola filmu, Porota, Producent

### SPO-07 Stejná kvalita staré i nové scény · tvrdé
- **Co hlídat:** Doplněná scéna projde stejným štábem jako původní.
- **Proč:** Záplata je vidět.
- **Jak poznat:** Nový záběr vedle nejlepšího starého.
- **Jak opravit:** Nezkracuj postup u malé změny; zmenši rozsah.
- **Hlídá:** Producent, Kontrola filmu

### SPO-08 Co funguje, nechat být · tvrdé
- **Co hlídat:** Pochvalu zapsat stejně jako výtku a schválené místo při opravách chránit.
- **Proč:** Vylepšování umí zničit to nejlepší.
- **Jak poznat:** Seznam silných míst; po změně porovnej snímky.
- **Jak opravit:** Zásah do schváleného nejdřív ukaž stranou.
- **Hlídá:** Producent, Režisér a výtvarník, Kontrola filmu

### SPO-09 Doplnit fakta bez nového filmu · tvrdé
- **Co hlídat:** Texty, délky, data a kresby jsou oddělené, takže nový fakt předělá jen dotčené scény.
- **Proč:** Rodokmen se bude rozrůstat i po premiéře.
- **Jak poznat:** Zkus změnit jeden údaj: kolik souborů a scén se dotklo?
- **Jak opravit:** Data z exportu, texty na jednom místě, animace na slova.
- **Hlídá:** Producent, Animátor, Kontrola filmu

### SPO-10 Jasné předání · tvrdé
- **Co hlídat:** Kde je soubor, co je nové, co je nejisté a co má uživatel udělat; příkaz přesně celý.
- **Proč:** Uživatel nemusí být programátor a může být jen na telefonu.
- **Jak poznat:** Pochopí zprávu člověk, který nečetl předchozí?
- **Jak opravit:** Krátce, s celou cestou nebo poslaným souborem. Verzi pro telefon jen když je potřeba.
- **Hlídá:** Producent, Kontrola filmu

### SPO-11 Ukládat stav a poznatky · tvrdé
- **Co hlídat:** Po dokončeném kroku zapsat stav, rozhodnutí a poučení, aby šlo skončit a pokračovat jindy.
- **Proč:** Dlouhá konverzace je drahá a její obsah se ztratí.
- **Jak poznat:** Nová konverzace umí pokračovat jen ze souborů.
- **Jak opravit:** Aktualizuj stav a pravidla; commit jen na přání.
- **Hlídá:** Producent, Kontrola filmu

### SPO-12 Cena a výkon otevřeně · tvrdé
- **Co hlídat:** Průběžně říkat spotřebu, odhad ceny a co počítá počítač uživatele.
- **Proč:** Film může stát tisíce a render vytížit počítač na hodiny.
- **Jak poznat:** Zadání má strop a poslední změřenou spotřebu.
- **Jak opravit:** Vyzkoušej grafickou kartu, renderuj po kusech, před stropem zastav. Úsporu neslibuj bez měření.
- **Hlídá:** Producent, Animátor, Kontrola filmu

### SPO-13 Oddělené projekty · tvrdé
- **Co hlídat:** Rodokmen, film a případná ukázka pro ostatní mají vlastní složky; film rodiny se nezveřejňuje.
- **Proč:** Smíchání ohrozí data i soukromí.
- **Jak poznat:** Kontrola cest a obsahu před každým uložením.
- **Jak opravit:** Do veřejného přenes jen obecný postup a vymyšlený příklad.
- **Hlídá:** Producent, Kontrola filmu

### SPO-14 Vést, nečekat · tvrdé
- **Co hlídat:** Každý krok končí krátkou zprávou o čtyřech věcech: kde jsme, co je hotové, co navrhuji dál a proč.
- **Proč:** Kdo dělá film poprvé, neví, na co se má zeptat.
- **Jak poznat:** Přečti svou poslední zprávu. Ví z ní uživatel, co má teď udělat? Ne = nález.
- **Jak opravit:** Doplň jeden konkrétní další krok s doporučením, ne seznam možností.
- **Hlídá:** Producent, Kontrola filmu

### SPO-15 Změna směru stejnou cestou · tvrdé
- **Co hlídat:** Nové přání (upoutávka, jiný hlas, další osoba, kratší film) nejde rovnou do výroby. Pojmenovat, říct dopad i na termín, navrhnout konkrétní nejlevnější cestu, počkat na „ano“, projít stejné brány, vrátit se.
- **Proč:** Co vznikne bokem a narychlo, bývá horší než film kolem a rozbije ho.
- **Jak poznat:** Ve `STAV.md` je zapsaná odložená práce a u nové věci je vidět schválení i kontrola.
- **Jak opravit:** Vrať se do nejdřívější fáze, které se změna týká. Postup a tabulka jsou v `zmena-smeru.md`, výstupy ve `vystupy.md`. Předchozí verzi vrátí `npm run uloz`.
- **Hlídá:** Producent, Kontrola filmu

### SPO-16 První spuštění provede · tvrdé
- **Co hlídat:** Po instalaci uživatele přivítat, vysvětlit, co vznikne, co dodá on, co to stojí a co zůstane doma. Další možnosti nabízet postupně, až dávají smysl.
- **Proč:** Bez vysvětlení nový člověk neví, do čeho jde, a skončí u první chyby.
- **Jak poznat:** Umí uživatel po uvítání říct, co bude první výsledek a co se po něm chce?
- **Jak opravit:** Zkrať na deset vět, technické věci udělej sám, nabídni jeden krok. Texty jsou v `uvitani.md`.
- **Hlídá:** Producent, Kontrola filmu

## Kde se zkušenost cestou změnila
Dřívější postup vypadal rozumně, ale neosvědčil se. Nevracej se k němu.

| Dřív | Teď | Pravidlo |
|---|---|---|
| Po silné větě nechat 2–5 s ticha | Doznění 1–1,5 s; delší pauza jen s dějem | TEM-01, TEM-04 |
| Hudba se po každé větě zvedne | Pod celou promluvou klidná hladina | HUD-03 |
| Obličej vyměnit za zavřenými víčky | Souvislé natočení jedné hlavy | POS-03 |
| Víc malby pomocí filtru | Víc kresby, žádný filtr | STY-03 |
| Zdroj světla zaplaví obraz bílou | Obrys nikdy nezmizí | PRE-01 |
| Hlas zpomalit a snížit dodatečně | Správný model, výchozí rychlost, dobrý zdroj | HLA-02, HLA-03 |
| Vlajku změnit podle dojmu | Nejdřív zdroj, potom srozumitelnost | DOB-01, DOB-02 |
| Postavy jen jako malé siluety | V dálce siluety, hlavní okamžik zblízka | STY-08 |
| Přesná délka filmu předem | Délka podle pozornosti a příležitosti | TEM-09 |

## Otázky vkusu
Na vkus se ptá producent podle `ocekavani.md`; tam jsou otázky, výchozí volby i to, co odpověď ve filmu změní. Tady se nerozhoduje.

## Jak přidat novou připomínku
1. Zapiš, kde se objevila a co přesně vadilo nebo se líbilo.
2. Najdi existující pravidlo. Když je, zpřísni jeho „Jak poznat“, protože kontrola chybu pustila. Když není, založ nové ID na konci oblasti.
3. Pravidlo napiš obecně, bez jmen a míst rodiny. Rozhodnutí rodiny patří do zadání filmu, ne sem.
4. Projdi celý film, vypiš všechny výskyty a oprav společnou příčinu.
5. Přidej ID k roli, která ho bude hlídat.
