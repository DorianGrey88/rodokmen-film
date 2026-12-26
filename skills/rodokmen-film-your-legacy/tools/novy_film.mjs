#!/usr/bin/env node
/**
 * Založí filmový projekt ze šablony skillu, nebo ho aktualizuje na novou verzi šablony.
 *
 *   node novy_film.mjs <složka filmu> --rodokmen <složka rodokmenu> [--nazev "Název filmu"]
 *   (místo rodokmenu může být složka podkladů z tools/vstup.mjs: GEDCOM, nebo rozhovor a fotky)
 *   node novy_film.mjs <složka filmu>                 aktualizace existujícího projektu
 *   node novy_film.mjs --kontrola [--rodokmen <složka>]   jen prověří počítač a rodokmen, nic nezapíše
 *   … --na-zkousku    vypíše, co by udělal, a nic nezapíše
 *   … --instalovat    na konci spustí npm ci (stahuje z internetu, jen když s tím uživatel souhlasil)
 *   … --ukazka        přidá data vymyšlených Novákových (data/ukazka-*.json)
 *
 * Data uživatele (data/, public/photos, hlas, film.config.json, soukromi.local.json) nikdy nepřepíše.
 * Soubor šablony, který uživatel upravil, také ne: novou verzi odloží do .sablona/nove/ a řekne o tom.
 * Do rodokmenu nezapisuje a zákaz zápisu dá i do .claude/settings.json projektu.
 * Princip „nepřepsat, co člověk upravil“ je převzatý ze skillu rodokmen (tools/novy_projekt.py), MIT, viz NOTICE.md.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SABLONA = path.join(SKILL, "template");
const OVERENA_VERZE = "0.13.1"; // stejná jako v template/scripts/lib-rodokmen.ts, hlídá to test
const OTISKY = ".sablona/otisky.json";
const NEKOPIROVAT =
  /^(node_modules|out|dist|voice-raw|\.docasne|\.sablona)(\/|$)|(^|\/)\.env|\.local(\.|\/|$)|^public\/(photos|voice|animatik)(\/|$)|^data\/ukazka|(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/;
/** Patří uživateli: založí se jen, když chybí. */
const JEHO =
  /^(data\/(?!limity\.json$|script\.schema\.json$)|STAV\.md$|film\.config\.json$|\.claude\/settings\.json$|\.gitignore$)/;

/** Bez těchhle souborů se film nespustí. Kdyby v šabloně chyběly, je plugin nainstalovaný neúplně. */
const POVINNE = [
  "gitignore",
  "package.json",
  "data/script.json",
  "data/video-data.json",
  "data/voice.json",
  "data/limity.json",
];

const konec = (text) => {
  console.error(`✖ ${text}`);
  process.exit(1);
};
const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  console.log(
    fs
      .readFileSync(fileURLToPath(import.meta.url), "utf8")
      .match(/\/\*\*([\s\S]*?)\*\//)[1]
      .replace(/^ \* ?/gm, "")
      .trim(),
  );
  process.exit(0);
}
const S_HODNOTOU = ["--rodokmen", "--nazev"];
const PREPINACE = ["--kontrola", "--na-zkousku", "--instalovat", "--ukazka"];
const volby = {};
const volne = [];
for (let i = 0; i < args.length; i++) {
  if (S_HODNOTOU.includes(args[i])) {
    if (!args[i + 1] || args[i + 1].startsWith("--"))
      konec(`Za ${args[i]} chybí hodnota.`);
    volby[args[i]] = args[++i];
  } else if (PREPINACE.includes(args[i])) volby[args[i]] = true;
  else if (args[i].startsWith("--")) konec(`Neznámá volba ${args[i]}.`);
  else volne.push(args[i]);
}
if (volne.length > 1)
  konec("Čekám jednu složku filmu. Cestu s mezerami dej do uvozovek.");
const nanecisto = Boolean(volby["--na-zkousku"] || volby["--kontrola"]);

// ---------- cesty ----------
const NEROZLISUJE =
  process.platform === "win32" || process.platform === "darwin";
