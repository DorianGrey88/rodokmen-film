/**
 * Ochrana žijících a nedávno zemřelých. Výchozí stav je ZÁKAZ: kdo nemá doložené úmrtí a mohl by žít, je chráněný.
 * Texty se nikdy samy nečistí; při shodě se výroba zastaví a ukáže větu.
 *
 * Základ pravidel (lhůty 100 a 30 let, odhad narození podle potomků) a slovník citlivých témat vycházejí
 * z tools/ged_export.py a tools/kontrola.py skillu rodokmen, © 2026 Jindřich Šaršon, licence MIT – viz NOTICE.md.
 */
import { najdiKontakty } from "./kontakty.mjs";
import path from "node:path";
import fs from "node:fs";
import {
  ChybaFilmu,
  ODKAZ,
  ctiJson,
  norm,
  rokyVTextu,
  rozborFaktu,
  rozborRoku,
  type Datum,
  type Film,
  type Rodokmen,
  type Souhlas,
  type ZdrojOsoba,
} from "./lib-rodokmen";

/**
 * zijici  – ví se, že žije, nebo to z dat plyne
 * nejasna – mohla by žít nebo zemřít nedávno, z dat to nejde rozhodnout; chrání se jako žijící a je potřeba se zeptat
 * nedavno – zemřela před méně než 30 lety: jméno ano, podrobnosti jen se souhlasem
 * volna   – bez omezení
 */
export type Stav = "zijici" | "nejasna" | "nedavno" | "volna";
export type Ochrana = {
  stav: Stav;
  duvod: string;
  /** nejdřívější možný rok narození */ od: number | null;
};

export type FotkaSouhlas = Souhlas & {
  lide: { osoba?: string; jmeno?: string; zije: boolean }[];
};
export type MistniSoukromi = {
  /** slug nedávno zemřelého → kdo a kdy dovolil podrobnosti */
  osoby: Record<string, Souhlas>;
  /** klíč zápisu → souhlas s výřezem, na kterém je chráněná osoba nebo je mladší než archivní lhůta */
  zapisy: Record<string, Souhlas>;
  /** klíč fotky → kdo všechno na ní je a kdo ji dovolil */
  fotky: Record<string, FotkaSouhlas>;
  /** věty, které uživatel přečetl a povolil (jmenovec, citlivé téma) */
  texty: (Souhlas & { text: string })[];
  /** id textů, které film nepoužije, např. „zajimavost:nazev“ */
  vynechat: string[];
  /** slova a jména, která ve filmu nesmějí zaznít */
  zakazano: string[];
  zijiciNavic: (string | number)[];
  zemreliPotvrzeni: (string | { osoba: string; rok?: number })[];
};

const platnySouhlas = (
  s: Partial<Souhlas> | undefined,
  dnes: Date,
): s is Souhlas => {
  if (
    !s ||
    typeof s.kdo !== "string" ||
    !s.kdo.trim() ||
    typeof s.kdy !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(s.kdy)
  )
    return false;
  const kdy = Date.parse(s.kdy);
  return Number.isFinite(kdy) && kdy <= dnes.getTime() + 864e5;
};

export const nactiMistni = (film: Film): MistniSoukromi => {
  const soubor = path.join(film.slozka, film.config.soukromi.souhlasy);
  const m = fs.existsSync(soubor)
    ? ctiJson<Partial<MistniSoukromi>>(soubor)
    : {};
  const vysl: MistniSoukromi = {
    osoby: m.osoby ?? {},
    zapisy: m.zapisy ?? {},
    fotky: m.fotky ?? {},
    texty: m.texty ?? [],
    vynechat: m.vynechat ?? [],
    zakazano: m.zakazano ?? [],
    zijiciNavic: m.zijiciNavic ?? [],
    zemreliPotvrzeni: m.zemreliPotvrzeni ?? [],
  };
  for (const k of [
    "texty",
    "vynechat",
    "zakazano",
    "zijiciNavic",
    "zemreliPotvrzeni",
  ] as const)
    if (!Array.isArray(vysl[k]))
      throw new ChybaFilmu(
        `${film.config.soukromi.souhlasy}: ${k} musí být seznam.`,
      );
  return vysl;
};

// ---------- kdo je chráněný ----------
type Zivot = {
  od: number | null;
  do: number | null;
  zemrel: boolean;
  umrtiDo: number | null;
};
const zivotZDat = (p: ZdrojOsoba): Zivot => {
  const y = rozborRoku(p.y);
  let n: Datum | null = null;
  let u: Datum | null = null;
  let zemrel = y.zemrel;
  for (const f of p.facts) {
    const e = rozborFaktu(f);
    if (e?.znak === "*") n ??= e.datum;
    if (e?.znak === "†") {
      zemrel = true;
      u ??= e.datum;
    }
  }
  n ??= y.narozeni;
  u ??= y.umrti;
  return {
    od: n?.od ?? null,
    do: n?.do ?? null,
    zemrel,
    umrtiDo: u?.do ?? null,
  };
};

