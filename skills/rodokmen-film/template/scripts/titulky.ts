/**
 * Titulky k hotovému filmu.
 *
 *   npm run titulky                          out/titulky/film.cs.srt a .vtt + verze pro nedoslýchavé s popisy zvuků
 *   npm run titulky -- --navrh               založí data/titulky.json, kam se píší popisy zvuků
 *   npm run titulky -- --vpalit [video]      video s titulky v obraze (výchozí out/film/film.mp4)
 *   npm run titulky -- --vpalit --ukazka 20  jen prvních 20 vteřin, na zkoušku
 *   další volby: --bez-zvuku (vpálit jen řeč), --scale 0.5
 *
 * Nejdřív proběhne kontrola soukromí nad textem titulků, popisy zvuků a jmény mluvčích. Při nálezu nevznikne nic.
 * Časy jsou ze skutečné nahrávky (data/voice.json). Bez hlasu je to jen odhad a skript to řekne.
 */
import "./over-data";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { makeAnchors } from "../src/lib/anchors";
import { captionTime } from "../src/lib/captions";
import { script } from "../src/lib/data";
import { musicMix } from "../src/lib/mix";
import { narrationWords } from "../src/lib/narration";
import { sceneSfx } from "../src/lib/sfx";
import { sceneSeconds, showCaptions } from "../src/lib/voice";
import {
  sPopisyZvuku,
  srt,
  titulkyReci,
  vtt,
  type Slovo,
  type Titulek,
  type Zvuk,
} from "../src/vystupy/titulky";
import { ROOT, cas, ffmpeg, konec, priKonci, volby } from "./spolecne.mjs";
import { dvojiTitulky, vadyTitulku } from "./titulky-kontrola";
import { nactiJson, otevri, overSoukromi, ulozNavrh } from "./titulky-spolecne";

/** data/titulky.json: jak zvuk popsat divákovi. Prázdný text = zvuk není pro příběh důležitý, vynechá se. */
type Popisy = {
  /** klíč ze `sounds` ve scénáři → „údery kladiva“ */
  zvuky: Record<string, string>;
  /** soubor hudby → „hudba: klidný klavír“ */
  hudba: Record<string, string>;
  /** id scény → kdo mluví; vyplň, jen když se vypravěči střídají */
  mluvci?: Record<string, string>;
};
const SOUBOR = "data/titulky.json";
const { fps } = script;
const jazyk = script.jazyk ?? "cs";

const pouziteZvuky = () => [
  ...new Set(
    script.scenes.flatMap((s) => [
      ...(s.audio?.ambience ?? []).map((x) => x.sound),
      ...sceneSfx(s).map((x) => x.sound),
    ]),
  ),
];
const pouzitaHudba = () => [
  ...new Set(script.scenes.flatMap((s) => (s.music ?? []).map((m) => m.file))),
];