const skutecna = (p) => {
  let z = path.resolve(p);
  const zbytek = [];
  while (!fs.existsSync(z) && path.dirname(z) !== z) {
    zbytek.unshift(path.basename(z));
    z = path.dirname(z);
  }
  return path.join(fs.existsSync(z) ? fs.realpathSync.native(z) : z, ...zbytek);
};
const uvnitr = (cesta, slozka) => {
  const u = (s) =>
    NEROZLISUJE ? skutecna(s).normalize("NFC").toLowerCase() : skutecna(s);
  const r = path.relative(u(slozka), u(cesta));
  return (
    r === "" ||
    (r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r))
  );
};
const json = (p) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
  } catch {
    return konec(
      `Soubor ${p} nejde přečíst jako JSON. Oprav ho, nic jsem nezměnil.`,
    );
  }
};
const otisk = (data) =>
  createHash("sha256")
    .update(
      String(data).includes("\0") ? data : String(data).replace(/\r\n/g, "\n"),
    )
    .digest("hex")
    .slice(0, 20);

// ---------- kontrola počítače ----------
const upozorneni = [];
const potize = [];
const kontrolaPocitace = (kam) => {
  const [a, b] = process.versions.node.split(".").map(Number);
  if (!((a === 20 && b >= 19) || (a === 22 && b >= 13) || a >= 24))
    potize.push(
      `Node.js ${process.versions.node} nestačí. Nainstaluj verzi 24 LTS z https://nodejs.org.`,
    );
  const npm = spawnSync("npm --version", { shell: true, encoding: "utf8" });
  if (npm.status !== 0)
    potize.push(
      "Nenašel jsem npm. Bývá součástí Node.js; přeinstaluj ho a otevři nový terminál.",
    );
  let misto = kam;
  while (!fs.existsSync(misto) && path.dirname(misto) !== misto)
    misto = path.dirname(misto);
  try {
    const d = fs.statfsSync(misto);
    const gb = Math.round((Number(d.bavail) * Number(d.bsize)) / 1e9);
    if (gb < 15)
      upozorneni.push(
        `Na disku je volných jen ${gb} GB, na film počítej aspoň s 15 GB.`,
      );
  } catch {
    upozorneni.push("Volné místo na disku se nepodařilo zjistit.");
  }
  if (os.totalmem() < 7.5e9)
    upozorneni.push("Počítač má méně než 8 GB paměti, render bude pomalý.");
  if (
    /OneDrive|Dropbox|iCloud|Mobile Documents|Google ?Drive|GoogleDrive|Můj disk|My Drive|CloudStorage/i.test(
      kam,
    )
  )
    upozorneni.push(
      "Složka filmu je v synchronizovaném úložišti. Tisíce souborů ho zpomalí a data rodiny odejdou do cloudu; lepší je složka mimo něj.",
    );
  if (process.platform === "win32" && kam.length > 120)
    upozorneni.push(
      "Cesta ke složce je dlouhá, Windows s tím může mít potíže. Zvol kratší.",
    );
  if (process.platform === "darwin")
    upozorneni.push(
      "Na Macu skill zatím nikdo nevyzkoušel. Potíže nahlas v Issues.",
    );
  if (process.platform === "linux")
    upozorneni.push("Na Linuxu skill nikdo nevyzkoušel.");
};

