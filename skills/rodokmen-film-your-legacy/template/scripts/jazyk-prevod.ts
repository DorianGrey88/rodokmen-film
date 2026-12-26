/**
 * Překlad scénáře: co se překládá, kontrola překladu a složení scénáře v jiném jazyce. Čisté funkce bez knihoven.
 *
 * Překlad je v data/script.<jazyk>.json vedle scénáře. Má jen texty; časy, zvuky a kotvy zůstávají v původním scénáři.
 * U každého textu je i původní znění: když se později změní, kontrola pozná, který překlad zastaral.
 */
import type { Scene, Script, VoiceConfig } from "../src/lib/data";

export type Dvojice = { puvodni: string; preklad: string };
export type PrekladSceny = {
  narrationText: Dvojice;
  onScreenText?: Dvojice;
  title?: Dvojice;
  /** kotva → slovo v přeloženém vyprávění, na které se váže obraz */
  kotvy: Record<string, Dvojice & { n?: number }>;
  /** pauzy ve stejném pořadí jako `breaths` */
  pauzy: (Dvojice & { n?: number })[];
  /** ostatní texty pro diváka, klíč je cesta v `props` (captions.0.title) */
  props: Record<string, Dvojice>;
};
export type Preklad = {
  jazyk: string;
  /** hlas přeložené verze; než se namluví, je "zadny" a film ukazuje titulky */
  voice: Pick<VoiceConfig, "provider" | "voiceId"> & Partial<VoiceConfig>;
  scenes: Record<string, PrekladSceny>;
};

const holeSlovo = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]/gu, "");
export const vyskyt = (text: string, slovo: string) =>
  text.split(/\s+/).filter((w) => holeSlovo(w) === holeSlovo(slovo)).length;

/** Klíče, ve kterých je odkaz nebo název souboru, ne text pro diváka. */
const TECHNICKE =
  /^(at|from|to|src|file|record|records|photo|sound|zvuk|person|osoba|id|color|barva|seed|druh|typ|type|kind)$/;

