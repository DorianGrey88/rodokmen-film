/**
 * Převod rodokmenu na data filmu (data/video-data.json) a kontrola hotového scénáře.
 * Do filmu jde jen to, co je tu vyjmenované; ostatní pole zdroje (kontakty, přihlášení, id stromů…) se nečtou.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { vypadaJakoAdresa } from "./kontakty.mjs";
import {
  ChybaFilmu,
  bezDiakritiky,
  cistyText,
  ctiJson,
  ctiText,
  jePovolani,
  jsonNebo,
  norm,
  rozborFaktu,
  rozborRoku,
  slugify,
  type Datum,
  type Dolozeni,
  type Film,
  type Rodokmen,
  type ZdrojOsoba,
} from "./lib-rodokmen";
import {
  rozlozJmeno,
  type Nalez,
  type Soukromi,
} from "./lib-rodokmen-soukromi";

export const VERZE_FORMATU = 1;

export type VitalEvent = {
  date: string | null;
  /** jen u přesného a přibližného data; „před 1700“ má year null a meze v from/to */
  year: number | null;
  approx: boolean;
  from: number | null;
  to: number | null;
  place: string | null;
  placeText: string | null;
  house: string | null;
};
export type Photo = {
  src: string;
  caption: string;
  recordKey: string;
  focus: [number, number, number, number] | null;
};
export type Person = {
  id: string;
  kekule: number;
  name: string;
  givenName: string;
  surname: string;
  sex: "M" | "F";
  /** true = ve filmu jen křestním jménem (žije, nebo by mohla žít) */
  living: boolean;
  /** true = jméno smí zaznít, podrobnosti ne (nedávno zemřelý bez souhlasu) */
  nameOnly: boolean;
  generation: number;
  relation: string;
  line: string | null;
  certainty: Dolozeni;
  years: string | null;
  birth: VitalEvent | null;
  death: VitalEvent | null;
  occupations: string[];
  facts: string[];
  father: string | null;
  mother: string | null;
  spouse: string | null;
  homePlace: string | null;
  photo: Photo | null;
};
export type Blokace = { id: string; nalezy: Nalez[] };
/** obrázek: možné zdroje v pořadí přednosti → cíl v public/ */
export type Obrazek = { klic: string; zdroje: string[]; cil: string };

type Place = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  source: "rodokmen" | "doplneno";
  verified: boolean;
  note?: string;
};
type Historie = {
  udalosti: { year: number; title: string; text: string; zdroj?: string }[];
};
type MistaNavic = {
  aliasy?: Record<string, string>;
  mista?: {
    name: string;
    lat: number;
    lon: number;
    overeno?: boolean;
    poznamka?: string;
  }[];
};

export const otiskVstupu = (film: Film, rod: Rodokmen): string => {
  const h = createHash("sha256");
  h.update(ctiText(rod.siteSoubor));
  for (const f of ["pribeh.md", "zajimavosti.md", "dokumenty.json"]) {
    const p = path.join(rod.slozka, "data", f);
    h.update(`|${f}|${fs.existsSync(p) ? ctiText(p) : ""}`);
  }
  const { soukromi, vetve, film: f, fotky } = film.config;
  h.update(JSON.stringify([soukromi, vetve, f, fotky]));
  const mistni = path.join(film.slozka, soukromi.souhlasy);
  h.update(fs.existsSync(mistni) ? ctiText(mistni) : "");
  return h.digest("hex").slice(0, 16);
};
const otiskObsahu = (data: Record<string, unknown>) =>
  createHash("sha256")
    .update(JSON.stringify({ ...data, meta: null }))
    .digest("hex")
    .slice(0, 16);

/** Vybere osoby filmu: bez vynechaných větví (předek dostupný i z povolené větve zůstane). */
const vynechana = (p: ZdrojOsoba, vetve: number[]) =>
  vetve.length > 0 &&
  [p.k, ...p.also.map((a) => a.k)].every((k) => {
    for (let x = k; x > 1; x = Math.floor(x / 2))
      if (vetve.includes(x)) return true;
    return false;
  });