// ---------- kontrola rodokmenu ----------
/** Podklady z tools/vstup.mjs (GEDCOM, rozhovor) místo projektu skillu rodokmen. */
const jeVstup = (r) => fs.existsSync(path.join(r, "rodina.json"));
const kontrolaVstupu = (r) => {
  const znacka = path.join(r, "vstup.json");
  const v = fs.existsSync(znacka) ? json(znacka) : null;
  const zmenene = Object.entries(v?.otisky ?? {}).filter(([f, o]) => {
    const p = path.join(r, f);
    return (
      !fs.existsSync(p) ||
      createHash("sha256")
        .update(fs.readFileSync(p))
        .digest("hex")
        .slice(0, 20) !== o
    );
  });
  if (!v || zmenene.length)
    potize.push(
      "Podklady nejsou převedené, nebo se od převodu změnily. Spusť: node <skill>/tools/vstup.mjs <složka podkladů>.",
    );
  return fs.existsSync(path.join(r, ".skill_verze"))
    ? fs.readFileSync(path.join(r, ".skill_verze"), "utf8").trim()
    : null;
};
const kontrolaRodokmenu = (r) => {
  if (jeVstup(r)) return kontrolaVstupu(r);
  if (!fs.existsSync(path.join(r, "data/osoby.py")))
    konec(
      `Ve složce ${r} není projekt rodokmenu (chybí data/osoby.py). Rodokmen se zakládá skillem rodokmen; strom z GEDCOM nebo vzpomínky připraví tools/vstup.mjs.`,
    );
  const verzeSoubor = path.join(r, ".skill_verze");
  const verze = fs.existsSync(verzeSoubor)
    ? fs.readFileSync(verzeSoubor, "utf8").trim()
    : null;
  if (!verze)
    potize.push(
      "Rodokmen nemá číslo verze, je příliš starý. Aktualizuj ho ve skillu rodokmen.",
    );
  else if (verze !== OVERENA_VERZE)
    upozorneni.push(
      `Rodokmen je ve verzi ${verze}, film je ověřený na ${OVERENA_VERZE}. Tvar dat ověří npm run pripravenost.`,
    );
  const site = path.join(r, "web/src/data/site.json");
  if (!fs.existsSync(site))
    potize.push(
      "Rodokmen nemá webový export. Otevřete složku rodokmenu v Claude Code a napište: Obnov data pro web, chci z nich film. (Příkaz: ve složce web npm run data.)",
    );
  else {
    const s = json(site);
    const chybi = [
      "people",
      "records",
      "places",
      "lines",
      "config",
      "stats",
      "root",
    ].filter((k) => s?.[k] === undefined);
    if (chybi.length)
      potize.push(
        `Webový export rodokmenu má jiný formát, chybí: ${chybi.join(", ")}.`,
      );
    if (
      fs.statSync(path.join(r, "data/osoby.py")).mtimeMs >
      fs.statSync(site).mtimeMs + 1000
    )
      potize.push(
        "Webový export rodokmenu je starší než jeho data. Otevřete složku rodokmenu v Claude Code a napište: Obnov data pro web, chci z nich film. (Příkaz: ve složce web npm run data.)",
      );
  }
  return verze;
};

const soubory = (slozka, rel = "") =>
  fs
    .readdirSync(path.join(slozka, rel), { withFileTypes: true })
    .flatMap((e) => {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (NEKOPIROVAT.test(r)) return [];
      return e.isDirectory() ? soubory(slozka, r) : e.isFile() ? [r] : [];
    });

// ---------- vlastní práce ----------
const cil = volne[0] ? path.resolve(volne[0]) : null;
if (!cil && !volby["--kontrola"]) konec("Chybí složka filmu.");
const konfig = cil ? path.join(cil, "film.config.json") : null;
const existuje = Boolean(konfig && fs.existsSync(konfig));
let rodokmen = volby["--rodokmen"] ? path.resolve(volby["--rodokmen"]) : null;
if (existuje) {
  const zeSouboru = json(konfig)?.rodokmen?.cesta;
  if (typeof zeSouboru !== "string" || !zeSouboru)
    konec("Ve film.config.json chybí rodokmen.cesta.");
  const p = path.resolve(cil, zeSouboru);
  if (rodokmen && skutecna(rodokmen) !== skutecna(p))
    konec(
      "Projekt už patří k jinému rodokmenu. Cestu změň ručně ve film.config.json, nic jsem nepřepsal.",
    );
  rodokmen = p;
}
if (!rodokmen && !volby["--kontrola"])
  konec("Chybí --rodokmen <složka rodokmenu>.");

