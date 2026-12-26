/**
 * Kontakty ve volném textu: e-mail, telefon, adresa s PSČ, webový odkaz. Do filmu nepatří, ať jsou čí chtějí.
 * Bez knihoven; používá to kontrola soukromí filmu i převod GEDCOM (tools/vstup-gedcom.mjs skillu).
 */
const EMAIL = /[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)+/giu;
const TELEFON =
  /(?<![\d.,/-])(?:(?:\+|00)\d{1,3}[ -]?\d{3}[ -]?\d{3}[ -]?\d{2,4}|(?!\d{3} 000 000)[2-7]\d{2}[ -]\d{3}[ -]\d{3}|[67]\d{8})(?![\d/])|(?<!\p{L})(?:tel(?:efon(?:n[íi] číslo)?)?|mobil|gsm)\.?:?\s*(?:č\.\s*)?\+?\d[\d /-]{5,}\d/giu;
const PSC = /(?<![\d/])\d{3} \d{2} (?=\p{Lu}\p{Ll}{2,})/gu;
const WEB = /(?:https?:\/\/|www\.)[^\s<>„“"]+/giu;
/** „Dlouhá 12, Pardubice“: nejspíš adresa, ale stejně vypadá i starý dům v matrice, proto se na ni jen upozorní. */
const ULICE =
  /(?<!\p{L})\p{Lu}\p{Ll}{2,}(?: \p{L}{2,}){0,2} \d{1,3}(?:\/\d{1,4})?\p{Ll}?, \p{Lu}\p{Ll}{2,}/u;

/** @returns {{ co: string, od: number, do: number }[]} */
export const najdiKontakty = (text) =>
  [
    ["e-mail", EMAIL],
    ["telefon", TELEFON],
    ["adresa s PSČ", PSC],
  ].flatMap(([co, r]) =>
    [...text.matchAll(r)].map((m) => ({
      co: /** @type {string} */ (co),
      od: m.index,
      do: m.index + m[0].length,
    })),
  );
export const vypadaJakoAdresa = (text) => ULICE.test(text);

/**
 * Vynechá větu nebo řádek s kontaktem celý: vedle telefonu bývá i adresa. Webový odkaz zmizí sám, věta kolem něj zůstane.
 * @returns {{ text: string, vynechano: number }}
 */
export const bezKontaktu = (text) => {
  let vynechano = 0;
  const radky = text.split("\n").map((radek) => {
    const bezWebu = radek.replace(WEB, () => {
      vynechano++;
      return "";
    });
    if (!najdiKontakty(bezWebu).length) return bezWebu;
    return bezWebu
      .split(/(?<=[.!?…])\s+(?=[\p{Lu}„+\d])/u)
      .filter((veta) => {
        const ma = najdiKontakty(veta).length > 0;
        if (ma) vynechano++;
        return !ma;
      })
      .join(" ");
  });
  return vynechano
    ? {
        text: radky
          .map((r) => r.replace(/[ \t]+/g, " ").trim())
          .join("\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim(),
        vynechano,
      }
    : { text, vynechano };
};
