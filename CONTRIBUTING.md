# Jak přispět

Nejvíc pomůže nová **kulisa**: mlýn, statek, světnice, hospoda, nádraží. A zpráva o tom, kde jste se s filmem zasekli.
Programovat umět nemusíte, stačí popsat, co se stalo.

## Než cokoli pošlete
**Počítejte s tím, že repozitář bude veřejný. Co jednou odejde, nejde vzít zpátky.** Neposílejte:
- jména, místa, data, fotky ani zápisy ze své rodiny, ani u zemřelých,
- celý svůj film, `data/`, `docs/`, soubor GEDCOM, klíče a hesla,
- snímky obrazovky, na kterých je něco z toho vidět.

V příkladech vystupují jen vymyšlení Novákovi.

## Chyba nebo nápad
Založte [issue](../../issues/new/choose). Chybový výpis před odesláním přečtěte: bývá v něm cesta s vaším jménem.

## Kulisa
Postup kreslení je v [`nova-kulisa.md`](skills/rodokmen-film-your-legacy/reference/nova-kulisa.md),
příprava k odeslání v [`sdileni-kulis.md`](skills/rodokmen-film-your-legacy/reference/sdileni-kulis.md).

Přijmeme ji, když:
- [ ] je nakreslená v kódu, bez cizích obrázků a písem,
- [ ] nic v ní neukazuje na skutečnou rodinu, dům ani ves,
- [ ] na začátku souboru je, co kreslí, doba a kraj, měřítko a dobré záběry,
- [ ] postava 170 cm vedle ní vypadá správně,
- [ ] za okrajem kresby není prázdno,
- [ ] je u ní napsané, z čeho vychází doba, nebo že to nevíte,
- [ ] přiložený obrázek je z vymyšlené scény.

## Hudba a zvuky
Jen nahrávka CC0 nebo volné dílo, ověřené zvlášť u skladby a zvlášť u nahrávky, s řádkem v [`ASSETS-LICENSES.md`](ASSETS-LICENSES.md).

## Kontrola u vás
Stačí Node 22.18 a novější, nic se neinstaluje.
```
node .github/kontrola-prispevku.mjs
node --no-warnings --import ./tests/spustit-ts.mjs --test tests/*.test.ts
```
Totéž proběhne samo u každého návrhu změny. Zelená znamená, že se nenašlo nic nápadného; soubor si přesto přečte člověk.

## Licence
Odesláním souhlasíte, že příspěvek vyjde pod [licencí MIT](LICENSE) a že je opravdu váš. Pomáhal-li s kresbou Claude, napište to.
