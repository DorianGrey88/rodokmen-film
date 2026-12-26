#!/usr/bin/env node
/**
 * Podklady pro film bez skillu rodokmen: ze stromu v GEDCOM, nebo jen z rozhovoru, vzpomínek a fotek.
 * Vyrobí složku podkladů, kterou film čte stejně jako rodokmen.
 *
 *   node vstup.mjs <složka podkladů> --gedcom <strom.ged>   založí podklady ze stromu (nebo strom vymění za novější)
 *   node vstup.mjs <složka podkladů> --rucne                založí prázdný rodina.json k vyplnění
 *   node vstup.mjs <složka podkladů>                        převede znovu; po každé změně rodina.json
 *   node vstup.mjs <složka podkladů> --hledat "Jan Novák"   najde lidi ve stromu a jejich id
 *
 * Kód 0 = hotovo, 2 = zastaveno, zbývají otázky pro člověka (data se nezapsala), 1 = chyba.
 * Upravuje se jen rodina.json. Strom se kopíruje a nemění, z internetu se nic nestahuje.
 * Kde a jak: reference/bez-rodokmenu.md.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hledej, sestav } from "./vstup-data.mjs";
import { ChybaVstupu, zGedcomu } from "./vstup-gedcom.mjs";

const VERZE_VSTUPU = 1;
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RODINA = "rodina.json";
const STROM = "strom.ged";
const ZNACKA = "vstup.json";
const otisk = (b) => createHash("sha256").update(b).digest("hex").slice(0, 20);
const uvnitr = (a, b) => {
  const r = path.relative(b, a);
  return r === "" || (!r.startsWith("..") && !path.isAbsolute(r));
};

const PRAZDNA = {
  verze: VERZE_VSTUPU,
  nazev: "",
  puvod: "",
  hlavniOsoba: "",
  lide: [],
  svatby: [],
  vzpominky: [],
  fotky: [],
  mista: [],
  dalsiZijici: [],
  rody: {},
  potvrzeno: [],
};

const obrazek = (soubor) => {
  const b = Buffer.alloc(16);
  const f = fs.openSync(soubor, "r");
  try {
    fs.readSync(f, b, 0, 16, 0);
  } finally {
    fs.closeSync(f);
  }
  return (
    (b[0] === 0xff && b[1] === 0xd8) ||
    b.toString("latin1", 1, 4) === "PNG" ||
    b.toString("latin1", 8, 12) === "WEBP" ||
    /^(?:II\*\0|MM\0\*)/.test(b.toString("latin1", 0, 4))
  );
};

/** 1 člověk, 3 lidé, 5 lidí. Skill nemá společný kód s šablonou filmu, proto tu je znovu. */
const pocet = (n, jeden, dva, pet) =>
  `${n} ${n === 1 ? jeden : n >= 2 && n <= 4 ? dva : pet}`;

