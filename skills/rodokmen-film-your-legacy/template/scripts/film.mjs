/**
 * Celý film do out/film/film.mp4.
 *
 *   npm run film                     plná kvalita
 *   npm run film -- --scale 0.5      rychlá verze na zhlédnutí
 *   npm run film -- --scenes 1,3     předělá jen tyhle scény a film znovu spojí
 *   npm run film -- --pokracovat     po pádu dodělá jen chybějící kusy
 *   npm run film -- --jen-zvuk       nový zvuk, obraz zůstane
 *   další volby: --jobs 1 (šetrně, když počítač nestíhá), --gpu (kódovat grafickou kartou), --crf 18, --out slozka
 *
 * Obraz se dělá po kusech asi 20 s, zvuk každé scény zvlášť. Pak se spojí, opraví lupnutí a srovná hlasitost.
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { limitZvuku, zisk, zmer } from "./mereni-zvuku.mjs";
import { opravLupnuti } from "./oprav-lupnuti.mjs";
import {
  ROOT,
  chromium,
  ffmpeg,
  konec,
  najdiScenu,
  priKonci,
  scenar,
  sestav,
  volby,
  volno,
  ztisReact,
} from "./spolecne.mjs";
import { nactiWav, ulozWav } from "./wav.mjs";

ztisReact();
priKonci(() => {});
const v = volby({
  scenes: "text",
  out: "text",
  scale: [0.1, 2],
  crf: [1, 51],
  "jen-zvuk": "ano",
  pokracovat: "ano",
  jobs: [1, 32],
  gpu: "ano",
});
const script = scenar();
const vsechny = script.scenes.map((s) => s.id);
if (!vsechny.length) konec("Ve scénáři není žádná scéna.");
// soukromí: bez zelené se nerenderuje. Bez film.config.json není rodokmen připojený a není co porovnat (ukázka).
if (fs.existsSync(path.join(ROOT, "film.config.json"))) {
  const k = spawnSync(
    process.execPath,
    [path.join(ROOT, "node_modules/tsx/dist/cli.mjs"), "scripts/soukromi.ts"],
    { cwd: ROOT, stdio: "inherit" },
  );
  if (k.status !== 0)
    konec(
      "Film se nedělá, dokud kontrola soukromí neprojde (npm run soukromi).",
    );
} else
  console.log(
    "film.config.json chybí: ukázkový film, soukromí se nekontroluje.",
  );
const chci = v.ma("scenes")
  ? v
      .text("scenes")
      .split(",")
      .map((x) => najdiScenu(script, x).id)
  : vsechny;
const out = path.resolve(v.text("out", "out/film"));
const kusy = path.join(out, "kusy");
fs.mkdirSync(kusy, { recursive: true });
const scale = v.cislo("scale", 1);
const crf = v.cislo("crf", 18);
const jenZvuk = v.ma("jen-zvuk");
if (volno() < 5)
  konec(
    `Na disku zbývá jen ${volno().toFixed(1)} GB, film potřebuje aspoň 5 GB.`,
  );

const t0 = Date.now();
const min = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`;
const kus = (id, k) => path.join(kusy, `${id}-${k}.mp4`);
const zvuk = (id) => path.join(kusy, `${id}.wav`);
/** ffmpeg chce v seznamu lomítka a zdvojené apostrofy */
const seznam = (soubor, cesty) =>
  fs.writeFileSync(
    soubor,
    cesty
      .map(
        (c) =>
          `file '${path.resolve(c).replaceAll("\\", "/").replaceAll("'", "'\\''")}'`,
      )
      .join("\n") + "\n",
  );

const R = await import("@remotion/renderer");
const serveUrl = await sestav(path.join(ROOT, "src/index.ts"), "film");
const chyby = new Set();
const base = {
  serveUrl,
  logLevel: "error",
  chromiumOptions: chromium,
  timeoutInMilliseconds: 120000,
  onBrowserLog: (l) => l.type === "error" && chyby.add(l.text.slice(0, 200)),
};
const comps = await R.getCompositions(serveUrl, { ...base, inputProps: {} });
const popisy = Object.fromEntries(
  vsechny.map((id) => {
    const c = comps.find((x) => x.id === id);
    const n = Math.max(1, Math.round(c.durationInFrames / (20 * c.fps)));
    return [id, { c, n }];
  }),
);

// nastavení obrazu: kusy z jiné velikosti nejde spojit dohromady, proto si ho pamatujeme
const nastaveni = crypto
  .createHash("sha1")
  .update(JSON.stringify([scale, script.fps, script.width, script.height]))
  .digest("hex")
  .slice(0, 8);
const pamet = path.join(out, "nastaveni.txt");
const drive = fs.existsSync(pamet) ? fs.readFileSync(pamet, "utf8") : null;
if (drive && drive !== nastaveni && !jenZvuk && chci.length < vsechny.length)
  konec(
    "Ostatní scény jsou udělané v jiné velikosti. Spusť celý film, nebo zvol jinou složku (--out).",
  );
