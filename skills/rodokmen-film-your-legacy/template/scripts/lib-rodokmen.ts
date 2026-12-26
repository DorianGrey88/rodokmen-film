/**
 * Jediné místo, kde se čte rodokmen (projekt skillu `rodokmen`). Rodokmen se JEN ČTE.
 *
 * Kontroluje tvar dat, stáří webového exportu a verzi projektu. Když autor rodokmenu změní formát,
 * opravuje se jen tento soubor; scény filmu se změny nedotknou.
 *
 * Rozbor dat a míst vychází z postupů skillu rodokmen (tools/ged_export.py, tools/kontrola.py),
 * © 2026 Jindřich Šaršon, licence MIT – viz NOTICE.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rozeberVolby } from "./volby.mjs";

/** Verze skillu rodokmen, na které je tento modul vyzkoušený. */
export const OVERENA_VERZE = "0.13.1";
export const NOVY_EXPORT =
  "Obnov ho ve skillu rodokmen (ve složce rodokmenu: cd web && npm run data) a zkus to znovu.";

/** Chyba s vysvětlením pro člověka; skripty ji vypíší bez výpisu kódu. */
export class ChybaFilmu extends Error {}

// ---------- typy zdroje (jen pole, která film používá) ----------
export type Dolozeni = "doc" | "prob" | "fam" | "mh" | "unk";
export type Bocni = { name: string; text: string; records: string[] };
export type ZdrojOsoba = {
  k: number;
  slug: string;
  name: string;
  y: string;
  st: Dolozeni;
  gen: number;
  sex: "M" | "F";
  rel: string;
  line: number | null;
  lineSlug: string | null;
  facts: string[];
  note: string;
  records: string[];
  father: string | null;
  mother: string | null;
  child: string | null;
  children: string[];
  spouse: string | null;
  side: Bocni[];
  also: { k: number; line: number | null }[];
};
export type ZdrojZapis = {
  key: string;
  kind: string;
  kindName: string;
  date: string;
  title: string;
  summary: string;
  archive: string;
  volume: string;
  img: boolean;
  boxes: number[][];
  orig: string;
  cs: string;
  people: string[];
};
export type ZdrojMisto = {
  name: string;
  lat: number;
  lon: number;
  hypothesis: boolean;
  lines: { k: number; people: string[] }[];
};
export type ZdrojRod = {
  k: number;
  slug: string;
  name: string;
  desc: string;
  color: string;
  root: string;
  people: string[];
};
export type Site = {
  config: {
    nazev?: string;
    zajimavosti_na_uvodu?: { nadpis: string; text: string }[];
  };
  root: string;
  people: Record<string, ZdrojOsoba>;
  records: ZdrojZapis[];
  lines: Record<string, ZdrojRod>;
  places: ZdrojMisto[];
  issues: { title: string; text: string }[];
  hypotheses: { line: number | null; title: string; text: string }[];
  stats: Record<string, number>;
};
export type Dokument = { img: string; popis: string; osoby: number[] };
/** Oddíl textu (zajímavost, kapitola příběhu…). `text` má ještě odkazy /osoba/<slug>/. */
export type Oddil = {
  id: string;
  druh: "zajimavost" | "pribeh" | "uvod";
  nadpis: string;
  text: string;
  osoby: string[];
};

// ---------- konfigurace filmu ----------
export type Souhlas = { kdo: string; kdy: string; poznamka?: string };
export type Config = {
  rodokmen: { cesta: string; overenaVerze?: string };
  film: {
    nazev: string;
    podtitul: string;
    delka: "vzorova-scena" | "kratky" | "cely";
    proKoho: string;
  };
  vetve: { hlavni: number[]; vynechat: number[] };
  soukromi: {
    zijiciNavic: (string | number)[];
    zemreliPotvrzeni: (string | { osoba: string; rok?: number })[];
    ochranaPoUmrtiLet: number;
    zijiciDoLet: number;
    souhlasy: string;
  };
  fotky: { slozky: string[]; prepis: Record<string, string>; maxSirka: number };
  mista: { doplnek: string };
  historie: string;
};

export type Film = { slozka: string; config: Config; rodokmen: string };

