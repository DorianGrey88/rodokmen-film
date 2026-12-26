# Styl: jak má film vypadat

Malovaná krajina ve vrstvách, mlha, teplé světlo z jednoho zdroje, kamera, která pluje. Klid staré malby, ne pohyblivá infografika.
První verze umí tenhle jeden styl. Přání uživatele ladí světlo, tempo, náladu a množství tváří, ne druh kresby.

## Pravidla, která drží vzhled
| Zásada | Proč | Pravidlo |
|---|---|---|
| Celý film včetně úvodu, map a titulků má stejný rukopis | jiný styl působí jako reklama vložená do filmu | STY-01 |
| Tvar kreslit, nešumět přes něj filtrem | šum přes kresbu bliká a špiní | STY-03 |
| Aspoň čtyři vrstvy s vlastním pohybem a vzduch mezi nimi | bez hloubky je z malby plakát | STY-04 |
| Detail je ve světle scény | ostrý, jinak osvětlený předmět vypadá nalepeně | STY-05 |
| Hlavní předmět je poznat z obrysu i v celku a k ruce má pořád stejný poměr | v detailu krásný, v celku pár bodů, u ruky jako hračka | STY-17, FYZ-08 |
| První snímek filmu není tma | černá vteřina vypadá jako porucha | TEM-10 |
| Písmo leží na papíře, ceduli nebo ve volné ploše | na obraze se nečte | STY-12, TIT-04 |
| Mapa je krajina, kterou se letí | plochá mapa vytrhne z příběhu | STY-11 |
| Každá scéna má jinou denní nebo roční dobu | pět podvečerů za sebou splyne | STY-10 |

## Vrstvy odzadu
| Vrstva | Pohyb proti kameře | Rozostření | Tón |
|---|---|---|---|
| obloha, slunce, mraky | 0,04 | 16 | nejsvětlejší |
| daleké kopce | 0,15 | 1,2 | světlé, do barvy oblohy |
| les, vzdálené stavby | 0,35 | 0,6 | střední |
| hlavní plán | 0,65 až 1 | 0 | plný kontrast |
| tráva, větev, rám dveří | víc než 1 | mírně | nejtmavší, zdobí okraj |

Rozostření je tu proti hloubce, ne kvůli efektu; na velkých plochách zdržuje render, proto ho nech jen vzdáleným vrstvám.
Mezi vrstvy patří opar (`FogBands` nebo světlý přechod). Čísla jsou výchozí, dolaď je očima na snímku.

## Světlo
1. Rozhodni, odkud svítí, a drž to v celé scéně: okno, výheň, měsíc, slunce nízko.
2. Každá stavba i postava: základní plocha → stín pod okapem nebo kloboukem → světlý pruh na straně ke světlu → teplý lem → teprve potom detail.
3. Závěrečné vrstvy scény vždy v tomhle pořadí: `Grade` → `CanvasTexture` → `NameCaptions` → `FilmGrain`. Hodnoty jsou v ukázce v `nova-kulisa.md`.

| K čemu | Barvy |
|---|---|
| papír | `#efe4cc`, `#e2d2b0` |
| inkoust, sépie, červeň | `#3b2a1a`, `#8a6a44`, `#9b3d23` |
| teplé světlo | `#fff0cc`, `#ffe2a4`, `#ffd98e` |
| dřevo | `#8a6238`, `#4a3322`, `#3a2b20` |
| tma, noc | `#1b140f`, `#2a3044`, `#5670a4` |

Čistě černou, čistě bílou a syté moderní barvy nepoužívej.

## Kamera
- Pluje celou scénu jedním směrem k tomu, o čem se mluví. Nejvýš asi 35 obrazových bodů za snímek, jinak obraz trhá (KAM-02).
- Celek → polocelek → detail se střídá podle významu. Největší přiblížení šetři na vrchol (STY-09).
- Stojící obraz nad 4 s jen s důvodem, třeba když se čte zápis (KAM-01).
- Švy: společný prvek nebo světlo na konci jedné a začátku druhé scény. Hotové jsou `LightSeam`, `WaterSeam`, `NightSkySeam`, `FogWipe`, `GustWipe`, `CloudDive`. Stejný trik v krátkém filmu nejvýš jednou (PRE-07).

## Lidé
- Tvář jen u hlavních postav a jen zblízka. Ostatní jsou siluety poznatelné podle práce, klobouku a držení těla (POS-05).
- Rodinnou podobu drží stejný nos, čelist a drobný znak napříč generacemi (`src/obsazeni.ts`, vzor v `nova-kulisa.md`). Podoba je smyšlená: když existuje fotka, přizpůsob vlasy, vousy a postavu, ale netvrď, že je to portrét.
- Ruka u tváře není větší než obličej (POS-01). Hlava se otáčí jedním pohybem, tváře se neprolínají (POS-03).
- Nástroj: palec a ukazovák u hlavy nástroje, hřbet nebo dlaň podle toho, kde člověk stojí. Urči to v režijní knize, ne při kreslení (POS-09).
- Kdo přijde do záběru, přijde s tělem, ruka nikdy napřed (POS-10).
- Skutečná fotka se ukazuje celá a neupravená (PRA-11).

## Práce, rány a věci zblízka
- Věc se mění jen pod nástrojem a ve směru, kterým tlačí. Mezi ranami se smí jen otočit (FYZ-07).
- V noci smí svítit samo žhavé železo: žlutá → oranžová → červená → šedá. Kolem ztlumit, ale obrys kovadliny nebo uhlíky nechat viditelné.
- Zadní prostor v detailu rozostřit a pohnout jím méně než předmětem, jinak je z něj plochá tapeta.
- Po odnesené věci zůstane porušená stopa, ne její celý obrys (STY-16).

## Text v obraze
- Popisek: jméno a vztah k rodině („Václav Novák / pradědeček vaší babičky“). Viditelný aspoň 3 s (`titulek.videtS`), z toho naplno 2,2 s.
- Nejvýš jeden popisek naráz, nikdy přes tvář, ruce nebo místo, kde se něco děje (TIT-04). Přepis vyprávění do obrazu nepatří (TIT-01).
- Písma jsou daná: Cormorant Garamond nadpisy, EB Garamond text, Pinyon Script rukopis. Háčky zkontroluj na snímku.

## Než se začne kreslit celý film
Vzorová scéna projde čtyřmi otázkami s uživatelem: líbí se kresba? sedí tempo? poznám, kdo to je? chci vědět, co bude dál?
Potom zapiš do `docs/zadani.md` jeden odstavec „takhle vypadá náš film“ a cestu ke třem vzorovým snímkům. Animátor se řídí jimi, ne pamětí.
