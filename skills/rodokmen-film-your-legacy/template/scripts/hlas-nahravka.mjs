/**
 * Vlastní nahrávka (telefon, diktafon) → hlas ve filmu. Nic nestahuje, nikam nic neposílá a originál nemění.
 *
 *   npm run hlas:nahravka -- 1 nahravky/scena-1.m4a          jedna scéna
 *   npm run hlas:nahravka -- vse nahravky/cely-film.m4a      celý film v jednom souboru, mezi scénami aspoň 2 s ticha
 *   --vynech 12.3-15.8     vystřihne nepovedený pokus (víc míst: 12.3-15.8+40-43.5)
 *   --presto               vloží i nahrávku, u které něco nesedí (až po poslechu)
 *
 * Časy slov jsou ODHAD podle ticha a délky slov (hlas-casy.mjs). Začátky vět sedí dobře, slova uvnitř věty přibližně;
 * naměřená přesnost je v reference/hlas.md. Nástroj neslyší, co se říká: jiné slovo nebo krátké přeřeknutí nepozná.
 *
 * Výsledek jde přes hlas-vloz.mjs. Oříznutá nahrávka a odhadnuté časy zůstanou ve voice-raw/; čas slova jde opravit
 * v <scéna>.casy.json a vložit znovu přes npm run hlas:vloz.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { odhadniCasy, rozeberText, uvnitrVety } from "./hlas-casy.mjs";
import { nactiZvuk } from "./mereni-zvuku.mjs";
import { ROOT, cas, konec, najdiScenu, scenar, volby } from "./spolecne.mjs";
import { zapisWav } from "./hlas-wav.mjs";

const v = volby({ vynech: "text", presto: "ano" });
const [co, soubor, ...dalsi] = v.pole;
if (!soubor || dalsi.length)
  konec(
    "Použití: npm run hlas:nahravka -- <číslo scény nebo vse> <nahrávka>\nCestu s mezerami dej do uvozovek.",
  );
const vstup = path.resolve(process.env.INIT_CWD ?? ROOT, soubor);
if (!fs.existsSync(vstup)) konec(`Soubor ${vstup} neexistuje.`);

const script = scenar();
const sceny = (co === "vse" ? script.scenes : [najdiScenu(script, co)]).filter(
  (s) => s.narrationText?.trim(),
);
if (!sceny.length) konec("Ve scénáři pro tuhle scénu není co číst.");

/** „12.3-15.8+40-43,5“ → [[12.3, 15.8], [40, 43.5]] */
const vynechat = v
  .text("vynech", "")
  .split("+")
  .filter(Boolean)
  .map((k) => {
    const m = /^(\d+(?:[.,]\d+)?)-(\d+(?:[.,]\d+)?)$/.exec(k.trim());
    const [a, b] = m ? m.slice(1).map((x) => Number(x.replace(",", "."))) : [];
    if (!m || b <= a)
      konec(
        `„${k}“ nerozumím. Napiš od-do ve vteřinách, třeba --vynech 12.3-15.8`,
      );
    return [a, b];
  })
  .sort((a, b) => a[0] - b[0]);

let wav;
try {
  wav = nactiZvuk(vstup);
} catch (e) {
  konec(
    `Nahrávku ${soubor} neumím přečíst. Zkus ji uložit jako mp3 nebo wav.\n(${e.message.trim().split("\n").at(-1)})`,
  );
}
/** Vystřihne části; `puvodni` převede čas zpátky na čas v originálu, aby se dal najít v přehrávači. */
const kusy = [];
let od = 0;
for (const [a, b] of [...vynechat, [Infinity, Infinity]]) {
  const x = Math.round(od * wav.hz);
  const y = Math.min(wav.snimku, Math.round(a * wav.hz));
  if (y > x) kusy.push([x, y]);
  od = Math.max(od, b);
}
if (vynechat.length) {
  const vzorky = new Int16Array(
    kusy.reduce((n, [x, y]) => n + y - x, 0) * wav.kanaly,
  );
  let p = 0;
  for (const [x, y] of kusy) {
    vzorky.set(wav.vzorky.subarray(x * wav.kanaly, y * wav.kanaly), p);
    p += (y - x) * wav.kanaly;
  }
  wav = { ...wav, vzorky, snimku: vzorky.length / wav.kanaly };
}
const puvodni = (t) => {
  let n = Math.round(t * wav.hz);
  for (const [x, y] of kusy) {
    if (n <= y - x) return (x + n) / wav.hz;
    n -= y - x;
  }
  return kusy.at(-1)[1] / wav.hz;
};

const poScenach = sceny.map((s) => {
  const slova = rozeberText(s.narrationText, script.voice.pronounce);
  if (slova.length) slova.at(-1).za = 3;
  return slova;
});
const slova = poScenach.flat();
const o = odhadniCasy(slova, wav);
if (!o)
  konec(
    "V nahrávce nepoznám řeč od ticha. Je prázdná, moc tichá, nebo v ní něco stále hučí. Zkus tišší místnost a telefon blíž k ústům.",
  );

