/** Start bez skillu rodokmen: GEDCOM a ruční podklady → tvar dat, který čte film, se stejnou ochranou soukromí. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  nactiFilm,
  nactiRodokmen,
  rozborData,
  zkontrolujTvar,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";
import { sestavData } from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-film";
import { Soukromi } from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-soukromi";
import { DNES, KOREN, SKILL, novyFilm, skript } from "./pomocne";

const { datum, jenRok, misto } = await import(
  "../skills/rodokmen-film-your-legacy/tools/vstup-datum.mjs" as string
);
const { dekoduj, jeRozbite, zGedcomu } = await import(
  "../skills/rodokmen-film-your-legacy/tools/vstup-gedcom.mjs" as string
);
const { sestav } = await import(
  "../skills/rodokmen-film-your-legacy/tools/vstup-data.mjs" as string
);

const VZORY = path.join(KOREN, "tests/fixtures/vstup");
const GED = path.join(VZORY, "novakovi.ged");
// Git na Windows umí soubory vypsat s CRLF, náhrady v textu ale čekají \n
const gedText = fs.readFileSync(GED, "utf8").replace(/\r\n/g, "\n");
const uklid: string[] = [];
process.on("exit", () =>
  uklid.forEach((d) => fs.rmSync(d, { recursive: true, force: true })),
);
const docasna = () => {
  const d = fs.realpathSync.native(
    fs.mkdtempSync(path.join(os.tmpdir(), "vstup-")),
  );
  uklid.push(d);
  return d;
};
const vstup = (...a: string[]) => {
  const r = spawnSync(
    process.execPath,
    [path.join(SKILL, "tools/vstup.mjs"), ...a],
    { encoding: "utf8" },
  );
  return { kod: r.status, vse: r.stdout + r.stderr };
};
const rodina = (zmeny: Record<string, unknown> = {}) => ({
  verze: 1,
  puvod: "rodina",
  hlavniOsoba: "I1",
  ...zmeny,
});
type Nejasnost = { id: string; vaha: string; text: string };
const zeStromu = (text: string, zmeny = {}) =>
  sestav(zGedcomu(Buffer.from(text, "utf8")), rodina(zmeny), DNES) as {
    nejasnosti: Nejasnost[];
    vystup: any;
  };
const stop = (v: { nejasnosti: Nejasnost[] }) =>
  v.nejasnosti.filter((n) => n.vaha === "stop").map((n) => n.id);
const osoba = (v: { vystup: any }, k: number) =>
  (Object.values(v.vystup.site.people) as any[]).find((p) => p.k === k);

test("data: GEDCOM i čeština, stejné meze, jaké pak přečte film", () => {
  const cekam: [string, string][] = [
    ["14 FEB 1890", "14. 2. 1890"],
    ["FEB 1890", "únor 1890"],
    ["1890", "1890"],
    ["ABT 1890", "asi 1890"],
    ["EST 14 FEB 1890", "asi 14. 2. 1890"],
    ["BEF 1700", "před 1700"],
    ["AFT 3 MAR 1700", "po 3. 3. 1700"],
    ["BET 1890 AND 1895", "mezi 1890 a 1895"],
    ["FROM 1908 TO 1912", "mezi 1908 a 1912"],
    ["@#DJULIAN@ 14 FEB 1890", "14. 2. 1890"],
    ["JULIAN 11 FEB 1699/00", "mezi 1699 a 1700"],
    ["INT 1761 (na jaře)", "asi 1761"],
    ["14. února 1890", "14. 2. 1890"],
    ["14.2.1890", "14. 2. 1890"],
    ["1890-02-14", "14. 2. 1890"],
    ["25/12/1890", "25. 12. 1890"],
    ["asi v roce 1890", "asi 1890"],
    ["1890?", "asi 1890"],
    ["září 1901", "září 1901"],
    ["30 FEB 1890", "1890"],
    ["03/04/1920", "1920"],
    ["na jaře 1720", "asi 1720"],
  ];
  for (const [zdroj, text] of cekam) {
    const d = datum(zdroj, 2026);
    assert.equal(d.text, text, zdroj);
    const film = rozborData(d.text)!;
    assert.deepEqual(
      [film.datum.od, film.datum.do, film.zbytek],
      [d.od, d.do, ""],
      zdroj,
    );
    assert.ok(rozborData(jenRok(d)), `rok z ${zdroj}`);
  }
  for (const z of ["30 FEB 1890", "03/04/1920", "na jaře 1720"])
    assert.ok(datum(z, 2026).potiz, z);
  for (const z of [
    "12 BRUM 8",
    "@#DFRENCH R@ 12 BRUM 1799",
    "44 BC",
    "3000",
    "Zesnulý",
    "12. 5. 89",
  ]) {
    assert.equal(datum(z, 2026).text, "", z);
    assert.ok(datum(z, 2026).potiz, z);
  }
  assert.equal(datum("", 2026), null);
});

test("místa: dům a obec", () => {
  assert.deepEqual(misto("Holice 112, Pardubice, Česko"), {
    nazev: "Holice",
    dum: "112",
    dal: "Pardubice",
  });
  assert.deepEqual(misto("Holice čp. 112"), {
    nazev: "Holice",
    dum: "112",
    dal: "",
  });
  assert.deepEqual(misto("čp. 5, Slatiňany"), {
    nazev: "Slatiňany",
    dum: "5",
    dal: "",
  });
  assert.deepEqual(misto(", , Dolní Roveň, Česko"), {
    nazev: "Dolní Roveň",
    dum: null,
    dal: "Česko",
  });
  assert.equal(misto(""), null);
});

test("kódování: UTF-8, UTF-16, Windows-1250, CP852 i ANSEL dají stejná jména", () => {
  const veta = (char: string) =>
    `0 HEAD\n1 CHAR ${char}\n0 @I1@ INDI\n1 NAME Jiří /Dvořák/\n0 TRLR\n`;
  const poBajtech = (t: string, mapa: Record<string, number[]>) =>
    Buffer.from([...t].flatMap((c) => mapa[c] ?? [c.charCodeAt(0)]));
  const cp1250 = { ř: [0xf8], í: [0xed], á: [0xe1] };
  const cp852 = { ř: [0xfd], í: [0xa1], á: [0xa0] };
  const ansel = { ř: [0xe9, 0x72], í: [0xe2, 0x69], á: [0xe2, 0x61] };
  const utf16 = Buffer.concat([
    Buffer.from([0xff, 0xfe]),
    Buffer.from(veta("UNICODE"), "utf16le"),
  ]);
  const vstupy: [Buffer, string][] = [
    [Buffer.from("\ufeff" + veta("UTF-8")), "UTF-8"],
    [Buffer.from(veta("ANSI")), "UTF-8"], // hlavička lže
    [utf16, "UTF-16"],
    [Buffer.from(utf16).swap16(), "UTF-16"],
    [poBajtech(veta("ANSI"), cp1250), "Windows-1250"],
    [poBajtech(veta("IBMPC"), cp852), "CP852"],
    [poBajtech(veta("ANSEL"), ansel), "ANSEL"],
  ];
  for (const [b, kodovani] of vstupy) {
    assert.equal(dekoduj(b).kodovani, kodovani);
    const [p] = zGedcomu(b).lide;
    assert.deepEqual([p.krestni, p.prijmeni], ["Jiří", "Dvořák"], kodovani);
  }
  for (const x of ["NovÃ¡k", "Nov?k", "Nov\ufffdk", "DvoÅ™Ã¡k"])
    assert.ok(jeRozbite(x), x);
  for (const x of ["Novák", "Dvořák", "Müller", "Říha", "Żak"])
    assert.ok(!jeRozbite(x), x);
  assert.throws(() => zGedcomu(Buffer.from("PK\u0003\u0004")), /zabalený/);
  assert.throws(() => zGedcomu(Buffer.from("ahoj")), /není GEDCOM/);
});

test("strom Novákových: tvar dat, vztahy, místa a co se nepřevzalo", () => {
  const v = zeStromu(gedText);
  assert.deepEqual(stop(v), []);
  assert.deepEqual(zkontrolujTvar(v.vystup.site), []);
  const jan = osoba(v, 8);
  assert.deepEqual(
    [jan.name, jan.y, jan.st, jan.rel],
    ["Jan Novák", "1890 – před 1945", "fam", "pradědeček"],
  );
  assert.deepEqual(jan.facts.slice(0, 4), [
    "* 14. 2. 1890 Holice čp. 112",
    "kovář",
    "× 20. 6. 1919 Holice, Josefa Pokorná",
    "manželka z jiného sňatku: Anna Malá, 1913",
  ]);
  assert.ok(
    jan.facts.includes("Emigrace: mezi 1908 a 1912, Vídeň, na zkušenou"),
  );
  assert.match(
    jan.note,
    /poznali jeho podkovy[\s\S]*Matrika narozených Holice \(vymyšlená\), strana 57/,
  );
  assert.ok(
    jan.side.some(
      (b: any) =>
        b.name === "Marie Nováková (1892–1970)" && b.text === "sestra",
    ),
  );
  assert.equal(osoba(v, 9).facts.at(-1), "† nejpozději 1972");
  assert.equal(osoba(v, 16).facts[0], "* křtěn mezi 1857 a 1858 Holice");
  assert.equal(osoba(v, 17).st, "unk");
  assert.equal(v.vystup.site.places[0].name, "Holice");
  const h = zGedcomu(Buffer.from(gedText)).hlaseni;
  assert.deepEqual(Object.keys(h.neprevedene).sort(), [
    "kontakty",
    "rozvody",
    "víra a národnost",
  ]);
  assert.ok(!/example\.org|000 000|katolík/.test(JSON.stringify(v.vystup)));
  assert.ok(v.nejasnosti.some((n) => n.id === "datum:I16:úmrtí"));
  assert.ok(v.nejasnosti.some((n) => n.id === "jmeno:I17"));
});

test("GEDCOM 7: NO DEAT, SNOTE a dvojí letopočet", () => {
  const v = zeStromu(
    fs.readFileSync(path.join(VZORY, "novakovi-7.ged"), "utf8"),
    {
      potvrzeno: [
        { id: "rodic:I1:otec", kdo: "Petr", kdy: "2026-12-20" },
        { id: "rodic:I1:otec:umrti", kdo: "Petr", kdy: "2026-12-20" },
      ],
    },
  );
  assert.deepEqual(stop(v), []);
  assert.match(osoba(v, 1).note, /^Žijící/);
  assert.deepEqual(
    [osoba(v, 2).y, osoba(v, 2).facts.at(-1)],
    ["mezi 1699 a 1700 – asi 1761", "† asi 1761"],
  );
  assert.match(osoba(v, 2).note, /Holicích,\n@domácký/);
});

test("rozpory zastaví převod a po odpovědi projdou", () => {
  const zmena = (a: string, b: string) => gedText.replace(a, b);
  assert.deepEqual(stop(zeStromu(gedText, { puvod: "" })), ["puvod"]);
  assert.deepEqual(stop(zeStromu(gedText, { hlavniOsoba: "" })), [
    "hlavni-osoba",
  ]);
  const naopak = zmena("2 DATE 1989", "2 DATE 1889");
  assert.ok(stop(zeStromu(naopak)).includes("zivot:I4"));
  assert.deepEqual(
    stop(
      zeStromu(naopak, {
        lide: [{ id: "I4", umrti: { kdy: "1989", kde: "Holice" } }],
      }),
    ),
    [],
  );
  const stary = zmena("2 DATE 9 OCT 1921", "2 DATE 9 OCT 1821");
  const s = stop(zeStromu(stary));
  assert.ok(s.includes("vek:I4") && s.includes("rodic:I4:otec"), s.join());
  assert.ok(
    stop(
      zeStromu(
        zmena("1 CHIL @I1@\n1 CHIL @I30@", "1 CHIL @I1@").replace(
          "1 CHIL @I4@",
          "1 CHIL @I4@\n1 CHIL @I1@",
        ),
      ),
    ).includes("rodice:I1"),
  );
  assert.ok(
    stop(zeStromu(zmena("1 SEX M\n1 CHR", "1 SEX M\n1 FAMC @F1@\n1 CHR"))).some(
      (x) => x.startsWith("kruh:"),
    ),
  );
  assert.ok(
    stop(zeStromu(zmena("Jan /NOVÁK/", "Jan /NOV?K/"))).includes("znaky:I8"),
  );
  assert.ok(
    stop(
      zeStromu(zmena("1 FAMC @F1@", "1 FAMC @F1@\n2 PEDI adopted")),
    ).includes("rodice:I1"),
  );
  assert.ok(
    stop(zeStromu(gedText, { potvrzeno: [{ id: "vek:I4" }] })).includes(
      "potvrzeno",
    ),
    "potvrzení bez kdo a kdy neplatí",
  );
});

test("dávný sourozenec bez dat dostane jen přiznaný odhad", () => {
  const v = zeStromu(gedText.replace("2 DATE 03/04/1920", "2 DATE 1880"), {
    potvrzeno: [{ id: "rodic:I8:otec:umrti", kdo: "Petr", kdy: "2026-12-20" }],
  });
  const karel = osoba(v, 8).side.find((b: any) => b.name.startsWith("Karel"));
  assert.deepEqual(
    [karel.name, karel.text],
    ["Karel Novák (před 1881)", "bratr, rok je jen odhad podle příbuzných"],
  );
});

test("předek dostupný dvěma cestami má obě čísla", () => {
  const v = zeStromu(
    gedText.replace("0 @I3@ INDI", "0 @I3@ INDI\n1 FAMC @F4@"),
    {
      potvrzeno: ["rodic:I3:otec", "rodic:I3:otec:umrti"].map((id) => ({
        id,
        kdo: "Petr",
        kdy: "2026-12-20",
      })),
    },
  );
  assert.deepEqual(stop(v), []);
  const vaclav = (Object.values(v.vystup.site.people) as any[]).find(
    (p) => p.name === "Václav Novák",
  );
  assert.equal(vaclav.k, 6);
  assert.deepEqual(
    vaclav.also.map((a: any) => a.k),
    [16],
  );
  assert.deepEqual(zkontrolujTvar(v.vystup.site), []);
});

/** Podklady na disku a vedle nich film. */
const sFilmem = (r: Record<string, unknown>, ged?: string) => {
  const d = docasna();
  const podklady = path.join(d, "podklady");
  const a = ged ? vstup(podklady, "--gedcom", ged) : vstup(podklady, "--rucne");
  assert.equal(a.kod, ged ? 2 : 0, a.vse);
  fs.writeFileSync(
    path.join(podklady, "kovarna.jpg"),
    Buffer.from([0xff, 0xd8, 0xff, 0xe0, ...Array(20).fill(0)]),
  );
  fs.writeFileSync(path.join(podklady, "rodina.json"), JSON.stringify(r));
  return { d, podklady, film: path.join(d, "film") };
};