export class Soukromi {
  readonly rok: number;
  readonly mistni: MistniSoukromi;
  readonly upozorneni: string[] = [];
  private stavy = new Map<string, Ochrana>();
  private zivoty = new Map<string, Zivot>();
  readonly chranena: ChranenaOsoba[] = [];

  readonly film: Film;
  readonly rod: Rodokmen;
  readonly dnes: Date;

  constructor(film: Film, rod: Rodokmen, dnes: Date = new Date()) {
    this.film = film;
    this.rod = rod;
    this.dnes = dnes;
    this.rok = dnes.getFullYear();
    this.mistni = nactiMistni(film);
    const lide = Object.values(rod.site.people);
    for (const p of lide) this.zivoty.set(p.slug, zivotZDat(p));
    const navic = this.urciSeznamZijicich();
    const mrtvi = this.urciPotvrzene();
    for (const p of lide) this.stavy.set(p.slug, this.urci(p, navic, mrtvi));
    this.pripravJmena(lide);
    for (const slug of Object.keys(this.mistni.osoby))
      if (!rod.site.people[slug])
        this.upozorneni.push(
          "Souhlas v soukromi.local.json patří osobě, která v rodokmenu není (změnila se její adresa?). Neplatí.",
        );
      else if (!platnySouhlas(this.mistni.osoby[slug], dnes))
        this.upozorneni.push(
          "Souhlas u osoby nemá vyplněné kdo a kdy (RRRR-MM-DD). Neplatí.",
        );
  }

  private najdi(x: string | number): ZdrojOsoba | undefined {
    return typeof x === "number"
      ? this.rod.podleCisla.get(x)
      : this.rod.site.people[x];
  }
  /** Žijící zadaní ručně: slug, číslo, nebo celé jméno člověka mimo rodokmen. */
  private urciSeznamZijicich(): Set<string> {
    const out = new Set<string>();
    for (const x of [
      ...this.film.config.soukromi.zijiciNavic,
      ...this.mistni.zijiciNavic,
    ]) {
      const p = this.najdi(x);
      if (p) out.add(p.slug);
      else if (typeof x === "string" && /\s/.test(x.trim()))
        this.pridejJmeno(null, x, [], {
          stav: "zijici",
          duvod: "zadáno ručně",
          od: null,
        });
      else
        throw new ChybaFilmu(
          "V seznamu zijiciNavic je osoba, která v rodokmenu není. Oprav slug, nebo napiš celé jméno; dokud to nesedí, nikdo by nebyl chráněný.",
        );
    }
    return out;
  }
  private urciPotvrzene(): Map<string, number | null> {
    const out = new Map<string, number | null>();
    for (const x of [
      ...this.film.config.soukromi.zemreliPotvrzeni,
      ...this.mistni.zemreliPotvrzeni,
    ]) {
      const slug = typeof x === "string" ? x : x?.osoba;
      const rok = typeof x === "string" ? null : (x?.rok ?? null);
      if (!slug || !this.rod.site.people[slug])
        this.upozorneni.push(
          "V zemreliPotvrzeni je osoba, která v rodokmenu není (změnila se její adresa?). Zůstává chráněná.",
        );
      else if (
        rok !== null &&
        !(Number.isInteger(rok) && rok > 1000 && rok <= this.rok)
      )
        this.upozorneni.push(
          "V zemreliPotvrzeni je neplatný rok. Osoba zůstává chráněná.",
        );
      else out.set(slug, rok);
    }
    return out;
  }

  /** Nejpozdější možný rok narození: vlastní datum, nebo odhad podle sňatku, zápisů a potomků. */
  private narozenDo(p: ZdrojOsoba, cesta = new Set<string>()): number | null {
    const z = this.zivoty.get(p.slug)!;
    if (z.do !== null) return z.do;
    if (cesta.has(p.slug)) return null;
    cesta.add(p.slug);
    const meze: number[] = [];
    if (z.umrtiDo !== null) meze.push(z.umrtiDo);
    for (const f of p.facts) {
      const e = rozborFaktu(f);
      if (e?.znak === "×" && e.datum?.do) meze.push(e.datum.do - 14);
    }
    for (const klic of p.records) {
      const r = rokyVTextu(this.rod.zapisy.get(klic)?.date ?? "");
      if (r.length) meze.push(Math.max(...r));
    }
    for (const d of new Set([p.child, ...p.children])) {
      const dite = d ? this.rod.site.people[d] : undefined;
      const n = dite ? this.narozenDo(dite, cesta) : null;
      if (n !== null) meze.push(n - 14);
    }
    cesta.delete(p.slug);
    return meze.length ? Math.min(...meze) : null;
  }

