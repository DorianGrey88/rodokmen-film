/**
 * Čtení GEDCOM 5.5.1 a 7 (MyHeritage, Ancestry, Gramps…) → lidé a rodiny v jednoduchém tvaru pro vstup-data.mjs.
 * Bere jen vyjmenované značky. Kontakty, čísla dokladů, víra, rozvody a adopce se nepřevádějí, jen spočítají.
 */
import { bezKontaktu } from "../template/scripts/kontakty.mjs";

export class ChybaVstupu extends Error {}

// ---------- kódování ----------
const CP852 =
  "ÇüéâäůćçłëŐőîŹÄĆÉĹĺôöĽľŚśÖÜŤťŁ×čáíóúĄąŽžĘę¬źČş«»░▒▓│┤ÁÂĚŞ╣║╗╝Żż┐└┴┬├─┼Ăă╚╔╩╦╠═╬¤đĐĎËďŇÍÎě┘┌█▄ŢŮ▀ÓßÔŃńňŠšŔÚŕŰýÝţ´\u00ad˝˛ˇ˘§÷¸°¨˙űŘř■\u00a0";
const ANSEL = {
  0xa1: "Ł",
  0xa2: "Ø",
  0xa3: "Đ",
  0xa4: "Þ",
  0xa5: "Æ",
  0xa6: "Œ",
  0xa7: "ʹ",
  0xa8: "·",
  0xaa: "®",
  0xab: "±",
  0xae: "ʼ",
  0xb0: "ʻ",
  0xb1: "ł",
  0xb2: "ø",
  0xb3: "đ",
  0xb4: "þ",
  0xb5: "æ",
  0xb6: "œ",
  0xb7: "ʺ",
  0xb8: "ı",
  0xb9: "£",
  0xba: "ð",
  0xc0: "°",
  0xc3: "©",
  0xc5: "¿",
  0xc6: "¡",
  0xc7: "ß",
  0xcf: "ß",
};
/** V ANSEL stojí znaménko PŘED písmenem. */
const ZNAMENKA = {
  0xe0: "\u0309",
  0xe1: "\u0300",
  0xe2: "\u0301",
  0xe3: "\u0302",
  0xe4: "\u0303",
  0xe5: "\u0304",
  0xe6: "\u0306",
  0xe7: "\u0307",
  0xe8: "\u0308",
  0xe9: "\u030c",
  0xea: "\u030a",
  0xee: "\u030b",
  0xf0: "\u0327",
  0xf1: "\u0328",
  0xf2: "\u0323",
};
const zAnsel = (b) => {
  let out = "";
  let znam = "";
  for (const x of b) {
    if (ZNAMENKA[x]) {
      znam += ZNAMENKA[x];
      continue;
    }
    out += (x < 0x80 ? String.fromCharCode(x) : (ANSEL[x] ?? "\ufffd")) + znam;
    znam = "";
  }
  return out.normalize("NFC");
};
const zCp852 = (b) => {
  let out = "";
  for (const x of b) out += x < 0x80 ? String.fromCharCode(x) : CP852[x - 0x80];
  return out;
};

