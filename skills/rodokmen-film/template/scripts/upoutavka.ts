/**
 * Upoutávka na výšku do 60 s podle data/upoutavka.json.
 *
 *   npm run upoutavka -- --navrh       založí data/upoutavka.json (kostra, kterou je nutné vyplnit)
 *   npm run upoutavka -- --kontrola    jen kontrola plánu, nic nekreslí
 *   npm run upoutavka -- --arch        obrázky každou vteřinu; červeně místa, která zakryje telefon
 *   npm run upoutavka -- --arch --every 0.5 --od 0 --do 6     hustěji jen kus
 *   npm run upoutavka                  hotové video out/upoutavka/upoutavka.mp4
 *   další volby: --scale 0.5, --crf 18, --ciste (arch bez červené zóny)
 */
import "./over-data";
import fs from "node:fs";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { script } from "../src/lib/data";
import { sceneSeconds } from "../src/lib/voice";
import { jeScena, odS, ruchyUpoutavky, usekyHlasu } from "../src/vystupy/casy";
import { VYSKA, casyUpoutavky, type Upoutavka } from "../src/vystupy/plan";
import { overUpoutavku } from "./upoutavka-kontrola";
import { limitZvuku, zisk, zmer } from "./mereni-zvuku.mjs";
import { ROOT, ffmpeg, konec, volby } from "./spolecne.mjs";
import { nactiJson, otevri, overSoukromi, ulozNavrh } from "./titulky-spolecne";
import { nactiWav, ulozWav } from "./wav.mjs";

const SOUBOR = "data/upoutavka.json";
const OUT = "out/upoutavka";
const { fps } = script;
const des = (n: number, d = 1) => n.toFixed(d).replace(".", ",");

const navrh = (): Upoutavka => ({
  pointa: "",
  neprozradit: [],
  zabery: script.scenes.slice(0, 3).map((s, i) => ({
    scena: s.id,
    od: { kotva: s.anchors[0]?.name ?? "zacatek", s: 1 },
    delka: 3.5,
    kamera: [
      { s: 0, x: 960, y: 540, z: 1.8 },
      { s: 3.5, x: 960, y: 540, z: 2.1 },
    ],
    text: i === 0 ? "" : undefined,
  })),
  hlas: [],
  hudba: null,
  karta: { nazev: "", radek: "", delka: 3.5 },
});

