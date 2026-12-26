/**
 * Rychlý náhled jedné scény. Místo desítek snímků udělá jeden arch: to je nejlevnější způsob, jak scénu zkontrolovat.
 *
 *   npm run nahled -- 1                          arch celé scény po 1,5 s (scéna číslem, začátkem id, nebo celým id)
 *   npm run nahled -- 1 --kotvy                  snímek na každé kotvě a 0,5 s před ní a po ní
 *   npm run nahled -- 1 --every 90 --scale 0.25  hrubý první pohled
 *   npm run nahled -- 1 --frames 120,300 --full  jednotlivé snímky v plné velikosti
 *   npm run nahled -- 1 --frames 120 --vyrez 800,300,600,500   jen výřez v plném rozlišení (x, y, šířka, výška)
 *   npm run nahled -- 1 --video [--from 0 --to 300]            krátké němé video
 *   npm run nahled -- 1 --audio                  zvuk scény jako WAV
 *   další volby: --cols 6 (sloupce archu), --out slozka, --animatik (ukázat místo kresby animatik)
 *
 * Výstup je v out/nahledy/<scéna>/. Vstup obsahuje jen tuhle scénu, takže chyba v jiné nevadí.
 */
import fs from "node:fs";
import path from "node:path";
import {
  DOCASNE,
  ROOT,
  chromium,
  konec,
  najdiScenu,
  pockejNaMisto,
  priKonci,
  scenar,
  sestav,
  volby,
  volno,
  ztisReact,
} from "./spolecne.mjs";

ztisReact();
const v = volby({
  out: "text",
  animatik: "ano",
  from: [0, 1e6],
  to: [0, 1e6],
  full: "ano",
  vyrez: "text",
  scale: [0.1, 2],
  video: "ano",
  audio: "ano",
  frames: "text",
  kotvy: "ano",
  every: [1, 1e6],
  cols: [1, 20],
});
if (!v.pole[0]) konec("Napiš, kterou scénu: npm run nahled -- 1");
const script = scenar();
const scena = najdiScenu(script, v.pole[0]);
const out = path.resolve(v.text("out", path.join("out/nahledy", scena.id)));
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(DOCASNE, { recursive: true });

const soubor = path.join(ROOT, "src/scenes", `${scena.component}.tsx`);
const animatik = v.ma("animatik") || !fs.existsSync(soubor);
const komponenta = animatik ? "Placeholder" : scena.component;
if (animatik && !v.ma("animatik"))
  console.log(`Komponenta ${scena.component} ještě není, ukazuji animatik.`);

const entry = path.join(DOCASNE, `vstup-${process.pid}.tsx`);
fs.writeFileSync(
  entry,
  `import React from "react";
import { Composition, registerRoot } from "remotion";
import { makeAnchors } from "../src/lib/anchors";
import { getScene, script } from "../src/lib/data";
import { sceneSeconds } from "../src/lib/voice";
import { ${komponenta} as C } from "../src/scenes/${komponenta}";
const s = getScene(${JSON.stringify(scena.id)});
const d = Math.round(sceneSeconds(s.id) * script.fps);
const a = makeAnchors(s, d, script.fps);
const kotvy = s.anchors.map((k) => [k.name, a.at(k.name)]);
registerRoot(() => (
  <Composition id="s" component={C as React.FC<any>} fps={script.fps} width={script.width} height={script.height}
    durationInFrames={d} defaultProps={{ sceneId: s.id, durationInFrames: d, standalone: true, kotvy }} />
));
`,
);
let uvolni = () => {};
priKonci(() => {
  uvolni();
  try {
    fs.unlinkSync(entry);
  } catch {
    // vstup už je pryč
  }
});

// hlídání disku: pod 3 GB se nezačíná, pod 2,2 GB se přeruší
const MALO = (g) =>
  `Na disku zbývá jen ${g.toFixed(1)} GB. Uvolni místo (třeba staré výstupy v out/) a zkus to znovu.`;
if (volno() < 3) konec(MALO(volno()));
uvolni = await pockejNaMisto(() => (volno() > 15 ? 4 : volno() > 7 ? 2 : 1));
setInterval(() => {
  if (volno() < 2.2) konec(MALO(volno()));
}, 1000).unref();

const R = await import("@remotion/renderer");
const serveUrl = await sestav(entry, "nahled");
const chyby = new Set();
const base = {
  serveUrl,
  logLevel: "error",
  chromiumOptions: chromium,
  onBrowserLog: (l) => l.type === "error" && chyby.add(l.text.slice(0, 300)),
};
const browser = await R.openBrowser("chrome", {
  chromiumOptions: chromium,
  logLevel: "error",
});
base.puppeteerInstance = browser;
const comp = await R.selectComposition({ ...base, id: "s", inputProps: {} });
const { fps, durationInFrames: N } = comp;
const from = Math.max(0, Math.min(N - 1, v.cislo("from", 0)));
const to = Math.max(from, Math.min(N - 1, v.cislo("to", N - 1)));
const plne = v.ma("full") || v.ma("vyrez");
const scale = plne ? 1 : v.cislo("scale", 0.4);
const common = { ...base, composition: comp, inputProps: comp.props };
const vysledky = [];

