/**
 * Odhad časů slov ve vlastní nahrávce: jen z textu scény a z ticha v nahrávce, bez rozpoznávání řeči.
 *
 * Věty se zarovnají na pauzy, slova mezi pauzami se rozdělí podle délky hlásek. Nástroj NESLYŠÍ, co se říká:
 * pozná chybějící nebo přebývající kus podle délky, ne zaměněné slovo.
 * Čisté výpočty bez souborů, aby šly zkoušet v testech. Používá je hlas-nahravka.mjs.
 */

const KROK = 100; // měření po 10 ms
const PAUZA = 0.15; // kratší ticho bývá uvnitř slova (k, p, t)

const jenPismena = (w) =>
  w
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Přibližná délka slova ve vteřinách při klidném čtení. */
export const delkaSlova = (slovo) => {
  const s = jenPismena(slovo).replace(/ch/g, "x");
  let t = 0;
  for (let i = 0; i < s.length; i++) {
    const z = s[i];
    const samohlaska = (x) => !!x && /[aeiouyáéíóúůýě]/.test(x);
    if (/\d/.test(z)) t += 0.35;
    else if (/[oae]/.test(z) && s[i + 1] === "u") {
      t += 0.14;
      i++;
    } else if (/[áéíóúůý]/.test(z)) t += 0.13;
    else if (samohlaska(z)) t += 0.085;
    // slabikotvorné r a l: „prst“, „vlk“
    else if (
      /[rl]/.test(z) &&
      i &&
      !samohlaska(s[i - 1]) &&
      !samohlaska(s[i + 1])
    )
      t += 0.1;
    else t += 0.065;
  }
  return t;
};

