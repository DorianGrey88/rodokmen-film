/** Vlastní nahrávka bez rozpoznávání řeči a ElevenLabs proti místnímu falešnému serveru. Skutečná služba se nevolá, ffmpeg je náhrada. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { HACEK, SKILL, SOUHLAS, prostredi } from "./pomocne";
import {
  odhadniCasy,
  rozeberText,
  uvnitrVety,
} from "../skills/rodokmen-film-your-legacy/template/scripts/hlas-casy.mjs";
import {
  chybaLidsky,
  kVysloveni,
  ukazkaTextu,
  zEnv,
} from "../skills/rodokmen-film-your-legacy/template/scripts/hlas-namluv.mjs";
import {
  slovaZeSouboru,
  sparuj,
} from "../skills/rodokmen-film-your-legacy/template/scripts/hlas-vloz.mjs";
import { zapisWav } from "../skills/rodokmen-film-your-legacy/template/scripts/hlas-wav.mjs";

const T = path.join(SKILL, "template");
const HZ = 48000;
const TEXT =
  "Kovář vstal ještě za tmy. Rozdělal oheň, vzal kladivo a dlouho mlčel. Potom přišel první soused. Přivedl starou kobylu, která kulhala. Do večera měla nové podkovy.";
type Zvuk = {
  vzorky: Int16Array;
  kanaly: number;
  hz: number;
  snimku: number;
};
type Cas = { word: string; start: number; end: number };

/** Napodobí čtení: slova různě dlouhá (± pětina), mezi větami pauza. Vrací i skutečné časy. */
const precti = (vety: string[], pauza = 0.6, pred = 1) => {
  const casy: Cas[] = [];
  let t = pred;
  let nahoda = 7;
  for (const v of vety) {
    for (const s of rozeberText(v)) {
      nahoda = (nahoda * 16807) % 2147483647;
      const d = s.delka * (0.8 + (nahoda % 1000) / 2500);
      casy.push({ word: s.word, start: t, end: t + d });
      t += d;
    }
    t += pauza;
  }
  const snimku = Math.round((t + 0.5) * HZ);
  const vzorky = new Int16Array(snimku);
  for (const { start, end } of casy)
    for (let i = Math.round(start * HZ); i < end * HZ; i++)
      vzorky[i] = 9000 * Math.sin((2 * Math.PI * 200 * i) / HZ);
  return { wav: { vzorky, kanaly: 1, hz: HZ, snimku } as Zvuk, casy };
};
const VETY = TEXT.split(/(?<=\.) /);

test("věty sednou na pauzy a slova uvnitř jsou blízko", () => {
  const { wav, casy } = precti(VETY);
  const o = odhadniCasy(rozeberText(TEXT), wav)!;
  assert.deepEqual(
    o.words.map((w: Cas) => w.word),
    TEXT.split(" "),
  );
  assert.deepEqual([o.navic, o.nesedi, o.bezPauzy], [[], [], []]);
  o.words.forEach((w: Cas, i: number) => {
    const prvni = !i || /\.$/.test(casy[i - 1].word);
    assert.ok(
      Math.abs(w.start - casy[i].start) < (prvni ? 0.03 : 0.35),
      `${w.word}: ${w.start} místo ${casy[i].start}`,
    );
  });
});

test("zopakovaná věta, spojené věty i ticho se poznají", () => {
  const slova = rozeberText(TEXT);
  const dvakrat = precti([VETY[0], VETY[1], VETY[1], ...VETY.slice(2)]);
  const o = odhadniCasy(slova, dvakrat.wav)!;
  assert.equal(o.navic.length, 1);
  // navíc je první pokus, platí ten druhý
  assert.ok(Math.abs(o.navic[0][0] - dvakrat.casy[5].start) < 0.05);
  const spojene = precti([`${VETY[0]} ${VETY[1]}`, ...VETY.slice(2)]);
  assert.deepEqual(odhadniCasy(slova, spojene.wav)!.bezPauzy, ["tmy."]);
  const ticho = new Int16Array(3 * HZ);
  assert.equal(
    odhadniCasy(slova, { ...spojene.wav, vzorky: ticho, snimku: 3 * HZ }),
    null,
  );
});

