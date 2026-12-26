/**
 * Změří zvuk filmu nebo scény: hlasitost, špičku, digitální ticho a co se ztratí v monu.
 *   npm run zvuk -- out/film/film.mp4      (umí i .wav a .mp3)
 * U filmu přidá hlasitost před švy scén a po nich (podle sceny.json vedle videa), u nahrávky hlasu nebo ruchu šumový podklad.
 * Měří čísla, neposlouchá: jestli hudba sedí a slova jsou rozumět, musí posoudit člověk.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCASNE, ROOT, cas, ffmpeg, konec } from "./spolecne.mjs";
import { nactiWav } from "./wav.mjs";

const db = (v) => 20 * Math.log10(Math.max(1e-9, v));

/** Kmitočtová váha podle ITU-R BS.1770: horní police a horní propust. */
const vaha = (hz) => {
  const k1 = Math.tan((Math.PI * 1681.974450955533) / hz);
  const Q1 = 0.7071752369554196;
  const Vh = 10 ** (3.999843853973347 / 20);
  const Vb = Vh ** 0.4996667741545416;
  const a0 = 1 + k1 / Q1 + k1 * k1;
  const k2 = Math.tan((Math.PI * 38.13547087602444) / hz);
  const Q2 = 0.5003270373238773;
  const d0 = 1 + k2 / Q2 + k2 * k2;
  return [
    [
      (Vh + (Vb * k1) / Q1 + k1 * k1) / a0,
      (2 * (k1 * k1 - Vh)) / a0,
      (Vh - (Vb * k1) / Q1 + k1 * k1) / a0,
      (2 * (k1 * k1 - 1)) / a0,
      (1 - k1 / Q1 + k1 * k1) / a0,
    ],
    [1, -2, 1, (2 * (k2 * k2 - 1)) / d0, (1 - k2 / Q2 + k2 * k2) / d0],
  ];
};

/** Výkon po 100 ms pro každý signál (už s kmitočtovou váhou). */
const bloky = (signal, N, hz) => {
  const [A, B] = vaha(hz);
  const st = [0, 0, 0, 0, 0, 0, 0, 0];
  const krok = Math.round(hz / 10);
  const out = [];
  let sum = 0;
  for (let i = 0; i < N; i++) {
    const x = signal(i);
    const y =
      A[0] * x + A[1] * st[0] + A[2] * st[1] - A[3] * st[2] - A[4] * st[3];
    st[1] = st[0];
    st[0] = x;
    st[3] = st[2];
    st[2] = y;
    const z =
      B[0] * y + B[1] * st[4] + B[2] * st[5] - B[3] * st[6] - B[4] * st[7];
    st[5] = st[4];
    st[4] = y;
    st[7] = st[6];
    st[6] = z;
    sum += z * z;
    if ((i + 1) % krok === 0) {
      out.push(sum / krok);
      sum = 0;
    }
  }
  return out;
};

/** Průměrná hlasitost v LUFS s oběma prahy podle normy; −Infinity = ticho. */
const lufs = (vykony) => {
  const okna = [];
  for (let i = 0; i + 4 <= vykony[0].length; i++)
    okna.push(
      vykony.reduce(
        (a, v) => a + (v[i] + v[i + 1] + v[i + 2] + v[i + 3]) / 4,
        0,
      ),
    );
  const L = (p) => -0.691 + 10 * Math.log10(p);
  const mean = (p) => p.reduce((a, b) => a + b, 0) / p.length;
  const prvni = okna.filter((p) => p > 0 && L(p) > -70);
  if (!prvni.length) return -Infinity;
  const prah = L(mean(prvni)) - 10;
  return L(mean(prvni.filter((p) => L(p) > prah)));
};