const s1 = (x) => x.toFixed(1).replace(".", ",");
const kde = (t) => cas(puvodni(t));
const zavady = [];
if (o.tempo > 1.9 || o.tempo < 0.55 || !o.words.length)
  zavady.push(
    `Nahrávka je na tenhle text moc ${o.tempo > 1 ? "dlouhá" : "krátká"}. Nepatří k jiné scéně?`,
  );
for (const [a, b] of o.navic) {
  const dal = o.rec.pauzy.find(([x]) => Math.abs(x - b) < 0.02)?.[1] ?? b + 0.1;
  const rez = [a, dal].map((t) => Math.max(0, puvodni(t) - 0.05).toFixed(2));
  zavady.push(
    `Mezi ${kde(a)} a ${kde(b)} je něco navíc, nejspíš přeřeknutí a věta znovu. Poslechni to i s větou předtím a potom. Když to sedí, přidej: --vynech ${rez.join("-")}`,
  );
}
for (const n of o.nesedi)
  zavady.push(
    `Mezi ${kde(n.od)} a ${kde(n.do)} je na text „${n.text.length > 60 ? `${n.text.slice(0, 57)}…` : n.text}“ ${n.pomer > 1 ? "moc řeči. Není tam přeřeknutí nebo slovo navíc?" : "málo řeči. Nechybí tam kus textu?"}`,
  );
if (o.bezPauzy.length)
  zavady.push(
    `Po některých větách není v nahrávce pauza (vět ${o.vet + 1}, pauz ${o.pauz}): ${o.bezPauzy
      .slice(0, 6)
      .map((w) => `„${w}“`)
      .join(
        ", ",
      )}${o.bezPauzy.length > 6 ? ` a další (${o.bezPauzy.length})` : ""}. Buď jste větu vynechali, nebo ji přečetli bez nadechnutí.`,
  );
for (const u of o.uprostred)
  console.log(
    `  Pauza ${s1(u.delka)} s uprostřed věty za „${u.po}“ (${kde(u.cas)}). Jestli to není nádech, poslechni ji.`,
  );
if (zavady.length) {
  console.log(`! Nahrávka a scénář se nepotkaly:\n  ${zavady.join("\n  ")}`);
  if (!v.ma("presto") || !o.words.length)
    konec(
      "Nic jsem nezapsal. Oprav nahrávku, nebo když je po poslechu v pořádku, přidej --presto.",
    );
}

const slozka = path.join(ROOT, "voice-raw");
fs.mkdirSync(slozka, { recursive: true });
let i0 = 0;
const hotove = sceny.map((s, k) => {
  const words = o.words.slice(i0, i0 + poScenach[k].length);
  i0 += poScenach[k].length;
  // před řečí a za ní zůstane kousek ticha, delší kraje film nepotřebuje (má leadIn a tail)
  const predchozi = o.words[i0 - words.length - 1]?.end ?? 0;
  const dalsiSlovo = o.words[i0]?.start ?? wav.snimku / wav.hz;
  const a = Math.max(0, predchozi, words[0].start - 0.2);
  const b = Math.min(dalsiSlovo, words.at(-1).end + 0.5);
  const f = path.join(slozka, `${s.id}.orez.wav`);
  const c = path.join(slozka, `${s.id}.casy.json`);
  if (f === vstup)
    konec("Originál nahrávky dej jinam, tenhle soubor bych přepsal.");
  zapisWav(f, wav, a, b);
  fs.writeFileSync(
    c,
    JSON.stringify(
      {
        odhad: true,
        words: words.map((w) => ({
          word: w.word,
          start: Number((w.start - a).toFixed(3)),
          end: Number((w.end - a).toFixed(3)),
        })),
      },
      null,
      1,
    ) + "\n",
  );
  return { s, f, c };
});
const VLOZ = fileURLToPath(new URL("./hlas-vloz.mjs", import.meta.url));
for (const { s, f, c } of hotove) {
  const r = spawnSync(process.execPath, [VLOZ, s.id, f, c], {
    stdio: "inherit",
  });
  if (r.status) process.exit(r.status ?? 1);
}

/** Kotvy na slově uvnitř věty: tam je odhad nejslabší. */
const uvnitr = sceny.flatMap((s, k) =>
  s.anchors
    .filter((x) => uvnitrVety(x, poScenach[k]))
    .map((x) => `${s.id} „${x.word}“`),
);
console.log(
  "\nČasy slov jsou odhad. Začátky vět bývají přesné, slova uvnitř věty se můžou lišit o desetiny vteřiny.",
);
if (uvnitr.length)
  console.log(
    `Kotvy na slově uvnitř věty, poslechni je: ${uvnitr.join(", ")}\nNesedí-li, oprav čas slova ve voice-raw/<scéna>.casy.json, připiš k němu "opraveno": true a vlož znovu:\n  npm run hlas:vloz -- <scéna> voice-raw/<scéna>.orez.wav voice-raw/<scéna>.casy.json`,
  );