if (!jenZvuk) fs.writeFileSync(pamet, nastaveni);

const prace = [];
for (const id of chci) {
  const { c, n } = popisy[id];
  if (!jenZvuk)
    for (let k = 0; k < n; k++)
      prace.push({
        c,
        f: kus(id, k),
        r: [
          Math.floor((k * c.durationInFrames) / n),
          Math.floor(((k + 1) * c.durationInFrames) / n) - 1,
        ],
      });
  prace.push({ c, f: zvuk(id), wav: true });
}
const fronta =
  v.ma("pokracovat") && drive === nastaveni
    ? prace.filter((j) => !fs.existsSync(j.f))
    : prace;
const jobs = v.cislo(
  "jobs",
  Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4))),
);
console.log(`Kusů: ${fronta.length}, souběžně: ${jobs}`);
let hotovo = 0;
const celkem = fronta.length;
const delej = async () => {
  while (fronta.length) {
    const j = fronta.shift();
    // hotový kus dostane správné jméno až na konci, takže po pádu nezůstane napůl
    const cil = j.f.replace(/\.(mp4|wav)$/, ".cast.$1");
    for (let pokus = 1; ; pokus++) {
      try {
        await R.renderMedia({
          ...base,
          composition: j.c,
          inputProps: j.c.props,
          outputLocation: cil,
          concurrency: j.wav ? 2 : 3,
          ...(j.wav
            ? { codec: "wav" }
            : {
                codec: "h264",
                muted: true,
                frameRange: j.r,
                scale,
                imageFormat: "jpeg",
                jpegQuality: 92,
                ...(v.ma("gpu")
                  ? { hardwareAcceleration: "if-possible", videoBitrate: "14M" }
                  : { crf }),
              }),
        });
        fs.renameSync(cil, j.f);
        break;
      } catch (e) {
        console.log(
          `Kus ${path.basename(j.f)}, pokus ${pokus}: ${String(e).slice(0, 300)}`,
        );
        if (pokus === 3)
          konec(
            "Třikrát se to nepovedlo. Zavři jiné programy a spusť: npm run film -- --pokracovat --jobs 1",
          );
      }
    }
    hotovo++;
    console.log(`${hotovo}/${celkem} ${path.basename(j.f)}, ${min()}`);
  }
};
await Promise.all(Array.from({ length: jobs }, delej));
if (chyby.size)
  console.log(`CHYBY V KONZOLI:\n${[...chyby].slice(0, 8).join("\n")}`);

const chybi = vsechny.filter(
  (id) =>
    !fs.existsSync(zvuk(id)) ||
    Array.from({ length: popisy[id].n }).some(
      (_, k) => !fs.existsSync(kus(id, k)),
    ),
);
if (chybi.length) {
  console.log(`Film zatím nespojen, chybí: ${chybi.join(", ")}`);
  process.exit(0);
}

const listO = path.join(out, "obraz.txt");
const listZ = path.join(out, "zvuk.txt");
const wav = path.join(out, "zvuk.wav");
seznam(
  listO,
  vsechny.flatMap((id) =>
    Array.from({ length: popisy[id].n }, (_, k) => kus(id, k)),
  ),
);
seznam(listZ, vsechny.map(zvuk));
ffmpeg("-f", "concat", "-safe", "0", "-i", listZ, "-c", "copy", wav);
const w = nactiWav(wav);
const l = opravLupnuti(w, script.fps);
ulozWav(w, wav);
const limit = limitZvuku();
const m = zmer(w, limit.digitalniTichoS);
const g = zisk(m, limit);
console.log(
  m.lufs === -Infinity
    ? "Zvuk: film je zatím němý."
    : `Zvuk: opravená lupnutí ${l.opraveno.length}, hlasitost ${m.lufs.toFixed(1)} LUFS, úprava ${g.toFixed(1)} dB`,
);
const film = path.join(out, "film.mp4");
ffmpeg(
  "-f",
  "concat",
  "-safe",
  "0",
  "-i",
  listO,
  "-i",
  wav,
  "-map",
  "0:v",
  "-map",
  "1:a",
  "-c:v",
  "copy",
  "-af",
  `volume=${g.toFixed(2)}dB`,
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-movflags",
  "+faststart",
  film,
);
// začátky scén pro npm run skoky
let od = 0;
fs.writeFileSync(
  path.join(out, "sceny.json"),
  JSON.stringify(
    vsechny.map((id) => {
      const s = { id, od: od / script.fps };
      od += popisy[id].c.durationInFrames;
      return s;
    }),
    null,
    2,
  ),
);
console.log(`HOTOVO za ${min()}\n→ ${film}`);
process.exit(0);
