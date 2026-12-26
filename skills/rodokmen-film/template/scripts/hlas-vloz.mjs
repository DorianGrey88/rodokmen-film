/**
 * Hotová nahrávka + časy slov → hlas ve filmu. Nic nenamlouvá, nikam nic neposílá a originál nemění.
 * Nahrávku bez časů vloží npm run hlas:nahravka, hlas z ElevenLabs npm run hlas:namluv; obojí končí tady.
 *
 *   npm run hlas:vloz -- 1 nahravky/scena-1.mp3 nahravky/scena-1.json
 *   (scéna číslem, začátkem id, nebo celým id; cesta s mezerami do uvozovek)
 *
 * Soubor s časy (JSON), stačí jeden z tvarů:
 *   { "words": [{ "word": "Slyšíte", "start": 0.1, "end": 0.6 }] }        obecný tvar
 *   { "segments": [{ "words": [ … ] }] }                                  přepis z programu Whisper
 *   { "alignment": { "characters": [ … ], "character_start_times_seconds": [ … ], "character_end_times_seconds": [ … ] } }   ElevenLabs
 *
 * Co udělá:
 * 1. ověří, že se nahrálo přesně to, co je ve scénáři (text filmu se podle nahrávky nikdy nemění),
 * 2. srovná hlasitost podle data/limity.json (špička nejvýš −1,5 dB) a uloží public/voice/<scéna>.mp3,
 * 3. mezi slovy změří skutečné ticho (`quiet`), aby pauza z breaths neseknula slovo,
 * 4. zapíše scénu do data/voice.json.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { limitZvuku, nactiZvuk, zmer } from "./mereni-zvuku.mjs";
import { ROOT, ffmpeg, konec, najdiScenu, scenar } from "./spolecne.mjs";

const plain = (w) =>
  w
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Slova s časy z kteréhokoli podporovaného tvaru; null = tvar neznám. */
export const slovaZeSouboru = (j) => {
  const a = j?.alignment;
  if (Array.isArray(a?.characters)) {
    const out = [];
    let w = null;
    a.characters.forEach((z, i) => {
      if (/^\s*$/.test(z)) {
        w = null;
        return;
      }
      if (!w)
        out.push(
          (w = { word: "", start: a.character_start_times_seconds[i], end: 0 }),
        );
      w.word += z;
      w.end = a.character_end_times_seconds[i];
    });
    return out;
  }
  const words = Array.isArray(j?.words)
    ? j.words
    : Array.isArray(j?.segments)
      ? j.segments.flatMap((s) => s.words ?? [])
      : null;
  return (
    words?.map((w) => ({
      word: String(w.word ?? w.text ?? "").trim(),
      start: Number(w.start),
      end: Number(w.end),
      ...(w.opraveno === true ? { opraveno: true } : {}),
    })) ?? null
  );
};

/**
 * Slova scénáře s časy z nahrávky. Vyslovený tvar smí být jiný jen podle voice.pronounce („psáno“ → „vysloveno“).
 * Při neshodě vyhodí chybu s místem, kde se text rozešel.
 */
export const sparuj = (text, nahrana, pronounce = {}) => {
  const n = nahrana.filter((w) => plain(w.word));
  const vyslov = new Map(
    Object.entries(pronounce).map(([k, v]) => [
      plain(k),
      v.split(/\s+/).map(plain).filter(Boolean),
    ]),
  );
  let i = 0;
  const out = text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const p = plain(word);
      // samotná pomlčka se nevyslovuje, čas dostane od dalšího slova
      if (!p) return { word, start: NaN, end: NaN };
      const tvar = [[p], vyslov.get(p)].find((t) =>
        t?.every((x, k) => n[i + k] && plain(n[i + k].word) === x),
      );
      if (!tvar)
        throw new Error(
          `Nahrávka se liší od scénáře: ve scénáři je „${word}“ (${i + 1}. slovo), v nahrávce ${n[i] ? `„${n[i].word}“` : "už nic není"}.`,
        );
      const w = {
        word,
        start: n[i].start,
        end: n[i + tvar.length - 1].end,
        // čas, který u odhadu někdo opravil podle poslechu
        ...(n[i].opraveno ? { opraveno: true } : {}),
      };
      i += tvar.length;
      return w;
    });
  if (i < n.length)
    throw new Error(
      `Nahrávka má navíc slova, která ve scénáři nejsou: „${n
        .slice(i, i + 5)
        .map((w) => w.word)
        .join(" ")}“.`,
    );
  for (let k = out.length - 1; k >= 0; k--)
    if (Number.isNaN(out[k].start) && !plain(out[k].word)) {
      const t = out[k + 1]?.start ?? n.at(-1)?.end ?? 0;
      out[k] = { ...out[k], start: t, end: t };
    }
  out.forEach((w, k) => {
    if (
      !Number.isFinite(w.start) ||
      !Number.isFinite(w.end) ||
      w.end < w.start ||
      (k && w.start < out[k - 1].start)
    )
      throw new Error(
        `Časy slov nejdou po sobě u „${w.word}“ (${k + 1}. slovo).`,
      );
  });
  return out;
};

