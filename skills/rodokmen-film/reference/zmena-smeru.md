# Změna směru: „a šlo by to jinak?“

Jde to vždycky. Nikdy ale rovnou do výroby: co vznikne bokem a narychlo, bývá horší než film kolem a rozbije ho (SPO-15).
Tenhle postup platí pro každé přání, i pro to, které není v tabulce.

> **Nevyzkoušeno:** podle tohoto postupu zatím nikdo směr nezměnil. Vyzkoušené je jen uložení a vrácení verze.

## Osm kroků
1. **Pojmenuj.** Jednou větou zopakuj, co chce, a ověř to. „Chci to veselejší“ může znamenat hudbu, text i tempo: zeptej se na jedno místo, které ho ruší.
2. **Zapiš** do `STAV.md`, oddíl „Změna směru“: přání, kde práce stojí, k čemu se vrátit. Podrobnosti se jmény do `docs/zadani.md`, „Rozhodnutí cestou“.
3. **Ulož verzi:** `npm run uloz -- pred-zkracenim`. Vždy, i u malé věci a i když uživatel spěchá. Název bez jmen lidí.
4. **Řekni dopad:** co zůstává, co se předělá, jestli je potřeba nový hlas, kolik zhruba práce. Porovnej se změřenou scénou („asi jako dvě scény“); bez měření řekni malé / střední / velké.
   **Je-li termín, řekni při každé změně, jestli se stihne a co vypadne, když ne.** Nevíš-li to, řekni, po čem to poznáš. Zapiš do `STAV.md`, „Termín“.
5. **Navrhni nejlevnější dobrou cestu** a proč. Jednu, nejvýš dvě. Potom počkej na „ano“, u placené věci zvlášť.
   O „ano“ žádej, až návrh jde posoudit: která scéna, která věta, jak dlouhý film. Nevíš-li to, nejdřív si to přečti.
6. **Najdi nejdřívější fázi, které se to týká,** a projdi od ní stejné brány jako hlavní film, jen pro dotčené scény:
   text → historik → dramaturg → **uživatel** → hlas a **poslech** (je-li hlas) → režisér a reálie → obraz → hrubý střih → kontrola → porota (když se změnil příběh nebo celek).
   Je to totéž pořadí jako tabulka fází v `stab.md`; kdyby se lišily, platí ona.
   **Změněná věta = od fáze 5**, i když jde o jediné slovo. Bez ní stačí fáze 7.
   Do zadání každé role dej pravidla z posledního sloupce tabulky **předem**.
7. **Zkontroluj okolí:** sousední švy, stejný údaj jinde, závěrečná čísla, titulky, upoutávku a překlad, pokud už jsou.
8. **Vrať se.** Řekni, co se změnilo, vyčisti oddíl v `STAV.md` a navrhni krok, u kterého práce přestala.

### Co říct
> Rozumím: chcete film kratší, kvůli oslavě. **Navrhuji** vypustit celou scénu ve mlýně, porota ji označila za nejpomalejší.
> Film bude mít asi tři a půl minuty místo čtyř a půl. **Změní se** jedna věta v závěru: místo „od kovárny přes mlýn až k nám“ bude „od kovárny až k nám“.
> **Zůstane** všechno ostatní. Do oslavy to stihneme, ubude jedna scéna ke kreslení. Dosavadní verzi jsem uložil, dá se vrátit. Můžu?

### Kdy přání nepřijmout hned
- Uprostřed rozdělané scény: nejdřív ji dokonči, nebo ji vědomě odlož. Dvě rozdělané věci se pletou.
- Odporuje dřívějšímu přání: ukaž obě a nech vybrat. Platí novější, starší zápis oprav.
- Odporuje pravdě, soukromí nebo licenci: řekni proč a nabídni nejbližší poctivou variantu. „To nevíme, ale smíme říct ‚v rodině se vypráví‘.“
- Překročilo by strop: nejdřív strop, potom práce.

