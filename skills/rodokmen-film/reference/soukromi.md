# Soukromí: koho film chrání a co s tím

Výchozí stav je **zákaz**. Kdo nemá doložené úmrtí a mohl by žít, je chráněný. Hlídají to skripty; tvoje práce je ptát se uživatele
a zapisovat jeho rozhodnutí. **Souhlas nikdy nevymýšlej, neodhaduj a nezapisuj sám od sebe.**

## Kdo je kdo
| Stav | Koho se týká | Co smí do filmu |
|---|---|---|
| žijící | poznámka „Žijící“, nebo narození v posledních 100 letech bez úmrtí | jen křestní jméno a vztah („vnuk Petr“) |
| možná žijící | z dat to nejde poznat (chybí roky, „† ?“ u člověka z 20. století) | totéž jako žijící, dokud uživatel neodpoví |
| nedávno zemřelý | úmrtí před méně než 30 lety | celé jméno; roky, místa, příběhy a fotky jen se zapsaným souhlasem |
| volný | ostatní | vše, co je doložené |

- U předků bez roků se narození odhaduje podle dětí, sňatku a zápisů. „* před 1700“ je v pořádku.
- Boční příbuzní (sourozenci, tety) bez roku jsou chránění.
- Údaje žijícího neuvolní do dat filmu žádný souhlas. Povolit jde jen jednu konkrétní větu, třeba jeho jméno v závěrečných titulcích (viz níže).
- Lhůty 100 a 30 let jdou v `film.config.json` jen prodloužit.

## Kdy se kontroluje
| Kdy | Příkaz | Při nálezu |
|---|---|---|
| načtení dat | `npm run export` | nezapíše nic, vypíše věty, kód 2 |
| před odesláním textu do ElevenLabs | nic, `npm run hlas:namluv` zkontroluje text scény sám | neodešle nic, řekne proč |
| před jinou službou nebo celým filmem | `npm run soukromi -- --pred hlas` | nenamlouvat |
| před renderem | `npm run soukromi` (render si ji spouští sám) | nerenderovat |

Kontakt (e-mail, telefon, adresa s PSČ) zastaví film vždy, ať je čí chce. U „Dlouhá 12, Lhota“ jen upozorní, stejně vypadá i starý dům.

Druhá kontrola čte scénář, popisky, titulky, jména natvrdo v kódu scén, názvy souborů a obrázky v `public/`.
Kód 1 znamená, že kontrola neproběhla (třeba starý export). To není zelená.

## Co udělat s nálezem
Skript text nikdy sám neupraví. Ukaž větu uživateli a zeptej se. Rozhodnutí zapiš do `soukromi.local.json` v kořeni filmu
(vzor: `template/data/ukazka-soukromi.json` ve skillu).

| Situace | Kam zapsat |
|---|---|
| text film nepotřebuje | `vynechat`: označení za ■, např. `"zajimavost:svatba-na-posledni-chvili"` |
| věta je v pořádku (mluví o dávném jmenovci, dotyčný s ní souhlasí) | `texty`: `{"text": "celá věta", "kdo": "kdo to dovolil", "kdy": "2026-12-20"}` |
| rodina souhlasí s podrobnostmi o nedávno zemřelém | `osoby`: `{"slug": {"kdo": …, "kdy": …}}` |
| je na výřezu zápisu někdo nedávno zemřelý nebo je zápis mladší než archivní lhůta (křest 100, sňatek a úmrtí 75 let) | `zapisy`: klíč zápisu |
| neví se, jestli člověk žije | `zemreliPotvrzeni`: `{"osoba": "slug", "rok": 1962}`; vypíše je `npm run soukromi -- --koho-se-zeptat` |
| totéž u sourozence nebo jiného příbuzného | do filmu nic: roky patří do rodokmenu ke jménu, např. „(1865–1920)“, u podkladů bez rodokmenu do `rodina.json` (`umrti`). Bez odpovědi zůstává chráněný; vypíše je stejný příkaz |
| chránit někoho navíc | `zijiciNavic`: slug, číslo, nebo celé jméno člověka mimo rodokmen |
| něco ve filmu nesmí zaznít | `zakazano`: slova nebo jména; pády si skript doplní |

