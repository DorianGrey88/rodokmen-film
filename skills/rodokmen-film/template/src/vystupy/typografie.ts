/** Sazba bez knihoven: používá ji upoutávka, titulky i knížka. Čisté funkce, pravidla jazyků jsou v jazyky.json. */
import jazyky from "./jazyky.json" with { type: "json" };

const NBSP = "\u00a0";

export const pravidlaJazyka = (jazyk: string) =>
  jazyky[jazyk as keyof typeof jazyky] ?? jazyky.cs;

/** Po slově na konci řádku nesmí být zlom (předložka, spojka o jednom písmenu). */
export const drziDalsi = (slovo: string, jazyk = "cs") => {
  const s = slovo.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return s.length === 1 && pravidlaJazyka(jazyk).jednopismenne.includes(s);
};

/** Slovo, kterým titulek nesmí skončit: předložka, člen nebo spojka, za kterou má přijít zbytek věty. */
export const visi = (slovo: string, jazyk = "cs") => {
  if (/[.,!?…;:–]["“”]?$/.test(slovo)) return false;
  const s = slovo.toLowerCase().replace(/[^\p{L}]/gu, "");
  const J = pravidlaJazyka(jazyk);
  return (
    drziDalsi(slovo, jazyk) || J.predlozky.includes(s) || J.spojky.includes(s)
  );
};

/** Doplní pevné mezery: „v kovárně“, „3. května“, „12 kg“, „† 1801“. Text se jinak nemění. */
export const pevneMezery = (text: string, jazyk = "cs") => {
  const J = pravidlaJazyka(jazyk);
  const p = J.jednopismenne;
  const nebo = (x: string[]) => x.map((y) => y.replace(".", "\\.")).join("|");
  let t = text;
  // dvakrát kvůli dvojicím „a v kovárně“
  if (p)
    for (let i = 0; i < 2; i++)
      t = t.replace(
        new RegExp(`(^|[\\s${NBSP}(„“"‚])([${p}])[ ]+(?=\\S)`, "giu"),
        `$1$2${NBSP}`,
      );
  return t
    .replace(/(\d\.) (?=[\p{Ll}\d])/gu, `$1${NBSP}`)
    .replace(
      new RegExp(`(?<!\\p{L})(${nebo(J.zkratky)}) (?=\\S)`, "gu"),
      `$1${NBSP}`,
    )
    .replace(
      new RegExp(
        `(\\d) (?=(?:${nebo(J.jednotky)}|\\d{3})(?![\\p{L}\\d]))`,
        "gu",
      ),
      `$1${NBSP}`,
    )
    .replace(/([*†]) (?=\d)/gu, `$1${NBSP}`)
    .replace(/ (?=–\s)/gu, NBSP);
};

/** Bez háčků a velkých písmen, pro porovnávání. */
export const holy = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