/** Slova textu s délkou a s tím, co za nimi stojí: 2 = konec věty, 1 = čárka nebo pomlčka, 0 = nic, 3 = konec scény. */
export const rozeberText = (text, pronounce = {}) => {
  const vyslov = new Map(
    Object.entries(pronounce).map(([k, v]) => [jenPismena(k), v]),
  );
  const out = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const p = jenPismena(word);
    if (!p) {
      if (out.length) out.at(-1).za = Math.max(out.at(-1).za, 1);
      continue;
    }
    // zkratka ze slovníku výslovnosti („sv.“) větu nekončí
    const zkratka = Object.keys(pronounce).some(
      (k) => k.endsWith(".") && k.toLowerCase() === word.toLowerCase(),
    );
    const za = zkratka
      ? 0
      : /[.!?…]["“”’»)]*$/.test(word)
        ? 2
        : /[,;:–—][“”"’»)]*$/.test(word)
          ? 1
          : 0;
    const delka = (vyslov.get(p) ?? word)
      .split(/\s+/)
      .reduce((a, w) => a + delkaSlova(w), 0);
    // před čárkou se slovo protáhne, i když za ním ticho není
    out.push({ word, za, delka: delka + (za === 1 ? 0.15 : 0) });
  }
  return out;
};

/**
 * Stojí slovo kotvy uvnitř věty? Tam je odhad času nejslabší. Neznámé slovo a začátek věty = ne.
 * @param {{ word?: string, n?: number }} kotva
 * @param {{ word: string, za: number }[]} slova z rozeberText
 */
export const uvnitrVety = (kotva, slova) => {
  if (!kotva.word) return false;
  const chci = jenPismena(kotva.word);
  let n = 0;
  const i = slova.findIndex(
    (w) => jenPismena(w.word) === chci && ++n === (kotva.n ?? 1),
  );
  return i > 0 && slova[i - 1].za < 2;
};

/** Kde se v nahrávce mluví: začátek, konec a ticha mezi tím (vteřiny). null = není poznat řeč od šumu. */
export const najdiPauzy = (wav) => {
  const { vzorky, kanaly: ch, hz, snimku } = wav;
  const K = Math.round(hz / KROK);
  const e = [];
  for (let i = 0; i + K <= snimku; i += K) {
    let s = 0;
    let stred = 0;
    for (let j = i * ch; j < (i + K) * ch; j++) {
      s += vzorky[j] ** 2;
      stred += vzorky[j];
    }
    const n = K * ch;
    e.push(
      10 *
        Math.log10(Math.max(0, s / n - (stred / n) ** 2) / 32768 ** 2 + 1e-9),
    );
  }
  if (e.length < 20) return null;
  const serazene = [...e].sort((a, b) => a - b);
  const kvantil = (q) => serazene[Math.floor(q * (e.length - 1))];
  const rec = kvantil(0.95);
  const sum = kvantil(0.03);
  if (rec < -60 || rec - sum < 15) return null;
  const prah = Math.min(rec - 12, Math.max(sum + 8, rec - 32));
  const nad = e.map((x) => x > prah);
  // osamocené lupnutí (pod 50 ms, kolem ticho) není řeč
  const useky = [];
  for (let i = 0; i < nad.length; i++)
    if (nad[i]) {
      if (i && nad[i - 1]) useky.at(-1)[1] = i + 1;
      else useky.push([i, i + 1]);
    }
  const rada = useky.filter(
    ([a, b], i) =>
      b - a >= 5 ||
      a - (useky[i - 1]?.[1] ?? -99) < 10 ||
      (useky[i + 1]?.[0] ?? 1e9) - b < 10,
  );
  if (!rada.length) return null;
  const pauzy = [];
  for (let i = 1; i < rada.length; i++)
    if (rada[i][0] - rada[i - 1][1] >= PAUZA * KROK)
      pauzy.push([rada[i - 1][1] / KROK, rada[i][0] / KROK]);
  return { od: rada[0][0] / KROK, do: rada.at(-1)[1] / KROK, pauzy };
};

/** Cena toho, že za slovem je pauza, a že tam není. */
const cenaPauzy = (za, delka) =>
  za >= 2 ? Math.max(0, 0.3 - delka) * 4 : za === 1 ? 0.4 : 2.5 + 4 * delka;
const cenaBezPauzy = (za) => [0, 0.5, 6, 12][za];

/** Nejlevnější přiřazení pauz k mezerám mezi slovy při daném tempu; smí vynechat kus řeči, který je navíc. */
const zarovnej = (slova, rec, tempo) => {
  const N = slova.length;
  // hranice řeči: 0 = začátek, 1…P = pauzy, P+1 = konec
  const hranice = [[rec.od, rec.od], ...rec.pauzy, [rec.do, rec.do]];
  const M = hranice.length;
  const vaha = [0];
  const bez = [0];
  for (const s of slova) {
    vaha.push(vaha.at(-1) + s.delka * tempo);
    bez.push(bez.at(-1) + cenaBezPauzy(s.za));
  }
  const ticho = [0];
  const preskok = [0];
  for (const [a, b] of hranice) {
    ticho.push(ticho.at(-1) + b - a);
    // delší pauzu nejde jen tak přehlédnout
    preskok.push(preskok.at(-1) + Math.max(0, b - a - 0.12) * 9);
  }
  // u celého filmu stačí hledat kolem úhlopříčky: slovo nemůže být o minuty jinde
  const reci = [0];
  for (let j = 1; j < M; j++)
    reci.push(reci[j - 1] + hranice[j][0] - hranice[j - 1][1]);
  const pas = 30 + reci[M - 1] * 0.05;
  const W = N + 1;
  const cena = new Float64Array(W * M).fill(Infinity);
  const odkud = new Int32Array(W * M).fill(-1);
  cena[0] = 0;
  for (let j = 1; j < M; j++)
    for (let a = Math.max(0, j - 12); a < j; a++) {
      const mluvi = hranice[j][0] - hranice[a][1] - (ticho[j] - ticho[a + 1]);
      const prehlizi = preskok[j] - preskok[a + 1];
      const pauza = hranice[j][1] - hranice[j][0];
      // řeč navíc: žádné slovo textu; při shodě radši vyhodit dřívější pokus
      if (a === j - 1)
        for (let i = 0; i <= N; i++) {
          const c = cena[i * M + a] + 9 + mluvi * 0.5 + j * 1e-4;
          if (c < cena[i * M + j]) {
            cena[i * M + j] = c;
            odkud[i * M + j] = i * M + a;
          }
        }
      for (let i = 1; i <= N; i++) {
        if (Math.abs(vaha[i] - reci[j]) > pas && j < M - 1) continue;
        const konecPauzy = j === M - 1 ? 0 : cenaPauzy(slova[i - 1].za, pauza);
        for (let k = i - 1; k >= 0; k--) {
          const ceka = vaha[i] - vaha[k];
          if (ceka > mluvi * 2.5 + 1) break;
          const p = cena[k * M + a];
          if (p === Infinity || ceka < mluvi / 2.5 - 1) continue;
          const z = (mluvi - ceka) / (0.1 + 0.13 * ceka);
          const c =
            p +
            Math.min(z * z, 60) +
            bez[i - 1] -
            bez[k] +
            prehlizi +
            konecPauzy;
          if (c < cena[i * M + j]) {
            cena[i * M + j] = c;
            odkud[i * M + j] = k * M + a;
          }
        }
      }
    }
  let p = N * M + M - 1;
  if (cena[p] === Infinity) return null;
  const useky = [];
  const celkem = cena[p];
  while (p > 0 && odkud[p] >= 0) {
    const q = odkud[p];
    useky.unshift({
      slova: [Math.floor(q / M), Math.floor(p / M)],
      hranice: [q % M, p % M],
    });
    p = q;
  }
  return { useky, hranice, cena: celkem };
};

/**
 * Časy slov a podezřelá místa.
 * @returns {{ words: {word: string, start: number, end: number}[], tempo: number, rec: object, navic: number[][],
 *   nesedi: {od: number, do: number, text: string, pomer: number}[], bezPauzy: string[], uprostred: {po: string, cas: number, delka: number}[],
 *   vet: number, pauz: number } | null}  null = v nahrávce není poznat řeč
 */
export const odhadniCasy = (slova, wav) => {
  const rec = najdiPauzy(wav);
  if (!rec || !slova.length) return null;
  const ticha = rec.pauzy.reduce((a, [x, y]) => a + y - x, 0);
  const zaklad =
    (rec.do - rec.od - ticha) / slova.reduce((a, s) => a + s.delka, 0);
  // s kusem navíc vychází tempo z celku moc pomalé, s chybějícím moc rychlé; vyzkouší se okolí
  let best = null;
  let tempo = zaklad;
  for (const k of [1, 0.92, 0.84, 0.76, 0.68, 0.6, 1.1, 1.22]) {
    const z = zarovnej(slova, rec, zaklad * k);
    if (z && (!best || z.cena < best.cena - 1e-6)) {
      best = z;
      tempo = zaklad * k;
    }
  }
  if (!best)
    return {
      words: [],
      tempo: zaklad,
      rec,
      navic: [],
      nesedi: [],
      bezPauzy: [],
      uprostred: [],
      vet: 0,
      pauz: 0,
    };
  const { useky, hranice } = best;
  // kus navíc patří k té sousední větě, které se délkou podobá víc; z dvou pokusů platí vždycky ten druhý
  const delka = (u) => hranice[u.hranice[1]][0] - hranice[u.hranice[0]][1];
  const rozdil = (a, b) => (b ? Math.abs(Math.log(delka(a) / delka(b))) : 9);
  for (let x = 1; x < useky.length; x++) {
    const [pred, ted, dal] = [useky[x - 1], useky[x], useky[x + 1]];
    if (ted.slova[0] !== ted.slova[1] || pred.slova[0] === pred.slova[1])
      continue;
    if (rozdil(ted, pred) < Math.min(0.28, rozdil(ted, dal))) {
      const [z, k] = pred.slova;
      pred.slova = [z, z];
      ted.slova = [z, k];
    }
  }
  const words = [];
  const navic = [];
  const nesedi = [];
  const uprostred = [];
  const pokryto = new Set();
  for (const u of useky) {
    const [k, i] = u.slova;
    const [a, b] = u.hranice;
    const od = hranice[a][1];
    const do_ = hranice[b][0];
    if (k === i) {
      if (navic.length && navic.at(-1)[2] === a) {
        navic.at(-1)[1] = do_;
        navic.at(-1)[2] = b;
      } else navic.push([od, do_, b]);
      continue;
    }
    pokryto.add(i - 1);
    // osa samotné řeči: krátké pauzy uvnitř úseku se přeskočí
    const kusy = [];
    for (let j = a; j < b; j++) kusy.push([hranice[j][1], hranice[j + 1][0]]);
    const mluvi = kusy.reduce((s, [x, y]) => s + y - x, 0);
    const naOse = (t, zacatek) => {
      for (const [x, y] of kusy) {
        if (zacatek ? t < y - x - 1e-6 : t <= y - x + 1e-6) return x + t;
        t -= y - x;
      }
      return do_;
    };
    const cast = slova.slice(k, i);
    // poslední slovo před pauzou se protahuje
    const delky = cast.map(
      (s, x) => s.delka * (x === cast.length - 1 ? 1.15 : 1),
    );
    const soucet = delky.reduce((x, y) => x + y, 0);
    let t = 0;
    cast.forEach((s, x) => {
      const start = naOse((t / soucet) * mluvi, true);
      t += delky[x];
      words.push({
        word: s.word,
        start: Number(start.toFixed(3)),
        end: Number(
          Math.max(start, naOse((t / soucet) * mluvi, false)).toFixed(3),
        ),
      });
    });
    const ceka = cast.reduce((x, s) => x + s.delka, 0) * tempo;
    const pomer = mluvi / ceka;
    if ((pomer > 1.45 || pomer < 0.65) && Math.abs(mluvi - ceka) > 0.45)
      nesedi.push({
        od,
        do: do_,
        text: cast.map((s) => s.word).join(" "),
        pomer,
      });
    const pauza = hranice[b][1] - hranice[b][0];
    if (slova[i - 1].za === 0 && pauza > 0.45)
      uprostred.push({ po: slova[i - 1].word, cas: do_, delka: pauza });
  }
  return {
    words,
    tempo,
    rec,
    navic: navic.map(([a, b]) => [a, b]),
    nesedi,
    uprostred,
    bezPauzy: slova
      .slice(0, -1)
      .filter((s, i) => s.za >= 2 && !pokryto.has(i))
      .map((s) => s.word),
    vet: slova.slice(0, -1).filter((s) => s.za >= 2).length,
    pauz: rec.pauzy.length,
  };
};