Bez vyplněného **kdo** a **kdy** (RRRR-MM-DD) souhlas neplatí. Samotné jméno v `texty` neplatí, musí to být věta.
Po změně `soukromi.local.json` spusť znovu `npm run export`.

Nejdřív zkus větu přepsat. „Kladivo dnes drží vnuk Petr“ řekne divákovi víc než celé jméno.

## Fotky
Každá fotka potřebuje potvrzení, **kdo všechno na ní je**, i lidé v pozadí. `dokumenty.json` v rodokmenu zná jen přímé předky, na úplnost se nespoléhej.
```json
"fotky": {"foto_kovarna_1935": {"kdo": "syn Josef", "kdy": "2026-12-20",
  "lide": [{"osoba": "jan-novak-1890", "zije": false}, {"jmeno": "učedník, zemřel ve válce", "zije": false}]}}
```
- Je na ní někdo žijící, nebo se neví, kdo to je → do filmu nejde. Ani rozmazaná nebo oříznutá.
- Bez lidí: `"lide": []` a `"poznamka": "bez lidí"`.
- Obrázek vložený ručně do `public/` se hlídá stejně, klíč je název souboru bez přípony.
- Export zahodí metadata (místo pořízení, autor) a název souboru se jménem chráněné osoby nahradí neutrálním.

## Archivy obětí války
Rodokmen od verze 0.13.0 hledá i v databázích obětí. Do filmu z nich patří **přepis s uvedením zdroje, ne obrázek**:
- **Arolsen Archives:** kopie karty se nesmí předávat dál, do filmu nikdy.
- **holocaust.cz:** sken dokumentu jen se svolením archivu, kterému patří. Zdroj: „Databáze obětí holocaustu, Institut Terezínské iniciativy“, odkaz a datum.

Skript původ obrázku nepozná, zkontroluj ho sám podle archivu u zápisu. Takový klíč nedávej do scény ani do `public/`.

## Citlivá témata
Sebevražda, dluhy, vězení, rozvod, duševní nemoc, nemanželské dítě a podobně: skript větu ve scénáři zastaví vždy, i u dávných předků.
Zeptej se: „Smí to ve filmu zaznít? Uvidí ho i lidé, kterých se to dotkne?“ Souhlas pro web rodokmenu (`citlive_schvaleno`) pro film neplatí.

## Co skript nepozná, hlídej sám
- Popis bez jména: „dcera, která žije v Praze a učí na gymnáziu“.
- Jen příjmení („Dvořákovi z třetího patra“) a neobvyklé přezdívky.
- Text nakreslený uvnitř obrázku, tváře na fotkách, co je slyšet v nahrávce.
- Skloňování neobvyklých a cizích jmen. Pády zkouší podle pravidel, ne podle slovníku.
- Jméno jedné osoby rozdělené do dvou titulků.

Kontrola filmu proto celé znění i obraz přečte ještě jednou očima.

## Kam data odcházejí
- ElevenLabs dostane text scénáře, při klonování i nahrávku hlasu. Řekni to uživateli **předem**.
- Claude čte rodokmen, scénář i náhledy. Obsah konverzace zpracovává Anthropic.
- Rodinné údaje nikdy nepiš do vyhledávání na webu; hledej obecně („kovář 1890 Pardubicko“).
- Data, hlas, fotky, scénář i filmy jsou od založení v `.gitignore`. Nikdy je nepřidávej přes `git add -f`.
- Hlášení chyb: jen verze a názvy polí, které skript vypsal. Nikdy jména, věty ani snímky.
- Dřív, než film půjde na YouTube nebo sociální sítě, projdi souhlasy znovu. „Pro rodinu“ a „pro všechny“ jsou dvě různé otázky.
