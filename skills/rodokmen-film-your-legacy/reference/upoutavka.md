# Upoutávka na výšku

| | |
|---|---|
| **Účel** | aby se lidé těšili a přišli; ne zkrácený film |
| **Zadání** | komu ji pošlete, kdy se promítá, co se nesmí prozradit (`pointa`), jestli smí na internet |
| **Štáb** | scenárista (háček, text) → dramaturg → režisér (záběry, kamera) → animátor → zvukař → kontrola; porota: teenager a rodina-laik |
| **Brány** | námět jednou větou; texty a plán; obrázky; hotové video na skutečném telefonu |
| **Laťka** | bez zvuku se pochopí, o čem je; po zhlédnutí má člověk otázku, na kterou odpoví film |

Rozměr 1080×1920, nejvýš 60 s, líp 20–40 s. Lidé ji pouštějí v telefonu a často bez zvuku, proto příběh nesou texty.

Přišla-li řeč na upoutávku dřív, než jsou scény, nezačínej ji kreslit: `zmena-smeru.md`, „Upoutávka uprostřed práce“. Jedna scéna stačí na 15–20 s, dvě až tři na 20–40 s.
Záběry na výšku naplánuj už v režijní knize filmu, ať má kulisa kresbu i nad a pod okrajem.

## Stavba
Háček (0–3 s) → kdo a co je v sázce → jeden zlom → otázka bez odpovědi → název a kdy se film hraje.
Háček je věta, která chce vysvětlení, a je na obrazovce **od prvního snímku**: „Tenhle hřebík nosilo šest žen.“
Ne: „Příběh rodiny Novákových“.

## Postup
1. `npm run upoutavka -- --navrh` založí `data/upoutavka.json`.
2. Vyplň `pointa` a `neprozradit` (začátky slov, která se nesmějí objevit). Pak teprve texty.
3. Vyber záběry. Čas `od` je kotva scény a posun (`{ "kotva": "ano", "s": -3.4 }`), `delka` ve vteřinách.
4. Každý záběr má **vlastní kameru** (`s`, `x`, `y`, `z`): kde je střed obrazu ve scéně a jak je blízko.
5. `npm run upoutavka -- --kontrola` (hned) a `-- --arch` (obrázky; červeně to, co zakryjí tlačítka a popisek aplikace).
   Tvář, ruka v akci ani text do červeného nesmí. Zóna je střední odhad pro běžné sítě, ne přesný předpis jedné z nich.
6. Texty a obrázky uživateli, potom `npm run upoutavka` → `out/upoutavka/upoutavka.mp4` a `prvni-snimek.jpg`.
7. Pošli ji uživateli do telefonu. Jednou bez zvuku, jednou se sluchátky.

```json
{
  "pointa": "Neprozradit, kdo prsten vzal a kde se našel.",
  "neprozradit": ["krabič", "zedn"],
  "zabery": [
    { "scena": "scene-01-kovarna", "od": { "kotva": "kovar", "s": 0.4 }, "delka": 3,
      "kamera": [{ "s": 0, "x": 760, "y": 560, "z": 1.8 }, { "s": 3, "x": 800, "y": 560, "z": 2 }],
      "text": "Kolik ran železo snese?" }
  ],
  "hlas": [{ "scena": "scene-01-kovarna", "od": "kolik", "do": "potřebuje", "v": 3.2 }],
  "karta": { "nazev": "Hřebík", "radek": "Promítáme na Štěpána.", "delka": 3.5 }
}
```
`hlas` jsou úryvky nahrávky od slova do slova, `v` je čas v upoutávce. Bez `hlas` hrají jen ruchy a hudba.

## Scéna nakreslená na výšku
Hotový obraz filmu je na šířku. Bez úpravy se z něj vezme svislý výřez, asi třetina šířky; na detail to stačí, na dvě postavy ne.
Lepší je, když se scéna na výšku opravdu nakreslí: v komponentě scény se kamera vezme přes `usePlatno()` ze `src/vystupy/platno.tsx`
a scéna se zapíše do `src/vystupy/registr.ts`. Vzor je `src/vystupy/KovarnaVyska.tsx`. Kulisa musí mít kresbu i nad a pod původním okrajem; prohlédni ji na archu.

## Co hlídá skript a co ne
Hlídá: délku, háček od začátku, čas na čtení, délku textů, zakázaná slova, text a titulek řeči naráz, ránu kladiva přes hlas,
místa, kde divák bez zvuku nic nečte, černý první snímek, hlasitost.
Nehlídá: jestli obraz prozradí pointu, jestli háček zaujme a jak to zní. To je na lidech.

## Typické chyby
- Prozradí konec nebo citlivou věc (PRI-08, PRA-09). Pozor na poslední záběr: **obraz pod závěrečnou kartou nesmí ukázat, co přijde**.
- Výčet jmen a letopočtů (PRI-03), nebo záběr, u kterého není jasné, na co se dívám (PRI-10).
- První vteřina je logo, tma nebo rozjezd kamery. Palec je rychlejší.
- Text se nestihne přečíst (TIT-04), nebo soupeří s mluvenou větou.
- Posílá se dál než film: znovu projdi souhlasy, licenci hudby a podmínky hlasu.
