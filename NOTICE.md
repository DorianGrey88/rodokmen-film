# Převzaté části

Tento projekt navazuje na skill [`rodokmen`](https://github.com/sarsonj/rodokmen-skill) od Jindřicha Šaršona.
Vychází z verze 0.12.1, data čte i z 0.13.1. Skill `rodokmen` tu není přibalený, instaluje se zvlášť.

Tenhle soubor je i ve složce skillu a v každém založeném filmu, protože převzaté části cestují s nimi. Cesty níže platí v repozitáři.

## Co je převzaté nebo z něj vychází

| Kde | Co |
|---|---|
| `skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-soukromi.ts` | lhůty ochrany žijících a nedávno zemřelých, odhad narození podle potomků (`tools/ged_export.py`), slovník citlivých témat (`tools/kontrola.py`); přepsáno do TypeScriptu, zpřísněno a rozšířeno |
| `skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen.ts` | rozbor dat a míst ve faktech, slova, která nejsou povolání (`tools/ged_export.py`, `tools/kontrola.py`); přepsáno |
| `skills/rodokmen-film-your-legacy/template/scripts/pripravenost.ts` | roky epidemií (`tools/napady.py`), zkráceno |
| `skills/rodokmen-film-your-legacy/tools/novy_film.mjs` | princip aktualizace, která nepřepíše úpravy uživatele (`tools/novy_projekt.py`); napsáno znovu |
| `tests/fixtures/novakovi-0.12.1/`, `tests/fixtures/novakovi-0.13.1/` | ukázková data vymyšlené rodiny Novákových, beze změny |
| `skills/rodokmen-film-your-legacy/template/data/ukazka-*.json` | tatáž rodina převedená do formátu filmu |

Rodina Novákových je vymyšlená.

## Licence převzatých částí

```
MIT License

Copyright (c) 2026 Jindřich Šaršon

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