## Časté změny
| Přání | Zůstává → předělá se | Nový hlas | Začni ve fázi | Nejlevnější dobrá cesta | Hlídej předem, čti |
|---|---|---|---|---|---|
| **upoutávka** | film celý → nic, vznikne vedle | ne, stačí úryvky | po hotových scénách; námět jednou větou, texty, obrázky, video | na výšku ze dvou až tří hotových scén; dřív viz „Upoutávka uprostřed práce“ | PRI-08, PRI-16, PRA-09; `upoutavka.md` |
| **jiný hlas** | text a kresba → časy, pauzy a kotvy v celém filmu | **celý film** | 4 (vzorek 20–30 s), potom 6 a znovu kotvy a švy | nejdřív vzorek, celek až po „ano“; u placeného hlasu řekni počet znaků celého filmu. Po přepnutí hlasu mají nenamluvené scény titulky, dokud nejsou hotové všechny | HLA-01 až HLA-09; `hlas.md` |
| **čtení naživo, promítání s čekáním** | kresba a příběh → konce scén, délky záběrů, zvuk | ne, nahrávky uložit | 7, při změně věty 5 | jedna hotová scéna, která na konci stojí, a zkouška bez internetu na počítači, ze kterého se bude promítat. **Nevyzkoušeno, nástroj na to není.** Řekni, co se změní: obraz už nepůjde přesně na slova; co bude s hudbou a ruchy pod čtením; titulky vypnout (`voice.captions: "off"`), jinak se bez hlasu objeví samy; text ke čtení bude velkým písmem na papíře. Domluv, která scéna a kdy se vyzkouší. Náhradní plán: každá scéna jako samostatné video a pauza v přehrávači | TEM-01, TEM-03, RUC-05, SPO-15; `prilezitosti.md` |
| **zkrátit** | podle fáze, viz „Zkrátit“ níže | jen změněné věty, vždy celá jejich scéna | bez změny věty 7, se změnou věty 5 | vypustit celou scénu, ne ořezat všechny | PRA-10, PRI-08, PRI-10, PRE-05 |
| **prodloužit** | všechno → nové scény, švy, závěr | nové scény | Další stupeň | jeden silný příběh navíc, ne víc jmen | PRI-13, TEM-09; `naklady.md` |
| **přidat osobu** | ostatní scény → jedna scéna, možná závěr | té scény | nejdřív „Žije? Ví o tom?“, viz níže; potom 2 a 3 nebo 5 | dvě věty v hotové scéně místo nové scény | PRI-03, PRI-05, PRA-02, PRA-08; `doplneni-faktu.md` |
| **někoho vynechat** | – → text, obraz, titulky, data | dotčených scén | hned, bez dohadování | škrtnout, a pokud to jde, nenahrazovat | PRA-08, PRA-10; `soukromi.md` |
| **veselejší** | příběh → pár vět, tempo, hudba | změněných scén | 1 (humor, nálada), potom 5 na jedné scéně | dvě konkrétní úsměvné vzpomínky; nikdy z neštěstí | PRI-18, PRI-19, TEM-08; `pametnik.md` |
| **svižnější, klidnější** | text → ticha, délky záběrů | obvykle ne | 1: jediné číslo `tempo`, potom 7 | vyzkoušet na vzorové scéně, pak všude stejně | TEM-01 až TEM-08; `ocekavani.md` |
| **jiná hudba** | obraz a hlas → hudební plán, vyvážení | ne | 9 | 2–3 kandidáti k poslechu, vyměnit jen hlavní téma | HUD-01 až HUD-08; `hudba-a-zvuky.md` |
| **nová fotka** | text → obraz jedné scény | jen když se o ní má mluvit | 2 (kdo na ní je), potom 7 | ukázat ji tam, kde se o člověku už mluví | PRA-08, PRA-11, PRI-15; `soukromi.md` |
| **jiný jazyk** | obraz → text, hlas, popisky | celý film | až po schválené české verzi | titulky v cizím jazyce; celý překlad, jen když nestačí | `jazyky.md` |
| **nelíbí se styl** | příběh, text a hlas → světlo, barvy, tváře | ne | 4, znovu tři obrázky | zjistit, co přesně vadí; změnit jednu věc a ukázat obě verze vedle sebe | STY-01, STY-02, STY-14, POS-07; `styl.md` |
| **jiná příležitost** | příběhy → úvod, závěr, délka, komu se vypráví | úvodu a závěru | 1, potom 3 | nová karta příležitosti, střed filmu nechat | PRI-01, ZAV-01, PRA-09; `prilezitosti.md` |
| **oprava faktu** | vše ostatní → věta a všechna místa se stejným údajem | té scény | 13 | jedna věta | PRA-03, ZAV-02; `doplneni-faktu.md` |
| **titulky, knížka** | film → nic, vznikne vedle | ne | po hotovém hlasu, u knížky po hotových scénách | titulky v obraze; knížka jen z nejlepších scén | `titulky.md`, `knizka.md` |
| **termín dřív, dochází peníze** | hotové scény → rozsah | podle škrtů | 7, když se jen vypustí scéna; 5, když se změní věta | skončit na tom, co je dobré; ubrat celé scény, ne kontrolu | SPO-06, SPO-12; `naklady.md` |

- **Styl:** umíme jeden, malovanou krajinu. Ladí se světlo, nálada, tempo a množství tváří. Fotorealistický nebo komiksový film z toho nebude, řekni to rovnou.
- **Hlas a hudba:** Claude je neslyší. Vybírá a poslouchá uživatel.
- **Spojené přání** („kratší, veselejší a s dědou“): zpracuj jako jednu změnu od nejdřívější fáze. Hlas se pak namlouvá jen jednou.

## Zkrátit
První otázka: **„Zkrátit tuhle scénu, nebo celý film?“** Druhá, u celého filmu: „Na kolik minut a proč?“ Potom podle toho, kde práce je.
O „ano“ požádej, až zazní, která scéna vypadne, jak dlouhý film bude a která věta se změní.

