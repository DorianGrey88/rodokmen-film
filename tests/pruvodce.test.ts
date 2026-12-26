/** Průvodce: každý odkaz, příkaz, volba a pravidlo v návodech existuje a uložení verze jde vrátit. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { KOREN, SKILL, novyFilm, prostredi, skript } from "./pomocne";

const cti = (f: string) =>
  fs.readFileSync(path.join(SKILL, f), "utf8").replace(/\r\n/g, "\n");
const md = (d: string) =>
  fs
    .readdirSync(path.join(SKILL, d))
    .filter((f) => f.endsWith(".md"))
    .map((f) => (d ? `${d}/${f}` : f));
const REFERENCE = md("reference");
const VSECHNY = [
  "SKILL.md",
  ...REFERENCE,
  "template/CLAUDE.md",
  "template/STAV.md",
  ...md("template/.claude/agents"),
];
const skripty: Record<string, string> = JSON.parse(
  cti("template/package.json"),
).scripts;

/** Vzniká až v rodinném filmu, v podkladech, nebo jde o cizí soubor. */
const VZNIKA =
  /^(docs|out|web|zalohy)\/|^(zadani|vzpominky|pripominky|osnova|scenar|rezie|realie|hudba|ZDROJE|balicek|souhrn|JAZYK|pribeh|zajimavosti|udaje_od_rodiny|CONTRIBUTING)\.md$|vzpominky\.md$|^(sceny|prvni-snimek)\.jpg$/;