export const zmer = (wav, tichoS = 0.3) => {
  const { vzorky: s, kanaly: ch, hz, snimku: N } = wav;
  const kanal = (c) => (i) => s[i * ch + c] / 32768;
  const stereo = Array.from({ length: Math.min(2, ch) }, (_, c) =>
    bloky(kanal(c), N, hz),
  );
  // jednokanálová nahrávka hraje ve filmu z obou reproduktorů; počítaná jednou by vyšla o 3 dB tišší, než zní
  if (ch === 1) stereo.push(stereo[0]);
  const mono =
    ch < 2
      ? stereo
      : (() => {
          const b = bloky((i) => (s[i * ch] + s[i * ch + 1]) / 65536, N, hz);
          return [b, b];
        })();
  let spicka = 0;
  const ticha = [];
  let od = -1;
  for (let i = 0; i <= N; i++) {
    let nula = i < N;
    for (let c = 0; c < ch && i < N; c++) {
      const v = Math.abs(s[i * ch + c]);
      if (v > spicka) spicka = v;
      if (v > 1) nula = false;
    }
    if (nula && od < 0) od = i;
    if (!nula && od >= 0) {
      if ((i - od) / hz >= tichoS) ticha.push([od / hz, i / hz]);
      od = -1;
    }
  }
  const L = lufs(stereo);
  // úplná nula v poslední vteřině je v pořádku: film dozněl (RUC-05)
  const konecny = N / hz - 1;
  return {
    delka: N / hz,
    lufs: L,
    spickaDb: db(spicka / 32768),
    ztrataMonoDb: ch < 2 || L === -Infinity ? 0 : L - lufs(mono),
    ticha: ticha
      .map(([a, b]) => [a, Math.min(b, Math.max(a, konecny))])
      .filter(([a, b]) => b - a >= tichoS),
  };
};

/** Část zvuku od–do ve vteřinách. */
const vyrez = (wav, od, do_) => {
  const a = Math.max(0, Math.round(od * wav.hz));
  const b = Math.min(wav.snimku, Math.round(do_ * wav.hz));
  return {
    ...wav,
    snimku: Math.max(0, b - a),
    vzorky: wav.vzorky.subarray(a * wav.kanaly, b * wav.kanaly),
  };
};

/**
 * Šumový podklad: hladina nejtišší desetiny nahrávky (po 100 ms, bez úplné nuly) a kolik z ní leží mezi 2 a 8 kHz, kde šum syčí.
 */
export const podklad = (wav) => {
  const { vzorky: s, kanaly: ch, hz, snimku: N } = wav;
  const krok = Math.round(hz / 10);
  // jednoduché propusti 2. řádu: horní 2 kHz, dolní 8 kHz
  const filtr = (f, horni) => {
    const w = (2 * Math.PI * Math.min(f, hz * 0.45)) / hz;
    const al = Math.sin(w) / Math.SQRT2;
    const c = Math.cos(w);
    const k = horni ? (1 + c) / 2 : (1 - c) / 2;
    const a0 = 1 + al;
    const [b0, b1, a1, a2] = [
      k / a0,
      ((horni ? -2 : 2) * k) / a0,
      (-2 * c) / a0,
      (1 - al) / a0,
    ];
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    return (x) => {
      const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      [x2, x1, y2, y1] = [x1, x, y1, y];
      return y;
    };
  };
  const hp = filtr(2000, true);
  const dp = filtr(8000, false);
  const okna = [];
  let [vse, pasmo] = [0, 0];
  for (let i = 0; i < N; i++) {
    let x = 0;
    for (let c = 0; c < ch; c++) x += s[i * ch + c];
    x /= 32768 * ch;
    const y = dp(hp(x));
    vse += x * x;
    pasmo += y * y;
    if ((i + 1) % krok === 0) {
      if (vse / krok > 1e-9) okna.push([vse / krok, pasmo / krok]);
      [vse, pasmo] = [0, 0];
    }
  }
  if (okna.length < 5) return null;
  okna.sort((a, b) => a[0] - b[0]);
  const ticha = okna.slice(0, Math.max(3, Math.floor(okna.length / 10)));
  const v = ticha.reduce((a, o) => a + o[0], 0) / ticha.length;
  const p = ticha.reduce((a, o) => a + o[1], 0) / ticha.length;
  return { db: 10 * Math.log10(v), syceni: Math.min(1, p / v) };
};

/** Hlasitost 5 s před každým švem scén a 5 s po něm. */
export const svy = (wav, sceny) =>
  sceny.slice(1).map((s) => ({
    ...s,
    pred: zmer(vyrez(wav, s.od - 5, s.od)).lufs,
    po: zmer(vyrez(wav, s.od, s.od + 5)).lufs,
  }));

/** O kolik dB film zesílit na cílovou hlasitost, aby špička nepřelezla mez. */
export const zisk = (m, limit) =>
  m.lufs === -Infinity
    ? 0
    : Math.min(limit.cilLUFS - m.lufs, limit.spickaDb - m.spickaDb);

