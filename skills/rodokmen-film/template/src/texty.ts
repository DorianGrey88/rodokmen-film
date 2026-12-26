/**
 * Texty, které vidí divák a které nejsou ve scénáři. Jediné místo v kódu, kde smí být: do komponent žádný nápis nepatří.
 * Vyprávění, jména, letopočty a nápisy na předmětech jsou v data/script.json (komponenta je dostane jako vstup).
 *
 * Nový jazyk: přidej blok se stejnými klíči (hlídá to překladač) a do data/script.json napiš "jazyk": "sk".
 * Zatím je jen čeština.
 */
import { script } from "./lib/data";

const cs = {
  /** rozpracovaná scéna bez kresby */
  animatik: "animatik",
  /** čas v záhlaví animatiku */
  vteriny: (s: number) => `${s.toFixed(1).replace(".", ",")} s`,
};

export type Texty = typeof cs;
export const JAZYKY: Record<string, Texty> = { cs };
export const texty = JAZYKY[script.jazyk ?? "cs"] ?? cs;
