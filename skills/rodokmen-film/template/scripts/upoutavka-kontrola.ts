/** Kontrola plánu upoutávky (data/upoutavka.json). Čisté funkce bez knihoven. */
import {
  NEJMENSI_Z,
  casyUpoutavky,
  type Upoutavka,
  type Zaber,
} from "../src/vystupy/plan";
import { holy } from "../src/vystupy/typografie";

/** Kolik vteřin je potřeba na přečtení textu na telefonu. */
export const naCteni = (text: string) => 0.5 + text.length / 15;

export type Okolnosti = {
  /** délka scény filmu ve vteřinách; null = scéna není */
  delkaSceny: (id: string) => number | null;
  /** začátek záběru ve scéně (s); null = neznámá kotva */
  odS: (z: Zaber) => number | null;
  /** jde scéna kreslit rovnou na výšku? */
  naVysku: (id: string) => boolean;
  /** poslední scéna filmu, kde bývá rozuzlení */
  posledniScena?: string;
  /** vyslovené úseky: text a kdy zní (s upoutávky) */
  rec?: { text: string; from: number; to: number }[];
};

const cislo = (n: number) => n.toFixed(1).replace(".", ",");

export const overUpoutavku = (u: Upoutavka, o: Okolnosti) => {
  const chyby: string[] = [];
  const varovani: string[] = [];
  if (!u.zabery?.length)
    return { chyby: ["Upoutávka nemá žádný záběr."], varovani };
  const { zabery, celkem, karta } = casyUpoutavky(u);
  const rec = o.rec ?? [];

  if (celkem > 60) chyby.push(`Upoutávka má ${cislo(celkem)} s, nejvýš 60.`);
  else if (celkem > 45)
    varovani.push(`Upoutávka má ${cislo(celkem)} s, nad 45 s lidé odcházejí.`);
  if (!u.pointa?.trim())
    chyby.push(
      "Vyplň „pointa“: co se nesmí prozradit. Bez toho to nejde ohlídat.",
    );
  if (!u.neprozradit?.length)
    varovani.push(
      "„neprozradit“ je prázdné, prozrazení pointy hlídá jen člověk.",
    );

  const prvni = u.zabery[0];
  if (!prvni.text || (prvni.textOd ?? 0) > 0.3)
    chyby.push(
      "Háček: první záběr musí mít text hned od začátku (nejpozději 0,3 s).",
    );
  if (prvni.text && prvni.text.length > 34)
    varovani.push(
      `Háček má ${prvni.text.length} znaků, na první pohled se stihne asi 34.`,
    );

  if (rec.length)
    zabery.forEach((z, i) => {
      const a = z.zacatek + (z.textOd ?? 0);
      const b = z.zacatek + u.zabery[i].delka;
      if (
        z.text &&
        rec.some((r) => Math.min(b, r.to) - Math.max(a, r.from) > 0.5)
      )
        varovani.push(
          `záběr ${i + 1}: text i titulek řeči naráz, divák stihne jen jedno`,
        );
    });

  zabery.forEach((z, i) => {
    const obraz = u.zabery[i].delka;
    const kde = `záběr ${i + 1} (${z.scena})`;
    const d = o.delkaSceny(z.scena);
    const od = o.odS(z);
    if (d === null) return void chyby.push(`${kde}: scéna ve filmu není`);
    if (od === null) return void chyby.push(`${kde}: neznámá kotva`);
    if (od < 0 || od + obraz > d + 0.05)
      chyby.push(
        `${kde}: chce ${cislo(od)}–${cislo(od + obraz)} s, scéna má jen ${cislo(d)} s`,
      );
    if (!z.kamera?.length) chyby.push(`${kde}: chybí vlastní kamera`);
    else if (!o.naVysku(z.scena)) {
      if (z.kamera.some((k) => k.z < NEJMENSI_Z - 0.001))
        chyby.push(
          `${kde}: zvětšení pod 1,78 by nahoře a dole nechalo prázdno`,
        );
      varovani.push(
        `${kde}: scéna neumí kreslit na výšku, bere se výřez hotového obrazu (třetina šířky)`,
      );
    }
    if (i === 0 && u.zabery[0].delka > 4)
      varovani.push(
        `${kde}: první záběr trvá ${cislo(z.delka)} s, zkrať ho pod 4 s`,
      );
    if (z.scena === o.posledniScena && u.zabery.length > 1 && od > d * 0.7)
      varovani.push(`${kde}: je z konce poslední scény, neprozradí rozuzlení?`);
    if (z.text) {
      const mam = u.zabery[i].delka - (z.textOd ?? 0);
      if (mam < naCteni(z.text))
        chyby.push(
          `${kde}: text „${z.text}“ je vidět ${cislo(mam)} s, na přečtení potřebuje ${cislo(naCteni(z.text))} s`,
        );
      if (z.text.length > 64)
        chyby.push(
          `${kde}: text má ${z.text.length} znaků, na telefon nejvýš 64`,
        );
      if (
        z.misto === "dole" &&
        rec.some(
          (r) =>
            r.from < z.zacatek + z.delka && r.to > z.zacatek + (z.textOd ?? 0),
        )
      )
        chyby.push(
          `${kde}: text dole by se překryl s titulkem řeči, dej ho nahoru`,
        );
    }
  });

  // bez zvuku: nikde dlouho bez slov
  const slova = [
    ...zabery.flatMap((z, i) =>
      z.text
        ? [[z.zacatek + (z.textOd ?? 0), z.zacatek + u.zabery[i].delka]]
        : [],
    ),
    ...rec.map((r) => [r.from, r.to]),
    [karta, celkem],
  ].sort((a, b) => a[0] - b[0]);
  let konec = 0;
  for (const [a, b] of slova) {
    if (a - konec > 5)
      varovani.push(
        `${cislo(konec)}–${cislo(a)} s: bez zvuku tu divák ${cislo(a - konec)} s nic nečte`,
      );
    konec = Math.max(konec, b);
  }

  if (u.karta.delka < 2.5) chyby.push("Závěrečná karta potřebuje aspoň 2,5 s.");
  const vsechno = [
    ...u.zabery.map((z) => z.text ?? ""),
    ...rec.map((r) => r.text),
    u.karta.nazev,
    u.karta.radek ?? "",
  ];
  for (const s of u.neprozradit ?? []) {
    const kde = vsechno.find((t) => holy(t).includes(holy(s)));
    if (s && kde) chyby.push(`„${kde}“ prozrazuje „${s}“`);
  }
  const pocetSlov = vsechno.join(" ").split(/\s+/).filter(Boolean).length;
  if (pocetSlov > 70)
    varovani.push(`Upoutávka má ${pocetSlov} slov, nejvýš asi 70.`);
  return { chyby, varovani };
};