test("GEDCOM až do exportu: žijící jen křestním jménem, sestra a neteř chráněné", () => {
  const p = sFilmem(rodina(), GED);
  assert.equal(
    novyFilm(p.film, "--rodokmen", p.podklady).kod,
    1,
    "nepřevedené podklady film nezaloží",
  );
  const b = vstup(p.podklady);
  assert.equal(b.kod, 0, b.vse);
  const n = novyFilm(p.film, "--rodokmen", p.podklady);
  assert.equal(n.kod, 0, n.vse);
  const deny = JSON.parse(
    fs.readFileSync(path.join(p.film, ".claude/settings.json"), "utf8"),
  ).permissions.deny as string[];
  assert.ok(
    deny.some((x) => x.endsWith("/podklady/web/**)")) &&
      !deny.some((x) => x.endsWith("/podklady/**)")),
  );
  const e = skript("export.ts", p.film, "--bez-obrazku");
  assert.equal(e.kod, 0, e.vse);
  const data =
    fs.readFileSync(path.join(p.film, "data/video-data.json"), "utf8") +
    fs.readFileSync(path.join(p.film, "data/podklady.json"), "utf8");
  for (const t of [
    "1980",
    "1952",
    "1955",
    "1984",
    "Dvořáková",
    "Jana",
    "Veselý",
    "Tomáš",
    "petr-novak",
    "example.org",
  ])
    assert.ok(!data.includes(t), t);
  const f = nactiFilm(p.film);
  const s = new Soukromi(f, nactiRodokmen(f), DNES);
  for (const t of [
    "Jana Nováková",
    "Jana Veselá",
    "Tomáš Veselý",
    "Eva Nováková",
    "Eva Dvořáková",
    "Petr Novák",
  ])
    assert.ok(s.hledej(`Na oslavu přišla i ${t}.`).length, t);
  // sourozenec bez dat, jehož otec zemřel roku 1920: mohl se narodit i pak, zůstává chráněný
  assert.ok(s.hledej("Bratr Karel Novák odešel.").length);
  const pr = skript("pripravenost.ts", p.film, "--json");
  assert.equal(pr.kod, 0, pr.vse);
  assert.notEqual(JSON.parse(pr.out).verdikt, "ZPĚT DO RODOKMENU");
  fs.appendFileSync(path.join(p.podklady, "rodina.json"), " ");
  for (const x of ["export.ts", "pripravenost.ts"])
    assert.match(skript(x, p.film).err, /od posledního převodu změnil/);
});

