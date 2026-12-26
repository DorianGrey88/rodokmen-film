/**
 * Projde video snímek po snímku a vypíše jen podezřelá místa: tvrdý skok (probliknutí, nenavazující šev, přepnutá barva)
 * a úsek, kde se obraz skoro nehýbe. Obraz není potřeba prohlížet celý, stačí tahle místa.
 *   npm run skoky -- out/film/film.mp4     (nebo klip.mp4 z náhledu)
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, cas, ffmpegProud, konec, scenar, volby } from "./spolecne.mjs";

const v = volby({});
const vstup = v.pole[0] ?? "out/film/film.mp4";
if (!fs.existsSync(vstup)) konec(`Video ${vstup} neexistuje.`);
const L = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/limity.json"), "utf8"),
).obraz;
const { fps } = scenar();
const W = 96;
const H = 54;
const B = W * H * 3;

const rozdily = [];
/** kolik snímků na začátku je skoro černých (nejsvětlejší místa pod mezí) */
let tma = 0;
let uzSviti = false;
/** hodnota, pod kterou je 98 % obrazu: malý, ale jasný předmět ve tmě se za černou nepočítá */
const svetla = (b) => {
  const h = new Uint32Array(256);
  for (let i = 0; i < b.length; i++) h[b[i]]++;
  let n = 0;
  let v = 255;
  while (v > 0 && (n += h[v]) < b.length * 0.02) v--;
  return v;
};
let minuly = null;
let zbytek = Buffer.alloc(0);
await ffmpegProud(
  [
    "-i",
    vstup,
    "-an",
    "-vf",
    `scale=${W}:${H}:flags=area`,
    "-pix_fmt",
    "rgb24",
    "-c:v",
    "rawvideo",
    // samostatný formát rawvideo přibalený ffmpeg nemá
    "-f",
    "image2pipe",
    "-",
  ],
  (d) => {
    zbytek = Buffer.concat([zbytek, d]);
    let p = 0;
    for (; p + B <= zbytek.length; p += B) {
      const ted = zbytek.subarray(p, p + B);
      if (!uzSviti) {
        if (svetla(ted) < (L.cernaHodnota ?? 40)) tma++;
        else uzSviti = true;
      }
      if (minuly) {
        let s = 0;
        for (let i = 0; i < B; i++) s += Math.abs(ted[i] - minuly[i]);
        rozdily.push(s / B);
      }
      minuly = Buffer.from(ted);
    }
    zbytek = Buffer.from(zbytek.subarray(p));
  },
);
if (rozdily.length < 3) konec("Video je moc krátké.");

const sceny = (() => {
  const f = path.join(path.dirname(vstup), "sceny.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
})();
const kde = (s) => {
  const x = sceny.filter((q) => q.od <= s + 1e-6).pop();
  return x ? ` (${x.id}, ${(s - x.od).toFixed(1)} s)` : "";
};
// skok = rozdíl výrazně větší než obvyklý pohyb kolem; rozdily[i] je změna mezi snímkem i a i + 1
const skoky = [];
for (let i = 0; i < rozdily.length; i++) {
  const okoli = [];
  for (let k = -8; k <= 8; k++)
    if (Math.abs(k) > 1 && rozdily[i + k] !== undefined)
      okoli.push(rozdily[i + k]);
  okoli.sort((a, b) => a - b);
  const bezne = okoli[Math.floor(okoli.length / 2)];
  if (rozdily[i] > L.skokRozdil && rozdily[i] > L.skokNasobek * bezne)
    skoky.push({ snimek: i + 1, rozdil: rozdily[i], bezne });
}
// skoro nehybný úsek: změna mezi sousedními snímky je celou dobu pod mezí
const stojici = [];
let od = -1;
for (let i = 0; i <= rozdily.length; i++) {
  const stoji = i < rozdily.length && rozdily[i] < L.statickyRozdil;
  if (stoji && od < 0) od = i;
  if (!stoji && od >= 0) {
    if ((i - od) / fps >= L.statickyUsekS) stojici.push([od / fps, i / fps]);
    od = -1;
  }
}
console.log(
  `${vstup}: ${rozdily.length + 1} snímků, obvyklá změna ${[...rozdily].sort((a, b) => a - b)[rozdily.length >> 1].toFixed(2)}`,
);
console.log(
  skoky.length
    ? `\nTVRDÉ SKOKY (${skoky.length}):\n${skoky
        .slice(0, 40)
        .map(
          (s) =>
            `  ${cas(s.snimek / fps)} snímek ${s.snimek}${kde(s.snimek / fps)}: změna ${s.rozdil.toFixed(1)}, kolem ${s.bezne.toFixed(1)}`,
        )
        .join(
          "\n",
        )}\nProhlédni snímek před a po. Záblesk po úderu nebo blesk je v pořádku.`
    : "\nTvrdé skoky: žádné.",
);
if (tma / fps > (L.cernyZacatekS ?? 0.3))
  console.log(
    `\nČERNÝ ZAČÁTEK: první obraz je vidět až v ${(tma / fps).toFixed(1).replace(".", ",")} s (TEM-10).`,
  );
console.log(
  stojici.length
    ? `\nOBRAZ STOJÍ déle než ${L.statickyUsekS} s:\n${stojici.map(([a, b]) => `  ${cas(a)}–${cas(b)}${kde(a)}`).join("\n")}`
    : "Obraz nikde dlouho nestojí.",
);
