import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  nactiFilm,
  nactiRodokmen,
  type Site,
  type ZdrojOsoba,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";
import {
  Soukromi,
  type MistniSoukromi,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-soukromi";

const TADY = path.dirname(fileURLToPath(import.meta.url));
export const KOREN = path.resolve(TADY, "..");
export const SKILL = path.join(KOREN, "skills/rodokmen-film-your-legacy");
/** Ukázková data ze všech ověřených verzí skillu rodokmen, nejnovější poslední. */
export const VSECHNA_DATA = ["0.12.1", "0.13.1"].map((v) =>
  path.join(TADY, `fixtures/novakovi-${v}`),
);
export const FIXTURE = VSECHNA_DATA[VSECHNA_DATA.length - 1];
/** Pevné datum, aby testy nestárly spolu s lidmi. */
export const DNES = new Date("2026-12-25T12:00:00Z");
export const SOUHLAS = { kdo: "Petr", kdy: "2026-12-20" };

const uklid: string[] = [];
process.on("exit", () =>
  uklid.forEach((d) => fs.rmSync(d, { recursive: true, force: true })),
);

export type Zmeny = {
  /** složka s ukázkovými daty, jinak nejnovější */
  zdroj?: string;
  site?: (s: Site) => void;
  zajimavosti?: string;
  pribeh?: string;
  dokumenty?: unknown;
  config?: Record<string, unknown>;
  mistni?: Partial<MistniSoukromi>;
  script?: unknown;
};
/** Dočasný rodokmen Novákových a vedle něj film. */
export const prostredi = (z: Zmeny = {}) => {
  const slozka = fs.realpathSync.native(
    fs.mkdtempSync(path.join(os.tmpdir(), "rodfilm-")),
  );
  uklid.push(slozka);
  const rodokmen = path.join(slozka, "rodokmen");
  const film = path.join(slozka, "film");
  fs.cpSync(z.zdroj ?? FIXTURE, rodokmen, { recursive: true });
  const data = (f: string) => path.join(rodokmen, "data", f);
  fs.writeFileSync(data("osoby.py"), "# náhrada pro testy\n");
  if (z.zajimavosti !== undefined)
    fs.writeFileSync(data("zajimavosti.md"), z.zajimavosti);
  if (z.pribeh !== undefined) fs.writeFileSync(data("pribeh.md"), z.pribeh);
  if (z.dokumenty !== undefined)
    fs.writeFileSync(data("dokumenty.json"), JSON.stringify(z.dokumenty));
  const siteSoubor = path.join(rodokmen, "web/src/data/site.json");
  const site = JSON.parse(fs.readFileSync(siteSoubor, "utf8")) as Site;
  z.site?.(site);
  fs.writeFileSync(siteSoubor, JSON.stringify(site));
  // vstupy starší než export
  const drive = new Date(Date.now() - 3600e3);
  for (const f of fs.readdirSync(path.join(rodokmen, "data")))
    fs.utimesSync(data(f), drive, drive);
  fs.mkdirSync(path.join(film, "data"), { recursive: true });
  const uloz = (f: string, o: unknown) =>
    fs.writeFileSync(path.join(film, f), JSON.stringify(o));
  uloz("film.config.json", { rodokmen: { cesta: "../rodokmen" }, ...z.config });
  uloz("soukromi.local.json", z.mistni ?? {});
  if (z.script) uloz("data/script.json", z.script);
  return { slozka, rodokmen, film, siteSoubor };
};
export const soukromiPro = (z: Zmeny = {}) => {
  const p = prostredi(z);
  const film = nactiFilm(p.film);
  const rod = nactiRodokmen(film);
  return { ...p, f: film, rod, s: new Soukromi(film, rod, DNES) };
};

/** Nová osoba s vyplněnými povinnými poli. */
export const osoba = (
  o: Partial<ZdrojOsoba> & { k: number; slug: string; name: string },
): ZdrojOsoba => ({
  y: "",
  st: "prob",
  gen: Math.floor(Math.log2(o.k)),
  sex: o.k % 2 ? "F" : "M",
  rel: "předek",
  line: null,
  lineSlug: null,
  facts: [],
  note: "",
  records: [],
  father: null,
  mother: null,
  child: null,
  children: [],
  spouse: null,
  side: [],
  also: [],
  ...o,
});

export const HACEK = pathToFileURL(path.join(TADY, "spustit-ts.mjs")).href;
export const skript = (jmeno: string, film: string, ...dalsi: string[]) => {
  const r = spawnSync(
    process.execPath,
    [
      "--no-warnings",
      "--import",
      HACEK,
      path.join(SKILL, "template/scripts", jmeno),
      "--film",
      film,
      ...dalsi,
    ],
    { encoding: "utf8" },
  );
  return {
    kod: r.status,
    out: r.stdout,
    err: r.stderr,
    vse: r.stdout + r.stderr,
  };
};
export const novyFilm = (...a: string[]) => {
  const r = spawnSync(
    process.execPath,
    [path.join(SKILL, "tools/novy_film.mjs"), ...a],
    { encoding: "utf8" },
  );
  return { kod: r.status, vse: r.stdout + r.stderr };
};
/** Otisk všech souborů složky: ověří, že se v rodokmenu nic nezměnilo. */
export const stavSlozky = (slozka: string): string =>
  (fs.readdirSync(slozka, { recursive: true }) as string[])
    .sort()
    .map((f) => {
      const s = fs.statSync(path.join(slozka, f));
      return `${f}|${s.isDirectory() ? "d" : `${s.size}|${s.mtimeMs}`}`;
    })
    .join("\n");
