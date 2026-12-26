/**
 * Podklady vyrobené bez skillu rodokmen (tools/vstup.mjs skillu: GEDCOM, nebo rozhovor a fotky).
 * Tady se jen pozná, že o ně jde a že jsou aktuální, a upraví se měřítka připravenosti: rodina, která má místo matrik
 * vzpomínky a pár fotek, nesmí dostat radu „doplň osm výřezů zápisů“.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ChybaFilmu, ctiJson, type Film } from "./lib-rodokmen";

export type Vstup = { druh: "gedcom" | "rucne" };
const PREVOD =
  "Spusť znovu převod ze skillu: node <skill>/tools/vstup.mjs <složka podkladů>";

/** null = film stojí na projektu skillu rodokmen. */
export const nactiVstup = (film: Film): Vstup | null => {
  const f = (x: string) => path.join(film.rodokmen, x);
  if (!fs.existsSync(f("vstup.json"))) {
    if (fs.existsSync(f("rodina.json")))
      throw new ChybaFilmu(`Podklady ještě nejsou převedené. ${PREVOD}`);
    return null;
  }
  const v = ctiJson<{
    verze?: number;
    druh?: Vstup["druh"];
    otisky?: Record<string, string>;
  }>(f("vstup.json"));
  if (v.verze !== 1 || !v.druh || !v.otisky)
    throw new ChybaFilmu(
      `Podklady jsou z jiné verze skillu, než film zná. ${PREVOD}`,
    );
  for (const [soubor, otisk] of Object.entries(v.otisky)) {
    const ted = fs.existsSync(f(soubor))
      ? createHash("sha256")
          .update(fs.readFileSync(f(soubor)))
          .digest("hex")
          .slice(0, 20)
      : null;
    if (ted !== otisk)
      throw new ChybaFilmu(
        `Soubor ${soubor} se od posledního převodu změnil. ${PREVOD}`,
      );
  }
  return { druh: v.druh };
};

/** Slova, která jako minulý čas jen vypadají, a slovesa, která sama děj nenesou. */
const NENI_DEJ =
  /^(?:ne)?(?:byl|měl|mohl|chtěl|uměl)[aoiy]?$|^(?:škol|stodol|skál|sil|síl|skříňul|chvíl)a$|^(?:jestli|neboli|čili|\p{L}*koli|celý|kostel|stůl|úl|důl|půl|popel|anděl|přítel|učitel|ředitel|manžel|jídlo|světlo|kolo|máslo|sedlo|křídlo|mýdlo|zrcadlo|divadlo|sádlo|číslo|heslo|čelo|tělo|málo)$/iu;
/** Děje se ve vzpomínce něco? Odhad podle minulého času: „odnesl jen kleště“ ano, „byl hodný“ ne. */
export const maDej = (text: string): boolean => {
  const slova = text.match(/\p{L}+/gu) ?? [];
  return (
    slova.length >= 6 &&
    slova.some((s) => /\p{L}{2}l[aoiy]?$/iu.test(s) && !NENI_DEJ.test(s))
  );
};

type Meritko = {
  nazev: string;
  hodnota: number;
  kratky: number;
  cely: number;
  rada: string;
};
const DOPLN = "(rodina.json v podkladech, potom převod).";
/** Prahy jsou odhad, stejně jako u rodokmenu: [krátký, celý, rada]. */
const JINAK: Record<Vstup["druh"], Record<string, [number, number, string]>> = {
  gedcom: {
    "Souvislá linie hlavního rodu (generace)": [
      1,
      4,
      "Zvol jiný hlavní rod (vetve.hlavni), nebo doplň předky do stromu.",
    ],
    "Z toho doloženo matrikou": [
      0,
      3,
      "Údaje ze stromu nikdo neověřil. Hlavní postavy dolož zápisem (skill rodokmen) a označ „dolozeni“: „matrika“.",
    ],
    // jeden člověk a dvě vzpomínky stačí i tomu, kdo přišel se stromem
    "Rody s aspoň 3 generacemi": [
      0,
      3,
      "Celý film potřebuje aspoň tři delší linie.",
    ],
  },
  rucne: {
    "Souvislá linie hlavního rodu (generace)": [
      1,
      3,
      `Doplň rodiče a prarodiče ${DOPLN}`,
    ],
    "Z toho doloženo matrikou": [
      0,
      0,
      "Film stojí na vyprávění rodiny, ne na zápisech.",
    ],
    "Rody s aspoň 3 generacemi": [
      0,
      1,
      "Celý film potřebuje aspoň jednu delší linii.",
    ],
  },
};
const SPOLECNE: Record<string, [number, number, string]> = {
  "Kandidáti na scénu": [
    2,
    8,
    `Chybí příběhy: udělej rozhovor podle reference/pametnik.md a zapiš vzpomínky ${DOPLN}`,
  ],
  Zajímavosti: [2, 8, `Přidej vzpomínky ${DOPLN}`],
  "Kapitoly příběhu rodu": [0, 0, "Osnovu napíše scenárista z podkladů."],
  "Slova v příběhu rodu": [0, 0, "Osnovu napíše scenárista z podkladů."],
  "Výřezy zápisů použitelné ve filmu": [
    0,
    0,
    "Zápisy z matrik umí připravit skill rodokmen.",
  ],
  "Místa se souřadnicemi": [0, 4, `Pro mapu přidej místa („mista“) ${DOPLN}`],
  "Přesuny rodič → dítě": [
    0,
    2,
    "Rod se nestěhuje: počítej s filmem bez mapy, není to překážka.",
  ],
  "Vzpomínky rodiny": [2, 8, `Zapiš vzpomínky (kdo, kdy, o kom) ${DOPLN}`],
};
export const upravMeritka = (
  vstup: Vstup | null,
  meritka: Meritko[],
): Meritko[] =>
  vstup
    ? meritka.map((m) => {
        const j = JINAK[vstup.druh][m.nazev] ?? SPOLECNE[m.nazev];
        return j ? { ...m, kratky: j[0], cely: j[1], rada: j[2] } : m;
      })
    : meritka;