const hlavni = async () => {
  const v = volby({
    navrh: "ano",
    vpalit: "text?",
    ukazka: [1, 36000],
    "bez-zvuku": "ano",
    scale: [0.1, 2],
  });
  if (v.ma("navrh")) {
    ulozNavrh(SOUBOR, {
      zvuky: Object.fromEntries(pouziteZvuky().map((k) => [k, ""])),
      hudba: Object.fromEntries(pouzitaHudba().map((k) => [k, ""])),
      mluvci: {},
    } satisfies Popisy);
    console.log(
      "Ke každému zvuku napiš, co divák slyší a co to pro příběh znamená („údery kladiva“). Technický popis ze scénáře nestačí.",
    );
    return;
  }
  const popisy = nactiJson<Popisy>(SOUBOR);
  const out = path.join(ROOT, "out/titulky");
  fs.mkdirSync(out, { recursive: true });
  // minulé titulky pryč hned: starý text by zastavil kontrolu soukromí, i když je ve scénáři dávno opravený
  for (const f of fs.readdirSync(out))
    if (/^film\..*\.(srt|vtt)$|^texty\.txt$/.test(f))
      fs.rmSync(path.join(out, f));
  const mluvci = popisy?.mluvci ?? {};
  overSoukromi("out/titulky", [
    ...script.scenes.map((s) =>
      [mluvci[s.id], s.narrationText].filter(Boolean).join(": "),
    ),
    ...Object.values(popisy?.zvuky ?? {}),
    ...Object.values(popisy?.hudba ?? {}),
  ]);

  const rec: Titulek[] = [];
  const zvuky: Zvuk[] = [];
  const jmena: { from: number; to: number }[] = [];
  const nepopsane = new Set<string>();
  const bezNahravky = new Set<string>();
  const odhad: string[] = [];
  let snimek = 0;
  let mluvil = "";
  for (const s of script.scenes) {
    const n = Math.round(sceneSeconds(s.id) * fps);
    const od = snimek / fps;
    snimek += n;
    const a = makeAnchors(s, n, fps);
    const r = narrationWords(s, a);
    if (r.words.length && r.odhad) odhad.push(s.id);
    const slova: Slovo[] = r.words.map((w) => ({
      word: w.word,
      start: od + w.start,
      end: od + w.end,
    }));
    const kdo = popisy?.mluvci?.[s.id] ?? "";
    if (kdo && kdo !== mluvil && slova.length)
      slova[0] = {
        ...slova[0],
        word: `${kdo.toUpperCase()}: ${slova[0].word}`,
      };
    if (kdo) mluvil = kdo;
    rec.push(...titulkyReci(slova, jazyk));
    for (const c of s.props.captions ?? []) {
      const t = captionTime(c, a);
      jmena.push({ from: od + t.from / fps, to: od + t.to / fps });
    }
    const pridej = (
      klic: string,
      text: string | undefined,
      from: number,
      to: number,
    ) => {
      if (text === undefined) nepopsane.add(klic);
      else if (text && to > from)
        zvuky.push({ text, from: od + from, to: od + to });
    };
    for (const { sound } of [...(s.audio?.ambience ?? []), ...sceneSfx(s)])
      if (popisy?.zvuky[sound] && !script.sounds[sound]?.file)
        bezNahravky.add(sound);
    for (const x of s.audio?.ambience ?? [])
      if (script.sounds[x.sound]?.file)
        pridej(
          x.sound,
          popisy?.zvuky[x.sound],
          a.at(x.from) / fps,
          a.at(x.to) / fps,
        );
    for (const x of sceneSfx(s))
      if (script.sounds[x.sound]?.file) {
        const t = a.after(x.at, x.offsetSeconds ?? 0) / fps;
        pridej(
          x.sound,
          popisy?.zvuky[x.sound],
          t,
          t + Math.min(1.5, x.seconds ?? 1.5),
        );
      }
    for (const m of s.music ?? []) {
      const { from, len } = musicMix(s, m);
      if (!m.continues)
        pridej(m.file, popisy?.hudba[m.file], from / fps, (from + len) / fps);
    }
  }
  if (!rec.length) konec("Ve filmu není žádné vyprávění, není co titulkovat.");
  const { titulky: sZvuky, vynechane } = sPopisyZvuku(rec, zvuky);
  // co by padlo přes jméno osoby dole, jde výš
  for (const t of [...rec, ...sZvuky])
    if (jmena.some((j) => j.from < t.to && j.to > t.from)) t.nahore = true;

  const uloz = (jmeno: string, t: Titulek[]) => {
    fs.writeFileSync(path.join(out, `${jmeno}.srt`), srt(t));
    fs.writeFileSync(path.join(out, `${jmeno}.vtt`), vtt(t, jazyk));
    console.log(`→ out/titulky/${jmeno}.srt a .vtt (${t.length} titulků)`);
  };
  uloz(`film.${jazyk}`, rec);
  if (popisy) uloz(`film.${jazyk}.nedoslychavi`, sZvuky);
  else
    console.log(
      "! Verze pro nedoslýchavé nevznikla: chybí data/titulky.json s popisy zvuků. Založ ho: npm run titulky -- --navrh",
    );
  if (popisy)
    for (const k of nepopsane)
      console.log(`! zvuk „${k}“ nemá popis v ${SOUBOR}`);
  if (bezNahravky.size)
    console.log(
      `! Popis mají, ale ve filmu nezazní, protože chybí nahrávka (v titulcích nejsou): ${[...bezNahravky].join(", ")}`,
    );
  for (const z of vynechane)
    console.log(`! ${cas(z.from)} „${z.text}“ se vedle řeči nevejde, chybí`);
  for (const x of vadyTitulku(popisy ? sZvuky : rec)) console.log(`! ${x}`);
  if (odhad.length)
    console.log(
      `! BEZ HLASU: časy těchto scén jsou jen odhad, titulky po namluvení vyrob znovu: ${odhad.join(", ")}`,
    );

  if (!v.ma("vpalit")) return;
  const zadane = v.text("vpalit", "true");
  const video = path.resolve(zadane === "true" ? "out/film/film.mp4" : zadane);
  if (!fs.existsSync(video))
    konec(`Video ${video} neexistuje. Nejdřív npm run film.`);
  const dvoji = dvojiTitulky(script.scenes, showCaptions);
  if (dvoji) konec(`✖ ${dvoji}`);
  if (
    fs.statSync(video).mtimeMs <
    fs.statSync(path.join(ROOT, "data/script.json")).mtimeMs
  )
    console.log(
      "! Video je starší než scénář. Podívej se, jestli titulky sedí a jestli film nemá vlastní; jinak nejdřív npm run film.",
    );
  await vpal(
    video,
    v.ma("bez-zvuku") || !popisy ? rec : sZvuky,
    v.cislo("ukazka", 0),
    v.cislo("scale", 1),
    path.join(out, `film-s-titulky.${jazyk}.mp4`),
  );
};

