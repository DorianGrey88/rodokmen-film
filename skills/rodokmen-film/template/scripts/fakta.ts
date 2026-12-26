/**
 * Hlídač faktů: co se v rodokmenu změnilo od chvíle, kdy byly scény napsané, a kterých scén se to týká.
 *
 *   npm run fakta                               porovná rodokmen s otiskem a vypíše změny po scénách
 *   npm run fakta -- --potvrdit                 uloží dnešní stav jako nový otisk (až jsou změny ve filmu)
 *   npm run fakta -- --potvrdit --scena <id>    potvrdí jen jednu scénu
 *
 * Vstup:  data/fakta.json – ručně: {"scenes": {"<id>": {"osoby": [slug], "zapisy": [klíč], "texty": ["zajimavost:…"]}}}
 * Otisk:  data/fakta-otisk.json – vzniká jen tady. U chráněných osob je v něm jen kontrolní součet, žádný text.
 * Kód 0 = beze změn, 3 = něco se změnilo nebo vazba chybí. Rodokmen se jen čte.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import {
  ChybaFilmu,
  cistyText,
  jsonNebo,
  jenVolby,
  nactiFilm,
  nactiRodokmen,
  slugify,
  spust,
  volba,
  zapisJson,
} from "./lib-rodokmen";
import { texty } from "./lib-rodokmen-film";
import { Soukromi } from "./lib-rodokmen-soukromi";
import { nactiVstup } from "./vstup-kontrola";

type Vazby = { osoby?: string[]; zapisy?: string[]; texty?: string[] };
type Pole = Record<string, string>;
type OtiskSceny = {
  osoby: Record<string, Pole>;
  zapisy: Record<string, Pole>;
  texty: Record<string, Pole>;
};
type Otisk = {
  _popis: string;
  zdroj: string;
  /** číslo a jméno výchozí osoby jako součet: když se změní, čísla předků znamenají někoho jiného */
  koren: string;
  scenes: Record<string, OtiskSceny>;
  prehled: {
    osoby: string[];
    zapisy: string[];
    dokumenty: string[];
    texty: Pole;
    spory: Pole;
  };
};
const NAZVY: Pole = {
  jmeno: "jméno",
  k: "číslo v rodokmenu",
  y: "roky",
  st: "míra doložení",
  fakta: "fakta",
  poznamka: "poznámka",
  otec: "otec",
  matka: "matka",
  partner: "manžel/ka",
  pribuzni: "sourozenci a příbuzní",
  datum: "datum",
  nazev: "název",
  shrnuti: "shrnutí",
  prepis: "přepis",
  preklad: "překlad",
  vyrez: "výřez",
  text: "text",
  chybi: "chybí",
  soucet: "chráněná osoba – něco se změnilo, podívej se do rodokmenu",
};
const soucet = (x: unknown) =>
  createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

/** Řádky a věty, které přibyly a zmizely. */
const rozdil = (a: string, b: string) => {
  const cut = (t: string) =>
    t
      .split(/\n|(?<=[.;])\s+(?=[\p{Lu}„×†*])/u)
      .map((x) => x.trim())
      .filter(Boolean);
  const [A, B] = [new Set(cut(a)), new Set(cut(b))];
  return {
    plus: [...B].filter((x) => !A.has(x)),
    minus: [...A].filter((x) => !B.has(x)),
  };
};