kontrolaPocitace(cil ?? process.cwd());
let verzeRodokmenu = null;
if (rodokmen) {
  if (!fs.existsSync(rodokmen))
    konec(`Složka rodokmenu ${rodokmen} neexistuje.`);
  // hranice složek se hlídají dřív než cokoli jiného
  if (cil) {
    if (uvnitr(cil, rodokmen))
      konec(
        "Film nesmí ležet uvnitř rodokmenu. Zvol složku vedle něj, do rodokmenu se nic nezapisuje.",
      );
    if (uvnitr(rodokmen, cil))
      konec(
        "Rodokmen nesmí ležet uvnitř filmu. Zvol pro film novou složku vedle něj.",
      );
  }
  verzeRodokmenu = kontrolaRodokmenu(rodokmen);
}
const vypisKontroly = () => {
  for (const p of potize) console.log(`✖ ${p}`);
  for (const u of upozorneni) console.log(`⚠ ${u}`);
  if (!potize.length)
    console.log(`✔ Počítač${rodokmen ? " i rodokmen" : ""} v pořádku.`);
};
if (volby["--kontrola"]) {
  vypisKontroly();
  process.exit(potize.length ? 1 : 0);
}
if (uvnitr(cil, SKILL) || uvnitr(SKILL, cil))
  konec("Film nesmí ležet ve složce skillu, aktualizace by ho smazala.");
if (!fs.existsSync(SABLONA))
  konec("Ve skillu chybí složka template. Přeinstaluj plugin.");
const chybiVSablone = POVINNE.filter(
  (f) => !fs.existsSync(path.join(SABLONA, f)),
);
if (chybiVSablone.length)
  konec(
    `Šablona skillu není úplná, chybí: ${chybiVSablone.join(", ")}. Přeinstaluj plugin, nic jsem nezaložil.`,
  );
/** Ochrana dat v gitu: jediný seznam je v šabloně. */
const GITIGNORE = fs
  .readFileSync(path.join(SABLONA, "gitignore"), "utf8")
  .split(/\r?\n/)
  .map((x) => x.trim())
  .filter((x) => x && !x.startsWith("#"));
if (fs.existsSync(cil) && !fs.statSync(cil).isDirectory())
  konec("Cíl je soubor, ne složka.");
if (
  !existuje &&
  fs.existsSync(cil) &&
  fs
    .readdirSync(cil)
    .some(
      (f) => ![".git", ".gitignore", ".DS_Store", "desktop.ini"].includes(f),
    )
)
  konec(
    "Složka není prázdná a není to projekt filmu. Zvol novou, ať nic nepřepíšu.",
  );
// co se musí vyřešit předem, to se nezakládá: jinak se zbytečně stahují knihovny a film stejně nejde udělat
if (!existuje && potize.length) {
  vypisKontroly();
  konec("Nejdřív vyřeš body se znakem ✖. Projekt jsem nezaložil.");
}

const udelano = { nove: [], aktualizovane: [], odlozene: [], smazane: [] };
const zapis = (rel, data) => {
  const kam = path.join(cil, rel);
  // odkaz (symlink, junction) by mohl vést ven, třeba do rodokmenu
  if (!uvnitr(kam, cil) || uvnitr(kam, rodokmen))
    konec(`Zápis zamítnut, ${rel} vede mimo složku filmu.`);
  if (nanecisto) return;
  fs.mkdirSync(path.dirname(kam), { recursive: true });
  fs.writeFileSync(kam, data);
};
const kdyzChybi = (rel, data) => {
  if (fs.existsSync(path.join(cil, rel))) return;
  zapis(
    rel,
    typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n",
  );
  udelano.nove.push(rel);
};

const stare = fs.existsSync(path.join(cil, OTISKY))
  ? (json(path.join(cil, OTISKY)).soubory ?? {})
  : {};
const otisky = {};
for (const zdroj of soubory(SABLONA)) {
  // .gitignore smí být v šabloně pod jménem „gitignore“, jinak by platil i v repu skillu a vyřadil z něj data šablony
  const rel = zdroj === "gitignore" ? ".gitignore" : zdroj;
  const novy = fs.readFileSync(path.join(SABLONA, zdroj));
  const h = otisk(novy);
  const tady = path.join(cil, rel);
  otisky[rel] = h;
  if (!fs.existsSync(tady)) {
    if (stare[rel] && !JEHO.test(rel)) {
      // uživatel soubor smazal: nevracet ho potichu
      udelano.smazane.push(rel);
      continue;
    }
    zapis(rel, novy);
    udelano.nove.push(rel);
    continue;
  }
  if (JEHO.test(rel)) continue;
  const ted = otisk(fs.readFileSync(tady));
  if (ted === h) continue;
  if (ted === stare[rel]) {
    zapis(rel, novy);
    udelano.aktualizovane.push(rel);
  } else if (stare[rel] !== h) {
    zapis(`.sablona/nove/${rel}`, novy);
    udelano.odlozene.push(rel);
    otisky[rel] = stare[rel] ?? "vlastni"; // dokud ji člověk nepřevezme, hlásit ji dál
  }
}