  private urci(
    p: ZdrojOsoba,
    zijici: Set<string>,
    mrtvi: Map<string, number | null>,
  ): Ochrana {
    const { zijiciDoLet, ochranaPoUmrtiLet } = this.film.config.soukromi;
    const z = this.zivoty.get(p.slug)!;
    const od = z.od;
    const o = (stav: Stav, duvod: string): Ochrana => ({ stav, duvod, od });
    if (zijici.has(p.slug)) return o("zijici", "zadáno ručně");
    // „Žijící“ na začátku poznámky má přednost i před chybným datem úmrtí
    if (
      /^(asi |snad |možná |pravděpodobně |stále |dosud )*žijící/i.test(
        p.note.trim(),
      )
    )
      return o("zijici", "poznámka v rodokmenu");
    const narozen = this.narozenDo(p);
    if (mrtvi.has(p.slug)) {
      const rok = mrtvi.get(p.slug)!;
      if (rok === null)
        return z.umrtiDo !== null
          ? this.podleUmrti(z.umrtiDo, ochranaPoUmrtiLet, o)
          : o("nedavno", "úmrtí potvrdila rodina, rok neznámý");
      return this.podleUmrti(rok, ochranaPoUmrtiLet, o);
    }
    if (z.zemrel && z.umrtiDo !== null)
      return this.podleUmrti(z.umrtiDo, ochranaPoUmrtiLet, o);
    if (narozen === null) return o("nejasna", "není znám žádný rok");
    if (!z.zemrel && this.rok - narozen < zijiciDoLet)
      return o(
        "zijici",
        `bez úmrtí a narození před méně než ${zijiciDoLet} lety`,
      );
    if (this.rok - narozen < zijiciDoLet + ochranaPoUmrtiLet)
      return o("nejasna", "není známo, kdy zemřela");
    return o("volna", "narození dávno");
  }
  private podleUmrti(
    rok: number,
    lhuta: number,
    o: (s: Stav, d: string) => Ochrana,
  ): Ochrana {
    return this.rok - rok < lhuta
      ? o("nedavno", `úmrtí před méně než ${lhuta} lety`)
      : o("volna", "úmrtí dávno");
  }

  // ---------- dotazy ----------
  stav(slug: string): Ochrana {
    return (
      this.stavy.get(slug) ?? {
        stav: "nejasna",
        duvod: "v rodokmenu není",
        od: null,
      }
    );
  }
  /** Ve filmu jen křestním jménem. */
  jenKrestni(slug: string): boolean {
    const s = this.stav(slug).stav;
    return s === "zijici" || s === "nejasna";
  }
  /** Smějí se použít data, místa, fakta a zápisy? */
  podrobnosti(slug: string): boolean {
    const s = this.stav(slug).stav;
    return (
      s === "volna" ||
      (s === "nedavno" && platnySouhlas(this.mistni.osoby[slug], this.dnes))
    );
  }
  souhlasZapis = (klic: string) =>
    platnySouhlas(this.mistni.zapisy[klic], this.dnes);
  /** null = fotka smí do filmu, jinak důvod, proč ne. */
  procNeFotka(klic: string, uvedeni: number[]): string | null {
    const s = this.mistni.fotky[klic];
    if (!platnySouhlas(s, this.dnes) || !Array.isArray(s.lide))
      return "chybí potvrzení, kdo na fotce je a kdo ji dovolil";
    if (!s.lide.length && !/bez lidí/i.test(s.poznamka ?? ""))
      return "není vypsáno, kdo na fotce je (když nikdo, napiš do poznámky „bez lidí“)";
    if (s.lide.some((l) => l.zije !== false)) return "je na ní žijící člověk";
    const slugy = s.lide.flatMap((l) => (l.osoba ? [l.osoba] : []));
    if (slugy.some((x) => !this.rod.site.people[x]))
      return "potvrzení odkazuje na osobu, která v rodokmenu není";
    for (const k of uvedeni) {
      const p = this.rod.podleCisla.get(k);
      if (!p) return "v rodokmenu je u ní číslo neznámé osoby";
      slugy.push(p.slug);
    }
    if (slugy.some((x) => this.jenKrestni(x))) return "je na ní chráněná osoba";
    return null;
  }
  /** null = výřez smí do filmu. */
  procNeZapis(klic: string): string | null {
    const r = this.rod.zapisy.get(klic);
    if (!r) return "zápis v rodokmenu není";
    if (r.people.some((s) => this.jenKrestni(s)))
      return "je na něm žijící nebo možná žijící osoba";
    if (this.souhlasZapis(klic)) return null;
    if (!r.people.length) return "není známo, koho se týká";
    if (r.people.some((s) => !this.podrobnosti(s)))
      return "je na něm nedávno zemřelá osoba bez souhlasu";
    // na výřezu bývají i sousední zápisy cizích lidí: stejné lhůty, po kterých matriky zveřejňují archivy
    const roky = rokyVTextu(r.date);
    const lhuta = r.kind === "O" ? 75 : r.kind === "Z" ? 30 : 100;
    if (!roky.length || this.rok - Math.max(...roky) < lhuta)
      return `je mladší než ${lhuta} let nebo nemá rok`;
    return null;
  }