// ---------- drobnosti ----------
export const bezDiakritiky = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const norm = (s: string) => bezDiakritiky(s).toLowerCase();
export const slugify = (s: string) =>
  norm(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const ctiText = (p: string) =>
  fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
export const ctiJson = <T>(p: string): T => {
  try {
    return JSON.parse(ctiText(p)) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT")
      throw new ChybaFilmu(`Chybí soubor ${p}.`);
    throw new ChybaFilmu(
      `Soubor ${p} nejde přečíst jako JSON (chybí čárka nebo uvozovka?).`,
    );
  }
};
export const jsonNebo = <T>(p: string, jinak: T): T =>
  fs.existsSync(p) ? ctiJson<T>(p) : jinak;

// ---------- ochrana před zápisem do rodokmenu ----------
const NEROZLISUJE =
  process.platform === "win32" || process.platform === "darwin";
/** Skutečná cesta: rozbalí odkazy i u cesty, jejíž konec ještě neexistuje. */
export const skutecnaCesta = (p: string): string => {
  let zaklad = path.resolve(p);
  const konec: string[] = [];
  while (!fs.existsSync(zaklad)) {
    const nahoru = path.dirname(zaklad);
    if (nahoru === zaklad) break;
    konec.unshift(path.basename(zaklad));
    zaklad = nahoru;
  }
  const real = fs.existsSync(zaklad) ? fs.realpathSync.native(zaklad) : zaklad;
  return path.join(real, ...konec);
};
export const jeUvnitr = (cesta: string, slozka: string): boolean => {
  const uprav = (s: string) =>
    NEROZLISUJE
      ? skutecnaCesta(s).normalize("NFC").toLowerCase()
      : skutecnaCesta(s);
  const r = path.relative(uprav(slozka), uprav(cesta));
  return (
    r === "" ||
    (r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r))
  );
};
/** Každý zápis skriptů filmu jde tudy: nikdy do rodokmenu, vždy uvnitř složky filmu. */
export const overZapis = (film: Film, cesta: string): string => {
  if (jeUvnitr(cesta, film.rodokmen))
    throw new ChybaFilmu(
      "Zápis zamítnut: cílová cesta leží uvnitř rodokmenu. Rodokmen se jen čte.",
    );
  if (!jeUvnitr(cesta, film.slozka))
    throw new ChybaFilmu(
      "Zápis zamítnut: cílová cesta leží mimo složku filmu.",
    );
  return cesta;
};
export const zapisJson = (film: Film, cesta: string, data: unknown) => {
  overZapis(film, cesta);
  fs.mkdirSync(path.dirname(cesta), { recursive: true });
  fs.writeFileSync(cesta, JSON.stringify(data, null, 1) + "\n", "utf8");
};

// ---------- načtení filmu ----------
/** Hodnota volby `--jmeno hodnota` z příkazové řádky. */
export const volba = (
  jmeno: string,
  args = process.argv.slice(2),
): string | null => {
  const i = args.indexOf(`--${jmeno}`);
  if (i < 0) return null;
  const v = args[i + 1];
  if (!v || v.startsWith("--"))
    throw new ChybaFilmu(`Za --${jmeno} chybí hodnota.`);
  return v;
};
/** Neznámá volba skript zastaví: „--koho-se-zeptam“ by jinak tiše udělalo něco jiného. --film znají všechny. */
export const jenVolby = (zname: Parameters<typeof rozeberVolby>[0]) => {
  const { chyba } = rozeberVolby(
    { ...zname, film: "text" },
    process.argv.slice(2),
  );
  if (chyba) throw new ChybaFilmu(chyba);
};
export const slozkaFilmu = () =>
  path.resolve(
    volba("film") ??
      path.join(path.dirname(fileURLToPath(import.meta.url)), ".."),
  );

const cisla = (v: unknown) =>
  Array.isArray(v) && v.every((x) => Number.isInteger(x) && x > 0);
