/**
 * Knížka z filmu: tiskové PDF z obrázků scén a textů. Tiskne ji prohlížeč, který už má Remotion, nic se neinstaluje.
 *
 *   npm run knizka -- --navrh      založí data/knizka.json z filmu; texty se pak upraví ke čtení
 *   npm run knizka                 out/knizka/knizka.pdf
 *   npm run knizka -- --jen-text   obrázky nechá z minula, předělá jen sazbu (rychlé)
 *   npm run knizka -- --scale 1    malé obrázky na zkoušku (výchozí 2 = tisk)
 *
 * Písma se načítají z Google Fonts jako u filmu, takže je potřeba internet.
 */
import "./over-data";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { makeAnchors } from "../src/lib/anchors";
import { getScene, script, videoData } from "../src/lib/data";
import { jeScena } from "../src/vystupy/casy";
import { snimku } from "../src/vystupy/scenaBezTextu";
import {
  FORMATY,
  dpi,
  poskladej,
  sazba,
  vadyKnizky,
  type Knizka,
  type ObrazekKnizky,
} from "./knizka-sazba";
import { ROOT, konec, volby } from "./spolecne.mjs";
import { nactiJson, otevri, overSoukromi, ulozNavrh } from "./titulky-spolecne";

const SOUBOR = "data/knizka.json";
const OUT = path.join(ROOT, "out/knizka");

/** Co z prohlížeče Remotionu potřebujeme navíc; jeho verze je v package.json zamčená. */
type Prohlizec = {
  newPage: (o: Record<string, unknown>) => Promise<{
    goto: (o: { url: string; timeout: number }) => Promise<unknown>;
    _client: () => {
      send: (m: string, p: object) => Promise<{ value: { data: string } }>;
    };
  }>;
};

const navrh = (): Knizka => {
  const lide = new Map<string, string>();
  for (const s of script.scenes)
    for (const c of s.props.captions ?? [])
      if (!lide.has(c.title)) lide.set(c.title, c.sub);
  return {
    nazev: videoData.meta.title || "",
    podtitul: videoData.meta.subtitle || "",
    format: "a4",
    spadavkaMm: 0,
    uvod: "",
    kapitoly: script.scenes
      .filter((s) => s.narrationText)
      .map((s) => ({
        scena: s.id,
        nadpis: s.title ?? s.id,
        text: s.narrationText,
        obrazky: [
          {
            kotva: s.anchors[Math.floor(s.anchors.length / 2)]?.name,
            s: 0,
            popisek: "",
          },
        ],
        prameny: [s.props.record, ...(s.props.records ?? [])].flatMap((k) =>
          k && videoData.recordImages[k]
            ? [videoData.recordImages[k].caption]
            : [],
        ),
      })),
    lide: [...lide].map(([jmeno, popis]) => ({ jmeno, popis })),
    tiraz: [],
    jazyk: script.jazyk ?? "cs",
  };
};

const snimekObrazku = (scena: string, o: ObrazekKnizky) => {
  const n = snimku(scena);
  const s = getScene(scena);
  let f = 0;
  if (o.kotva) {
    if (!s.anchors.some((k) => k.name === o.kotva))
      konec(`✖ ${scena}: kotva „${o.kotva}“ ve scéně není`);
    f = makeAnchors(s, n, script.fps).at(o.kotva);
  }
  return Math.max(0, Math.min(n - 1, f + Math.round((o.s ?? 0) * script.fps)));
};

