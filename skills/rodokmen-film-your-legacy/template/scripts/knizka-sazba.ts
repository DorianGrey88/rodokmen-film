/** Sazba knížky: z údajů udělá stránku HTML, kterou prohlížeč vytiskne do PDF. Čisté funkce bez knihoven. */
import { pevneMezery } from "../src/vystupy/typografie";

export type ObrazekKnizky = {
  /** kotva scény a posun, nebo vteřina scény */
  kotva?: string;
  s?: number;
  popisek?: string;
};
export type Kapitola = {
  scena: string;
  nadpis: string;
  /** text ke čtení; prázdný řádek = nový odstavec. Vyprávění z filmu je psané do ucha, do knížky ho uprav. */
  text: string;
  obrazky: ObrazekKnizky[];
  /** odkud to víme: matrika, kronika, kdo to vyprávěl */
  prameny: string[];
};
export type Knizka = {
  nazev: string;
  podtitul?: string;
  /** "a4" a "a5" na šířku, "ctverec" 210 × 210 mm */
  format: "a4" | "a5" | "ctverec";
  /** přesah pro tiskárnu v mm: doma 0, do tiskárny obvykle 3 */
  spadavkaMm: number;
  uvod: string;
  kapitoly: Kapitola[];
  lide: { jmeno: string; popis: string }[];
  /** poslední stránka: kdo knížku vyrobil, pro koho, rok, licence */
  tiraz: string[];
  jazyk?: string;
};

export const FORMATY = {
  a4: { w: 297, h: 210, pismo: 17 },
  a5: { w: 210, h: 148, pismo: 12 },
  ctverec: { w: 210, h: 210, pismo: 13.5 },
} as const;

const NADPISY: Record<string, { prameny: string; lide: string; bez: string }> =
  {
    cs: {
      prameny: "Odkud to víme",
      lide: "Kdo je kdo",
      bez: "pramen není uvedený",
    },
    sk: {
      prameny: "Odkiaľ to vieme",
      lide: "Kto je kto",
      bez: "prameň nie je uvedený",
    },
    en: { prameny: "How we know", lide: "Who is who", bez: "no source given" },
  };