/** Obsah souboru → text. Hlavička o kódování často lže, proto nejdřív rozhodují samotné bajty. */
export const dekoduj = (b) => {
  if (b[0] === 0x50 && b[1] === 0x4b)
    throw new ChybaVstupu(
      "Soubor je zabalený (zip nebo gdz). Rozbal ho a dej mi soubor s koncovkou .ged.",
    );
  const kod = (jmeno) =>
    new TextDecoder(jmeno).decode(b).replace(/^\ufeff/, "");
  if (b[0] === 0xff && b[1] === 0xfe)
    return { text: kod("utf-16le"), kodovani: "UTF-16" };
  if (b[0] === 0xfe && b[1] === 0xff)
    return { text: kod("utf-16be"), kodovani: "UTF-16" };
  if (b[1] === 0 && b[3] === 0)
    return { text: kod("utf-16le"), kodovani: "UTF-16" };
  if (b[0] === 0 && b[2] === 0)
    return { text: kod("utf-16be"), kodovani: "UTF-16" };
  try {
    return {
      text: new TextDecoder("utf-8", { fatal: true })
        .decode(b)
        .replace(/^\ufeff/, ""),
      kodovani: "UTF-8",
    };
  } catch {
    // není to UTF-8, rozhodne hlavička
  }
  const char =
    /^\s*1\s+CHAR\s+(.+?)\s*$/m
      .exec(b.subarray(0, 4000).toString("latin1"))?.[1]
      .toUpperCase() ?? "";
  if (/ANSEL/.test(char)) return { text: zAnsel(b), kodovani: "ANSEL" };
  if (/IBMPC|IBM[ -]?PC|852|OEM|MSDOS/.test(char))
    return { text: zCp852(b), kodovani: "CP852" };
  if (/8859-?2|LATIN-?2/.test(char))
    return { text: kod("iso-8859-2"), kodovani: "ISO 8859-2" };
  if (/MAC/.test(char))
    throw new ChybaVstupu(
      "Soubor je ve starém kódování Macintosh, které neumím. Vyexportuj strom znovu v UTF-8.",
    );
  return { text: kod("windows-1250"), kodovani: "Windows-1250" };
};
/** Znaky rozbité už v exportu: „NovÃ¡k“, „Nov?k“, „Nov�k“. */
export const jeRozbite = (t) =>
  /\ufffd|[ÃÅÄĂĹ][\u0080-\u00bf™ˇ˘ł›ľ€‚„…ˇ]|\p{L}\?\p{L}/u.test(t);

// ---------- řádky → strom ----------
export const strom = (text) => {
  const kor = { deti: [] };
  const cesta = [kor];
  let posledni = null;
  let vadne = 0;
  for (const radek of text.split(/\r\n|\n|\r/)) {
    if (!radek.trim()) continue;
    const m =
      /^\s*(\d{1,2})\s+(?:@([^@\s]+)@\s+)?([A-Za-z0-9_]+)(?: (.*))?$/.exec(
        radek,
      );
    if (!m || +m[1] >= cesta.length) {
      // některé programy zalomí poznámku bez značky pokračování
      if (posledni) posledni.v += `\n${radek.trim()}`;
      vadne++;
      continue;
    }
    const uzel = {
      id: m[2] ?? null,
      t: m[3].toUpperCase(),
      v: (m[4] ?? "").replace(/@@/g, "@"),
      deti: [],
    };
    const nad = cesta[+m[1]];
    if (uzel.t === "CONC" || uzel.t === "CONT") {
      nad.v += (uzel.t === "CONT" ? "\n" : "") + uzel.v;
      posledni = nad;
      continue;
    }
    nad.deti.push(uzel);
    cesta.length = +m[1] + 1;
    cesta.push(uzel);
    posledni = uzel;
  }
  return { zaznamy: kor.deti, vadne };
};
const najdi = (u, ...t) => u?.deti.find((d) => t.includes(d.t));
const vsechny = (u, ...t) => u.deti.filter((d) => t.includes(d.t));
const h = (u, t) => najdi(u, t)?.v.trim() ?? "";
const odkaz = (v) => /^@([^@]+)@$/.exec(v.trim())?.[1] ?? null;
const ENTITY = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
export const bezHtml = (t) =>
  t
    .replace(/<\s*(?:br|\/p|\/div|\/li)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) =>
      String.fromCodePoint(Math.min(+n, 0x10ffff)),
    )
    .replace(/&([a-z]+);/gi, (x, n) => ENTITY[n.toLowerCase()] ?? x)
    .replace(/[ \t]+/g, " ")
    .trim();

// ---------- osoby ----------
const SKRYTE =
  /^(?:living|private|žijící|zijici|soukrom[éyá]|<private>|\[living\]|\[private\])$/i;
const NEZNAME =
  /^(?:\?+|n\.?\s?n\.?|unknown|neznám[áéý]|nezjištěn[aáoý]?|_+|-+|\.+)$/i;