  // ---------- jména chráněných ----------
  private pridejJmeno(
    slug: string | null,
    jmeno: string,
    dalsiPrijmeni: string[],
    ochrana: Ochrana,
  ) {
    const j = rozlozJmeno(jmeno);
    if (!j) return;
    this.chranena.push({
      slug,
      krestni: j.krestni,
      prijmeni: [...new Set([...j.prijmeni, ...dalsiPrijmeni])],
      zena: j.zena,
      ochrana,
    });
  }
  private pripravJmena(lide: ZdrojOsoba[]) {
    for (const p of lide) {
      const ochrana = this.stav(p.slug);
      if (ochrana.stav !== "volna") {
        const dalsi = [...p.facts, p.note].flatMap((t) =>
          [
            ...t.matchAll(
              /(?:provd(?:\.|aná)|roz(?:\.|ená)|dříve|později|vdaná)\s+([A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ][\p{L}-]+)/gu,
            ),
          ].map((m) => m[1]),
        );
        const muz = p.spouse ? this.rod.site.people[p.spouse] : undefined;
        if (p.sex === "F" && muz)
          dalsi.push(...(rozlozJmeno(muz.name)?.prijmeni ?? []));
        this.pridejJmeno(p.slug, p.name, dalsi, ochrana);
        const posledni = this.chranena.at(-1);
        if (posledni?.slug === p.slug) posledni.zena = p.sex === "F";
      }
      for (const b of p.side) {
        const o = this.stavBocniho(b.name);
        if (o.stav !== "volna") this.pridejJmeno(null, b.name, [], o);
      }
    }
  }
  /** Boční příbuzní nemají číslo ani příznak, jen „Jan Novák (1865–1920)“. Bez roku je chráněný. */
  stavBocniho(jmeno: string): Ochrana {
    const { zijiciDoLet, ochranaPoUmrtiLet } = this.film.config.soukromi;
    const y = rozborRoku(/\(([^)]*\d{4}[^)]*)\)/.exec(jmeno)?.[1] ?? "");
    const od = y.narozeni?.od ?? null;
    const o = (stav: Stav, duvod: string): Ochrana => ({ stav, duvod, od });
    if (y.umrti?.do) return this.podleUmrti(y.umrti.do, ochranaPoUmrtiLet, o);
    const n = y.narozeni?.do;
    if (!n) return o("nejasna", "boční příbuzný bez roku");
    if (!y.zemrel && this.rok - n < zijiciDoLet)
      return o("zijici", "boční příbuzný bez úmrtí");
    return this.rok - n < zijiciDoLet + ochranaPoUmrtiLet
      ? o("nejasna", "boční příbuzný, neznámé úmrtí")
      : o("volna", "narození dávno");
  }

  /** Sourozenci, děti a další příbuzní, u kterých data neřeknou, jestli žijí. Každý jednou. */
  nejasniBocni(): { jmeno: string; vztah: string; komu: string }[] {
    const out = new Map<
      string,
      { jmeno: string; vztah: string; komu: string }
    >();
    for (const p of Object.values(this.rod.site.people))
      for (const b of p.side)
        if (
          !out.has(b.name) &&
          // druhé jméno téže ženy a lidé z „dalsiZijici“, o kterých už rodina řekla, že žijí
          !/jméno po sňatku$|^chráněný člověk mimo strom$/.test(b.text) &&
          this.stavBocniho(b.name).stav === "nejasna"
        )
          out.set(b.name, {
            jmeno: b.name,
            vztah: b.text.split(/[,;(]/)[0].trim().slice(0, 60),
            komu: p.name,
          });
    return [...out.values()];
  }

  // ---------- hledání v textu ----------
  /** Je nález uvnitř věty, kterou uživatel přečetl a povolil? */
  private povoleno(text: string, od: number, konec: number): boolean {
    const t = text.replace(/\s/g, " ");
    return this.mistni.texty.some((s) => {
      if (!platnySouhlas(s, this.dnes) || typeof s.text !== "string")
        return false;
      const u = s.text.trim().replace(/\s/g, " ");
      // samotné jméno nestačí: povolená je konkrétní věta, ne jméno kdekoli ve filmu
      if (u.length <= konec - od + 2) return false;
      for (let i = t.indexOf(u); i >= 0; i = t.indexOf(u, i + 1))
        if (i <= od && i + u.length >= konec) return true;
      return false;
    });
  }

  /** Všechny důvody, proč text nesmí do filmu. Prázdný seznam = v pořádku. */
  hledej(
    vstup: string,
    volby: { citlive?: boolean; soubor?: boolean } = {},
  ): Nalez[] {
    const nalezy: Nalez[] = [];
    // odkazy: osoba je určená přesně, takže popisek odkazu na volnou osobu se jako jmenovec nehlásí
    const skryte: [number, number][] = [];
    const odkazy: [string, number, number][] = [];
    let text = "";
    let konec = 0;
    for (const m of vstup.matchAll(ODKAZ)) {
      text += vstup.slice(konec, m.index);
      const zac = text.length;
      text += m[1];
      konec = m.index + m[0].length;
      if (this.rod.site.people[m[2]] && this.podrobnosti(m[2]))
        skryte.push([zac, text.length]);
      else odkazy.push([m[2], zac, text.length]);
    }
    text += vstup.slice(konec);
    if (volby.soubor) text = text.replace(/[-_.]+/g, " ");
    const pridej = (
      druh: Nalez["druh"],
      popis: string,
      od: number,
      kon: number,
      narozen?: number | null,
    ) => {
      if (
        skryte.some(([a, b]) => od >= a && kon <= b) ||
        this.povoleno(text, od, kon)
      )
        return;
      const veta = vetaKolem(text, od);
      if (
        !nalezy.some(
          (n) => n.veta === veta && n.popis === popis && n.narozen === narozen,
        )
      )
        nalezy.push({ druh, popis, veta, narozen });
    };
    for (const [slug, od, kon] of odkazy)
      if (!this.rod.site.people[slug])
        pridej(
          "odkaz",
          "odkaz na osobu, která v rodokmenu není (oprav ho v rodokmenu)",
          od,
          kon,
        );
      else
        pridej(
          "osoba",
          `odkaz na chráněnou osobu (${POPIS[this.stav(slug).stav]})`,
          od,
          kon,
        );
    const slova = rozsekej(text);
    for (const o of this.chranena) {
      for (let i = 0; i < slova.length; i++) {
        const cele = shodaJmena(slova, i, o, Boolean(volby.soubor));
        if (cele) {
          // název souboru s rokem starším než chráněná osoba patří jmenovci
          if (
            volby.soubor &&
            o.ochrana.od !== null &&
            rokyVTextu(text).length &&
            Math.max(...rokyVTextu(text)) < o.ochrana.od
          )
            continue;
          const s = o.ochrana.stav;
          const jenJmeno =
            s === "nedavno" && !(o.slug && this.podrobnosti(o.slug));
          if (s !== "nedavno") {
            const jmenovec = this.maJmenovce(o);
            pridej(
              "osoba",
              `celé jméno chráněné osoby (${POPIS[s]})${jmenovec ? "; stejné jméno má i dávný předek, ověř, o kom věta je" : ""}`,
              cele[0],
              cele[1],
              o.ochrana.od,
            );
          } else if (jenJmeno && maCislo(vetaKolem(text, cele[0])))
            pridej(
              "osoba",
              "podrobnost o nedávno zemřelém bez souhlasu",
              cele[0],
              cele[1],
              o.ochrana.od,
            );
          continue;
        }
        // jen křestní jméno žijícího je v pořádku, dokud u něj není rok z jeho života
        if (o.ochrana.stav === "nedavno" || !jeKrestni(slova[i], o)) continue;
        const dalsi = slova[i + 1];
        if (dalsi && velke(dalsi.raw) && dalsi.navazuje) continue; // „Josef Kučera“ je někdo jiný
        const nejdriv = Math.max(o.ochrana.od ?? 0, this.rok - 110);
        const veta = vetaKolem(text, slova[i].od);
        if (rokyVTextu(veta).some((r) => r >= nejdriv && r <= this.rok))
          pridej(
            "osoba",
            `rok u křestního jména osoby, která může žít (${POPIS[o.ochrana.stav]})`,
            slova[i].od,
            slova[i].do,
            o.ochrana.od,
          );
      }
    }
    for (const z of this.mistni.zakazano) {
      const hledana = rozsekej(z);
      if (!hledana.length) continue;
      for (let i = 0; i + hledana.length <= slova.length; i++)
        if (hledana.every((h, n) => stejneSlovo(slova[i + n].n, h.n)))
          pridej(
            "zakazano",
            "slovo nebo jméno ze seznamu zakázaných",
            slova[i].od,
            slova[i + hledana.length - 1].do,
          );
    }
    if (!volby.soubor)
      for (const k of najdiKontakty(text))
        pridej("kontakt", `kontakt (${k.co}), do filmu nepatří`, k.od, k.do);
    if (volby.citlive)
      for (const m of text.matchAll(CITLIVE))
        if (!popreno(text, m.index))
          pridej(
            "citlive",
            `citlivé téma („${m[0].trim()}“)`,
            m.index,
            m.index + m[0].length,
          );
    return nalezy;
  }

  private jmenovci = new Map<ChranenaOsoba, boolean>();
  private maJmenovce(o: ChranenaOsoba): boolean {
    let v = this.jmenovci.get(o);
    if (v === undefined) {
      v = Object.values(this.rod.site.people).some((p) => {
        const s = rozsekej(p.name);
        return (
          p.slug !== o.slug &&
          this.stav(p.slug).stav === "volna" &&
          s.some((_, i) => shodaJmena(s, i, o, false))
        );
      });
      this.jmenovci.set(o, v);
    }
    return v;
  }

  /**
   * Fakt nebo zápis z rodokmenu: projde celý, nebo se celý vynechá (nikdy se neupravuje).
   * Datovaná událost starší než chráněná osoba se jí týkat nemůže, je to jmenovec.
   */
  udajProjde(text: string, vlastnik?: ZdrojOsoba): boolean {
    const nalezy = this.hledej(text, { citlive: false });
    if (nalezy.length) {
      if (nalezy.some((n) => n.druh !== "osoba")) return false;
      const roky = rokyVTextu(text);
      if (
        !roky.length ||
        nalezy.some((n) => Math.max(...roky) >= (n.narozen ?? this.rok - 110))
      )
        return false;
    }
    // „děti: Eva 1955“ – jméno žijícího s rokem ve volném textu už zachytil hledej(); zbývá zdraví a rodinné spory
    const mlady = vlastnik
      ? (this.zivoty.get(vlastnik.slug)?.umrtiDo ?? this.rok) >= this.rok - 100
      : rokyVTextu(text).some((r) => r >= this.rok - 100);
    return !(
      mlady &&
      this.hledej(text, { citlive: true }).some((n) => n.druh === "citlive")
    );
  }
}

