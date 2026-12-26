/** Výstupy kromě filmu: titulky, plán upoutávky, sazba knížky, překlad scénáře, kontrola příspěvku. Bez nainstalovaných knihoven. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { zkontroluj } from "../.github/kontrola-prispevku.mjs";
import { SKILL } from "./pomocne";
import {
  JAZYKY,
  doplnTexty,
  kPrekladu,
  overPreklad,
  slozScript,
} from "../skills/rodokmen-film-your-legacy/template/scripts/jazyk-prevod";
import {
  poskladej,
  sazba,
  vadyKnizky,
  type Knizka,
} from "../skills/rodokmen-film-your-legacy/template/scripts/knizka-sazba";
import {
  dvojiTitulky,
  vadyTitulku,
} from "../skills/rodokmen-film-your-legacy/template/scripts/titulky-kontrola";
import { rozeberVolby } from "../skills/rodokmen-film-your-legacy/template/scripts/volby.mjs";
import {
  overUpoutavku,
  type Okolnosti,
} from "../skills/rodokmen-film-your-legacy/template/scripts/upoutavka-kontrola";
import {
  casyUpoutavky,
  type Upoutavka,
} from "../skills/rodokmen-film-your-legacy/template/src/vystupy/plan";
import {
  MEZE,
  naRadky,
  sPopisyZvuku,
  srt,
  titulkyReci,
  vtt,
} from "../skills/rodokmen-film-your-legacy/template/src/vystupy/titulky";
import { pevneMezery } from "../skills/rodokmen-film-your-legacy/template/src/vystupy/typografie";

const cti = (f: string) =>
  fs.readFileSync(path.join(SKILL, "template", f), "utf8");
/** Slova rovnoměrně po 0,4 s; `|` v textu = odmlka 1,5 s. */
const rec = (text: string) => {
  let t = 0;
  return text.split(" ").flatMap((word) => {
    if (word === "|") {
      t += 1.5;
      return [];
    }
    t += 0.4;
    return [{ word, start: t - 0.4, end: t - 0.05 }];
  });
};

test("pevné mezery: předložka ani den v měsíci nezůstane na konci řádku", () => {
  assert.equal(
    pevneMezery("Šel s ním a v dílně zůstal."),
    "Šel s\u00a0ním a\u00a0v\u00a0dílně zůstal.",
  );
  assert.equal(
    pevneMezery("Dne 3. května, 12 kg, † 1801"),
    "Dne 3.\u00a0května, 12\u00a0kg, †\u00a01801",
  );
  assert.equal(
    pevneMezery("s him and a horse", "en"),
    "s him and a\u00a0horse",
  );
});

test("titulky: nejvýš dva řádky, nic se neztratí, předložka nekončí řádek", () => {
  const text =
    "Kovář Václav Novák zůstal tu noc v dílně sám, protože ráno měl přijít sedlák s koněm a v peci ještě hořelo. | Potom zhasl. Bylo ticho.";
  const t = titulkyReci(rec(text));
  assert.equal(
    t.map((x) => x.text.replaceAll("\n", " ")).join(" "),
    text.replace(" |", ""),
  );
  assert.deepEqual(vadyTitulku(t), []);
  for (const x of t)
    for (const r of x.text.split("\n")) {
      assert.ok(r.length <= MEZE.radek, r);
      assert.doesNotMatch(r, /\s[ksvzouai]$/i);
    }
  // přes odmlku titulek nepřejde
  assert.ok(t.every((x) => !/hořelo\. Potom/.test(x.text)));
});

test("titulky: řádky se dělí za čárkou, moc dlouhý text se nevejde", () => {
  assert.equal(
    naRadky("Jen dodnes nikdo neví, kam se ten prsten nakonec poděl."),
    "Jen dodnes nikdo neví,\nkam se ten prsten nakonec poděl.",
  );
  assert.equal(naRadky("dlouhé slovo ".repeat(12).trim()), null);
});