/** Překreslí hotové video s titulky; zvuk se jen zkopíruje. */
const vpal = async (
  video: string,
  titulky: Titulek[],
  ukazka: number,
  scale: number,
  cil: string,
) => {
  const { R, base, zavri } = await otevri();
  // prohlížeč čte video přes malý místní server; poslouchá jen v tomhle počítači
  const velikost = fs.statSync(video).size;
  const server = http.createServer((q, a) => {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? "");
    const od = m ? Number(m[1]) : 0;
    const po = m?.[2] ? Math.min(Number(m[2]), velikost - 1) : velikost - 1;
    a.writeHead(m ? 206 : 200, {
      "content-type": "video/mp4",
      "accept-ranges": "bytes",
      "content-length": po - od + 1,
      ...(m ? { "content-range": `bytes ${od}-${po}/${velikost}` } : {}),
    });
    if (q.method === "HEAD") a.end();
    else fs.createReadStream(video, { start: od, end: po }).pipe(a);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as { port: number }).port;
  const delka = (await R.getVideoMetadata(video)).durationInSeconds!;
  const inputProps = {
    video: `http://127.0.0.1:${port}/film.mp4`,
    titulky,
    snimku: Math.round(Math.min(delka, ukazka || delka) * fps),
  };
  const nemy = cil.replace(/\.mp4$/, ".nemy.mp4");
  priKonci(() => fs.rmSync(nemy, { force: true }));
  const composition = await R.selectComposition({
    ...base,
    id: "titulky",
    inputProps,
  });
  await R.renderMedia({
    ...base,
    composition,
    inputProps,
    codec: "h264",
    crf: 18,
    scale,
    muted: true,
    imageFormat: "jpeg",
    jpegQuality: 92,
    outputLocation: nemy,
  });
  ffmpeg(
    ...["-i", nemy, "-i", video, "-map", "0:v", "-map", "1:a?", "-c", "copy"],
    ...["-shortest", "-movflags", "+faststart", cil],
  );
  await zavri();
  server.closeAllConnections();
  server.close();
  console.log(`→ ${cil}`);
};

hlavni().then(
  () => process.exit(0),
  (e: Error) => konec(`✖ ${e.message}`),
);