export type Nalez = {
  druh: "osoba" | "odkaz" | "zakazano" | "kontakt" | "citlive";
  popis: string;
  veta: string;
  /** nejdřívější možný rok narození nalezené osoby */ narozen?: number | null;
};
export const POPIS: Record<Stav, string> = {
  zijici: "žijící",
  nejasna: "možná žijící, zeptej se",
  nedavno: "nedávno zemřelý",
  volna: "bez omezení",
};

// ---------- citlivá témata ----------
const CITLIVE =
  /sebevra|vzal[a]? si život|oběsil|zastřelil[a]? se|utopil[a]? se|alkohol|opil(?:ec|ství|ctví)|vězen|vězni|kriminál|rozvod|rozvedl|rozveden|psychiatr|léčebn|duševn|blázin|rakovin|nemanželsk|cizoložst|dluh|exekuc|interrupc|potrat|příčina:|adopt|znásiln|domácí násil|udava|(?<!\p{L})StB(?!\p{L})|kolabor/giu;
const popreno = (text: string, i: number) =>
  /(?:^|\s)(?:bez|žádn\S*|nejsou|nebyl\S*|neměl\S*|nemá\S*|není)\s+(?:\S+\s+)?$/i.test(
    text.slice(Math.max(0, i - 30), i),
  );

