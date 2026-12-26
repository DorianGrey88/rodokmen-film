# Zmrazená ukázková data Novákových

- **Původ:** vymyšlená rodina z ukázky skillu [`rodokmen`](https://github.com/sarsonj/rodokmen-skill) verze 0.13.1.
  Projekt založil `tools/novy_projekt.py --ukazka`, `web/src/data/site.json` vyrobil `tools/export_web.py`. Nic nebylo upraveno.
- **Licence:** MIT, © 2026 Jindřich Šaršon. Celý text je v `NOTICE.md` v kořeni repa.
- **K čemu:** testy ověřují, že film pořád rozumí formátu dat. `data/osoby.py` a obrázky tu schválně nejsou, testy si dělají náhradu.
- **Nové vydání skillu rodokmen:** vyrob export stejně, ulož ho vedle do složky s číslem verze a spusť testy. Když projdou, zvyš
  `OVERENA_VERZE` v `template/scripts/lib-rodokmen.ts` a v `tools/novy_film.mjs`.
