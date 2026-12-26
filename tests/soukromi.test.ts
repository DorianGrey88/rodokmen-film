import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { nactiFilm } from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";
import { textTitulku } from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen-film";
import { SOUHLAS, osoba, prostredi, skript, soukromiPro } from "./pomocne";

const nahrad =
  (slug: string, zmena: object) => (s: { people: Record<string, object> }) =>
    void Object.assign(s.people[slug], zmena);

test("kdo je chráněný: Novákovi", () => {
  const { s } = soukromiPro();
  assert.equal(s.stav("petr-novak-1980").stav, "zijici");
  assert.equal(s.stav("eva-dvorakova-1955").stav, "zijici");
  assert.equal(s.stav("marie-kralova-1925").stav, "nedavno"); // † 2011
  assert.equal(s.stav("frantisek-novak-1921").stav, "volna"); // † 1990
  assert.equal(s.stav("jan-novak-1890").stav, "volna");
  assert.equal(s.stav("jakub-novak-1665").stav, "volna");
  assert.equal(s.stav("kdo-to-je").stav, "nejasna");
});

test("žijící bez poznámky „Žijící“ je pořád žijící", () => {
  const { s } = soukromiPro({ site: nahrad("josef-novak-1952", { note: "" }) });
  assert.equal(s.stav("josef-novak-1952").stav, "zijici");
  const bezRoku = soukromiPro({
    site: nahrad("josef-novak-1952", { note: "", y: "", facts: [] }),
  }).s;
  assert.ok(bezRoku.jenKrestni("josef-novak-1952"));
});

test("staří předci bez data úmrtí nejsou žijící", () => {
  const zmen = (y: string, facts: string[]) =>
    soukromiPro({ site: nahrad("jakub-novak-1665", { y, facts }) }).s.stav(
      "jakub-novak-1665",
    ).stav;
  assert.equal(zmen("před 1700", ["* před 1700"]), "volna");
  assert.equal(zmen("", ["* mezi 1660 a 1665"]), "volna");
  assert.equal(zmen("", []), "volna"); // odhad podle potomků
  assert.equal(zmen("† 1729", []), "volna");
});

test("bez roků a bez potomků s rokem: neví se, takže chránit", () => {
  const { s } = soukromiPro({
    site: (x) =>
      void (x.people["anna-bila"] = osoba({
        k: 4001,
        slug: "anna-bila",
        name: "Anna Bílá",
        st: "fam",
      })),
  });
  assert.equal(s.stav("anna-bila").stav, "nejasna");
  assert.ok(s.jenKrestni("anna-bila"));
});

test("neznámé úmrtí u člověka, který mohl zemřít nedávno", () => {
  const zmen = (y: string, facts: string[]) =>
    soukromiPro({
      site: nahrad("vaclav-kral-1893", { y, facts, records: [], note: "" }),
    }).s.stav("vaclav-kral-1893").stav;
  assert.equal(zmen("1910–?", ["* 1910", "† ?"]), "nejasna");
  assert.equal(zmen("", ["* 1910", "† po 1945"]), "nejasna");
  assert.equal(zmen("* 1910", ["* 1910"]), "nejasna");
  assert.equal(zmen("", ["* 1910", "† před 1950"]), "volna");
});

test("ruční potvrzení a ruční ochrana", () => {
  const site = nahrad("vaclav-kral-1893", {
    y: "* 1910",
    facts: ["* 1910"],
    records: [],
  });
  assert.equal(
    soukromiPro({
      site,
      mistni: { zemreliPotvrzeni: [{ osoba: "vaclav-kral-1893", rok: 1970 }] },
    }).s.stav("vaclav-kral-1893").stav,
    "volna",
  );
  assert.equal(
    soukromiPro({
      site,
      mistni: { zemreliPotvrzeni: ["vaclav-kral-1893"] },
    }).s.stav("vaclav-kral-1893").stav,
    "nedavno",
  );
  // potvrzení nepřebije poznámku „Žijící“
  assert.equal(
    soukromiPro({
      mistni: { zemreliPotvrzeni: [{ osoba: "petr-novak-1980", rok: 1985 }] },
    }).s.stav("petr-novak-1980").stav,
    "zijici",
  );
  assert.equal(
    soukromiPro({ mistni: { zijiciNavic: [8] } }).s.stav("jan-novak-1890").stav,
    "zijici",
  );
  assert.throws(
    () => soukromiPro({ mistni: { zijiciNavic: ["preklep-1950"] } }),
    /zijiciNavic/,
  );
  const cizi = soukromiPro({ mistni: { zijiciNavic: ["Alena Tichá"] } }).s;
  assert.equal(cizi.hledej("Vyprávěla to Alena Tichá.").length, 1);
});

