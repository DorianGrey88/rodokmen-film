/** Kontrola hotových titulků. Čistá funkce bez knihoven. */
import { MEZE, casTitulku, type Titulek } from "../src/vystupy/titulky";

/** Co je na titulcích špatně: rychlost čtení, délka řádku, překryv. */
export const vadyTitulku = (t: Titulek[]) =>
  t.flatMap((x, i) => {
    const out: string[] = [];
    const d = x.to - x.from;
    const kde = `${casTitulku(x.from, ",").slice(3, 8)} „${x.text.replaceAll("\n", " / ")}“`;
    const rychlost = x.text.length / d;
    if (rychlost > MEZE.znakuZaS + 3)
      out.push(
        `${kde}: ${Math.round(rychlost)} znaků za vteřinu, nestihne se přečíst`,
      );
    if (d < 0.9) out.push(`${kde}: jen ${d.toFixed(1).replace(".", ",")} s`);
    if (x.text.split("\n").length > MEZE.radku)
      out.push(`${kde}: víc než dva řádky`);
    if (x.text.split("\n").some((r) => r.length > MEZE.radek))
      out.push(`${kde}: řádek delší než ${MEZE.radek} znaků`);
    if (t[i + 1] && x.to > t[i + 1].from) out.push(`${kde}: překrývá další`);
    return out;
  });

/** Scény, ve kterých film už sám ukazuje text vyprávění. Vpálením by divák četl totéž dvakrát přes sebe. */
export const dvojiTitulky = (
  sceny: { id: string; narrationText: string }[],
  ukazuje: (id: string) => boolean,
): string | null => {
  const s = sceny.filter((x) => x.narrationText.trim() && ukazuje(x.id));
  return s.length
    ? `Film už titulky s vyprávěním v obraze má (${s.map((x) => x.id).join(", ")}), vpálené by se přes ně napsaly podruhé. Když je chceš vpálit takhle, nastav v data/script.json voice.captions na "off", udělej film znovu (npm run film) a potom vpaluj. Soubory SRT a VTT jsou hotové, ty nevadí.`
    : null;
};
