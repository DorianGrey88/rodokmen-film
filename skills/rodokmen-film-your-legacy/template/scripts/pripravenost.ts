/**
 * Je rodokmen připravený na film? Počítá příběhy, ne jména.
 *
 *   npm run pripravenost              tabulka, verdikt, kandidáti na scény a co doplnit
 *   npm run pripravenost -- --json    totéž jako JSON
 *   npm run pripravenost -- --uloz    uloží přehled i do data/pripravenost.json ve filmu
 *
 * Jen čte. Kandidáty navrhuje skript, posoudit je musí Claude s uživatelem; každý ověřit v zápisu.
 */
import fs from "node:fs";
import path from "node:path";
import {
  cistyText,
  ctiText,
  jenVolby,
  nactiFilm,
  nactiRodokmen,
  odstavceRodiny,
  osobyZOdkazu,
  rokyVTextu,
  rozborFaktu,
  slugify,
  spust,
  zapisJson,
  type ZdrojOsoba,
} from "./lib-rodokmen";
import { POPIS, Soukromi } from "./lib-rodokmen-soukromi";
import { maDej, nactiVstup, upravMeritka } from "./vstup-kontrola";
import { pocet } from "./cestina";

type Kandidat = {
  id: string;
  zdroj: string;
  nadpis: string;
  osoby: string[];
  roky: number[];
  misto: boolean;
  dolozeni: string;
  body: number;
  dobry: boolean;
  chybi: string[];
};
type Meritko = {
  nazev: string;
  hodnota: number;
  kratky: number;
  cely: number;
  rada: string;
};

/** Hromadné události, které si divák umí představit. Jen české země obecně; u konkrétní obce vždy ověřit. */
const EPIDEMIE: Record<number, string> = {
  1771: "hladomor",
  1772: "hladomor",
  1831: "cholera",
  1832: "cholera",
  1849: "cholera",
  1850: "cholera",
  1855: "cholera",
  1866: "cholera a válka",
  1918: "španělská chřipka",
};
/** Slova, která značí zvrat, ne jen narození, sňatek a úmrtí. */
const ZVRAT =
  /převzal|přešl|přiženil|vyženil|koupil|prodal|postavil|vyhořel|požár|padl|vál[kc]|vojá|legi|zajat|emigr|odešel|odjel|vystěhoval|přistěhoval|přestěhoval|utekl|choler|moru|epidemi|osiřel|ovdověl|vdova po|poslední|první|jediný|jediná|dožil|přežil|zachránil|ztratil|našel|vrátil|vyučil|starost|rychtář|mistr|vynález|soud|spor|dědi|zdědil|dvojčat|nalezen|po svatbě|před svatbou|generac|železnic|zanikl|zavřel|vyhasl/i;