/** Doplní `quiet`: nejdelší tichý úsek mezi středem slova a středem dalšího (aspoň 0,08 s). Práh = 26 dB pod nejhlasitějším místem. */
export const doplnTicha = (words, wav) => {
  const { vzorky, kanaly: ch, hz, snimku } = wav;
  const K = Math.round(hz / 100);
  const e = [];
  for (let i = 0; i + K <= snimku; i += K) {
    let s = 0;
    for (let j = i * ch; j < (i + K) * ch; j++) s += vzorky[j] ** 2;
    e.push(10 * Math.log10(s / (K * ch) / 32768 ** 2 + 1e-9));
  }
  const prah = e.reduce((a, b) => Math.max(a, b), -Infinity) - 26;
  const stred = (w) => Math.round(((w.start + w.end) / 2) * 100);
  return words.map((w, i) => {
    const dalsi = words[i + 1];
    if (!dalsi) return w;
    const b = Math.min(stred(dalsi), e.length);
    let best = [0, 0];
    let od = stred(w);
    for (let k = od; k <= b; k++)
      if (k === b || e[k] > prah) {
        if (k - od > best[1] - best[0]) best = [od, k];
        od = k + 1;
      }
    return best[1] - best[0] >= 8
      ? { ...w, quiet: [best[0] / 100, best[1] / 100] }
      : w;
  });
};

const json = (f, co) => {
  try {
    return JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    return konec(`${co} ${f} nejde přečíst jako JSON (${e.message}).`);
  }
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [co, zvuk, casy] = process.argv.slice(2);
  if (!casy)
    konec("Použití: npm run hlas:vloz -- <scéna> <nahrávka.mp3> <časy.json>");
  const kde = (p) => path.resolve(process.env.INIT_CWD ?? ROOT, p);
  for (const f of [zvuk, casy].map(kde))
    if (!fs.existsSync(f)) konec(`Soubor ${f} neexistuje.`);
  const script = scenar();
  const scena = najdiScenu(script, co);
  const soubor = json(kde(casy), "Soubor s časy");
  const nahrana = slovaZeSouboru(soubor);
  if (!nahrana?.length)
    konec(
      "V souboru s časy nejsou slova. Podporované tvary jsou popsané na začátku scripts/hlas-vloz.mjs.",
    );
  let words;
  try {
    words = sparuj(scena.narrationText, nahrana, script.voice.pronounce);
  } catch (e) {
    konec(
      `${e.message}\nNic jsem nezapsal. Buď nahrávku oprav, nebo změň scénář (změněný text znovu schválit).`,
    );
  }
  const wav = nactiZvuk(kde(zvuk));
  const m = zmer(wav);
  if (m.lufs === -Infinity) konec("Nahrávka je tichá.");
  if (words.at(-1).end > m.delka + 0.3)
    konec(
      `Časy slov končí v ${words.at(-1).end.toFixed(1)} s, ale nahrávka má jen ${m.delka.toFixed(1)} s. Nepatří k sobě.`,
    );
  const cil = limitZvuku().cilLUFS;
  const zisk = Math.min(cil - m.lufs, -1.5 - m.spickaDb);
  const audio = `voice/${scena.id}.mp3`;
  const ven = path.join(ROOT, "public", audio);
  if (kde(zvuk) === ven)
    konec(
      "Originál nahrávky dej jinam než do public/voice, jinak bych ho přepsal.",
    );
  fs.mkdirSync(path.dirname(ven), { recursive: true });
  ffmpeg(
    ...["-i", kde(zvuk), "-vn", "-af", `volume=${zisk.toFixed(2)}dB`],
    ...["-c:a", "libmp3lame", "-b:a", "192k", ven],
  );
  words = doplnTicha(words, wav);
  const f = path.join(ROOT, "data/voice.json");
  const voice = fs.existsSync(f) ? json(f, "Soubor") : {};
  voice.scenes = {
    ...voice.scenes,
    [scena.id]: {
      audio,
      durationInSeconds: Number(m.delka.toFixed(3)),
      text: scena.narrationText,
      voiceId: script.voice.voiceId,
      // časy z hlas:nahravka jsou odhad, ne měření
      ...(soubor.odhad ? { odhad: true } : {}),
      words,
    },
  };
  fs.writeFileSync(f, JSON.stringify(voice, null, 2) + "\n");
  const c = (v, d = 1) => v.toFixed(d).replace(".", ",");
  console.log(
    `${scena.id}: ${words.length} slov, ${c(m.delka)} s, hlasitost ${c(m.lufs)} LUFS, úprava ${c(zisk)} dB → public/${audio}`,
  );
  if (cil - m.lufs - zisk > 1)
    console.log(
      `Hlas zůstal o ${c(cil - m.lufs - zisk)} dB pod cílem, víc by špičky chrčely. Pomůže rovnoměrnější nahrávka.`,
    );
  const bez = (scena.breaths ?? []).filter((b) => {
    const kolikate = words.filter((w) => plain(w.word) === plain(b.after));
    return !kolikate[(b.n ?? 1) - 1]?.quiet;
  });
  for (const b of bez)
    console.log(
      `! Za „${b.after}“ má být pauza, ale v nahrávce tam není ticho. Poslechni, jestli pauza neřeže slovo (HLA-05).`,
    );
  if (script.voice.provider === "zadny")
    console.log(
      '! Film má v data/script.json voice.provider "zadny", hlas se nepřehraje. Nastav "vlastni", "piper" nebo "elevenlabs".',
    );
  console.log(
    `Dál: npm run check, npm run casy -- ${co}, potom poslech člověkem.`,
  );
}