/** „NOVÁK“ → „Novák“, „jan novák“ → „Jan Novák“; ochrana soukromí pozná jméno jen podle velkého písmene. */
const pismena = (t) =>
  t
    .split(" ")
    .map((w) =>
      (w.length > 1 && w === w.toUpperCase() && !/^[IVX]+\.?$/.test(w)) ||
      t === t.toLowerCase()
        ? w
            .toLowerCase()
            .replace(/(^|-)(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
        : w,
    )
    .join(" ");
const jmeno = (n) => {
  const m = /^([^/]*)(?:\/([^/]*)\/?(.*))?$/s.exec(
    n.v.replace(/\s+/g, " ").trim(),
  );
  const cisti = (s) =>
    pismena(
      s
        .replace(/["“”„][^"“”„]*["“”]/g, " ")
        .replace(/\([^)]*\)/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );
  const krestni = cisti(m?.[1] || h(n, "GIVN"));
  const prijmeni = cisti(m?.[2] || h(n, "SURN"));
  return {
    krestni,
    prijmeni,
    pripona: (m?.[3] || h(n, "NSFX")).trim(),
    typ: h(n, "TYPE").toLowerCase(),
  };
};
const UDALOSTI = {
  OCCU: null,
  RESI: "Bydliště",
  CENS: "Sčítání lidu",
  EDUC: "Vzdělání",
  GRAD: "Ukončení školy",
  EMIG: "Emigrace",
  IMMI: "Přistěhoval se",
  NATU: "Občanství",
  MILI: "Vojna (voják)",
  _MILT: "Vojna (voják)",
  RETI: "Odchod do penze",
  TITL: "Titul",
  PROP: "Majetek",
  EVEN: "Událost",
  FACT: "Údaj",
};
const NEPREVEDENE = {
  EMAIL: "kontakty",
  PHON: "kontakty",
  ADDR: "kontakty",
  WWW: "kontakty",
  SSN: "čísla dokladů",
  IDNO: "čísla dokladů",
  RELI: "víra a národnost",
  NATI: "víra a národnost",
  DIV: "rozvody",
  ANUL: "rozvody",
  DIVF: "rozvody",
  ADOP: "adopce",
  DSCR: "popis vzhledu",
};
const udaj = (u) => (u ? { kdy: h(u, "DATE"), kde: h(u, "PLAC") } : null);

/** @returns { lide, svatby, mista, hlaseni } */
export const zGedcomu = (bajty) => {
  const { text, kodovani } = dekoduj(bajty);
  if (!/^\s*0\s+HEAD\b/.test(text))
    throw new ChybaVstupu("Soubor není GEDCOM (nezačíná řádkem „0 HEAD“).");
  const { zaznamy, vadne } = strom(text);
  const hlava = zaznamy[0];
  const podle = new Map(
    zaznamy.filter((z) => z.id).map((z) => [`${z.t}:${z.id}`, z]),
  );
  const hlaseni = {
    kodovani,
    verze: h(najdi(hlava, "GEDC") ?? { deti: [] }, "VERS"),
    program: h(hlava, "SOUR"),
    vadne,
    neprevedene: {},
    fotky: 0,
  };
  const pricti = (co) =>
    (hlaseni.neprevedene[co] = (hlaseni.neprevedene[co] ?? 0) + 1);
  /** Volný text ze stromu: bez značek HTML a bez kontaktů, které lidé píšou i do poznámek. */
  const volnyText = (t) => {
    const r = bezKontaktu(bezHtml(t));
    for (let i = 0; i < r.vynechano; i++) pricti("kontakty a odkazy v textu");
    return r.text;
  };
  const poznamky = (u) =>
    vsechny(u, "NOTE", "SNOTE")
      .map((n) => {
        const o = odkaz(n.v);
        return volnyText(
          o
            ? (podle.get(`NOTE:${o}`)?.v ?? podle.get(`SNOTE:${o}`)?.v ?? "")
            : n.v,
        );
      })
      .filter(Boolean);
  const zdroje = (u) =>
    vsechny(u, "SOUR").map((s) => {
      const z = podle.get(`SOUR:${odkaz(s.v)}`);
      return volnyText(
        [z ? h(z, "TITL") || h(z, "ABBR") : odkaz(s.v) ? "" : s.v, h(s, "PAGE")]
          .filter(Boolean)
          .join(", "),
      );
    });

  const mista = new Map();
  const projdiMista = (u) => {
    if (u.t === "OBJE") hlaseni.fotky++;
    const mapa = u.t === "PLAC" && najdi(u, "MAP");
    if (mapa) {
      const cislo = (t) => {
        const m = /^([NSEW])?\s*(-?\d+(?:\.\d+)?)$/i.exec(h(mapa, t));
        return m ? +m[2] * (/[SW]/i.test(m[1] ?? "") ? -1 : 1) : NaN;
      };
      const [lat, lon] = [cislo("LATI"), cislo("LONG")];
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        Math.abs(lat) <= 90 &&
        Math.abs(lon) <= 180
      )
        mista.set(u.v, { plne: u.v, lat, lon });
    }
    u.deti.forEach(projdiMista);
  };
  zaznamy.filter((z) => z.t === "INDI" || z.t === "FAM").forEach(projdiMista);

  const lide = zaznamy
    .filter((z) => z.t === "INDI" && z.id)
    .map((z) => {
      const jmena = vsechny(z, "NAME").map(jmeno);
      const hlavni = jmena.find((j) => /birth|maiden|rodn/.test(j.typ)) ??
        jmena.find((j) => !/married|aka/.test(j.typ)) ??
        jmena[0] ?? { krestni: "", prijmeni: "", pripona: "" };
      const poSnatku = [
        ...jmena
          .filter((j) => j !== hlavni && /married/.test(j.typ))
          .map((j) => j.prijmeni),
        ...vsechny(z, "NAME").flatMap((n) =>
          vsechny(n, "_MARNM").map((x) =>
            pismena(x.v.replace(/\//g, "").trim().split(" ").at(-1) ?? ""),
          ),
        ),
      ].filter((x) => x && x !== hlavni.prijmeni);
      const skryte =
        SKRYTE.test(hlavni.krestni) || SKRYTE.test(hlavni.prijmeni);
      const krestni =
        skryte || NEZNAME.test(hlavni.krestni) ? "" : hlavni.krestni;
      const prijmeni =
        SKRYTE.test(hlavni.prijmeni) || NEZNAME.test(hlavni.prijmeni)
          ? ""
          : hlavni.prijmeni;
      const narozeni = najdi(z, "BIRT");
      const krest = najdi(z, "CHR", "BAPM");
      const smrt = vsechny(z, "DEAT").find((d) => !/^n$/i.test(d.v.trim()));
      const pohreb = najdi(z, "BURI", "CREM");
      const zije =
        skryte ||
        vsechny(z, "NO").some((x) => /^DEAT$/i.test(x.v.trim())) ||
        /^(?:y|1|true|ano)$/i.test(h(z, "_LIVING")) ||
        vsechny(z, "RESN").some((x) => /privacy|confidential/i.test(x.v));
      const fakta = [];
      for (const d of z.deti) {
        if (NEPREVEDENE[d.t]) pricti(NEPREVEDENE[d.t]);
        if (d.t === "RESI" && najdi(d, "EMAIL", "PHON", "ADDR", "WWW"))
          pricti("kontakty");
        if (!(d.t in UDALOSTI) || d.t === "OCCU") continue;
        const typ = h(d, "TYPE");
        const obsah = [volnyText(/^y$/i.test(d.v.trim()) ? "" : d.v), typ]
          .filter(Boolean)
          .join(", ");
        const { kdy, kde } = udaj(d);
        if (obsah || kdy || kde)
          fakta.push({ nazev: UDALOSTI[d.t], text: obsah, kdy, kde });
      }
      const pricina = smrt && h(smrt, "CAUS");
      if (pricina)
        fakta.push({
          nazev: "Příčina úmrtí",
          text: volnyText(pricina),
          kdy: "",
          kde: "",
        });
      const prezdivka = vsechny(z, "NAME")
        .map((n) => h(n, "NICK"))
        .find(Boolean);
      if (prezdivka)
        fakta.push({ nazev: "Přezdívka", text: prezdivka, kdy: "", kde: "" });
      return {
        id: z.id,
        krestni,
        prijmeni,
        pripona: hlavni.pripona,
        poSnatku,
        pohlavi: { M: "M", F: "F" }[h(z, "SEX").toUpperCase()] ?? null,
        zije: zije ? true : smrt || pohreb ? false : null,
        narozeni:
          h(narozeni ?? { deti: [] }, "DATE") || !krest
            ? udaj(narozeni)
            : {
                ...udaj(krest),
                kde: h(krest, "PLAC") || h(narozeni ?? { deti: [] }, "PLAC"),
                krest: true,
              },
        umrti:
          smrt && (h(smrt, "DATE") || !pohreb)
            ? udaj(smrt)
            : pohreb
              ? {
                  ...udaj(pohreb),
                  kde: smrt ? h(smrt, "PLAC") : "",
                  pohreb: true,
                }
              : null,
        povolani: vsechny(z, "OCCU")
          .map((o) => volnyText(o.v))
          .filter(Boolean),
        fakta,
        poznamky: [
          ...poznamky(z),
          ...z.deti
            .filter((d) => ["BIRT", "DEAT", "CHR", "BAPM"].includes(d.t))
            .flatMap(poznamky),
        ],
        zdroje: [
          ...new Set([z, ...z.deti].flatMap(zdroje).filter(Boolean)),
        ].slice(0, 5),
        rodiny: vsechny(z, "FAMC").map((f) => ({
          id: odkaz(f.v),
          druh: h(f, "PEDI").toLowerCase(),
        })),
        rozbite: vsechny(z, "NAME").some((n) => jeRozbite(n.v)),
      };
    });

  const osoby = new Map(lide.map((p) => [p.id, p]));
  const svatby = [];
  const rodiny = new Map();
  for (const f of zaznamy.filter((z) => z.t === "FAM" && z.id)) {
    for (const d of f.deti) if (NEPREVEDENE[d.t]) pricti(NEPREVEDENE[d.t]);
    const o = (t) => {
      const id = odkaz(h(f, t));
      return id && osoby.has(id) ? id : null;
    };
    let [otec, matka] = [o("HUSB"), o("WIFE")];
    if (osoby.get(otec)?.pohlavi === "F" && osoby.get(matka)?.pohlavi !== "F")
      [otec, matka] = [matka, otec];
    if (otec) osoby.get(otec).pohlavi ??= "M";
    if (matka) osoby.get(matka).pohlavi ??= "F";
    rodiny.set(f.id, { otec, matka });
    if (otec && matka)
      svatby.push({
        a: otec,
        b: matka,
        ...(udaj(najdi(f, "MARR")) ?? { kdy: "", kde: "" }),
      });
    // některé programy píšou vazbu jen u rodiny, ne u dítěte
    for (const c of vsechny(f, "CHIL")) {
      const dite = osoby.get(odkaz(c.v));
      if (dite && !dite.rodiny.some((r) => r.id === f.id))
        dite.rodiny.push({ id: f.id, druh: "" });
    }
  }
  for (const p of lide) {
    const zname = p.rodiny.filter((r) => rodiny.has(r.id));
    const vlastni = zname.filter((r) => !/adopt|foster|step|seal/.test(r.druh));
    const rodne = zname.filter((r) => r.druh === "birth");
    const vyber = rodne.length === 1 ? rodne : vlastni.length ? vlastni : zname;
    if (vyber.length === 1) Object.assign(p, rodiny.get(vyber[0].id));
    if (vyber.length > 1) p.vicRodicu = vyber.map((r) => rodiny.get(r.id));
    if (vyber.length && !vlastni.length && !rodne.length)
      p.nevlastniRodice = true;
    delete p.rodiny;
  }
  return { lide, svatby, mista: [...mista.values()], hlaseni };
};