test("ochranu jde v nastavení jen zpřísnit", () => {
  for (const soukromi of [
    { zijiciDoLet: 50 },
    { ochranaPoUmrtiLet: 0 },
    { zijiciDoLet: "sto" },
  ])
    assert.throws(
      () => nactiFilm(prostredi({ config: { soukromi } }).film),
      /nejméně/,
    );
});

test("skloňovaná jména žijících", () => {
  const marek = (x: { people: Record<string, unknown> }) => {
    x.people["marek-maly-1960"] = osoba({
      k: 4002,
      slug: "marek-maly-1960",
      name: "Marek Malý",
      y: "* 1960",
    });
    x.people["zdenek-svec-1961"] = osoba({
      k: 4004,
      slug: "zdenek-svec-1961",
      name: "Zdeněk Švec",
      y: "* 1961",
    });
    x.people["jitka-hromadkova-1962"] = osoba({
      k: 4007,
      slug: "jitka-hromadkova-1962",
      name: "Jitka Hromádková",
      y: "* 1962",
    });
    x.people["jiri-novotny-1963"] = osoba({
      k: 4008,
      slug: "jiri-novotny-1963",
      name: "Jiří Novotný",
      y: "* 1963",
    });
    x.people["karel-hromadka-1964"] = osoba({
      k: 4010,
      slug: "karel-hromadka-1964",
      name: "Karel Hromádka",
      y: "* 1964",
    });
  };
  const { s } = soukromiPro({ site: marek });
  const chytit = [
    "Setkal se s Evou Dvořákovou.",
    "Dopis pro Marka Malého ležel na stole.",
    "Řekl to Marku Malému.",
    "Pozdravuj Evě Dvořákové.",
    "Přišla Eva Nováková.", // provdané příjmení
    "Vyprávěla to Eva Nováková, rozená Dvořáková.",
    "Manželé Josef a Eva Novákovi žijí v domě.",
    "Eva a Josef Novákovi",
    "Novák Josef",
    "Nováková Eva",
    "S Josefem Novákem o tom mluvil.",
    "Josefe Nováku, pojď sem!",
    "Pepa Novák se smál.",
    "Josef Karel Novák",
    "Josef K. Novák",
    "Josef ml. Novák",
    "Petr\nNovák",
    "Petr – Novák",
    "P. Novák",
    "Petr, příjmením Novák",
    "Petr (* 1980) Novák",
    "Josef „Pepa“ Novák",
    "rodina Josefa a Evy Novákových",
    "Evě\u00a0Dvořákové",
    "Petr Novak",
    "JOSEF NOVÁK",
    "se Zdeňkem Švecem",
    "u Zdeňka Ševce",
    "Jitce Hromádkové",
    "s Jitkou Hromádkovou",
    "Jiřího Novotného",
    "Jiřímu Novotnému",
    "Karlu Hromádkovi",
    "Karla Hromádky",
    "o Karlu Hromádkovi",
    "Petrovi Novákovi",
    "Petrem Novákem",
    "Petra Nováka",
  ];
  for (const t of chytit)
    assert.ok(s.hledej(t).length > 0, `mělo se chytit: ${t}`);
  const pustit = [
    "Eva kreslila u stolu.",
    "Josef má rád kovárnu.",
    "Kovář Jan Novák zvedl kladivo.",
    "Josefa Pokorná a Jan Novák se vzali.",
    "Josef Pokorný a Jan Novák",
    "Josefa Nováková pekla chleba.",
    "Václav Novák padl.",
    "Petr. Novák se vrátil.",
    "V Novákově dílně bylo teplo.",
    "Petr Nový",
    "Petra Nováková",
    "Eva malovala dvořákovské motivy.",
    "Petr šel k Dvořákovi na dvůr.",
  ];
  for (const t of pustit)
    assert.deepEqual(s.hledej(t), [], `nemělo se chytit: ${t}`);
});