export const nactiFilm = (slozka = slozkaFilmu()): Film => {
  const soubor = path.join(slozka, "film.config.json");
  if (!fs.existsSync(soubor))
    throw new ChybaFilmu(
      `Ve složce ${slozka} není film.config.json. Projekt filmu zakládá tools/novy_film.mjs.`,
    );
  const c = ctiJson<Partial<Config>>(soubor);
  if (!c.rodokmen?.cesta)
    throw new ChybaFilmu(
      "Ve film.config.json chybí rodokmen.cesta (složka rodokmenu).",
    );
  const s: Partial<Config["soukromi"]> = c.soukromi ?? {};
  const config: Config = {
    rodokmen: c.rodokmen,
    film: {
      nazev: "",
      podtitul: "",
      delka: "kratky",
      proKoho: "rodina",
      ...c.film,
    },
    vetve: { hlavni: [], vynechat: [], ...c.vetve },
    soukromi: {
      zijiciNavic: s.zijiciNavic ?? [],
      zemreliPotvrzeni: s.zemreliPotvrzeni ?? [],
      ochranaPoUmrtiLet: s.ochranaPoUmrtiLet ?? 30,
      zijiciDoLet: s.zijiciDoLet ?? 100,
      souhlasy: s.souhlasy ?? "soukromi.local.json",
    },
    fotky: {
      slozky: ["vyrezy", "zdroje"],
      prepis: {},
      maxSirka: 1920,
      ...c.fotky,
    },
    mista: { doplnek: "data/mista-navic.json", ...c.mista },
    historie: c.historie ?? "data/historie.json",
  };
  if (!cisla(config.vetve.hlavni) || !cisla(config.vetve.vynechat))
    throw new ChybaFilmu(
      "Ve film.config.json musí být vetve.hlavni a vetve.vynechat seznam čísel, např. [8].",
    );
  // ochranu jde jen zpřísnit; překlep nebo prázdná hodnota ji nesmí vypnout
  if (!(Number(config.soukromi.zijiciDoLet) >= 100))
    throw new ChybaFilmu("soukromi.zijiciDoLet smí být nejméně 100 let.");
  if (!(Number(config.soukromi.ochranaPoUmrtiLet) >= 30))
    throw new ChybaFilmu("soukromi.ochranaPoUmrtiLet smí být nejméně 30 let.");
  if (
    !Array.isArray(config.soukromi.zijiciNavic) ||
    !Array.isArray(config.soukromi.zemreliPotvrzeni)
  )
    throw new ChybaFilmu(
      "soukromi.zijiciNavic a soukromi.zemreliPotvrzeni musí být seznamy.",
    );
  const rodokmen = path.resolve(slozka, config.rodokmen.cesta);
  if (!fs.existsSync(rodokmen))
    throw new ChybaFilmu(
      `Složka rodokmenu ${rodokmen} neexistuje. Oprav rodokmen.cesta ve film.config.json.`,
    );
  if (jeUvnitr(slozka, rodokmen))
    throw new ChybaFilmu(
      "Film leží uvnitř složky rodokmenu. Přesuň ho jinam; do rodokmenu se nic nezapisuje.",
    );
  if (jeUvnitr(rodokmen, slozka))
    throw new ChybaFilmu(
      "Rodokmen leží uvnitř složky filmu. Složky musí být vedle sebe.",
    );
  return { slozka: path.resolve(slozka), config, rodokmen };
};

// ---------- kontrola tvaru ----------
const DOLOZENI = ["doc", "prob", "fam", "mh", "unk"];
const DRUHY = ["N", "O", "Z", "I", "S", "J"];
type Typ =
  | "text"
  | "cislo"
  | "ano-ne"
  | "seznam"
  | "objekt"
  | "text?"
  | "cislo?";
const sedi = (v: unknown, t: Typ): boolean => {
  if (t.endsWith("?")) return v === null || sedi(v, t.slice(0, -1) as Typ);
  if (t === "text") return typeof v === "string";
  if (t === "cislo") return typeof v === "number" && Number.isFinite(v);
  if (t === "ano-ne") return typeof v === "boolean";
  if (t === "seznam") return Array.isArray(v);
  return typeof v === "object" && v !== null && !Array.isArray(v);
};
const POLE = {
  site: {
    config: "objekt",
    root: "text",
    people: "objekt",
    records: "seznam",
    lines: "objekt",
    places: "seznam",
    issues: "seznam",
    hypotheses: "seznam",
    stats: "objekt",
  },
  osoba: {
    k: "cislo",
    slug: "text",
    name: "text",
    y: "text",
    st: "text",
    gen: "cislo",
    sex: "text",
    rel: "text",
    line: "cislo?",
    lineSlug: "text?",
    facts: "seznam",
    note: "text",
    records: "seznam",
    father: "text?",
    mother: "text?",
    child: "text?",
    children: "seznam",
    spouse: "text?",
    side: "seznam",
    also: "seznam",
  },
  zapis: {
    key: "text",
    kind: "text",
    kindName: "text",
    date: "text",
    title: "text",
    summary: "text",
    archive: "text",
    volume: "text",
    img: "ano-ne",
    boxes: "seznam",
    orig: "text",
    cs: "text",
    people: "seznam",
  },
  rod: {
    k: "cislo",
    slug: "text",
    name: "text",
    desc: "text",
    color: "text",
    root: "text",
    people: "seznam",
  },
  misto: {
    name: "text",
    lat: "cislo",
    lon: "cislo",
    lines: "seznam",
    hypothesis: "ano-ne",
  },
} satisfies Record<string, Record<string, Typ>>;

