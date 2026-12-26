/**
 * Kontrola filmu bez renderu: npm run check  (volba --prisne: selže i na upozornění)
 *
 * CHYBA = v renderu to spadne nebo bude ve filmu vidět a slyšet. Upozornění = podívej se na to a rozhodni.
 * Limity jsou v data/limity.json. Kontrola neposuzuje, jestli film dobře vypadá a zní: to dělá porota a člověk.
 */
import "./over-data";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeAnchors, type Anchors } from "../src/lib/anchors";
import { captionTime } from "../src/lib/captions";
import { VERZE_FORMATU, script, videoData, type Scene } from "../src/lib/data";
import { limits } from "../src/lib/limits";
import { musicMix } from "../src/lib/mix";
import { sceneSfx, udery } from "../src/lib/sfx";
import { JAZYKY } from "../src/texty";
import voiceJson from "../data/voice.json";
import {
  sceneSeconds,
  voiceConfig,
  voiceFor,
  wordIndex,
} from "../src/lib/voice";
import { pocet } from "./cestina";
import { rozeberText, uvnitrVety } from "./hlas-casy.mjs";
import { rozeberVolby } from "./volby.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chyba } = rozeberVolby({ prisne: "ano" }, process.argv.slice(2));
if (chyba) {
  console.error(`✖ ${chyba}`);
  process.exit(1);
}
const chyby: string[] = [];
const varovani: string[] = [];
const { fps } = script;
const sec = (f: number) => (f / fps).toFixed(1).replace(".", ",");
const num = (n: number, d = 1) => n.toFixed(d).replace(".", ",");

const verejny = (src: string, kde: string) => {
  if (!fs.existsSync(path.join(ROOT, "public", src)))
    chyby.push(`${kde}: chybí soubor public/${src}`);
};

// ---------- tvar scénáře ----------
if (script.verzeFormatu !== VERZE_FORMATU) {
  console.error(
    `Scénář má verzi formátu ${script.verzeFormatu ?? "(žádnou)"}, šablona umí ${VERZE_FORMATU}. Nejdřív scénář převeď.`,
  );
  process.exit(1);
}
// bez těchto polí by další kontroly spadly na nesrozumitelné chybě programu
const TVAR: [keyof Scene, (x: unknown) => boolean, string][] = [
  ["id", (x) => typeof x === "string" && x !== "", "text"],
  ["component", (x) => typeof x === "string" && x !== "", "název komponenty"],
  [
    "narrationText",
    (x) => typeof x === "string",
    'text; scéna beze slov má ""',
  ],
  ["anchors", Array.isArray, "seznam kotev, třeba prázdný []"],
  [
    "props",
    (x) => typeof x === "object" && x !== null && !Array.isArray(x),
    "objekt, třeba prázdný {}",
  ],
];
const chybiPole = script.scenes.flatMap((s, i) =>
  TVAR.filter(([pole, ok]) => !ok(s[pole])).map(
    ([pole, , ma]) =>
      `${s.id || `${i + 1}. scéna`}: v data/script.json chybí nebo má špatný tvar „${pole}“ (má to být ${ma})`,
  ),
);
if (chybiPole.length) {
  for (const x of chybiPole) console.error(`CHYBA: ${x}`);
  console.error(
    "\nNEPROŠLO: oprav scénář, zbytek se bez toho zkontrolovat nedá.",
  );
  process.exit(1);
}
const duplicity = (co: string[], popis: string) => {
  const d = [...new Set(co.filter((x, i) => co.indexOf(x) !== i))];
  if (d.length) chyby.push(`${popis}: ${d.join(", ")} je tu dvakrát`);
};
duplicity(
  script.scenes.map((s) => s.id),
  "scény",
);
if (!script.scenes.length) varovani.push("Ve scénáři zatím není žádná scéna.");

if (script.jazyk && !JAZYKY[script.jazyk])
  chyby.push(
    `jazyk „${script.jazyk}“ nemá texty v src/texty.ts, jsou tam: ${Object.keys(JAZYKY).join(", ")}`,
  );
if (voiceConfig.provider === "zadny" && Object.keys(voiceJson.scenes).length)
  varovani.push(
    'hlas je namluvený, ale voice.provider je "zadny", takže se nepřehraje. Nastav, odkud je.',
  );

