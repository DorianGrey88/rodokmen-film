#!/usr/bin/env node
/**
 * Kontrola příspěvku: kulisy bez rodinných údajů, žádné soukromé ani nelicencované soubory. Bez instalace, jen Node.
 *
 *   node .github/kontrola-prispevku.mjs                 celý repozitář, jak ho vidí git (i nové soubory)
 *   node .github/kontrola-prispevku.mjs soubor.tsx …    jen vyjmenované soubory
 *
 * Kód 0 = v pořádku, 1 = nález. Jména pozná jen podle seznamu častých křestních jmen a tvaru „Jméno Příjmení“,
 * takže zelená neznamená, že se kód nemusí přečíst.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SABLONA = "skills/rodokmen-film-your-legacy/template/";
const NEJVIC_KB = 1500;

const JMENA =
  "Adam|Adéla|Alena|Alois|Aloisie|Anežka|Anna|Antonín|Antonie|Barbora|Blanka|Bohumil|Božena|Dana|Dorota|Eliška|Emil|Emilie|Eva|Ferdinand|František|Františka|Hana|Helena|Ignác|Ivana|Jakub|Jan|Jana|Jaroslav|Jaroslava|Jiří|Jiřina|Josef|Josefa|Jozef|Karel|Kateřina|Ladislav|Ludmila|Magdaléna|Marie|Mária|Markéta|Martin|Matěj|Miloslav|Miroslav|Oldřich|Ondřej|Pavel|Petr|Rosalie|Rudolf|Stanislav|Terezie|Tomáš|Václav|Věra|Vincenc|Vladimír|Vojtěch|Zdeněk|Žofie";
const V = "\\p{Lu}[\\p{Ll}]+";
/** vymyšlená rodina ukázky smí být všude; ostatní dvojice jsou názvy písem a míst */
const SMI = /Nov[áa]k|Garamond|Script|Jindřich Šarš/u;

/** @returns {string[]} nálezy v jednom souboru */
export const zkontroluj = (rel, obsah) => {
  const out = [];
  const nazev = path.posix.basename(rel);
  const hlas = (radek, co) =>
    out.push(`${rel}${radek ? `:${radek}` : ""}: ${co}`);
  if (/^\.env(\.|$)/.test(nazev))
    hlas(0, "soubor s klíči do repozitáře nepatří");
  if (
    (/\.(ged|gedcom)$/i.test(nazev) && !rel.startsWith("tests/fixtures/")) ||
    /^(soukromi\.local|film\.config)\.json$/.test(nazev)
  )
    hlas(0, "rodinná data do repozitáře nepatří");
  if (
    /\.(jpe?g|png|webp|gif|heic|tiff?|mp4|mov|webm|wav|mp3|m4a|ogg|flac|pdf|zip)$/i.test(
      nazev,
    )
  ) {
    const licence = path.join(KOREN, "ASSETS-LICENSES.md");
    if (
      !fs.existsSync(licence) ||
      !fs.readFileSync(licence, "utf8").includes(nazev)
    )
      hlas(
        0,
        "obrázek, zvuk nebo video bez řádku v ASSETS-LICENSES.md (autor, licence, odkaz)",
      );
    return out;
  }
  if (typeof obsah !== "string") return out;
  if (obsah.length > NEJVIC_KB * 1024 && !rel.startsWith("tests/fixtures/"))
    hlas(0, `soubor má přes ${NEJVIC_KB} kB`);

  const kulisa = new RegExp(
    `^${SABLONA}src/(sets|scenes|vystupy)/.+\\.tsx?$`,
  ).test(rel);
  obsah.split(/\r?\n/).forEach((r, i) => {
    const n = i + 1;
    if (
      /[\w.+-]+@(?!users\.noreply\.github\.com|example\.(?:org|com))[\w-]+\.(?!png|jpg|svg)[a-z]{2,}/i.test(
        r,
      ) &&
      !/@(remotion|types)\//.test(r)
    )
      hlas(n, "e-mailová adresa");
    if (
      /([A-Z]:[\\/]Users[\\/]|\/Users\/|\/home\/)[\p{L}\p{N}._-]+/u.test(r) &&
      !/\/(Users|home)\/(jmeno|jméno|runner)/.test(r)
    )
      hlas(n, "cesta v něčím počítači");
    if (!kulisa) return;
    if (/Math\.random/.test(r))
      hlas(n, 'Math.random rozbliká obraz, použij random("semínko")');
    if (/(href|src|url\()\s*[=("'{]*\s*["'(]?(https?:|data:image)/.test(r))
      hlas(n, "obrázek zvenku nebo vložený do kódu; kulisa se kreslí");
    if (/<(text|tspan)\b[^>]*>[^<{]*\p{L}{2}/u.test(r))
      hlas(n, "nápis natvrdo v kresbě; předej ho jako vstup komponenty");
    const cisty = r.replace(/import .*from.*/, "");
    const j = cisty.match(
      new RegExp(`(?<![\\p{L}\\d])(${JMENA})(?![\\p{L}\\d])`, "u"),
    );
    const d = cisty.match(
      new RegExp(
        `(?<![\\p{L}.])${V} ${V}(?:ov[áé]|sk[ýá]|[ýá])?(?![\\p{L}])`,
        "u",
      ),
    );
    if (j && !SMI.test(r))
      hlas(
        n,
        `křestní jméno „${j[0]}“; kulisa má mít obecné popisy (kovář, babička)`,
      );
    else if (d && !SMI.test(r))
      hlas(n, `„${d[0]}“ vypadá jako jméno nebo místo`);
  });
  if (kulisa && rel.includes("/sets/") && !/^\s*(\/\*\*|\/\/)/.test(obsah))
    hlas(
      1,
      "kulisa nemá na začátku popis (co kreslí, dobré záběry, odkud svítí)",
    );
  return out;
};

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const soubory =
    process.argv.length > 2
      ? process.argv.slice(2).map((f) => path.relative(KOREN, path.resolve(f)))
      : execFileSync(
          "git",
          ["-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard"],
          { cwd: KOREN, encoding: "utf8" },
        )
          .split("\n")
          .filter(Boolean);
  const nalezy = soubory.flatMap((f) => {
    const cely = path.join(KOREN, f);
    if (!fs.existsSync(cely) || !fs.statSync(cely).isFile()) return [];
    return zkontroluj(
      f.split(path.sep).join("/"),
      fs.readFileSync(cely, "utf8"),
    );
  });
  for (const x of nalezy) console.log(x);
  console.log(
    nalezy.length
      ? `\nNálezů: ${nalezy.length}`
      : `V pořádku, souborů: ${soubory.length}`,
  );
  process.exit(nalezy.length ? 1 : 0);
}