test("každý zmíněný návod existuje", () => {
  const chybi: string[] = [];
  for (const f of VSECHNY)
    for (const [, odkaz] of cti(f).matchAll(/`([\w./<>…-]+\.(?:md|jpg))`/g)) {
      if (/[<…]/.test(odkaz) || VZNIKA.test(odkaz)) continue;
      const cisty = odkaz.replace(/^(SKILL_DIR|NAVOD)\//, "");
      const mista = [
        cisty,
        `reference/${cisty}`,
        `template/${cisty}`,
        `template/.claude/agents/${cisty}`,
      ];
      if (
        !mista.some((m) => fs.existsSync(path.join(SKILL, m))) &&
        !/\*/.test(odkaz)
      )
        chybi.push(`${f}: ${odkaz}`);
    }
  assert.deepEqual(chybi, []);
});

test("ke každému návodu vede cesta ze SKILL.md", () => {
  const skill = cti("SKILL.md");
  assert.deepEqual(
    REFERENCE.filter((f) => !skill.includes(path.basename(f))),
    [],
  );
  assert.ok(skill.split("\n").length < 180, "SKILL.md má zůstat krátký");
  const popis = /description: >-\n([\s\S]*?)\n---/.exec(skill)![1];
  assert.ok(popis.replace(/\s+/g, " ").trim().length <= 1024, "dlouhý popis");
});

test("každý příkaz npm run i jeho volby existují", () => {
  const potize: string[] = [];
  for (const f of VSECHNY)
    for (const [, prikaz, zbytek] of cti(f).matchAll(
      /npm run ([a-z][\w:]*)((?: [^`\n|→]*)?)/g,
    )) {
      if (f.endsWith("data-z-rodokmenu.md") && prikaz === "data") continue; // příkaz skillu rodokmen
      if (!skripty[prikaz]) {
        potize.push(`${f}: npm run ${prikaz}`);
        continue;
      }
      const soubor = /scripts\/\S+/.exec(skripty[prikaz])?.[0];
      if (!soubor) continue;
      const kod = [soubor, "scripts/lib-rodokmen.ts", "scripts/spolecne.mjs"]
        .map((x) => cti(`template/${x}`))
        .join("\n");
      for (const [, v] of zbytek
        .split(/[,;)“]/)[0]
        .matchAll(/ --([a-z][\w-]*)/g))
        if (!new RegExp(`["'-]${v}\\b`).test(kod))
          potize.push(`${f}: npm run ${prikaz} --${v}`);
    }
  assert.deepEqual(potize, []);
});

test("nástroje skillu a citovaná pravidla existují", () => {
  const pravidla = new Set(
    [...cti("reference/co-hlidat.md").matchAll(/^### ([A-Z]{3}-\d{2})/gm)].map(
      (m) => m[1],
    ),
  );
  for (const f of VSECHNY) {
    for (const [, n] of cti(f).matchAll(/tools\/([\w-]+\.mjs)/g))
      assert.ok(fs.existsSync(path.join(SKILL, "tools", n)), `${f}: ${n}`);
    for (const [id] of cti(f).matchAll(
      /\b(?:PRI|TXT|PRA|HLA|STY|POS|FYZ|DOB|KAM|PRE|TEM|HUD|RUC|TIT|ZAV|SPO)-\d{2}\b/g,
    ))
      assert.ok(pravidla.has(id), `${f}: ${id}`);
  }
  const readme = fs.readFileSync(path.join(KOREN, "README.md"), "utf8");
  assert.equal(Number(/(\d+) pravidly/.exec(readme)?.[1]), pravidla.size);
});

test("uložená verze jde vrátit a novější rozhodnutí zůstanou", () => {
  const p = prostredi();
  const film = path.join(p.slozka, "můj film");
  assert.equal(novyFilm(film, "--rodokmen", p.rodokmen).kod, 0);
  const f = (x: string) => path.join(film, x);
  const uloz = (...a: string[]) => {
    const r = spawnSync(process.execPath, [f("scripts/uloz.mjs"), ...a], {
      encoding: "utf8",
    });
    return { kod: r.status, vse: r.stdout + r.stderr };
  };
  fs.mkdirSync(f("docs"), { recursive: true });
  fs.writeFileSync(f("docs/zadani.md"), "původní");
  fs.writeFileSync(f("docs/scenar.md"), "původní");
  fs.writeFileSync(f(".env"), "KLIC=x");
  const puvodni = fs.readFileSync(f("data/script.json"), "utf8");

  assert.equal(uloz().kod, 1, "bez popisu neukládá");
  const r = uloz("Před", "zkrácením");
  assert.equal(r.kod, 0, r.vse);
  const [zaloha] = fs.readdirSync(f("zalohy"));
  assert.match(zaloha, /^\d{4}-\d{2}-\d{2}-\d{4}-pred-zkracenim$/);
  assert.ok(!fs.existsSync(f(`zalohy/${zaloha}/.env`)));
  assert.match(uloz("--seznam").vse, new RegExp(zaloha));

  fs.writeFileSync(f("data/script.json"), "{}");
  fs.writeFileSync(f("src/navic.txt"), "x");
  fs.rmSync(f("src/texty.ts"));
  fs.writeFileSync(f("docs/zadani.md"), "nové rozhodnutí");
  fs.writeFileSync(f("docs/scenar.md"), "nový");
  fs.writeFileSync(f("soukromi.local.json"), '{"zakazano":["nové"]}');

  assert.equal(uloz("--obnovit", "../rodokmen").kod, 1);
  const o = uloz("--obnovit", zaloha);
  assert.equal(o.kod, 0, o.vse);
  const text = (x: string) => fs.readFileSync(f(x), "utf8");
  assert.equal(text("data/script.json"), puvodni);
  assert.equal(text("docs/scenar.md"), "původní");
  assert.ok(fs.existsSync(f("src/texty.ts")));
  assert.ok(!fs.existsSync(f("src/navic.txt")));
  assert.equal(text("docs/zadani.md"), "nové rozhodnutí");
  assert.match(text("soukromi.local.json"), /nové/);
  const pred = fs
    .readdirSync(f("zalohy"))
    .find((x) => /pred-obnovenim/.test(x))!;
  assert.equal(text(`zalohy/${pred}/src/navic.txt`), "x");
  assert.ok(text(".gitignore").split(/\r?\n/).includes("/zalohy/"));
});

test("nepřevedenou změnu podkladů pozná i kontrola soukromí a hlídač faktů", () => {
  const p = prostredi();
  fs.writeFileSync(path.join(p.rodokmen, "rodina.json"), "{}");
  fs.writeFileSync(
    path.join(p.rodokmen, "vstup.json"),
    JSON.stringify({
      verze: 1,
      druh: "rucne",
      otisky: { "rodina.json": "jiny" },
    }),
  );
  for (const s of ["soukromi.ts", "fakta.ts"]) {
    const r = skript(s, p.film);
    assert.equal(r.kod, 1, r.vse);
    assert.match(r.vse, /se od posledního převodu změnil/);
  }
});
