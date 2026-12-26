# Licence hudby, zvuků, písem a programů

[Licence MIT](LICENSE) platí pro kód, návody a kreslené kulisy v tomto repozitáři. Všechno ostatní má licenci vlastní.

## Hudba a zvuky v repozitáři
Zatím žádné, kromě těch, které zní v ukázkovém filmu (níž). Do repozitáře smí jen nahrávka, u které je ověřeno, že je **CC0 nebo volné dílo**, a to zvlášť u skladby a zvlášť u nahrávky.
Každý soubor tu musí mít řádek:

| Soubor | Co to je a autor | Interpret | Licence | Odkaz na zdroj | Úpravy | Ověřeno dne |
|---|---|---|---|---|---|---|

## Obrázky v repozitáři
| Soubor | Co to je a autor | Licence |
|---|---|---|
| `ukazka-kovarna.jpg` | snímek zkušební scény z tohoto repozitáře, vymyšlená postava, nakresleno v kódu | MIT |
| `hrebik.jpg`, `banner.jpg` | snímky z ukázkového filmu Hřebík, vymyšlené postavy, nakresleno v kódu | MIT |

## Ukázkový film
Video je ve větvi `ukazka`. Zdroje hudby, ruchů a hlasu jsou vypsané tam v `README.md`.

## Hudba a zvuky ve vašem filmu
Co si stáhnete do svého filmu, má licenci podle svého zdroje. Zapisuje se do `public/music/ZDROJE.md` a `public/sfx/ZDROJE.md`
ve filmu a patří i do závěrečných titulků. Postup je v návodu `skills/rodokmen-film-your-legacy/reference/hudba-a-zvuky.md`.

## Písma
Nejsou přibalená, při práci se načítají z Google Fonts.

| Písmo | K čemu | Licence |
|---|---|---|
| Cormorant Garamond | nadpisy | SIL Open Font License 1.1 |
| EB Garamond | text | SIL Open Font License 1.1 |
| Pinyon Script | rukopis | SIL Open Font License 1.1 |

## Programy, které film potřebuje
Nejsou součástí repozitáře, stahují se při instalaci.

| Program | Licence |
|---|---|
| [Remotion](https://www.remotion.dev) | **vlastní licence:** zdarma pro jednotlivce, neziskovky a firmy do 3 lidí, větší firmy platí ([podmínky](https://www.remotion.dev/license)) |
| prohlížeč pro kreslení (Chrome Headless Shell) | v `package.json` není, Remotion ho stáhne sám při prvním náhledu, asi 300 MB; platí pro něj licence a podmínky Chromu od Googlu |
| ostatní balíčky | podle seznamu v `skills/rodokmen-film-your-legacy/template/package.json`, licence má každý u sebe |

## Hlas
Hlas do repozitáře nepatří žádný, výjimkou je umělý hlas v ukázkovém filmu. Podmínky hlasu, který si zvolíte (vlastní nahrávka, ElevenLabs), popisuje
`skills/rodokmen-film-your-legacy/reference/hlas.md`.

## Převzaté části
Části převzaté ze skillu `rodokmen` a jejich licence jsou v [NOTICE.md](NOTICE.md).