// ---------- jména a skloňování ----------
export type ChranenaOsoba = {
  slug: string | null;
  krestni: string[];
  prijmeni: string[];
  zena: boolean;
  ochrana: Ochrana;
};
const TITULY =
  /(?<!\p{L})(?:Ing|Mgr|Bc|MUDr|JUDr|PhDr|RNDr|MVDr|Dr|prof|doc|CSc|Ph\.?D|ml|st|p)\.(?!\p{L})/giu;
const jeOva = (s: string) => /ov[aáéeou]+$/i.test(s) && s.length > 4;
export const rozlozJmeno = (
  jmeno: string,
): { krestni: string[]; prijmeni: string[]; zena: boolean } | null => {
  const zavorky = [...jmeno.matchAll(/\(([^)]*)\)/g)].flatMap(
    (m) =>
      m[1]
        .replace(/roz\.|provd\./g, " ")
        .match(/[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]\p{L}+/gu) ?? [],
  );
  const slova = (
    jmeno
      .replace(/\([^)]*\)/g, " ")
      .replace(TITULY, " ")
      .match(/[\p{L}-]+/gu) ?? []
  ).filter((w) => velke(w));
  if (slova.length < 2) return null;
  const posledni = slova.at(-1)!;
  const stred = slova.slice(1, -1);
  const prijmeni = [posledni, ...stred.filter((w) => jeOva(w)), ...zavorky]
    .flatMap((w) => [w, ...(w.includes("-") ? w.split("-") : [])])
    .filter((w) => w.length > 1);
  const krestni = [slova[0], ...stred.filter((w) => !jeOva(w))];
  return {
    krestni,
    prijmeni,
    zena:
      /(ov)?á$/i.test(posledni) ||
      (/[aáe]$/i.test(slova[0]) &&
        !/^(honza|jura|jirka|míra|franta)$/i.test(slova[0])),
  };
};

const velke = (w: string) => /^\p{Lu}/u.test(w);
type Slovo = {
  raw: string;
  n: string;
  od: number;
  do: number;
  /** hned za slovem je tečka („P. Novák“) */ tecka: boolean;
  /** mezi tímto a předchozím slovem nekončí věta */ navazuje: boolean;
};
const rozsekej = (text: string): Slovo[] => {
  const out: Slovo[] = [];
  let konec = 0;
  for (const m of text.matchAll(/[\p{L}\p{M}]+/gu)) {
    const mezi = text.slice(konec, m.index);
    const pred = out.at(-1);
    // tečka po zkratce („Josef K. Novák“, „Josef ml. Novák“) větu nekončí
    const zkratka =
      pred &&
      (pred.raw.length === 1 ||
        /^(ml|st|roz|provd|Ing|Dr|MUDr|Mgr)$/i.test(pred.raw)) &&
      /^\.\s*$/.test(mezi);
    out.push({
      raw: m[0],
      n: norm(m[0]),
      od: m.index,
      do: m.index + m[0].length,
      tecka: text[m.index + m[0].length] === ".",
      navazuje:
        Boolean(pred) && (Boolean(zkratka) || !/[.!?:;]|\n\s*\n/.test(mezi)),
    });
    konec = m.index + m[0].length;
  }
  return out;
};
const maCislo = (veta: string) =>
  /\d/.test(veta) || rokyVTextu(veta).length > 0;