const relCesta = path
  .relative(skutecna(cil), skutecna(rodokmen))
  .split(path.sep)
  .join("/");
kdyzChybi("film.config.json", {
  rodokmen: {
    cesta: path.isAbsolute(relCesta) ? rodokmen : relCesta,
    overenaVerze: verzeRodokmenu ?? OVERENA_VERZE,
  },
  film: {
    nazev: volby["--nazev"] ?? "",
    podtitul: "",
    delka: "vzorova-scena",
    proKoho: "rodina",
  },
  vetve: { hlavni: [], vynechat: [] },
  soukromi: {
    zijiciNavic: [],
    zemreliPotvrzeni: [],
    ochranaPoUmrtiLet: 30,
    zijiciDoLet: 100,
    souhlasy: "soukromi.local.json",
  },
  fotky: { slozky: ["vyrezy", "zdroje"], prepis: {}, maxSirka: 1920 },
  mista: { doplnek: "data/mista-navic.json" },
  historie: "data/historie.json",
});
/** Svolení, která uživatel zapsal už v podkladech (rodina.json). U rodokmenu nic takového není. */
const svoleni = fs.existsSync(path.join(rodokmen, "soukromi-navrh.json"))
  ? json(path.join(rodokmen, "soukromi-navrh.json"))
  : {};
kdyzChybi("soukromi.local.json", {
  osoby: svoleni.osoby ?? {},
  zapisy: {},
  fotky: svoleni.fotky ?? {},
  texty: [],
  vynechat: [],
  zakazano: [],
  zijiciNavic: [],
  zemreliPotvrzeni: [],
});
kdyzChybi("data/fakta.json", { scenes: {} });
kdyzChybi("data/historie.json", { udalosti: [] });
kdyzChybi("data/mista-navic.json", { aliasy: {}, mista: [] });
kdyzChybi(
  "data/vzpominky.md",
  "# Vzpomínky rodiny\n\n<!-- Každou vzpomínku do vlastního odstavce: kdo ji řekl, kdy, a čí je. Do rodokmenu ji zapíše jen skill rodokmen. -->\n",
);
kdyzChybi(
  "STAV.md",
  "# Stav filmu\n\nFáze: 0. Příprava\n\n## Hotovo\n- projekt založený\n\n## Další krok\n- rozhovor o očekáváních a npm run pripravenost\n",
);
if (volby["--ukazka"]) {
  const ukazka = fs
    .readdirSync(path.join(SABLONA, "data"))
    .filter((x) => x.startsWith("ukazka"));
  if (!ukazka.length)
    upozorneni.push("Ukázková data ve skillu chybí, nic jsem nepřidal.");
  for (const f of ukazka)
    kdyzChybi(
      `data/${f}`,
      fs.readFileSync(path.join(SABLONA, "data", f), "utf8"),
    );
}

// .gitignore: doplnit chybějící ochranu, ostatní řádky nechat
const gi = path.join(cil, ".gitignore");
const radky = fs.existsSync(gi)
  ? fs.readFileSync(gi, "utf8")
  : nanecisto
    ? GITIGNORE.join("\n")
    : "";
const chybiGi = GITIGNORE.filter((r) => !radky.split(/\r?\n/).includes(r));
// výjimka (!soubor) platí jen za svým zákazem, proto se s ním doplní znovu
if (chybiGi.includes("/data/*"))
  chybiGi.push(
    ...GITIGNORE.filter((r) => r.startsWith("!") && !chybiGi.includes(r)),
  );
if (chybiGi.length)
  zapis(
    ".gitignore",
    `${radky.trimEnd()}\n\n# doplnil skill: data rodiny nepatří do gitu\n${chybiGi.join("\n")}\n`.trimStart(),
  );