// ---------- zvuky společné pro film ----------
for (const [name, s] of Object.entries(script.sounds)) {
  if (s.file) verejny(s.file, `zvuk „${name}“`);
  else varovani.push(`zvuk „${name}“ zatím nemá soubor (${s.popis})`);
}
for (const m of script.music) if (m.file) verejny(m.file, `hudba „${m.id}“`);

/** Každý zvuk ve složce musí mít řádek v ZDROJE.md, jinak nikdo neví, jestli se smí použít. */
for (const dir of ["music", "sfx"]) {
  const d = path.join(ROOT, "public", dir);
  if (!fs.existsSync(d)) continue;
  const z = path.join(d, "ZDROJE.md");
  const text = fs.existsSync(z) ? fs.readFileSync(z, "utf8") : "";
  for (const f of fs.readdirSync(d))
    if (/\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(f) && !text.includes(f))
      varovani.push(
        `public/${dir}/${f} nemá řádek v ZDROJE.md (autor, licence, odkaz)`,
      );
}

/** Názvy kotev, na které se komponenta ptá přímo textem: a.at("x"), a.after("x", …). */
const pouziteKotvy = (soubor: string) =>
  [
    ...fs
      .readFileSync(soubor, "utf8")
      .matchAll(/\.(?:at|after)\(\s*["']([^"'$]+)["']/g),
  ].map((m) => m[1]);
const registrText = fs.readFileSync(
  path.join(ROOT, "src/scenes/registr.ts"),
  "utf8",
);

type Stav = {
  s: Scene;
  a: Anchors;
  prvni: number | null;
  posledni: number | null;
  frames: number;
};
const stavy: Stav[] = [];
let dlouha = 0;

for (const s of script.scenes) {
  const kde = s.id;
  let voice: ReturnType<typeof voiceFor>;
  let frames: number;
  try {
    voice = voiceFor(s.id);
    frames = Math.round(sceneSeconds(s.id) * fps);
  } catch (e) {
    chyby.push((e as Error).message);
    continue;
  }
  if (!(frames > 0)) {
    chyby.push(`${kde}: scéna nemá délku (durationInSeconds)`);
    continue;
  }
  const a = makeAnchors(s, frames, fps);
  const words = voice?.words ?? [];
  duplicity(
    s.anchors.map((x) => x.name),
    `${kde} kotvy`,
  );

  // hlas
  if (voice) verejny(voice.src, `${kde} hlas`);
  else if (s.narrationText && voiceConfig.provider !== "zadny")
    varovani.push(
      `${kde}: hlas chybí nebo je zastaralý (text se od namluvení změnil)`,
    );
  if (s.narrationText && /\d/.test(s.narrationText))
    varovani.push(
      `${kde}: ve vyprávění jsou číslice, rozepiš je slovy (${s.narrationText.match(/\S*\d\S*/)?.[0]})`,
    );

  // kotvy
  const jmena = new Set(s.anchors.map((x) => x.name));
  for (const x of s.anchors) {
    if (x.atPercent < 0 || x.atPercent > 100)
      chyby.push(`${kde}: kotva „${x.name}“ má atPercent mimo 0–100`);
    if (!x.word) continue;
    const plain = (t: string) =>
      t
        .toLowerCase()
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}]/gu, "");
    const zdroj = words.length
      ? words.map((w) => w.word)
      : s.narrationText.split(/\s+/);
    const n = zdroj.filter((w) => plain(w) === plain(x.word!)).length;
    if (n === 0)
      chyby.push(
        `${kde}: slovo „${x.word}“ kotvy „${x.name}“ ve vyprávění není`,
      );
    else if ((x.n ?? 1) > n)
      chyby.push(
        `${kde}: kotva „${x.name}“ chce ${x.n}. výskyt slova „${x.word}“, je tam ${n}×`,
      );
    else if (n > 1 && !x.n)
      varovani.push(
        `${kde}: slovo „${x.word}“ je ve vyprávění ${n}×, u kotvy „${x.name}“ doplň n`,
      );
  }

  // časy z vlastní nahrávky jsou odhad: na začátku věty sedí, uvnitř se můžou lišit o desetiny vteřiny
  if (voice?.odhad) {
    const slova = rozeberText(s.narrationText, voiceConfig.pronounce);
    const nejiste = s.anchors.filter(
      (x) =>
        uvnitrVety(x, slova) &&
        !words[wordIndex(words, x.word!, x.n)]?.opraveno,
    );
    if (nejiste.length)
      varovani.push(
        `${kde}: časy slov jsou jen odhad a uvnitř věty ${nejiste.length > 1 ? "stojí kotvy" : "stojí kotva"} ${nejiste.map((x) => `„${x.name}“ (${x.word})`).join(", ")}. Obraz tu může přijít o desetiny vteřiny vedle: dej kotvu na začátek věty, nebo čas slova oprav podle poslechu (reference/hlas.md)`,
      );
  }

  // odkazy na kotvy ze scénáře
  const odkazy: [string, string | undefined][] = [
    ...(s.audio?.ambience ?? []).flatMap(
      (x): [string, string | undefined][] => [
        [`ruch „${x.sound}“`, x.from],
        [`ruch „${x.sound}“`, x.to],
      ],
    ),
    ...(s.audio?.sfx ?? []).flatMap((x): [string, string | undefined][] => [
      [`zvuk „${x.sound}“`, x.at],
      [`zvuk „${x.sound}“`, x.to],
    ]),
    ...(s.music ?? []).flatMap((m): [string, string | undefined][] => [
      ["hudba", m.from],
      ["hudba", m.to],
      ...(m.hush ?? []).flatMap((h): [string, string][] => [
        ["ztišení hudby", h.from],
        ["ztišení hudby", h.to],
      ]),
      ...(m.level ?? []).map((l): [string, string] => ["křivka hudby", l.at]),
    ]),
    ...(s.props.captions ?? []).flatMap((c): [string, string][] => [
      [`titulek „${c.title}“`, c.from],
      [`titulek „${c.title}“`, c.to],
    ]),
    ...(s.props.corner ?? []).flatMap((c): [string, string][] => [
      ["roh s letopočtem", c.from],
      ["roh s letopočtem", c.to],
    ]),
    ...(s.props.obrazky ?? []).map((o): [string, string] => ["animatik", o.at]),
    ...(s.props.udery ?? []).map((u): [string, string] => ["úder", u.at]),
  ];
  let kotvyOk = true;
  for (const [co, k] of odkazy)
    if (k !== undefined && !jmena.has(k)) {
      chyby.push(`${kde}: ${co} odkazuje na neznámou kotvu „${k}“`);
      kotvyOk = false;
    }

  // komponenta
  const soubor = path.join(ROOT, "src/scenes", `${s.component}.tsx`);
  if (!new RegExp(`\\b${s.component}\\b`).test(registrText))
    varovani.push(
      `${kde}: komponenta ${s.component} není v src/scenes/registr.ts, ve filmu bude animatik`,
    );
  else if (fs.existsSync(soubor))
    for (const k of new Set(pouziteKotvy(soubor)))
      if (!jmena.has(k)) {
        chyby.push(
          `${kde}: ${s.component} se ptá na kotvu „${k}“, ve scénáři není (render spadne)`,
        );
      }

  // obrázky
  const klice = [
    ...(s.props.record ? [s.props.record] : []),
    ...(s.props.records ?? []),
  ];
  for (const k of klice) {
    const r = videoData.recordImages[k];
    if (r) verejny(r.src, `${kde} zápis „${k}“`);
    else chyby.push(`${kde}: zápis „${k}“ není v datech (npm run export)`);
  }
  if (s.props.photo) {
    const f = videoData.familyPhotos[s.props.photo];
    if (f) verejny(f.src, `${kde} fotografie`);
    else
      chyby.push(
        `${kde}: fotografie „${s.props.photo}“ není v datech (npm run export)`,
      );
  }
  for (const o of s.props.obrazky ?? []) verejny(o.src, `${kde} animatik`);

  for (const m of s.music ?? []) verejny(m.file, `${kde} hudba`);
  const nazvy = [
    ...(s.audio?.ambience ?? []).map((x) => x.sound),
    ...(s.audio?.sfx ?? []).flatMap((x) => [x.sound, ...(x.stridat ?? [])]),
    ...udery(s).flatMap((u) => u.zvuk ?? []),
  ];
  for (const x of new Set(nazvy))
    if (!script.sounds[x])
      chyby.push(`${kde}: zvuk „${x}“ není v seznamu sounds`);

  // opakovaný úder v obraze musí být i slyšet: zvuk ke každému zvlášť, nebo podle stejného seznamu
  const rany = udery(s);
  if (kotvyOk && rany.length) {
    const T = 0.1;
    const cas = (x: { at: string; offsetSeconds?: number }) =>
      a.after(x.at, x.offsetSeconds ?? 0) / fps;
    const zvuky = sceneSfx(s).map(cas);
    const neme = rany
      .map(cas)
      .filter((t) => !zvuky.some((z) => Math.abs(z - t) <= T));
    if (neme.length)
      varovani.push(
        `${kde}: v obraze je ${pocet(rany.length, "úder", "údery", "úderů")} a bez zvuku ${neme.length > 1 && neme.length < 5 ? "jsou" : "je"} ${neme.length} (první v ${num(neme[0])} s). Zapiš zvuk s "podle": "udery".`,
      );
    // tatáž nahrávka pořád dokola prozradí počítač
    const nahravky = sceneSfx(s)
      .filter((x) => x.podle)
      .map((x) => script.sounds[x.sound]?.file);
    if (rany.length > 2 && nahravky[0] && new Set(nahravky).size === 1)
      varovani.push(
        `${kde}: všech ${rany.length} úderů má stejnou nahrávku, přidej další a vypiš je do "stridat" (RUC-07)`,
      );
  }

  // nádechy
  for (const b of s.breaths ?? [])
    if (b.seconds > limits.ticho.bezPopisuS && !b.why)
      varovani.push(
        `${kde}: pauza ${num(b.seconds)} s za „${b.after}“ nemá popis děje (why). Když se v ní nic neděje, zkrať ji.`,
      );

  if (!kotvyOk) continue;

  // titulky: čas na přečtení a překryv
  const T = limits.titulek;
  const casy = (s.props.captions ?? [])
    .map((c) => ({ c, t: captionTime(c, a) }))
    .sort((x, y) => x.t.from - y.t.from);
  for (const { c, t } of casy) {
    if (t.visibleSeconds <= 0)
      chyby.push(
        `${kde}: titulek „${c.title}“ se vůbec neukáže, končí dřív, než začne (from „${c.from}“, to „${c.to}“)`,
      );
    else if (t.visibleSeconds < T.videtS || t.fullSeconds < T.naplnoS)
      varovani.push(
        `${kde}: titulek „${c.title}“ je vidět jen ${num(t.visibleSeconds)} s (naplno ${num(t.fullSeconds)} s), potřebuje ${num(T.videtS)} a ${num(T.naplnoS)} s`,
      );
    if (!c.sub)
      varovani.push(`${kde}: titulek „${c.title}“ neříká, kdo to je (sub)`);
  }
  casy.slice(1).forEach((x, i) => {
    if (x.t.from < casy[i].t.to)
      chyby.push(
        `${kde}: titulky „${casy[i].c.title}“ a „${x.c.title}“ se překrývají`,
      );
  });
  for (const c of s.props.corner ?? []) {
    const t = captionTime(c, a);
    if (t.visibleSeconds <= 0)
      chyby.push(
        `${kde}: letopočet ${c.year ?? c.place} se vůbec neukáže, končí dřív, než začne (from „${c.from}“, to „${c.to}“)`,
      );
    else if (t.visibleSeconds < T.videtS)
      varovani.push(
        `${kde}: letopočet ${c.year ?? c.place} je vidět jen ${num(t.visibleSeconds)} s`,
      );
  }

  // ticho a řeč
  let odNadechu = words[0]?.start ?? 0;
  words.forEach((w, i) => {
    const dalsi = words[i + 1];
    const mezera = dalsi ? dalsi.start - w.end : 0;
    if (mezera > limits.ticho.maxS) {
      if (mezera > limits.ticho.dlouheS) dlouha++;
      const popsana = (s.breaths ?? []).some(
        (b) => b.why && b.seconds > mezera - 1.6,
      );
      if (!popsana)
        varovani.push(
          `${kde}: ticho ${num(mezera)} s mezi „${w.word}“ a „${dalsi.word}“ (${num(w.end)} s) bez popsaného děje`,
        );
    }
    if (mezera > 0.7 || !dalsi) {
      const r = w.end - odNadechu;
      if (r > limits.rec.bezNadechuS)
        varovani.push(
          `${kde}: ${Math.round(r)} s řeči bez nádechu, přidej pauzu (breaths)`,
        );
      odNadechu = dalsi?.start ?? 0;
    }
  });
  if (words.length > 20) {
    const tempo = words.length / ((words.at(-1)!.end - words[0].start) / 60);
    if (tempo > limits.rec.slovZaMinutuNejvys)
      varovani.push(
        `${kde}: vypravěč mluví rychle, ${Math.round(tempo)} slov za minutu`,
      );
  }

  // hudba: spočítaná hlasitost po úpravách (pod hlasem, ztišení, křivka), jak ji pustí SceneAudio
  const H = limits.zvuk;
  for (const m of s.music ?? []) {
    const t = musicMix(s, m);
    if (t.len <= 0) {
      chyby.push(`${kde}: hudba ${m.file} končí dřív, než začne`);
      continue;
    }
    const db: number[] = [];
    for (let f = t.from; f < t.from + t.len; f += 3)
      db.push(20 * Math.log10(Math.max(1e-4, t.gain(f))));
    // pumpování = hlasitost sleze a do pár vteřin se zase vrátí (nebo naopak)
    const okno = Math.round((H.pumpovaniZaS * fps) / 3);
    let hlaseno = -1e9;
    const hrana = Math.round(((m.fadeInSeconds ?? 1.5) * fps) / 3) + 1;
    for (let i = hrana; i + okno < db.length - hrana; i++) {
      const kus = db.slice(i, i + okno);
      const min = Math.min(...kus);
      const max = Math.max(...kus);
      const dolu = Math.min(kus[0], kus.at(-1)!) - min;
      const nahoru = max - Math.max(kus[0], kus.at(-1)!);
      if (Math.max(dolu, nahoru) > H.pumpovaniDb && i > hlaseno + okno) {
        hlaseno = i;
        varovani.push(
          `${kde}: hudba kolem ${sec(t.from + i * 3)} s pumpuje (${num(Math.max(dolu, nahoru), 0)} dB tam a zpět), pojmi hlasitost jako jeden oblouk`,
        );
      }
    }
  }

  stavy.push({
    s,
    a,
    frames,
    prvni: words[0]?.start ?? null,
    posledni: words.at(-1)?.end ?? null,
  });
}