const vetaKolem = (text: string, i: number): string => {
  // tečka v datu („14. 2. 1890“) ani za zkratkou větu nekončí
  const hranice = [
    ...text.matchAll(
      /[!?…]["“)]?\s|\n+|(?<!(?<!\d{3})\d|(?<!\p{L})(?:\p{L}|čp|roz|provd|ml|st|sv|tzv|asi))\.["“)]?\s+(?=[\p{Lu}„"])/gu,
    ),
  ];
  const od = hranice.filter((m) => m.index < i).at(-1);
  const kon = hranice.find((m) => m.index >= i);
  return text
    .slice(od ? od.index + od[0].length : 0, kon ? kon.index + 1 : undefined)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
};

/** Domácké tvary, které s příjmením prozradí totéž. */
const DOMACKE: Record<string, string[]> = {
  josef: ["pepa", "pepik", "jozka", "jozin"],
  jan: ["honza", "honzik", "jenda", "jenik"],
  frantisek: ["franta", "fanda", "frantik"],
  jiri: ["jirka", "jura"],
  vaclav: ["vasek", "vena"],
  karel: ["kaja"],
  ladislav: ["lada"],
  jaroslav: ["jarda", "jarek"],
  miroslav: ["mirek", "mira"],
  petr: ["peta", "petrik"],
  pavel: ["pavlik"],
  tomas: ["tom", "tomik"],
  marie: ["marus", "maruska", "manka", "majka"],
  anna: ["anicka", "andulka", "anca"],
  eva: ["evicka", "evka"],
  jana: ["janicka", "janka"],
  katerina: ["katka", "kaca"],
  alzbeta: ["betka", "eliska"],
  vera: ["verka", "veruska"],
  hana: ["hanka", "hanicka"],
  jarmila: ["jarka"],
  zdenek: ["zdena"],
  stanislav: ["standa"],
  vladimir: ["vlada"],
  martin: ["marta"],
  lucie: ["lucka"],
  barbora: ["bara", "barca", "barka"],
  ludmila: ["lida", "liduska"],
  bozena: ["boza"],
};
const KONCOVKY = new Set(
  (
    "|a|e|i|o|u|y|ou|em|om|um|am|ami|emi|imi|ymi|ach|ech|ich|ych|ovi|uv|ova|ove|ovo|ovu|ovou|ovy|ovych|ovym|ovymi|ovic|ovi|eho|emu|ym|im|iho|imu|ho|mu|m|ete|eti|etem|" +
    "in|ina|ine|inu|inou|iny|ini|ino|iny|inych|ii|ove"
  ).split("|"),
);
const kmenyCache = new Map<string, string[]>();
/** Všechny kmeny, ze kterých se tvoří pády: „Marek“ → marek, mark; „Švec“ → svec, sevc; „Jitka“ → jitk, jitc. */
const kmeny = (jmeno: string): string[] => {
  const hotove = kmenyCache.get(jmeno);
  if (hotove) return hotove;
  const n = norm(jmeno);
  const k = new Set<string>();
  const pridej = (z: string) => {
    if (z.length < 2) return;
    k.add(z);
    const bezE = z.replace(/e([bcdfghjklmnprstvz])$/, "$1");
    if (bezE !== z && bezE.length >= 2) k.add(bezE);
    const svec = /^([^aeiouy])([^aeiouy])ec$/.exec(z);
    if (svec) k.add(`${svec[1]}e${svec[2]}c`);
  };
  pridej(n.length > 2 ? n.replace(/[aeiouy]$/, "") : n);
  const ova = /^(.{2,})ov[ae]$/.exec(n);
  if (ova) pridej(ova[1]);
  for (const z of [...k]) {
    // měkčení: Hromádka → Hromádce, Olga → Olze, Vlach → Vlaši, Zelenský → Zelenští; Kůň → Koně
    if (z.endsWith("sk") || z.endsWith("ck")) k.add(z.slice(0, -1) + "t");
    if (z.endsWith("ch")) k.add(z.slice(0, -2) + "s");
    else if (z.endsWith("k")) k.add(z.slice(0, -1) + "c");
    else if (/[gh]$/.test(z)) k.add(z.slice(0, -1) + "z");
    if (/ů/.test(jmeno.toLowerCase())) k.add(z.replace(/u(?=[^u]*$)/, "o"));
  }
  const out = [...k];
  kmenyCache.set(jmeno, out);
  return out;
};
const jeTvar = (slovo: string, jmeno: string) =>
  norm(jmeno) === slovo ||
  kmeny(jmeno).some(
    (k) => slovo.startsWith(k) && KONCOVKY.has(slovo.slice(k.length)),
  );
const stejneSlovo = (a: string, b: string) =>
  a === b || (b.length >= 3 && jeTvar(a, b));

const MUZSKE = new Set(
  "|a|u|e|i|o|y|ovi|em|uv|ova|ovo|ovy|ove|ovu|ho|mu|m|iho|imu|im|ou".split("|"),
);
const jeKrestni = (s: Slovo, o: ChranenaOsoba): boolean =>
  o.krestni.some((j) => {
    const tvary = [j, ...(DOMACKE[norm(j)] ?? [])];
    return tvary.some((t) => {
      if (norm(t) === s.n) return true;
      const souhlaska = !/[aeiouy]$/.test(norm(t));
      return kmeny(t).some((k) => {
        if (!s.n.startsWith(k)) return false;
        const kon = s.n.slice(k.length);
        if (!KONCOVKY.has(kon)) return false;
        // „Josefy“ není tvar Josefa a „Jan“ není tvar Jany
        if (!o.zena)
          return (
            MUZSKE.has(kon) &&
            !(souhlaska && (kon === "y" || kon === "ou" || kon === "i"))
          );
        return souhlaska || kon !== "";
      });
    });
  });
const SPOJKY = new Set([
  "a",
  "i",
  "s",
  "se",
  "und",
  "ml",
  "st",
  "mladsi",
  "starsi",
  "receny",
  "recena",
  "zvany",
  "zvana",
  "pan",
  "pani",
  "roz",
  "rozeny",
  "rozena",
  "provd",
  "provdana",
  "rozene",
  "provdane",
  "prijmenim",
]);
const jePrijmeni = (s: Slovo, o: ChranenaOsoba, mnozne: boolean): boolean => {
  if (!o.prijmeni.some((p) => jeTvar(s.n, p))) return false;
  if (mnozne) return true;
  const zensky = /ov(á|é|ou)$/i.test(s.raw);
  // „Josefa Nováková“ není žijící Josef Novák a „Jana Nováka“ (2. pád od Jan) není žijící Jana Nováková
  if (!o.zena)
    return (
      !zensky || o.prijmeni.some((p) => /ov(á|é)$/i.test(p) && jeTvar(s.n, p))
    );
  return (
    zensky ||
    /ov(a|e)$/i.test(s.raw) ||
    o.prijmeni.some((p) => norm(p) === s.n) ||
    /(á|é|ou)$/i.test(s.raw)
  );
};
/** Začíná na i-tém slově celé jméno chráněné osoby? Bere i opačné pořadí, druhé jméno a „Josef a Eva Novákovi“. */
const shodaJmena = (
  s: Slovo[],
  i: number,
  o: ChranenaOsoba,
  soubor: boolean,
): [number, number] | null => {
  const jeVelke = (x: Slovo) => soubor || velke(x.raw) || !velke(s[i].raw);
  // zkratka „P. Novák“ prozradí příjmení stejně jako celé jméno
  const druhe = s[i + 1];
  if (
    s[i].tecka &&
    s[i].raw.length === 1 &&
    druhe?.navazuje &&
    o.krestni.some((k) => norm(k)[0] === s[i].n) &&
    jeVelke(druhe) &&
    jePrijmeni(druhe, o, false)
  )
    return [s[i].od, druhe.do];
  if (jeKrestni(s[i], o)) {
    let spojka = false;
    let volne = false;
    for (let j = i + 1; j < s.length && j <= i + 6 && s[j].navazuje; j++) {
      if (jeVelke(s[j]) && jePrijmeni(s[j], o, spojka))
        return [s[i].od, s[j].do];
      if (SPOJKY.has(s[j].n)) {
        if (volne) break;
        spojka = true;
      } else if (velke(s[j].raw) || soubor) {
        // jméno za spojkou („Josef a Eva …“), nebo jedno druhé jméno („Josef Karel …“)
        const zaSpojkou = SPOJKY.has(s[j - 1].n);
        if (!zaSpojkou) {
          if (volne || spojka) break;
          volne = true;
        }
      } else break;
    }
  }
  const dalsi = s[i + 1];
  // „Jan Novák, Josefa Pokorná“ není „Novák Josef“: křestní jméno patří až k dalšímu příjmení
  const zaNim = s[i + 2];
  if (zaNim?.navazuje && (soubor ? !SPOJKY.has(zaNim.n) : velke(zaNim.raw)))
    return null;
  if (
    dalsi?.navazuje &&
    jeVelke(s[i]) &&
    velke(dalsi.raw) === velke(s[i].raw) &&
    jeKrestni(dalsi, o) &&
    jePrijmeni(s[i], o, false)
  )
    return [s[i].od, dalsi.do];
  return null;
};
