/**
 * Kontrola soukromí před namluvením a před renderem.
 *
 *   npm run soukromi                        zkontroluje scénář, popisky, titulky, názvy souborů a obrázky
 *   npm run soukromi -- --pred hlas         totéž a připomene, kam text odchází
 *   npm run soukromi -- --jen-text          zkontroluje jen texty ze standardního vstupu (JSON, seznam vět); volá ji hlas:namluv
 *   npm run soukromi -- --koho-se-zeptat    vypíše osoby, u kterých data nestačí rozhodnout
 *
 * Kód 0 = smí se pokračovat, 2 = nález, 1 = kontrola neproběhla (i to znamená nepokračovat).
 * Jiné skripty ji volají takto: spusť `tsx scripts/soukromi.ts` a při nenulovém kódu skonči.
 */
import fs from "node:fs";
import { pocet } from "./cestina";
import {
  jenVolby,
  nactiFilm,
  nactiRodokmen,
  spust,
  volba,
} from "./lib-rodokmen";
import { vypisBlokace, zkontrolujFilm } from "./lib-rodokmen-film";
import { Soukromi } from "./lib-rodokmen-soukromi";
import { nactiVstup } from "./vstup-kontrola";

spust(() => {
  jenVolby({ "koho-se-zeptat": "ano", "jen-text": "ano", pred: "text" });
  const film = nactiFilm();
  const vstup = nactiVstup(film);
  const rod = nactiRodokmen(film);
  const soukromi = new Soukromi(film, rod);
  for (const w of [...rod.upozorneni, ...soukromi.upozorneni])
    console.warn(`⚠ ${w}`);

  if (process.argv.includes("--koho-se-zeptat")) {
    const nejasni = Object.values(rod.site.people).filter(
      (p) => soukromi.stav(p.slug).stav === "nejasna",
    );
    const bocni = soukromi.nejasniBocni();
    if (!nejasni.length && !bocni.length)
      console.log("U všech osob je jasné, jestli jsou chráněné.");
    if (nejasni.length)
      console.log(
        `PŘEDCI: zeptej se uživatele, jestli a kdy zemřeli (odpověď do soukromi.local.json, „zemreliPotvrzeni“: {"osoba": "…", "rok": …}):`,
      );
    for (const p of nejasni)
      console.log(`  ${p.slug} – ${p.rel}; ${soukromi.stav(p.slug).duvod}`);
    if (bocni.length)
      console.log(
        `${nejasni.length ? "\n" : ""}SOUROZENCI A DALŠÍ PŘÍBUZNÍ: ${
          vstup
            ? "odpověď do rodina.json v podkladech, u toho člověka „umrti“: {„kdy“: rok} nebo „zije“: true; potom převod a npm run export"
            : "odpověď patří do rodokmenu (skill rodokmen): ke jménu příbuzného doplnit roky, např. „(1865–1920)“, obnovit webový export a tady npm run export"
        }. Bez odpovědi zůstávají chránění, práci to nestaví:`,
      );
    for (const b of bocni)
      console.log(`  ${b.jmeno} – ${b.vztah || "příbuzný"}, u osoby ${b.komu}`);
    return;
  }

  if (process.argv.includes("--jen-text")) {
    const texty = JSON.parse(fs.readFileSync(0, "utf8")) as string[];
    // psaná a vyslovená podoba se liší jen o pár slov: stejný nález stačí jednou
    const videne = new Set<string>();
    const nalezy = texty
      .flatMap((t) => soukromi.hledej(t, { citlive: true }))
      .filter((n) => {
        const klic = `${n.popis}|${n.veta}`;
        return !videne.has(klic) && videne.add(klic);
      });
    if (nalezy.length) {
      console.error(
        `✖ SOUKROMÍ: v textu je, co ven nesmí:\n${vypisBlokace([{ id: "text pro hlas", nalezy }])}\n\nUprav text, nebo po výslovném souhlasu uživatele zapiš celou větu do soukromi.local.json → „texty“ (reference/soukromi.md).`,
      );
      process.exitCode = 2;
      return;
    }
    console.log("✔ Soukromí: v textu pro hlas není údaj o chráněné osobě.");
    return;
  }

  const nalezy = zkontrolujFilm(film, rod, soukromi);
  if (nalezy.length) {
    console.error(
      `✖ SOUKROMÍ: ${pocet(nalezy.length, "místo", "místa", "míst")} k vyřešení. Do té doby nenamlouvej ani nerenderuj:\n${vypisBlokace(nalezy)}`,
    );
    console.error(
      "\nUprav text, nebo po výslovném souhlasu uživatele zapiš celou větu do soukromi.local.json → „texty“ (reference/soukromi.md).",
    );
    process.exitCode = 2;
    return;
  }
  console.log(
    "✔ Soukromí: ve scénáři, popiscích, titulcích ani názvech souborů není údaj o chráněné osobě.",
  );
  if (volba("pred") === "hlas")
    console.log(
      "  Text pro ElevenLabs odchází cizí službě. Uživatel to musí vědět předem.",
    );
});