test("výslovnost, ukázka, .env a chyby služby", () => {
  assert.equal(
    kVysloveni("U p. faráře, „Shakespeare“ a p.", {
      "p.": "pana",
      Shakespeare: "Šejkspír",
    }),
    "U pana faráře, „Šejkspír“ a pana",
  );
  assert.equal(ukazkaTextu("Ahoj. Jak je?"), "Ahoj. Jak je?");
  assert.ok(ukazkaTextu(Array(20).fill(TEXT).join(" ")).length <= 350);
  assert.equal(
    zEnv(
      '\uFEFF# nic\r\nJINY=a\r\nELEVENLABS_API_KEY = "abc"\r\n',
      "ELEVENLABS_API_KEY",
    ),
    "abc",
  );
  assert.equal(zEnv("JINY=a", "ELEVENLABS_API_KEY"), "");
  const c = (code: string, http: number) =>
    chybaLidsky(http, { detail: { code, message: "x" } });
  assert.match(c("insufficient_credits", 402), /Došel limit/);
  assert.match(
    chybaLidsky(401, { detail: { status: "quota_exceeded" } }),
    /Došel limit/,
  );
  assert.match(c("voice_not_found", 404), /hlas služba nezná/);
  assert.match(c("invalid_api_key", 401), /klíč nepřijala/);
  assert.match(chybaLidsky(502, null), /poruchu/);
});

test("kotva uvnitř věty se pozná, ručně opravený čas zůstane označený", () => {
  const slova = rozeberText(
    "Kovář vstal. Za tmy, potichu. Kovář u sv. kříže.",
    {
      "sv.": "svatého",
    },
  );
  const kde = (word?: string, n?: number) => uvnitrVety({ word, n }, slova);
  assert.deepEqual(
    [kde("vstal"), kde("tmy"), kde("potichu"), kde("kříže")],
    [true, true, true, true],
  );
  assert.deepEqual(
    [kde("Kovář"), kde("Za"), kde("Kovář", 2), kde("kobyla"), kde()],
    [false, false, false, false, false],
  );
  const words = slovaZeSouboru({
    words: [
      { word: "Kovář", start: 0, end: 0.4 },
      { word: "vstal.", start: 0.5, end: 1, opraveno: true },
    ],
  })!;
  assert.deepEqual(
    sparuj("Kovář vstal.", words).map((w) => "opraveno" in w),
    [false, true],
  );
});

const slozka = fs.realpathSync.native(
  fs.mkdtempSync(path.join(os.tmpdir(), "rodfilm-hlas-")),
);
after(() => fs.rmSync(slozka, { recursive: true, force: true }));

/** Malý film s náhradou ffmpegu, která jen zkopíruje vstup na výstup. */
const film = (jmeno: string, voice: object) => {
  const f = path.join(slozka, jmeno);
  fs.cpSync(path.join(T, "scripts"), path.join(f, "scripts"), {
    recursive: true,
  });
  fs.mkdirSync(path.join(f, "data"));
  fs.copyFileSync(
    path.join(T, "data/limity.json"),
    path.join(f, "data/limity.json"),
  );
  const cli = path.join(f, "node_modules/@remotion/cli");
  fs.mkdirSync(cli, { recursive: true });
  fs.writeFileSync(
    path.join(cli, "remotion-cli.js"),
    'const a = process.argv; require("fs").copyFileSync(a[a.indexOf("-i") + 1], a.at(-1));',
  );
  fs.writeFileSync(
    path.join(f, "data/script.json"),
    JSON.stringify({
      voice: { pronounce: {}, ...voice },
      scenes: [
        {
          id: "scene-01-kovarna",
          narrationText: VETY.slice(0, 2).join(" "),
          anchors: [{ name: "a", atPercent: 50, word: "kladivo" }],
        },
        {
          id: "scene-02-soused",
          narrationText: VETY.slice(2).join(" "),
          anchors: [{ name: "b", atPercent: 0, word: "Potom" }],
        },
      ],
    }),
  );
  return f;
};
const spust = (
  f: string,
  skript: string,
  args: string[],
  env: Record<string, string> = {},
) =>
  new Promise<{ kod: number | null; vse: string }>((ok) => {
    const cisty = { ...process.env };
    delete cisty.ELEVENLABS_API_KEY;
    delete cisty.HLAS_ZKUSEBNI_SERVER;
    delete cisty.INIT_CWD;
    const p = spawn(
      process.execPath,
      [path.join(f, "scripts", skript), ...args],
      {
        cwd: f,
        env: { ...cisty, ...env },
      },
    );
    let vse = "";
    for (const o of [p.stdout, p.stderr]) o.on("data", (d) => (vse += d));
    p.on("close", (kod) => ok({ kod, vse }));
  });
const hlasy = (f: string) =>
  JSON.parse(fs.readFileSync(path.join(f, "data/voice.json"), "utf8")).scenes;

