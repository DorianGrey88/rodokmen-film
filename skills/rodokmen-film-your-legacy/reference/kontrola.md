# Kontrola před předáním

Nic, co má uživatel vidět, k němu nejde bez kontroly, ani „jen malá oprava“. Kontroluje někdo jiný než ten, kdo to dělal (SPO-04).
Kontrola říká, **co je špatně**. Jestli je film dobrý, říká porota (`porota.md`).

## Kdy a jak důkladně
| Co se předává | Stroje | Agent `kontrola-filmu` | Porota |
|---|---|---|---|
| obrázek kulisy | – | rychlý pohled producenta | ne |
| hotová scéna | check, soukromi, arch | scéna a oba švy | ne |
| hrubý střih | check, soukromi | srozumitelnost, pořadí, jména | ano, jen příběh a tempo |
| celý film | všechno | celý film | ano |
| drobná úprava (slovo, popisek, hlasitost) | check, soukromi | ne hned, zkontroluje se s další dávkou; uživateli řekni „agent to ještě neviděl“ | ne |
| oprava | check, soukromi | změněná místa, jejich švy, stejné chyby jinde | jen když se změnil příběh |

## Pořadí
1. **Soukromí:** `npm run soukromi`. Kód jiný než 0 = stát, `soukromi.md`.
2. **Fakta:** `npm run fakta`. Kód 3 = v rodokmenu se něco změnilo, `doplneni-faktu.md`.
3. **Scénář:** `npm run check -- --prisne`. Upozornění jsou s `--prisne` chybou.
4. **Kód:** `npm run lint`.
5. **Obraz scény:** `npm run nahled -- <číslo>`, potom `--kotvy`.
6. **Pohyb:** `npm run nahled -- <číslo> --video`, u celku `npm run film -- --scale 0.5`.
7. **Měření:** `npm run skoky -- <video>`, `npm run zvuk -- <video>`, s hlasem `npm run pomer`. U celku `npm run balicek -- <video>`: archy, švy a text s časy pro agenta i porotu.
8. **Agent.** V zadání: rozsah, cesta k videu, co se změnilo, na co se nesahá, celá cesta `NAVOD`. Záměr scény mu předem neprozrazuj.
9. **Opravy.** Kritické a důležité všechny. Drobnosti, když nestojí novou kulisu. U každé hledej totéž v celém filmu (SPO-03).
10. U celého filmu ještě nový agent v režimu `postup`: projde práci producenta (zadání, schválení, útrata, stav), ne obraz.
11. **Znovu** od bodu 1 na změněných místech. Kontrola starší než poslední změna neplatí.

Úleva u drobné úpravy neplatí pro soukromí, fakta a nový záběr. Text předtím stejně projde dramaturgem.

Zelené skripty neznamenají dobrý film: kotvy mohou sedět, a ruka přitom být větší než hlava.

## Na co se dívat nejdřív
| Chyba | Jak ji najít | Pravidlo |
|---|---|---|
| ruka větší než obličej, ruka odnikud | snímek zblízka, změřit v bodech | POS-01, POS-02 |
| dva obličeje přes sebe, zbytek po výměně | po dvou snímcích kolem výměny | POS-03, POS-04 |
| probliknutí na švu | `skoky`; `svy-*.jpg` z balíčku | PRE-01, PRE-05 |
| mluví se o věci, která není vidět | arch s `--kotvy` | KAM-03 |
| nic se neděje, a je ticho | `check`, video v půlce | TEM-01, TEM-03 |
| kolo, voda nebo stín opačně | krátké video | FYZ-02, FYZ-03 |
| předmět z jiné doby | dobová karta | DOB-03 |
| věk nebo pořadí nesedí | přepočítat z dat | PRA-03 |
| popisek krátce nebo přes tvář | `check`, snímek | TIT-04 |

## Předání uživateli
```
Hotovo: <co> · <délka> · <soubor>
Změnilo se: <3–5 bodů>
Zkontrolováno: <stroje, agent, porota – výsledek>
Neověřeno: <co nikdo neviděl nebo neposlouchal>
Prosím podívejte se na: <nejvýš 5 časů a otázek>
```
Připomínky chtěj **najednou po zhlédnutí celku**, s časem. Potom je roztřiď: text / obraz / zvuk / vkus, a ukaž pořadí oprav a dopad.

## Hotový film
1. Všechny brány schválené, `STAV.md` bez otevřených kritických bodů, titulky se zdroji hudby a hlasu.
2. `npm run film` v plné kvalitě. Potom `skoky` a `zvuk` na výsledku a namátkou deset míst obrazu.
3. Uživatel si pustí celek na zařízení, kde se bude promítat.
4. Soubor `out/film/film.mp4` ať zkopíruje na dvě místa. Rodině ho posílá sám. Kam smí, je v zadání.
5. Nabídni **jednu** věc, která může přijít dál: upoutávku nebo titulky před promítáním, knížku po něm (`vystupy.md`), další scény. Zbytek, až se zeptá.
