import assert from "node:assert/strict";
import { test } from "node:test";
import {
  jePovolani,
  rokyVTextu,
  rozborData,
  rozborFaktu,
  rozborRoku,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";

test("data ve faktech: i nejistá a neúplná", () => {
  const pripady: [
    string,
    string,
    number | null,
    number | null,
    number | null,
    string,
  ][] = [
    // fakt, druh, rok, od, do, zbytek
    [
      "* 14. 2. 1890 Holice čp. 112",
      "presne",
      1890,
      1890,
      1890,
      "Holice čp. 112",
    ],
    ["* před 1700", "pred", null, null, 1700, ""],
    ["* před 1700 Býšť", "pred", null, null, 1700, "Býšť"],
    ["† po 1921", "po", null, 1921, null, ""],
    ["* mezi 1720 a 1725 Holice", "mezi", null, 1720, 1725, "Holice"],
    ["* 1720–1725", "mezi", null, 1720, 1725, ""],
    ["* 3/1867 Luže", "presne", 1867, 1867, 1867, "Luže"],
    ["* kolem 1665", "asi", 1665, 1660, 1670, ""],
    ["* asi 1665 Býšť", "asi", 1665, 1660, 1670, "Býšť"],
    ["* 1. února 1890 Holice", "presne", 1890, 1890, 1890, "Holice"],
    ["* 1720? Holice", "asi", 1720, 1715, 1725, "Holice"],
    ["* 21. (?) 11. 1837 Luže", "asi", 1837, 1832, 1842, "Luže"],
    ["* a pokřtěna 3. 5. 1801 Luže", "presne", 1801, 1801, 1801, "Luže"],
    [
      "× 1919 Josefa Pokorná, vdova",
      "presne",
      1919,
      1919,
      1919,
      "Josefa Pokorná, vdova",
    ],
  ];
  for (const [fakt, druh, rok, od, kon, zbytek] of pripady) {
    const e = rozborFaktu(fakt);
    assert.ok(e?.datum, fakt);
    assert.deepEqual(
      [e.datum.druh, e.datum.rok, e.datum.od, e.datum.do, e.zbytek],
      [druh, rok, od, kon, zbytek],
      fakt,
    );
  }
  assert.equal(rozborFaktu("† ?")?.datum, null);
  assert.equal(rozborFaktu("kovář v Holicích"), null);
  assert.equal(rozborData("Holice 1890"), null);
});

test("pole y: úmrtí se nesmí vydávat za narození", () => {
  const r = (y: string) => {
    const v = rozborRoku(y);
    return [v.narozeni?.do ?? null, v.umrti?.do ?? null, v.zemrel];
  };
  assert.deepEqual(r("1890–1944"), [1890, 1944, true]);
  assert.deepEqual(r("* 1980"), [1980, null, false]);
  assert.deepEqual(r("† 1940"), [null, 1940, true]);
  assert.deepEqual(r("? – před 1743"), [null, 1743, true]);
  assert.deepEqual(r("asi 1665 – 1729"), [1670, 1729, true]);
  assert.deepEqual(r("1985–"), [1985, null, false]);
  assert.deepEqual(r(""), [null, null, false]);
  const po = rozborRoku("– po 1921");
  assert.deepEqual(
    [po.narozeni, po.umrti?.od, po.umrti?.do, po.zemrel],
    [null, 1921, null, true],
  );
});

test("roky vypsané slovy, jak je čte vypravěč", () => {
  assert.deepEqual(
    rokyVTextu("Narodil se roku tisíc devět set padesát dva."),
    [1952],
  );
  assert.deepEqual(rokyVTextu("v roce devatenáct set osmdesát"), [1980]);
  assert.deepEqual(
    rokyVTextu("roku tisíc osm set devadesátého druhého"),
    [1892],
  );
  assert.deepEqual(
    rokyVTextu("v roce dva tisíce jedenáct a pak 1855"),
    [1855, 2011],
  );
  assert.deepEqual(rokyVTextu("měl tisíc devět starostí a dům čp. 112"), []);
});

test("povolání", () => {
  assert.ok(jePovolani("kovář v Holicích"));
  for (const f of [
    "provd. Nováková",
    "vdova po kováři",
    "syn kováře",
    "Josefa Pokorná",
  ])
    assert.ok(!jePovolani(f), f);
});