test("Jan není Jana", () => {
  const { s } = soukromiPro({
    site: (x) =>
      void (x.people["jana-novakova-1970"] = osoba({
        k: 4003,
        slug: "jana-novakova-1970",
        name: "Jana Nováková",
        y: "* 1970",
      })),
  });
  assert.deepEqual(
    s.hledej("Dílna Jana Nováka stála u cesty. Janovi Novákovi hořela výheň."),
    [],
  );
  for (const t of [
    "Jana Nováková",
    "Janě Novákové",
    "s Janou Novákovou",
    "Janu Novákovou",
  ])
    assert.ok(s.hledej(t).length, t);
});

test("jmenovec: dávný předek se stejným jménem se nezkomolí, ale ohlásí", () => {
  const { s } = soukromiPro();
  const n = s.hledej("Kovář Josef Novák zemřel na choleru.");
  assert.equal(n.length, 1);
  assert.match(n[0].popis, /dávný předek/);
  // přesný odkaz ze zdroje jmenovce rozliší
  assert.deepEqual(
    s.hledej(
      "Kovář [Josef Novák](/osoba/josef-novak-1791/) zemřel na choleru.",
    ),
    [],
  );
  // a věta potvrzená člověkem taky, jen ta jedna
  const p = soukromiPro({
    mistni: {
      texty: [{ text: "Kovář Josef Novák zemřel na choleru.", ...SOUHLAS }],
    },
  }).s;
  assert.deepEqual(p.hledej("Kovář Josef Novák zemřel na choleru."), []);
  assert.equal(p.hledej("Josef Novák bydlí v Holicích.").length, 1);
});

test("souhlas musí mít větu, kdo a kdy", () => {
  const zkus = (t: object) =>
    soukromiPro({ mistni: { texty: [t as never] } }).s.hledej(
      "Kovář Josef Novák zemřel.",
    ).length;
  assert.equal(zkus({ text: "Josef Novák", ...SOUHLAS }), 1); // samotné jméno by pustilo všechno
  assert.equal(
    zkus({ text: "Kovář Josef Novák zemřel.", kdo: "", kdy: "2026-12-20" }),
    1,
  );
  assert.equal(
    zkus({ text: "Kovář Josef Novák zemřel.", kdo: "Petr", kdy: "loni" }),
    1,
  );
  assert.equal(zkus({ text: "Kovář Josef Novák zemřel.", ...SOUHLAS }), 0);
});

test("rok u křestního jména žijícího, i vypsaný slovy", () => {
  const { s } = soukromiPro();
  assert.equal(
    s.hledej("Petr se narodil v roce tisíc devět set osmdesát.").length,
    1,
  );
  assert.equal(s.hledej("Eva se vdala v roce 1978.").length, 1);
  assert.deepEqual(s.hledej("Josef kul koně v roce 1850. Petr se usmál."), []);
});

test("odkaz na chráněnou osobu", () => {
  const { s } = soukromiPro();
  assert.equal(
    s.hledej("Dcera [Marie](/osoba/marie-kralova-1925/) se narodila.").length,
    1,
  );
  assert.equal(s.hledej("Odkaz [nikam](/osoba/neexistuje/).")[0].druh, "odkaz");
  const souhlas = soukromiPro({
    mistni: { osoby: { "marie-kralova-1925": SOUHLAS } },
  }).s;
  assert.deepEqual(
    souhlas.hledej("Dcera [Marie](/osoba/marie-kralova-1925/) se narodila."),
    [],
  );
  // souhlas nikdy neuvolní žijícího
  assert.ok(
    !soukromiPro({
      mistni: { osoby: { "petr-novak-1980": SOUHLAS } },
    }).s.podrobnosti("petr-novak-1980"),
  );
});