spust(() => {
  jenVolby({ scena: "text", potvrdit: "ano" });
  const film = nactiFilm();
  nactiVstup(film);
  const rod = nactiRodokmen(film, { iZastaraly: true });
  const soukromi = new Soukromi(film, rod);
  const { site } = rod;
  const vazbySoubor = path.join(film.slozka, "data/fakta.json");
  const otiskSoubor = path.join(film.slozka, "data/fakta-otisk.json");
  const vazby =
    jsonNebo<{ scenes?: Record<string, Vazby> }>(vazbySoubor, {}).scenes ?? {};
  const stary = jsonNebo<Otisk | null>(otiskSoubor, null);
  const jen = volba("scena");
  if (jen && !vazby[jen])
    throw new ChybaFilmu(`Scéna „${jen}“ v data/fakta.json není.`);

  const osoba = (slug: string): Pole => {
    const p = site.people[slug];
    if (!p) return { chybi: "osoba v rodokmenu není" };
    if (!soukromi.podrobnosti(slug)) return { soucet: soucet(p) };
    const udaj = (t: string) =>
      !t || soukromi.udajProjde(t, p)
        ? t
        : `(údaj o chráněné osobě ${soucet(t)})`;
    const jmenoRodice = (s: string | null) =>
      s && !soukromi.jenKrestni(s)
        ? site.people[s].name
        : s
          ? "(chráněná osoba)"
          : "";
    return {
      jmeno: p.name,
      k: String(p.k),
      y: p.y,
      st: p.st,
      fakta: p.facts.map(udaj).join("\n"),
      poznamka: udaj(p.note),
      otec: jmenoRodice(p.father),
      matka: jmenoRodice(p.mother),
      partner: jmenoRodice(p.spouse),
      pribuzni: p.side
        .map((b) =>
          soukromi.stavBocniho(b.name).stav === "volna"
            ? `${b.name}: ${b.text}`
            : `(chráněný příbuzný ${soucet(b)})`,
        )
        .join("\n"),
    };
  };
  const zapis = (klic: string): Pole => {
    const r = rod.zapisy.get(klic);
    if (!r) return { chybi: "zápis v rodokmenu není" };
    if (r.people.some((s) => !soukromi.podrobnosti(s)))
      return { soucet: soucet(r) };
    return {
      datum: r.date,
      nazev: r.title,
      shrnuti: r.summary,
      prepis: r.orig,
      preklad: r.cs,
      vyrez: r.img ? "je" : "není",
    };
  };
  const oddily = new Map(rod.oddily.map((o) => [o.id, o]));
  const oddil = (id: string): Pole => {
    const o = oddily.get(id);
    if (!o) return { chybi: "text v rodokmenu není" };
    const t = `${cistyText(o.nadpis)}\n${cistyText(o.text)}`;
    return soukromi.hledej(`${o.nadpis}\n${o.text}`).length
      ? { soucet: soucet(t) }
      : { text: t };
  };
  const mapa = (seznam: string[] | undefined, fn: (x: string) => Pole) =>
    Object.fromEntries((seznam ?? []).map((x) => [x, fn(x)]));
  const git = (...a: string[]) => {
    try {
      return execFileSync(
        "git",
        ["--no-optional-locks", "-C", rod.slozka, ...a],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).trim();
    } catch {
      return ""; // rodokmen bez gitu nevadí
    }
  };
  const koren = site.people[site.root];
  const nyni: Otisk = {
    _popis:
      "Vzniká jen skriptem scripts/fakta.ts (npm run fakta -- --potvrdit). Ručně neupravovat.",
    zdroj: git("rev-parse", "HEAD"),
    koren: soucet([koren.name, koren.sex]),
    scenes: Object.fromEntries(
      Object.entries(vazby).map(([id, v]) => [
        id,
        {
          osoby: mapa(v.osoby, osoba),
          zapisy: mapa(v.zapisy, zapis),
          texty: mapa(v.texty, oddil),
        },
      ]),
    ),
    prehled: {
      osoby: Object.keys(site.people)
        .map((s) =>
          soukromi.podrobnosti(s) ? s : `chráněná osoba ${soucet(s)}`,
        )
        .sort(),
      zapisy: [...rod.zapisy.keys()].sort(),
      dokumenty: rod.dokumenty.map((d) => soucet(d.img)).sort(),
      texty: Object.fromEntries(
        rod.oddily.map((o) => [o.id, soucet([o.nadpis, o.text])]),
      ),
      spory: Object.fromEntries(
        [...site.issues, ...site.hypotheses].map((i) => [
          soukromi.hledej(i.title).length
            ? `otázka ${soucet(i.title)}`
            : i.title,
          soucet(i.text),
        ]),
      ),
    },
  };
  if (stary && stary.koren !== nyni.koren)
    throw new ChybaFilmu(
      "Rodokmen má jinou výchozí osobu než při posledním potvrzení. Čísla předků teď znamenají jiné lidi; projdi vazby v data/fakta.json a smaž data/fakta-otisk.json.",
    );

  // ---------- změny po scénách ----------
  let zmeny = 0;
  const chybi: string[] = [];
  for (const [id, s] of Object.entries(nyni.scenes)) {
    if (jen && id !== jen) continue;
    const pred = stary?.scenes[id];
    const out: string[] = [];
    for (const druh of ["osoby", "zapisy", "texty"] as const)
      for (const [klic, ted] of Object.entries(s[druh])) {
        const byl = pred?.[druh]?.[klic];
        if (ted.chybi) {
          chybi.push(
            `${id}: ${klic} – ${ted.chybi}${druh === "osoby" ? navrhOsobu(byl) : druh === "zapisy" ? navrhZapis(klic) : ""}`,
          );
          continue;
        }
        if (!byl) continue; // nová vazba, ne změna v rodokmenu
        for (const pole of new Set([
          ...Object.keys(byl),
          ...Object.keys(ted),
        ])) {
          if (byl[pole] === ted[pole]) continue;
          out.push(`  ${klic} · ${NAZVY[pole] ?? pole}`);
          if (pole === "soucet") continue;
          const d = rozdil(byl[pole] ?? "", ted[pole] ?? "");
          d.minus.forEach((x) => out.push(`    − ${x.slice(0, 400)}`));
          d.plus.forEach((x) => out.push(`    + ${x.slice(0, 400)}`));
        }
      }
    if (!out.length) continue;
    zmeny++;
    console.log(`\n■ ${id}\n${out.join("\n")}`);
  }
  /** Adresa osoby se mění s doplněním roku: podle čísla a jména nabídne novou. */
  function navrhOsobu(byl: Pole | undefined): string {
    const p = byl?.k ? rod.podleCisla.get(Number(byl.k)) : undefined;
    if (!p) return "";
    const stejne = slugify(p.name) === slugify(byl!.jmeno ?? "");
    return `; pod číslem ${byl!.k} je teď ${p.slug}${stejne ? " (stejné jméno, nejspíš jen nová adresa)" : " – JINÉ jméno, ověř"}`;
  }
  function navrhZapis(klic: string): string {
    const casti = new Set(klic.split("_"));
    const podobne = [...rod.zapisy.keys()]
      .map((k) => [k, k.split("_").filter((c) => casti.has(c)).length] as const)
      .filter(([, n]) => n >= Math.max(3, casti.size - 2))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);
    return podobne.length
      ? `; podobné: ${podobne.map(([k]) => k).join(", ")}`
      : "";
  }
  if (chybi.length)
    console.log(
      `\nCHYBÍ V RODOKMENU (oprav data/fakta.json):\n  ${chybi.join("\n  ")}`,
    );

  // scény ze scénáře, které nikdo nehlídá
  const scenar = jsonNebo<{ scenes?: { id: string }[] }>(
    path.join(film.slozka, "data/script.json"),
    {},
  );
  const nehlidane = (scenar.scenes ?? [])
    .filter((s) => !vazby[s.id] && texty(s).length > 1)
    .map((s) => s.id);
  if (nehlidane.length)
    console.log(
      `\nSCÉNY BEZ VAZEB NA RODOKMEN (doplň do data/fakta.json, i prázdné): ${nehlidane.join(", ")}`,
    );

  if (!stary)
    console.log(
      "\nOtisk ještě neexistuje. Až budou vazby hotové: npm run fakta -- --potvrdit",
    );
  else {
    const nove = (a: string[], b: string[]) => b.filter((x) => !a.includes(x));
    const jine = (a: Pole, b: Pole) =>
      Object.keys(b).filter((k) => a[k] !== b[k]);
    const prehled: [string, string[]][] = [
      ["nové osoby", nove(stary.prehled.osoby, nyni.prehled.osoby)],
      ["nové zápisy", nove(stary.prehled.zapisy, nyni.prehled.zapisy)],
      [
        "nové nebo změněné zajímavosti a kapitoly",
        jine(stary.prehled.texty, nyni.prehled.texty),
      ],
      [
        "změněné otázky a domněnky",
        jine(stary.prehled.spory, nyni.prehled.spory),
      ],
    ];
    for (const [nazev, seznam] of prehled)
      if (seznam.length)
        console.log(
          `\n${nazev} (${seznam.length}):\n  ${seznam.slice(0, 40).join("\n  ")}`,
        );
    const fotek = nove(stary.prehled.dokumenty, nyni.prehled.dokumenty).length;
    if (fotek)
      console.log(
        `\nnové fotografie a dokumenty: ${fotek} (data/dokumenty.json v rodokmenu)`,
      );
    console.log(
      zmeny
        ? `\nZměny se týkají scén: ${zmeny}. Předělej jen je, pak spusť npm run fakta -- --potvrdit --scena <id>.`
        : "\nFakta, o která se scény opírají, se nezměnila.",
    );
  }
  const historie =
    stary?.zdroj && /^[0-9a-f]{40}$/.test(stary.zdroj)
      ? git(
          "log",
          `${stary.zdroj}..HEAD`,
          "--format=%h %ad %s",
          "--date=format:%d.%m. %H:%M",
          "--",
          "data",
        )
      : "";
  if (historie)
    console.log(
      `\nNOVÉ V HISTORII RODOKMENU od posledního potvrzení (přečíst a posoudit):\n  ${historie.split("\n").slice(0, 40).join("\n  ")}`,
    );
  for (const w of rod.upozorneni) console.log(`\n⚠ ${w}`);
  if (rod.novejsi.length)
    console.log("⚠ Porovnání výše nejnovější nálezy NEVIDÍ.");

  if (process.argv.includes("--potvrdit")) {
    if (rod.novejsi.length)
      throw new ChybaFilmu(
        "Otisk neukládám: webový export rodokmenu je starý, potvrdil by se neúplný stav.",
      );
    if (chybi.length)
      throw new ChybaFilmu(
        "Otisk neukládám: nejdřív oprav chybějící vazby v data/fakta.json.",
      );
    const dalsi: Otisk =
      jen && stary
        ? { ...stary, scenes: { ...stary.scenes, [jen]: nyni.scenes[jen] } }
        : jen
          ? { ...nyni, scenes: { [jen]: nyni.scenes[jen] } }
          : nyni;
    zapisJson(film, otiskSoubor, dalsi);
    console.log(`✔ Otisk uložen (${jen ?? "všechny scény"}).`);
    return;
  }
  if (zmeny || chybi.length) process.exitCode = 3;
});
