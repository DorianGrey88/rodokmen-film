import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  OVERENA_VERZE,
  nactiFilm,
} from "../skills/rodokmen-film-your-legacy/template/scripts/lib-rodokmen";
import {
  KOREN,
  SKILL,
  novyFilm,
  prostredi,
  skript,
  stavSlozky,
} from "./pomocne";

test("založení, aktualizace a ochrana dat", () => {
  const p = prostredi();
  const film = path.join(p.slozka, "nový film s mezerou");
  const pred = stavSlozky(p.rodokmen);
  const nanecisto = novyFilm(film, "--rodokmen", p.rodokmen, "--na-zkousku");
  assert.equal(nanecisto.kod, 0, nanecisto.vse);
  assert.ok(!fs.existsSync(film));

  const r = novyFilm(film, "--rodokmen", p.rodokmen, "--nazev", "Zkouška");
  assert.equal(r.kod, 0, r.vse);
  const cti = (f: string) => fs.readFileSync(path.join(film, f), "utf8");
  assert.equal(nactiFilm(film).config.film.nazev, "Zkouška");
  assert.ok(
    !path.isAbsolute(JSON.parse(cti("film.config.json")).rodokmen.cesta),
  );
  const n = JSON.parse(cti(".claude/settings.json"));
  for (const t of ["Edit", "Write"])
    assert.ok(
      n.permissions.deny.some(
        (d: string) => d.startsWith(`${t}(//`) && d.endsWith("/rodokmen/**)"),
      ),
      t,
    );
  for (const g of ["/data/*", "*.local.*", "/public/voice/", ".env"])
    assert.ok(cti(".gitignore").split(/\r?\n/).includes(g), g);
  assert.ok(
    !fs
      .readdirSync(path.join(film, "data"))
      .some((f) => f.startsWith("ukazka")),
  );
  assert.equal(skript("pripravenost.ts", film, "--json").kod, 0);

  // uživatel pracuje: data, upravený soubor šablony, smazaný soubor, vlastní nastavení
  fs.writeFileSync(
    path.join(film, "data/script.json"),
    '{"scenes":[{"id":"moje"}]}',
  );
  fs.writeFileSync(
    path.join(film, "soukromi.local.json"),
    '{"zakazano":["tajemství"]}',
  );
  fs.appendFileSync(path.join(film, "scripts/export.ts"), "\n// moje úprava\n");
  fs.rmSync(path.join(film, "scripts/fakta.ts"));
  n.permissions.deny.push("Read(./tajne/**)");
  n.model = "opus";
  fs.writeFileSync(path.join(film, ".claude/settings.json"), JSON.stringify(n));
  // jako by projekt vznikl ze starší šablony
  const o = JSON.parse(cti(".sablona/otisky.json"));
  o.soubory["scripts/export.ts"] = "starsi";
  fs.writeFileSync(path.join(film, ".sablona/otisky.json"), JSON.stringify(o));

  const a = novyFilm(film);
  assert.equal(a.kod, 0, a.vse);
  assert.equal(cti("data/script.json"), '{"scenes":[{"id":"moje"}]}');
  assert.equal(cti("soukromi.local.json"), '{"zakazano":["tajemství"]}');
  assert.match(cti("scripts/export.ts"), /moje úprava/);
  assert.ok(fs.existsSync(path.join(film, ".sablona/nove/scripts/export.ts")));
  assert.match(a.vse, /máš upravené[\s\S]*scripts\/export\.ts/);
  assert.ok(!fs.existsSync(path.join(film, "scripts/fakta.ts")));
  const n2 = JSON.parse(cti(".claude/settings.json"));
  assert.ok(
    n2.permissions.deny.includes("Read(./tajne/**)") && n2.model === "opus",
  );
  assert.match(
    novyFilm(film).vse,
    /máš upravené/,
    "odložený soubor se hlásí dál",
  );
  assert.equal(stavSlozky(p.rodokmen), pred, "rodokmen se nesmí změnit");
});

test("nebezpečná místa odmítne", () => {
  const p = prostredi();
  const odmitne = (vzor: RegExp, ...a: string[]) => {
    const r = novyFilm(...a);
    assert.equal(r.kod, 1, r.vse);
    assert.match(r.vse, vzor);
  };
  odmitne(
    /uvnitř rodokmenu/,
    path.join(p.rodokmen, "film"),
    "--rodokmen",
    p.rodokmen,
  );
  odmitne(/uvnitř rodokmenu/, p.rodokmen, "--rodokmen", p.rodokmen);
  odmitne(/uvnitř filmu/, p.slozka, "--rodokmen", p.rodokmen);
  odmitne(/složce skillu/, path.join(SKILL, "film"), "--rodokmen", p.rodokmen);
  odmitne(
    /není projekt rodokmenu/,
    path.join(p.slozka, "x"),
    "--rodokmen",
    p.film,
  );
  odmitne(/Chybí --rodokmen/, path.join(p.slozka, "x"));
  const plna = path.join(p.slozka, "plna");
  fs.mkdirSync(plna);
  fs.writeFileSync(path.join(plna, "diplomka.docx"), "x");
  odmitne(/není prázdná/, plna, "--rodokmen", p.rodokmen);
  assert.deepEqual(fs.readdirSync(plna), ["diplomka.docx"]);
  const odkaz = path.join(p.slozka, "odkaz");
  fs.symlinkSync(p.rodokmen, odkaz, "junction");
  odmitne(
    /uvnitř rodokmenu/,
    path.join(odkaz, "film"),
    "--rodokmen",
    p.rodokmen,
  );
});

