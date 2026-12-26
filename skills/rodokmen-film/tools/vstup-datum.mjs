/**
 * Data a místa ze stromu nebo z rozhovoru → české texty, kterým rozumí film (template/scripts/lib-rodokmen.ts, rozborData).
 * Co nejde přečíst s jistotou, se nedomýšlí: zůstane jen přibližný rok, nebo nic, a v `potiz` je důvod.
 */
const MESICE = [
  "leden",
  "únor",
  "březen",
  "duben",
  "květen",
  "červen",
  "červenec",
  "srpen",
  "září",
  "říjen",
  "listopad",
  "prosinec",
];
/** GEDCOM, čeština (i 2. pád a zkratky), němčina a slovenština. „Čer“ schválně chybí: může to být červen i červenec. */
const SLOVA = [
  "jan january januar januára led leden ledna jän jänner",
  "feb february februar február februára úno únor února",
  "mar march marec marca bře březen března mär märz",
  "apr april apríl apríla dub duben dubna",
  "may mai máj mája kvě květen května",
  "jun june juni jún júna čvn červen června",
  "jul july juli júl júla čvc červenec července",
  "aug august augusta srp srpen srpna",
  "sep sept september septembra zář září",
  "oct october okt oktober október októbra říj říjen října",
  "nov november novembra lis listopad listopadu",
  "dec december decembra dez dezember pro prosinec prosince",
].map((x) => new Set(x.split(" ")));
const mesicZe = (w) => SLOVA.findIndex((s) => s.has(w.toLowerCase())) + 1;
const DNI = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const napis = (d, m, r) =>
  d && m ? `${d}. ${m}. ${r}` : m ? `${MESICE[m - 1]} ${r}` : String(r);

/** Jedno datum bez předpony. `asi` = rok je jen přibližný. */
const jedno = (vstup) => {
  let t = vstup.trim().replace(/\s+/g, " ");
  const asi = /\?/.test(t);
  if (asi) t = t.replace(/\(\s*\?\s*\)|\?/g, "").trim();
  const ok = (r, m, d, potiz) => {
    if (m && (m > 12 || (d && (d < 1 || d > DNI[m - 1]))))
      return {
        r,
        asi,
        text: napis(0, 0, r),
        potiz: "takový den nebo měsíc neexistuje, beru jen rok",
      };
    return { r, asi, text: napis(d, m, r), potiz };
  };
  let m;
  if ((m = /^(\d{4})$/.exec(t))) return ok(+m[1]);
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t)))
    return ok(+m[1], +m[2], +m[3]);
  if ((m = /^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})$/.exec(t)))
    return ok(+m[3], +m[2], +m[1]);
  if ((m = /^(\d{1,2})[./]\s?(\d{4})$/.exec(t))) return ok(+m[2], +m[1]);
  if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) {
    const [a, b, r] = [+m[1], +m[2], +m[3]];
    if (a > 12 || a === b) return ok(r, b, a);
    if (b > 12) return ok(r, a, b);
    return ok(r, 0, 0, "nejde poznat, co je den a co měsíc, beru jen rok");
  }
  // dvojí letopočet na přelomu roku („1699/00“)
  if ((m = /^(?:\d{1,2}\s)?(?:\p{L}+\s)?(\d{4})\/(\d{2}|\d{4})$/u.exec(t)))
    return { r: +m[1], r2: +m[1] + 1, asi };
  if ((m = /^(?:(\d{1,2})\.?\s)?(\p{L}+)\.?\s(\d{4})$/u.exec(t))) {
    const mes = mesicZe(m[2]);
    if (mes) return ok(+m[3], mes, +(m[1] ?? 0));
  }
  const roky = [...t.matchAll(/(?<!\d)(1\d{3}|20\d{2})(?!\d)/g)];
  return roky.length === 1
    ? {
        r: +roky[0][1],
        asi: true,
        text: roky[0][1],
        potiz: "zápis data neznám, rok beru jako přibližný",
      }
    : null;
};

const PREDPONY = [
  [
    "asi",
    /^(?:abt|about|cal|est|circa|cca|ca|c|asi kolem|asi|kolem|okolo|zhruba|přibližně|~|≈)\.?\s*(?=[\d\p{L}])/iu,
  ],
  ["pred", /^(?:bef|before|to|před|nejpozději|do)\.?\s+/i],
  ["po", /^(?:aft|after|from|po|nejdříve|od)\.?\s+/i],
];
const MEZI = [
  /^(?:bet|between)\.?\s+(.+?)\s+and\s+(.+)$/i,
  /^from\s+(.+?)\s+to\s+(.+)$/i,
  /^mezi\s+(?:lety\s+)?(.+?)\s+a\s+(.+)$/i,
  /^(\d{4})\s*[–-]\s*(\d{4})$/,
];