// .claude/settings.json: rodokmen smí Claude číst, nesmí v něm nic měnit
const pravidlo = (p) => {
  const s = p.split(path.sep).join("/");
  const disk = /^([a-z]):(.*)$/i.exec(s);
  return `/${disk ? `/${disk[1].toLowerCase()}${disk[2]}` : s}/**`;
};
const nastaveni = path.join(cil, ".claude/settings.json");
const n = fs.existsSync(nastaveni) ? json(nastaveni) : {};
const pred = JSON.stringify(n);
n.permissions ??= {};
const doplnit = (klic, hodnoty) => {
  if (n.permissions[klic] !== undefined && !Array.isArray(n.permissions[klic]))
    konec(
      `.claude/settings.json: permissions.${klic} není seznam. Oprav ho, zákaz zápisu nejde doplnit.`,
    );
  n.permissions[klic] = [
    ...new Set([...(n.permissions[klic] ?? []), ...hodnoty]),
  ];
};
doplnit("additionalDirectories", [rodokmen]);
// zakázat jak zadanou, tak skutečnou cestu (složka může být odkaz)
doplnit(
  "deny",
  // v podkladech z vstup.mjs se rodina.json vyplňuje, chráněné je jen to, co vyrábí převod
  (jeVstup(rodokmen)
    ? ["data", "web"].map((d) => path.join(skutecna(rodokmen), d))
    : [...new Set([rodokmen, skutecna(rodokmen)])]
  ).flatMap((p) =>
    ["Edit", "Write", "NotebookEdit"].map((t) => `${t}(${pravidlo(p)})`),
  ),
);
if (JSON.stringify(n) !== pred)
  zapis(".claude/settings.json", JSON.stringify(n, null, 2) + "\n");

const verzePluginu = (() => {
  const p = path.join(SKILL, "VERZE");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8").trim() : null;
})();
zapis(
  OTISKY,
  JSON.stringify(
    {
      _popis: "Podle otisků se pozná, co uživatel upravil. Neupravovat.",
      verze: verzePluginu,
      soubory: otisky,
    },
    null,
    1,
  ) + "\n",
);

// ---------- zpráva ----------
console.log(
  `${nanecisto ? "NA ZKOUŠKU, nic jsem nezapsal. " : ""}${existuje ? "Aktualizace projektu" : "Nový projekt"}: ${cil}`,
);
console.log(
  `  nových souborů ${new Set(udelano.nove).size}, aktualizovaných ${udelano.aktualizovane.length}`,
);
if (udelano.odlozene.length)
  console.log(
    `  Tyto soubory máš upravené, nová verze čeká v .sablona/nove/:\n    ${udelano.odlozene.join("\n    ")}`,
  );
if (udelano.smazane.length)
  console.log(
    `  Tyto soubory šablony jsi smazal, nevracím je: ${udelano.smazane.join(", ")}`,
  );
console.log(
  jeVstup(rodokmen)
    ? "  Podklady film jen čte. Doplňuje se rodina.json, potom znovu tools/vstup.mjs."
    : "  Rodokmen se jen čte, úpravy v něm má Claude v tomto projektu zakázané.",
);
vypisKontroly();
if (
  volby["--instalovat"] &&
  !nanecisto &&
  !potize.some((p) => /Node|npm/.test(p))
) {
  const r = spawnSync(
    fs.existsSync(path.join(cil, "package-lock.json"))
      ? "npm ci"
      : "npm install",
    { cwd: cil, shell: true, stdio: "inherit" },
  );
  if (r.status !== 0)
    konec(
      "Instalace knihoven se nepovedla. Projekt je založený, stačí ji spustit znovu (npm ci).",
    );
}
if (potize.length) {
  console.log("\nNejdřív vyřeš body se znakem ✖, potom pokračuj.");
  process.exit(1);
}
if (!nanecisto) {
  const hotovo = fs.existsSync(path.join(cil, "node_modules"));
  console.log(
    `\nDál ve složce filmu: ${hotovo ? "" : "npm ci (stáhne knihovny z internetu, na disku asi 400 MB, při prvním obrázku ještě prohlížeč asi 300 MB) → "}npm run check → npm run nahled -- 1 (první obrázek) → npm run pripravenost → npm run export`,
  );
}