const textyProps = (props: unknown, kotvy: Set<string>) => {
  const out: [string, string][] = [];
  const jdi = (x: unknown, cesta: string[]) => {
    if (typeof x === "string") {
      const klic = [...cesta].reverse().find((c) => !/^\d+$/.test(c)) ?? "";
      if (TECHNICKE.test(klic) || kotvy.has(x)) return;
      if (/\p{L}/u.test(x) && !/^#[\da-f]{3,8}$|^[\w./-]+\.\w{2,4}$/i.test(x))
        out.push([cesta.join("."), x]);
    } else if (x && typeof x === "object")
      for (const [k, v] of Object.entries(x)) jdi(v, [...cesta, k]);
  };
  jdi(props, []);
  return out;
};

// hotový překlad se nemaže; `puvodni` zůstane staré, dokud ho člověk nepotvrdí, a kontrola to ohlásí
const nova = (puvodni: string, stare?: Dvojice): Dvojice =>
  stare?.preklad ? stare : { puvodni, preklad: "" };

const sablonaSceny = (s: Scene, stare?: PrekladSceny): PrekladSceny => ({
  narrationText: nova(s.narrationText, stare?.narrationText),
  ...(s.onScreenText
    ? { onScreenText: nova(s.onScreenText, stare?.onScreenText) }
    : {}),
  ...(s.title ? { title: nova(s.title, stare?.title) } : {}),
  kotvy: Object.fromEntries(
    s.anchors
      .filter((k) => k.word)
      .map((k) => [k.name, { ...nova(k.word!, stare?.kotvy[k.name]) }]),
  ),
  pauzy: (s.breaths ?? []).map((b, i) => nova(b.after, stare?.pauzy[i])),
  props: Object.fromEntries(
    textyProps(s.props, new Set(s.anchors.map((k) => k.name))).map(([k, t]) => [
      k,
      nova(t, stare?.props[k]),
    ]),
  ),
});

/** Nový soubor překladu, nebo doplnění stávajícího o nové scény. Hotové překlady nechá být. */
export const kPrekladu = (
  script: Script,
  jazyk: string,
  stary?: Preklad | null,
): Preklad => ({
  jazyk,
  voice: stary?.voice ?? { provider: "zadny", voiceId: "", pronounce: {} },
  scenes: Object.fromEntries(
    script.scenes.map((s) => [s.id, sablonaSceny(s, stary?.scenes[s.id])]),
  ),
});

/** Poměr délky textu, od kterého se překlad do původního času scény nejspíš nevejde. */
const DELSI = 1.2;

export const overPreklad = (script: Script, p: Preklad) => {
  const chyby: string[] = [];
  const varovani: string[] = [];
  for (const s of script.scenes) {
    const x = p.scenes[s.id];
    if (!x) {
      chyby.push(
        `${s.id}: v překladu chybí celá scéna (npm run jazyk -- ${p.jazyk} --navrh ji doplní)`,
      );
      continue;
    }
    const ted = sablonaSceny(s);
    const dvojice: [string, Dvojice | undefined, Dvojice | undefined][] = [
      ["vyprávění", ted.narrationText, x.narrationText],
      ["text na obrazovce", ted.onScreenText, x.onScreenText],
      ["název", ted.title, x.title],
      ...Object.keys(ted.kotvy).map((k): [string, Dvojice, Dvojice] => [
        `kotva „${k}“`,
        ted.kotvy[k],
        x.kotvy[k],
      ]),
      ...ted.pauzy.map((b, i): [string, Dvojice, Dvojice] => [
        `pauza ${i + 1}`,
        b,
        x.pauzy[i],
      ]),
      ...Object.keys(ted.props).map((k): [string, Dvojice, Dvojice] => [
        k,
        ted.props[k],
        x.props[k],
      ]),
    ];
    for (const [co, a, b] of dvojice) {
      if (!a?.puvodni) continue;
      if (!b?.preklad?.trim())
        chyby.push(
          `${s.id}: ${co} není přeložené („${a.puvodni.slice(0, 50)}“)`,
        );
      else if (b.puvodni !== a.puvodni)
        chyby.push(
          `${s.id}: ${co} se v původním filmu změnilo, oprav překlad i „puvodni“ (teď: „${a.puvodni.slice(0, 60)}“)`,
        );
    }
    const text = x.narrationText.preklad ?? "";
    if (!text) continue;
    for (const [co, d] of [
      ...Object.entries(x.kotvy).map(([k, d]) => [`kotva „${k}“`, d] as const),
      ...x.pauzy.map((d, i) => [`pauza ${i + 1}`, d] as const),
    ]) {
      if (!d.preklad) continue;
      const n = vyskyt(text, d.preklad);
      if (/\s/.test(d.preklad.trim()))
        chyby.push(`${s.id}: ${co} chce jedno slovo, ne „${d.preklad}“`);
      else if (n < (d.n ?? 1))
        chyby.push(
          `${s.id}: ${co}: slovo „${d.preklad}“ je v překladu ${n}×, chci ${d.n ?? 1}. výskyt`,
        );
      else if (n > 1 && !d.n)
        varovani.push(
          `${s.id}: ${co}: slovo „${d.preklad}“ je v překladu ${n}×, doplň n`,
        );
    }
    if (/\d/.test(text))
      varovani.push(`${s.id}: ve vyprávění jsou číslice, rozepiš je slovy`);
    const pomer = text.length / s.narrationText.length;
    if (pomer > DELSI)
      varovani.push(
        `${s.id}: překlad je o ${Math.round((pomer - 1) * 100)} % delší než originál, scéna se protáhne`,
      );
  }
  return { chyby, varovani };
};

/** Složí scénář v novém jazyce. Kotvy, které v překladu změnily pořadí, se vážou na nová slova; pořadí hlídá `npm run check`. */
export const slozScript = (script: Script, p: Preklad): Script => {
  const out = structuredClone(script);
  out.jazyk = p.jazyk;
  // hlas původního filmu v jiném jazyce neplatí; tempo a ticha ano
  out.voice = {
    ...out.voice,
    pronounce: {},
    languageCode: p.jazyk,
    ...p.voice,
  };
  for (const s of out.scenes) {
    const x = p.scenes[s.id];
    s.narrationText = x.narrationText.preklad;
    if (x.onScreenText) s.onScreenText = x.onScreenText.preklad;
    if (x.title) s.title = x.title.preklad;
    for (const k of s.anchors) {
      const d = x.kotvy[k.name];
      if (!k.word || !d) continue;
      k.word = d.preklad;
      if (d.n) k.n = d.n;
      else delete k.n;
    }
    (s.breaths ?? []).forEach((b, i) => {
      b.after = x.pauzy[i].preklad;
      if (x.pauzy[i].n) b.n = x.pauzy[i].n;
      else delete b.n;
    });
    for (const [cesta, d] of Object.entries(x.props)) {
      const c = cesta.split(".");
      const posledni = c.pop()!;
      const kam = c.reduce<Record<string, unknown>>(
        (o, k) => o[k] as Record<string, unknown>,
        s.props,
      );
      kam[posledni] = d.preklad;
    }
  }
  return out;
};

/** Slova, která vypisuje sám program. Než budou v src/texty.ts, doplní se do kopie filmu. */
const SLOVA: Record<string, string> = {
  sk: `  sk: { animatik: "animatik", vteriny: (s: number) => \`\${s.toFixed(1).replace(".", ",")} s\` },`,
  en: `  en: { animatik: "animatic", vteriny: (s: number) => \`\${s.toFixed(1)} s\` },`,
};
export const JAZYKY = Object.keys(SLOVA);
export const doplnTexty = (texty: string, jazyk: string) => {
  if (new RegExp(`JAZYKY[^;]*\\b${jazyk}\\b`).test(texty)) return texty;
  const nove = texty.replace(
    /(JAZYKY: Record<string, Texty> = \{)([^}]*)\};/,
    (_, a, b) => `${a}\n  ${b.trim().replace(/,?$/, ",")}\n${SLOVA[jazyk]}\n};`,
  );
  if (nove === texty)
    throw new Error(
      `V src/texty.ts se nepodařilo doplnit jazyk „${jazyk}“, přidej ho tam ručně.`,
    );
  return nove;
};