const hlavni = () => {
  const args = process.argv.slice(2);
  const volby = {};
  const volne = [];
  for (let i = 0; i < args.length; i++)
    if (["--gedcom", "--hledat"].includes(args[i])) {
      if (!args[i + 1] || args[i + 1].startsWith("--"))
        throw new ChybaVstupu(`Za ${args[i]} chybí hodnota.`);
      volby[args[i]] = args[++i];
    } else if (args[i] === "--rucne") volby["--rucne"] = true;
    else if (args[i].startsWith("--"))
      throw new ChybaVstupu(`Neznámá volba ${args[i]}.`);
    else volne.push(args[i]);
  if (volne.length !== 1)
    throw new ChybaVstupu(
      "Čekám jednu složku podkladů. Cestu s mezerami dej do uvozovek.",
    );
  const slozka = path.resolve(volne[0]);
  const f = (...x) => path.join(slozka, ...x);
  const zapis = (rel, data) => {
    fs.mkdirSync(path.dirname(f(rel)), { recursive: true });
    fs.writeFileSync(
      f(rel),
      typeof data === "string" || Buffer.isBuffer(data)
        ? data
        : JSON.stringify(data, null, 2) + "\n",
    );
  };

  // ---------- složka ----------
  if (uvnitr(slozka, SKILL))
    throw new ChybaVstupu(
      "Podklady nesmějí ležet ve složce skillu, aktualizace by je smazala.",
    );
  const existuje = fs.existsSync(f(RODINA));
  if (!existuje) {
    if (
      fs.existsSync(slozka) &&
      fs
        .readdirSync(slozka)
        .some((x) => ![".DS_Store", "desktop.ini"].includes(x))
    )
      throw new ChybaVstupu(
        "Složka není prázdná a nejsou to podklady filmu. Zvol novou, ať nic nepřepíšu.",
      );
    if (!volby["--gedcom"] && !volby["--rucne"])
      throw new ChybaVstupu(
        "Složka zatím neexistuje. Přidej --gedcom <soubor>, nebo --rucne.",
      );
  }
  // strom se nejdřív přečte, teprve potom se něco zakládá
  let strom = null;
  if (volby["--gedcom"]) {
    const zdroj = path.resolve(volby["--gedcom"]);
    if (!fs.existsSync(zdroj))
      throw new ChybaVstupu(`Soubor ${zdroj} neexistuje.`);
    const bajty = fs.readFileSync(zdroj);
    strom = zGedcomu(bajty);
    if (zdroj !== f(STROM)) zapis(STROM, bajty);
  } else if (fs.existsSync(f(STROM)))
    strom = zGedcomu(fs.readFileSync(f(STROM)));
  if (!existuje) {
    zapis(RODINA, PRAZDNA);
    zapis(".gitignore", "# rodinná data do gitu nepatří\n*\n");
    if (
      /OneDrive|Dropbox|iCloud|Mobile Documents|Google ?Drive|CloudStorage/i.test(
        slozka,
      )
    )
      console.log(
        "⚠ Složka je v synchronizovaném úložišti, data rodiny odejdou do cloudu. Lepší je místo mimo něj.",
      );
  }
  if (volby["--hledat"]) {
    if (!strom)
      throw new ChybaVstupu(
        "Hledat jde jen ve stromu z GEDCOM; ručně zadaní lidé jsou v rodina.json.",
      );
    const n = hledej(strom, volby["--hledat"]);
    console.log(
      n.length
        ? n.slice(0, 40).join("\n") +
            (n.length > 40
              ? `\n… a dalších ${n.length - 40}, upřesni dotaz`
              : "")
        : "Nikoho takového jsem ve stromu nenašel.",
    );
    return 0;
  }
  if (!existuje && !strom) {
    console.log(
      `Založeno: ${slozka}\nVyplň ${RODINA} z rozhovoru (vzor: reference/bez-rodokmenu.md) a spusť příkaz znovu bez --rucne.`,
    );
    return 0;
  }

  // ---------- převod ----------
  const text = fs.readFileSync(f(RODINA), "utf8").replace(/^\uFEFF/, "");
  let rodina;
  try {
    rodina = JSON.parse(text);
  } catch (e) {
    throw new ChybaVstupu(
      `${RODINA} není platný JSON (chybí čárka nebo uvozovka?): ${e.message}`,
    );
  }
  if (rodina?.verze !== VERZE_VSTUPU)
    throw new ChybaVstupu(`${RODINA} musí mít "verze": ${VERZE_VSTUPU}.`);
  const { nejasnosti, vystup } = sestav(strom, rodina);
  for (const x of vystup?.fotky ?? []) {
    x.cesta = path.resolve(slozka, x.soubor);
    const potiz = !fs.existsSync(x.cesta)
      ? "soubor neexistuje"
      : !obrazek(x.cesta)
        ? "formát neumím (HEIC z iPhonu ulož jako JPG)"
        : null;
    if (potiz)
      nejasnosti.unshift({
        id: `fotka:${x.klic}`,
        vaha: "stop",
        text: `Fotka „${x.klic}“: ${potiz}.`,
      });
  }
  const stop = nejasnosti.filter((n) => n.vaha === "stop");
  const info = nejasnosti.filter((n) => n.vaha === "info");
  if (strom) {
    const h = strom.hlaseni;
    console.log(
      `Strom: GEDCOM ${h.verze || "bez verze"}${h.program ? `, ${h.program}` : ""}, kódování ${h.kodovani}, ${pocet(strom.lide.length, "člověk", "lidé", "lidí")}.`,
    );
    const n = Object.entries(h.neprevedene).map(([k, v]) => `${k} (${v}×)`);
    if (n.length) console.log(`  Schválně jsem nepřevzal: ${n.join(", ")}.`);
    if (h.fotky)
      console.log(
        `  Strom odkazuje na ${pocet(h.fotky, "fotku nebo přílohu", "fotky nebo přílohy", "fotek nebo příloh")}. Nic nestahuji; co chceš ve filmu, přidej do „fotky“.`,
      );
    if (h.vadne)
      console.log(
        `  Správný tvar ${h.vadne === 1 ? "neměl" : h.vadne < 5 ? "neměly" : "nemělo"} ${pocet(h.vadne, "řádek", "řádky", "řádků")}, text jsem připojil k předchozímu.`,
      );
  }
  const vypis = (r, n = 40) =>
    r
      .slice(0, n)
      .map(
        (x) =>
          `  ■ ${x.id}\n      ${x.text}${x.lzePotvrdit && x.vaha === "stop" ? "\n      (když to tak opravdu je: zapiš id, kdo a kdy do „potvrzeno“)" : ""}`,
      )
      .join("\n") + (r.length > n ? `\n  … a dalších ${r.length - n}` : "");
  if (stop.length) {
    console.error(
      `\nZASTAVENO, data filmu jsem nezapsal. Zeptej se uživatele, odpovědi zapiš do ${RODINA} a spusť příkaz znovu:\n${vypis(stop)}`,
    );
    if (stop.some((x) => x.id === "hlavni-osoba") && strom)
      console.error(
        `  Id najdeš takhle: node vstup.mjs "${slozka}" --hledat "Jméno Příjmení"`,
      );
    return 2;
  }

  // zdroj webového exportu (site.json) se zapisuje poslední: film podle času pozná, že je aktuální
  zapis(
    "data/osoby.py",
    "# Není to projekt skillu rodokmen. Podklady vyrobil tools/vstup.mjs skillu rodokmen-film-your-legacy;\n# soubor je tu jen proto, aby je film četl stejnou cestou. Upravuje se rodina.json.\n",
  );
  zapis(".skill_verze", `vstup-${VERZE_VSTUPU}\n`);
  zapis("data/zajimavosti.md", vystup.zajimavosti);
  zapis("data/udaje_od_rodiny.md", vystup.odRodiny);
  zapis("data/mista.json", vystup.tvary);
  zapis("data/dokumenty.json", vystup.dokumenty);
  zapis("soukromi-navrh.json", vystup.souhlasy);
  const drive = fs.existsSync(f("zdroje")) ? fs.readdirSync(f("zdroje")) : [];
  for (const x of drive)
    if (!vystup.fotky.some((y) => `${y.klic}.jpg` === x))
      fs.rmSync(f("zdroje", x));
  for (const x of vystup.fotky) {
    // přípona je jen jméno, film pozná formát podle obsahu
    const kam = f("zdroje", `${x.klic}.jpg`);
    if (path.resolve(x.cesta) === kam) continue;
    fs.mkdirSync(f("zdroje"), { recursive: true });
    fs.copyFileSync(x.cesta, kam);
  }
  zapis("web/src/data/site.json", vystup.site);
  zapis(ZNACKA, {
    _popis:
      "Vyrábí tools/vstup.mjs, neupravovat. Podle otisků se pozná, že se podklady od převodu změnily.",
    verze: VERZE_VSTUPU,
    druh: strom ? "gedcom" : "rucne",
    otisky: {
      [RODINA]: otisk(fs.readFileSync(f(RODINA))),
      ...(strom ? { [STROM]: otisk(fs.readFileSync(f(STROM))) } : {}),
    },
    adresy: vystup.adresy,
  });
  const p = vystup.pocty;
  console.log(
    `✔ Podklady hotové: předků ${p.predku}, generací ${p.generaci}, vzpomínek ${rodina.vzpominky?.length ?? 0}, fotek ${vystup.fotky.length}.`,
  );
  console.log(
    `  Mohou žít: ${pocet(p.mozneZijicich, "člověk", "lidé", "lidí")} ze zadaných; film je chrání, i když v něm nebudou.`,
  );
  if (p.mimo)
    console.log(
      `  Film nedostane ${pocet(p.mimo, "dávného vzdáleného příbuzného", "dávné vzdálené příbuzné", "dávných vzdálených příbuzných")}, bere předky hlavní osoby a jejich sourozence.`,
    );
  if (info.length)
    console.log(`\nK DOPTÁNÍ (práci to nestaví):\n${vypis(info, 15)}`);
  const s = vystup.souhlasy;
  if (Object.keys(s.osoby).length + Object.keys(s.fotky).length)
    console.log(
      "\nSvolení k osobám a fotkám jsou v soukromi-navrh.json. Nový film je převezme sám; do hotového je po kontrole přepiš do soukromi.local.json.",
    );
  console.log(
    "\nDál: nový film se zakládá přes tools/novy_film.mjs s --rodokmen <tato složka>; v hotovém filmu spusť npm run export.",
  );
  return 0;
};

try {
  process.exitCode = hlavni();
} catch (e) {
  console.error(e instanceof ChybaVstupu ? `✖ ${e.message}` : e);
  process.exitCode = 1;
}