test("popisy zvuků: opakovaný úder jednou, řeč má přednost, co se nevejde, je hlášené", () => {
  const r = titulkyReci([
    { word: "Slyšíte", start: 5, end: 5.6 },
    { word: "to?", start: 5.7, end: 6.4 },
  ]);
  const { titulky, vynechane } = sPopisyZvuku(r, [
    { text: "údery kladiva", from: 1, to: 2 },
    { text: "údery kladiva", from: 2.2, to: 3.4 },
    { text: "bouchnou dveře", from: 5.1, to: 5.4 },
  ]);
  assert.deepEqual(titulky.map((x) => x.text)[0], "[údery kladiva]");
  assert.equal(titulky.filter((x) => x.text.includes("kladiva")).length, 1);
  assert.ok(
    vynechane.length === 1 || titulky.some((x) => x.text.includes("dveře")),
  );
  assert.deepEqual(
    vadyTitulku(titulky).filter((x) => /překrývá/.test(x)),
    [],
  );
});

test("SRT a VTT mají správný tvar", () => {
  const t = [
    {
      from: 3661.5,
      to: 3663.25,
      text: "Ano.\nNe & <ne>",
      druh: "rec" as const,
      nahore: true,
    },
  ];
  assert.equal(
    srt(t),
    "\ufeff1\r\n01:01:01,500 --> 01:01:03,250\r\nAno.\r\nNe & <ne>\r\n",
  );
  assert.match(
    vtt(t),
    /^WEBVTT\n[\s\S]*01:01:01\.500 --> 01:01:03\.250 line:8%\nAno\.\nNe &amp; &lt;ne>/,
  );
});

const plan = (z: Partial<Upoutavka> = {}): Upoutavka => ({
  pointa: "Prsten je ve zdi.",
  neprozradit: ["zdi", "zedník"],
  zabery: [
    {
      scena: "a",
      od: 1,
      delka: 3,
      kamera: [{ s: 0, x: 900, y: 500, z: 2 }],
      text: "Komu ho ukoval?",
    },
    {
      scena: "b",
      od: 0,
      delka: 4,
      kamera: [{ s: 0, x: 900, y: 500, z: 2 }],
      text: "Ráno byl pryč.",
    },
  ],
  karta: { nazev: "Hřebík", delka: 3 },
  ...z,
});
const okolnosti: Okolnosti = {
  delkaSceny: (id) => (id === "a" || id === "b" ? 20 : null),
  odS: (z) => (typeof z.od === "number" ? z.od : null),
  naVysku: () => true,
};

test("upoutávka: dobrý plán projde a časy sedí", () => {
  assert.deepEqual(overUpoutavku(plan(), okolnosti), {
    chyby: [],
    varovani: [],
  });
  const c = casyUpoutavky(plan());
  assert.deepEqual([c.celkem, c.karta, c.zabery[1].zacatek], [10, 7, 3]);
});

test("upoutávka: najde každou vadu", () => {
  const vada = (
    z: Partial<Upoutavka>,
    ma: RegExp,
    o: Partial<Okolnosti> = {},
  ) => {
    const r = overUpoutavku(plan(z), { ...okolnosti, ...o });
    assert.match([...r.chyby, ...r.varovani].join("\n"), ma);
  };
  const [a, b] = plan().zabery;
  vada({ pointa: "" }, /pointa/);
  vada({ zabery: [{ ...a, text: undefined }, b] }, /Háček/);
  vada({ zabery: [{ ...a, textOd: 1 }, b] }, /Háček/);
  vada({ zabery: [a, { ...b, text: "Byl celou dobu ve ZDÍ." }] }, /prozrazuje/);
  vada({ zabery: [a, { ...b, delka: 60 }] }, /nejvýš 60/);
  vada({ zabery: [a, { ...b, od: 18 }] }, /scéna má jen/);
  vada({ zabery: [a, { ...b, scena: "c" }] }, /scéna ve filmu není/);
  vada({ zabery: [a, { ...b, delka: 1 }] }, /na přečtení potřebuje/);
  vada(
    { zabery: [a, { ...b, kamera: [{ s: 0, x: 0, y: 0, z: 1 }] }] },
    /1,78/,
    { naVysku: () => false },
  );
  vada({ zabery: [a, { ...b, text: undefined, delka: 9 }] }, /nic nečte/);
  vada({}, /naráz/, { rec: [{ text: "Ráno.", from: 4, to: 6 }] });
});

