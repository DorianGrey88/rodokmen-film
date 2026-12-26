# Data z rodokmenu

Rodina nemá projekt rodokmenu, jen strom v GEDCOM nebo fotky a vzpomínky? Podklady založ podle `bez-rodokmenu.md`, export a kontroly níže pak platí stejně.

Film čte projekt skillu `rodokmen`. **Do rodokmenu nikdy nic nezapisuj** a nespouštěj v něm skripty, které něco generují.
Nový nález, oprava nebo vzpomínka patří do rodokmenu jen přes skill `rodokmen`.

## Založení filmu
```
node <skill>/tools/novy_film.mjs --kontrola --rodokmen <složka rodokmenu>
node <skill>/tools/novy_film.mjs <nová složka filmu> --rodokmen <složka rodokmenu> --nazev "Název"
```
- Složka filmu leží **vedle** rodokmenu, nejlíp mimo OneDrive a iCloud. Uvnitř rodokmenu ji nástroj odmítne.
- `npm ci` stahuje knihovny z internetu: nejdřív se zeptej, potom ho spusť (nebo přidej `--instalovat`).
- `.claude/settings.json` zakáže Claudovi upravovat soubory rodokmenu. Zákaz platí pro nástroje na úpravu souborů, ne pro příkazy v terminálu;
  tam se drž pravidla sám. Skripty filmu mají vlastní pojistku.
- Stejný příkaz bez `--rodokmen` později projekt aktualizuje. Data nepřepíše. Soubory, které uživatel upravil, nechá a novou verzi dá do
  `.sablona/nove/`: porovnej je, převezmi změny ručně.

## Pořadí
1. `npm run pripravenost` – stačí rodokmen na film?
2. Doplnit, co chybí. Vzpomínky do `data/vzpominky.md` (otázky pro pamětníka v `pametnik.md`).
3. `npm run export` – data pro film. **Napoprvé se skoro vždy zastaví s kódem 2:** není to chyba, jen našel věty o lidech, kteří mohou žít.
   Rozhodni o nich s uživatelem podle `soukromi.md` a spusť export znovu.
4. Po každé změně v rodokmenu `npm run fakta`.

Když skript napíše, že **export rodokmenu chybí nebo je starý**, zastav se a požádej uživatele, aby ho obnovil ve skillu `rodokmen`
(otevře složku rodokmenu a napíše „Obnov data pro web, chci z nich film“; je to `npm run data` ve složce `web`). Zapisuje to do rodokmenu, proto to nedělej potichu za něj.

## `film.config.json`
| Pole | Význam |
|---|---|
| `rodokmen.cesta` | složka rodokmenu, nejlíp relativně |
| `film.nazev`, `film.podtitul` | texty titulku |
| `film.delka` | `vzorova-scena`, `kratky`, `cely` |
| `vetve.hlavni` | čísla hlavních rodů, 8–15 (např. `[8]` = rod otce otce otce) |
| `vetve.vynechat` | čísla předků, jejichž větev ve filmu nebude; předek dostupný i odjinud zůstane |
| `soukromi` | viz `soukromi.md` |
| `fotky.slozky` | kde v rodokmenu hledat obrázky, v pořadí přednosti |
| `fotky.prepis` | `{"klíč": "cesta"}` pro lepší sken, cesta od složky filmu |
| `mista.doplnek` | souřadnice navíc: `{"aliasy": {"Lhotka": "Lhota"}, "mista": [{"name", "lat", "lon", "overeno", "poznamka"}]}` |
| `historie` | dobové události: `{"udalosti": [{"year", "title", "text", "zdroj"}]}` |

## Co export vyrobí
- `data/video-data.json` – jediný vstup scén. Ručně neupravovat, kontrola soukromí to pozná.
- `data/podklady.json` – pro scenáristu a dramaturga: poznámky, přepisy zápisů, sourozenci, otevřené otázky a domněnky. **Než něco film tvrdí, ověř to tady.**
- `public/photos/` – výřezy a potvrzené fotky.