if (dlouha > limits.ticho.dlouhychNejvys)
  varovani.push(
    `Dlouhých tich (nad ${num(limits.ticho.dlouheS)} s) je ve filmu ${dlouha}, nech jich nejvýš ${limits.ticho.dlouhychNejvys}`,
  );

// ---------- švy mezi scénami ----------
stavy.slice(1).forEach((b, i) => {
  const a = stavy[i];
  if (a.posledni === null || b.prvni === null) return;
  const mezera = a.frames / fps - a.posledni + b.prvni;
  if (mezera > limits.ticho.slovoSlovoPresSevS)
    varovani.push(
      `šev ${a.s.id} → ${b.s.id}: od posledního slova k prvnímu ${num(mezera)} s, nejvýš ${num(limits.ticho.slovoSlovoPresSevS)} s`,
    );
});

// ---------- hudba přes celý film: jak dlouho která skladba zní v kuse ----------
type Usek = { file: string; from: number; to: number };
const useky: Usek[] = [];
let od = 0;
for (const x of stavy) {
  for (const m of x.s.music ?? []) {
    const from = od + x.a.after(m.from, m.fromOffsetSeconds ?? 0);
    const to = od + Math.min(x.frames, x.a.after(m.to, m.toOffsetSeconds ?? 0));
    const minule = useky.filter((u) => u.file === m.file).at(-1);
    if (m.continues && minule) minule.to = to;
    else {
      if (m.continues)
        chyby.push(
          `${x.s.id}: hudba ${m.file} má pokračovat (continues), ale předtím nehrála`,
        );
      useky.push({ file: m.file, from, to });
    }
  }
  od += x.frames;
}
for (const u of useky)
  if ((u.to - u.from) / fps < limits.zvuk.temaNejmenS)
    varovani.push(
      `hudba ${u.file} (od ${sec(u.from)} s filmu) zní jen ${sec(u.to - u.from)} s, nech ji aspoň ${limits.zvuk.temaNejmenS} s`,
    );

// ---------- výsledek ----------
const total = stavy.reduce((x, y) => x + y.frames, 0) / fps;
const sHlasem = stavy.filter((x) => x.prvni !== null).length;
for (const x of varovani) console.log(`! ${x}`);
for (const x of chyby) console.error(`CHYBA: ${x}`);
console.log(
  `\n${chyby.length ? "NEPROŠLO" : "V pořádku"}: ${pocet(script.scenes.length, "scéna", "scény", "scén")} (${sHlasem} s hlasem), ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, "0")}, chyb ${chyby.length}, upozornění ${varovani.length}`,
);
process.exit(
  chyby.length || (process.argv.includes("--prisne") && varovani.length)
    ? 1
    : 0,
);