test("krátký strom a dvě vzpomínky stačí na krátký film", () => {
  const V = { kdo: "syn Josef", kdy: "2026-12-20", oKom: ["I8"] };
  const p = sFilmem(
    rodina({
      vzpominky: [
        {
          text: "Jan si z kovárny odnesl jen kleště a vytahoval s nimi z trouby brambory.",
          ...V,
        },
        {
          text: "Jan nosil uhlí po schodech sám a nikdy nedovolil, aby mu někdo pomohl.",
          ...V,
        },
      ],
    }),
    GED,
  );
  const b = vstup(p.podklady);
  assert.equal(b.kod, 0, b.vse);
  assert.equal(novyFilm(p.film, "--rodokmen", p.podklady).kod, 0);
  const pr = JSON.parse(skript("pripravenost.ts", p.film, "--json").out);
  assert.equal(pr.verdikt, "KRÁTKÝ FILM", JSON.stringify(pr.doplnitProKratky));
});

test("poznámka ve stromu o žijícím zastaví export jako u rodokmenu", () => {
  const d = docasna();
  const ged = path.join(d, "strom.ged");
  fs.writeFileSync(
    ged,
    gedText.replace(
      "2 CONT Podle vyprávění v rodině.",
      "2 CONT Kladivo má dnes Petr Novák.",
    ),
  );
  const p = sFilmem(rodina(), ged);
  assert.equal(vstup(p.podklady).kod, 0);
  assert.equal(novyFilm(p.film, "--rodokmen", p.podklady).kod, 0);
  const e = skript("export.ts", p.film, "--bez-obrazku");
  assert.equal(e.kod, 2, e.vse);
  assert.match(e.err, /Kladivo má dnes Petr Novák/);
});

