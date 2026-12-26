/**
 * Uloží rozpracovaný film dřív, než se na něm něco změní, a umí ho vrátit.
 *
 *   npm run uloz -- pred-zkracenim            uloží do zalohy/<datum>-pred-zkracenim/
 *   npm run uloz -- pred-zkracenim --bez-videa    totéž bez hotového videa
 *   npm run uloz -- --seznam                  co je uložené a kolik to zabírá
 *   npm run uloz -- --obnovit <název zálohy>  vrátí obraz, scénář a hlas; současný stav předtím uloží
 *
 * Nevrací se, co by smazalo novější rozhodnutí: soukromí, nastavení filmu, zadání, připomínky, vzpomínky a STAV.md.
 * Klíče (.env) se neukládají. Záloha je na stejném disku, proti ztrátě počítače nechrání.
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, konec, volby, volno } from "./spolecne.mjs";

const ZALOHY = path.join(ROOT, "zalohy");
const VRACET = ["data", "docs", "src", "public"];
const JEN_ULOZIT = ["STAV.md", "film.config.json", "soukromi.local.json"];
const NEVRACET = new Set([
  "data/vzpominky.md",
  "docs/zadani.md",
  "docs/pripominky.md",
]);
const VIDEO = "out/film/film.mp4";

const velikost = (p) => {
  const s = fs.lstatSync(p, { throwIfNoEntry: false });
  if (!s) return 0;
  return s.isDirectory()
    ? fs.readdirSync(p).reduce((a, x) => a + velikost(path.join(p, x)), 0)
    : s.size;
};
const mb = (b) => `${(b / 1e6).toFixed(b < 1e7 ? 1 : 0).replace(".", ",")} MB`;
const kopie = (z, kam) => {
  fs.mkdirSync(path.dirname(kam), { recursive: true });
  fs.cpSync(z, kam, { recursive: true, preserveTimestamps: true });
};
/** Soubory pod složkou, cesty s lomítky a včetně jména složky. */
const soubory = (koren, rel) => {
  const p = path.join(koren, rel);
  if (!fs.existsSync(p)) return [];
  return fs.statSync(p).isDirectory()
    ? fs.readdirSync(p).flatMap((x) => soubory(koren, `${rel}/${x}`))
    : [rel];
};

const uloz = (popis, sVideem) => {
  const t = new Date();
  const n = (x) => String(x).padStart(2, "0");
  const kdy = `${t.getFullYear()}-${n(t.getMonth() + 1)}-${n(t.getDate())}-${n(t.getHours())}${n(t.getMinutes())}`;
  const slovo =
    popis
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "verze";
  let jmeno = `${kdy}-${slovo}`;
  for (let i = 2; fs.existsSync(path.join(ZALOHY, jmeno)); i++)
    jmeno = `${kdy}-${slovo}-${i}`;
  const co = [...VRACET, ...JEN_ULOZIT, ...(sVideem ? [VIDEO] : [])].filter(
    (x) => fs.existsSync(path.join(ROOT, x)),
  );
  const celkem = co.reduce((a, x) => a + velikost(path.join(ROOT, x)), 0);
  if (volno() * 2 ** 30 < celkem + 1e9)
    konec(
      `✖ Záloha potřebuje ${mb(celkem)} a na disku by nezbylo místo. Nic jsem neuložil. Zkus --bez-videa.`,
    );
  const cil = path.join(ZALOHY, jmeno);
  // název bez tečky dostane až celá záloha, přerušená se tak nesplete s hotovou
  const rozdelana = path.join(ZALOHY, `.${jmeno}`);
  for (const x of co) kopie(path.join(ROOT, x), path.join(rozdelana, x));
  fs.renameSync(rozdelana, cil);
  console.log(`✔ Uloženo: zalohy/${jmeno} (${mb(celkem)})`);
  return jmeno;
};
const seznam = () =>
  fs.existsSync(ZALOHY)
    ? fs
        .readdirSync(ZALOHY, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith("."))
        .map((d) => d.name)
        .sort()
    : [];

const v = volby({ seznam: "ano", obnovit: "text", "bez-videa": "ano" });
if (v.ma("seznam")) {
  const s = seznam();
  if (!s.length) console.log("Zatím není uložená žádná verze.");
  for (const x of s) console.log(`${x}  ${mb(velikost(path.join(ZALOHY, x)))}`);
} else if (v.ma("obnovit")) {
  const jmeno = v.text("obnovit", "");
  // jen přesný název ze seznamu, cesta ven tak projít nemůže
  if (!seznam().includes(jmeno))
    konec(`✖ Zálohu „${jmeno}“ neznám. Názvy vypíše: npm run uloz -- --seznam`);
  const odkud = path.join(ZALOHY, jmeno);
  const ted = uloz("pred-obnovenim", !v.ma("bez-videa"));
  for (const x of VRACET) {
    if (!fs.existsSync(path.join(odkud, x))) continue;
    const stare = new Set(soubory(odkud, x));
    for (const f of soubory(ROOT, x))
      if (!stare.has(f) && !NEVRACET.has(f)) fs.rmSync(path.join(ROOT, f));
    for (const f of stare)
      if (!NEVRACET.has(f) || !fs.existsSync(path.join(ROOT, f)))
        kopie(path.join(odkud, f), path.join(ROOT, f));
  }
  console.log(`✔ Vrácená verze ${jmeno}. Ta dosavadní je v zalohy/${ted}.
Beze změny zůstalo: ${[...NEVRACET, ...JEN_ULOZIT].join(", ")}.
Dál: npm run export → npm run soukromi → npm run check. Video vyrob celé znovu (npm run film bez --scenes), jeho stará podoba je v záloze.`);
} else {
  if (!v.pole[0])
    konec(
      "Napiš krátce, před čím ukládáš: npm run uloz -- pred-zkracenim (bez jmen).",
    );
  uloz(v.pole.join("-"), !v.ma("bez-videa"));
}