export const sestavData = (film: Film, rod: Rodokmen, soukromi: Soukromi) => {
  const { site } = rod;
  const varovani: string[] = [...rod.upozorneni, ...soukromi.upozorneni];
  const blokace: Blokace[] = [];
  const pocty = { vynechanychUdaju: 0, vynechanychVyrezu: 0 };
  const vynechat = new Set(soukromi.mistni.vynechat);

  /** Text, který může zaznít nebo být vidět. Při shodě se výroba zastaví. */
  const over = (id: string, text: string): boolean => {
    if (!text) return true;
    const n = soukromi.hledej(text, { citlive: true });
    const vazne = n.filter((x) => x.druh !== "citlive");
    if (vazne.length) blokace.push({ id, nalezy: vazne });
    else if (n.length)
      varovani.push(
        `${id}: citlivé téma – scénář s ním bude potřebovat výslovný souhlas.`,
      );
    if (vypadaJakoAdresa(text))
      varovani.push(
        `${id}: v textu je nejspíš adresa. Starý dům je v pořádku, dnešní bydliště do filmu nepatří.`,
      );
    return !vazne.length;
  };

  // ---------- osoby filmu ----------
  const vybrane = Object.values(site.people)
    .filter((p) => p.st !== "unk" && !vynechana(p, film.config.vetve.vynechat))
    .sort((a, b) => a.k - b.k);
  if (!vybrane.some((p) => p.slug === site.root))
    throw new ChybaFilmu(
      "Výchozí osoba rodokmenu nesmí mít doložení „unk“; doplň ji v rodokmenu.",
    );
  const idMap = new Map<string, string>();
  const pouzita = new Set(
    vybrane.filter((p) => soukromi.podrobnosti(p.slug)).map((p) => p.slug),
  );
  for (const p of vybrane) {
    if (soukromi.podrobnosti(p.slug)) {
      idMap.set(p.slug, p.slug);
      continue;
    }
    // adresa ze zdroje obsahuje příjmení a rok narození
    const zaklad =
      slugify(
        soukromi.jenKrestni(p.slug) ? krestniJmeno(p.name) : cisteJmeno(p.name),
      ) || "osoba";
    let id = zaklad;
    for (let n = 2; pouzita.has(id); n++) id = `${zaklad}-${n}`;
    pouzita.add(id);
    idMap.set(p.slug, id);
  }
  const ref = (s: string | null) => (s ? (idMap.get(s) ?? null) : null);

  // ---------- místa ----------
  const navic = jsonNebo<MistaNavic>(
    path.join(film.slozka, film.config.mista.doplnek),
    {},
  );
  const historie = jsonNebo<Historie>(
    path.join(film.slozka, film.config.historie),
    { udalosti: [] },
  );
  const places = new Map<string, Place>();
  for (const m of site.places)
    if (!m.hypothesis)
      places.set(m.name, {
        id: slugify(m.name),
        name: m.name,
        lat: m.lat,
        lon: m.lon,
        source: "rodokmen",
        verified: true,
      });
  for (const m of navic.mista ?? [])
    places.set(m.name, {
      id: slugify(m.name),
      name: m.name,
      lat: m.lat,
      lon: m.lon,
      source: "doplneno",
      verified: m.overeno === true,
      note: m.poznamka,
    });
  const jmenaMist = [...places.keys(), ...Object.keys(navic.aliasy ?? {})].sort(
    (a, b) => b.length - a.length,
  );
  const pouzitaMista = new Set<string>();
  const neznamaMista = new Map<string, number>();
  const najdiMisto = (t: string): Place | null => {
    const jmeno = jmenaMist.find(
      (n) => t === n || (t.startsWith(n) && /^[\s,(]/.test(t.slice(n.length))),
    );
    const pl = jmeno ? places.get(navic.aliasy?.[jmeno] ?? jmeno) : undefined;
    if (pl) return pl;
    for (const [nazev, re] of rod.mistaVyrazy)
      if (t.search(re) === 0 && places.has(nazev)) return places.get(nazev)!;
    return null;
  };

  const udalost = (
    e: NonNullable<ReturnType<typeof rozborFaktu>>,
    partner: string | null,
  ): VitalEvent => {
    const cast = e.zbytek
      .replace(/\([^)]*\)/g, " ")
      .split(/[,;]|\s[–—]\s/)[0]
      .trim();
    const fara = /^\(fara ([^)]+)\)/.exec(e.zbytek)?.[1];
    const dum = /(?:čp\.|č\.\s?p\.)\s*(\d+)/.exec(cast)?.[1] ?? null;
    let text: string | null =
      fara ?? cast.replace(/\s*(?:čp\.|č\.\s?p\.|č\.).*$/, "").trim();
    let misto = text ? najdiMisto(text) : null;
    if (!fara && (!text || !/^\p{Lu}/u.test(text))) text = null;
    // „× 1919 Josefa Pokorná, vdova“: za datem je rovnou partner, ne místo
    if (
      text &&
      !misto &&
      e.znak === "×" &&
      (e.maCarku || !e.zbytek.includes(",") || jePartner(text, partner))
    )
      text = null;
    if (text && misto) text = misto.name;
    if (text && !misto)
      neznamaMista.set(text, (neznamaMista.get(text) ?? 0) + 1);
    if (!text) misto = null;
    if (misto) pouzitaMista.add(misto.name);
    return {
      ...zData(e.datum),
      place: misto?.id ?? null,
      placeText: text,
      house: dum,
    };
  };

  const domov = new Map<string, string>();
  for (const m of site.places)
    if (!m.hypothesis)
      for (const l of m.lines)
        for (const s of l.people) if (!domov.has(s)) domov.set(s, m.name);

  // ---------- obrázky zápisů ----------
  const obrazky = new Map<string, Obrazek>();
  const recordImages: Record<string, Photo> = {};
  const zdrojeObrazku = (klic: string): string[] => {
    const prepis = film.config.fotky.prepis[klic];
    if (prepis) return [path.resolve(film.slozka, prepis)];
    return [
      ...film.config.fotky.slozky.map((s) =>
        path.join(rod.slozka, s, `${klic}.jpg`),
      ),
      path.join(rod.slozka, "web/public/img", `${klic}.jpg`),
    ];
  };
  /** Jméno souboru nesmí prozradit, co se z textu vynechalo. */
  const cil = (klic: string) =>
    `photos/${soukromi.hledej(klic, { soubor: true }).length ? `obrazek-${createHash("sha1").update(klic).digest("hex").slice(0, 10)}` : slugify(klic).replace(/-/g, "_")}.jpg`;
  const vyrez = (klic: string): Photo | null => {
    const r = rod.zapisy.get(klic);
    if (!r?.img || soukromi.procNeZapis(klic)) return null;
    if (recordImages[klic]) return recordImages[klic];
    const caption =
      [r.kindName, r.date].filter(Boolean).join(", ") +
      (r.volume ? ` – ${r.volume}` : "");
    if (!over(`zapis:${klic}`, caption)) return null;
    const box = r.boxes[0];
    const foto: Photo = {
      src: cil(klic),
      caption,
      recordKey: klic,
      focus: box?.length === 4 ? (box as Photo["focus"]) : null,
    };
    obrazky.set(klic, { klic, zdroje: zdrojeObrazku(klic), cil: foto.src });
    return (recordImages[klic] = foto);
  };

  // ---------- osoby ----------
  const snatky: { a: string; b: string | null; ev: VitalEvent }[] = [];
  const people: Person[] = vybrane.map((p) => {
    const krestni = soukromi.jenKrestni(p.slug);
    const cele = cisteJmeno(p.name);
    const zaklad = {
      id: idMap.get(p.slug)!,
      kekule: p.k,
      sex: p.sex,
      generation: p.gen,
      relation: p.rel,
      line: p.lineSlug,
      certainty: p.st,
      father: ref(p.father),
      mother: ref(p.mother),
      spouse: ref(p.spouse),
      givenName: krestniJmeno(p.name),
    };
    const prazdne = {
      years: null,
      birth: null,
      death: null,
      occupations: [],
      facts: [],
      homePlace: null,
      photo: null,
    };
    if (krestni)
      return {
        ...zaklad,
        ...prazdne,
        name: zaklad.givenName,
        surname: "",
        living: true,
        nameOnly: false,
      };
    const jmeno = {
      name: cele,
      surname: cele.split(" ").slice(1).join(" "),
      living: false,
    };
    if (!soukromi.podrobnosti(p.slug))
      return { ...zaklad, ...prazdne, ...jmeno, nameOnly: true };

    let birth: VitalEvent | null = null;
    let death: VitalEvent | null = null;
    const facts: string[] = [];
    const partner = p.spouse ? site.people[p.spouse] : null;
    for (const f of p.facts) {
      const e = rozborFaktu(f);
      // sňatek s chráněným člověkem je i jeho údaj
      const cizi =
        e?.znak === "×" && partner && !soukromi.podrobnosti(partner.slug);
      if (cizi || !soukromi.udajProjde(f, p)) {
        pocty.vynechanychUdaju++;
        continue;
      }
      if (!e) facts.push(cistyText(f));
      else if (e.znak === "*") birth ??= udalost(e, null);
      else if (e.znak === "†") death ??= udalost(e, null);
      else
        snatky.push({
          a: zaklad.id,
          b: zaklad.spouse,
          ev: udalost(e, partner?.name ?? null),
        });
    }
    const y = rozborRoku(p.y);
    if (y.narozeni)
      birth ??= {
        ...zData(y.narozeni),
        place: null,
        placeText: null,
        house: null,
      };
    if (y.umrti)
      death ??= {
        ...zData(y.umrti),
        place: null,
        placeText: null,
        house: null,
      };
    const domovNazev = domov.get(p.slug);
    const homePlace =
      birth?.place ??
      (domovNazev ? (places.get(domovNazev)?.id ?? null) : null);
    if (!birth?.place && domovNazev) pouzitaMista.add(domovNazev);
    const sObrazem = p.records
      .map((k) => rod.zapisy.get(k))
      .filter((r) => r?.img);
    pocty.vynechanychVyrezu += sObrazem.filter((r) =>
      soukromi.procNeZapis(r!.key),
    ).length;
    const nej = [...sObrazem]
      .sort((a, b) => "NOZISJ".indexOf(a!.kind) - "NOZISJ".indexOf(b!.kind))
      .map((r) => vyrez(r!.key))
      .find(Boolean);
    return {
      ...zaklad,
      ...jmeno,
      nameOnly: false,
      years: p.y || null,
      birth,
      death,
      occupations: facts
        .map((f) => f.split(/[,;(]/)[0].trim())
        .filter(jePovolani),
      facts,
      homePlace,
      photo: nej ?? null,
    };
  });
  const byId = new Map(people.map((p) => [p.id, p]));

  // ---------- vztahy, přesuny, časová osa ----------
  const relationships: (
    | { type: "parent"; parent: string; child: string }
    | { type: "spouse"; a: string; b: string; marriage: VitalEvent | null }
  )[] = [];
  const pary = new Set<string>();
  for (const p of people) {
    for (const r of [p.father, p.mother])
      if (r) relationships.push({ type: "parent", parent: r, child: p.id });
    if (!p.spouse || pary.has([p.id, p.spouse].sort().join("|"))) continue;
    pary.add([p.id, p.spouse].sort().join("|"));
    relationships.push({
      type: "spouse",
      a: p.id,
      b: p.spouse,
      marriage:
        snatky.find((x) => x.a === p.id || x.a === p.spouse)?.ev ?? null,
    });
  }
  const moves = people
    .flatMap((p) =>
      [p.father, p.mother].flatMap((id) => {
        const r = id ? byId.get(id) : undefined;
        return r?.homePlace && p.homePlace && r.homePlace !== p.homePlace
          ? [
              {
                from: r.homePlace,
                to: p.homePlace,
                parent: r.id,
                child: p.id,
                generation: r.generation,
                year: p.birth?.year ?? null,
                line: r.line ?? p.line,
              },
            ]
          : [];
      }),
    )
    .sort(
      (a, b) => b.generation - a.generation || (a.year ?? 0) - (b.year ?? 0),
    );

  type Ev = {
    type: "birth" | "marriage" | "death" | "history";
    year: number;
    approx: boolean;
    title: string;
    text?: string;
    people: string[];
    place: string | null;
    line: string | null;
  };
  const events: Ev[] = [];
  for (const p of people)
    for (const [type, ev, nazev] of [
      ["birth", p.birth, "Narození"],
      ["death", p.death, "Úmrtí"],
    ] as const)
      if (ev?.year)
        events.push({
          type,
          year: ev.year,
          approx: ev.approx,
          title: `${nazev}: ${p.name}`,
          people: [p.id],
          place: ev.place,
          line: p.line,
        });
  for (const r of relationships) {
    if (r.type !== "spouse" || !r.marriage?.year) continue;
    const [a, b] = [byId.get(r.a)!, byId.get(r.b)!];
    events.push({
      type: "marriage",
      year: r.marriage.year,
      approx: r.marriage.approx,
      title: `Sňatek: ${a.name} a ${b.name}`,
      people: [a.id, b.id],
      place: r.marriage.place,
      line: a.line ?? b.line,
    });
  }
  if (!Array.isArray(historie.udalosti))
    throw new ChybaFilmu(`${film.config.historie}: čekám seznam „udalosti“.`);
  for (const h of historie.udalosti)
    if (over(`historie:${h.year}`, `${h.title}. ${h.text}`))
      events.push({
        type: "history",
        year: h.year,
        approx: false,
        title: h.title,
        text: h.text,
        people: [],
        place: null,
        line: null,
      });
  events.sort((a, b) => a.year - b.year || a.type.localeCompare(b.type));

  // ---------- rody, příběhy, texty ----------
  const lines = Object.values(site.lines)
    .filter((l) => idMap.has(l.root))
    .map((l) => {
      const id = `rod:${l.slug}`;
      over(id, l.name);
      const popis =
        vynechat.has(id) || !over(id, l.desc) ? "" : cistyText(l.desc);
      return {
        id: l.slug,
        kekule: l.k,
        name: l.name,
        description: popis,
        color: l.color,
        root: ref(l.root)!,
        main: film.config.vetve.hlavni.includes(l.k),
      };
    });
  const stories = rod.oddily
    .filter(
      (o) =>
        !vynechat.has(o.id) &&
        !(
          o.osoby.length &&
          o.osoby.every((s) => site.people[s] && !idMap.has(s))
        ),
    )
    .filter((o) => over(o.id, `${o.nadpis}\n${o.text}`))
    .map((o) => ({
      id: o.id,
      kind: o.druh,
      title: cistyText(o.nadpis),
      text: cistyText(o.text),
      people: o.osoby.flatMap((s) => ref(s) ?? []),
    }));
  const title = film.config.film.nazev || site.config.nazev || "Náš rod";
  over("film.nazev", title);
  over("film.podtitul", film.config.film.podtitul);

  // ---------- obrázky, které si vybral scénář ----------
  const scenar = jsonNebo<unknown>(
    path.join(film.slozka, "data/script.json"),
    {},
  );
  for (const { text } of texty(scenar)) {
    const r = rod.zapisy.get(text);
    if (!r) continue;
    const proc = r.img ? soukromi.procNeZapis(text) : "nemá výřez v rodokmenu";
    if (proc) varovani.push(`Scénář chce výřez „${text}“, ale ${proc}.`);
    else vyrez(text);
  }

  // ---------- rodinné fotografie ----------
  const familyPhotos: Record<
    string,
    { src: string; caption: string; people: string[] }
  > = {};
  let fotekBezPotvrzeni = 0;
  for (const d of rod.dokumenty) {
    if (soukromi.procNeFotka(d.img, d.osoby)) {
      fotekBezPotvrzeni++;
      continue;
    }
    if (vynechat.has(`fotka:${d.img}`) || !over(`fotka:${d.img}`, d.popis))
      continue;
    const src = cil(d.img);
    obrazky.set(d.img, { klic: d.img, zdroje: zdrojeObrazku(d.img), cil: src });
    familyPhotos[d.img] = {
      src,
      caption: cistyText(d.popis),
      people: d.osoby.flatMap(
        (k) => ref(rod.podleCisla.get(k)?.slug ?? null) ?? [],
      ),
    };
  }
  if (fotekBezPotvrzeni)
    varovani.push(
      `${fotekBezPotvrzeni} rodinných fotografií film nepoužije: chybí potvrzení, kdo na nich je, nebo je na nich chráněná osoba.`,
    );

  // ---------- výstup ----------
  const placesOut = [...places.values()]
    .filter((m) => pouzitaMista.has(m.name))
    .sort((a, b) => a.name.localeCompare(b.name, "cs"));
  const roky = people
    .flatMap((p) => [p.birth?.year, p.death?.year])
    .filter((r): r is number => typeof r === "number");
  const obsah = {
    lines,
    people,
    relationships,
    places: placesOut,
    moves,
    events,
    stories,
    recordImages,
    familyPhotos,
  };
  const data = {
    meta: {
      verzeFormatu: VERZE_FORMATU,
      title,
      subtitle: film.config.film.podtitul,
      rodokmenVerze: rod.verze,
      sourceModified: rod.siteCas.toISOString(),
      root: idMap.get(site.root)!,
      soukromi: { otisk: otiskVstupu(film, rod), obsah: otiskObsahu(obsah) },
      stats: {
        people: people.length,
        documented: people.filter((p) => p.certainty === "doc").length,
        probable: people.filter((p) => p.certainty === "prob").length,
        generations: Math.max(...people.map((p) => p.generation)) + 1,
        places: placesOut.length,
        records: site.records.length,
        earliestYear: roky.length ? Math.min(...roky) : null,
        latestYear: roky.length ? Math.max(...roky) : null,
      },
    },
    ...obsah,
  };

  // podklady pro scenáristu a dramaturga: nejistoty, přepisy, sourozenci. Do obrazu se nečtou.
  const projde = (...t: string[]) => t.every((x) => soukromi.udajProjde(x));
  const volni = vybrane.filter((p) => soukromi.podrobnosti(p.slug));
  const podklady = {
    _popis:
      "Podklady pro štáb, vznikají jen skriptem scripts/export.ts. Film je nečte. Údaje o chráněných osobách tu nejsou.",
    osoby: Object.fromEntries(
      volni
        .map(
          (p) =>
            [
              p.slug,
              {
                poznamka: projde(p.note) ? p.note : "",
                zapisy: p.records.filter(
                  (k) =>
                    !soukromi.procNeZapis(k) ||
                    (rod.zapisy.get(k)?.people ?? []).every((s) =>
                      soukromi.podrobnosti(s),
                    ),
                ),
                pribuzni: p.side
                  .filter(
                    (b) =>
                      soukromi.stavBocniho(b.name).stav === "volna" &&
                      projde(b.text),
                  )
                  .map((b) => ({ jmeno: b.name, text: b.text })),
              },
            ] as const,
        )
        .filter(([, v]) => v.poznamka || v.zapisy.length || v.pribuzni.length),
    ),
    zapisy: Object.fromEntries(
      site.records
        .filter(
          (r) =>
            r.people.some((s) => idMap.has(s)) &&
            r.people.every((s) => soukromi.podrobnosti(s)) &&
            projde(r.title, r.summary, r.orig, r.cs),
        )
        .map((r) => [
          r.key,
          {
            druh: r.kindName,
            datum: r.date,
            nazev: r.title,
            shrnuti: r.summary,
            prepis: r.orig,
            preklad: r.cs,
            archiv: r.archive,
            svazek: r.volume,
            vyrez:
              Boolean(recordImages[r.key]) ||
              (r.img && !soukromi.procNeZapis(r.key)),
          },
        ]),
    ),
    otevreneOtazky: site.issues.filter((i) => projde(i.title, i.text)),
    domnenky: site.hypotheses
      .filter((h) => projde(h.title, h.text))
      .map((h) => ({ rod: h.line, title: h.title, text: h.text })),
  };
  return {
    data,
    podklady,
    blokace,
    varovani,
    obrazky: [...obrazky.values()],
    neznamaMista,
    pocty,
  };
};

