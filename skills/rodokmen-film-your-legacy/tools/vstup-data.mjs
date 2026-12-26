/**
 * Lidé ze stromu (vstup-gedcom.mjs) a z rozhovoru (rodina.json) → stejný tvar dat, jaký film čte z rodokmenu.
 * Co je sporné, se nerozhoduje: vrátí se jako nejasnost. S váhou „stop“ se data nezapíšou, dokud neodpoví člověk.
 *
 * Ochranu žijících dělá až export filmu, stejně jako u rodokmenu. Tady se jen zařídí, aby o všech, kdo mohou žít, věděl:
 * i o těch, kdo ve filmu nebudou, protože by jejich jméno mohlo zaznít ve vzpomínce.
 */
import { vypadaJakoAdresa } from "../template/scripts/kontakty.mjs";
import { datum, jenRok, misto } from "./vstup-datum.mjs";

const BARVY = [
  "#EFB45F",
  "#7FA38A",
  "#C97B63",
  "#6F8FB0",
  "#B79AC2",
  "#8E9B4C",
  "#D19A9A",
  "#5E9C9C",
];
const DOLOZENI = { matrika: "doc", rodina: "fam", nejiste: "prob", cizi: "mh" };
const NAD_GENERACI = 45; // víc už se do čísla předka nevejde
export const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const jeDatum = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "");
const svoleni = (s) =>
  Boolean(s && typeof s.kdo === "string" && s.kdo.trim() && jeDatum(s.kdy));
/** Příjmení manžela → manželky: Veselý → Veselá, Hájek → Hájková. Cizí a nesklonná (Martinů, Jarní) zůstanou. */
export const zenskePrijmeni = (x) =>
  /(?:ová|á|í|ů|ých)$/.test(x)
    ? x
    : /ý$/.test(x)
      ? x.replace(/ý$/, "á")
      : `${x.replace(/e([kc])$/, "$1").replace(/[aeoě]$/, "")}ová`;