test("kontrola počítače nic nezapíše a ověřená verze sedí", () => {
  const p = prostredi();
  assert.equal(novyFilm("--kontrola", "--rodokmen", p.rodokmen).kod, 0);
  fs.rmSync(p.siteSoubor);
  const r = novyFilm("--kontrola", "--rodokmen", p.rodokmen);
  assert.equal(r.kod, 1);
  assert.match(r.vse, /nemá webový export/);
  assert.ok(
    fs
      .readFileSync(path.join(SKILL, "tools/novy_film.mjs"), "utf8")
      .includes(`OVERENA_VERZE = "${OVERENA_VERZE}"`),
  );
});

const POTREBNE = [
  "data/script.json",
  "data/video-data.json",
  "data/voice.json",
  "data/limity.json",
  "src/Root.tsx",
  "NOTICE.md",
  "LICENSE-SABLONA",
  ".gitignore",
];
const git = (slozka: string, ...a: string[]) =>
  spawnSync("git", ["-C", slozka, ...a], { encoding: "utf8" });

test("film jde založit jen ze souborů, které vidí git", (t) => {
  const r = git(KOREN, "ls-files", "-co", "--exclude-standard", "-z", "skills");
  if (r.status !== 0) return t.skip("bez gitu");
  // kopie bez vlastního .git leží třeba uvnitř cizího repozitáře, který tyhle soubory ignoruje
  if (!r.stdout.includes("template/package.json"))
    return t.skip("git tuhle složku nezná (stažený ZIP nebo kopie bez .git)");
  const p = prostredi();
  const klon = path.join(p.slozka, "klon");
  for (const f of r.stdout.split("\0").filter(Boolean)) {
    if (!fs.existsSync(path.join(KOREN, f))) continue;
    fs.mkdirSync(path.dirname(path.join(klon, f)), { recursive: true });
    fs.copyFileSync(path.join(KOREN, f), path.join(klon, f));
  }
  const zaloz = (kam: string, ...dalsi: string[]) =>
    spawnSync(
      process.execPath,
      [
        path.join(klon, path.relative(KOREN, SKILL), "tools/novy_film.mjs"),
        path.join(p.slozka, kam),
        "--rodokmen",
        p.rodokmen,
        ...dalsi,
      ],
      { encoding: "utf8" },
    );
  const a = zaloz("z klonu", "--ukazka");
  assert.equal(a.status, 0, a.stdout + a.stderr);
  for (const f of [...POTREBNE, "data/ukazka-video-data.json"])
    assert.ok(fs.existsSync(path.join(p.slozka, "z klonu", f)), f);

  // neúplná šablona se nesmí tvářit jako úspěch
  fs.rmSync(
    path.join(klon, path.relative(KOREN, SKILL), "template/data/script.json"),
  );
  const b = zaloz("neuplny");
  assert.equal(b.status, 1);
  assert.match(b.stderr, /není úplná, chybí: data\/script\.json/);
  assert.ok(!fs.existsSync(path.join(p.slozka, "neuplny")));
});

test("vlastní .gitignore dostane celou ochranu dat", (t) => {
  const p = prostredi();
  const film = path.join(p.slozka, "film-git");
  fs.mkdirSync(film);
  fs.writeFileSync(path.join(film, ".gitignore"), "moje/\n");
  if (git(film, "init", "-q").status !== 0) return t.skip("bez gitu");
  const r = novyFilm(film, "--rodokmen", p.rodokmen);
  assert.equal(r.kod, 0, r.vse);
  const ignoruje = (f: string) =>
    git(film, "check-ignore", "-q", f).status === 0;
  for (const f of [
    "moje/x",
    "docs/zadani.md",
    "data/script.json",
    "data/vzpominky.md",
    "public/animatik/a.jpg",
    "public/voice/a.mp3",
    ".docasne/a.txt",
    "ukazka.mp4",
    "hlas.wav",
    "soukromi.local.json",
    "film.config.json",
    ".env",
  ])
    assert.ok(ignoruje(f), f);
  assert.ok(!ignoruje("data/limity.json"));
  assert.ok(!ignoruje("src/Root.tsx"));
});

test("s nevyřešeným ✖ se film nezaloží", () => {
  const p = prostredi();
  fs.rmSync(p.siteSoubor);
  const film = path.join(p.slozka, "x");
  const r = novyFilm(film, "--rodokmen", p.rodokmen);
  assert.equal(r.kod, 1);
  assert.match(r.vse, /Nejdřív vyřeš/);
  assert.doesNotMatch(r.vse, /npm ci/);
  assert.ok(!fs.existsSync(film));
});

test("oznámení o převzatých částech a licence cestují se skillem i s filmem", () => {
  const cti = (f: string) =>
    fs.readFileSync(path.join(KOREN, f), "utf8").replace(/\r\n/g, "\n");
  const skill = `skills/${path.basename(SKILL)}`;
  assert.equal(cti(`${skill}/LICENSE`), cti("LICENSE"));
  assert.ok(cti(`${skill}/template/LICENSE-SABLONA`).endsWith(cti("LICENSE")));
  for (const f of ["NOTICE.md", "template/NOTICE.md"])
    assert.equal(cti(`skills/${path.basename(SKILL)}/${f}`), cti("NOTICE.md"));
  assert.equal(
    fs.readFileSync(path.join(SKILL, "VERZE"), "utf8").trim(),
    JSON.parse(cti(".claude-plugin/plugin.json")).version,
  );
});