if (v.ma("video")) {
  const f = path.join(out, "klip.mp4");
  await R.renderMedia({
    ...common,
    codec: "h264",
    outputLocation: f,
    frameRange: [from, to],
    scale,
    muted: true,
    concurrency: 2,
    crf: 22,
  });
  vysledky.push(f);
}
if (v.ma("audio")) {
  const f = path.join(out, "zvuk.wav");
  await R.renderMedia({
    ...common,
    codec: "wav",
    outputLocation: f,
    concurrency: 2,
  });
  vysledky.push(f);
}
if (!v.ma("video") && !v.ma("audio")) {
  const popis = new Map();
  let snimky = [];
  if (v.ma("frames")) snimky = v.text("frames").split(",").map(Number);
  else if (v.ma("kotvy")) {
    const p = Math.round(fps / 2);
    for (const [jmeno, f] of comp.props.kotvy)
      for (const [d, z] of [
        [-p, "−"],
        [0, ""],
        [p, "+"],
      ]) {
        const g = Math.max(0, Math.min(N - 1, f + d));
        if (!popis.has(g) || d === 0) popis.set(g, `${jmeno}${z}`);
        snimky.push(g);
      }
  } else {
    const e = Math.max(1, v.cislo("every", Math.round(fps * 1.5)));
    for (let f = from; f <= to; f += e) snimky.push(f);
  }
  if (snimky.some((f) => !Number.isInteger(f)))
    konec("Volba --frames chce čísla snímků oddělená čárkou.");
  snimky = [
    ...new Set(snimky.map((f) => Math.max(0, Math.min(N - 1, f)))),
  ].sort((a, b) => a - b);
  const cesty = snimky.map((f) =>
    path.join(
      plne ? out : DOCASNE,
      `${plne ? "snimek" : process.pid}-${String(f).padStart(5, "0")}.jpg`,
    ),
  );
  let k = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, snimky.length) }, async () => {
      while (k < snimky.length) {
        const i = k++;
        await R.renderStill({
          ...common,
          frame: snimky[i],
          output: cesty[i],
          scale,
          imageFormat: "jpeg",
          jpegQuality: 90,
        });
      }
    }),
  );
  const sharp = (await import("sharp")).default;
  if (v.ma("vyrez")) {
    const [left, top, width, height] = v.text("vyrez").split(",").map(Number);
    for (const c of cesty) {
      const f = c.replace(/\.jpg$/, "-vyrez.jpg");
      await sharp(c)
        .extract({ left, top, width, height })
        .jpeg({ quality: 92 })
        .toFile(f);
      fs.unlinkSync(c);
      vysledky.push(f);
    }
  } else if (plne) vysledky.push(...cesty);
  else {
    const f = path.join(out, v.ma("kotvy") ? "arch-kotvy.jpg" : "arch.jpg");
    const cols = Math.min(v.cislo("cols", 6), snimky.length);
    const w = Math.round(comp.width * scale);
    const h = Math.round(comp.height * scale);
    const L = 26;
    const G = 4;
    const esc = (t) =>
      t.replace(
        /[&<>]/g,
        (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[z],
      );
    const kde = (i) => ({
      left: G + (i % cols) * (w + G),
      top: G + Math.floor(i / cols) * (h + L + G),
    });
    const vrstvy = [];
    snimky.forEach((f0, i) => {
      const p = kde(i);
      const t = `${(f0 / fps).toFixed(1)} s · ${f0}${popis.has(f0) ? ` · ${popis.get(f0)}` : ""}`;
      vrstvy.push({ input: cesty[i], ...p });
      vrstvy.push({
        input: Buffer.from(
          `<svg width="${w}" height="${L}"><text x="6" y="19" font-family="Arial, Helvetica, sans-serif" font-size="17" fill="#eee">${esc(t)}</text></svg>`,
        ),
        left: p.left,
        top: p.top + h,
      });
    });
    await sharp({
      create: {
        width: G + cols * (w + G),
        height: G + Math.ceil(snimky.length / cols) * (h + L + G),
        channels: 3,
        background: "#222",
      },
    })
      .composite(vrstvy)
      .jpeg({ quality: 88 })
      .toFile(f);
    for (const c of cesty) fs.unlinkSync(c);
    vysledky.push(f);
  }
}
await browser.close({ silent: true });
console.log(`${scena.id}: ${N} snímků (${(N / fps).toFixed(1)} s)`);
for (const f of vysledky) console.log(`→ ${f}`);
if (chyby.size) {
  console.log(`CHYBY V KONZOLI:\n${[...chyby].slice(0, 5).join("\n")}`);
  process.exit(2);
}
process.exit(0);