const hlavni = async () => {
  const v = volby({ navrh: "ano", "jen-text": "ano", scale: [0.1, 4] });
  if (v.ma("navrh")) {
    ulozNavrh(SOUBOR, navrh());
    console.log(
      "Texty jsou zatím mluvené vyprávění. Uprav je ke čtení, doplň prameny, popisky a tiráž (reference/knizka.md ve skillu).",
    );
    return;
  }
  const k = nactiJson<Knizka>(SOUBOR);
  if (!k)
    return konec(`✖ ${SOUBOR} chybí. Založ ho: npm run knizka -- --navrh`);
  const { chyby, varovani } = vadyKnizky(k);
  for (const x of k.kapitoly ?? [])
    if (!jeScena(x.scena))
      chyby.push(`${x.nadpis}: scéna ${x.scena} ve filmu není`);
  for (const x of varovani) console.log(`! ${x}`);
  for (const x of chyby) console.error(`CHYBA: ${x}`);
  if (chyby.length) process.exit(1);
  overSoukromi("out/knizka", [
    ...[k.nazev, k.podtitul ?? "", k.uvod, ...k.tiraz],
    ...k.lide.flatMap((o) => [`${o.jmeno}, ${o.popis}`]),
    ...k.kapitoly.flatMap((x) => [
      x.nadpis,
      x.text,
      ...x.prameny,
      ...x.obrazky.map((o) => o.popisek ?? ""),
    ]),
  ]);

  // ---------- obrázky ----------
  fs.mkdirSync(OUT, { recursive: true });
  const obrazky = k.kapitoly.map((x, i) =>
    x.obrazky.map((_, j) => path.join(OUT, `obraz-${i + 1}-${j + 1}.jpg`)),
  );
  const scale = v.cislo("scale", 2);
  const { R, base, zavri } = await otevri();
  if (!v.ma("jen-text") || obrazky.flat().some((f) => !fs.existsSync(f)))
    for (const [i, x] of k.kapitoly.entries()) {
      const composition = await R.selectComposition({
        ...base,
        id: `obraz-${x.scena}`,
        inputProps: {},
      });
      for (const [j, o] of x.obrazky.entries())
        await R.renderStill({
          ...base,
          composition,
          frame: snimekObrazku(x.scena, o),
          output: obrazky[i][j],
          scale,
          imageFormat: "jpeg",
          jpegQuality: 93,
        });
      console.log(`obrázky ${i + 1}/${k.kapitoly.length}`);
    }

  // ---------- PDF ----------
  const html = path.join(OUT, "knizka.html");
  const pdf = path.join(OUT, "knizka.pdf");
  // Prohlížeč Remotionu neumí tisk z příkazové řádky, umí ho jen přes ladicí rozhraní (Page.printToPDF).
  const okno = await (base.puppeteerInstance as unknown as Prohlizec).newPage({
    context: () => null,
    logLevel: "error",
    indent: false,
    pageIndex: 0,
    onBrowserLog: null,
    onLog: () => {},
  });
  const cdp = okno._client();
  const url = obrazky.map((x) => x.map((f) => pathToFileURL(f).href));
  const { oddily, stranka: obal } = sazba(k, url);
  const tisk = async (obsah: string) => {
    fs.writeFileSync(html, obal(obsah));
    await okno.goto({ url: pathToFileURL(html).href, timeout: 60000 });
    // písma a obrázky musí být načtené dřív, než se tiskne
    await cdp.send("Runtime.evaluate", {
      expression:
        "Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]).then(() => 1)",
      awaitPromise: true,
    });
    const { value } = await cdp.send("Page.printToPDF", {
      preferCSSPageSize: true,
      printBackground: true,
    });
    const data = Buffer.from(value.data, "base64");
    fs.writeFileSync(pdf, data);
    const vnitrek = data.toString("latin1");
    return {
      stran: (vnitrek.match(/\/Type\s*\/Page\b/g) ?? []).length,
      pisma: [/EB-?Garamond/, /Cormorant/]
        .filter((x) => !x.test(vnitrek))
        .map((x) => x.source),
    };
  };
  // kolik stran má který oddíl, se změří tiskem každého zvlášť
  const stran: number[] = [];
  for (const o of oddily) stran.push((await tisk(o.html)).stran);
  const celek = poskladej(oddily, stran);
  const r = await tisk(celek.html);
  await zavri();
  if (r.pisma.length)
    konec(
      `✖ V PDF chybí písmo ${r.pisma.join(", ")}: nejspíš nejde internet. Knížku netiskni, háčky by byly z jiného písma.`,
    );
  const F = FORMATY[k.format];
  const hustota = dpi(k, script.width * scale);
  console.log(
    `${r.stran} stran, ${F.w} × ${F.h} mm${k.spadavkaMm ? ` + přesah ${k.spadavkaMm} mm` : ""}, obrázky ${hustota} dpi${hustota < 250 ? " (na tisk málo, vynech --scale)" : ""}`,
  );
  if (r.stran !== celek.stran)
    console.log(
      `! Čekal jsem ${celek.stran} stran, vyšlo ${r.stran}. Zkontroluj, že obrázky jsou vlevo a text naproti.`,
    );
  console.log(`→ ${pdf}`);
};

hlavni().then(
  () => process.exit(0),
  (e: Error) => konec(`✖ ${e.message}`),
);