// ---------- pomocné ----------
const zData = (d: Datum | null) => ({
  date: d?.text ?? null,
  year: d?.rok ?? null,
  approx: d ? d.druh !== "presne" : false,
  from: d?.od ?? null,
  to: d?.do ?? null,
});
const cisteJmeno = (j: string) =>
  j
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
export const krestniJmeno = (j: string) =>
  rozlozJmeno(j)?.krestni[0] ?? cisteJmeno(j).split(" ")[0];
const jePartner = (text: string, partner: string | null) => {
  if (!partner) return false;
  const kmen = (s: string) =>
    new Set(
      (
        bezDiakritiky(s)
          .toLowerCase()
          .match(/[a-z]{3,}/g) ?? []
      ).map((w) => w.slice(0, 4)),
    );
  const p = kmen(partner);
  return [...kmen(text)].some((w) => p.has(w));
};
/** Všechny texty v JSON i s cestou, kde jsou. */
export const texty = (
  v: unknown,
  kde = "",
): { kde: string; text: string }[] => {
  if (typeof v === "string") return v.trim() ? [{ kde, text: v }] : [];
  if (Array.isArray(v))
    return v.flatMap((x, i) =>
      texty(x, `${kde}[${(x as { id?: string } | null)?.id ?? i}]`),
    );
  if (v && typeof v === "object")
    return Object.entries(v).flatMap(([k, x]) =>
      texty(x, kde ? `${kde}.${k}` : k),
    );
  return [];
};
const soubory = (slozka: string): string[] => {
  if (!fs.existsSync(slozka)) return [];
  return fs
    .readdirSync(slozka, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? soubory(path.join(slozka, e.name))
        : [path.join(slozka, e.name)],
    );
};

