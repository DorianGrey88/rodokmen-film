/** Pasti pro zkoušku štábu: hlídá jen to, že jsou použitelné. Jestli je role najdou, musí vyzkoušet člověk s agenty. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SKILL } from "./pomocne";

type Past = {
  id: string;
  zname: string[];
  text?: string;
  obraz?: string;
  nalez: string;
  pravidla: string[];
  kdo: string[];
};
const { pasti, ciste } = JSON.parse(
  fs.readFileSync(
    path.join(import.meta.dirname, "fixtures/pasti/pasti.json"),
    "utf8",
  ),
) as { pasti: Past[]; ciste: Past[] };
const hlida = new Map(
  fs
    .readFileSync(path.join(SKILL, "reference/co-hlidat.md"), "utf8")
    .replace(/\r\n/g, "\n")
    .split(/^### /m)
    .slice(1)
    .map((b): [string, string] => [
      b.slice(0, 6),
      /\*\*Hlídá:\*\* (.+)/.exec(b)?.[1] ?? "",
    ]),
);

test("každá past má zadání, očekávaný nález a roli, která ho má najít", () => {
  const potize: string[] = [];
  for (const p of pasti) {
    if (!p.zname.length || !(p.text || p.obraz) || !p.nalez || !p.kdo.length)
      potize.push(`${p.id}: neúplná`);
    for (const r of p.pravidla)
      if (!hlida.has(r)) potize.push(`${p.id}: pravidlo ${r} neexistuje`);
    for (const k of p.kdo)
      if (!p.pravidla.some((r) => hlida.get(r)?.split(", ").includes(k)))
        potize.push(`${p.id}: ${k} žádné z pravidel nehlídá`);
  }
  assert.deepEqual(potize, []);
  assert.equal(new Set(pasti.map((p) => p.id)).size, pasti.length);
  assert.ok(
    ciste.length,
    "chybí text bez chyby, na kterém se pozná planý nález",
  );
});

test("celé sady mají podklady, scénář a zvlášť klíč s platnými pravidly", () => {
  const slozka = path.join(import.meta.dirname, "fixtures/pasti");
  const cti = (f: string) =>
    fs.readFileSync(path.join(slozka, f), "utf8").replace(/\r\n/g, "\n");
  const potize: string[] = [];
  for (const [sada, pocet] of [
    ["kleste", 18],
    ["zvonek", 16],
  ] as const) {
    // ve složce, kterou dostane role, nesmí klíč ležet
    assert.deepEqual(fs.readdirSync(path.join(slozka, sada)).sort(), [
      "podklady.md",
      "scenar.md",
    ]);
    const sceny = new Set(
      [...cti(`${sada}/scenar.md`).matchAll(/^\*\*Scéna (\d+)/gm)].map(
        (m) => m[1],
      ),
    );
    const klic = JSON.parse(cti(`klice/${sada}.json`)) as {
      pasti: {
        cislo: number;
        scena: string;
        chyba: string;
        pravidla: string[];
        kdo: string[];
      }[];
      spravne: string[];
    };
    assert.deepEqual(
      klic.pasti.map((p) => p.cislo),
      Array.from({ length: pocet }, (_, i) => i + 1),
    );
    assert.ok(klic.spravne.length, "chybí, co je v pořádku");
    for (const p of klic.pasti) {
      const kde = `${sada} ${p.cislo}`;
      if (!p.chyba || !p.kdo.length || !p.pravidla.length)
        potize.push(`${kde}: neúplná`);
      if (!sceny.has(p.scena.split(" ")[0]))
        potize.push(`${kde}: scéna ${p.scena} ve scénáři není`);
      for (const r of p.pravidla)
        if (!hlida.has(r)) potize.push(`${kde}: pravidlo ${r} neexistuje`);
      for (const k of p.kdo)
        if (!p.pravidla.some((r) => hlida.get(r)?.split(", ").includes(k)))
          potize.push(`${kde}: ${k} žádné z pravidel nehlídá`);
    }
  }
  assert.deepEqual(potize, []);
});

test("každá posuzující role má aspoň jednu past", () => {
  const maji = new Set(pasti.flatMap((p) => p.kdo));
  for (const r of ["Historik", "Dramaturg", "Kontrola filmu", "Porota"])
    assert.ok(maji.has(r), r);
});