Jak číst osoby:
- Číslo (`kekule`): otec má dvojnásobek, matka dvojnásobek plus jedna. `generation` 0 je výchozí osoba.
- `certainty`: `doc` přečteno v matrice, `prob` pravděpodobné, `fam` řekla rodina, `mh` cizí strom z internetu, `unk` neznámé (do filmu nejde).
  Jen `doc` smí film říct jako jistotu. U ostatních to přiznej: „podle rodiny“, „nejspíš“.
- `living: true` = jen křestní jméno. `nameOnly: true` = jméno ano, podrobnosti ne. `id` takové osoby je neutrální, nehledej podle něj v rodokmenu.
- `birth` a `death`: `year` je jen u přesného a přibližného data (`approx`). „Před 1700“ má `year: null` a mez v `to`. Neříkej ho jako přesný rok.
- `homePlace` je rodiště, a když chybí, místo, které se u osoby vyskytuje. Není to důkaz, že tam žila.
- „Doloženo“ neznamená, že je co ukázat. Obrázek je jen v `recordImages`.

## Připravenost
| Verdikt | Co dál |
|---|---|
| PŘIPRAVENO | i tak začni vzorovou scénou |
| KRÁTKÝ FILM | 3–5 minut; seznam řekne, co doplnit pro celý |
| DOPLNIT PODKLADY | jen u podkladů bez rodokmenu: chybějí vzpomínky; rozhovor podle `pametnik.md`, zápis do `rodina.json`, převod |
| CHYBÍ SVOLENÍ | podklady bez rodokmenu: příběhy jsou, ale o člověku, který zemřel nedávno. Zeptej se, kdo z rodiny dovolí o něm mluvit, a zapiš `svoleni`. Další vyprávění nechtěj |
| VZOROVÁ SCÉNA | podklady bez rodokmenu: jeden dobrý příběh. Začni vzorovou scénou, na krátký film přidej druhý |
| ZPĚT DO RODOKMENU | vysvětli uživateli proč a pošli ho do skillu `rodokmen` s konkrétním úkolem (`nejdriv-rodokmen.md`) |

Počítají se **příběhy, ne jména**: stovky předků s daty nestačí. Kandidát má konkrétní osobu a zvrat, k tomu aspoň dvě věci z trojice rok, místo, doklad.
Kandidáty navrhuje skript podle slov, takže je projdi: sluč podobné, vyhoď nudné, zeptej se na chybějící. „Námět z dat“ (zemřel v roce cholery)
není fakt, dokud příčinu nepotvrdí zápis. Prahy v tabulce jsou odhad, ne měření.

Texty rodokmenu nepřebírej naslepo. Příklad z ukázky: Novákovi píšou „jedenáct generací kovářů“, v datech je kovářů po meči osm a jedenáct generací
vyjde až s dnešními potomky.

## Hlídač faktů
`data/fakta.json` říká, o co se scéna opírá (vzor `ukazka-fakta.json`):
```json
{"scenes": {"kovarna": {"osoby": ["jan-novak-1890"], "zapisy": ["klic_zapisu"], "texty": ["pribeh:posledni-kovar"]}}}
```
Vyplň ho, hned jak je scéna napsaná, potom `npm run fakta -- --potvrdit`. Příště `npm run fakta` vypíše změny po scénách.
Předělej jen dotčené scény a potvrď je jednotlivě: `--potvrdit --scena kovarna`. Kód 3 = něco se změnilo.
Když se osobě změnila adresa (doplněný rok), skript nabídne novou; ověř jméno a oprav vazbu.

## Verze a chyby
- Ověřeno na skillu `rodokmen` 0.12.1 a 0.13.1. Jiná verze a sedící tvar dat: jedno upozornění a pokračuj.
- „Jiný formát dat“: zastav se. Výpis obsahuje jen názvy polí, uživatel ho může vložit do Issues na GitHubu. Data nepřikládat, export neobcházet.
- Celé čtení rodokmenu je v `scripts/lib-rodokmen.ts`. Nikde jinde `site.json` nečti.