/** Titulky jako souvislý text: jméno ani povolená věta rozdělená do dvou titulků se jinak nepozná. */
export const textTitulku = (t: string): string => {
  const cisty = t
    .replace(/^\d+\r?\n(?=.*-->)/gm, "")
    .replace(/^.*-->.*$/gm, "");
  const zvuky = [...cisty.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]);
  return [
    cisty.replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " "),
    ...zvuky,
  ].join("\n");
};

export const SEZNAM_OBRAZKU = "data/obrazky-seznam.json";

/** Export se u nových lidí běžně zastaví, dokud uživatel nerozhodne o větách; ať se nekončí v kruhu. */
const KOD2 =
  "Když se export zastaví (kód 2), rozhodni s uživatelem o vypsaných větách, zapiš to do soukromi.local.json a export zopakuj.";

/**
 * Kontrola před hlasem a renderem: scénář, popisky, titulky, názvy souborů, obrázky v public/ a jestli je export aktuální.
 * Prázdný seznam = smí se pokračovat.
 */
export const zkontrolujFilm = (
  film: Film,
  rod: Rodokmen,
  soukromi: Soukromi,
): Blokace[] => {
  const out: Blokace[] = [];
  const vada = (id: string, popis: string) =>
    out.push({ id, nalezy: [{ druh: "zakazano", popis, veta: "" }] });

  const dataSoubor = path.join(film.slozka, "data/video-data.json");
  if (!fs.existsSync(dataSoubor))
    vada("data/video-data.json", `chybí, spusť npm run export. ${KOD2}`);
  else {
    const { meta, ...obsah } = ctiJson<
      Record<string, unknown> & {
        meta?: { soukromi?: { otisk: string; obsah: string } };
      }
    >(dataSoubor);
    if (meta?.soukromi?.otisk !== otiskVstupu(film, rod))
      vada(
        "data/video-data.json",
        `od posledního exportu se změnil rodokmen nebo pravidla soukromí, spusť npm run export. ${KOD2}`,
      );
    else if (meta.soukromi.obsah !== otiskObsahu(obsah))
      vada(
        "data/video-data.json",
        `soubor někdo upravil ručně, spusť npm run export. ${KOD2}`,
      );
  }
  const zkus = (
    id: string,
    text: string,
    volby: Parameters<Soukromi["hledej"]>[1],
  ) => {
    const n = soukromi.hledej(text, volby);
    if (n.length) out.push({ id, nalezy: n });
  };
  const scenar = path.join(film.slozka, "data/script.json");
  if (!fs.existsSync(scenar)) vada("data/script.json", "scénář chybí");
  else
    for (const { kde, text } of texty(ctiJson(scenar))) {
      // klíč zápisu nikdo nevidí; jestli výřez smí do filmu, hlídá export
      if (rod.zapisy.has(text) && !soukromi.procNeZapis(text)) continue;
      const jeNazev = /^[\w./-]+$/.test(text) && /[-_/]/.test(text);
      zkus(kde, text, jeNazev ? { soubor: true } : { citlive: true });
    }

  const seznam = new Set(
    jsonNebo<string[]>(path.join(film.slozka, SEZNAM_OBRAZKU), []).map(norm),
  );
  const sablona = new Map(
    Object.entries(
      jsonNebo<{ soubory?: Record<string, string> }>(
        path.join(film.slozka, ".sablona/otisky.json"),
        {},
      ).soubory ?? {},
    ),
  );
  // jména natvrdo v kódu scén a kulis; soubory beze změny proti šabloně se přeskočí
  for (const f of soubory(path.join(film.slozka, "src"))) {
    const rel = path.relative(film.slozka, f).split(path.sep).join("/");
    if (!/\.(tsx?|jsx?|json|svg)$/.test(rel)) continue;
    const kod = ctiText(f);
    if (
      sablona.get(rel) ===
      createHash("sha256")
        .update(kod.replace(/\r\n/g, "\n"))
        .digest("hex")
        .slice(0, 20)
    )
      continue;
    const n = soukromi
      .hledej(kod)
      .filter((x) => x.druh === "zakazano" || x.popis.startsWith("celé jméno"));
    if (n.length) out.push({ id: rel, nalezy: n });
  }
  for (const slozka of ["public", "out"])
    for (const f of soubory(path.join(film.slozka, slozka))) {
      const rel = path.relative(film.slozka, f).split(path.sep).join("/");
      if (sablona.has(rel)) continue;
      const jmeno = path.basename(rel).replace(/\.[^.]+$/, "");
      zkus(rel, jmeno, { soubor: true });
      if (/\.(srt|vtt|txt|md)$/i.test(rel))
        zkus(
          rel,
          /\.(srt|vtt)$/i.test(rel) ? textTitulku(ctiText(f)) : ctiText(f),
          { citlive: true },
        );
      if (
        slozka === "public" &&
        /\.(jpe?g|png|webp|avif|gif|tiff?|heic|mp4|mov|webm)$/i.test(rel) &&
        !rel.startsWith("public/animatik/") &&
        !seznam.has(norm(rel.slice("public/".length)))
      ) {
        const proc = soukromi.procNeFotka(jmeno, []);
        if (proc)
          vada(rel, `obrázek nebo video, které nevzniklo exportem: ${proc}`);
      }
    }
  return out;
};

/** Výpis nálezů pro člověka. */
export const vypisBlokace = (blokace: Blokace[], limit = 40): string => {
  const radky = blokace
    .slice(0, limit)
    .flatMap((b) => [
      `■ ${b.id}`,
      ...b.nalezy.map(
        (n) => `    ${n.popis}${n.veta ? `\n      „${n.veta}“` : ""}`,
      ),
    ]);
  if (blokace.length > limit)
    radky.push(`… a dalších ${blokace.length - limit}`);
  return radky.join("\n");
};