/** Vrátí seznam rozdílů proti očekávanému tvaru. Jen názvy polí, nikdy rodinná data – jde bezpečně vložit do hlášení chyby. */
export const zkontrolujTvar = (data: unknown): string[] => {
  const vady = new Map<string, number>();
  const vada = (t: string) => vady.set(t, (vady.get(t) ?? 0) + 1);
  const pole = (
    o: unknown,
    popis: Record<string, Typ>,
    kde: string,
  ): boolean => {
    if (!sedi(o, "objekt")) {
      vada(`${kde}: není objekt`);
      return false;
    }
    let ok = true;
    for (const [k, t] of Object.entries(popis)) {
      const v = (o as Record<string, unknown>)[k];
      if (v === undefined) vada(`${kde}.${k}: chybí`);
      else if (!sedi(v, t)) vada(`${kde}.${k}: jiný typ, čekám ${t}`);
      else continue;
      ok = false;
    }
    return ok;
  };
  const texty = (v: unknown[], kde: string) => {
    if (v.some((x) => typeof x !== "string"))
      vada(`${kde}: čekám seznam textů`);
  };
  if (!pole(data, POLE.site, "site")) return [...vady.keys()];
  const s = data as Site;
  for (const [slug, p] of Object.entries(s.people)) {
    if (!pole(p, POLE.osoba, "people[]")) continue;
    if (p.slug !== slug) vada("people[].slug: nesedí s klíčem");
    if (!DOLOZENI.includes(p.st)) vada("people[].st: neznámá hodnota");
    if (p.sex !== "M" && p.sex !== "F") vada("people[].sex: neznámá hodnota");
    texty(p.facts, "people[].facts");
    texty(p.records, "people[].records");
    texty(p.children, "people[].children");
    for (const r of p.side)
      pole(
        r,
        { name: "text", text: "text", records: "seznam" },
        "people[].side[]",
      );
    for (const a of p.also)
      pole(a, { k: "cislo", line: "cislo?" }, "people[].also[]");
    for (const klic of ["father", "mother", "child", "spouse"] as const)
      if (p[klic] && !s.people[p[klic]])
        vada(`people[].${klic}: odkaz na neznámou osobu`);
  }
  if (!s.people[s.root]) vada("root: výchozí osoba v people není");
  else if (s.people[s.root].k !== 1) vada("root: výchozí osoba nemá číslo 1");
  for (const r of s.records) {
    if (!pole(r, POLE.zapis, "records[]")) continue;
    if (!DRUHY.includes(r.kind)) vada("records[].kind: neznámá hodnota");
    texty(r.people, "records[].people");
  }
  for (const l of Object.values(s.lines)) pole(l, POLE.rod, "lines[]");
  for (const m of s.places) pole(m, POLE.misto, "places[]");
  for (const i of s.issues)
    pole(i, { title: "text", text: "text" }, "issues[]");
  for (const h of s.hypotheses)
    pole(h, { title: "text", text: "text" }, "hypotheses[]");
  return [...vady].map(([t, n]) => (n > 1 ? `${t} (${n}×)` : t));
};

