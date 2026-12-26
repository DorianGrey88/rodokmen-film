# Očekávání: pět otázek, nebo čtyři kola

Vkus zjištěný otázkou stojí minutu, vkus zjištěný předěláváním stojí nejvíc z celého filmu (SPO-01).

## Jak se ptát
- Po jednom kole a v něm **po dvou otázkách**. Když máš nástroj na otázky s volbami, použij ho; jinak napiš očíslované možnosti.
- První možnost je vždy doporučená. „Nevím, vyber“ znamená doporučená a ověří se na vzorové scéně.
- Co už zaznělo (třeba při uvítání) nebo je v rodokmenu, neptej se znovu.
- **Krátká cesta je výchozí.** Pět otázek: kdo se bude dívat a kdy, které příběhy se vyprávějí, co nesmí zaznít, kdo má jednou vyprávět, strop útraty.
  Tempo, humor, zdobnost, tváře a hudbu předvyplň z karty příležitosti (`prilezitosti.md`), jinak tučnou volbou níže, a ukaž ve shrnutí jako „navrhuji“.
  Doptej se na ně **až nad vzorovou scénou**: nad obrázkem je to otázka na vteřinu.
- **Čtyři kola** jen pro toho, kdo o filmu mluvit chce, a před celým filmem.
- U vyprávění (kolo 2) nech uživatele mluvit volně, klidně nahrávkou nebo delší zprávou. Sám to roztřiď.
- Na konci ukaž shrnutí na půl strany a počkej na potvrzení.

## Kolo 1: pro koho a proč
| Otázka | Nabídka |
|---|---|
| Kdo se bude dívat a kdy? | rodina doma u televize · oslava nebo sraz · jeden člověk jako dárek · hlavně děti |
| Co si mají po skončení říct? | „odkud jsme“ · „co všechno vydrželi“ · „tohohle jsem neznal“ · vlastní věta |
| Kam až film smí? | jen nejbližší · širší rodina · možná někdy veřejně |
| Jak má být dlouhý a do kdy? | krátký 3–5 minut · jen vzorová scéna · celá kronika, 20 minut a víc; termín. Kdo chce kolem 10 minut, patří k celému filmu, jen s méně kapitolami |

Po tomhle kole vyber kartu příležitosti z `prilezitosti.md` a další kola předvyplň podle ní.
Delší film než krátký je až další stupeň. Řekni to hned, ať je jasné, že se začne vzorovou scénou.

## Kolo 2: o kom
| Otázka | Nabídka |
|---|---|
| Které rody? | hlavní rod podle rodokmenu · všechny čtyři strany stejně · jen jedna strana · některou vynechat |
| Které příběhy se u vás vyprávějí nejčastěji? | nabídni 3 z rodokmenu a nech doplnit vlastní |
| Koho si pamatujete vy nebo rodiče? | co pořád říkal · co měl vždy po ruce · čemu se smáli · máme fotku nebo nahrávku |
| Co nesmí zaznít? | nic takového není · mám konkrétní věc · nejdřív se zeptám rodiny |

U poslední otázky se doptej: Koho z žijících by co mohlo zabolet? Kdo nechce být zmíněn? Kdo má text vidět předem?
Odpověď „není nic“ taky zapiš. Osobní vzpomínka je nejcennější věc v celém filmu (PRI-21), tady nespěchej.

## Kolo 3: jaký má být
| Otázka | Nabídka |
|---|---|
| Nálada, jedna hlavní a jedna vedlejší | dojemná · dobrodružná · veselá · tajemná · vážná |
| Tempo a akčnost 1–5 | **3 vyvážené** · 1 rozjímavé, hodně ticha · 2 klidné · 4 svižné · 5 akční, skoro bez ticha |
| Humor | **jemný** (úsměv za 2–3 minuty) · častý · žádný |
| Zdobné prvky (psaní perem, rámečky, ornamenty) | **jen když slouží ději** · ano, mám je rád |
| Tváře a předloha | **tváře jen u hlavních postav** · spíš siluety · film, který se vám líbí, a co přesně na něm |

Vzhled první verze je pevný: malovaná krajina ve vrstvách. Předloha ladí světlo, tempo a náladu, ne druh kresby. Řekni to předem (STY-14).

## Kolo 4: zvuk a spolupráce
| Otázka | Nabídka |
|---|---|
| Hudba | **klidná klasika** · komorní nástroj sám · lidová · skoro žádná; skladba, která k rodině patří, a co slyšet nechcete |
| Kdo vypráví | **namluvím sám nebo někdo z rodiny** · bez hlasu, s titulky · placený hlas nebo klon mého; „my“, „já“, nebo nezúčastněný vypravěč |
| Co chcete schvalovat | **námět, vzorovou scénu, text a hrubý střih** · každou větu · jen námět a citlivá místa |
| Strop útraty | **„nejdřív jen vzorová scéna, pak se rozhodnu“** · nejvýš zvolený podíl týdenního limitu · u API částka; za hlas zvlášť, doporuč 0 Kč, dokud není schválený text. Řekni k tomu: „Spotřebu sám nevidím, po každé scéně vás poprosím o jedno číslo.“ (`naklady.md`) |

U hlasu řekni i to, co je nevyzkoušené (`hlas.md`, poslední oddíly).
Na oslavě v hluku ať je film kratší a s výraznějšími popisky.

## Co odpovědi změní
### Tempo → `data/limity.json`, pole `tempo`
Změň jediné číslo, skript si ticha a švy přepočítá sám:

| Tempo | Ticho bez děje nejvýš | Pauza potřebuje popis od | „Dlouhé“ ticho od | Slovo–slovo přes šev | Délka jednoho záběru (návrh) |
|---|---|---|---|---|---|
| 1 | 2,9 s | 2,4 s | 4,8 s | 6,4 s | 8–14 s |
| 2 | 2,3 s | 2,0 s | 3,9 s | 5,2 s | 7–12 s |
| 3 | 1,8 s | 1,5 s | 3,0 s | 4,0 s | 5–10 s |
| 4 | 1,5 s | 1,3 s | 2,6 s | 3,4 s | 4–8 s |
| 5 | 1,3 s | 1,1 s | 2,1 s | 2,8 s | 3–6 s |

- Poslední sloupec skript neměří, patří do režijní knihy.
- Hudba se mezi větami zvedá až v pauze nad 2,2 s. Při tempu 4–5 proto zůstane skoro celou dobu v klidné hladině. Je to v pořádku.
- **Tempo nemění:** srozumitelnost, plynulost kamery a švů, dobu čtení popisků, odstup hlasu a rychlost řeči (nejvýš 150 slov za minutu).
  Akční film znamená víc děje a kratší záběry, ne rychlejší mluvení.

### Ostatní odpovědi
| Odpověď | Co s ní |
|---|---|
| oslava, hluk, starší diváci | `titulek.videtS` 4 a `titulek.naplnoS` 3; nejvýš 2 nová jména za minutu |
| hlavně děti | řeč do 130 slov za minutu (`rec.slovZaMinutuNejvys`), kratší kapitoly, smrt říct jasně a krátce; do poroty přidat dítě |
| dárek pro jednoho | hlavní linie vede k němu; jeho souhlas neprozradí překvapení, ptej se dárce, kdo o něm může rozhodnout |
| možná veřejně | souhlasy projít znovu, hudba jen CC0 nebo volná, podmínky hlasu ověřit předem |
| délka | `film.config.json` → `film.delka`: `vzorova-scena`, `kratky`, `cely`; krátký 2–4 hlavní postavy, celý asi 10 |
| rody ano a ne | `vetve.hlavni`, `vetve.vynechat`; po vynechání nesmí zbýt ani náznak |
| co nesmí zaznít | slova a jména do `soukromi.local.json` → `zakazano`, rozhodnutí do zadání (PRA-09) |
| vzpomínky | `data/vzpominky.md`: kdo je řekl, kdy a o kom |
| humor žádný / jemný / častý | PRI-18 vypnout / úsměv za 2–3 minuty / asi jednou za minutu; nikdy z neštěstí |
| nálada vážná nebo tajemná | víc tmy a ticha jen v mezích tempa; po nejtemnějším místě stejně útěcha (PRI-19) |
| siluety místo tváří | POS-07 se posuzuje podle obrysu a držení těla; odpadne otáčení hlav |
| zdobné prvky ano | jeden motiv, zapsat do režijní knihy, nesmí zdržovat ani zakrývat děj (TIT-05) |
| hudba skoro žádná | ruchy a klid místnosti musí nést ticho (RUC-05), počítej s nimi dřív |
| hlas | výslovnost jmen sepsat hned; `voice.provider` a `voice.voiceId`: u vlastní nahrávky před prvním vložením, u placeného hlasu až po vybrané ukázce |
| „rozhoduj sám“ | jde svěřit text, hrubý střih a zhlédnutí; posoudí je dramaturg nebo kontrola a na konci vypiš staré → nové. Námět, vzorovou scénu, nová fakta, citlivá místa, útratu, stahování a zveřejnění schvaluje vždy (SPO-02) |

Číslo v `limity.json` změň, jen když pro to je odpověď uživatele, a důvod zapiš do zadání. Pravda, soukromí a licence se neposouvají nikdy.

## Zápis: `docs/zadani.md`
Tenhle soubor čte celý štáb kromě poroty. Nadpisy nech, jak jsou.
```
# Zadání filmu
Potvrzeno uživatelem: <datum>

## Pro koho a proč
Diváci · příležitost (karta) · termín · jazyk · „Chci, aby si řekli…“ · kam až film smí

## Délka a stupeň
teď: vzorová scéna · cíl: …

## O kom
Rody: ano … / ne … · hlavní postavy, které chce uživatel · vzpomínky: viz data/vzpominky.md (nebo „ptali jsme se, nejsou“)

## Co nesmí zaznít
| Věc | Rozhodnutí: ne / jen takto / ano | Kdo a kdy rozhodl |
Text má předem vidět: …

## Styl
Nálada: hlavní …, vedlejší … · tempo: … · humor: … · tváře: … · předloha a co na ní: …

## Zvuk
Hudba: ano … / ne … · hlas: … · vypravěč: my / já / nezúčastněný

## Spolupráce
Schvaluje: … · Claude rozhoduje sám: … · sestava: malá / plná

## Strop útraty
Claude: … · hlas: … · ostatní: 0

## Rozhodnutí cestou
| Kdy | Co | Proč |
```

## Shrnutí pro uživatele
Napiš ho jako vyprávění, ne jako tabulku. Příklad (vymyšlení Novákovi):
> Uděláme krátký film, asi čtyři minuty, na babiččiny osmdesátiny. Povede k ní, od kováře Václava. Bude spíš dojemný, s jedním dvěma úsměvy
> a klidným tempem. O sporu kvůli domu nepadne ani slovo. Vyprávět bude „my“. Začneme jednou scénou v kovárně, na ní si řekneme,
> jestli se vám líbí kresba a tempo, a teprve potom víme, co bude stát zbytek. Sedí to?