/**
 * @returns null, když je vstup prázdný; jinak { text, druh, od, do, potiz? }.
 * text === "" znamená, že z data nejde použít nic (důvod je v `potiz`).
 */
export const datum = (vstup, letos = new Date().getFullYear()) => {
  let t = String(vstup ?? "").trim();
  if (!t) return null;
  const nic = (potiz) => ({ text: "", druh: null, od: null, do: null, potiz });
  if (/@#D(?:FRENCH|HEBREW|ROMAN|UNKNOWN)|^(?:FRENCH_R|HEBREW)\b/i.test(t))
    return nic("jiný kalendář, převeď datum ručně");
  t = t
    .replace(/@#D[A-Z ]+@/gi, "")
    .replace(/\b(?:GREGORIAN|JULIAN)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (/\b(?:B\.?C\.?|BCE)$/.test(t)) return nic("datum před naším letopočtem");
  let vyklad = false;
  const int = /^INT\s+(.*?)\s*\(.*\)$/i.exec(t);
  if (int) [t, vyklad] = [int[1], true];
  else if (/^\(.+\)$/.test(t)) [t, vyklad] = [t.slice(1, -1), true];
  t = t.replace(/\b(?:v roce|roku|rokem|r\.)\s+(?=\d)/gi, "");
  const budouci = (r) => r > letos;

  for (const re of MEZI) {
    const m = re.exec(t);
    if (!m) continue;
    const [a, b] = [jedno(m[1]), jedno(m[2])];
    if (!a || !b) break;
    if (budouci(a.r) || budouci(b.r)) return nic("rok je v budoucnosti");
    const [x, y] = [Math.min(a.r, b.r), Math.max(a.r, b.r2 ?? b.r)];
    if (x === y) return { text: String(x), druh: "presne", od: x, do: x };
    return {
      text: `mezi ${x} a ${y}`,
      druh: "mezi",
      od: x,
      do: y,
      potiz: a.r > b.r ? "roky byly v opačném pořadí" : (a.potiz ?? b.potiz),
    };
  }
  let druh = "presne";
  for (const [d, re] of PREDPONY)
    if (re.test(t)) {
      druh = d;
      t = t.replace(re, "");
      break;
    }
  const a = jedno(t);
  if (!a) return nic("datum nejde přečíst");
  if (budouci(a.r)) return nic("rok je v budoucnosti");
  if (a.r2)
    return { text: `mezi ${a.r} a ${a.r2}`, druh: "mezi", od: a.r, do: a.r2 };
  if (druh === "pred")
    return { text: `před ${a.text}`, druh, od: null, do: a.r, potiz: a.potiz };
  if (druh === "po")
    return { text: `po ${a.text}`, druh, od: a.r, do: null, potiz: a.potiz };
  if (druh === "asi" || a.asi || vyklad)
    return {
      text: `asi ${a.text}`,
      druh: "asi",
      od: a.r - 5,
      do: a.r + 5,
      potiz: a.potiz,
    };
  return { text: a.text, druh, od: a.r, do: a.r, potiz: a.potiz };
};

/** Rok do zkrácených let života: „asi 1890“, „před 1700“, „1890“. */
const PRED_ROKEM = { asi: "asi ", pred: "před ", po: "po ", presne: "" };
export const jenRok = (d) =>
  !d?.text
    ? ""
    : d.druh === "mezi"
      ? d.text
      : PRED_ROKEM[d.druh] + /\d{4}$/.exec(d.text)[0];

/** „Holice 112, Pardubice, Česko“ → { nazev: "Holice", dum: "112", dal: "Pardubice" } */
export const misto = (vstup) => {
  const casti = String(vstup ?? "")
    .split(",")
    .map((x) => x.replace(/[()]/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (!casti.length) return null;
  // „čp. 5, Holice“: dům napsaný před obcí
  const domek = /^(?:č\.?\s?p\.?|č\.|No\.?|Nr\.?)?\s*(\d+[a-z]?)$/i;
  let dum = null;
  if (casti.length > 1 && domek.test(casti[0]))
    dum = domek.exec(casti.shift())[1];
  let nazev = casti[0];
  const m = /^(.*?\D)\s*(?:č\.?\s?p\.?|č\.|No\.?|Nr\.?)?\s*(\d+)$/i.exec(nazev);
  if (m)
    [nazev, dum] = [
      m[1].replace(/\s*(?:č\.?\s?p\.?|č\.|No\.?|Nr\.?)\s*$/i, "").trim(),
      m[2],
    ];
  else if (casti[1] && domek.test(casti[1]))
    dum = domek.exec(casti.splice(1, 1)[0])[1];
  return { nazev, dum, dal: casti[1] ?? "" };
};
