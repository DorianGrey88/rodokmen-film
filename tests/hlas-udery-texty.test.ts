/** Hlas z hotové nahrávky, údery z jednoho seznamu, měření mona a texty oddělené od kresby. Bez nainstalovaných knihoven. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SKILL } from "./pomocne";
import {
  doplnTicha,
  slovaZeSouboru,
  sparuj,
} from "../skills/rodokmen-film-your-legacy/template/scripts/hlas-vloz.mjs";
import { zmer } from "../skills/rodokmen-film-your-legacy/template/scripts/mereni-zvuku.mjs";
import type { Scene } from "../skills/rodokmen-film-your-legacy/template/src/lib/data";
import {
  sceneSfx,
  udery,
} from "../skills/rodokmen-film-your-legacy/template/src/lib/sfx";

const T = path.join(SKILL, "template");
const HZ = 48000;
const wav = (sekund: number, kanaly: number, f: (t: number) => number) => {
  const snimku = sekund * HZ;
  return {
    vzorky: Int16Array.from({ length: snimku * kanaly }, (_, i) =>
      Math.round(32767 * f(Math.floor(i / kanaly) / HZ)),
    ),
    kanaly,
    hz: HZ,
    snimku,
  };
};
const ton = (t: number) => 0.3 * Math.sin(2 * Math.PI * 440 * t);
const slova = (...w: [string, number, number][]) =>
  w.map(([word, start, end]) => ({ word, start, end }));

test("mono se měří stejně hlasité, jak zní ze dvou reproduktorů", () => {
  const mono = zmer(wav(3, 1, ton));
  const stereo = zmer(wav(3, 2, ton));
  assert.ok(Math.abs(mono.lufs - stereo.lufs) < 0.01);
  assert.equal(mono.ztrataMonoDb, 0);
});

test("časy slov z obecného tvaru, z Whisperu i z ElevenLabs", () => {
  const cekam = slova(["Dobrý", 0, 0.4], ["den.", 0.5, 0.9]);
  assert.deepEqual(slovaZeSouboru({ words: cekam }), cekam);
  assert.deepEqual(
    slovaZeSouboru({
      segments: [{ words: [cekam[0]] }, { words: [cekam[1]] }],
    }),
    cekam,
  );
  const characters = [..."Ne, ne"];
  const od = characters.map((_, i) => i / 10);
  assert.deepEqual(
    slovaZeSouboru({
      alignment: {
        characters,
        character_start_times_seconds: od,
        character_end_times_seconds: od.map((x) => x + 0.05),
      },
    }),
    slova(["Ne,", 0, 0.25], ["ne", 0.4, 0.55]),
  );
  assert.equal(slovaZeSouboru({ text: "bez časů" }), null);
});

test("nahrávka se páruje se scénářem a text filmu nikdy nezmění", () => {
  const w = slova(["svatý", 0, 0.3], ["václav", 0.3, 0.8], ["kovář", 1.2, 1.6]);
  assert.deepEqual(
    sparuj("Sv. Václav – kovář.", w, { "sv.": "svatý" }),
    slova(
      ["Sv.", 0, 0.3],
      ["Václav", 0.3, 0.8],
      ["–", 1.2, 1.2],
      ["kovář.", 1.2, 1.6],
    ),
  );
  assert.throws(() => sparuj("Svatý Václav, mlynář", w), /mlynář.*kovář/);
  assert.throws(() => sparuj("Svatý Václav", w), /navíc.*kovář/);
  assert.throws(() => sparuj("Svatý Václav, kovář a", w), /už nic není/);
  assert.throws(
    () => sparuj("a b", slova(["a", 2, 3], ["b", 1, 2])),
    /nejdou po sobě/,
  );
});

test("ticho mezi slovy se změří v nahrávce, ne podle časů slov", () => {
  // řeč do 1,0 s, ticho do 1,6 s; časy slov o tichu tvrdí něco jiného
  const z = wav(3, 1, (t) => (t < 1 || t > 1.6 ? ton(t) : 0));
  const [a, b] = doplnTicha(slova(["a", 0.2, 1.2], ["b", 1.3, 2.6]), z);
  assert.deepEqual((a as { quiet?: number[] }).quiet, [1, 1.6]);
  assert.equal("quiet" in b, false);
});

const scena = (sekundy: unknown[], sfx: unknown[]) =>
  ({
    audio: { ambience: [], sfx },
    props: { udery: [{ at: "rany", sekundy }] },
  }) as unknown as Scene;

test("údery střídají nahrávky a berou sílu ze seznamu", () => {
  const s = scena(
    [1, 2, { s: 3, zvuk: "k1", hlasitost: 0.5, doznivaS: 4 }, 4, 5],
    [{ sound: "k1", podle: "udery", stridat: ["k1", "k2", "k3"], volume: 0.8 }],
  );
  assert.deepEqual(
    udery(s).map((u) => u.hlasitost),
    [1, 1, 0.5, 1, 1],
  );
  const z = sceneSfx(s);
  assert.deepEqual(
    z.map((x) => x.sound),
    ["k1", "k2", "k1", "k3", "k1"],
  );
  assert.deepEqual([z[2].volume, z[2].seconds, z[2].at], [0.4, 4, "rany"]);
});

test("stejná nahrávka nezazní dvakrát za sebou a druhá vrstva zůstane svá", () => {
  const s = scena(
    [1, { s: 2, zvuk: "k2" }, 3],
    [
      { sound: "k1", podle: "udery", stridat: ["k1", "k2"] },
      { sound: "ozvena", podle: "udery" },
    ],
  );
  const z = sceneSfx(s).map((x) => x.sound);
  assert.deepEqual(z.slice(0, 3), ["k1", "k2", "k1"]);
  assert.deepEqual(z.slice(3), ["ozvena", "ozvena", "ozvena"]);
});

test("do kresby nepatří české nápisy, jen do src/texty.ts a scénáře", () => {
  const nalezy: string[] = [];
  const projdi = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) projdi(f);
      else if (/\.tsx?$/.test(e.name) && e.name !== "texty.ts")
        fs.readFileSync(f, "utf8")
          .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ""))
          .replace(/(^|\s)\/\/.*$/gm, "$1")
          // chyby pro toho, kdo film staví, a názvy vrstev ve Studiu divák nevidí
          .replace(/new Error\([\s\S]*?\);/g, (m) => m.replace(/[^\n]/g, ""))
          .replace(/\bname=\{`[^`]*`\}/g, "")
          .split("\n")
          .forEach((r, i) => {
            if (/[ěščřžýáíéúůňťďó]/i.test(r))
              nalezy.push(`${path.relative(T, f)}:${i + 1} ${r.trim()}`);
          });
    }
  };
  projdi(path.join(T, "src"));
  assert.deepEqual(nalezy, []);
});
