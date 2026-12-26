/**
 * Titulky pro diváky: rozdělení řeči na titulky, popisy zvuků pro nedoslýchavé, zápis SRT a VTT. Čisté funkce bez knihoven.
 * Časy slov už mají v sobě úvodní ticho i pauzy (lib/voice.ts), sem přicházejí ve vteřinách celého filmu.
 *
 * Meze vycházejí z běžné praxe titulkování: dva řádky po 42 znacích, nejvýš 17 znaků za vteřinu, aspoň 1,2 s na obrazovce.
 */
import { pravidlaJazyka, visi } from "./typografie";

export type Slovo = { word: string; start: number; end: number };
export type Titulek = {
  from: number;
  to: number;
  /** řádky oddělené \n */
  text: string;
  /** "zvuk" = jen popis zvuku v hranatých závorkách */
  druh: "rec" | "zvuk";
  /** dole je zrovna jméno osoby, titulek musí jinam */
  nahore?: boolean;
};
export type Zvuk = { from: number; to: number; text: string };

export const MEZE = {
  radek: 42,
  radku: 2,
  znakuZaS: 17,
  nejmenS: 1.2,
  nejvicS: 6.5,
  /** mezera mezi titulky, ať je vidět, že se text změnil */
  mezeraS: 0.084,
  /** o kolik smí titulek přežít poslední slovo */
  dozvukS: 0.9,
  /** delší odmlka titulek ukončí */
  odmlkaS: 0.7,
};