| Kde jsme | Co udělat |
|---|---|
| před textem (fáze 1–3) | změnit délku v zadání a vyškrtnout řádky osnovy; nic dalšího |
| text (4–5) | vypustit celou scénu, spojovací větu přepsat, projít bránou textu včetně dramaturga |
| hrubý střih a dál (7+) | vypustit celou scénu **bez zásahu do vět**. Odkazuje-li na ni jiná věta, patří změna do fáze 5: text, historik, dramaturg, uživatel, hlas té scény |

**Osnova na 90–120 vteřin:** jeden člověk, jedno místo, jedna věc. Háček do 10 s → kdo to je a co chtěl (20 s) → co se stalo (40 s) → co z toho zbylo dnes (20 s) → jedna věta a jméno.
Dvě až tři scény, nejvýš dvě jména, asi 160–220 slov. Je to odhad, takový film ještě nevznikl.

## Přidat osobu
1. **„Žije teta? Ví o tom?“** Bez odpovědi se nepíše nic.
2. **Žije:** „O tetě smí film říct křestní jméno a to, co sama dovolí. Rok, příjmení ani fotka v něm nebudou. Zeptáte se jí a přečtete jí tu větu?“
   Svolení zapiš (`soukromi.md`), pak věta od fáze 5.
   Je-li termín, neříkej „film počká“: řekni, do kdy svolení potřebuješ a že film bude hotový i bez té věty.
3. **Nežije:** kdy zemřela? Do 30 let je potřeba svolení nejbližších.
4. **Co o ní víme?** Vzpomínka jde rovnou do `data/vzpominky.md`. Nový fakt o předkovi patří do rodokmenu, větu pro uživatele máš v `doplneni-faktu.md`.
   U podkladů bez rodokmenu patří obojí do `rodina.json`.

## Upoutávka uprostřed práce
> Upoutávku uděláme ze scén, které se do filmu stejně kreslí. Zapíšu ji a připomenu po druhé scéně.
> Začínala by třeba větou „Tenhle hřebík nosilo šest žen“ a neprozradila by, kde se našel. Příběh ponesou texty, takže se pochopí i bez zvuku. Než se začne kreslit, ukážu vám je.

V první odpovědi vždycky zazní: **háček na zkoušku** (věta z jejich příběhu), **co se nesmí prozradit**, **že se pochopí i bez zvuku** a že texty schválí uživatel.

- Na nový hlas čekat nemusí, příběh nesou texty. Hlas se do ní dá přidat později.
- Z jediné scény jde krátká, 15–20 vteřin: háček, dva záběry a karta s datem. Na víc není z čeho.
- Kreslí-li se teprve, zapiš do režijní knihy, které záběry budou i na výšku. Dodělávat to později znamená kulisu rozšiřovat.
- Zápis patří do `STAV.md`, „Změna směru“, háček do `docs/zadani.md`.

## Přání, které v tabulce není
Třeba „ať to jde pustit na výstavě ve smyčce“ nebo „chci z toho hru pro děti“.
1. **K čemu to má být?** Jedna otázka: kdo to uvidí, kde, a co se má stát potom.
2. **Vyplň kartu** jako ve `vystupy.md`: účel, zadání, štáb, brány, laťka kvality, typické chyby. Bez ní nezačínej.
3. **Zařaď:** mění to příběh (od fáze 3), slova (5), pořadí a délku (7), obraz (8), zvuk (9), nebo vzniká něco vedle filmu (`vystupy.md`)? Více odpovědí = ta nejdřívější.
4. **Ověř, že to jde.** Existuje na to nástroj ve filmu? Když ne, řekni „tohle nikdo nevyzkoušel“ a udělej nejmenší zkoušku: jeden obrázek, dvacet vteřin, jednu stránku.
5. **Teprve po schválené zkoušce** pokračuj osmi kroky nahoře. Vyzkoušený postup doplň do `docs/zadani.md`.

Nejde-li to, řekni to hned a nabídni nejbližší věc, která jde.

## Když se změna nepovede
`npm run uloz -- --seznam` ukáže uložené verze, `npm run uloz -- --obnovit <název>` jednu vrátí a dosavadní stav předtím sám uloží.
- Nevrací se to, co by smazalo novější rozhodnutí: soukromí, nastavení filmu, zadání, připomínky, vzpomínky a stav. Projdi je a řekni, co z nich ještě platí.
- Potom `npm run export`, `npm run soukromi`, `npm run check` a video vyrobit celé znovu. Staré video je v záloze.
- Podklady mimo složku filmu (rodokmen, `rodina.json`) záloha neobsahuje.
- **Někdo si přál být vynechán?** Je i ve starších zálohách a videích. Řekni to uživateli a po jeho souhlasu je smaž.
- Zálohy zabírají místo. Po převzetí filmu nabídni smazat staré.
