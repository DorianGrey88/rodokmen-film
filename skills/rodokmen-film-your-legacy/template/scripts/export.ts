/**
 * Export dat z rodokmenu pro film.
 *
 *   npm run export                    data i obrázky
 *   npm run export -- --bez-obrazku   jen data
 *
 * Rodokmen se jen čte. Zapisuje data/video-data.json, data/podklady.json, data/obrazky-seznam.json a public/photos/.
 * Jde spouštět opakovaně, výstup se pokaždé celý přepíše. Ručně se neupravuje.
 * Když by do filmu pronikl údaj o chráněné osobě, nezapíše nic, vypíše věty a skončí s kódem 2.
 */
import fs from "node:fs";
import path from "node:path";
import { pocet } from "./cestina";
import {
  ChybaFilmu,
  jsonNebo,
  jenVolby,
  nactiFilm,
  nactiRodokmen,
  overZapis,
  spust,
  zapisJson,
  type Film,
} from "./lib-rodokmen";
import {
  SEZNAM_OBRAZKU,
  sestavData,
  vypisBlokace,
  type Obrazek,
} from "./lib-rodokmen-film";
import { Soukromi } from "./lib-rodokmen-soukromi";
import { nactiVstup } from "./vstup-kontrola";

const zpracujObrazky = async (
  film: Film,
  obrazky: Obrazek[],
  varovani: string[],
) => {
  let sharp: typeof import("sharp").default;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    throw new ChybaFilmu(
      "Chybí knihovna sharp. Spusť ve složce filmu npm ci, nebo export s volbou --bez-obrazku.",
    );
  }
  const seznamSoubor = path.join(film.slozka, SEZNAM_OBRAZKU);
  const drive = jsonNebo<string[]>(seznamSoubor, []);
  const hotove: string[] = [];
  let nove = 0;
  for (const o of obrazky) {
    const zdroj = o.zdroje.find((f) => fs.existsSync(f));
    if (!zdroj) {
      varovani.push(`Obrázek „${o.klic}“ v rodokmenu není.`);
      continue;
    }
    const cil = overZapis(film, path.join(film.slozka, "public", o.cil));
    fs.mkdirSync(path.dirname(cil), { recursive: true });
    hotove.push(o.cil);
    if (
      drive.includes(o.cil) &&
      fs.existsSync(cil) &&
      fs.statSync(cil).mtimeMs >= fs.statSync(zdroj).mtimeMs
    )
      continue;
    // sharp metadata (GPS, autor) sám zahazuje; rotate() předtím narovná fotku podle nich
    await sharp(zdroj)
      .rotate()
      .resize({ width: film.config.fotky.maxSirka, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(cil);
    nove++;
  }
  // maže se jen to, co dřív vyrobil tento skript; cizí soubory v public/photos nechá být
  for (const f of drive) {
    const cil = path.join(film.slozka, "public", f);
    if (!hotove.includes(f) && fs.existsSync(cil))
      fs.unlinkSync(overZapis(film, cil));
  }
  zapisJson(film, seznamSoubor, hotove);
  return { hotove: hotove.length, nove };
};

spust(async () => {
  jenVolby({ "bez-obrazku": "ano" });
  const film = nactiFilm();
  nactiVstup(film);
  const rod = nactiRodokmen(film);
  const soukromi = new Soukromi(film, rod);
  const v = sestavData(film, rod, soukromi);

  const stavy = Object.keys(rod.site.people).map((s) => soukromi.stav(s).stav);
  const kolik = (s: string) => stavy.filter((x) => x === s).length;
  console.log(
    `Ochrana: žijící ${kolik("zijici")} a možná žijící ${kolik("nejasna")} (jen křestním jménem), nedávno zemřelí ${kolik("nedavno")}, bez omezení ${kolik("volna")}.`,
  );

  const bocni = soukromi.nejasniBocni().length;
  if (bocni)
    console.log(
      `K tomu ${pocet(bocni, "sourozenec nebo jiný příbuzný", "sourozenci nebo jiní příbuzní", "sourozenců a jiných příbuzných")}, u kterých se neví, jestli žijí: také chránění.`,
    );

  if (v.blokace.length) {
    console.error(
      `\nZASTAVENO, nic jsem nezapsal. Tyto texty by prozradily chráněnou osobu:\n${vypisBlokace(v.blokace)}\n`,
    );
    console.error(
      "U každého se zeptej uživatele a zapiš rozhodnutí do soukromi.local.json (postup: reference/soukromi.md):",
    );
    console.error(
      "  text film nepoužije → jeho označení (za ■) do „vynechat“; věta je v pořádku → celou větu do „texty“; souhlas s podrobnostmi → „osoby“.",
    );
    console.error(
      "Napoprvé je to běžné, nic se nepokazilo. Po zapsání rozhodnutí spusť npm run export znovu; dokud neprojde, film nová data nemá.",
    );
    process.exitCode = 2;
    return;
  }
  zapisJson(film, path.join(film.slozka, "data/video-data.json"), v.data);
  zapisJson(film, path.join(film.slozka, "data/podklady.json"), v.podklady);
  const d = v.data;
  console.log(
    `✔ data/video-data.json: ${pocet(d.people.length, "osoba", "osoby", "osob")}, ${pocet(d.places.length, "místo", "místa", "míst")}, ${pocet(d.moves.length, "přesun", "přesuny", "přesunů")}, ${pocet(d.events.length, "událost", "události", "událostí")}, ${pocet(d.stories.length, "příběh", "příběhy", "příběhů")}`,
  );
  if (!process.argv.includes("--bez-obrazku")) {
    const o = await zpracujObrazky(film, v.obrazky, v.varovani);
    console.log(
      `✔ public/photos: ${pocet(o.hotove, "obrázek", "obrázky", "obrázků")} (nově ${o.nove})`,
    );
  }
  if (v.pocty.vynechanychUdaju)
    console.log(
      `  Kvůli ochraně vynecháno ${pocet(v.pocty.vynechanychUdaju, "údaj", "údaje", "údajů")} u jinak volných osob.`,
    );
  if (v.pocty.vynechanychVyrezu)
    console.log(
      `  Kvůli ochraně vynecháno ${pocet(v.pocty.vynechanychVyrezu, "výřez", "výřezy", "výřezů")} zápisů.`,
    );
  if (kolik("nejasna") || bocni)
    console.log("  Možná žijící vypíše npm run soukromi -- --koho-se-zeptat");
  if (v.neznamaMista.size)
    console.log(
      `  Místa bez souřadnic (doplň do ${film.config.mista.doplnek}): ${[
        ...v.neznamaMista,
      ]
        .sort((a, b) => b[1] - a[1])
        .map(([n, c]) => `${n} (${c}×)`)
        .join(", ")}`,
    );
  for (const w of new Set(v.varovani)) console.warn(`⚠ ${w}`);
});
