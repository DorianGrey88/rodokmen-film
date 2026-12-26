# Sdílení kulis

| | |
|---|---|
| **Účel** | mlýn nakreslený pro jednu rodinu poslouží stovce dalších |
| **Zadání** | která kulisa, jestli uživatel **opravdu chce** zveřejnit, pod jakým jménem |
| **Štáb** | animátor (úklid) → historik (doba) → kontrola (soukromí) |
| **Brány** | souhlas uživatele; čistá kulisa bez rodiny; příspěvek schválený před odesláním |
| **Laťka** | cizí člověk ji použije podle hlavičky souboru a nepozná, čí film to byl |

Nabídni to nejvýš jednou, až po hotovém filmu. Nic neposílej sám: počítej s tím, že repozitář bude veřejný a zpátky se to vzít nedá.

## Postup
1. **Zkopíruj** kulisu do čisté kopie repozitáře, do `skills/rodokmen-film-your-legacy/template/src/sets/`. Neposílej svůj film ani jeho historii.
2. **Zobecni.** „Mlýn u řeky, kolem 1800“, ne jméno mlynáře a vsi. Nápisy, znaky a jména ven, nebo jako vstup komponenty.
3. **Hlavička souboru:** co kreslí, doba a kraj, měřítko, stavy 0–1, dobré záběry, odkud svítí, čím je doba doložená.
4. **Obrázek nakresli s Novákovými**, ne ze své scény.
5. **Kontrola** v kořeni repozitáře: `node .github/kontrola-prispevku.mjs`. Pozná častá jména, nápisy v kresbě, e-maily, cesty z počítače, cizí obrázky.
   Neobvyklé jméno ani poznatelný dům nepozná, proto si soubor celý přečti.
6. Uživatel vidí výsledek a odešle ho sám, nebo k tomu dá výslovné ano. Šablona se na GitHubu otevře sama, pravidla jsou v `CONTRIBUTING.md`.

## Soukromí: na co se zapomíná
- název souboru a proměnné, komentáře, popisky vrstev, semínka náhody (`random("…")`),
- dům, který celá ves pozná, i když u něj není jméno,
- jméno a e-mail v historii gitu,
- obrázek, na kterém je vidět popisek z filmu.

## Licence
Příspěvek vychází pod licencí MIT: kdokoli ho smí použít i komerčně. Nabídnout jde jen to, co vzniklo kreslením v kódu.
Podle fotky se smí kreslit druh stavby; obkreslená cizí ilustrace ne.

## Typické chyby
- Kulisa závisí na souborech filmu, které v repozitáři nejsou. Zkus ji v čerstvé šabloně.
- Funguje jen na záběr jedné scény, o kus vedle je prázdno.
- Doba od oka. Napiš, z čeho vychází, nebo že to nevíš.

Nevyzkoušeno: tímto postupem zatím nikdo nic neposlal.