const esc = (t: string) =>
  t.replace(
    /[&<>"]/g,
    (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]!,
  );

/** Kolik bodů na palec má obrázek široký `px` přes celou stránku. */
export const dpi = (k: Pick<Knizka, "format" | "spadavkaMm">, px: number) =>
  Math.round(px / ((FORMATY[k.format].w + 2 * k.spadavkaMm) / 25.4));

export const vadyKnizky = (k: Knizka) => {
  const chyby: string[] = [];
  const varovani: string[] = [];
  if (!FORMATY[k.format])
    chyby.push(
      `formát „${k.format}“ neznám, umím ${Object.keys(FORMATY).join(", ")}`,
    );
  if (!(k.spadavkaMm >= 0 && k.spadavkaMm <= 5))
    chyby.push("spadavkaMm má být 0 až 5");
  if (!k.nazev?.trim()) chyby.push("chybí název");
  if (!k.kapitoly?.length) chyby.push("knížka nemá žádnou kapitolu");
  for (const x of k.kapitoly ?? []) {
    if (!x.obrazky?.length) chyby.push(`${x.nadpis}: chybí obrázek`);
    if (!x.text?.trim()) chyby.push(`${x.nadpis}: chybí text`);
    if (!x.prameny?.some((p) => p.trim()))
      varovani.push(`${x.nadpis}: není napsané, odkud to víme`);
    if (/[^.]\.\.\.|(^|\s)["']\p{L}|\s-\s/mu.test(x.text))
      varovani.push(
        `${x.nadpis}: oprav znaménka na „české uvozovky“, výpustku … a pomlčku –`,
      );
  }
  if (!k.tiraz?.some((t) => t.trim()))
    varovani.push("tiráž je prázdná: kdo, kdy a pro koho knížku vyrobil");
  return { chyby, varovani };
};

export type Oddil = { html: string; strana?: "leva" | "prava" };
const PRAZDNA = '<section class="prazdna"></section>';

/**
 * Poskládá oddíly za sebe. Prohlížeč neumí začít kapitolu vždy na levé straně, proto dostane počty stran jednotlivých
 * oddílů (změří se tiskem každého zvlášť) a prázdné strany doplní sám. Celek je násobek čtyř kvůli vazbě; prázdné
 * strany navíc jsou až za tiráží, uprostřed by vypadaly jako chyba tisku.
 */
export const poskladej = (oddily: Oddil[], stran: number[]) => {
  let s = 0;
  const out: string[] = [];
  oddily.forEach((o, i) => {
    const prazdnych =
      o.strana && (s % 2 === 0) !== (o.strana === "prava") ? 1 : 0;
    out.push(PRAZDNA.repeat(prazdnych), o.html);
    s += prazdnych + stran[i];
  });
  const konec = (4 - (s % 4)) % 4;
  out.push(PRAZDNA.repeat(konec));
  return { html: out.join("\n"), stran: s + konec };
};

/** Obrázky: pole cest (URL) ve stejném pořadí jako v kapitolách. */
export const sazba = (k: Knizka, obrazky: string[][]) => {
  const jazyk = k.jazyk ?? "cs";
  const N = NADPISY[jazyk] ?? NADPISY.cs;
  const F = FORMATY[k.format];
  const S = k.spadavkaMm;
  const t = (x: string) => esc(pevneMezery(x.trim(), jazyk));
  const odstavce = (x: string) =>
    x
      .split(/\n\s*\n/)
      .filter((o) => o.trim())
      .map((o) => `<p>${t(o)}</p>`)
      .join("\n");
  // okraje: u hřbetu širší, aby text nezmizel ve vazbě
  const hrbet = F.w * 0.115 + S;
  const vnejsi = F.w * 0.085 + S;
  const svisle = F.h * 0.115 + S;
  const obrVyska = ((F.w + 2 * S) * 9) / 16;
  const obrStranka = (src: string, popisek?: string) => {
    return `<section class="obraz"><img src="${src}" alt="">${popisek ? `<p class="popisek">${t(popisek)}</p>` : ""}</section>`;
  };
  const stranka = (obsah: string) => `<!doctype html>
<html lang="${jazyk}"><head><meta charset="utf-8"><title>${esc(k.nazev)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=block">
<style>
@page { size: ${F.w + 2 * S}mm ${F.h + 2 * S}mm; margin: ${svisle}mm ${vnejsi}mm ${svisle}mm ${hrbet}mm;
  @bottom-right { content: counter(page); font: 400 ${F.pismo * 0.75}pt "EB Garamond"; color: #6b5338; padding-bottom: ${S / 2}mm } }
@page :left { margin-left: ${vnejsi}mm; margin-right: ${hrbet}mm;
  @bottom-right { content: none } @bottom-left { content: counter(page); font: 400 ${F.pismo * 0.75}pt "EB Garamond"; color: #6b5338; padding-bottom: ${S / 2}mm } }
@page plna { margin: 0; @bottom-right { content: none } @bottom-left { content: none } }
@page tichy { @bottom-right { content: none } @bottom-left { content: none } }
* { box-sizing: border-box }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { margin: 0; font: 400 ${F.pismo}pt/1.42 "EB Garamond"; color: #2e2013; font-variant-numeric: oldstyle-nums; font-kerning: normal }
p { margin: 0; orphans: 3; widows: 3; text-wrap: pretty }
p + p { text-indent: 1.3em }
h1, h2 { font-family: "Cormorant Garamond"; font-weight: 700; margin: 0; line-height: 1.05; text-wrap: balance; break-after: avoid }
h2 { font-size: 2.1em; margin-bottom: .55em }
.titul { page: tichy; height: ${F.h - 2 * (svisle - S)}mm; display: flex; flex-direction: column; justify-content: center; text-align: center }
.titul h1 { font-size: 4.2em }
.titul p { font-style: italic; font-size: 1.35em; margin-top: .8em }
.uvod { break-before: page; font-size: 1.08em; max-width: 32em; padding-top: 12% }
.obraz { page: plna; padding-top: ${k.format === "ctverec" ? ((F.h + 2 * S - obrVyska) * 0.4).toFixed(1) : 0}mm; break-before: page; break-after: page; width: 100%; height: ${F.h + 2 * S}mm; background: #efe4cc; overflow: hidden }
.obraz img { display: block; width: 100%; height: ${Math.min(obrVyska, F.h + 2 * S)}mm; object-fit: cover }
.popisek { padding: ${F.h * 0.03}mm ${hrbet}mm 0 ${vnejsi}mm; font-style: italic; font-size: .92em; line-height: 1.3; color: #4d3a25 }
.text { break-before: page; max-width: 34em; padding-top: 7% }
.seznam { break-before: page }
.seznam h3 { font: 500 1.02em/1.3 "EB Garamond"; margin: .9em 0 .15em; break-after: avoid }
.seznam ul { margin: 0; padding: 0; list-style: none; font-size: .92em }
.seznam li { padding-left: 1.2em; text-indent: -1.2em; margin-bottom: .18em }
.seznam li::before { content: "– " }
dl { margin: 0; columns: 2; column-gap: 2.2em }
dl div { break-inside: avoid; margin-bottom: .55em }
dt { font-weight: 500 } dd { margin: 0; font-style: italic; font-size: .94em }
.tiraz { page: tichy; break-before: page; height: ${F.h - 2 * (svisle - S)}mm; display: flex; flex-direction: column; justify-content: flex-end; font-size: .86em; color: #4d3a25 }
.tiraz p + p { text-indent: 0; margin-top: .3em }
.prazdna { page: tichy; break-before: page; height: 1mm }
</style></head><body>
${obsah}
</body></html>`;
  const oddily: Oddil[] = [
    {
      html: `<section class="titul"><h1>${t(k.nazev)}</h1>${k.podtitul ? `<p>${t(k.podtitul)}</p>` : ""}</section>`,
    },
  ];
  if (k.uvod?.trim())
    oddily.push({
      html: `<section class="uvod">${odstavce(k.uvod)}</section>`,
      strana: "prava",
    });
  // obrázek vlevo, text naproti
  k.kapitoly.forEach((x, i) => {
    const o = obrazky[i].map((src, j) =>
      obrStranka(src, x.obrazky[j]?.popisek),
    );
    oddily.push({
      html: `${o[0]}\n<section class="text"><h2>${t(x.nadpis)}</h2>${odstavce(x.text)}</section>\n${o.slice(1).join("\n")}`,
      strana: "leva",
    });
  });
  if (k.lide?.length)
    oddily.push({
      html: `<section class="seznam"><h2>${N.lide}</h2><dl>${k.lide
        .map((o) => `<div><dt>${t(o.jmeno)}</dt><dd>${t(o.popis)}</dd></div>`)
        .join("")}</dl></section>`,
    });
  oddily.push({
    html: `<section class="seznam"><h2>${N.prameny}</h2>${k.kapitoly
      .map((x) => {
        const p = x.prameny.filter((y) => y.trim());
        return `<h3>${t(x.nadpis)}</h3><ul>${(p.length ? p : [N.bez]).map((y) => `<li>${t(y)}</li>`).join("")}</ul>`;
      })
      .join("")}</section>`,
  });
  oddily.push({
    html: `<section class="tiraz">${k.tiraz
      .filter((x) => x.trim())
      .map((x) => `<p>${t(x)}</p>`)
      .join("")}</section>`,
  });
  return { oddily, stranka };
};
