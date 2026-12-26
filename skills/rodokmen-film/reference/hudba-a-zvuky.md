# Hudba, ruchy a ticho

> V šabloně zatím žádná hudba ani zvuky nejsou. Všechno se vybírá a stahuje pro konkrétní film, **až po souhlasu uživatele se seznamem**.

**Vzorová scéna** má mít aspoň jeden ruch a jednu hudbu: němá minuta nic neřekne o tom, jak film působí. Připrav dvouřádkový seznam ke stažení
a počkej na souhlas. Nechce-li uživatel stahovat, řekni předem: „Bude beze zvuku, posuzujte jen kresbu a tempo.“ Zvuk se pak schvaluje zvlášť a v `STAV.md` je zapsaný jako neschválený.

Claude zvuk neslyší, jen měří. Každý výběr i hotový mix poslouchá člověk (HUD-08).

## Hudba
1. Ze zadání vezmi náladu, jednu skladbu, která sedí, a co uživatel slyšet nechce.
2. Napiš plán do `docs/hudba.md`: scéna × skladba × motiv × nástup × ruch × ticho. Krátkému filmu stačí 1–2 skladby.
3. Najdi 2–3 kandidáty a dej uživateli odkazy k poslechu.
4. Po výběru předlož seznam ke stažení: soubor, zdroj, autor, interpret, licence, velikost.
5. Hned po stažení doplň řádek do `public/music/ZDROJE.md`. `npm run check` chybějící řádek hlásí.

### Kde hledat
| Zdroj | Na co pozor |
|---|---|
| Wikimedia Commons | licence je u každé nahrávky zvlášť |
| Musopen, sbírka na archive.org | ověř licenci u konkrétní skladby |
| Open Goldberg Variations | Bach, klavír, CC0 |
| IMSLP | noty bývají volné, nahrávka často ne |
| Freesound, filtr CC0 | hlavně ruchy |
| Pixabay | do filmu ano, soubor samotný nešířit dál |

### Licence jednoduše
**Skladba a nahrávka jsou dvě věci.** Dvě stě let stará skladba je volná, letošní nahrávka orchestru ne.

| Licence | Do filmu |
|---|---|
| CC0, volné dílo | ano |
| CC BY | ano, autor a interpret v titulcích |
| CC BY-NC | jen nevýdělečně, u firmy ne |
| CC BY-SA | raději ne, podmínka by se mohla týkat celého filmu |
| CC BY-ND | ne, ani zkrácení není dovolené |
| „zdarma“ bez licence, hudba z YouTube, zakoupené album | ne |

Kdyby film šel na internet, služba může i volnou nahrávku označit za cizí. Proto si ulož odkaz, licenci a datum ověření.

## Zápis ve scénáři
```json
"music": [{ "file": "music/tema.mp3", "from": "zacatek", "to": "konec", "volume": 0.3, "fadeInSeconds": 3, "fadeOutSeconds": 4 }]
```
- `continues: true` = skladba pokračuje přesně tam, kde ji předchozí scéna opustila. Používej ho přes každý šev uvnitř kapitoly (HUD-04).
- `startSeconds` = odkud ve skladbě. `duck` = hlasitost pod hlasem (výchozí 0,45). `hush` = vědomé ztišení mezi kotvami. `level` = jeden dlouhý oblouk.
- Pod hlasem drží šablona hudbu v klidu a otevře ji až v pauze nad 2,2 s. Nedělej ruční ztlumení ke každé větě, vzniklo by pumpování (HUD-03).
- Téma zní aspoň 15 s a končí s frází (HUD-05).

## Ruchy
- **Jen skutečné nahrávky.** Vyrobený úder nebo vítr pozná každý (RUC-01).
- Jeden hlavní ruch na záběr, vybraný z dobové karty: co by tu tehdy bylo slyšet? Ne všechno, co je v obraze.
- Prostředí (oheň, vítr, potok) zní pod celou scénou velmi tiše. Naprosté ticho působí jako porucha, digitální nula nejvýš 0,3 s (RUC-05).
- Úder sedí na snímek, kdy se věci dotknou. Opakovaný zvuk měj aspoň ve třech podobách.
- Šumivou nahrávku nečisti do zkreslení, najdi jinou (RUC-02).

```json
"sounds": { "ohen": { "file": "sfx/ohen.mp3", "volume": 0.5, "gain": 1, "popis": "tichý oheň" } }
"audio": { "ambience": [{ "sound": "ohen", "from": "zacatek", "to": "konec", "fade": 1.5 }],
           "sfx": [{ "sound": "kladivo", "at": "rany", "offsetSeconds": 1.5 }] }
```
`gain` srovná hlasitost souborů mezi sebou, `volume` je míra ve filmu. `"file": null` = zvuk chybí a kontrola to připomene.
Soubory do `public/sfx/`, řádek do `public/sfx/ZDROJE.md`.

## Ticho
Ticho je nejsilnější zvuk a zároveň nejčastější nuda. Smí být tam, kde se v obraze **něco stane**: ruka pustí kladivo, dveře se zavřou, objeví se jméno.
Meze podle tempa jsou v `data/limity.json` (přehled v `ocekavani.md`). Smutné místo nenatahuj (TEM-04).

## Měření
| Příkaz | Co říká | Cíl |
|---|---|---|
| `npm run pomer` | odstup hlasu od hudby | aspoň 12 dB |
| `npm run zvuk -- <video>` | hlasitost, špičky, úplné ticho, součet do mona | −16 LUFS, špička −1 dB, v monu ztráta do 3 dB |
| `npm run lupnuti -- a.wav` | lupnutí ve zvuku nebo na švu dvou souborů | žádné |

`npm run film` lupnutí opraví a hlasitost srovná sám. Bez hlasu není odstup co měřit.

## Poslech pro uživatele
Nejvýš osm míst s časem a otázkou, na sluchátka i televizi: „1:12 – je rozumět jménu přes hudbu?“ Nepiš, že něco zní dobře.

## Titulky na konci
Skladba, autor, interpret, licence, hlas (u CC BY povinně), ruchy souhrnně s odkazem. Text připrav z obou souborů `ZDROJE.md`.
