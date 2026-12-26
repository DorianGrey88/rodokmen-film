# Doplnění faktů do hotového filmu

Rodokmen žije dál: přijde odpověď z archivu, najde se fotka, babička si vzpomene. Film se kvůli tomu nedělá znovu (SPO-09).

Nejdřív ulož verzi: `npm run uloz -- pred-doplnenim`.

## 1. Co se změnilo
Jde-li o nového člověka, první otázka je: **„Žije? Ví o tom?“** (`zmena-smeru.md`, „Přidat osobu“).
1. Kam to patří:

   | Co přibylo | Kam |
   |---|---|
   | vzpomínka | rovnou do `data/vzpominky.md`: kdo ji řekl, kdy, o kom |
   | fakt o předkovi (rok, místo, zápis) | do rodokmenu, zapíše ho uživatel ve skillu `rodokmen` |
   | cokoli u podkladů bez rodokmenu | do `rodina.json` a znovu převést (`bez-rodokmenu.md`); zapíšeš to ty |

   Pro rodokmen dej uživateli větu, kterou vloží do konverzace otevřené ve složce rodokmenu:
   > Doplň k Václavu Novákovi rok narození 1786 podle zápisu, spusť kontrolu a obnov webový export (tools/export_web.py).
2. `npm run fakta` vypíše změny po scénách. Kód 3 = něco se změnilo, 0 = nic. Vazby scén na osoby jsou v `data/fakta.json` (`data-z-rodokmenu.md`).
3. `npm run export`, potom `npm run soukromi`. Nová osoba může být žijící.

## 2. Co s tím
| Změna | Co udělat | Cena |
|---|---|---|
| film říká něco, co neplatí | opravit vždy | text, hlas scény, kontrola |
| „nejspíš“ se potvrdilo | nabídnout; přemluvit, jen když věta zesílí | totéž |
| jistota se zhoršila | přidat „podle rodiny“ nebo větu škrtnout | totéž |
| nová fotka | ověřit, kdo na ní je, najít místo, kde se o člověku mluví | obraz jedné scény |
| nový silný příběh | navrhnout, kam patří **a co kvůli němu zkrátit** | nová scéna, možná kulisa |
| dvě scény si teď odporují | opravit obě naráz | – |
| drobnost beze stopy ve filmu | jen potvrdit otisk | nic |
| někdo z rodiny si přeje být vynechán | udělat hned, bez dohadování; zmizí z textu, obrazu, titulků i dat (PRA-10) | podle rozsahu |

Uživateli ukaž starou a novou větu vedle sebe a řekni, co všechno se kvůli ní předělá.

## 3. Úprava
1. `data/script.json`: `narrationText`, k němu kotvy (`word`, u opakovaného slova `n`), `breaths` a popisky.
2. Historik ověří, dramaturg posoudí, uživatel schválí. **Teprve potom hlas.**
3. Zkontroluj stejný údaj jinde: jiná scéna, závěrečná čísla, popisek, titulky (PRA-03, ZAV-02).
4. Hlas jen té scény, stejný hlas i nastavení (`hlas.md`). Délka, animace a návaznost hudby se dopočítají samy.
5. `npm run check`, `npm run nahled -- <číslo>` a oba sousední švy.
6. Kvalita nové věci odpovídá nejlepší staré scéně (SPO-07). Co fungovalo, nech být (SPO-08).
7. Kontrola podle `kontrola.md`, potom `npm run film -- --scenes <číslo>` ve stejné velikosti jako předtím.
   Kde se změnil šev, předělej i sousední scénu.

Příklad: v rodokmenu Novákových se upřesní rok narození kováře Václava. Věta „bylo mu dvacet“ už neplatí. Opraví se jedna věta v kovárně,
věk v popisku a součet let v závěru. Ostatní scény zůstanou.

## 4. Uzavření
1. `npm run fakta -- --potvrdit --scena <id>` až tehdy, když je změna opravdu ve filmu.
2. `STAV.md`: co se změnilo, co se ještě čeká (bez jmen, podrobnosti do `docs/zadani.md`).
3. Starou verzi filmu nemaž, dokud uživatel novou neschválí.

Čeká-li se na odpověď archivu, film se kvůli ní nezdržuje. Větu napiš tak, aby platila i bez ní, a místo si poznamenej.