test("ruční podklady: vzpomínky, svolení a fotka dojdou až do filmu", () => {
  const r = JSON.parse(
    fs.readFileSync(path.join(VZORY, "rodina.json"), "utf8"),
  );
  const p = sFilmem(r);
  const b = vstup(p.podklady);
  assert.equal(b.kod, 0, b.vse);
  assert.equal(novyFilm(p.film, "--rodokmen", p.podklady).kod, 0);
  const mistni = JSON.parse(
    fs.readFileSync(path.join(p.film, "soukromi.local.json"), "utf8"),
  );
  assert.deepEqual(Object.keys(mistni.osoby), ["marie"]);
  assert.deepEqual(mistni.fotky["kovarna-1935"].lide[0], {
    osoba: "frantisek",
    zije: false,
  });
  const f = nactiFilm(p.film);
  const rod = nactiRodokmen(f);
  const s = new Soukromi(f, rod, DNES);
  const v = sestavData(f, rod, s);
  assert.deepEqual(v.blokace, []);
  assert.deepEqual(
    v.data.stories.map((x) => x.title),
    ["Kleště z kovárny", "Koláče na neděli"],
  );
  assert.ok(
    !JSON.stringify([v.data, v.podklady]).includes("syn Josef"),
    "kdo vzpomínku řekl, zůstává v podkladech",
  );
  assert.ok(v.data.familyPhotos["kovarna-1935"]);
  assert.ok(s.hledej("Přišla i Alena Tichá.").length);
  const vypis = skript("pripravenost.ts", p.film, "--json");
  assert.equal(vypis.kod, 0, vypis.vse);
  const pr = JSON.parse(vypis.out);
  assert.equal(pr.verdikt, "KRÁTKÝ FILM", JSON.stringify(pr.doplnitProKratky));
  // bez svolení se vzpomínka na nedávno zemřelou zastaví
  const bez = sFilmem({
    ...r,
    lide: r.lide.map((x: any) => ({ ...x, svoleni: undefined })),
  });
  assert.equal(vstup(bez.podklady).kod, 0);
  assert.equal(novyFilm(bez.film, "--rodokmen", bez.podklady).kod, 0);
  assert.equal(skript("export.ts", bez.film, "--bez-obrazku").kod, 2);
});