spust(() => {
  jenVolby({ json: "ano", uloz: "ano" });
  const film = nactiFilm();
  const vstup = nactiVstup(film);
  const rod = nactiRodokmen(film);
  const soukromi = new Soukromi(film, rod);
  const { site } = rod;
  const osoba = (s: string): ZdrojOsoba | undefined => site.people[s];
  const volna = (s: string) => Boolean(osoba(s)) && soukromi.podrobnosti(s);

  // ---------- linie ----------
  const linie = (l: { root: string }) => {
    const out: ZdrojOsoba[] = [];
    let p = osoba(l.root);
    while (p && p.st !== "unk" && !out.includes(p)) {
      out.push(p);
      p = p.father ? osoba(p.father) : undefined;
    }
    return out;
  };
  const rody = Object.values(site.lines)
    .filter((l) => !film.config.vetve.vynechat.includes(l.k))
    .map((l) => ({ l, osoby: linie(l) }));
  const hlavni =
    rody.find((r) => film.config.vetve.hlavni.includes(r.l.k)) ??
    [...rody].sort((a, b) => b.osoby.length - a.osoby.length)[0] ??
    // podklady s jediným člověkem žádný rod nemají, film o něm ale být může
    (vstup
      ? {
          l: { k: 1, name: osoba(site.root)?.name ?? "" },
          osoby: linie({ root: site.root }),
        }
      : undefined);

  // ---------- kandidáti ----------
  const kandidati: Kandidat[] = [];
  /** Vzpomínky s dějem, kterým chybí jen svolení rodiny mluvit o nedávno zemřelém. */
  const cekaji: { nadpis: string; osoby: string[] }[] = [];
  /** V podkladech bez rodokmenu je každá vzpomínka zvlášť příběh; stačí člověk a děj, rok ani místo pamětník říct nemusí. */
  const jeVzpominka = (zdroj: string, nadpis: string) =>
    Boolean(vstup) &&
    (zdroj === "vzpomínka rodiny" ||
      (zdroj === "zajímavost" && !nadpis.startsWith("Poznámka ve stromu")));
  const pridej = (
    id: string,
    zdroj: string,
    nadpis: string,
    text: string,
    osoby: string[],
    zvrat = ZVRAT.test(text),
  ) => {
    const vzpominka = jeVzpominka(zdroj, nadpis);
    if (kandidati.some((k) => k.id === id)) return;
    const dej = vzpominka && (zvrat || maDej(cistyText(text)));
    const chraneni = osoby.filter((s) => osoba(s) && !volna(s));
    const nalezy = soukromi.hledej(text);
    if (chraneni.length || nalezy.length) {
      if (
        dej &&
        chraneni.length &&
        chraneni.every((s) => soukromi.stav(s).stav === "nedavno") &&
        nalezy.every(
          (n) =>
            n.popis.includes(`(${POPIS.nedavno})`) ||
            n.popis.startsWith("podrobnost o nedávno zemřelém"),
        )
      )
        cekaji.push({ nadpis, osoby: chraneni });
      return;
    }
    const znami = osoby.filter(volna);
    const roky = [...new Set(rokyVTextu(cistyText(text)))].sort(
      (a, b) => a - b,
    );
    const cisty = cistyText(text);
    const misto =
      /čp\.\s*\d/.test(cisty) ||
      site.places.some(
        (m) =>
          cisty.includes(m.name) || rod.mistaVyrazy.get(m.name)?.test(cisty),
      );
    const st = znami.map((s) => osoba(s)!.st);
    const dolozeni = st.includes("doc")
      ? "doloženo"
      : st.includes("fam")
        ? "podle rodiny"
        : st.length
          ? "jen pravděpodobné"
          : "bez dokladu";
    const splneno: [string, boolean][] = [
      ["konkrétní osoba", znami.length > 0],
      [vzpominka ? "děj (co se stalo)" : "zvrat", zvrat || dej],
      ["rok nebo doba", roky.length > 0],
      ["místo nebo dům", misto],
      ["doklad", st.includes("doc") || st.includes("fam")],
    ];
    const body = splneno.filter(([, v]) => v).length;
    kandidati.push({
      id,
      zdroj,
      nadpis,
      osoby: znami,
      roky,
      misto,
      dolozeni,
      body,
      dobry: (vzpominka || body >= 4) && splneno[0][1] && splneno[1][1],
      chybi: splneno.filter(([, v]) => !v).map(([n]) => n),
    });
  };
  for (const o of rod.oddily)
    pridej(
      o.id,
      o.druh === "pribeh" ? "příběh rodu" : "zajímavost",
      cistyText(o.nadpis),
      `${o.nadpis}\n${o.text}`,
      o.osoby,
    );
  const vzpominkySoubor = path.join(film.slozka, "data/vzpominky.md");
  const vzpominky = [
    ...rod.udajeOdRodiny,
    ...(fs.existsSync(vzpominkySoubor)
      ? odstavceRodiny(ctiText(vzpominkySoubor))
      : []),
  ];
  vzpominky.forEach((v, i) => {
    // převod bez rodokmenu píše každou vzpomínku i mezi zajímavosti, podruhé se nepočítá
    if (vstup && i < rod.udajeOdRodiny.length) return;
    pridej(
      `vzpominka:${i + 1}`,
      "vzpomínka rodiny",
      cistyText(v).slice(0, 60),
      v,
      osobyZOdkazu(v),
    );
  });
  for (const p of Object.values(site.people)) {
    if (!volna(p.slug)) continue;
    const kde = p.facts[0] ?? "";
    const roky = `${p.y} ${kde}`;
    for (const f of p.facts)
      if (!rozborFaktu(f) && f.length > 25 && ZVRAT.test(f))
        pridej(
          `fakt:${p.slug}`,
          "fakt u osoby",
          `${p.name}: ${f.slice(0, 70)}`,
          `${f} ${roky}`,
          [p.slug],
          true,
        );
    for (const b of p.side)
      if (ZVRAT.test(b.text) && soukromi.stavBocniho(b.name).stav === "volna")
        pridej(
          `pribuzny:${slugify(b.name)}`,
          "boční příbuzný",
          `${b.name}: ${b.text.slice(0, 70)}`,
          `${b.name} ${b.text} ${kde}`,
          [p.slug],
          true,
        );
    const umrti = p.facts.map(rozborFaktu).find((e) => e?.znak === "†");
    const u = umrti?.datum?.druh === "presne" ? umrti.datum.rok : null;
    // „zemřel v roce cholery“ je jen námět: příčinu musí potvrdit zápis
    if (u && EPIDEMIE[u] && hlavni?.osoby.includes(p))
      pridej(
        `doba:${p.slug}`,
        "námět z dat (ověřit v zápisu)",
        `${p.name} zemřel(a) v roce ${u} (${EPIDEMIE[u]})`,
        `${umrti!.datum!.text} ${umrti!.zbytek} epidemie`,
        [p.slug],
        false,
      );
  }
  // stejný příběh z více zdrojů: nechá ten úplnější
  const poradi = [...kandidati].sort(
    (a, b) =>
      Number(b.dobry) - Number(a.dobry) ||
      b.body - a.body ||
      b.osoby.length - a.osoby.length,
  );
  const ruzni: (Kandidat & { take: string[] })[] = [];
  for (const k of poradi) {
    const stejny = ruzni.find(
      (r) =>
        !jeVzpominka(k.zdroj, k.nadpis) &&
        k.osoby.length > 0 &&
        k.osoby.filter((s) => r.osoby.includes(s)).length / k.osoby.length >
          0.5 &&
        (k.roky.some((x) => r.roky.includes(x)) || !k.roky.length),
    );
    if (stejny) stejny.take.push(k.id);
    else ruzni.push({ ...k, take: [] });
  }
  const dobri = ruzni.filter((k) => k.dobry);

  // ---------- měřítka ----------
  const kapitoly = rod.oddily.filter((o) => o.druh === "pribeh");
  const slovPribehu = kapitoly.reduce(
    (n, o) => n + cistyText(o.text).split(" ").length,
    0,
  );
  const vyrezy = site.records.filter(
    (r) => r.img && !soukromi.procNeZapis(r.key),
  );
  const bezPrepisu = vyrezy.filter((r) => !r.orig || !r.cs).map((r) => r.key);
  const rodiste = (p: ZdrojOsoba) => {
    const e = p.facts.map(rozborFaktu).find((x) => x?.znak === "*");
    return e
      ? (site.places.find((m) => !m.hypothesis && e.zbytek.startsWith(m.name))
          ?.name ?? null)
      : null;
  };
  const presuny = Object.values(site.people)
    .filter((p) => volna(p.slug))
    .flatMap((p) =>
      [p.father, p.mother].filter((r) => {
        if (!r || !volna(r)) return false;
        const [a, b] = [rodiste(osoba(r)!), rodiste(p)];
        return a && b && a !== b;
      }),
    ).length;
  const fotky = rod.dokumenty.filter(
    (d) => !soukromi.procNeFotka(d.img, d.osoby),
  ).length;
  const meritka = upravMeritka(vstup, [
    {
      nazev: "Souvislá linie hlavního rodu (generace)",
      hodnota: hlavni?.osoby.length ?? 0,
      kratky: 4,
      cely: 6,
      rada: "Dohledej další generaci hlavního rodu ve skillu rodokmen, nebo zvol jiný hlavní rod (vetve.hlavni).",
    },
    {
      nazev: "Z toho doloženo matrikou",
      hodnota: hlavni?.osoby.filter((p) => p.st === "doc").length ?? 0,
      kratky: 3,
      cely: 5,
      rada: "Dolož osoby hlavní linie zápisem z matriky.",
    },
    {
      nazev: "Rody s aspoň 3 generacemi",
      hodnota: rody.filter((r) => r.osoby.length >= 3).length,
      kratky: 1,
      cely: 3,
      rada: "Pro celý film rozveď aspoň tři rody.",
    },
    {
      nazev: "Kandidáti na scénu",
      hodnota: dobri.length,
      kratky: 4,
      cely: 12,
      rada: "Chybí příběhy: udělej s rodinou rozhovor (otázky níže) a spusť ve skillu rodokmen tools/napady.py.",
    },
    {
      nazev: "Zajímavosti",
      hodnota: rod.oddily.filter((o) => o.druh === "zajimavost").length,
      kratky: 3,
      cely: 8,
      rada: "Doplň data/zajimavosti.md ve skillu rodokmen.",
    },
    {
      nazev: "Kapitoly příběhu rodu",
      hodnota: kapitoly.length,
      kratky: 0,
      cely: 5,
      rada: "Napiš příběh rodu ve skillu rodokmen (data/pribeh.md).",
    },
    {
      nazev: "Slova v příběhu rodu",
      hodnota: slovPribehu,
      kratky: 0,
      cely: 800,
      rada: "Rozveď příběh rodu, celý film potřebuje aspoň 800 slov.",
    },
    {
      nazev: "Výřezy zápisů použitelné ve filmu",
      hodnota: vyrezy.length,
      kratky: 1,
      cely: 8,
      rada: "Vyřízni zápisy, které scény opravdu ukážou (seznam níže), ne všechny.",
    },
    {
      nazev: "Místa se souřadnicemi",
      hodnota: site.places.filter((m) => !m.hypothesis).length,
      kratky: 2,
      cely: 6,
      rada: "Doplň místa do data/mista.json ve skillu rodokmen.",
    },
    {
      nazev: "Přesuny rodič → dítě",
      hodnota: presuny,
      kratky: 1,
      cely: 4,
      rada: "Rod se nestěhuje: počítej s filmem bez mapy, není to překážka.",
    },
    {
      nazev: "Potvrzené rodinné fotografie",
      hodnota: fotky,
      kratky: 0,
      cely: 3,
      rada: "Přidej fotky a potvrď, kdo na nich je, nebo si s uživatelem řekněte, že film bude bez fotek.",
    },
    {
      nazev: "Vzpomínky rodiny",
      hodnota: vzpominky.length,
      kratky: 1,
      cely: 3,
      rada: "Zapiš vzpomínky do data/vzpominky.md ve filmu (otázky níže).",
    },
  ] satisfies Meritko[]);

  // ---------- verdikt ----------
  const nejasni = Object.keys(site.people).filter(
    (s) => soukromi.stav(s).stav === "nejasna",
  ).length;
  const splni = (sloupec: "kratky" | "cely") =>
    meritka.filter((m) => m.hodnota < m[sloupec]);
  const MEKKE = new Set([
    "Vzpomínky rodiny",
    "Přesuny rodič → dítě",
    "Výřezy zápisů použitelné ve filmu",
    "Zajímavosti",
  ]);
  const chybiKratky = splni("kratky");
  const chybiCely = splni("cely");
  const tvrde = [
    ...(rody.length || vstup
      ? []
      : ["V rodokmenu není vyplněný žádný rod (LINES)."]),
  ];
  const chybiTvrde = chybiKratky.filter((m) => !MEKKE.has(m.nazev));
  const zpet = tvrde.length > 0 || chybiTvrde.length > 0;
  /** Podklady bez rodokmenu, kterým nechybí nic než další příběh. */
  const jenPribehy =
    !tvrde.length && chybiTvrde.every((m) => m.nazev === "Kandidáti na scénu");
  const verdikt:
    | "ZPĚT DO RODOKMENU"
    | "DOPLNIT PODKLADY"
    | "CHYBÍ SVOLENÍ"
    | "VZOROVÁ SCÉNA"
    | "KRÁTKÝ FILM"
    | "PŘIPRAVENO" = zpet
    ? !vstup
      ? "ZPĚT DO RODOKMENU"
      : jenPribehy && cekaji.length
        ? "CHYBÍ SVOLENÍ"
        : jenPribehy && dobri.length
          ? "VZOROVÁ SCÉNA"
          : "DOPLNIT PODKLADY"
    : chybiCely.length
      ? "KRÁTKÝ FILM"
      : "PŘIPRAVENO";
  const potrebneVyrezy = [
    ...new Set(dobri.flatMap((k) => k.osoby.flatMap((s) => osoba(s)!.records))),
  ].filter((k) => {
    const r = rod.zapisy.get(k)!;
    return !r.img && r.people.every((s) => soukromi.podrobnosti(s));
  });
  // vzorová scéna: jeden silný příběh z hlavního rodu, nejlíp s výřezem zápisu
  const maVyrez = (k: Kandidat) =>
    k.osoby.some((s) =>
      osoba(s)!.records.some((r) => vyrezy.some((v) => v.key === r)),
    );
  const zHlavniho = (k: Kandidat) =>
    k.osoby.some((s) => hlavni?.osoby.some((p) => p.slug === s));
  const vzorova = [...dobri]
    .sort(
      (a, b) =>
        Number(zHlavniho(b)) - Number(zHlavniho(a)) ||
        Number(maVyrez(b)) - Number(maVyrez(a)) ||
        b.body - a.body,
    )
    .slice(0, 3);
  const DOPORUCENI: Record<typeof verdikt, string> = {
    "ZPĚT DO RODOKMENU":
      "Film zatím nezačínej. Doplň body níže ve skillu rodokmen a spusť kontrolu znovu.",
    "DOPLNIT PODKLADY":
      "Na film to zatím nestačí. Doplň body níže a spusť kontrolu znovu.",
    "CHYBÍ SVOLENÍ": `Příběhy máte, chybí svolení rodiny. O kom se vypráví, zemřel nedávno: zeptej se, jestli o něm film smí mluvit, a zapiš k němu „svoleni“ (kdo, kdy) do rodina.json, potom převod. Do založeného filmu svolení přepiš i do soukromi.local.json.${dobri.length ? " Vzorová scéna může začít hned s příběhem níže." : ""}`,
    "VZOROVÁ SCÉNA":
      "Jeden příběh stačí na vzorovou scénu, začni jí. Na krátký film (3–5 minut) přidej aspoň druhou vzpomínku.",
    "KRÁTKÝ FILM":
      "Začni vzorovou scénou a krátkým filmem (3–5 minut). Celý film až po doplnění bodů níže.",
    PŘIPRAVENO:
      "Podklady stačí i na celý film. Přesto začni vzorovou scénou, až podle ní se pozná styl a cena.",
  };
  const vysledek = {
    verdikt,
    doporuceni:
      DOPORUCENI[verdikt] +
      (!zpet && chybiKratky.some((m) => m.nazev === "Vzpomínky rodiny")
        ? `\nNež začneš psát, zapiš aspoň jednu vzpomínku rodiny (${vstup ? "rodina.json v podkladech" : "data/vzpominky.md"}). Nic jiného film nezvedne tolik.`
        : ""),
    vzorovaScena: vzorova.map((k) => k.id),
    hlavniRod: hlavni ? { k: hlavni.l.k, nazev: hlavni.l.name } : null,
    meritka,
    // když příběhy jen čekají na svolení, „udělej rozhovor“ by uživatele poslalo jinam
    doplnitProKratky: chybiKratky
      .filter(
        (m) => verdikt !== "CHYBÍ SVOLENÍ" || m.nazev !== "Kandidáti na scénu",
      )
      .map((m) => m.rada),
    doplnitProCely: chybiCely.map((m) => m.rada),
    tvrdePodminky: tvrde,
    nejasniKOvereni: nejasni,
    kandidati: ruzni,
    cekajiNaSvoleni: cekaji,
    vyrezyBezPrepisu: bezPrepisu,
    vyrezyKDoplneni: potrebneVyrezy.slice(0, 12),
    textyFilmuVynechane:
      rod.oddily.length -
      kandidati.filter((k) => /^(zajimavost|pribeh|uvod):/.test(k.id)).length,
  };
  if (process.argv.includes("--uloz"))
    zapisJson(film, path.join(film.slozka, "data/pripravenost.json"), vysledek);
  if (process.argv.includes("--json"))
    return console.log(JSON.stringify(vysledek, null, 1));

  console.log(
    `VERDIKT: ${verdikt}${hlavni ? `   (hlavní rod: ${hlavni.l.name}, č. ${hlavni.l.k})` : ""}\n${vysledek.doporuceni}\n`,
  );
  console.log(
    `${"Měřítko".padEnd(42)}${"máme".padStart(6)}${"krátký".padStart(8)}${"celý".padStart(7)}`,
  );
  /** ⚠ = doporučeno, film kvůli tomu nestojí */
  const znak = (m: (typeof meritka)[number], mez: number) =>
    m.hodnota >= mez ? "✔" : MEKKE.has(m.nazev) ? "⚠" : "✖";
  for (const m of meritka)
    console.log(
      `${m.nazev.padEnd(42)}${String(m.hodnota).padStart(6)}${`${znak(m, m.kratky)} ${m.kratky}`.padStart(8)}${`${znak(m, m.cely)} ${m.cely}`.padStart(7)}`,
    );
  if (meritka.some((m) => MEKKE.has(m.nazev) && m.hodnota < m.cely))
    console.log(
      "⚠ = doporučeno. Začít jde i bez toho, film tím ale získá nejvíc.",
    );
  console.log(
    `\nKANDIDÁTI NA SCÉNY (${dobri.length} vhodných, ${ruzni.length - dobri.length} k doplnění) – posoudit s uživatelem a ověřit v zápisu:`,
  );
  for (const k of ruzni.slice(0, 25))
    console.log(
      `  ${k.dobry ? "✔" : "·"} ${k.nadpis}  [${k.id}; ${k.dolozeni}${k.chybi.length ? `; chybí ${k.chybi.join(", ")}` : ""}]`,
    );
  if (vzorova.length)
    console.log(
      `\nNA VZOROVOU SCÉNU SE HODÍ: ${vzorova.map((k) => `${k.nadpis} [${k.id}]`).join(" · ")}`,
    );
  if (cekaji.length)
    console.log(
      `\nČEKÁ NA SVOLENÍ RODINY (${pocet(cekaji.length, "příběh", "příběhy", "příběhů")}):\n${cekaji.map((c) => `  – ${c.nadpis}  [${c.osoby.join(", ")}]`).join("\n")}`,
    );
  const vypis = (nadpis: string, r: string[]) =>
    r.length &&
    console.log(`\n${nadpis}\n${r.map((x) => `  – ${x}`).join("\n")}`);
  vypis("NEJDŘÍV OPRAVIT:", tvrde);
  vypis("DOPLNIT I PRO KRÁTKÝ FILM:", vysledek.doplnitProKratky);
  if (!zpet)
    vypis(
      "DOPLNIT PRO CELÝ FILM:",
      vysledek.doplnitProCely.filter(
        (r) => !vysledek.doplnitProKratky.includes(r),
      ),
    );
  if (vysledek.textyFilmuVynechane)
    console.log(
      `\nTexty o chráněných osobách, mezi kandidáty nejsou: ${vysledek.textyFilmuVynechane}`,
    );
  if (nejasni)
    console.log(
      `\nU ${nejasni} osob data neřeknou, jestli žijí: npm run soukromi -- --koho-se-zeptat`,
    );
  vypis("VÝŘEZY BEZ PŘEPISU NEBO PŘEKLADU:", bezPrepisu);
  vypis(
    "ZÁPISY KE KANDIDÁTŮM, KTERÉ NEMAJÍ VÝŘEZ (vyřízni jen ty, které film ukáže):",
    vysledek.vyrezyKDoplneni,
  );
  if (vzpominky.length < 3)
    vypis(
      `OTÁZKY PRO RODINU (odpovědi do ${vstup ? "rodina.json v podkladech" : "data/vzpominky.md"}, kdo a kdy to řekl):`,
      [
        "Která historka se u vás vypráví pořád dokola?",
        "Co po předcích zůstalo: věc, dům, recept, písnička, rčení?",
        "Kdo byl v rodině nejveselejší, kdo nejpřísnější a jak se to poznalo?",
        "Jaký zvuk nebo vůni máte spojenou s domem prarodičů?",
        "Co se u vás dělalo jinak než u sousedů?",
        "Na co by se ve filmu nemělo zapomenout a co v něm být nesmí?",
      ],
    );
  console.log(
    `\nRUČNĚ OVĚŘIT: ${vstup ? "údaje bez dokladu říkat jako vzpomínku" : "v rodokmenu projde tools/kontrola.py bez chyb"}; konec příběhu – co z rodu trvá dodnes.`,
  );
});
