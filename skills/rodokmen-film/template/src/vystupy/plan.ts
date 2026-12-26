/**
 * Plán upoutávky na výšku (data/upoutavka.json): tvar a výpočet časů. Kontrola je ve scripts/upoutavka-kontrola.ts.
 */
import type { CamKey } from "../lib/camera";

export const VYSKA = { w: 1080, h: 1920 };
/**
 * Bezpečná zóna: mimo ni telefon ukazuje tlačítka, jméno účtu a popisek. Je to opatrný odhad společný pro běžné
 * aplikace, ty ho občas mění. Texty a to, na co se má divák dívat, patří dovnitř.
 */
export const ZONA = { nahore: 270, dole: 400, vlevo: 70, vpravo: 150 };
/** nejmenší zvětšení, při kterém obraz filmu 1920 × 1080 vyplní celou výšku */
export const NEJMENSI_Z = VYSKA.h / 1080;

export type Zaber = {
  /** id scény filmu */
  scena: string;
  /** odkud ve scéně: vteřiny, nebo kotva a posun */
  od: number | { kotva: string; s?: number };
  delka: number;
  /**
   * Vlastní kamera: `s` = vteřina záběru, x a y = na co míří, z = zvětšení.
   * Scéna z registru na výšku: souřadnice kulisy. Ostatní: bod v hotovém obrazu filmu a z aspoň 1,78.
   */
  kamera: ({ s: number } & Omit<CamKey, "t">)[];
  text?: string;
  /** kdy text přijde (s záběru, výchozí 0) */
  textOd?: number;
  misto?: "nahore" | "dole";
};
export type Upoutavka = {
  /** co se nesmí prozradit, jednou větou; jen pro štáb, nikde se neukáže */
  pointa: string;
  /** slova nebo začátky slov, která v upoutávce nesmějí zaznít ani být vidět */
  neprozradit: string[];
  zabery: Zaber[];
  /** kousky hotového hlasu z filmu: od slova do slova, `v` = kdy zazní (s upoutávky) */
  hlas?: {
    scena: string;
    od: string;
    odN?: number;
    do: string;
    doN?: number;
    v: number;
  }[];
  hudba?: { file: string; startSeconds?: number; volume: number } | null;
  /** závěrečná karta přes poslední záběr */
  karta: { nazev: string; radek?: string; delka: number };
};

/** Délka celku a začátky záběrů ve vteřinách. Poslední záběr zůstane stát pod závěrečnou kartou. */
export const casyUpoutavky = (u: Upoutavka) => {
  let t = 0;
  const zabery = u.zabery.map((z, i) => {
    const delka = z.delka + (i === u.zabery.length - 1 ? u.karta.delka : 0);
    const x = { ...z, zacatek: t, delka };
    t += delka;
    return x;
  });
  return { zabery, celkem: t, karta: t - u.karta.delka };
};