const spoj = (w: Slovo[]) => w.map((x) => x.word).join(" ");
const KONEC_VETY = /[.!?…]["“”]?$/;
const CARKA = /[,;:–]["“”]?$/;
/** před spojkou se dobře dělí řádek */
const jeSpojka = (slovo: string, jazyk: string) =>
  pravidlaJazyka(jazyk).spojky.includes(slovo.toLowerCase());

/** Nejlepší místo k rozdělení: za čárkou, před spojkou, co nejblíž středu. Vrací počet slov v první části. */
const rez = (
  slova: string[],
  jazyk: string,
  smi: (prvni: string, druha: string) => boolean = () => true,
) => {
  const cele = slova.join(" ").length;
  let nej = -1;
  let cena = Infinity;
  for (let i = 1; i < slova.length; i++) {
    const prvni = slova.slice(0, i).join(" ");
    const druha = slova.slice(i).join(" ");
    if (!smi(prvni, druha)) continue;
    const c =
      Math.abs(prvni.length - cele / 2) / cele +
      (KONEC_VETY.test(slova[i - 1])
        ? -0.5
        : CARKA.test(slova[i - 1])
          ? -0.25
          : jeSpojka(slova[i], jazyk)
            ? -0.1
            : 0) +
      (visi(slova[i - 1], jazyk) ? 2 : 0);
    if (c < cena) [cena, nej] = [c, i];
  }
  return nej;
};

/** Rozdělí text do nejvýš dvou řádků tak, aby spodní nezůstal o jednom slově a předložka na konci. */
export const naRadky = (text: string, jazyk = "cs", max = MEZE.radek) => {
  if (text.length <= max) return text;
  const s = text.split(" ");
  const i = rez(s, jazyk, (a, b) => a.length <= max && b.length <= max);
  return i < 0 ? null : `${s.slice(0, i).join(" ")}\n${s.slice(i).join(" ")}`;
};

/** Řeč → titulky. */
export const titulkyReci = (words: Slovo[], jazyk = "cs"): Titulek[] => {
  // 1. celky: věty a místa, kde vypravěč zmlkne
  const celky: Slovo[][] = [];
  words.forEach((w, i) => {
    const pred = words[i - 1];
    if (
      !pred ||
      KONEC_VETY.test(pred.word) ||
      w.start - pred.end > MEZE.odmlkaS
    )
      celky.push([]);
    celky.at(-1)!.push(w);
  });
  // předložka před odmlkou patří k tomu, co přijde po ní („Za | oknem začíná den“); bez hlasu jsou odmlky jen odhad
  for (let i = 0; i < celky.length - 1; i++)
    while (celky[i].length && visi(celky[i].at(-1)!.word, jazyk)) {
      const w = celky[i].pop()!;
      const t = celky[i + 1][0].start;
      celky[i + 1].unshift({ ...w, start: Math.max(w.start, t - 0.3), end: t });
    }
  // 2. dlouhé rozdělit
  const vejde = (c: Slovo[]) =>
    naRadky(spoj(c), jazyk) !== null &&
    c.at(-1)!.end - c[0].start <= MEZE.nejvicS;
  const del = (c: Slovo[]): Slovo[][] => {
    if (c.length < 2 || vejde(c)) return [c];
    const i = rez(
      c.map((x) => x.word),
      jazyk,
    );
    return [...del(c.slice(0, i)), ...del(c.slice(i))];
  };
  // 3. kratičké sousedy spojit
  const dily = celky.filter((c) => c.length).flatMap(del);
  const kusy = dily.reduce<Slovo[][]>((out, c, i) => {
    const m = out.at(-1);
    // krátká věta smí stát sama, když na ni zbývá čas; pointu by spojení prozradilo dřív, než zazní
    const kratky = (x: Slovo[], dal?: Slovo[]) =>
      (dal?.[0].start ?? Infinity) - x[0].start < MEZE.nejmenS + MEZE.mezeraS;
    if (
      m &&
      (kratky(m, c) || kratky(c, dily[i + 1])) &&
      c[0].start - m.at(-1)!.end < MEZE.odmlkaS &&
      vejde([...m, ...c])
    )
      m.push(...c);
    else out.push([...c]);
    return out;
  }, []);
  // 4. časy: titulek smí chvíli přežít řeč, když je potřeba na čtení
  return kusy.map((c, i) => {
    const text = spoj(c);
    const from = c[0].start;
    const rec = c.at(-1)!.end;
    const treba = Math.max(MEZE.nejmenS, text.length / MEZE.znakuZaS);
    const dalsi = (kusy[i + 1]?.[0].start ?? Infinity) - MEZE.mezeraS;
    const to = Math.min(
      dalsi,
      Math.max(rec + 0.25, Math.min(from + treba, rec + MEZE.dozvukS)),
    );
    return { from, to, text: naRadky(text, jazyk) ?? text, druh: "rec" };
  });
};

/** Stejný zvuk krátce po sobě je jeden popis („údery kladiva“), ne pět. */
export const slucZvuky = (zvuky: Zvuk[], mezeraS = 2.5): Zvuk[] => {
  const out: Zvuk[] = [];
  for (const z of [...zvuky].sort((a, b) => a.from - b.from)) {
    const m = out.filter((x) => x.text === z.text).at(-1);
    if (m && z.from - m.to < mezeraS) m.to = Math.max(m.to, z.to);
    else out.push({ ...z });
  }
  return out;
};

/**
 * Přidá popisy zvuků. Přednost má řeč: popis si najde volné místo, jinak se připíše nad jednořádkový titulek.
 * Co se nevejde nikam, vrátí ve `vynechane`, ať to člověk vidí a rozhodne.
 */
export const sPopisyZvuku = (rec: Titulek[], zvuky: Zvuk[]) => {
  const out = rec.map((t) => ({ ...t }));
  const vynechane: Zvuk[] = [];
  const DRZI = 2.5;
  /** samotný popis zvuku se přečte rychleji než věta */
  const STACI = 0.95;
  for (const z of slucZvuky(zvuky)) {
    const text = `[${z.text}]`;
    const okoli = [...out].sort((a, b) => a.from - b.from);
    // volné okno, které začne nejpozději 1,5 s po zvuku a chvíli vydrží
    let od = z.from;
    let hotovo = false;
    while (od <= z.from + 1.5) {
      const pres = okoli.find(
        (t) => t.from < od + STACI + MEZE.mezeraS && t.to > od,
      );
      if (!pres) {
        const dalsi = okoli.find((t) => t.from >= od)?.from ?? Infinity;
        out.push({
          from: od,
          to: Math.min(
            dalsi - MEZE.mezeraS,
            od + Math.max(MEZE.nejmenS, Math.min(DRZI, z.to - od)),
          ),
          text,
          druh: "zvuk",
        });
        hotovo = true;
        break;
      }
      od = pres.to + MEZE.mezeraS;
    }
    if (hotovo) continue;
    const t = okoli.find((x) => x.to > z.from && x.from <= z.from + 1.5);
    const cil = t && out.find((x) => x.from === t.from && x.to === t.to);
    if (cil?.druh === "zvuk" && cil.text.length + text.length < MEZE.radek)
      cil.text = `${cil.text.slice(0, -1)}, ${z.text}]`;
    else if (
      cil?.druh === "rec" &&
      !cil.text.includes("\n") &&
      (cil.text.length + text.length) / (cil.to - cil.from) <= MEZE.znakuZaS + 3
    )
      cil.text = `${text}\n${cil.text}`;
    else vynechane.push(z);
  }
  return { titulky: out.sort((a, b) => a.from - b.from), vynechane };
};

export const casTitulku = (s: number, carka: string) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const d = (n: number, k = 2) => String(n).padStart(k, "0");
  return `${d(Math.floor(ms / 3600000))}:${d(Math.floor(ms / 60000) % 60)}:${d(Math.floor(ms / 1000) % 60)}${carka}${d(ms % 1000, 3)}`;
};

/** SRT. Značka na začátku souboru (BOM) pomáhá starším televizím poznat háčky a čárky. */
export const srt = (t: Titulek[]) =>
  `\ufeff${t
    .map(
      (x, i) =>
        `${i + 1}\r\n${casTitulku(x.from, ",")} --> ${casTitulku(x.to, ",")}\r\n${x.text.replaceAll("\n", "\r\n")}\r\n`,
    )
    .join("\r\n")}`;

export const vtt = (t: Titulek[], jazyk = "cs") =>
  `WEBVTT\nLanguage: ${jazyk}\n\n${t
    .map(
      (x, i) =>
        `${i + 1}\n${casTitulku(x.from, ".")} --> ${casTitulku(x.to, ".")}${x.nahore ? " line:8%" : ""}\n${x.text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}\n`,
    )
    .join("\n")}`;
