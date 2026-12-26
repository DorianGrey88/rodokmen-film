import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  OVERENA_VERZE,
  jeUvnitr,
  nactiFilm,
  nactiRodokmen,
  overZapis,
  zkontrolujTvar,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";
import {
  sestavData,
  zkontrolujFilm,
  type Person,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-film";
import {
  FIXTURE,
  SOUHLAS,
  VSECHNA_DATA,
  osoba,
  prostredi,
  skript,
  soukromiPro,
  stavSlozky,
  type Zmeny,
} from "./pomocne";

const BEZ_MARIE = { vynechat: ["zajimavost:svatba-na-posledni-chvili"] };
const sestav = (z: Zmeny = {}) => {
  const p = soukromiPro({ mistni: BEZ_MARIE, ...z });
  return { ...p, v: sestavData(p.f, p.rod, p.s) };
};
const najdi = (people: Person[], k: number) =>
  people.find((p) => p.kekule === k)!;

test("data ze všech ověřených verzí rodokmenu projdou až do filmu", () => {
  for (const zdroj of VSECHNA_DATA) {
    const { rod, v } = sestav({ zdroj });
    assert.deepEqual(zkontrolujTvar(rod.site), [], zdroj);
    assert.equal(v.data.people.length, 261, zdroj);
  }
});

test("tvar dat: ukázka projde, rozbitá data se popíší bez rodinných údajů", () => {
  const site = JSON.parse(
    fs.readFileSync(path.join(FIXTURE, "web/src/data/site.json"), "utf8"),
  );
  assert.deepEqual(zkontrolujTvar(site), []);
  site.people["jan-novak-1890"].st = "jiste";
  delete site.people["petr-novak-1980"].facts;
  site.records[0].kind = "X";
  delete site.places;
  assert.deepEqual(zkontrolujTvar(site), ["site.places: chybí"]);
  site.places = [];
  const vady = zkontrolujTvar(site);
  assert.deepEqual(
    vady,
    [
      "people[].facts: chybí",
      "people[].st: neznámá hodnota",
      "records[].kind: neznámá hodnota",
    ].sort((a, b) => vady.indexOf(a) - vady.indexOf(b)),
  );
  assert.ok(!/novak|jiste/i.test(vady.join()));
  assert.ok(zkontrolujTvar(null).length && zkontrolujTvar([]).length);
});

test("verze, stáří a chybějící export", () => {
  const zkus = (uprav: (p: ReturnType<typeof prostredi>) => void) => {
    const p = prostredi();
    uprav(p);
    return () => nactiRodokmen(nactiFilm(p.film));
  };
  assert.throws(
    zkus((p) => fs.rmSync(path.join(p.rodokmen, ".skill_verze"))),
    /příliš starý/,
  );
  assert.throws(
    zkus((p) => fs.rmSync(p.siteSoubor)),
    /nemá webový export/,
  );
  assert.throws(
    zkus((p) => fs.writeFileSync(p.siteSoubor, "{rozbité")),
    /nejde přečíst/,
  );
  assert.throws(
    zkus((p) =>
      fs.utimesSync(
        path.join(p.rodokmen, "data/osoby.py"),
        new Date(Date.now() + 1e5),
        new Date(Date.now() + 1e5),
      ),
    ),
    /starší než jeho data/,
  );
  const jina = zkus((p) =>
    fs.writeFileSync(path.join(p.rodokmen, ".skill_verze"), "9.9.9\n"),
  )();
  assert.match(
    jina.upozorneni.join(),
    new RegExp(`9\\.9\\.9.*${OVERENA_VERZE.replaceAll(".", "\\.")}`),
  );
});

test("rodokmen se jen čte a výstup nikdy neleží v něm", () => {
  const p = prostredi();
  const film = nactiFilm(p.film);
  assert.throws(
    () => overZapis(film, path.join(p.rodokmen, "data/x.json")),
    /uvnitř rodokmenu/,
  );
  assert.throws(
    () => overZapis(film, path.join(p.film, "../rodokmen/x.json")),
    /uvnitř rodokmenu/,
  );
  assert.throws(
    () => overZapis(film, path.join(p.slozka, "jinam.json")),
    /mimo složku filmu/,
  );
  assert.ok(
    !jeUvnitr(path.join(p.slozka, "rodokmen-film-your-legacy"), p.rodokmen),
  ); // stejný začátek názvu nestačí
  // odkaz ze složky filmu do rodokmenu
  fs.symlinkSync(p.rodokmen, path.join(p.film, "public"), "junction");
  assert.throws(
    () => overZapis(film, path.join(p.film, "public/photos/a.jpg")),
    /uvnitř rodokmenu/,
  );
  const uvnitr = path.join(p.rodokmen, "film");
  fs.mkdirSync(uvnitr);
  fs.writeFileSync(
    path.join(uvnitr, "film.config.json"),
    JSON.stringify({ rodokmen: { cesta: ".." } }),
  );
  assert.throws(() => nactiFilm(uvnitr), /uvnitř složky rodokmenu/);
});

test("data Novákových: žijící jen křestním jménem, nikde jejich údaje", () => {
  const { v } = sestav();
  assert.deepEqual(v.blokace, []);
  const { people } = v.data;
  assert.equal(people.length, 261);
  const petr = najdi(people, 1);
  assert.deepEqual(
    [
      petr.id,
      petr.name,
      petr.surname,
      petr.years,
      petr.birth,
      petr.facts.length,
    ],
    ["petr", "Petr", "", null, null, 0],
  );
  const marie = najdi(people, 5);
  assert.deepEqual(
    [marie.id, marie.name, marie.nameOnly, marie.years, marie.birth],
    ["marie-kralova", "Marie Králová", true, null, null],
  );
  const jan = najdi(people, 8);
  assert.deepEqual(
    [jan.birth?.year, jan.birth?.place, jan.birth?.house, jan.occupations],
    [1890, "holice", "112", ["kovář v Holicích"]],
  );
  const vse = JSON.stringify([v.data, v.podklady]);
  for (const t of [
    "1952",
    "1955",
    "Dvořáková",
    "petr-novak",
    "josef-novak-1952",
    "eva-dvorakova",
    "marie-kralova-1925",
    "kontakt",
    "email",
    "prihlaseni",
  ])
    assert.ok(!vse.includes(t), t);
});

test("text o chráněné osobě export zastaví a nic nezapíše", () => {
  const p = prostredi();
  const pred = stavSlozky(p.rodokmen);
  const r = skript("export.ts", p.film, "--bez-obrazku");
  assert.equal(r.kod, 2, r.vse);
  assert.match(r.err, /svatba-na-posledni-chvili/);
  assert.match(r.err, /114 dní po svatbě/);
  assert.ok(!fs.existsSync(path.join(p.film, "data/video-data.json")));
  fs.writeFileSync(
    path.join(p.film, "soukromi.local.json"),
    JSON.stringify(BEZ_MARIE),
  );
  const d = skript("export.ts", p.film, "--bez-obrazku");
  assert.equal(d.kod, 0, d.vse);
  assert.ok(fs.existsSync(path.join(p.film, "data/podklady.json")));
  assert.equal(stavSlozky(p.rodokmen), pred, "rodokmen se nesmí změnit");
});

test("podtitul, popis rodu i historie se hlídají stejně", () => {
  const { v } = sestav({
    config: { film: { podtitul: "Vypráví Petr Novák" } },
    site: (s) => void (s.lines["novakove"].desc = "Kováři, dnes Josef Novák."),
  });
  assert.deepEqual(v.blokace.map((b) => b.id).sort(), [
    "film.podtitul",
    "rod:novakove",
  ]);
});

test("údaj o žijícím u volné osoby se vynechá celý, ne upraví", () => {
  const { v } = sestav({
    site: (s) => {
      s.people["frantisek-novak-1921"].facts.push(
        "s vnukem Petrem Novákem opravil výheň",
      );
      s.people["jan-novak-1890"].note = "Podle vyprávění Josefa Nováka.";
    },
  });
  const f = najdi(v.data.people, 4);
  assert.ok(f.facts.every((x) => !/Petr|výheň/.test(x)));
  assert.equal(
    (v.podklady.osoby as Record<string, { poznamka: string }>)["jan-novak-1890"]
      .poznamka,
    "",
  );
  // sňatek Františka s nedávno zemřelou Marií je i její údaj
  assert.ok(
    !v.data.events.some(
      (e) => e.type === "marriage" && e.people.includes(f.id),
    ),
  );
  // sňatek dávného jmenovce Josefa Nováka (1791) zůstal
  assert.ok(
    v.data.events.some(
      (e) => e.type === "marriage" && e.people.includes("josef-novak-1791"),
    ),
  );
});

test("partner za datem není místo", () => {
  const { v } = sestav({
    site: (s) =>
      void (s.people["jan-novak-1890"].facts[2] = s.people[
        "josefa-pokorna-1895"
      ].facts[1] =
        "× 1919 Josefa Pokorná, vdova"),
  });
  const r = v.data.relationships.find(
    (x) => x.type === "spouse" && x.a === "jan-novak-1890",
  );
  assert.ok(r?.type === "spouse" && r.marriage);
  assert.deepEqual([r.marriage.year, r.marriage.placeText], [1919, null]);
});

test("„před 1700“ není přesný rok", () => {
  const { v } = sestav({
    site: (s) =>
      void Object.assign(s.people["jakub-novak-1665"], {
        y: "před 1700 – 1729",
        facts: ["* před 1700 Býšť", "† 1729 Ostřetín"],
      }),
  });
  const j = najdi(v.data.people, 1024);
  assert.deepEqual(
    [j.birth?.year, j.birth?.to, j.birth?.place, j.birth?.date],
    [null, 1700, "byst", "před 1700"],
  );
  assert.ok(
    !v.data.events.some((e) => e.type === "birth" && e.people.includes(j.id)),
  );
});

test("vynechaná větev, ale předek dostupný i jinudy zůstane", () => {
  const zaklad = sestav({ config: { vetve: { vynechat: [5] } } }).v.data;
  assert.ok(!zaklad.people.some((p) => p.kekule === 10));
  assert.ok(!zaklad.lines.some((l) => l.kekule === 10));
  const alias = sestav({
    config: { vetve: { vynechat: [5] } },
    site: (s) =>
      void s.people["vaclav-kral-1893"].also.push({ k: 4000, line: 15 }),
  }).v.data;
  assert.ok(alias.people.some((p) => p.kekule === 10));
});

test("fotka projde jen s potvrzením; jméno souboru nic neprozradí", () => {
  const dokumenty = [
    { img: "foto_petr_novak", popis: "Kovárna", osoby: [8] },
    { img: "foto_neznama", popis: "Neznámá", osoby: [] },
  ];
  const bez = sestav({ dokumenty }).v;
  assert.deepEqual(bez.data.familyPhotos, {});
  const s = sestav({
    dokumenty,
    mistni: {
      ...BEZ_MARIE,
      fotky: {
        foto_petr_novak: {
          ...SOUHLAS,
          lide: [{ osoba: "jan-novak-1890", zije: false }],
        },
      },
    },
  }).v;
  assert.match(
    s.data.familyPhotos["foto_petr_novak"].src,
    /^photos\/obrazek-[0-9a-f]{10}\.jpg$/,
  );
});

test("kontrola scénáře před hlasem a renderem", () => {
  const script = (text: string, props = {}) => ({
    scenes: [{ id: "kovarna", narrationText: text, onScreenText: "", props }],
  });
  const zkus = (scenar: unknown, uprav?: (film: string) => void) => {
    const p = prostredi({ mistni: BEZ_MARIE, script: scenar });
    const e = skript("export.ts", p.film, "--bez-obrazku");
    assert.equal(e.kod, 0, e.vse);
    uprav?.(p.film);
    return skript("soukromi.ts", p.film);
  };
  const cisty = zkus(
    script("Kovář Jan kul až do smrti. Petr má jeho kladivo.", {
      record: "ukazka_snatek_jan_novak_josefa_pokorna_1919",
    }),
  );
  assert.equal(cisty.kod, 0, cisty.vse);
  const n = zkus(script("Kladivo dnes drží Petr Novák."));
  assert.equal(n.kod, 2);
  assert.match(
    n.err,
    /scenes\[kovarna\]\.narrationText[\s\S]*Kladivo dnes drží Petr Novák/,
  );
  assert.equal(
    zkus(script("Ticho.", { captions: [{ title: "Eva Nováková" }] })).kod,
    2,
  );
  assert.equal(zkus(script("Rozvedl se.")).kod, 2);
  assert.equal(
    zkus(script("Ticho.", { image: "photos/eva-novakova.jpg" })).kod,
    2,
  );
  const soubor =
    (kam: string, text = "x") =>
    (film: string) => {
      fs.mkdirSync(path.dirname(path.join(film, kam)), { recursive: true });
      fs.writeFileSync(path.join(film, kam), text);
    };
  assert.equal(
    zkus(
      script("Ticho."),
      soubor(
        "src/scenes/Konec.tsx",
        "export const Konec = () => <h1>Petr Novák</h1>;",
      ),
    ).kod,
    2,
  );
  assert.equal(
    zkus(
      script("Ticho."),
      soubor(
        "src/scenes/Konec.tsx",
        "export const Konec = () => <h1>{scene.title}</h1>;",
      ),
    ).kod,
    0,
  );
  assert.match(
    zkus(script("Ticho."), soubor("public/photos/svatba.jpg")).err,
    /nevzniklo exportem/,
  );
  assert.equal(
    zkus(
      script("Ticho."),
      soubor("out/film.srt", "1\n00:00 --> 00:02\nPetr Novák\n"),
    ).kod,
    2,
  );
  assert.match(
    zkus(
      script("Ticho."),
      soubor(
        "soukromi.local.json",
        JSON.stringify({ ...BEZ_MARIE, zakazano: ["kladivo"] }),
      ),
    ).err,
    /npm run export/,
  );
  assert.match(
    zkus(script("Ticho."), (f) => {
      const d = path.join(f, "data/video-data.json");
      fs.writeFileSync(
        d,
        fs
          .readFileSync(d, "utf8")
          .replace('"surname": ""', '"surname": "Novák"'),
      );
    }).err,
    /upravil ručně/,
  );
});

test("kontrola bez exportu a bez scénáře neprojde", () => {
  const p = prostredi({ mistni: BEZ_MARIE });
  assert.equal(skript("soukromi.ts", p.film).kod, 2);
  fs.rmSync(p.siteSoubor);
  assert.equal(skript("soukromi.ts", p.film).kod, 1);
});

test("připravenost", () => {
  const p = prostredi();
  const r = skript("pripravenost.ts", p.film, "--json");
  assert.equal(r.kod, 0, r.vse);
  const v = JSON.parse(r.out);
  assert.equal(v.verdikt, "KRÁTKÝ FILM");
  assert.equal(v.hlavniRod.k, 8);
  assert.ok(v.kandidati.filter((k: { dobry: boolean }) => k.dobry).length >= 4);
  assert.ok(
    !v.kandidati.some((k: { id: string }) =>
      k.id.includes("svatba-na-posledni-chvili"),
    ),
    "příběh chráněné osoby není kandidát",
  );
  const mene = prostredi({
    zajimavosti: "",
    pribeh: "",
    site: (s) => {
      s.lines = { novakove: s.lines["novakove"] };
      s.people["jan-novak-1890"].father = null;
    },
  });
  assert.equal(
    JSON.parse(skript("pripravenost.ts", mene.film, "--json").out).verdikt,
    "ZPĚT DO RODOKMENU",
  );
});

test("hlídač faktů najde změnu u správné scény", () => {
  const p = prostredi();
  const uloz = (f: string, o: unknown) =>
    fs.writeFileSync(path.join(p.film, "data", f), JSON.stringify(o));
  uloz("fakta.json", {
    scenes: {
      kovarna: {
        osoby: ["jan-novak-1890", "petr-novak-1980"],
        texty: ["zajimavost:cholera-v-roce-1855"],
      },
      mlyn: { osoby: ["josef-kucera-1866"] },
    },
  });
  assert.equal(skript("fakta.ts", p.film, "--potvrdit").kod, 0);
  assert.equal(skript("fakta.ts", p.film).kod, 0);
  const otisk = JSON.parse(
    fs.readFileSync(path.join(p.film, "data/fakta-otisk.json"), "utf8"),
  );
  assert.deepEqual(
    Object.keys(otisk.scenes.kovarna.osoby["petr-novak-1980"]),
    ["soucet"],
    "o žijícím jen součet",
  );
  assert.ok(!otisk.prehled.osoby.includes("petr-novak-1980"));
  const site = JSON.parse(fs.readFileSync(p.siteSoubor, "utf8"));
  site.people["jan-novak-1890"].facts[3] = "† 3. 4. 1945 Holice";
  site.people["petr-novak-1980"].facts.push("kuchař");
  fs.writeFileSync(p.siteSoubor, JSON.stringify(site));
  const r = skript("fakta.ts", p.film);
  assert.equal(r.kod, 3);
  assert.match(
    r.out,
    /■ kovarna[\s\S]*− † 1944 Holice[\s\S]*\+ † 3\. 4\. 1945 Holice/,
  );
  assert.ok(!/kuchař|■ mlyn/.test(r.out));
  assert.match(r.out, /petr-novak-1980 · chráněná osoba/);
  // přejmenovaná adresa
  const jan = site.people["jan-novak-1890"];
  delete site.people["jan-novak-1890"];
  jan.slug = "jan-novak-1889";
  fs.writeFileSync(
    p.siteSoubor,
    JSON.stringify(site)
      .replaceAll('"jan-novak-1890"', '"jan-novak-1889"')
      .replace(/"jan-novak-1890":/, ""),
  );
  const s2 = JSON.parse(fs.readFileSync(p.siteSoubor, "utf8"));
  s2.people["jan-novak-1889"] = { ...jan };
  fs.writeFileSync(p.siteSoubor, JSON.stringify(s2));
  assert.match(
    skript("fakta.ts", p.film).out,
    /pod číslem 8 je teď jan-novak-1889 \(stejné jméno/,
  );
  assert.equal(skript("fakta.ts", p.film, "--potvrdit").kod, 1);
});

test("osoba bez roků v rodokmenu film neshodí", () => {
  const { v } = sestav({
    site: (s) =>
      void (s.people["anna-bila"] = osoba({
        k: 4001,
        slug: "anna-bila",
        name: "Anna Bílá",
        st: "fam",
      })),
  });
  const a = najdi(v.data.people, 4001);
  assert.deepEqual([a.name, a.living], ["Anna", true]);
  assert.ok(
    Array.isArray(
      zkontrolujFilm(...((x) => [x.f, x.rod, x.s] as const)(sestav())),
    ),
  );
});