const kniha: Knizka = {
  nazev: "Hřebík",
  format: "a4",
  spadavkaMm: 3,
  uvod: "Úvod.",
  kapitoly: [
    {
      scena: "a",
      nadpis: "Kovárna",
      text: "Žil v kovárně.\n\nA <b>rád</b>.",
      obrazky: [{ s: 1, popisek: "Dílna" }],
      prameny: ["Matrika, 1786"],
    },
  ],
  lide: [{ jmeno: "Václav Novák", popis: "kovář" }],
  tiraz: ["Pro rodinu, 2026"],
};

test("knížka: obrázek vlevo, text naproti, počet stran dělitelný čtyřmi", () => {
  const { oddily, stranka } = sazba(kniha, [["file:///x.jpg"]]);
  assert.deepEqual(
    oddily.map((o) => o.strana),
    [undefined, "prava", "leva", undefined, undefined, undefined],
  );
  for (const kapitola of [2, 3, 4, 5]) {
    const { html, stran } = poskladej(oddily, [1, 1, kapitola, 1, 1, 1]);
    assert.equal(stran % 4, 0);
    // titul (1), prázdná (2), úvod (3), kapitola začíná na straně 4
    assert.equal(
      html.split('class="obraz"')[0].match(/class="prazdna"/g)?.length,
      1,
    );
    // prázdné strany do násobku čtyř patří až za tiráž
    assert.doesNotMatch(
      html.split("<h2>").pop()!.split("Pro rodinu")[0],
      /class="prazdna"/,
    );
  }
  const h = stranka(oddily.map((o) => o.html).join(""));
  assert.match(h, /size: 303mm 216mm/);
  assert.match(h, /Žil v\u00a0kovárně/);
  assert.match(h, /&lt;b&gt;rád/);
});

test("knížka: chybějící pramen a anglické uvozovky hlásí", () => {
  const k = structuredClone(kniha);
  k.kapitoly[0].prameny = [];
  k.kapitoly[0].text = 'Řekl "ano" a odešel.';
  assert.equal(vadyKnizky(k).varovani.length, 2);
  k.kapitoly[0].text = "";
  assert.equal(vadyKnizky(k).chyby.length, 1);
});

test("překlad: prázdný, zastaralý a slovo kotvy mimo text neprojdou", () => {
  const script = JSON.parse(cti("data/script.json"));
  const id = script.scenes[0].id;
  const p = kPrekladu(script, "en");
  assert.ok(overPreklad(script, p).chyby.length > 5);
  const s = p.scenes[id];
  assert.ok(Object.values(s.props).some((d) => d.puvodni === "Václav Novák"));
  assert.ok(
    !Object.values(s.props).some((d) => d.puvodni === "kovar"),
    "kotva není text",
  );
  s.narrationText.preklad =
    "Hear that? Every day in the forge began like this. Václav Novák knows how many blows iron can take. One too many and it cracks. One too few and the horse loses its shoe. Only at dawn does he lay the hammer down. Behind the window the day begins.";
  const slova: Record<string, string> = {
    kovar: "Václav",
    rany: "cracks",
    odlozi: "dawn",
    svita: "window",
  };
  for (const [k, d] of Object.entries(s.kotvy)) d.preklad = slova[k];
  s.pauzy[0].preklad = "shoe";
  for (const d of [s.title!, s.onScreenText!, ...Object.values(s.props)])
    d.preklad ||= "text";
  assert.deepEqual(overPreklad(script, p).chyby, []);

  const novy = slozScript(script, p);
  assert.equal(novy.jazyk, "en");
  assert.equal(
    novy.scenes[0].anchors.find((a) => a.name === "rany")?.word,
    "cracks",
  );
  assert.equal(novy.scenes[0].breaths?.[0].after, "shoe");
  assert.equal(novy.scenes[0].props.captions?.[0].from, "kovar");
  assert.match(
    script.scenes[0].narrationText,
    /Slyšíte/,
    "původní scénář se nemění",
  );

  s.kotvy.rany.preklad = "breaks";
  assert.match(
    overPreklad(script, p).chyby.join(),
    /„breaks“ je v překladu 0×/,
  );
  s.kotvy.rany.preklad = "cracks";
  script.scenes[0].narrationText += " A pak ticho.";
  assert.match(
    overPreklad(script, p).chyby.join(),
    /vyprávění se v původním filmu změnilo/,
  );
  // doplnění nesmí hotový překlad zahodit
  assert.match(
    kPrekladu(script, "en", p).scenes[id].narrationText.preklad,
    /^Hear that/,
  );
});