test("nedávno zemřelý: jméno ano, podrobnost ne", () => {
  const { s } = soukromiPro();
  assert.deepEqual(s.hledej("Babička Marie Králová se smála."), []);
  assert.equal(s.hledej("Marie Králová se narodila v roce 1925.").length, 1);
});

test("boční příbuzní: bez roku chránit", () => {
  const { s } = soukromiPro();
  assert.equal(s.stavBocniho("Václav Novák (1896–1916)").stav, "volna");
  assert.equal(s.stavBocniho("Alena Nováková").stav, "nejasna");
  assert.equal(s.stavBocniho("Alena Nováková (* 1950)").stav, "zijici");
  assert.equal(s.stavBocniho("Alena Nováková (1930–2015)").stav, "nedavno");
  const x = soukromiPro({
    site: (d) =>
      void d.people["jan-novak-1890"].side.push({
        name: "Alena Hrdličková",
        text: "",
        records: [],
      }),
  }).s;
  assert.equal(x.hledej("Přijela i Alena Hrdličková.").length, 1);
});

test("zakázaná slova a citlivá témata", () => {
  const { s } = soukromiPro({ mistni: { zakazano: ["hostinec U Lípy"] } });
  assert.equal(s.hledej("Sešli se v hostinci U Lípy.").length, 1);
  assert.equal(
    s.hledej("Po rozvodu žila sama.", { citlive: true })[0].druh,
    "citlive",
  );
  assert.deepEqual(
    s.hledej("Obešlo se to bez rozvodu.", { citlive: true }),
    [],
  );
});

test("fotky: bez potvrzení, kdo na nich je, žádná", () => {
  const zkus = (f: object | undefined, osoby = [8]) =>
    soukromiPro({
      mistni: { fotky: f ? { svatba: f as never } : {} },
    }).s.procNeFotka("svatba", osoby);
  assert.match(zkus(undefined)!, /chybí potvrzení/);
  assert.match(zkus({ ...SOUHLAS, lide: [] })!, /není vypsáno/);
  assert.match(
    zkus({ ...SOUHLAS, lide: [{ jmeno: "soused", zije: true }] })!,
    /žijící/,
  );
  assert.match(zkus({ ...SOUHLAS, lide: [{ jmeno: "soused" }] })!, /žijící/);
  assert.match(
    zkus({ ...SOUHLAS, lide: [{ osoba: "petr-novak-1980", zije: false }] })!,
    /chráněná/,
  );
  assert.match(
    zkus(
      { ...SOUHLAS, lide: [{ osoba: "jan-novak-1890", zije: false }] },
      [2],
    )!,
    /chráněná/,
  );
  assert.match(
    zkus(
      { ...SOUHLAS, lide: [{ osoba: "jan-novak-1890", zije: false }] },
      [999999],
    )!,
    /neznámé/,
  );
  assert.equal(
    zkus({ ...SOUHLAS, lide: [{ osoba: "jan-novak-1890", zije: false }] }),
    null,
  );
});

test("výřezy zápisů", () => {
  const { s } = soukromiPro();
  assert.equal(s.procNeZapis("ukazka_krest_jan_novak_1890"), null);
  const mlady = {
    site: (x: { records: { key: string; date: string; people: string[] }[] }) =>
      void (x.records.find(
        (r) => r.key === "ukazka_krest_jan_novak_1890",
      )!.date = "14. 2. 1950"),
  };
  assert.match(
    soukromiPro(mlady).s.procNeZapis("ukazka_krest_jan_novak_1890")!,
    /mladší/,
  );
  assert.equal(
    soukromiPro({
      ...mlady,
      mistni: { zapisy: { ukazka_krest_jan_novak_1890: SOUHLAS } },
    }).s.procNeZapis("ukazka_krest_jan_novak_1890"),
    null,
  );
  const zijici = soukromiPro({
    site: (x) =>
      void x.records
        .find((r) => r.key === "ukazka_krest_jan_novak_1890")!
        .people.push("petr-novak-1980"),
    mistni: { zapisy: { ukazka_krest_jan_novak_1890: SOUHLAS } },
  }).s;
  assert.match(zijici.procNeZapis("ukazka_krest_jan_novak_1890")!, /žijící/);
});