test("ruční podklady: překlepy se neodhadují", () => {
  const r = (z: object) =>
    stop(
      sestav(
        null,
        {
          verze: 1,
          hlavniOsoba: "petr",
          lide: [{ id: "petr", jmeno: "Petr Novák", pohlavi: "m", zije: true }],
          ...z,
        },
        DNES,
      ),
    );
  assert.deepEqual(r({}), []);
  assert.deepEqual(
    r({
      lide: [{ id: "petr", jmeno: "Petr Novák", pohlavi: "m", otec: "jan" }],
    }),
    ["lide:petr"],
  );
  assert.deepEqual(r({ vzpominky: [{ text: "Něco.", kdo: "Petr" }] }), [
    "vzpominka:1",
  ]);
  assert.deepEqual(
    r({
      lide: [
        { id: "petr", jmeno: "Petr Novák", pohlavi: "m", narozeni: "kdysi" },
      ],
    }),
    ["datum:petr:narození"],
  );
  assert.deepEqual(r({ dalsiZijici: ["Alena"] }), ["dalsiZijici"]);
  assert.deepEqual(
    r({ lide: {} }),
    ["hlavni-osoba", "rodina.json"].sort((a) => (a === "rodina.json" ? -1 : 1)),
  );
});

test("vzor v návodu je platný a projde převodem", () => {
  const navod = fs
    .readFileSync(path.join(SKILL, "reference/bez-rodokmenu.md"), "utf8")
    .replace(/\r\n/g, "\n");
  const vzor = JSON.parse(/```json\n(\{[\s\S]*?\n\})\n```/.exec(navod)![1]);
  const v = sestav(null, vzor, DNES);
  assert.deepEqual(v.nejasnosti, []);
  assert.deepEqual(zkontrolujTvar(v.vystup.site), []);
});