// ---------- markdown ----------
export const ODKAZ = /\[([^\]]*)\]\(\/osoba\/([^/)\s#?]+)\/?[^)]*\)/g;
export const osobyZOdkazu = (t: string) => [
  ...new Set([...t.matchAll(/\/osoba\/([^/)\s#?"']+)/g)].map((m) => m[1])),
];
/** Text bez odkazů a značek markdownu. */
export const cistyText = (t: string) =>
  t
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();
export const bezPoznamek = (t: string) => t.replace(/<!--[\s\S]*?(-->|$)/g, "");

const oddily = (text: string, druh: Oddil["druh"]): Oddil[] => {
  const telo = bezPoznamek(text)
    .replace(/\r/g, "")
    .replace(/^\s*---\n[\s\S]*?\n---\n/, "");
  const videno = new Map<string, number>();
  return telo
    .split(/^##\s+/m)
    .slice(1)
    .map((cast) => {
      const [nadpis, ...zbytek] = cast.split("\n");
      const zaklad = `${druh}:${slugify(cistyText(nadpis))}`;
      const n = (videno.get(zaklad) ?? 0) + 1;
      videno.set(zaklad, n);
      const obsah = zbytek.join("\n").trim();
      return {
        id: n > 1 ? `${zaklad}-${n}` : zaklad,
        druh,
        nadpis: nadpis.trim(),
        text: obsah,
        osoby: osobyZOdkazu(cast),
      };
    })
    .filter((o) => o.text);
};

// ---------- načtení rodokmenu ----------
export type Rodokmen = {
  slozka: string;
  site: Site;
  siteSoubor: string;
  siteCas: Date;
  verze: string | null;
  upozorneni: string[];
  /** Soubory novější než webový export; neprázdné = export je starý. */
  novejsi: string[];
  /** osoba podle Kekulého čísla včetně předků, kteří jsou v rodokmenu víckrát */
  podleCisla: Map<number, ZdrojOsoba>;
  zapisy: Map<string, ZdrojZapis>;
  oddily: Oddil[];
  dokumenty: Dokument[];
  /** název obce → výraz ze zdroje (počítá se skloňováním) */
  mistaVyrazy: Map<string, RegExp>;
  udajeOdRodiny: string[];
};

/** Vstupy, ze kterých vzniká site.json. Deník a stav práce do něj nejdou, jejich změna nevadí. */
const VSTUPY = [
  "osoby.py",
  "zaznamy.json",
  "svazky.json",
  "prepisy.json",
  "zvyrazneni.json",
  "mista.json",
  "dokumenty.json",
  "web.json",
];
const novejsiSoubory = (slozka: string, cas: number): string[] => {
  const out: string[] = [];
  const zkus = (rel: string) => {
    const f = path.join(slozka, rel);
    if (fs.existsSync(f) && fs.statSync(f).mtimeMs > cas + 1000) out.push(rel);
  };
  for (const f of VSTUPY) zkus(path.join("data", f));
  const vyrezy = path.join(slozka, "vyrezy");
  if (fs.existsSync(vyrezy))
    for (const f of fs.readdirSync(vyrezy))
      if (/\.jpe?g$/i.test(f)) zkus(path.join("vyrezy", f));
  return out;
};

/** Odstavce skutečného textu v údajích od rodiny (bez nadpisů, poznámek a úvodní věty šablony). */
export const odstavceRodiny = (text: string) =>
  bezPoznamek(text)
    .replace(/\r/g, "")
    .split(/\n\s*\n|\n(?=[-*] )/)
    .map((o) => o.replace(/^#+ .*$/gm, "").trim())
    .filter(
      (o) =>
        o.length >= 40 && !/^Co víme z vyprávění a rodinných dokumentů/.test(o),
    );

export const nactiRodokmen = (
  film: Film,
  volby: { iZastaraly?: boolean } = {},
): Rodokmen => {
  const slozka = film.rodokmen;
  const siteSoubor = path.join(slozka, "web/src/data/site.json");
  const upozorneni: string[] = [];

  const verzeSoubor = path.join(slozka, ".skill_verze");
  if (!fs.existsSync(path.join(slozka, "data", "osoby.py")))
    throw new ChybaFilmu(
      `Ve složce ${slozka} není projekt rodokmenu (chybí data/osoby.py).`,
    );
  if (!fs.existsSync(verzeSoubor))
    throw new ChybaFilmu(
      "Projekt rodokmenu nemá číslo verze (.skill_verze), je příliš starý. Aktualizuj ho nejdřív ve skillu rodokmen.",
    );
  const verze = ctiText(verzeSoubor).trim();
  if (!fs.existsSync(siteSoubor))
    throw new ChybaFilmu(
      `Rodokmen nemá webový export (web/src/data/site.json). ${NOVY_EXPORT}`,
    );

  const data = ctiJson<unknown>(siteSoubor);
  const vady = zkontrolujTvar(data);
  if (vady.length)
    throw new ChybaFilmu(
      `Rodokmen má jiný formát dat, než film zná (verze rodokmenu ${verze}, ověřená ${OVERENA_VERZE}):\n  ${vady.slice(0, 20).join("\n  ")}\n` +
        "Nahlas to v Issues repa rodokmen-film-your-legacy. Stačí tento výpis, rodinná data nepřikládej.",
    );
  if (verze !== OVERENA_VERZE && verze !== film.config.rodokmen.overenaVerze)
    upozorneni.push(
      `Rodokmen je ve verzi ${verze}, film je ověřený na ${OVERENA_VERZE}. Tvar dat sedí, pokračuji.`,
    );
  if (fs.existsSync(path.join(slozka, ".skill_sablona", "cekajici.json")))
    upozorneni.push(
      "V rodokmenu čeká nedořešená aktualizace nástrojů; dokonči ji ve skillu rodokmen.",
    );

  const siteCas = fs.statSync(siteSoubor).mtime;
  const novejsi = novejsiSoubory(slozka, siteCas.getTime());
  if (novejsi.length) {
    const veta = `Webový export rodokmenu je starší než jeho data (${novejsi.length} novějších souborů, např. ${novejsi[0]}). ${NOVY_EXPORT}`;
    if (!volby.iZastaraly) throw new ChybaFilmu(veta);
    upozorneni.push(veta);
  }

  const site = data as Site;
  const podleCisla = new Map<number, ZdrojOsoba>();
  for (const p of Object.values(site.people))
    for (const k of [p.k, ...p.also.map((a) => a.k)]) podleCisla.set(k, p);

  const md = (f: string) => {
    const p = path.join(slozka, "data", f);
    return fs.existsSync(p) ? ctiText(p) : "";
  };
  const uvod = (site.config.zajimavosti_na_uvodu ?? []).filter(
    (z) => typeof z?.nadpis === "string" && typeof z?.text === "string",
  );
  const zajimavosti = oddily(md("zajimavosti.md"), "zajimavost");
  const zname = new Set(zajimavosti.map((z) => slugify(cistyText(z.nadpis))));

  const mistaVyrazy = new Map<string, RegExp>();
  for (const [nazev, m] of Object.entries(
    jsonNebo<Record<string, { re?: string }>>(
      path.join(slozka, "data/mista.json"),
      {},
    ),
  )) {
    if (!m?.re) continue;
    try {
      mistaVyrazy.set(nazev, new RegExp(m.re));
    } catch {
      // výraz psaný pro Python, který JavaScript nezná: místo se pak hledá podle názvu
    }
  }
  const dokumenty = jsonNebo<unknown>(
    path.join(slozka, "data/dokumenty.json"),
    [],
  );
  if (
    !Array.isArray(dokumenty) ||
    dokumenty.some(
      (d) => typeof d?.img !== "string" || !Array.isArray(d?.osoby ?? []),
    )
  )
    throw new ChybaFilmu(
      "data/dokumenty.json v rodokmenu má jiný formát, než film zná (čekám img, popis, osoby).",
    );

  return {
    slozka,
    site,
    siteSoubor,
    siteCas,
    verze,
    upozorneni,
    novejsi,
    podleCisla,
    zapisy: new Map(site.records.map((r) => [r.key, r])),
    oddily: [
      ...zajimavosti,
      ...oddily(md("pribeh.md"), "pribeh"),
      // krátké verze z úvodní stránky jen tehdy, když je nemá zajimavosti.md
      ...uvod
        .filter((z) => !zname.has(slugify(z.nadpis)))
        .map((z) => ({
          id: `uvod:${slugify(z.nadpis)}`,
          druh: "uvod" as const,
          nadpis: z.nadpis,
          text: z.text,
          osoby: osobyZOdkazu(z.text),
        })),
    ],
    dokumenty: (dokumenty as Partial<Dokument>[]).map((d) => ({
      img: d.img!,
      popis: d.popis ?? "",
      osoby: d.osoby ?? [],
    })),
    mistaVyrazy,
    udajeOdRodiny: odstavceRodiny(md("udaje_od_rodiny.md")),
  };
};

// ---------- data a roky ----------
export type Druh = "presne" | "asi" | "pred" | "po" | "mezi";
/** Datum s mezemi: `od`/`do` = nejdřívější a nejpozdější možný rok (null = neznáme). */
export type Datum = {
  text: string;
  druh: Druh;
  rok: number | null;
  od: number | null;
  do: number | null;
};

const MESICE =
  "led(?:en|na)|únor[a]?|březen|března|duben|dubna|květen|května|červen(?:ec|ce)?|června|července|srpen|srpna|září|říjen|října|listopad[u]?|prosinec|prosince";
const NEJ = "(?:\\s*\\(\\?\\))?";
const JEDNO = `(?:\\(?\\d{1,2}\\.?${NEJ}\\s*\\)?\\s*)?(?:(?:\\(?(?:\\d{1,2}|[IVX]{1,4})\\.${NEJ}\\s*\\)?|\\d{1,2}\\s*/|(?:${MESICE}))\\s*)?\\d{4}(?!\\d)(?:\\s*\\(?\\?\\)?)?`;
const PREDPONA =
  "asi kolem|asi|cca|kolem|okolo|zhruba|≈|před|nejpozději|po|nejdříve|mezi|od|do|v roce|roku";
const DATUM_RE = new RegExp(
  `^(?:(${PREDPONA})\\s*)?(${JEDNO})(?:\\s*(?:a|až|do|–|-)\\s*(${JEDNO}))?`,
  "i",
);
const rokZ = (t: string) => Number(/(\d{4})(?!\d)/.exec(t)![1]);

/** Datum na začátku textu, nebo null. `zbytek` je text za ním. */
export const rozborData = (
  vstup: string,
): { datum: Datum; zbytek: string } | null => {
  const t = vstup.trim();
  const m = DATUM_RE.exec(t);
  if (!m) return null;
  const pre = (m[1] ?? "").toLowerCase();
  const a = rokZ(m[2]);
  const b = m[3] ? rokZ(m[3]) : null;
  const nejiste = /\?/.test(m[0]);
  let druh: Druh =
    nejiste || /asi|cca|kolem|okolo|zhruba|≈/.test(pre) ? "asi" : "presne";
  if (b !== null) druh = "mezi";
  else if (pre === "před" || pre === "nejpozději" || pre === "do")
    druh = "pred";
  else if (pre === "po" || pre === "nejdříve" || pre === "od") druh = "po";
  const meze: Record<Druh, [number | null, number | null]> = {
    presne: [a, a],
    asi: [a - 5, a + 5],
    pred: [null, a],
    po: [a, null],
    mezi: [Math.min(a, b ?? a), Math.max(a, b ?? a)],
  };
  return {
    datum: {
      text: m[0].trim(),
      druh,
      rok: druh === "presne" || druh === "asi" ? a : null,
      od: meze[druh][0],
      do: meze[druh][1],
    },
    zbytek: t.slice(m[0].length),
  };
};

export type Udalost = {
  znak: "*" | "×" | "†";
  datum: Datum | null;
  zbytek: string;
  maCarku: boolean;
};
/** Fakt se značkou `*`, `×`, `†`. Datum, které nejde přečíst, je null – událost se ale neztratí. */
export const rozborFaktu = (fakt: string): Udalost | null => {
  const t = fakt.trim();
  const znak = t[0];
  if (znak !== "*" && znak !== "×" && znak !== "†") return null;
  const telo = t
    .slice(1)
    .replace(/^\s*(?:a\s+)?(?:po)?křtěna?\b\s*/i, "")
    .trim();
  const d = rozborData(telo);
  let datum = d?.datum ?? null;
  let zbytek = d?.zbytek ?? telo.replace(/^\?\s*/, "");
  if (!datum) {
    // neznámý zápis data („* na jaře 1720“): rok bereme jako přibližný, ať se událost netváří přesně
    const m = /^([^,;(]{0,30}?)(\d{4})(?!\d)/.exec(telo);
    if (m) {
      const r = Number(m[2]);
      datum = { text: m[0].trim(), druh: "asi", rok: r, od: r - 5, do: r + 5 };
      zbytek = telo.slice(m[0].length);
    }
  }
  const maCarku = /^\s*[,;]/.test(zbytek);
  return {
    znak,
    datum,
    zbytek: zbytek.replace(/^[\s,;]+/, "").trim(),
    maCarku,
  };
};

/** Roky z pole `y`: „1890–1944“, „asi 1665 – 1729“, „* 1980“, „† 1940“, „? – před 1743“, „– po 1921“. */
export const rozborRoku = (
  y: string,
): { narozeni: Datum | null; umrti: Datum | null; zemrel: boolean } => {
  const t = (y ?? "").trim();
  const jedno = (s: string) =>
    rozborData(s.replace(/^[*†\s]+/, ""))?.datum ?? null;
  if (t.startsWith("†"))
    return { narozeni: null, umrti: jedno(t), zemrel: true };
  if (t.startsWith("*") && !t.includes("†"))
    return { narozeni: jedno(t), umrti: null, zemrel: false };
  const m = /^(.*?)\s*(?:[–—-]|†)\s*(.*)$/.exec(t);
  if (!m) return { narozeni: jedno(t), umrti: null, zemrel: false };
  const umrti = jedno(m[2]);
  return {
    narozeni: jedno(m[1]),
    umrti,
    zemrel: umrti !== null || /\?/.test(m[2]) || t.includes("†"),
  };
};

const SLOVA_JEDN: [RegExp, number][] = [
  [/^(jedna|jeden|jedno|prvni\w*)$/, 1],
  [/^(dva|dve|druh\w+)$/, 2],
  [/^(tri|tret\w+)$/, 3],
  [/^(ctyri|ctvrt\w+)$/, 4],
  [/^(pet|pat\w+)$/, 5],
  [/^(sest|sest(eho|em|y|emu|ym))$/, 6],
  [/^(sedm|sedm(eho|em|y|emu|ym))$/, 7],
  [/^(osm|osm(eho|em|y|emu|ym))$/, 8],
  [/^(devet|devat\w+)$/, 9],
];
const SLOVA_NACT: [RegExp, number][] = [
  [/^deset$|^desat\w+$/, 10],
  [/^jedenact/, 11],
  [/^dvanact/, 12],
  [/^trinact/, 13],
  [/^ctrnact/, 14],
  [/^patnact/, 15],
  [/^sestnact/, 16],
  [/^sedmnact/, 17],
  [/^osmnact/, 18],
  [/^devatenact/, 19],
];
const SLOVA_DES: [RegExp, number][] = [
  [/^dvac[ea]t/, 20],
  [/^tric[ea]t/, 30],
  [/^ctyric[ea]t/, 40],
  [/^padesat/, 50],
  [/^sedesat/, 60],
  [/^sedmdesat/, 70],
  [/^osmdesat/, 80],
  [/^devadesat/, 90],
];
const najdiCislo = (w: string | undefined, z: [RegExp, number][]) =>
  w ? z.find(([re]) => re.test(w))?.[1] : undefined;
/** Všechny roky v textu, i vypsané slovy („tisíc devět set padesát dva“, „devatenáct set deset“) – vyprávění čísla vypisuje slovy. */
export const rokyVTextu = (text: string): number[] => {
  const out = [...text.matchAll(/(?<!\d)(1\d{3}|20\d{2})(?!\d)/g)].map((m) =>
    Number(m[1]),
  );
  const w = norm(text).match(/[a-z]+/g) ?? [];
  for (let i = 0; i < w.length; i++) {
    let zaklad: number | undefined;
    let j = i;
    const nact = najdiCislo(w[i], SLOVA_NACT);
    if (nact && nact > 10 && w[i + 1] === "set") {
      zaklad = nact * 100;
      j = i + 2;
    } else if (/^dva$/.test(w[i]) && /^tisic/.test(w[i + 1] ?? "")) {
      zaklad = 2000;
      j = i + 2;
    } else if (/^tisic/.test(w[i])) {
      const stovky = najdiCislo(w[i + 1], SLOVA_JEDN);
      if (w[i + 1] === "sto") [zaklad, j] = [1100, i + 2];
      else if (stovky && /^(set|sta|ste)$/.test(w[i + 2] ?? ""))
        [zaklad, j] = [1000 + stovky * 100, i + 3];
    }
    if (zaklad === undefined) continue;
    const desitky =
      najdiCislo(w[j], SLOVA_NACT) ?? najdiCislo(w[j], SLOVA_DES) ?? 0;
    if (desitky) j++;
    const jednotky =
      desitky === 0 || desitky >= 20 ? (najdiCislo(w[j], SLOVA_JEDN) ?? 0) : 0;
    out.push(zaklad + desitky + jednotky);
    i = Math.max(i, j - 1);
  }
  return out;
};

// ---------- povolání ----------
const NENI_POVOLANI =
  /^(syn|dcera|děti|dítě|vdov|bratr|sestr|manžel|nemanžel|provd|roz\.|rozen|žil|bydl|zemřel|narozen|pohřb|křtěn|táž osoba|z |ze |v |ve |psán|oddán|naposledy|ovdověl|před |po |asi |uveden|kmotr|svědek|[^a-záčďéěíňóřšťúůýž])/;
export const jePovolani = (fakt: string) =>
  fakt.length <= 60 && !/\d/.test(fakt) && !NENI_POVOLANI.test(fakt.trim());

/** Spustí skript a chyby pro člověka vypíše bez výpisu kódu. */
export const spust = (fn: () => void | Promise<void>) => {
  Promise.resolve()
    .then(fn)
    .catch((e: unknown) => {
      console.error(e instanceof ChybaFilmu ? `✖ ${e.message}` : e);
      process.exitCode = 1;
    });
};
