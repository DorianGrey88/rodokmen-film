/**
 * Film v jiném jazyce (sk, en). Překlad je v data/script.<jazyk>.json, hotový film vznikne ve vedlejší složce.
 *
 *   npm run jazyk -- sk --navrh      založí data/script.sk.json, nebo do něj doplní nové scény
 *   npm run jazyk -- sk              jen kontrola překladu
 *   npm run jazyk -- sk --sloz       kontrola a složení filmu do ../<složka filmu>-sk
 *
 * Ve vedlejší složce se nic neupravuje, další --sloz ji přepíše. Zůstává v ní jen hlas, výstupy a jejich zadání
 * (data/titulky.json, upoutavka.json, knizka.json), ty se píšou rovnou v novém jazyce.
 */
import "./over-data";
import fs from "node:fs";
import path from "node:path";
import { script } from "../src/lib/data";
import { sceneSeconds } from "../src/lib/voice";
import {
  JAZYKY,
  doplnTexty,
  kPrekladu,
  overPreklad,
  slozScript,
  type Preklad,
} from "./jazyk-prevod";
import { ROOT, konec, volby } from "./spolecne.mjs";
import { nactiJson } from "./titulky-spolecne";

const uloz = (f: string, x: unknown) =>
  fs.writeFileSync(f, `${JSON.stringify(x, null, 2)}\n`);

const hlavni = () => {
  const v = volby({ navrh: "ano", sloz: "ano" });
  const jazyk = v.pole[0];
  if (!JAZYKY.includes(jazyk))
    return konec(
      `Napiš jazyk: npm run jazyk -- sk --navrh. Umím: ${JAZYKY.join(", ")}.`,
    );
  if ((script.jazyk ?? "cs") === jazyk)
    return konec(
      `Tenhle film už v jazyce „${jazyk}“ je. Spouštěj to v původní složce.`,
    );
  const rel = `data/script.${jazyk}.json`;
  const stary = nactiJson<Preklad>(rel);
  if (v.ma("navrh")) {
    uloz(path.join(ROOT, rel), kPrekladu(script, jazyk, stary));
    console.log(
      `→ ${rel}${stary ? " (doplněno, hotové překlady zůstaly)" : ""}`,
    );
    return;
  }
  if (!stary)
    return konec(`✖ ${rel} chybí. Založ ho: npm run jazyk -- ${jazyk} --navrh`);
  const { chyby, varovani } = overPreklad(script, stary);
  for (const x of varovani) console.log(`! ${x}`);
  for (const x of chyby) console.error(`CHYBA: ${x}`);
  console.log(
    `${chyby.length ? "NEPROŠLO" : "V pořádku"}: chyb ${chyby.length}, upozornění ${varovani.length}`,
  );
  if (chyby.length) process.exit(1);
  if (!v.ma("sloz")) return;

  // ---------- vedlejší složka ----------
  const cil = `${ROOT}-${jazyk}`;
  const znacka = path.join(cil, "JAZYK.md");
  if (fs.existsSync(cil) && !fs.existsSync(znacka))
    return konec(
      `✖ Složka ${cil} už existuje a nevznikla tímhle příkazem. Nic v ní neměním.`,
    );
  fs.mkdirSync(path.join(cil, "data"), { recursive: true });
  fs.writeFileSync(
    znacka,
    `Složeno z ${path.basename(ROOT)} příkazem npm run jazyk -- ${jazyk} --sloz.\nNic tu neupravuj, všechno se mění v původní složce. Vlastní je tu jen hlas, výstupy a data/titulky.json, upoutavka.json a knizka.json.\n`,
  );
  const VYNECHAT =
    /^(node_modules|out|voice-raw|zalohy|\.git|\.docasne|\.env.*|JAZYK\.md|STAV\.md|data|public)$/;
  for (const x of fs.readdirSync(ROOT))
    if (!VYNECHAT.test(x))
      fs.cpSync(path.join(ROOT, x), path.join(cil, x), { recursive: true });
  const JEN_PUVODNI = /^(script|voice|upoutavka|knizka|titulky)(\.|$)/;
  for (const x of fs.readdirSync(path.join(ROOT, "data")))
    if (!JEN_PUVODNI.test(x) || x === "script.schema.json")
      fs.cpSync(path.join(ROOT, "data", x), path.join(cil, "data", x), {
        recursive: true,
      });
  for (const x of fs.readdirSync(path.join(ROOT, "public")))
    if (x !== "voice")
      fs.cpSync(path.join(ROOT, "public", x), path.join(cil, "public", x), {
        recursive: true,
      });
  const slozeny = slozScript(script, stary);
  // bez hlasu by scéna dostala délku ze scénáře; vezmi skutečnou délku původní scény s hlasem
  for (const s of slozeny.scenes)
    s.durationInSeconds = Math.round(sceneSeconds(s.id) * 10) / 10;
  uloz(path.join(cil, "data/script.json"), slozeny);
  const hlas = path.join(cil, "data/voice.json");
  if (!fs.existsSync(hlas)) uloz(hlas, { scenes: {} });
  const texty = path.join(cil, "src/texty.ts");
  fs.writeFileSync(texty, doplnTexty(fs.readFileSync(texty, "utf8"), jazyk));
  // knihovny jsou velké, stačí odkaz na ty původní
  const moduly = path.join(cil, "node_modules");
  if (!fs.lstatSync(moduly, { throwIfNoEntry: false }))
    fs.symlinkSync(
      path.join(ROOT, "node_modules"),
      moduly,
      process.platform === "win32" ? "junction" : "dir",
    );
  console.log(
    `→ ${cil}\nDál v ní: npm run check, npm run soukromi, npm run nahled -- 1. Hlas viz reference/jazyky.md ve skillu.`,
  );
};
hlavni();