test("výřez zápisu o úmrtí až po 75 letech", () => {
  const klic = "ukazka_krest_jan_novak_1890";
  const umrti = (date: string) =>
    soukromiPro({
      site: (x) =>
        void Object.assign(x.records.find((r) => r.key === klic)!, {
          kind: "Z",
          date,
        }),
    }).s.procNeZapis(klic);
  assert.match(umrti("3. 4. 1960")!, /mladší než 75 let/);
  assert.equal(umrti("3. 4. 1950"), null);
});

test("v repu nejsou soukromé soubory šablony", () => {
  assert.ok(
    !fs.existsSync(
      path.join(
        import.meta.dirname,
        "../skills/rodokmen-film-your-legacy/template/soukromi.local.json",
      ),
    ),
  );
});

test("kontakt v textu film zastaví, letopočty a částky ne", () => {
  const { s } = soukromiPro();
  const druhy = (t: string) => s.hledej(t).map((n) => n.druh);
  for (const t of [
    "Pište na petr@example.org.",
    "Volejte 777 123 456.",
    "Tel.: 466 123 456",
    "Dnes bydlí v domě 12, 530 02 Pardubice.",
  ])
    assert.ok(druhy(t).includes("kontakt"), t);
  for (const t of [
    "V letech 1890 1905 1920 kovárna rostla.",
    "Stála 250 000 korun a celá továrna 300 000 000 korun.",
    "Kniha 4567, folio 12, inventární číslo 1234.",
    "Telefon měl jako první ve vsi.",
  ])
    assert.deepEqual(druhy(t), [], t);
});

test("titulky: jméno rozdělené do dvou titulků se spojí v souvislý text", () => {
  const srt =
    "1\r\n00:00:01,000 --> 00:00:03,000\r\nPřišla i Alena\r\n\r\n2\r\n00:00:03,100 --> 00:00:05,000\r\n[bouchnou dveře]\r\nTichá ze mlýna.\r\n";
  assert.equal(
    textTitulku(srt).trim(),
    "Přišla i Alena Tichá ze mlýna. \nbouchnou dveře",
  );
});

test("text titulků s žijícím ve vyprávění nebo u mluvčího film zastaví", () => {
  const p = prostredi({
    script: { scenes: [] },
    mistni: { vynechat: ["zajimavost:svatba-na-posledni-chvili"] },
  });
  assert.equal(skript("export.ts", p.film, "--bez-obrazku").kod, 0);
  const f = path.join(p.film, "out/titulky/texty.txt");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const kod = (t: string) => {
    fs.writeFileSync(f, t);
    return skript("soukromi.ts", p.film);
  };
  assert.equal(kod("Slyšíte to?\núdery kladiva\n").kod, 0);
  assert.equal(kod("Kovárnu má dnes Petr Novák.\n").kod, 2);
  assert.equal(kod("Petr Novák: Slyšíte to?\n").kod, 2);
});

test("koho se zeptat: i sourozenec bez roků, s návodem kam odpověď patří", () => {
  const p = prostredi({
    site: (d) => {
      Object.values(d.people)
        .find((x) => x.k === 4)!
        .side.push({ name: "Alena Nováková", text: "sestra", records: [] });
    },
  });
  const r = skript("soukromi.ts", p.film, "--koho-se-zeptat");
  assert.equal(r.kod, 0, r.vse);
  assert.match(r.out, /Alena Nováková – sestra, u osoby/);
  assert.match(r.out, /skill rodokmen/);
  assert.match(
    skript("export.ts", p.film, "--bez-obrazku").vse,
    /K tomu \d+ .*také chránění/,
  );
  const preklep = skript("soukromi.ts", p.film, "--koho-se-zeptam");
  assert.equal(preklep.kod, 1);
  assert.match(preklep.err, /neznám.*--koho-se-zeptat/);
});