test("nástroj nepřepíše cizí složku, rodokmen ani skill", () => {
  const d = docasna();
  fs.writeFileSync(path.join(d, "diplomka.docx"), "x");
  assert.match(vstup(d, "--rucne").vse, /není prázdná/);
  assert.deepEqual(fs.readdirSync(d), ["diplomka.docx"]);
  assert.match(
    vstup(path.join(SKILL, "podklady"), "--rucne").vse,
    /složce skillu/,
  );
  assert.match(vstup(path.join(d, "nic")).vse, /zatím neexistuje/);
  const spatny = path.join(d, "x.ged");
  fs.writeFileSync(spatny, "nic");
  assert.equal(vstup(path.join(d, "nove"), "--gedcom", spatny).kod, 1);
  assert.ok(!fs.existsSync(path.join(d, "nove")));
  const p = path.join(d, "podklady");
  vstup(p, "--gedcom", GED);
  assert.match(
    vstup(p, "--hledat", "jan nov").vse,
    /^I8 {2}Jan Novák, \* 14 FEB 1890/,
  );
});

test("jeden děda a dvě vzpomínky bez roku: na film stačí, bez svolení se čeká jen na svolení", () => {
  const V = { kdo: "syn Josef", kdy: "2026-12-20" };
  const verdikt = (svoleni: boolean, vzpominky: string[], cely = true) => {
    const p = sFilmem({
      verze: 1,
      nazev: "Novákovi",
      hlavniOsoba: cely ? "petr" : "frantisek",
      lide: [
        ...(cely
          ? [
              {
                id: "petr",
                jmeno: "Petr Novák",
                pohlavi: "m",
                zije: true,
                otec: "josef",
              },
              {
                id: "josef",
                jmeno: "Josef Novák",
                pohlavi: "m",
                zije: true,
                otec: "frantisek",
              },
            ]
          : []),
        {
          id: "frantisek",
          jmeno: "František Novák",
          pohlavi: "m",
          zije: false,
          umrti: { kdy: "2008" },
          ...(svoleni ? { svoleni: V } : {}),
        },
      ],
      vzpominky: vzpominky.map((text) => ({ text, ...V, oKom: ["frantisek"] })),
    });
    const b = vstup(p.podklady);
    assert.equal(b.kod, 0, b.vse);
    const n = novyFilm(p.film, "--rodokmen", p.podklady);
    assert.equal(n.kod, 0, n.vse);
    const pr = skript("pripravenost.ts", p.film, "--json");
    assert.equal(pr.kod, 0, pr.vse);
    if (svoleni) {
      const e = skript("export.ts", p.film, "--bez-obrazku");
      assert.equal(e.kod, 0, e.vse);
    }
    const j = JSON.parse(pr.out);
    const lidsky = skript("pripravenost.ts", p.film);
    assert.equal(lidsky.kod, 0, lidsky.vse);
    return { ...j, vypis: lidsky.out };
  };
  const DVE = [
    "Děda si schovával kousek sýra do klobouku a pak na něj zapomněl.",
    "Jednou večer sám rozebral celé rádio a do rána ho zase složil.",
  ];
  const ano = verdikt(true, DVE);
  assert.equal(ano.verdikt, "KRÁTKÝ FILM", ano.vypis);
  assert.equal(ano.vzorovaScena.length, 2, "dvě vzpomínky nesmějí splynout");
  assert.equal(
    verdikt(true, DVE, false).verdikt,
    "KRÁTKÝ FILM",
    "i když je v podkladech sám",
  );
  const ne = verdikt(false, DVE);
  assert.equal(ne.verdikt, "CHYBÍ SVOLENÍ", ne.vypis);
  assert.equal(ne.cekajiNaSvoleni.length, 2);
  assert.doesNotMatch(ne.vypis, /Chybí příběhy/);
  const jedna = verdikt(true, [DVE[0]]);
  assert.equal(jedna.verdikt, "VZOROVÁ SCÉNA", jedna.vypis);
  assert.equal(jedna.vzorovaScena.length, 1);
  assert.equal(
    verdikt(true, ["Byl hodný a měl rád koláče od babičky.", "Uměl všechno."])
      .verdikt,
    "DOPLNIT PODKLADY",
    "povaha bez děje scénu neudělá",
  );
});