test("celý film v jedné nahrávce se rozdělí na scény, přeřeknutí nic nezapíše", async () => {
  const f = film("nahravka", { provider: "vlastni", voiceId: "vlastni" });
  const zvuk = path.join(slozka, "cely film.wav");
  const uloz = (w: Zvuk) => zapisWav(zvuk, w, 0, w.snimku / HZ);
  uloz(precti([VETY[0], VETY[1], VETY[1], ...VETY.slice(2)]).wav);
  const spatne = await spust(f, "hlas-nahravka.mjs", ["vse", zvuk]);
  assert.equal(spatne.kod, 1, spatne.vse);
  assert.match(spatne.vse, /něco navíc/);
  assert.equal(fs.existsSync(path.join(f, "data/voice.json")), false);
  // rada z hlášky funguje
  const rada = /--vynech ([\d.]+-[\d.]+)/.exec(spatne.vse)![1];
  const r = await spust(f, "hlas-nahravka.mjs", [
    "vse",
    zvuk,
    "--vynech",
    rada,
  ]);
  assert.equal(r.kod, 0, r.vse);
  assert.match(r.vse, /„kladivo“/);
  assert.doesNotMatch(r.vse, /„Potom“/);
  const h = hlasy(f);
  assert.deepEqual(Object.keys(h), ["scene-01-kovarna", "scene-02-soused"]);
  assert.equal(h["scene-01-kovarna"].odhad, true);
  assert.equal(h["scene-02-soused"].words[0].word, "Potom");
  assert.ok(h["scene-02-soused"].words[0].start < 0.25);
});