/** Přečte jakýkoli zvuk nebo video. Kanály nechá, jak jsou: převod mona na dva kanály by hlasitost změnil. */
export const nactiZvuk = (vstup, ...vyber) => {
  fs.mkdirSync(DOCASNE, { recursive: true });
  const f = path.join(DOCASNE, `mereni-${process.pid}.wav`);
  const preved = (...a) =>
    ffmpeg(
      ...[...vyber, "-i", vstup, "-vn", ...a],
      ...["-ar", "48000", "-c:a", "pcm_s16le", f],
    );
  try {
    preved();
    const wav = nactiWav(f);
    if (wav.kanaly <= 2) return wav;
    preved("-ac", "2");
    return nactiWav(f);
  } finally {
    fs.rmSync(f, { force: true });
  }
};

export const limitZvuku = () =>
  JSON.parse(fs.readFileSync(path.join(ROOT, "data/limity.json"), "utf8")).zvuk;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const vstup = process.argv[2];
  if (!vstup || !fs.existsSync(vstup))
    konec("Použití: npm run zvuk -- out/film/film.mp4");
  const limit = limitZvuku();
  const zvuk = nactiZvuk(vstup);
  const m = zmer(zvuk, limit.digitalniTichoS);
  const vady = [];
  console.log(`délka      ${cas(m.delka)}`);
  if (m.lufs === -Infinity) {
    console.log("Soubor je úplně tichý (film zatím nemá zvuk).");
    process.exit(0);
  }
  console.log(`hlasitost  ${m.lufs.toFixed(1)} LUFS (cíl ${limit.cilLUFS})`);
  console.log(
    `špička     ${m.spickaDb.toFixed(1)} dB (nejvýš ${limit.spickaDb})`,
  );
  console.log(`mono       −${Math.max(0, m.ztrataMonoDb).toFixed(1)} dB`);
  const video = /\.(mp4|mov|mkv|webm)$/i.test(vstup);
  if (!video) {
    const p = podklad(zvuk);
    if (p)
      console.log(
        `podklad    ${p.db.toFixed(0)} dB v nejtišších místech, ${Math.round(p.syceni * 100)} % z toho mezi 2 a 8 kHz\n           (audioknihy chtějí pod −60 dB; čím větší podíl, tím víc to syčí, ověř sluchátky)`,
      );
  }
  const fSceny = path.join(path.dirname(vstup), "sceny.json");
  if (video && fs.existsSync(fSceny)) {
    const s = svy(zvuk, JSON.parse(fs.readFileSync(fSceny, "utf8"))).filter(
      (x) => x.od < m.delka,
    );
    const L = (v) => (v === -Infinity ? "ticho" : v.toFixed(1));
    if (s.length)
      console.log("\nŠvy scén, hlasitost 5 s před a 5 s po (LUFS):");
    for (const x of s) {
      const skok =
        (x.pred === -Infinity) !== (x.po === -Infinity) ||
        Math.abs(x.pred - x.po) > limit.pumpovaniDb;
      console.log(
        `${skok ? "!" : " "} ${cas(x.od)} ${x.id}: ${L(x.pred)} → ${L(x.po)}`,
      );
      if (skok)
        vady.push(
          `šev ${cas(x.od)} (${x.id}): hlasitost skočí o víc než ${limit.pumpovaniDb} dB, poslechni ho`,
        );
    }
  }
  if (Math.abs(m.lufs - limit.cilLUFS) > 2)
    vady.push("hlasitost je daleko od cíle");
  if (m.spickaDb > limit.spickaDb + 0.3)
    vady.push("špička je moc vysoko, na telefonu bude chrčet");
  if (m.ztrataMonoDb > limit.ztrataVMonuDb)
    vady.push("v monu (telefon) se část zvuku ztratí");
  if (m.ticha.length)
    vady.push(
      `digitální ticho (přidej ruch místnosti): ${m.ticha
        .slice(0, 8)
        .map(([a, b]) => `${cas(a)}–${cas(b)}`)
        .join(", ")}`,
    );
  console.log(
    vady.length
      ? `\nUpozornění:\n  ${vady.join("\n  ")}`
      : "\nBez výhrad. Poslech člověkem to nenahrazuje.",
  );
}