const hlavni = async () => {
  const v = volby({
    navrh: "ano",
    kontrola: "ano",
    arch: "ano",
    ciste: "ano",
    scale: [0.1, 2],
    every: [0.1, 60],
    od: [0, 600],
    do: [0, 600],
    crf: [1, 51],
  });
  if (v.ma("navrh")) {
    ulozNavrh(SOUBOR, navrh());
    console.log(
      "Záběry, texty i kamera jsou jen kostra. Postup: reference/upoutavka.md ve skillu.",
    );
    return;
  }
  const u = nactiJson<Upoutavka>(SOUBOR);
  if (!u)
    return konec(`✖ ${SOUBOR} chybí. Založ ho: npm run upoutavka -- --navrh`);

  // ---------- kontrola plánu ----------
  const registr = fs.readFileSync(
    path.join(ROOT, "src/vystupy/registr.ts"),
    "utf8",
  );
  const rec = usekyHlasu(u);
  const { chyby, varovani } = overUpoutavku(u, {
    delkaSceny: (id) => (jeScena(id) ? sceneSeconds(id) : null),
    odS,
    naVysku: (id) => {
      const c = script.scenes.find((s) => s.id === id)?.component;
      return new RegExp(`^\\s+${c}\\b`, "m").test(
        registr.split("naVysku")[1] ?? "",
      );
    },
    posledniScena: script.scenes.at(-1)?.id,
    rec,
  });
  if (u.hudba && !fs.existsSync(path.join(ROOT, "public", u.hudba.file)))
    chyby.push(`hudba: chybí soubor public/${u.hudba.file}`);
  if (!chyby.length)
    for (const z of ruchyUpoutavky(u))
      if (
        z.druh === "rana" &&
        rec.some((r) => z.v > r.from - 0.1 && z.v < r.to)
      )
        varovani.push(
          `${des(z.v)} s: „${z.id}“ zazní přes hlas, posuň hlas nebo záběr`,
        );
  for (const x of varovani) console.log(`! ${x}`);
  for (const x of chyby) console.error(`CHYBA: ${x}`);
  const { zabery, celkem } = casyUpoutavky(u);
  console.log(
    `${chyby.length ? "NEPROŠLO" : "V pořádku"}: ${des(celkem)} s, záběrů ${zabery.length}, chyb ${chyby.length}, upozornění ${varovani.length}`,
  );
  if (chyby.length) process.exit(1);
  overSoukromi(OUT, [
    ...u.zabery.map((z) => z.text ?? ""),
    ...rec.map((r) => r.text),
    u.karta.nazev,
    u.karta.radek ?? "",
  ]);
  if (v.ma("kontrola")) return;

  const { R, base, zavri } = await otevri();
  const inputProps = { plan: u, zona: v.ma("arch") && !v.ma("ciste") };
  const composition = await R.selectComposition({
    ...base,
    id: "upoutavka",
    inputProps,
  });
  const spolecne = { ...base, composition, inputProps };
  const N = composition.durationInFrames;

  if (v.ma("arch")) {
    const scale = v.cislo("scale", 0.25);
    const w = Math.round(VYSKA.w * scale);
    const h = Math.round(VYSKA.h * scale);
    const krok = Math.max(1, Math.round(v.cislo("every", 1) * fps));
    const snimky: number[] = [];
    for (
      let f = Math.round(v.cislo("od", 0) * fps);
      f < Math.min(N, v.cislo("do", 999) * fps);
      f += krok
    )
      snimky.push(f);
    const cols = Math.min(8, snimky.length);
    const vrstvy: OverlayOptions[] = [];
    let i = 0;
    await Promise.all(
      [0, 1, 2].map(async () => {
        while (i < snimky.length) {
          const k = i++;
          const { buffer } = await R.renderStill({
            ...spolecne,
            frame: snimky[k],
            scale,
            imageFormat: "jpeg",
            jpegQuality: 90,
          });
          const left = 4 + (k % cols) * (w + 4);
          const top = 4 + Math.floor(k / cols) * (h + 28);
          vrstvy.push(
            { input: buffer!, left, top },
            {
              input: Buffer.from(
                `<svg width="${w}" height="24"><text x="6" y="17" font-family="Arial, Helvetica, sans-serif" font-size="15" fill="#eee">${des(snimky[k] / fps)} s</text></svg>`,
              ),
              left,
              top: top + h,
            },
          );
        }
      }),
    );
    const f = path.join(ROOT, OUT, "arch.jpg");
    await sharp({
      create: {
        width: 4 + cols * (w + 4),
        height: 4 + Math.ceil(snimky.length / cols) * (h + 28),
        channels: 3,
        background: "#222",
      },
    })
      .composite(vrstvy)
      .jpeg({ quality: 88 })
      .toFile(f);
    await zavri();
    console.log(`→ ${f}`);
    return;
  }

  // ---------- video ----------
  const cesta = (s: string) => path.join(ROOT, OUT, s);
  await R.renderMedia({
    ...spolecne,
    codec: "h264",
    crf: v.cislo("crf", 18),
    scale: v.cislo("scale", 1),
    muted: true,
    imageFormat: "jpeg",
    jpegQuality: 92,
    outputLocation: cesta("obraz.mp4"),
  });
  await R.renderMedia({
    ...spolecne,
    codec: "wav",
    outputLocation: cesta("zvuk.wav"),
  });
  await zavri();
  const w = nactiWav(cesta("zvuk.wav"));
  // až tady: modul má await na nejvyšší úrovni, staticky ho tsx nenačte
  const { opravLupnuti } = await import("./oprav-lupnuti.mjs");
  opravLupnuti(w, fps);
  ulozWav(w, cesta("zvuk.wav"));
  const limit = limitZvuku();
  const m = zmer(w, limit.digitalniTichoS);
  const g = zisk(m, limit);
  ffmpeg(
    ...[
      "-i",
      cesta("obraz.mp4"),
      "-i",
      cesta("zvuk.wav"),
      "-map",
      "0:v",
      "-map",
      "1:a",
    ],
    ...[
      "-c:v",
      "copy",
      "-af",
      `volume=${g.toFixed(2)}dB`,
      "-c:a",
      "aac",
      "-b:a",
      "192k",
    ],
    ...["-shortest", "-movflags", "+faststart", cesta("upoutavka.mp4")],
  );
  for (const f of ["obraz.mp4", "zvuk.wav"])
    fs.rmSync(cesta(f), { force: true });
  console.log(
    m.lufs === -Infinity
      ? "Zvuk: žádný."
      : `Zvuk: ${des(m.lufs + g)} LUFS po úpravě o ${des(g)} dB. Poslechni si ho, měření nestačí.`,
  );
  // první snímek bývá i náhledem videa v telefonu: tma = nikdo na něj neťukne
  const nahled = cesta("prvni-snimek.jpg");
  ffmpeg("-i", cesta("upoutavka.mp4"), "-frames:v", "1", "-q:v", "2", nahled);
  const { channels } = await sharp(nahled).stats();
  const jas = channels.reduce((a, c) => a + c.mean, 0) / channels.length;
  const kontrast = channels.reduce((a, c) => a + c.stdev, 0) / channels.length;
  if (jas < 22 || kontrast < 14)
    console.log(
      `! První snímek je skoro prázdný (jas ${des(jas, 0)} z 255). Začni o chvíli později.`,
    );
  console.log(`→ ${cesta("upoutavka.mp4")}`);
};

hlavni().then(
  () => process.exit(0),
  (e: Error) => konec(`✖ ${e.message}`),
);