/** Text do markdownu: bez nadpisů, poznámek a odkazů, které by změnily stavbu souboru. */
const doTextu = (t) =>
  String(t ?? "")
    .replace(/<!--|-->/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*#+\s*/gm, "")
    .replace(/\r/g, "")
    .trim();
const pribuzenstvi = (gen, m) => {
  if (!gen) return "výchozí osoba rodokmenu";
  if (gen === 1) return m ? "otec" : "matka";
  const zaklad = "pra".repeat(gen - 2) + (m ? "dědeček" : "babička");
  return gen < 6
    ? zaklad
    : `${m ? "předek" : "předkyně"} v ${gen}. generaci (${zaklad})`;
};

/** Doplní a opraví lidi podle rodina.json. Pole, které v opravě je, má přednost před stromem. */
const sluc = (strom, rodina, vada) => {
  const lide = new Map((strom?.lide ?? []).map((p) => [p.id, { ...p }]));
  const svatby = [...(strom?.svatby ?? [])];
  const videno = new Set();
  for (const o of rodina.lide) {
    if (!o?.id || typeof o.id !== "string") {
      vada("lide", "Záznam v „lide“ nemá id (krátké slovo bez mezer).");
      continue;
    }
    if (videno.has(o.id))
      vada(`lide:${o.id}`, `Id „${o.id}“ je v „lide“ dvakrát.`);
    videno.add(o.id);
    const p = lide.get(o.id) ?? {
      id: o.id,
      krestni: "",
      prijmeni: "",
      poSnatku: [],
      pohlavi: null,
      zije: null,
      narozeni: null,
      umrti: null,
      povolani: [],
      fakta: [],
      poznamky: [],
      zdroje: [],
    };
    if (strom && !lide.has(o.id) && !o.jmeno) {
      vada(
        `lide:${o.id}`,
        `Oprava pro „${o.id}“, ale takový člověk ve stromu není a nemá ani jméno.`,
      );
      continue;
    }
    if (o.jmeno) {
      const casti = String(o.jmeno).trim().split(/\s+/);
      p.krestni = casti.length > 1 ? casti.slice(0, -1).join(" ") : casti[0];
      p.prijmeni = casti.length > 1 ? casti.at(-1) : "";
      p.pripona = "";
      p.rozbite = false;
    }
    if (o.pohlavi)
      p.pohlavi =
        {
          m: "M",
          muz: "M",
          muž: "M",
          f: "F",
          z: "F",
          ž: "F",
          zena: "F",
          žena: "F",
        }[String(o.pohlavi).toLowerCase()] ?? p.pohlavi;
    for (const k of [
      "zije",
      "narozeni",
      "umrti",
      "povolani",
      "poznamky",
      "otec",
      "matka",
      "dolozeni",
      "svoleni",
      "pribuzny",
      "vynechat",
    ])
      if (k in o) p[k] = o[k];
    for (const k of ["narozeni", "umrti"])
      if (typeof p[k] === "string") p[k] = { kdy: p[k], kde: "" };
    // napsané úmrtí znamená, že člověk nežije; výslovné „zije“ v téže opravě má přednost
    if (o.umrti && !("zije" in o)) p.zije = false;
    if (o.zije === true && !("umrti" in o)) p.umrti = null;
    for (const k of ["povolani", "poznamky"])
      p[k] = [p[k] ?? []].flat().map(String);
    if ("otec" in o || "matka" in o)
      p.vicRodicu = p.nevlastniRodice = undefined;
    if (o.rodnePrijmeni)
      [p.poSnatku, p.prijmeni] = [
        [...p.poSnatku, p.prijmeni].filter(Boolean),
        o.rodnePrijmeni,
      ];
    if (o.poSnatku) p.poSnatku = [o.poSnatku].flat();
    if (o.fakta)
      p.fakta = [...p.fakta, ...o.fakta.map((t) => ({ volne: String(t) }))];
    p.rucne = true;
    p.novy = !strom || !strom.lide.some((x) => x.id === o.id);
    lide.set(o.id, p);
  }
  for (const s of rodina.svatby) {
    const i = svatby.findIndex(
      (x) => (x.a === s.a && x.b === s.b) || (x.a === s.b && x.b === s.a),
    );
    if (!lide.has(s.a) || !lide.has(s.b))
      vada("svatby", `Svatba „${s.a}“ a „${s.b}“: jeden z nich v „lide“ není.`);
    else if (i >= 0) svatby[i] = { ...svatby[i], ...s };
    else svatby.push({ kdy: "", kde: "", ...s });
  }
  for (const [id, p] of lide) if (p.vynechat) lide.delete(id);
  for (const p of lide.values())
    for (const k of ["otec", "matka"])
      if (p[k] && !lide.has(p[k])) {
        if (
          p.rucne &&
          rodina.lide.some((o) => o.id === p.id && o[k] === p[k]) &&
          !rodina.lide.some((o) => o.id === p[k] && o.vynechat)
        )
          vada(
            `lide:${p.id}`,
            `U „${p.id}“ je ${k} „${p[k]}“, ale takový člověk v „lide“ není.`,
          );
        p[k] = null;
      }
  return { lide, svatby: svatby.filter((s) => lide.has(s.a) && lide.has(s.b)) };
};

/**
 * @param strom výsledek zGedcomu(), nebo null
 * @param rodina obsah rodina.json
 * @returns { nejasnosti, vystup } – vystup je null, dokud zbývá nejasnost s váhou „stop“
 */
export const sestav = (strom, vstup, dnes = new Date()) => {
  const letos = dnes.getFullYear();
  const rodina = { nazev: "", puvod: "", hlavniOsoba: "", ...vstup };
  const nejasnosti = [];
  const potvrzeno = new Map(
    (vstup.potvrzeno ?? []).filter(svoleni).map((x) => [x.id, x]),
  );
  const pridej = (vaha, id, text, lzePotvrdit = false) => {
    if (nejasnosti.some((n) => n.id === id && n.text === text)) return;
    nejasnosti.push({
      id,
      vaha: lzePotvrdit && potvrzeno.has(id) ? "info" : vaha,
      text,
      ...(lzePotvrdit ? { lzePotvrdit } : {}),
    });
  };
  const stop = (id, text) => pridej("stop", id, text);
  const over = (id, text) => pridej("stop", id, text, true);
  const info = (id, text) => pridej("info", id, text);
  for (const k of [
    "lide",
    "svatby",
    "vzpominky",
    "fotky",
    "mista",
    "dalsiZijici",
    "potvrzeno",
  ]) {
    if (vstup[k] !== undefined && !Array.isArray(vstup[k]))
      stop("rodina.json", `„${k}“ musí být seznam.`);
    if (!Array.isArray(rodina[k])) rodina[k] = [];
  }
  if ((vstup.potvrzeno ?? []).length !== potvrzeno.size)
    stop(
      "potvrzeno",
      "V „potvrzeno“ musí mít každá položka id, kdo a kdy (RRRR-MM-DD).",
    );
  const { lide, svatby } = sluc(strom, rodina, stop);
  const hotovo = (vystup = null) => ({
    nejasnosti: nejasnosti.sort((a, b) =>
      a.vaha === b.vaha ? 0 : a.vaha === "stop" ? -1 : 1,
    ),
    vystup: nejasnosti.some((n) => n.vaha === "stop") ? null : vystup,
  });
  const jmeno = (p) =>
    [p.krestni, p.prijmeni, p.pripona].filter(Boolean).join(" ");
  const popis = (p) => `${jmeno(p) || "bez jména"} [${p.id}]`;

  if (strom && !["rodina", "cizi", "smiseny"].includes(rodina.puvod))
    stop(
      "puvod",
      "Kdo strom sestavil? Do „puvod“ napiš „rodina“ (sami z vyprávění a dokladů), „cizi“ (převzatý z internetu), nebo „smiseny“.",
    );
  const koren = lide.get(rodina.hlavniOsoba);
  if (!koren) {
    stop(
      "hlavni-osoba",
      rodina.hlavniOsoba
        ? `Hlavní osoba „${rodina.hlavniOsoba}“ mezi lidmi není.`
        : "Od koho má film počítat předky? Jeho id napiš do „hlavniOsoba“.",
    );
    return hotovo();
  }

  // ---------- předci a jejich čísla ----------
  const cisla = new Map();
  const dojdi = (id, k, cesta) => {
    const p = lide.get(id);
    if (cesta.has(id))
      return stop(
        `kruh:${id}`,
        `${popis(p)} je ve stromu předkem sám sobě. Oprav otce nebo matku.`,
      );
    const ma = cisla.get(id) ?? [];
    // předek dostupný více cestami má víc čísel; u velkých stromů stačí omezený počet
    if (Math.log2(k) >= NAD_GENERACI || ma.length >= 32) return;
    ma.push(k);
    cisla.set(id, ma);
    cesta.add(id);
    if (p.otec) dojdi(p.otec, 2 * k, cesta);
    if (p.matka) dojdi(p.matka, 2 * k + 1, cesta);
    cesta.delete(id);
  };
  dojdi(koren.id, 1, new Set());
  for (const c of cisla.values()) c.sort((a, b) => a - b);
  const predci = [...cisla]
    .sort((a, b) => a[1][0] - b[1][0])
    .map(([id]) => lide.get(id));
  const jePredek = (p) => cisla.has(p.id);

  // ---------- data ----------
  const deti = new Map();
  for (const p of lide.values())
    for (const r of new Set([p.otec, p.matka]))
      if (r) deti.set(r, [...(deti.get(r) ?? []), p]);
  const oddanyDo = new Map();
  for (const s of svatby) {
    s.d = datum(s.kdy, letos);
    if (s.d?.do)
      for (const x of [s.a, s.b])
        oddanyDo.set(x, Math.min(oddanyDo.get(x) ?? 9999, s.d.do));
    if (s.d?.potiz && jePredek(lide.get(s.a)) && jePredek(lide.get(s.b)))
      (strom ? info : stop)(
        `datum:${s.a}:svatba`,
        `Svatba ${popis(lide.get(s.a))}: „${s.kdy}“ – ${s.d.potiz}.`,
      );
  }
  for (const p of lide.values()) {
    p.n = datum(p.narozeni?.kdy, letos);
    p.u = datum(p.umrti?.kdy, letos);
    if (p.umrti && p.zije === null) p.zije = false;
    for (const [d, co, kdy] of [
      [p.n, "narození", p.narozeni?.kdy],
      [p.u, "úmrtí", p.umrti?.kdy],
    ])
      if (d?.potiz && jePredek(p))
        (strom &&
          !(
            p.rucne &&
            rodina.lide.some(
              (o) =>
                o.id === p.id && o[co === "narození" ? "narozeni" : "umrti"],
            )
          )
          ? info
          : stop)(
          `datum:${p.id}:${co}`,
          `${popis(p)}, ${co} „${kdy}“: ${d.potiz}.`,
        );
    const spatne = p.n?.od && p.u?.do && p.u.do < p.n.od;
    if (spatne && !jePredek(p)) p.n = p.u = null; // bez dat zůstane chráněný
    if (!jePredek(p)) continue;
    if (spatne)
      stop(
        `zivot:${p.id}`,
        `${popis(p)}: úmrtí (${p.umrti.kdy}) je před narozením (${p.narozeni.kdy}).`,
      );
    if (p.zije === true && p.umrti)
      stop(
        `zivot:${p.id}`,
        `${popis(p)} je označený jako žijící, a přitom má zapsané úmrtí. Co platí?`,
      );
    if (p.n?.do && p.u?.od && p.u.od - p.n.do > 105)
      over(
        `vek:${p.id}`,
        `${popis(p)} by se dožil(a) víc než ${p.u.od - p.n.do} let. Nejsou to dva lidé?`,
      );
    if (p.vicRodicu)
      stop(
        `rodice:${p.id}`,
        `${popis(p)} má ve stromu dvoje rodiče: ${p.vicRodicu
          .map((r) =>
            [r.otec, r.matka]
              .filter(Boolean)
              .map((x) => popis(lide.get(x) ?? { id: x }))
              .join(" a "),
          )
          .join(" / ")}. Do „lide“ napiš, kteří platí (otec, matka).`,
      );
    if (p.nevlastniRodice)
      stop(
        `rodice:${p.id}`,
        `${popis(p)}: strom vede rodiče jako adoptivní nebo pěstounské. Smí o tom film mluvit, a koho má brát? Zapiš otec a matka.`,
      );
    if (p.rozbite)
      over(
        `znaky:${p.id}`,
        `Jméno ${popis(p)} má poškozené znaky. Vyexportuj strom znovu v UTF-8, nebo jméno oprav v „lide“.`,
      );
  }
  for (const p of predci)
    for (const [id, nejvic, kdo] of [
      [p.otec, 80, "otec"],
      [p.matka, 55, "matka"],
    ]) {
      const r = lide.get(id);
      if (!r || !p.n) continue;
      const [od, dol] = [p.n.od ?? -Infinity, p.n.do ?? Infinity];
      if (r.n?.od && dol - r.n.od < 13)
        over(
          `rodic:${p.id}:${kdo}`,
          `${popis(p)}: ${kdo} ${popis(r)} by měl(a) při narození dítěte méně než 13 let.`,
        );
      else if (r.n?.do && od - r.n.do > nejvic)
        over(
          `rodic:${p.id}:${kdo}`,
          `${popis(p)}: ${kdo} ${popis(r)} by měl(a) při narození dítěte přes ${nejvic} let.`,
        );
      if (r.u?.do && od > r.u.do + (kdo === "otec" ? 1 : 0))
        over(
          `rodic:${p.id}:${kdo}:umrti`,
          `${popis(p)} se narodil(a) až po smrti rodiče: ${kdo} ${popis(r)}.`,
        );
    }

  // ---------- nejpozdější možné narození: jen z jistých mezí, nikdy se nezapisuje jako údaj ----------
  const doRoku = new Map();
  for (const p of lide.values()) {
    const m = [
      p.n?.do,
      p.u?.do,
      oddanyDo.has(p.id) ? oddanyDo.get(p.id) - 14 : null,
    ].filter((x) => x);
    if (m.length) doRoku.set(p.id, p.n?.do ?? Math.min(...m));
  }
  for (let kolo = 0, zmena = true; zmena && kolo < 60; kolo++) {
    zmena = false;
    for (const p of lide.values()) {
      if (p.n?.do) continue;
      const [o, m] = [lide.get(p.otec), lide.get(p.matka)];
      const meze = [
        doRoku.get(p.id),
        ...(deti.get(p.id) ?? []).map((d) => doRoku.get(d.id) - 14),
        doRoku.get(o?.id) + 90,
        doRoku.get(m?.id) + 60,
        o?.u?.do + 1,
        m?.u?.do,
      ].filter((x) => Number.isFinite(x));
      if (!meze.length) continue;
      const v = Math.min(...meze);
      if (v < (doRoku.get(p.id) ?? Infinity)) {
        doRoku.set(p.id, v);
        zmena = true;
      }
    }
  }
  /** Stejné lhůty jako ve filmu (100 let života, 30 po smrti); při pochybnosti ano. */
  const chraneny = (p) => {
    if (p.zije === true) return true;
    if (p.u?.do) return letos - p.u.do < 30;
    const n = doRoku.get(p.id);
    return n === undefined || letos - n < 130;
  };

  // ---------- adresy osob ----------
  const slugy = new Map();
  const pouzite = new Set();
  for (const p of predci) {
    const zaklad =
      (p.novy ? slugify(p.id) : "") ||
      slugify(`${jmeno(p)} ${p.n?.od ?? p.n?.do ?? ""}`) ||
      slugify(p.id) ||
      "osoba";
    let s = zaklad;
    for (let n = 2; pouzite.has(s); n++) s = `${zaklad}-${n}`;
    pouzite.add(s);
    slugy.set(p.id, s);
  }
  const bezJmena = (p) => !p.krestni;
  if (bezJmena(koren))
    stop(
      `jmeno:${koren.id}`,
      "Hlavní osoba nemá křestní jméno. Doplň ho v „lide“.",
    );
  if (!koren.pohlavi)
    stop(`pohlavi:${koren.id}`, `${popis(koren)}: chybí pohlaví (m, nebo f).`);
  for (const p of predci)
    if (bezJmena(p) && p !== koren && Math.log2(cisla.get(p.id)[0]) < 5)
      info(
        `jmeno:${p.id}`,
        `Předek [${p.id}] (${pribuzenstvi(Math.floor(Math.log2(cisla.get(p.id)[0])), p.pohlavi !== "F")}) nemá křestní jméno. Ve filmu nebude, dokud ho nedoplníš.`,
      );

  // ---------- místa ----------
  const mista = new Map();
  const nazvyMist = new Map();
  for (const m of strom?.mista ?? []) {
    const c = misto(m.plne);
    if (!c) continue;
    const jine = mista.get(c.nazev);
    if (
      jine &&
      (Math.abs(jine.lat - m.lat) > 0.05 || Math.abs(jine.lon - m.lon) > 0.08)
    ) {
      // dvě obce téhož jména se nesmějí slít v jednu
      const nazev = `${c.nazev} / ${c.dal || "druhá"}`;
      nazvyMist.set(m.plne, nazev);
      mista.set(nazev, { lat: m.lat, lon: m.lon });
      info(
        `misto:${slugify(c.nazev)}`,
        `„${c.nazev}“ jsou ve stromu dvě různá místa. Druhé vedu jako „${nazev}“.`,
      );
    } else if (!jine) mista.set(c.nazev, { lat: m.lat, lon: m.lon });
  }
  /** Kmen jména místa („Holic“), aby se poznalo i skloňované. Jen když ho člověk zadá: „Lhot“ by chytilo i Lhotku. */
  const tvary = {};
  for (const m of rodina.mista) {
    if (m?.nazev && typeof m.tvar === "string" && m.tvar.length >= 3)
      tvary[m.nazev] = { re: m.tvar.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") };
    if (
      typeof m.nazev === "string" &&
      Number.isFinite(m.lat) &&
      Number.isFinite(m.lon)
    )
      mista.set(m.nazev, { lat: m.lat, lon: m.lon });
    else
      stop(
        "mista",
        `Místo „${m.nazev ?? "?"}“ potřebuje nazev, lat a lon (čísla).`,
      );
  }
  const kde = (v) => {
    const c = misto(v);
    if (!c) return { text: "", nazev: null };
    const nazev = nazvyMist.get(v) ?? c.nazev;
    return { text: nazev + (c.dum ? ` čp. ${c.dum}` : ""), nazev };
  };

  // ---------- texty osoby ----------
  const udalost = (znak, d, k, dodatek = "") => {
    // dům se čtyřmi číslicemi by se bez data četl jako rok
    const telo = [dodatek, d?.text || (k ? "?," : "?"), k]
      .filter(Boolean)
      .join(" ");
    return `${znak} ${telo}`;
  };
  const roky = (p) => {
    const [n, u] = [jenRok(p.n), jenRok(p.u)];
    if (p.zije !== false && !u) return n ? `* ${n}` : "";
    if (!n) return u ? `† ${u}` : "† ?";
    return `${n}${/ /.test(n + u) ? " – " : "–"}${u || "?"}`;
  };
  const maleNaZacatku = (t) =>
    /^\p{Lu}(?!\p{Lu})/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
  const povolani = (p) =>
    (p.povolani ?? []).map((t) =>
      maleNaZacatku(doTextu(t).replace(/\n+/g, ", ")),
    );
  const volne = (p) =>
    (p.fakta ?? [])
      .map((f) => {
        // malé písmeno na začátku by film četl jako povolání
        if (f.volne)
          return doTextu(f.volne).replace(/^\p{Ll}/u, (x) => x.toUpperCase());
        const d = datum(f.kdy, letos);
        const t = [
          d?.text,
          kde(f.kde).text,
          doTextu(f.text).replace(/\n+/g, " "),
        ]
          .filter(Boolean)
          .join(", ");
        return t ? `${f.nazev}: ${t}` : "";
      })
      .filter(Boolean);
  const fakta = (p) => {
    if (p.zije === true) return p.n?.text ? [`* ${jenRok(p.n)}`] : [];
    const out = [];
    const n = kde(p.narozeni?.kde).text;
    if (p.n?.text || n)
      out.push(
        udalost(
          "*",
          p.n,
          n,
          p.narozeni?.krest ? (p.pohlavi === "F" ? "křtěna" : "křtěn") : "",
        ),
      );
    out.push(...povolani(p));
    const partner = partnerPredka(p);
    for (const s of svatby.filter((x) => x.a === p.id || x.b === p.id)) {
      const druhy = lide.get(s.a === p.id ? s.b : s.a);
      const m = kde(s.kde).text;
      if (druhy.id === partner) {
        if (s.d?.text || m)
          out.push(
            `× ${[s.d?.text || (m ? "?," : ""), m].filter(Boolean).join(" ")}, ${jmeno(druhy) || "neznámé jméno"}`,
          );
      } else if (jmeno(druhy))
        out.push(
          `${druhy.pohlavi === "M" ? "manžel" : "manželka"} z jiného sňatku: ${[jmeno(druhy), s.d?.text, m].filter(Boolean).join(", ")}`,
        );
    }
    if (p.poSnatku?.length && p.pohlavi === "F")
      out.push(...p.poSnatku.map((x) => `provdaná ${x}`));
    out.push(...volne(p));
    if (p.umrti || p.zije === false) {
      const u = kde(p.umrti?.kde).text;
      // pohřeb dává jen nejpozdější možné datum smrti
      const d =
        p.umrti?.pohreb && p.u?.do ? { text: `nejpozději ${p.u.do}` } : p.u;
      out.push(d?.text || u ? udalost("†", d, u) : "† ?");
    }
    return out;
  };
  /** Druhý rodič dítěte, přes které vede linie k hlavní osobě. */
  const partnerPredka = (p) => {
    const k = cisla.get(p.id)?.[0];
    if (!k || k === 1) return null;
    const dite = predci.find(
      (x) =>
        cisla.get(x.id).includes(k >> 1) ||
        cisla.get(x.id)[0] === Math.floor(k / 2),
    );
    return dite
      ? ((dite.otec === p.id ? dite.matka : dite.otec) ?? null)
      : null;
  };

  // ---------- rody ----------
  const maCislo = new Map();
  for (const [id, c] of cisla) for (const k of c) maCislo.set(k, id);
  const korenyRodu = [];
  const zaloz = (k) => {
    const [o, m] = [2 * k, 2 * k + 1].map((x) =>
      maCislo.has(x) && !bezJmena(lide.get(maCislo.get(x))) ? x : null,
    );
    if (k >= 8 || (!o && !m)) return korenyRodu.push(k);
    for (const x of [o, m]) if (x) zaloz(x);
  };
  zaloz(1);
  const rodCisla = (k) => {
    for (let x = k; x >= 1; x = Math.floor(x / 2))
      if (korenyRodu.includes(x)) return x;
    return null;
  };
  const rody = {};
  const slugyRodu = new Map();
  for (const [i, k] of korenyRodu.entries()) {
    const p = lide.get(maCislo.get(k));
    const vlastni = vstup.rody?.[k] ?? {};
    // příjmení člověka, který může žít, do názvu nepatří
    const nazev =
      vlastni.nazev ||
      (chraneny(p) || !p.prijmeni ? `Rod č. ${k}` : `Rod ${p.prijmeni}`);
    let slug = slugify(nazev.replace(/^Rod (?!č)/, "")) || `rod-${k}`;
    if (rody[slug]) slug += `-${k}`;
    slugyRodu.set(k, slug);
    rody[slug] = {
      k,
      slug,
      name: nazev,
      desc: vlastni.popis ?? "",
      color: BARVY[i % BARVY.length],
      root: slugy.get(p.id),
      people: [],
    };
  }

  // ---------- příbuzní mimo přímou linii ----------
  const bocni = new Map(predci.map((p) => [p.id, []]));
  const uvedeni = new Set();
  const roky2 = (p) => {
    if (p.zije === true)
      return p.n?.do && letos - p.n.do < 100 ? `* ${jenRok(p.n)}` : "";
    if (p.n?.text || p.u?.text) return roky(p);
    const d = doRoku.get(p.id);
    return d !== undefined && letos - d >= 130 ? `před ${d}` : "";
  };
  const pridejBocniho = (ke, p, vztah) => {
    if (uvedeni.has(p.id) || jePredek(p) || !p.krestni) return;
    uvedeni.add(p.id);
    const r = roky2(p);
    const zavorka = r ? ` (${r})` : "";
    const odhad =
      !p.n?.text && !p.u?.text && r ? "rok je jen odhad podle příbuzných" : "";
    const seznam = bocni.get(ke.id);
    const cele = jmeno(p).replace(/[()]/g, "");
    seznam.push({
      name: cele + zavorka,
      text: chraneny(p)
        ? vztah
        : [vztah, ...povolani(p), ...volne(p), odhad]
            .filter(Boolean)
            .join(", "),
      records: [],
    });
    if (!chraneny(p)) return;
    // vdanou ženu prozradí i jméno po muži
    const dalsi = new Set([
      ...(p.poSnatku ?? []),
      ...(p.pohlavi === "F"
        ? svatby
            .filter((s) => s.a === p.id || s.b === p.id)
            .map((s) => lide.get(s.a === p.id ? s.b : s.a).prijmeni)
            .filter(Boolean)
            .map(zenskePrijmeni)
        : []),
    ]);
    for (const x of dalsi)
      if (x && x !== p.prijmeni)
        seznam.push({
          name: `${p.krestni} ${x}${zavorka}`,
          text: `${vztah}, jméno po sňatku`,
          records: [],
        });
  };
  for (const s of svatby)
    if (s.a === koren.id || s.b === koren.id) {
      const x = lide.get(s.a === koren.id ? s.b : s.a);
      pridejBocniho(koren, x, x.pohlavi === "M" ? "manžel" : "manželka");
    }
  const potomci = (id, gen, videni) => {
    for (const d of deti.get(id) ?? []) {
      if (videni.has(d.id)) continue;
      videni.add(d.id);
      const m = d.pohlavi === "M";
      pridejBocniho(
        koren,
        d,
        gen === 1
          ? m
            ? "syn"
            : "dcera"
          : gen === 2
            ? m
              ? "vnuk"
              : "vnučka"
            : "potomek",
      );
      potomci(d.id, gen + 1, videni);
    }
  };
  potomci(koren.id, 1, new Set([koren.id]));
  for (const p of predci) {
    const sour = new Set([
      ...(deti.get(p.otec) ?? []),
      ...(deti.get(p.matka) ?? []),
    ]);
    for (const s of sour) {
      if (s.id === p.id) continue;
      const pul =
        p.otec && p.matka && (s.otec !== p.otec || s.matka !== p.matka)
          ? "polorodý "
          : "";
      pridejBocniho(
        p,
        s,
        pul +
          (s.pohlavi === "M"
            ? "bratr"
            : s.pohlavi === "F"
              ? "sestra"
              : "sourozenec"),
      );
    }
  }
  let mimo = 0;
  for (const p of lide.values()) {
    if (jePredek(p) || uvedeni.has(p.id)) continue;
    const ke = lide.get(p.pribuzny?.komu);
    if (p.pribuzny && (!ke || !jePredek(ke)))
      stop(
        `pribuzny:${p.id}`,
        `„${p.id}“ je příbuzný „${p.pribuzny.komu}“, ale ten není hlavní osoba ani její předek.`,
      );
    else if (ke) pridejBocniho(ke, p, p.pribuzny.jak || "příbuzný");
    else if (chraneny(p))
      pridejBocniho(koren, p, "další člověk ze stromu, může žít");
    else mimo++;
  }
  for (const x of rodina.dalsiZijici)
    if (typeof x === "string" && /\S\s+\S/.test(x.trim()))
      bocni.get(koren.id).push({
        name: x.replace(/[()]/g, "").trim(),
        text: "chráněný člověk mimo strom",
        records: [],
      });
    else
      stop(
        "dalsiZijici",
        "V „dalsiZijici“ musí být celá jména (křestní i příjmení).",
      );

  // ---------- osoby filmu ----------
  const vychozi = strom
    ? { rodina: "fam", cizi: "mh", smiseny: "mh" }[rodina.puvod]
    : "fam";
  const people = {};
  for (const p of predci) {
    const c = cisla.get(p.id);
    const k = c[0];
    const slug = slugy.get(p.id);
    const gen = Math.floor(Math.log2(k));
    if (p.dolozeni && !DOLOZENI[p.dolozeni])
      stop(
        `dolozeni:${p.id}`,
        `${popis(p)}: „dolozeni“ smí být matrika, rodina, nejiste, cizi.`,
      );
    const rod = rodCisla(k);
    const partner = partnerPredka(p);
    const pozn =
      p.zije === true
        ? "Žijící – údaje jen základní."
        : [
            ...(p.poznamky ?? []).map(doTextu),
            ...(p.zdroje?.length
              ? [
                  `Zdroje uvedené ve stromu, neověřené: ${p.zdroje.map(doTextu).join("; ")}`,
                ]
              : []),
          ].join("\n\n");
    people[slug] = {
      k,
      slug,
      name: jmeno(p) || "neznámé jméno",
      y: roky(p),
      st: bezJmena(p)
        ? "unk"
        : (DOLOZENI[p.dolozeni] ?? (p.novy ? "fam" : vychozi)),
      gen,
      sex: k > 1 ? (k % 2 ? "F" : "M") : (p.pohlavi ?? "M"),
      rel: pribuzenstvi(gen, k % 2 === 0),
      line: rod,
      lineSlug: rod ? slugyRodu.get(rod) : null,
      facts: fakta(p),
      note: pozn,
      records: [],
      father: slugy.get(p.otec) ?? null,
      mother: slugy.get(p.matka) ?? null,
      child: k > 1 ? slugy.get(maCislo.get(Math.floor(k / 2))) : null,
      children: [
        ...new Set(
          c
            .filter((x) => x > 1)
            .map((x) => slugy.get(maCislo.get(Math.floor(x / 2)))),
        ),
      ],
      spouse: partner ? slugy.get(partner) : null,
      side: bocni.get(p.id),
      also: c.slice(1).map((x) => ({ k: x, line: rodCisla(x) })),
    };
    if (rod) rody[slugyRodu.get(rod)].people.push(slug);
  }

  // ---------- místa filmu ----------
  const vMiste = new Map();
  for (const p of predci) {
    if (p.zije === true) continue;
    const svatba = svatby.find((s) => s.a === p.id || s.b === p.id);
    const nazev = [p.narozeni?.kde, svatba?.kde, p.umrti?.kde]
      .map((x) => kde(x).nazev)
      .find((x) => x && mista.has(x));
    if (nazev)
      vMiste.set(nazev, [...(vMiste.get(nazev) ?? []), slugy.get(p.id)]);
  }
  const places = [...mista].map(([name, m]) => ({
    name,
    lat: m.lat,
    lon: m.lon,
    hypothesis: false,
    lines: vMiste.has(name) ? [{ k: 0, people: vMiste.get(name) }] : [],
  }));

  // ---------- texty: vzpomínky a poznámky ----------
  const odkazNa = (p) => `[${jmeno(p)}](/osoba/${slugy.get(p.id)}/)`;
  const zajimavosti = [
    "# Příběhy a vzpomínky",
    "<!-- Vyrábí tools/vstup.mjs, při dalším převodu se přepíše. Upravuje se rodina.json. -->",
  ];
  const odRodiny = [
    "# Údaje od rodiny",
    "<!-- Vyrábí tools/vstup.mjs, při dalším převodu se přepíše. Upravuje se rodina.json. -->",
  ];
  rodina.vzpominky.forEach((v, i) => {
    const kdo = `vzpominka:${i + 1}`;
    if (!v?.text?.trim()) return stop(kdo, `Vzpomínka ${i + 1} nemá text.`);
    if (!v.kdo || !jeDatum(v.kdy))
      stop(kdo, `Vzpomínka ${i + 1}: chybí, kdo ji řekl a kdy (RRRR-MM-DD).`);
    const oKom = [v.oKom ?? []]
      .flat()
      .map(
        (id) =>
          lide.get(id) ??
          stop(
            kdo,
            `Vzpomínka ${i + 1} je o „${id}“, ale takový člověk v „lide“ není.`,
          ),
      )
      .filter(Boolean);
    const text = doTextu(v.text);
    // odkaz na žijícího by export vždy zastavil; jeho křestní jméno v textu smí zůstat
    const komu = oKom
      .filter((p) => jePredek(p) && p.zije !== true)
      .map(odkazNa)
      .join(", ");
    // vypravěč zůstává v poznámce: do textu filmu se jeho jméno ani datum rozhovoru nedostane
    const zdroj = `<!-- řekl(a): ${doTextu(v.kdo)}, ${v.kdy} -->`;
    zajimavosti.push(
      `## ${doTextu(v.nadpis || `Vzpomínka ${i + 1}`).replace(/\n+/g, " ")}\n${text}${komu ? `\n\nO kom: ${komu}.` : ""}\n${zdroj}`,
    );
    odRodiny.push(
      `${text.replace(/\n\s*\n/g, "\n")}${komu ? ` O kom: ${komu}.` : ""} ${zdroj}`,
    );
  });
  for (const p of predci)
    if (!chraneny(p) && !bezJmena(p))
      for (const t of (p.poznamky ?? [])
        .map(doTextu)
        .filter((x) => x.length >= 80 && !/^https?:/i.test(x)))
        zajimavosti.push(`## Poznámka ve stromu: ${odkazNa(p)}\n${t}`);

  for (const p of predci)
    if (!chraneny(p) && (p.poznamky ?? []).some(vypadaJakoAdresa))
      info(
        `adresa:${p.id}`,
        `V poznámce u ${popis(p)} je nejspíš adresa domu. Starý dům z matriky je v pořádku. Bydlí-li tam dnes někdo, přepiš poznámku bez ní (v „lide“ pole „poznamky“).`,
      );

  // ---------- fotky ----------
  const dokumenty = [];
  const fotky = [];
  const souhlasy = { osoby: {}, fotky: {} };
  for (const p of predci)
    if (svoleni(p.svoleni))
      souhlasy.osoby[slugy.get(p.id)] = {
        kdo: p.svoleni.kdo,
        kdy: p.svoleni.kdy,
      };
  rodina.fotky.forEach((f, i) => {
    const klic = slugify(f?.id ?? "");
    const kod = `fotka:${klic || i + 1}`;
    if (!klic || !f.soubor)
      return stop(kod, `Fotka ${i + 1} potřebuje id a soubor (cestu).`);
    if (dokumenty.some((d) => d.img === klic))
      return stop(kod, `Fotka „${klic}“ je v seznamu dvakrát.`);
    const naFotce = (f.lide ?? []).map((l) => ({
      ...l,
      p: l.osoba ? lide.get(l.osoba) : null,
    }));
    for (const l of naFotce)
      if (l.osoba && !l.p)
        stop(
          kod,
          `Na fotce „${klic}“ je „${l.osoba}“, ale takový člověk v „lide“ není.`,
        );
    dokumenty.push({
      img: klic,
      popis: doTextu(f.popis),
      osoby: naFotce
        .filter((l) => l.p && jePredek(l.p))
        .map((l) => cisla.get(l.p.id)[0]),
    });
    fotky.push({ klic, soubor: f.soubor });
    if (!svoleni(f.svoleni) || (!naFotce.length && f.bezLidi !== true))
      return info(
        kod,
        `Fotka „${klic}“ do filmu nepůjde, dokud není zapsané, kdo všechno na ní je (nebo bezLidi: true) a kdo a kdy ji dovolil.`,
      );
    souhlasy.fotky[klic] = {
      kdo: f.svoleni.kdo,
      kdy: f.svoleni.kdy,
      lide: naFotce.map((l) => ({
        ...(l.p && jePredek(l.p)
          ? { osoba: slugy.get(l.p.id) }
          : { jmeno: l.p ? jmeno(l.p) : (l.jmeno ?? "neznámý") }),
        zije: l.p ? l.p.zije !== false : l.zije !== false,
      })),
      ...(naFotce.length ? {} : { poznamka: "bez lidí" }),
    };
  });

  // ---------- souhrn ----------
  if (strom) {
    const dvojnici = new Map();
    for (const p of lide.values())
      if (p.n?.od && jmeno(p)) {
        const klic = `${jmeno(p)}|${p.n.text}`;
        dvojnici.set(klic, [...(dvojnici.get(klic) ?? []), p]);
      }
    for (const d of dvojnici.values())
      if (d.length > 1 && d.some(jePredek))
        info(
          `dvojnik:${d[0].id}`,
          `Stejné jméno i narození mají ${d.map(popis).join(" a ")}. Není to jeden člověk dvakrát?`,
        );
  }
  const site = {
    config: { nazev: rodina.nazev },
    root: slugy.get(koren.id),
    people,
    records: [],
    lines: rody,
    places,
    issues: nejasnosti
      .filter((n) => n.vaha === "info")
      .map((n) => ({ title: "Otázka z převodu", text: n.text })),
    hypotheses: [],
    stats: {
      ancestors: predci.length - 1,
      documented: Object.values(people).filter((p) => p.st === "doc").length,
      records: 0,
      generations: Math.max(...Object.values(people).map((p) => p.gen)) + 1,
    },
  };
  return hotovo({
    site,
    tvary,
    dokumenty,
    fotky,
    souhlasy,
    zajimavosti: zajimavosti.join("\n\n") + "\n",
    odRodiny: odRodiny.join("\n\n") + "\n",
    adresy: Object.fromEntries(slugy),
    pocty: {
      lidi: lide.size,
      predku: predci.length - 1,
      generaci: site.stats.generations,
      mimo,
      mozneZijicich: [...lide.values()].filter(chraneny).length,
    },
  });
};

/** Vyhledání člověka ve stromu: pro volbu hlavní osoby a pro opravy. */
export const hledej = (strom, dotaz) => {
  const slova = slugify(dotaz).split("-").filter(Boolean);
  const lide = new Map(strom.lide.map((p) => [p.id, p]));
  const j = (p) =>
    p ? [p.krestni, p.prijmeni].filter(Boolean).join(" ") : "?";
  return strom.lide
    .filter((p) =>
      slova.every((s) =>
        slugify(`${j(p)} ${p.narozeni?.kdy ?? ""} ${p.poSnatku.join(" ")}`)
          .split("-")
          .some((w) => w.startsWith(s)),
      ),
    )
    .map(
      (p) =>
        `${p.id}  ${j(p) || "bez jména"}${p.narozeni?.kdy ? `, * ${p.narozeni.kdy}` : ""}${p.umrti?.kdy ? `, † ${p.umrti.kdy}` : ""}; rodiče: ${j(lide.get(p.otec))} a ${j(lide.get(p.matka))}`,
    );
};
