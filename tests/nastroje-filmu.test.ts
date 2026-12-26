/** Nástroje filmu, které jdou zkoušet bez nainstalovaných knihoven: zvuky podle úderů, skloňování, měření zvuku. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { KOREN, SKILL, novyFilm, prostredi } from "./pomocne";
import { pocet } from "../skills/rodokmen-film-your-legacy/template/scripts/cestina";
import {
  podklad,
  svy,
  zmer,
} from "../skills/rodokmen-film-your-legacy/template/scripts/mereni-zvuku.mjs";
import {
  sceneSfx,
  udery,
} from "../skills/rodokmen-film-your-legacy/template/src/lib/sfx";

const HZ = 48000;
const wav = (sekund: number, f: (t: number) => number) => ({
  vzorky: Int16Array.from({ length: sekund * HZ }, (_, i) =>
    Math.round(32767 * f(i / HZ)),
  ),
  kanaly: 1,
  hz: HZ,
  snimku: sekund * HZ,
});
const ton = (hz: number, hlasitost: number) => (t: number) =>
  hlasitost * Math.sin(2 * Math.PI * hz * t);

test("každý úder v obraze má svůj zvuk", () => {
  const scena = JSON.parse(
    fs.readFileSync(path.join(SKILL, "template/data/script.json"), "utf8"),
  ).scenes[0];
  assert.equal(udery(scena).length, 13);
  assert.deepEqual(
    sceneSfx(scena).map((x) => [x.at, x.offsetSeconds]),
    udery(scena).map((u) => [u.at, u.offsetSeconds]),
  );
});

test("počet se správným tvarem slova", () => {
  const s = (n: number) => pocet(n, "scéna", "scény", "scén");
  assert.deepEqual([0, 1, 2, 4, 5, 22].map(s), [
    "0 scén",
    "1 scéna",
    "2 scény",
    "4 scény",
    "5 scén",
    "22 scén",
  ]);
});

test("digitální ticho: v poslední vteřině nevadí, jinde ano", () => {
  const konec = wav(5, (t) => (t < 4.2 ? ton(440, 0.2)(t) : 0));
  assert.equal(zmer(konec).ticha.length, 0);
  const uprostred = wav(5, (t) => (t > 2 && t < 2.6 ? 0 : ton(440, 0.2)(t)));
  assert.equal(zmer(uprostred).ticha.length, 1);
});

test("šumový podklad najde tichá místa a pozná syčení", () => {
  // střídá se řeč a pauza, v pauze zní tichý tón na 200 Hz, nebo na 4 kHz
  const nahravka = (hz: number) =>
    wav(6, (t) => (t % 2 < 1.4 ? ton(300, 0.3)(t) : ton(hz, 0.01)(t)));
  const hluboky = podklad(nahravka(200))!;
  const sycivy = podklad(nahravka(4000))!;
  assert.ok(Math.abs(hluboky.db + 43) < 1.5, String(hluboky.db));
  assert.ok(hluboky.syceni < 0.05 && sycivy.syceni > 0.6);
});

test("skok hlasitosti na švu je vidět", () => {
  const z = wav(20, (t) => ton(440, t < 10 ? 0.05 : 0.4)(t));
  const [s] = svy(z, [
    { id: "a", od: 0 },
    { id: "b", od: 10 },
  ]);
  assert.ok(s.po - s.pred > 15);
});

test("chybějící nebo rozbitý scénář ohlásí česky", () => {
  const p = prostredi();
  const film = path.join(p.slozka, "film");
  assert.equal(novyFilm(film, "--rodokmen", p.rodokmen).kod, 0);
  const over = () =>
    spawnSync(
      process.execPath,
      [
        "--no-warnings",
        "--import",
        `file:///${path.join(KOREN, "tests/spustit-ts.mjs").replaceAll("\\", "/")}`,
        path.join(film, "scripts/over-data.ts"),
      ],
      { encoding: "utf8" },
    );
  const f = path.join(film, "data/script.json");
  assert.equal(over().status, 0, over().stderr);
  fs.writeFileSync(f, "{ rozbité");
  assert.match(over().stderr, /není platný JSON/);
  fs.rmSync(f);
  const r = over();
  assert.equal(r.status, 1);
  assert.match(r.stderr, /data\/script\.json chybí/);
});