const KLIC = "zkusebni-klic-nic-neotevira";
test("ElevenLabs: bez souhlasu a klíče nic neodejde, s nimi se hlas vloží a klíč se neukáže", async () => {
  const text = VETY.slice(0, 2).join(" ");
  const pozadavky: {
    url: string;
    klic: unknown;
    telo: { text: string; model_id: string };
  }[] = [];
  let odpovez: [number, unknown] = [200, {}];
  const server = http.createServer((q, s) => {
    let t = "";
    q.on("data", (d) => (t += d));
    q.on("end", () => {
      pozadavky.push({
        url: `${q.method} ${q.url}`,
        klic: q.headers["xi-api-key"],
        telo: JSON.parse(t),
      });
      s.writeHead(odpovez[0], { "content-type": "application/json" });
      s.end(JSON.stringify(odpovez[1]));
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  after(() => server.close());
  const env = {
    HLAS_ZKUSEBNI_SERVER: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
  };
  const f = film("sluzba", {
    provider: "elevenlabs",
    voiceId: "HlasNaZkousku",
  });
  const namluv = (args: string[], e: Record<string, string> = env) =>
    spust(f, "hlas-namluv.mjs", args, e);

  const bezAno = await namluv(["1"]);
  assert.equal(bezAno.kod, 2);
  // ukázka bez film.config.json jde dál, ale nepředstírá zelenou
  assert.match(bezAno.vse, /Kontrola soukromí NEPROBĚHLA/);
  assert.match(bezAno.vse, new RegExp(`${text.length} znaků`));
  const bezKlice = await namluv(["1", "--ano"]);
  assert.equal(bezKlice.kod, 1);
  assert.match(bezKlice.vse, /Chybí klíč/);
  const jinam = await namluv(["1", "--ano"], {
    HLAS_ZKUSEBNI_SERVER: "http://example.com",
    ELEVENLABS_API_KEY: KLIC,
  });
  assert.equal(jinam.kod, 1);
  assert.equal(pozadavky.length, 0);

  // klíč ze souboru .env
  fs.writeFileSync(path.join(f, ".env"), `ELEVENLABS_API_KEY=${KLIC}\n`);
  odpovez = [
    401,
    { detail: { code: "invalid_api_key", message: `bad ${KLIC}` } },
  ];
  const spatny = await namluv(["1", "--ano"]);
  assert.match(spatny.vse, /klíč nepřijala/);
  assert.doesNotMatch(spatny.vse, new RegExp(KLIC));
  assert.equal(fs.existsSync(path.join(f, "data/voice.json")), false);

  const { wav, casy } = precti(VETY.slice(0, 2));
  const zvuk = path.join(slozka, "odpoved.wav");
  zapisWav(zvuk, wav, 0, wav.snimku / HZ);
  const znaky = casy.flatMap((c, i) =>
    [...(i ? " " : ""), ...c.word].map((z) => ({ z, c })),
  );
  odpovez = [
    200,
    {
      audio_base64: fs.readFileSync(zvuk).toString("base64"),
      alignment: {
        characters: znaky.map((x) => x.z),
        character_start_times_seconds: znaky.map((x) => x.c.start),
        character_end_times_seconds: znaky.map((x) => x.c.end),
      },
    },
  ];
  const ukazka = await namluv([
    "1",
    "--ukazka",
    "--ano",
    "--model",
    "eleven_v3",
  ]);
  assert.equal(ukazka.kod, 0, ukazka.vse);
  assert.equal(pozadavky.at(-1)!.telo.model_id, "eleven_v3");
  assert.ok(
    fs.existsSync(path.join(f, "out/hlas-ukazky/scene-01-kovarna-1.mp3")),
  );
  assert.equal(fs.existsSync(path.join(f, "data/voice.json")), false);

  const ok = await namluv(["1", "--ano"]);
  assert.equal(ok.kod, 0, ok.vse);
  assert.doesNotMatch(ukazka.vse + ok.vse, new RegExp(KLIC));
  const p = pozadavky.at(-1)!;
  assert.equal(
    p.url,
    "POST /v1/text-to-speech/HlasNaZkousku/with-timestamps?output_format=mp3_44100_128",
  );
  assert.equal(p.klic, KLIC);
  assert.equal(p.telo.text, text);
  const h = hlasy(f)["scene-01-kovarna"];
  assert.equal(h.words.length, text.split(" ").length);
  assert.ok(Math.abs(h.words[3].start - casy[3].start) < 0.001);
  assert.equal("odhad" in h, false);
  // placená nahrávka se nepřepíše
  await namluv(["1", "--ano"]);
  assert.ok(fs.existsSync(path.join(f, "voice-raw/scene-01-kovarna-2.mp3")));
  assert.equal(pozadavky.length, 4);
});

test("ElevenLabs: text se jménem žijícího neodejde, ani když jméno vznikne až výslovností", async () => {
  let pozadavku = 0;
  const server = http.createServer((q, s) => {
    pozadavku++;
    q.resume();
    s.writeHead(401, { "content-type": "application/json" });
    s.end("{}");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  after(() => server.close());
  const env = {
    HLAS_ZKUSEBNI_SERVER: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    ELEVENLABS_API_KEY: KLIC,
  };
  const { rodokmen } = prostredi();
  const f = film("soukromi", { provider: "elevenlabs", voiceId: "Hlas" });
  const uloz = (kam: string, o: unknown) =>
    fs.writeFileSync(path.join(f, kam), JSON.stringify(o));
  uloz("film.config.json", { rodokmen: { cesta: rodokmen } });
  const s = path.join(f, "data/script.json");
  const script = JSON.parse(fs.readFileSync(s, "utf8"));
  const zkus = (text: string, pronounce = {}, dalsi: string[] = ["--ano"]) => {
    script.scenes[0].narrationText = text;
    script.voice.pronounce = pronounce;
    uloz("data/script.json", script);
    return spust(f, "hlas-namluv.mjs", ["1", ...dalsi], env);
  };
  const VETA = "Kladivo dnes drží Petr Novák.";

  // bez knihoven kontrola neběží, a to není zelená
  const nejde = await zkus("Kovář vstal ještě za tmy.");
  assert.equal(nejde.kod, 1, nejde.vse);
  assert.match(
    nejde.vse,
    /Nic jsem neodeslal[\s\S]*kontrola soukromí nedoběhla/,
  );

  // náhrada za tsx: Node s háčkem z testů
  const tsx = path.join(f, "node_modules/tsx/dist");
  fs.mkdirSync(tsx, { recursive: true });
  fs.writeFileSync(
    path.join(tsx, "cli.mjs"),
    `import { spawnSync } from "node:child_process";
process.exit(spawnSync(process.execPath, ["--no-warnings", "--import", ${JSON.stringify(HACEK)}, ...process.argv.slice(2)], { stdio: "inherit" }).status ?? 1);`,
  );
  for (const [text, pronounce, volby] of [
    [VETA, {}, ["--ano"]],
    [VETA, {}, ["--ukazka", "--ano"]],
    [VETA, {}, []],
    ["Kladivo dnes drží Petr N. a mlčí.", { "N.": "Novák" }, ["--ano"]],
  ] as [string, object, string[]][]) {
    const r = await zkus(text, pronounce, volby);
    assert.equal(r.kod, 2, r.vse);
    assert.match(r.vse, /SOUKROMÍ[\s\S]*Petr[\s\S]*Nic jsem neodeslal/);
  }
  assert.equal(pozadavku, 0);

  // čistý text a věta se zapsaným souhlasem projdou až ke službě
  const cisty = await zkus("Kovář vstal ještě za tmy.");
  assert.match(cisty.vse, /✔ Soukromí[\s\S]*klíč nepřijala/);
  uloz("soukromi.local.json", { texty: [{ text: VETA, ...SOUHLAS }] });
  assert.match((await zkus(VETA)).vse, /✔ Soukromí/);
  assert.equal(pozadavku, 2);
});