test("překlad: slova programu se do src/texty.ts opravdu doplní", () => {
  for (const j of JAZYKY) {
    const t = doplnTexty(cti("src/texty.ts"), j);
    assert.match(t, new RegExp(`JAZYKY[^;]*\\b${j}\\b`));
    assert.equal(doplnTexty(t, j), t);
  }
});

test("příspěvek: kontrola pozná jméno, nápis, odkaz ven a soubor bez licence", () => {
  const f = "skills/rodokmen-film-your-legacy/template/src/sets/MlynSet.tsx";
  const ma = (obsah: string, co: RegExp, soubor = f) =>
    assert.match(zkontroluj(soubor, obsah).join("\n"), co);
  assert.deepEqual(
    zkontroluj(f, "/** Mlýn. Dobrý záběr: kolo. */\nconst x = random('voda');"),
    [],
  );
  ma("/** Mlýn */\n// babička Božena stála tady", /křestní jméno/);
  ma("/** Mlýn */\n// tady bydlel Hynek Dolejší", /vypadá jako jméno/);
  ma("/** Mlýn */\n<text x={1}>U Dubu</text>", /nápis natvrdo/);
  ma('/** Mlýn */\n<image href="https://example.org/a.png" />', /kresl/);
  ma("/** Mlýn */\nMath.random()", /random/);
  ma("const x = 1;", /nemá na začátku popis/);
  ma("", /ASSETS-LICENSES/, "docs/fotka-dedy.jpg");
  ma("KLIC=1", /klíči/, ".env");
  ma("cesta C:/" + "Users/petr/film", /cesta v něčím/, "README.md");
});

test("titulky: předložka před odmlkou počká na zbytek věty", () => {
  for (const [text, jazyk] of [
    ["Kladivo až za svítání odloží. Za | oknem začíná den.", "cs"],
    ["Až ráno kladivo odloží. Za | oknom sa začína deň.", "sk"],
  ]) {
    const t = titulkyReci(rec(text), jazyk).map((x) =>
      x.text.replaceAll("\n", " "),
    );
    assert.ok(
      t.every((x) => !/\sZa$/.test(x)),
      t.join(" / "),
    );
    assert.ok(t.some((x) => /^Za okn/.test(x)));
    assert.equal(t.join(" "), text.replace(" |", ""));
  }
});

test("vpálení zastaví, když film titulky v obraze už má", () => {
  const s = [
    { id: "a", narrationText: "Něco." },
    { id: "b", narrationText: "" },
  ];
  assert.match(dvojiTitulky(s, () => true)!, /\(a\).*voice\.captions/);
  assert.equal(
    dvojiTitulky(s, (id) => id === "b"),
    null,
  );
});

test("volby příkazů: překlep, chybějící hodnota a číslo mimo meze", () => {
  const z = {
    vpalit: "text?",
    scale: [0.1, 2],
    navrh: "ano",
    out: "text",
  } as Parameters<typeof rozeberVolby>[0];
  const r = rozeberVolby(z, [
    "1",
    "--vpalit",
    "--scale",
    "0,5",
    "--navrh",
    "b",
  ]);
  assert.equal(r.chyba, undefined);
  assert.deepEqual(r.pole, ["1", "b"], "přepínač nespolkne další slovo");
  assert.deepEqual([r.map.get("vpalit"), r.map.get("scale")], [true, 0.5]);
  for (const [a, ma] of [
    [["--sacle", "1"], /--sacle neznám.*--scale/],
    [["--scale", "9"], /od 0,1 do 2, ne „9“/],
    [["--scale"], /potřebuje číslo/],
    [["--out"], /chybí hodnota/],
    [["--toString"], /neznám/],
  ] as [string[], RegExp][])
    assert.match(rozeberVolby(z, a).chyba!, ma);
});