test("kontakty v poznámkách stromu: telefon a e-mail zmizí i s větou, starý dům se jen ohlásí", () => {
  const v = zeStromu(
    gedText.replace(
      /1 NOTE Jan převzal/,
      "1 NOTE Telefon 777 123 456, petr@example.org, Dlouhá 12, Pardubice.\n1 NOTE Dům Dolní 7, Holice stojí dodnes a rodina ho má v dobré paměti.\n1 NOTE Jan převzal",
    ),
  );
  assert.deepEqual(stop(v), []);
  const vse = JSON.stringify(v.vystup);
  assert.doesNotMatch(vse, /777|petr@|Dlouhá/);
  assert.match(vse, /Jan převzal kovárnu/);
  assert.ok(v.nejasnosti.some((n) => n.id.startsWith("adresa:")));
});

test("manželka žijícího příbuzného dostane příjmení v ženském tvaru", async () => {
  const { zenskePrijmeni } = await import(
    "../skills/rodokmen-film-your-legacy/tools/vstup-data.mjs" as string
  );
  for (const [muz, zena] of [
    ["Veselý", "Veselá"],
    ["Novák", "Nováková"],
    ["Moravec", "Moravcová"],
    ["Hájek", "Hájková"],
    ["Kučera", "Kučerová"],
    ["Jarní", "Jarní"],
    ["Martinů", "Martinů"],
  ])
    assert.equal(zenskePrijmeni(muz), zena);
});
