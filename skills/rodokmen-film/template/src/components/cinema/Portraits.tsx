/**
 * SADA TVÁŘÍ ZBLÍZKA – společná pro celý film. Kreslí se dovnitř <svg>; žádné filtry, žádné vlastní časování kromě dechu a mrkání.
 *
 *   <Person x={700} y={430} scale={1.6} {...PEOPLE.mlynar1850} light={0.9} warm="#ffd08a" chin={6} />
 *   <Person x={1200} y={430} scale={1.6} facing="vlevo" {...PEOPLE.hospodyne} smile={usmev} gaze={-0.6} />
 *   <BackView x={420} y={520} scale={2} turn={0.6} sex="zena" hair="dlouhe" />      // přes rameno, žijící osoby
 *
 * POČÁTEK (x, y) = střed hlavy (kousek nad uchem). Při scale 1: temeno y −145, oči y +6 (x +88), ústa (120, 82), brada y +134,
 * špička nosu x +145, týl x −120; hlava je tedy asi 280 vysoká a 265 široká. Límec y ≈ 180, ramena x −275 … +180, tělo sahá do y 1120.
 * Klobouk přidá nahoře asi 70, cylindr 160. Osa krku (kolem ní se kloní `chin`) je (−30, 150), osa ramene (−50, 290).
 * Tvář přes půl obrazu = scale 1,8–2,2 (hlava 500–600 px).
 *
 * SPODEK: tělo se samo ztrácí mezi y 640 a 900 (`fade={[od, do]}` v místních souřadnicích). `fade={false}` = plné tělo do y 1120,
 * použij, jen když spodek kryje stůl nebo okraj obrazu.
 * SVĚTLO dopadá zepředu na tvář (na stranu `facing`). `light` = síla, `ambient` = jak je vidět strana ve stínu
 * (noc 0,1 · místnost 0,35 · den venku 0,8), `warm` = barva světla (svíčka #ffb766, den #ffe6bd, měsíc #b9c8e6),
 * `lightFrom="zezadu"` = tvář ve stínu, svítí týl a záda.
 * STÁRNUTÍ: `age` i `child` jsou plynulé (0–1), dají se animovat; střihový je jen výběr účesu, vousů, čepice a šatů.
 * S věkem se mění i oko, víčko, váčky a koutky, nejen vlasy a vrásky.
 * POHLED: `look={[{ at: 0, gaze: 0 }, { at: 90, gaze: -0.6, chin: 6 }]}` – oči napřed, hlava o 5 snímků později, mezi tím mrkne.
 * JINÁ TVÁŘ: nikdy neprolínat; `blinkSwap(frame, at)` ji vymění ostrým střihem za zavřenými víčky.
 * Když má dítě vyrůst v dospělého, nech mu `hair="kratke"` a měň jen `child`.
 */
import { ImperialBadge } from "./Badges";
import React, { useId } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";

/* ------------------------------------------------------------------ typy */

export type Hair =
  | "kratke"
  | "plesina"
  | "stuha"
  | "delsi"
  | "drdol"
  | "vysoky-drdol"
  | "cop"
  | "copanky"
  | "mikado"
  | "chlapecke"
  | "zadne";
export type Beard =
  | "hladky"
  | "knir"
  | "velky-knir"
  | "zakrouceny"
  | "plnovous"
  | "bradka";
export type Headwear =
  | "nic"
  | "klobouk"
  | "mlynarsky"
  | "sirak"
  | "trirohy"
  | "cylindr"
  | "satek"
  | "cepec"
  | "bekovka"
  | "lodicka"
  | "cepice-ru"
  | "legie"
  | "papacha"
  | "sluzebni"
  | "zavoj"
  | "helma";
export type Clothing =
  | "halena"
  | "vesta"
  | "kabat"
  | "zastera"
  | "uniforma-ru"
  | "uniforma-legie"
  | "uniforma-povalecna"
  | "uniforma-sluzebni"
  | "pracovni"
  | "saty"
  | "zivotek"
  | "svatebni"
  | "satek-pres-ramena"
  | "sutana"
  | "frak18"
  | "kozich"
  | "svetr";

export type PersonLook = {
  sex?: "muz" | "zena";
  /** 0 = ~20 let, 0,5 = ~45, 1 = ~80; plynule */
  age?: number;
  /** 1 = dítě ~6 let, 0 = dospělý; plynule (dítě může vyrůst) */
  child?: number;
  /** barva kůže v plném světle */
  tone?: string;
  hair?: Hair;
  hairColor?: string;
  /** 0–1 šediny; bez zadání podle věku */
  grey?: number;
  /** síla teplé hrany světla na temeni (výchozí 1); na bílých vlasech ve tmě by byla hnědou linkou */
  hairEdge?: number;
  /** 0–1 krk zakrytý vlasy ve stínu (výchozí 0): mezi plnovousem a dlouhými vlasy jinak svítí jako klín kůže */
  neckShade?: number;
  beard?: Beard;
  headwear?: Headwear;
  headwearColor?: string;
  clothing?: Clothing;
  clothColor?: string;
  /** druhá barva oděvu (vesta, zástěra, límec, výložky) */
  accent?: string;
  /** barva šátku kolem krku u vesty; "nic" = bez šátku */
  neckerchief?: string;
  /** −1 malý … 1 velký nos */
  nose?: number;
  /** −1 ustupující … 1 výrazná brada */
  jaw?: number;
  /** šířka trupu, 1 = běžná */
  build?: number;
  /** "nic" = čepice bez znaku; rakouská čepice: "fji" = zřetelná kokarda */
  badge?: "nic" | "fji";
  /** tenké brýle bez obrouček */
  glasses?: boolean;
  /** false = živůtek bez červené spony u krku */
  brooch?: boolean;
  /** rodový rys: "znamenko" = tmavá tečka na lícní kosti; dej ho všem v jednom rodu a divák je pozná (plnovous ho nezakryje) */
  trait?: "znamenko";
  /** jen „satek-pres-ramena“: barva puntíků; šátek má pak i uzel na prsou s volnými cípy */
  shawlDots?: string;
};

/** Rysy profilu v souřadnicích hlavy, ze kterých otočení vychází. */
export type HeadBase = {
  /** obrys hlavy (viz HEAD) */
  n: number[];
  ex: number;
  ey: number;
  open: number;
  irisY: number;
  dart: { x: number; y: number };
  browY: number;
  worry: number;
  mouth: { x: number; y: number };
  nb: { x: number; y: number };
  smile: number;
  mature: number;
  trait?: "znamenko";
  hairColor: string;
  /** kde na obrysu končí vlasy a jak jsou silné (viz `skull`) */
  hairline: { end: number; vol: number };
  /** vousy z profilu (null = hladká tvář) */
  beard: React.ReactNode;
};
/** Otočená hlava: obličej a hrana světla místo profilu, vlasy a ucho posunuté po povrchu hlavy, hrdlo o kus vpřed. */
export type HeadTurn = {
  face: (u: string, L: Lit, base: HeadBase) => React.ReactNode;
  rim: (u: string, L: Lit, base: HeadBase) => React.ReactNode;
  hair: (node: React.ReactNode) => React.ReactNode;
  throat: number;
};

export type PersonProps = PersonLook & {
  x: number;
  y: number;
  scale?: number;
  facing?: "vpravo" | "vlevo";
  /** sklon hlavy ve stupních: + dolů, − nahoru; bezpečně −20 … 22 */
  chin?: number;
  light?: number;
  ambient?: number;
  warm?: string;
  lightFrom?: "zepredu" | "zezadu";
  /** klíče pohledu: Person si z nich sám spočte oči, hlavu i mrknutí (oči napřed, hlava o 5 snímků později);
   *  má přednost před `chin`, `gaze` a `toViewer`. Totéž pro ruce a klobouky ve scéně počítá `lookAt`. */
  look?: LookKey[];
  /** 1 = otevřené, 0 = zavřené oči */
  eyes?: number;
  /** 0–1 jednorázové mrknutí, 1 = víčko úplně zavřené (viz `blinkSwap`); bez zadání mrká sám (0 = vypnout) */
  blink?: number;
  /** −1 pohled dolů … 1 nahoru */
  gaze?: number;
  /** 0–1 oči se stočí k divákovi */
  toViewer?: number;
  /** 0–1 jemný úsměv */
  smile?: number;
  /** −1 ustaraně … 1 zvednuté obočí */
  brow?: number;
  /** 0–1 pootevřená ústa (řeč, údiv) */
  mouthOpen?: number;
  /** síla dýchání, 0 = nehybný */
  breath?: number;
  /** jiný text = jiný rytmus dechu a mrkání (dvě postavy vedle sebe) */
  seed?: string;
  /** false = bez bližší paže (scéna si kreslí vlastní ruku; rameno je v (−50, 290)) */
  arm?: boolean;
  /** false = jen hlava a krk, trup kreslí scéna sama (společná kompozice dvou postav) */
  body?: boolean;
  fade?: false | [number, number];
  opacity?: number;
  /** souvislé otočení hlavy z profilu k divákovi (viz `sets/HeadTurn`); bez zadání obyčejný profil */
  turned?: HeadTurn;
};

/* ------------------------------------------------------------------ barvy a tvary */

const hex = (c: string) => {
  const s = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const k = Math.max(0, Math.min(1, t));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * k)
      .toString(16)
      .padStart(2, "0"),
  ).join("")}`;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const step = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const INK = "#120c09";

/* ------------------------------------------------------------------ pohled a mrkání */

/** Klíč pohledu: od snímku `at` se postava dívá takhle. Vynechaná hodnota zůstává z předchozího klíče. */
export type LookKey = {
  at: number;
  gaze?: number;
  chin?: number;
  toViewer?: number;
  /** false = při změně nemrkne */
  blink?: boolean;
  /** za kolik snímků se hlava natočí (výchozí 16) */
  over?: number;
};
/** Oči vyrazí v `at` a dojdou za 4 snímky, hlava vyrazí o 5 snímků později. S prvním pohybem očí postava mrkne. */
export const lookAt = (frame: number, keys: LookKey[]) => {
  const out = { gaze: 0, chin: 0, toViewer: 0, blink: 0 };
  const ks = [...keys].sort((a, b) => a.at - b.at);
  ks.forEach((k, i) => {
    const eye = i ? step(k.at, k.at + 4, frame) : 1;
    const head = i ? step(k.at + 5, k.at + 5 + (k.over ?? 16), frame) : 1;
    out.gaze = lerp(out.gaze, k.gaze ?? out.gaze, eye);
    out.toViewer = lerp(out.toViewer, k.toViewer ?? out.toViewer, eye);
    out.chin = lerp(out.chin, k.chin ?? out.chin, head);
    if (i && k.blink !== false)
      out.blink = Math.max(out.blink, blinkCurve(frame - k.at + 1));
  });
  return out;
};
/** Jedno mrknutí od snímku 0: víčko padne za 2 snímky, chvilku drží a pomaleji se zvedne. */
const blinkCurve = (f: number) =>
  f <= 0 || f >= 8 ? 0 : f < 2 ? f / 2 : f <= 3 ? 1 : 1 - (f - 3) / 5;

/**
 * Výměna tváře za zavřenými víčky (místo prolínání dvou tváří přes sebe). Snímek `at` je první s novou tváří.
 *   const b = blinkSwap(frame, at("grown"));
 *   <Person x={…} y={…} {...(b.after ? PEOPLE.starec : PEOPLE.sedlak1850)} blink={b.blink} />
 * V okamžiku střihu je `blink` přesně 1, obě tváře tedy mají oči úplně zavřené. `close`, `hold`, `open` = snímky.
 */
export const blinkSwap = (
  frame: number,
  at: number,
  { close = 4, hold = 2, open = 6 } = {},
) => ({
  after: frame >= at,
  blink: Math.min(
    clamp01((frame - (at - hold - close)) / close),
    clamp01((at + hold + open - frame) / open),
  ),
});

/** Samočinné mrkání: nepravidelné, občas dvojité. */
const autoBlinkAt = (t: number, fps: number, seed: string) => {
  const P = 3.6;
  const slot = Math.floor(t / P);
  const start = (slot + 0.12 + 0.55 * random(`${seed}m${slot}`)) * P;
  const f = (t - start) * fps;
  const twice = random(`${seed}d${slot}`) < 0.16;
  return Math.max(blinkCurve(f), twice ? blinkCurve(f - 10) : 0);
};
/** Drobné uhýbání očí mezi dvěma body (v místních px), ať pohled není skleněný. */
const saccade = (t: number, seed: string) => {
  const P = 1.55;
  const slot = Math.floor(t / P);
  const v = (k: number, c: string) => (random(`${seed}${c}${k}`) - 0.5) * 2;
  const q = step(0, 0.07, t - slot * P - 0.5 * random(`${seed}q${slot}`));
  return {
    x: 0.75 * lerp(v(slot - 1, "x"), v(slot, "x"), q),
    y: 0.45 * lerp(v(slot - 1, "y"), v(slot, "y"), q),
  };
};

/** Pramen: širší u kořene (a–b), zahnutý do špičky t. `bend` = prohnutí do strany. */
type Pt = { x: number; y: number };
const lock = (a: Pt, b: Pt, t: Pt, bend = 0.1) => {
  const c = (p: Pt) => {
    const dx = t.x - p.x;
    const dy = t.y - p.y;
    return `${(p.x + dx * 0.5 - dy * bend).toFixed(1)} ${(p.y + dy * 0.5 + dx * bend).toFixed(1)}`;
  };
  // všechny prameny mají stejný smysl obtažení, aby se v jedné cestě navzájem nevyřízly
  const turned = (b.x - a.x) * (t.y - a.y) - (b.y - a.y) * (t.x - a.x) > 0;
  const [p, q] = turned ? [b, a] : [a, b];
  return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${c(p)} ${t.x.toFixed(1)} ${t.y.toFixed(1)} Q ${c(q)} ${q.x.toFixed(1)} ${q.y.toFixed(1)} Z`;
};
/** Bod na beziérově křivce. */
const onCurve = (p: number[], t: number): Pt => {
  const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
  return {
    x: w.reduce((a, k, i) => a + k * p[i * 2], 0),
    y: w.reduce((a, k, i) => a + k * p[i * 2 + 1], 0),
  };
};
/** Zářezy v okraji vlasů: na křivce p u bodů q vyrostou špičky o velikosti `len` posunuté o (dx, dy). */
const fringe = (p: number[], at: [number, number, number, number?][]) =>
  at.map(([q, dx, dy, w = 0.07]) => {
    const m = onCurve(p, q);
    // kořen leží uvnitř účesu, ať mezi pramenem a okrajem nezůstane vlasová škvíra
    const root = (k: number) => {
      const o = onCurve(p, Math.max(0, Math.min(1, k)));
      return { x: o.x - dx * 0.5, y: o.y - dy * 0.5 };
    };
    return lock(root(q - w), root(q + w), { x: m.x + dx, y: m.y + dy });
  });

/**
 * Obrysy hlavy se stejnou stavbou (dají se prolínat): týl, temeno, čelo, kořen nosu, špička, pod nosem, horní ret,
 * dolní ret, brada, podbradek, čelist k uchu, zpět do týla.
 */
const N = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const HEAD = {
  kid: N(
    "-92 92 -140 44 -144 -62 -86 -108 -32 -150 66 -146 104 -92 121 -66 122 -38 118 -12 115 2 117 10 122 22 129 30 136 34 132 43 127 50 117 50 114 54 122 60 124 68 116 73 123 78 120 87 109 89 105 96 107 106 95 115 82 132 46 134 14 110 2 102 -10 86 -14 62 -36 88 -60 100 -92 92",
  ),
  man: N(
    "-88 96 -128 44 -130 -62 -78 -108 -30 -148 58 -144 96 -96 112 -72 114 -44 112 -20 110 -6 118 6 130 22 142 38 152 46 144 55 138 61 124 60 120 64 128 70 131 77 122 82 130 88 127 97 117 99 113 107 120 120 108 134 92 150 44 142 22 122 6 110 -8 92 -14 64 -36 92 -60 104 -88 96",
  ),
  oldMan: N(
    "-88 96 -128 44 -130 -62 -78 -107 -30 -146 56 -143 95 -97 111 -73 116 -48 115 -25 108 -10 119 6 132 24 145 42 157 55 147 63 139 68 124 66 118 71 123 77 124 82 115 87 122 92 121 99 112 102 110 110 122 122 111 138 96 154 50 152 28 138 8 124 -8 98 -14 66 -36 92 -60 104 -88 96",
  ),
  woman: N(
    "-86 90 -126 44 -130 -62 -80 -108 -32 -148 56 -146 93 -98 109 -74 113 -46 110 -20 107 -5 111 8 120 22 128 34 138 40 132 49 127 55 115 54 112 58 122 63 125 71 114 76 123 81 120 90 108 92 105 99 110 109 98 121 84 135 44 130 18 112 4 102 -8 88 -14 62 -36 88 -60 98 -86 90",
  ),
  oldWoman: N(
    "-86 90 -126 44 -130 -62 -80 -107 -32 -146 56 -145 93 -98 109 -74 114 -48 111 -22 106 -7 112 8 123 26 134 42 145 53 137 60 130 64 116 62 111 67 116 72 118 78 108 82 115 87 113 94 104 97 103 105 113 115 103 128 88 143 48 142 24 128 6 116 -8 92 -14 64 -36 90 -60 100 -86 90",
  ),
};
/** o kolik je týl menší než v obrysech */
const OCCIPUT = 0.91;
const blend = (a: number[], b: number[], t: number) =>
  a.map((v, i) => v + (b[i] - v) * t);
const curves = (n: number[], from: number, to: number) =>
  `C ${n
    .slice(from, to)
    .map((v) => v.toFixed(1))
    .join(" ")}`;
const rot = (px: number, py: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const dx = px + 30;
  const dy = py - 150;
  return {
    x: -30 + dx * Math.cos(a) - dy * Math.sin(a),
    y: 150 + dx * Math.sin(a) + dy * Math.cos(a),
  };
};

/** Úsek beziérovy křivky mezi t0 a t1 – hrana světla tak leží přesně na okraji tvaru. */
const tail = (p: number[], t0: number, t1 = 1) => {
  const cut = (q: number[], t: number) => {
    const l = (i: number, a: number[]) => a[i] + (a[i + 2] - a[i]) * t;
    const a = [0, 1, 2, 3, 4, 5].map((i) => l(i, q));
    const b = [0, 1, 2, 3].map((i) => l(i, a));
    const c = [0, 1].map((i) => l(i, b));
    return {
      head: [q[0], q[1], a[0], a[1], b[0], b[1], ...c],
      rest: [...c, b[2], b[3], a[4], a[5], q[6], q[7]],
    };
  };
  const n = cut(cut(p, t1).head, t0 / t1).rest;
  return `M ${n[0]} ${n[1]} C ${n.slice(2).join(" ")}`;
};

/* ------------------------------------------------------------------ látka se světlem */

export type Lit = {
  /** totéž bez útlumu při světle zezadu (pro přechody) */
  raw: (c: string, v: number) => string;
  /** barva c při osvětlení v (0–1) */
  at: (c: string, v: number) => string;
  light: number;
  ambient: number;
  warm: string;
  uid: string;
  back: boolean;
};
/** Barva světla zabarví i polotóny: teplé je neutrální, studené (měsíc, sníh) ubere kůži oranžovou. */
const lighting = (
  light: number,
  ambient: number,
  warm: string,
  uid: string,
  back: boolean,
): Lit => {
  const ref = hex("#ffd9a0");
  const k = hex(warm).map(
    (v, i) => Math.max(0.6, Math.min(1.45, v / ref[i])) ** 0.65,
  );
  const tint = (c: string) =>
    `#${hex(c)
      .map((v, i) =>
        Math.round(Math.min(255, v * k[i]))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  const raw = (c0: string, v: number) => {
    const c = tint(c0);
    const dark = mix(INK, c, 0.1 + 0.16 * ambient);
    return v <= 0.62
      ? mix(dark, c, clamp01(v) / 0.62)
      : mix(c, warm, ((clamp01(v) - 0.62) / 0.38) * 0.62);
  };
  return {
    light,
    ambient,
    warm,
    uid,
    back,
    raw,
    at: back ? (c, v) => raw(c, v * 0.3 + ambient * 0.25) : raw,
  };
};
/** Vodorovný přechod světla přes látku nebo kůži v souřadnicích postavy. */
const Mat: React.FC<{
  id: string;
  c: string;
  L: Lit;
  /** kde světlo dopadá a kde už je stín */
  x: [number, number];
  y?: [number, number];
  k?: number;
}> = ({ id, c, L, x, y = [0, 40], k = 1 }) => {
  const xs = L.back ? [x[1], x[0]] : x;
  const a = L.ambient;
  const v = (t: number) =>
    L.raw(
      c,
      Math.max(
        a * (L.back ? 1.15 : 0.62),
        t * k * (L.back ? 0.72 : 1) * L.light + a * 0.5,
      ),
    );
  return (
    <linearGradient
      id={`${L.uid}${id}`}
      gradientUnits="userSpaceOnUse"
      x1={xs[0]}
      y1={y[0]}
      x2={xs[1]}
      y2={y[1]}
    >
      <stop offset="0%" stopColor={v(1)} />
      <stop offset="22%" stopColor={v(0.68)} />
      <stop offset="50%" stopColor={v(0.32)} />
      <stop offset="78%" stopColor={v(0.1)} />
      <stop offset="100%" stopColor={v(0)} />
    </linearGradient>
  );
};

/* ------------------------------------------------------------------ pokrývky hlavy */

const HAT_COLOR: Record<Headwear, string> = {
  nic: "#000000",
  klobouk: "#5a4030",
  mlynarsky: "#b7aa92",
  sirak: "#4a3a2c",
  trirohy: "#2f2a2a",
  cylindr: "#2a2626",
  satek: "#8a3f34",
  cepec: "#d9cfb8",
  bekovka: "#5b5144",
  lodicka: "#57503a",
  "cepice-ru": "#5f6b74",
  legie: "#6a6444",
  papacha: "#4a4038",
  sluzebni: "#4d5a4a",
  zavoj: "#efe9dc",
  helma: "#4a4640",
};
/** krempa nebo štítek vrhá stín na čelo */
const BRIM: Partial<Record<Headwear, number>> = {
  klobouk: 0.75,
  mlynarsky: 0.6,
  sirak: 0.85,
  trirohy: 0.6,
  cylindr: 0.6,
  bekovka: 0.5,
  "cepice-ru": 0.5,
  legie: 0.5,
  sluzebni: 0.55,
  papacha: 0.35,
  helma: 0.45,
  satek: 0.2,
  cepec: 0.15,
};

const Hat: React.FC<{
  type: Headwear;
  c: string;
  L: Lit;
  u: string;
  badge?: "nic" | "fji";
  /** postava je zrcadlená: písmena na odznaku se musí otočit zpátky */
  mirror?: boolean;
}> = ({ type, c, L, u, badge, mirror }) => {
  const f = `url(#${u}hat)`;
  const dark = L.at(mix(c, "#000000", 0.55), 0.28 * L.light + L.ambient * 0.4);
  const rim = (d: string, o = 0.85, w = 4.5) => (
    <path
      d={d}
      stroke={L.warm}
      strokeWidth={w}
      strokeOpacity={L.back ? 0 : o * L.light}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  const line = (d: string, o = 0.45, w = 3.5) => (
    <path
      d={d}
      stroke={INK}
      strokeWidth={w}
      strokeOpacity={o}
      fill="none"
      strokeLinecap="round"
    />
  );
  switch (type) {
    case "klobouk":
      return (
        <g transform="translate(0 -20) rotate(5 0 -60)">
          <path
            d="M -124 -60 C -134 -136 -108 -190 -56 -198 C -26 -202 -8 -184 18 -192 C 70 -202 110 -166 118 -64 Z"
            fill={f}
          />
          {line("M -22 -190 C 6 -172 44 -170 78 -182", 0.35, 6)}
          <path
            d="M -127 -92 C -50 -74 50 -74 118 -98 L 120 -60 C 40 -40 -60 -40 -126 -56 Z"
            fill={dark}
          />
          <path
            d="M -178 -44 C -140 -70 130 -78 178 -54 C 194 -44 168 -34 138 -32 C 54 -22 -64 -20 -130 -26 C -166 -28 -194 -32 -178 -44 Z"
            fill={f}
          />
          {rim(tail([18, -192, 70, -202, 110, -166, 118, -64], 0.4, 0.74), 0.6)}
          {rim(
            `${tail([-178, -44, -140, -70, 130, -78, 178, -54], 0.72)} ${tail([178, -54, 194, -44, 168, -34, 138, -32], 0, 0.45).replace(/^M/, "L")}`,
          )}
        </g>
      );
    case "mlynarsky":
      return (
        <g transform="translate(0 -20) rotate(4 0 -60)">
          <path
            d="M -122 -58 C -138 -122 -122 -176 -70 -190 C -34 -200 -6 -184 26 -188 C 78 -190 110 -150 117 -62 Z"
            fill={f}
          />
          {line("M -64 -186 C -40 -160 -4 -158 30 -184", 0.22, 7)}
          {line("M -96 -160 C -88 -130 -88 -108 -92 -92", 0.16, 6)}
          <path
            d="M -125 -86 C -50 -68 50 -68 117 -90 L 119 -60 C 40 -42 -60 -42 -124 -54 Z"
            fill={L.at(
              mix(c, "#5a4a38", 0.6),
              0.45 * L.light + L.ambient * 0.4,
            )}
          />
          <path
            d="M -168 -40 C -150 -66 126 -74 166 -54 C 184 -44 160 -34 134 -31 C 54 -20 -64 -18 -130 -22 C -160 -24 -176 -30 -168 -40 Z"
            fill={f}
          />
          {/* mouka: světlé zaprášení na dýnku a krempě */}
          {Array.from({ length: 120 }).map((_, i) => {
            const t = random(`mk${i}`);
            const onBrim = i % 3 === 0;
            const px = onBrim ? lerp(-140, 146, t) : lerp(-104, 88, t);
            const py = onBrim
              ? -47 + random(`mb${i}`) * 9
              : -182 + Math.abs(t - 0.5) * 60 + random(`mc${i}`) ** 2 * 74;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={0.7 + random(`mr${i}`) ** 2 * 2}
                fill="#fffaf0"
                opacity={(0.16 + 0.5 * L.light) * (0.3 + 0.7 * t)}
              />
            );
          })}
          {rim(
            tail([26, -188, 78, -190, 110, -150, 117, -62], 0.35, 0.76),
            0.6,
          )}
          {rim(
            `${tail([-168, -40, -150, -66, 126, -74, 166, -54], 0.72)} ${tail([166, -54, 184, -44, 160, -34, 134, -31], 0, 0.45).replace(/^M/, "L")}`,
          )}
        </g>
      );
    case "sirak":
      return (
        <g transform="translate(0 -22) rotate(4 0 -60)">
          <path
            d="M -116 -58 C -124 -120 -92 -168 -24 -174 C 56 -180 106 -134 114 -62 Z"
            fill={f}
          />
          <path
            d="M -119 -78 C -50 -62 50 -62 113 -82 L 116 -58 C 40 -40 -60 -40 -118 -54 Z"
            fill={dark}
          />
          <path
            d="M -232 -74 C -196 -52 -130 -66 -40 -66 C 80 -68 170 -66 226 -46 C 236 -40 214 -28 176 -26 C 60 -18 -60 -14 -140 -22 C -196 -30 -238 -56 -232 -74 Z"
            fill={f}
          />
          {line("M -214 -56 C -150 -34 60 -32 196 -36", 0.3, 4)}
          {rim(
            tail([-24, -174, 56, -180, 106, -134, 114, -62], 0.5, 0.8),
            0.55,
          )}
          {rim(
            `${tail([-40, -66, 80, -68, 170, -66, 226, -46], 0.42)} ${tail([226, -46, 236, -40, 214, -28, 176, -26], 0, 0.4).replace(/^M/, "L")}`,
          )}
        </g>
      );
    case "trirohy":
      return (
        <g transform="translate(0 -20) rotate(3 0 -60)">
          <path
            d="M -104 -70 C -108 -140 -64 -176 0 -176 C 62 -176 100 -140 104 -74 Z"
            fill={f}
          />
          <path
            d="M -196 -112 C -150 -96 -110 -150 -40 -158 C 40 -164 96 -128 134 -84 C 156 -66 178 -58 196 -58 C 170 -36 90 -38 0 -34 C -90 -30 -150 -48 -196 -112 Z"
            fill={f}
          />
          <path
            d="M -196 -112 C -150 -96 -110 -150 -40 -158 C 40 -164 96 -128 134 -84 C 156 -66 178 -58 196 -58"
            stroke={L.at("#c9a45c", 0.75 * L.light + 0.2 * L.ambient)}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
          {line("M -150 -84 C -60 -46 80 -50 164 -52", 0.35, 5)}
          <circle
            cx={10}
            cy={-104}
            r={13}
            fill={L.at("#c9a45c", 0.6 * L.light + 0.2)}
          />
          <circle cx={10} cy={-104} r={6} fill={dark} />
          {rim("M 134 -84 C 156 -66 178 -58 196 -58 C 186 -50 172 -46 156 -44")}
        </g>
      );
    case "cylindr":
      return (
        <g transform="translate(0 -22) rotate(4 0 -60)">
          <path
            d="M -110 -56 C -106 -130 -112 -220 -120 -286 C -60 -304 60 -304 118 -288 C 110 -220 106 -130 112 -60 Z"
            fill={f}
          />
          <path
            d="M -111 -92 C -50 -74 50 -74 110 -96 L 113 -58 C 40 -40 -60 -40 -112 -54 Z"
            fill={dark}
          />
          <path
            d="M -160 -58 C -140 -62 120 -72 158 -64 C 176 -58 160 -40 134 -36 C 54 -24 -64 -22 -130 -28 C -160 -32 -174 -48 -160 -58 Z"
            fill={f}
          />
          {rim(
            tail([118, -288, 110, -220, 106, -130, 112, -60], 0.02, 0.8),
            0.7,
          )}
          {rim("M 112 -67 C 140 -68 156 -66 160 -60 C 166 -52 152 -42 136 -38")}
        </g>
      );
    case "bekovka":
      return (
        <g transform="translate(0 -2)">
          <path
            d="M 84 -96 C 132 -98 172 -80 176 -62 C 158 -58 118 -66 84 -70 Z"
            fill={dark}
          />
          <path
            d="M -124 -56 C -150 -108 -116 -170 -34 -180 C 52 -190 126 -152 144 -100 C 148 -86 132 -80 112 -79 C 30 -76 -60 -40 -124 -56 Z"
            fill={f}
          />
          {line("M -118 -66 C -50 -62 30 -92 128 -92", 0.3)}
          {line("M -10 -182 C -30 -140 -40 -110 -44 -76", 0.22)}
          {line("M 30 -182 C 60 -150 76 -124 84 -96", 0.22)}
          <ellipse cx={-6} cy={-182} rx={11} ry={5} fill={dark} />
          {rim(tail([-34, -180, 52, -190, 126, -152, 144, -100], 0.5), 0.85)}
          {rim("M 146 -84 C 164 -78 174 -70 176 -62", 0.6)}
        </g>
      );
    case "lodicka":
      return (
        <g>
          <path
            d="M -112 -104 C -92 -150 -50 -196 6 -206 C 58 -204 112 -172 142 -128 C 96 -136 -30 -124 -112 -104 Z"
            fill={f}
          />
          <path
            d="M -114 -106 C -40 -134 70 -150 143 -130 L 128 -92 C 60 -106 -36 -92 -112 -68 Z"
            fill={`url(#${u}hat2)`}
          />
          {line("M -114 -106 C -40 -134 70 -150 143 -130", 0.8, 4)}
          {rim("M 6 -206 C 58 -204 112 -172 142 -130 L 128 -95", 0.85, 5)}
          <circle
            cx={106}
            cy={-122}
            r={7}
            fill={L.at("#c9a45c", 0.3 + 0.7 * L.light)}
          />
        </g>
      );
    case "cepice-ru":
      return (
        <g transform="translate(0 -4) rotate(2 0 -80)">
          <path
            d="M 88 -92 C 134 -94 170 -74 172 -54 C 150 -54 116 -62 90 -66 Z"
            fill={L.at("#2a2320", 0.5 * L.light + 0.1)}
          />
          <path
            d="M -114 -52 C -126 -108 -118 -168 -100 -186 C -40 -202 58 -204 100 -184 C 110 -160 114 -118 118 -74 C 40 -64 -50 -44 -114 -52 Z"
            fill={f}
          />
          <path
            d="M -115 -58 C -118 -90 -118 -110 -116 -124 C -40 -112 40 -128 74 -146 C 92 -128 104 -104 117 -80 C 40 -66 -50 -46 -115 -58 Z"
            fill={`url(#${u}hat2)`}
          />
          {line(
            "M -116 -124 C -40 -112 40 -128 74 -146 C 92 -128 104 -104 116 -84",
            0.55,
          )}
          {line("M -100 -186 C -40 -174 50 -176 100 -184", 0.3)}
          {[-96, -118].map((y) => (
            <circle
              key={y}
              cx={y === -96 ? 103 : 92}
              cy={y}
              r={6}
              fill={L.at("#c9a45c", 0.25 + 0.7 * L.light)}
            />
          ))}
          {badge === "fji" ? (
            // z profilu je kulatá kokarda užší
            <g transform="translate(88 -154) rotate(5) scale(0.56 0.76)">
              <ImperialBadge light={L.light} mirror={mirror} />
            </g>
          ) : (
            <>
              <circle
                cx={97}
                cy={-160}
                r={10}
                fill={L.at("#c9a45c", 0.2 + 0.7 * L.light)}
              />
              <circle cx={98} cy={-160} r={5} fill={dark} />
            </>
          )}
          {rim("M 100 -184 C 109 -160 113 -118 117 -78", 0.75)}
          {rim("M 140 -80 C 160 -72 170 -62 172 -54", 0.8)}
        </g>
      );
    case "legie":
    case "sluzebni": {
      const fin = type === "sluzebni";
      return (
        <g transform="translate(0 -6) rotate(3 0 -80)">
          <path
            d="M 84 -86 C 136 -90 170 -62 170 -40 C 146 -46 114 -56 86 -60 Z"
            fill={L.at("#1c1715", 0.55 * L.light + 0.08)}
          />
          {rim("M 120 -76 C 148 -66 166 -52 170 -40", 0.8)}
          <path
            d={
              fin
                ? "M -114 -100 C -146 -128 -150 -152 -128 -162 C -60 -190 70 -206 132 -186 C 150 -176 140 -140 112 -106 C 50 -84 -40 -80 -114 -96 Z"
                : "M -114 -100 C -148 -118 -156 -144 -134 -156 C -70 -186 66 -190 122 -172 C 142 -164 136 -132 112 -106 C 50 -84 -40 -80 -114 -96 Z"
            }
            fill={f}
          />
          <path
            d="M -116 -102 C -40 -86 50 -90 114 -110 L 116 -70 C 40 -58 -50 -40 -116 -52 Z"
            fill={fin ? dark : `url(#${u}hat2)`}
          />
          {line("M -116 -102 C -40 -86 50 -90 114 -110", 0.5)}
          {line("M -130 -158 C -60 -146 60 -152 128 -178", 0.25)}
          {fin ? (
            <>
              <path
                d="M 114 -82 C 76 -72 40 -68 6 -66"
                stroke={L.at("#c9a45c", 0.25 + 0.6 * L.light)}
                strokeWidth={6}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 108 -142 l 9 10 l -5 13 l -13 0 l -5 -13 Z"
                fill={L.at("#d8d2c4", 0.3 + 0.7 * L.light)}
              />
            </>
          ) : (
            <>
              {/* stužka legionáře: úzká, šikmo přes lem čepice, bílá nahoře a červená pod ní */}
              <path
                d="M 58 -98 L 70 -101 L 113 -83 L 113 -72 Z"
                fill={L.at("#f3ead8", 0.3 + 0.7 * L.light)}
              />
              <path
                d="M 46 -95 L 58 -98 L 113 -72 L 113 -62 Z"
                fill={L.at("#b4362c", 0.35 + 0.6 * L.light)}
              />
            </>
          )}
          {rim(
            fin
              ? "M 132 -186 C 150 -176 140 -140 114 -108 L 116 -74"
              : "M 122 -172 C 142 -164 136 -132 114 -108 L 116 -74",
            0.75,
          )}
        </g>
      );
    }
    case "papacha": {
      // obrys z kudrlin beránčí kožešiny
      const pts: [number, number][] = [];
      const edge: [number, number][] = [
        [-122, -52],
        [-136, -110],
        [-132, -170],
        [-104, -214],
        [-40, -234],
        [40, -234],
        [102, -212],
        [130, -166],
        [132, -110],
        [122, -72],
        [60, -56],
        [-20, -40],
        [-80, -36],
      ];
      edge.forEach((p, i) => {
        const q = edge[(i + 1) % edge.length];
        const n = Math.max(
          2,
          Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 21),
        );
        for (let k = 0; k < n; k++)
          pts.push([
            lerp(p[0], q[0], k / n) + (random(`px${i}${k}`) - 0.5) * 5,
            lerp(p[1], q[1], k / n) + (random(`py${i}${k}`) - 0.5) * 5,
          ]);
      });
      const d = `M ${pts[0].join(" ")} ${pts
        .map((_, i) => {
          const q = pts[(i + 1) % pts.length];
          return `A 12.5 12.5 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
        })
        .join(" ")} Z`;
      return (
        <g transform="translate(0 -4) rotate(3 0 -80)">
          <path d={d} fill={f} />
          {Array.from({ length: 74 }).map((_, i) => {
            const px = lerp(-118, 118, random(`kx${i}`));
            const py = lerp(-216, -66, random(`ky${i}`)) + (60 - px) * 0.08;
            const front = clamp01((px + 90) / 210);
            return (
              <path
                key={i}
                d={`M ${px - 8} ${py} a 8 7 0 1 1 12 6`}
                stroke={
                  i % 2
                    ? INK
                    : L.at(mix(c, "#ffffff", 0.3), front * L.light + 0.15)
                }
                strokeOpacity={i % 2 ? 0.4 : 0.55}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
              />
            );
          })}
          {!badge && (
            <path
              d="M 104 -168 l 12 14 l -7 18 l -14 -2 l -5 -18 Z"
              fill={L.at("#b4362c", 0.3 + 0.6 * L.light)}
            />
          )}
          {rim("M 118 -194 C 132 -166 138 -130 132 -96", 0.45, 5)}
        </g>
      );
    }
    case "helma":
      return (
        <g transform="translate(0 -8) rotate(3 0 -80)">
          <path
            d="M -124 -60 C -132 -140 -84 -196 0 -200 C 82 -200 126 -146 124 -74 C 40 -58 -60 -44 -124 -60 Z"
            fill={f}
          />
          <path
            d="M -130 -64 C -50 -48 50 -62 128 -80 C 156 -84 172 -70 164 -62 C 100 -48 -40 -28 -132 -46 Z"
            fill={dark}
          />
          {line("M -30 -198 C -40 -150 -42 -100 -38 -58", 0.25, 5)}
          <path
            d="M 96 -146 L 128 -152 C 142 -150 144 -112 132 -108 L 100 -106 Z"
            fill={L.at("#6a6257", 0.4 * L.light + 0.25)}
          />
          <ellipse cx={135} cy={-130} rx={8} ry={22} fill="#ffedb8" />
          {rim(tail([0, -200, 82, -200, 126, -146, 124, -74], 0.35, 0.88), 0.6)}
          {rim("M 128 -80 C 156 -84 170 -72 164 -63", 0.7)}
        </g>
      );
    default:
      return null;
  }
};

/* ------------------------------------------------------------------ postava z profilu */

const DEFAULT_CLOTH: Record<Clothing, [string, string]> = {
  halena: ["#b9a988", "#6b4a34"],
  vesta: ["#cfc3a8", "#4a3a30"],
  kabat: ["#4a3b32", "#d9ccb0"],
  zastera: ["#b3a48a", "#6e4a30"],
  "uniforma-ru": ["#66747e", "#b8423a"],
  "uniforma-legie": ["#77704c", "#b4362c"],
  "uniforma-povalecna": ["#696247", "#8a3a30"],
  "uniforma-sluzebni": ["#55634f", "#2f4a3a"],
  pracovni: ["#6d665a", "#a89c84"],
  saty: ["#4c4550", "#e4d9c2"],
  zivotek: ["#d8ccb2", "#6b2f2c"],
  svatebni: ["#e9e0cf", "#fffaf0"],
  "satek-pres-ramena": ["#3b3334", "#7a5a48"],
  sutana: ["#26211f", "#e9e2d2"],
  frak18: ["#5c2f30", "#e6dcc6"],
  kozich: ["#6e5038", "#d3c2a2"],
  svetr: ["#55606a", "#d9ccb0"],
};

const BACK =
  "C -150 196 -216 222 -240 316 C -262 420 -270 620 -276 1120 L 200 1120";
const TORSO_M = `M -96 168 ${BACK} C 182 800 178 520 164 380 C 152 276 104 216 34 184 C 4 206 -58 200 -96 168 Z`;
const TORSO_F =
  "M -88 170 C -132 200 -188 230 -206 316 C -220 420 -206 560 -214 700 C -226 860 -244 960 -250 1120 L 176 1120 C 170 940 118 760 112 640 C 108 580 136 510 138 440 C 136 336 88 232 30 186 C 4 206 -56 200 -88 170 Z";
const ARM_M =
  "M -58 222 C 14 222 64 268 76 356 C 88 470 92 720 86 1120 L -196 1120 C -204 700 -204 440 -186 346 C -168 266 -122 222 -58 222 Z";
const ARM_F =
  "M -58 228 C 0 228 40 268 50 346 C 60 470 58 720 54 1120 L -168 1120 C -176 700 -178 440 -162 346 C -148 268 -112 228 -58 228 Z";

export const Person: React.FC<PersonProps> = ({
  x,
  y,
  scale = 1,
  facing = "vpravo",
  chin: chinIn = 0,
  look,
  light = 1,
  ambient = 0.35,
  warm = "#ffd9a0",
  lightFrom = "zepredu",
  eyes = 1,
  blink,
  gaze: gazeIn = 0,
  toViewer: toViewerIn = 0,
  smile = 0,
  brow = 0,
  mouthOpen = 0,
  breath = 1,
  seed = "p",
  arm = true,
  body = true,
  fade = [640, 900],
  opacity = 1,
  sex = "muz",
  age = 0.35,
  child = 0,
  tone = "#c4946c",
  hair = sex === "zena" ? "drdol" : "kratke",
  hairColor = "#3a271b",
  grey,
  hairEdge = 1,
  neckShade = 0,
  beard = "hladky",
  headwear = "nic",
  headwearColor,
  clothing = sex === "zena" ? "saty" : "kabat",
  clothColor,
  accent,
  neckerchief = "#7a3830",
  nose = 0,
  jaw = 0,
  build = 1,
  badge,
  brooch = true,
  glasses = false,
  shawlDots,
  trait,
  turned,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = `p${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const woman = sex === "zena";
  const grown = 1 - child;
  const old = step(0.45, 1, age) * grown;
  /** střední věk: první stopy kolem oka a úst, dřív než vrásky */
  const mature = step(0.3, 0.7, age) * grown;
  const t = frame / fps + random(`${seed}t`) * 9;

  // dech a mrkání
  const inhale = Math.sin((t * Math.PI * 2) / 4.3) * breath;
  const led = look?.length ? lookAt(frame, look) : null;
  const chin = led?.chin ?? chinIn;
  const gaze = led?.gaze ?? gazeIn;
  const toViewer = led?.toViewer ?? toViewerIn;
  const shut = blink ?? Math.max(autoBlinkAt(t, fps, seed), led?.blink ?? 0);
  const open = clamp01(eyes) * (1 - clamp01(shut));
  const dart = breath > 0 ? saccade(t, seed) : { x: 0, y: 0 };

  const L = lighting(light, ambient, warm, u, lightFrom === "zezadu");

  // obrys hlavy: věk, pohlaví, dítě, osobní rysy
  let n = blend(
    blend(
      woman ? HEAD.woman : HEAD.man,
      woman ? HEAD.oldWoman : HEAD.oldMan,
      old,
    ),
    HEAD.kid,
    child,
  );
  // týl je menší než v předloze (hlava nepůsobí jako míč); obličej se nehýbe
  n = n.map((v, i) => (i % 2 === 0 && v < 0 ? v * OCCIPUT : v));
  const push = (from: number, to: number, dx: number, dy = 0) => {
    n = n.map((v, i) => (i >= from && i < to ? v + (i % 2 ? dy : dx) : v));
  };
  push(24, 26, nose * 7, nose * 1);
  push(26, 32, nose * 13, nose * 4);
  push(32, 34, nose * 9, nose * 3);
  push(52, 58, jaw * 7, jaw * 4);
  push(58, 60, jaw * 4, jaw * 7);
  push(38, 48, -smile * 2.5, 0);
  push(44, 58, -mouthOpen * 5, mouthOpen * 7);
  const headPath = `M ${n[0]} ${n[1]} ${curves(n, 2, 74)} Z`;
  const bearded = beard === "plnovous" || beard === "bradka";
  const profile = `M ${n[18]} ${n[19]} ${curves(n, 20, bearded ? 50 : 62)}`;
  const mouth = { x: n[42], y: n[43] };
  const nb = { x: n[36], y: n[37] };
  const brimShade = BRIM[headwear] ?? 0;

  const sag = old * 1;
  const hx = 12 * sag;
  // hlava se s nádechem zvedne méně než ramena a o chvilku později
  const hy =
    8 * sag - Math.sin(((t - 0.18) * Math.PI * 2) / 4.3) * breath * 0.7;
  const headScale = lerp(1, 0.94, child);
  const place = (px: number, py: number) => {
    const p = rot(px * headScale, py * headScale, chin);
    return { x: p.x + hx, y: p.y + hy };
  };

  const greyK = grey ?? step(0.5, 0.95, age) * grown;
  const hc = mix(hairColor, "#d6cfc2", greyK * 0.92);
  const hatC = headwearColor ?? HAT_COLOR[headwear];
  const [c1, c2] = DEFAULT_CLOTH[clothing];
  const cloth = clothColor ?? c1;
  const acc = accent ?? c2;
  const skin = mix(tone, "#e0b48e", child * 0.35);
  const covered = headwear !== "nic" && headwear !== "zavoj";

  const line = (d: string, o: number, w: number, c = INK) => (
    <path
      d={d}
      stroke={c}
      strokeWidth={w}
      strokeOpacity={o}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  const rim = (d: string, o: number, w: number) =>
    L.back ? null : line(d, o * light, w, warm);

  /* ------------------------------ krk (spojuje hlavu s tělem, ať se hlava kloní jakkoli) */
  const nape = place(woman ? -64 : -79, 84);
  const napeTop = place(-60, 20);
  const throat = place(n[60] - 4 + (turned?.throat ?? 0), n[61] - 8);
  const throatTop = place(40, 60);
  const jawAt = place(14, 98);
  const neckW = woman ? 10 : child * 14;
  const base = { b: { x: -98 + neckW, y: 236 }, f: { x: 32 - neckW, y: 236 } };
  const neckPath = `M ${napeTop.x} ${napeTop.y} L ${nape.x} ${nape.y} C ${nape.x + 4} ${nape.y + 36} ${base.b.x + 4} 180 ${base.b.x} ${base.b.y} L ${base.f.x} ${base.f.y} C ${base.f.x - 14} 196 ${throat.x - 8 + 5 * sag} ${throat.y + 38} ${throat.x} ${throat.y} L ${throatTop.x} ${throatTop.y} Z`;
  const throatLine = `M ${throat.x} ${throat.y + 4} C ${throat.x - 8 + 5 * sag} ${throat.y + 38} ${base.f.x - 14} 196 ${base.f.x} ${base.f.y}`;

  /* ------------------------------ vlasy */
  /** Vnější obrys vlasů: lebka odsazená o objem účesu od týla (0) po linii vlasů na čele (`end`, 1 = temeno/čelo, 2 = obočí). */
  const skull = (end: number, vol: number, from = 0) => {
    const total = 1 + end;
    const pts: { x: number; y: number }[] = [];
    const M = 90;
    for (let i = 0; i <= M; i++) {
      const q = from + ((total - from) * i) / M;
      const seg = Math.min(2, Math.floor(q));
      const k = q - seg;
      const o = seg * 6;
      const P = [0, 1, 2, 3].map((j) => [n[o + j * 2], n[o + j * 2 + 1]]);
      const w = [
        (1 - k) ** 3,
        3 * k * (1 - k) ** 2,
        3 * k * k * (1 - k),
        k ** 3,
      ];
      const dw = [
        -3 * (1 - k) ** 2,
        3 * (1 - k) ** 2 - 6 * k * (1 - k),
        6 * k * (1 - k) - 3 * k * k,
        3 * k * k,
      ];
      const S = (c: number, W: number[]) =>
        P.reduce((a, p, j) => a + p[c] * W[j], 0);
      const tx = S(0, dw);
      const ty = S(1, dw);
      const len = Math.hypot(tx, ty) || 1;
      const th =
        vol * Math.min(1, 0.25 + q * 1.6) * step(-0.15, 0.95, total - q) + 1.2;
      pts.push({ x: S(0, w) + (ty / len) * th, y: S(1, w) - (tx / len) * th });
    }
    return pts;
  };
  const poly = (p: { x: number; y: number }[]) =>
    p.map((v) => `${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" L ");
  const strands = (ds: string[], o = 0.5) =>
    ds.map((d) => (
      <g key={d}>
        {line(d, 0.28, 3)}
        {rim(d, 0.2 * o, 2)}
      </g>
    ));
  const H = `url(#${u}hair)`;
  /** špičky vlasů na obrysu účesu, sčesané dozadu a dolů (i = místo na obrysu 0–90) */
  const edgeLocks = (o: Pt[], at: [number, number, number][]) =>
    at.map(([i, out, back]) => {
      const a = o[Math.min(90, i + 8)];
      const b = o[Math.max(0, i - 2)];
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const t = { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
      // ven z hlavy = kolmo k obrysu, směrem od středu
      const k = t.y * b.x - t.x * b.y > 0 ? 1 : -1;
      const nx = t.y * k;
      const ny = -t.x * k;
      return lock(
        { x: a.x - nx * 4, y: a.y - ny * 4 },
        { x: b.x - nx * 6, y: b.y - ny * 6 },
        { x: b.x + t.x * back + nx * out, y: b.y + t.y * back + ny * out },
        0,
      );
    });
  /** světlejší a tmavší prameny uvnitř účesu (čočky podél růstu vlasů) */
  const clumps = (ds: string[]) =>
    ds.map((d, i) => (
      <path
        key={d}
        d={d}
        fill={i % 2 ? INK : warm}
        opacity={i % 2 ? 0.2 : (L.back ? 0.03 : 0.085) * light + 0.02}
      />
    ));
  /** volný pramínek, do špičky se ztenčuje */
  const wisp = (d: string) => <path d={d} fill={`url(#${u}hair)`} />;
  /** hrana světla na vlasech je přerušovaná, ať účes není lesklá přilba */
  const hairRim = (o: Pt[]) =>
    [
      [57, 73],
      [76, 91],
    ].map(([a, b]) => (
      <React.Fragment key={a}>
        {rim(`M ${poly(o.slice(a, b))}`, 0.58 * hairEdge, 4.2)}
      </React.Fragment>
    ));
  const recede = woman ? 0 : step(0.3, 0.9, age) * grown;
  const longHair = hair === "stuha" || hair === "delsi";
  const manHair = () => {
    const bowl = hair === "chlapecke";
    const end = bowl
      ? 1.86
      : lerp(1.66, hair === "plesina" ? 0.12 : 0.93, recede);
    const outer = skull(
      end,
      covered ? 3 : bowl ? 15 : longHair ? 12 : lerp(10, 5, recede),
    );
    const e = outer[outer.length - 1];
    const bald = hair === "plesina" ? recede : 0;
    // vnitřní hranice: čelo → spánek → kotleta → kolem ucha → týl
    const temple = {
      x: lerp(46, 26, recede),
      y: lerp(-50, -52, recede),
    };
    const brow = bowl
      ? [e.x, e.y, 92, e.y + 10, 66, e.y + 6, 50, -12]
      : [
          e.x,
          e.y,
          lerp(e.x - 24, e.x + 14, bald),
          lerp(e.y + lerp(-6, 16, recede), e.y + 56, bald),
          lerp(lerp(68, temple.x + 22, recede), -34, bald),
          lerp(lerp(-66, temple.y - 24, recede), -26, bald),
          lerp(temple.x, 0, bald),
          lerp(temple.y, -18, bald),
        ];
    const side = [
      brow[6],
      brow[7],
      lerp(28, 12, bald),
      lerp(-34, -15, bald),
      lerp(20, 19, bald),
      lerp(-18, -8, bald),
      18,
      4,
    ];
    const inner = bowl
      ? `C ${brow.slice(2).join(" ")} C 40 6 26 18 10 24 C -6 24 -20 24 -28 34 C -30 50 -26 62 -18 72`
      : `C ${brow.slice(2).join(" ")} C ${side.slice(2).join(" ")} C 17 18 16 30 11 40 C 6 42 2 40 0 32 C -8 14 -22 12 -28 24 C -34 42 -28 58 -18 70`;
    const nape = [-18, 71, -28, 92, -55, 104, -82, longHair ? 108 : 92];
    const k = 1 - 0.55 * recede;
    const locks = [
      ...(bowl
        ? fringe(brow, [
            [0.13, 5, 12, 0.09],
            [0.36, -1, 14, 0.1],
            [0.6, -4, 13, 0.1],
            [0.84, -5, 11, 0.09],
          ])
        : bald > 0.3
          ? []
          : [
              ...fringe(brow, [
                [0.12, 5 * k, 13 * k, 0.09],
                [0.34, -3 * k, 15 * k, 0.1],
                [0.6, -9 * k, 11 * k, 0.08],
              ]),
              ...fringe(side, [
                [0.3, 9 * k, 9 * k, 0.12],
                [0.74, 7, 10, 0.12],
              ]),
            ]),
      ...(longHair
        ? []
        : fringe(nape, [
            [0.2, 5, 10, 0.1],
            [0.45, -2, 13, 0.1],
            [0.72, -7, 11, 0.1],
          ])),
      ...edgeLocks(outer, [
        [3, 2, 10],
        [13, 2.5, 13],
        ...((covered
          ? []
          : [
              [27, 2, 13],
              [41, 0.6, 10],
            ]) as [number, number, number][]),
      ]),
    ];
    return (
      <>
        <path
          d={`M ${poly(outer)} ${inner} C -28 92 -55 104 -82 ${longHair ? 108 : 92} Z`}
          fill={H}
        />
        <path d={locks.join(" ")} fill={H} />
        {bald > 0.6 ? null : covered ? (
          strands([
            "M -92 -34 C -100 0 -92 44 -76 82",
            "M -66 -36 C -74 4 -68 50 -54 88",
            "M -40 -34 C -48 -6 -46 6 -44 28",
            "M 8 -40 C 2 -22 0 -6 2 14",
          ])
        ) : (
          <>
            {clumps(
              bowl
                ? [
                    "M -6 -146 C 34 -116 62 -74 66 -28 C 48 -74 24 -112 -6 -146 Z",
                    "M -50 -130 C -20 -88 0 -44 4 14 C -16 -40 -34 -84 -50 -130 Z",
                    "M -84 -94 C -74 -48 -58 -4 -42 44 C -68 2 -82 -44 -84 -94 Z",
                  ]
                : [
                    `M ${lerp(84, 54, recede)} -98 C 30 -122 -30 -116 -78 -66 C -34 -102 26 -108 ${lerp(84, 54, recede)} -98 Z`,
                    `M ${lerp(62, 36, recede)} -72 C 8 -88 -52 -76 -94 -26 C -54 -62 6 -74 ${lerp(62, 36, recede)} -72 Z`,
                    "M -14 -30 C -50 -26 -82 4 -92 44 C -74 14 -44 -10 -14 -30 Z",
                    "M -38 40 C -56 48 -70 62 -76 84 C -60 70 -46 58 -38 40 Z",
                  ],
            )}
            {strands(
              bowl
                ? [
                    "M 10 -148 C 50 -120 76 -90 84 -48",
                    "M -10 -146 C 26 -116 48 -76 54 -30",
                    "M -36 -138 C -4 -100 14 -50 16 6",
                    "M -62 -120 C -44 -80 -34 -30 -30 20",
                    "M -90 -86 C -86 -40 -72 10 -58 60",
                  ]
                : [
                    `M ${lerp(72, 44, recede)} -84 C 22 -98 -40 -92 -86 -52`,
                    "M 24 -50 C -10 -66 -60 -54 -98 -12",
                    "M -20 -8 C -50 -4 -78 22 -88 54",
                    "M -34 18 C -52 26 -66 44 -74 70",
                    "M -30 48 C -40 56 -48 68 -52 88",
                  ],
            )}
            {/* pěšinka: tenký klín světlejší kůže od čela k temeni */}
            {!bowl && !longHair && (
              <path
                d={`M ${lerp(101, 70, recede)} ${lerp(-91, -104, recede)} C ${lerp(76, 46, recede)} -117 26 -128 -20 -119 C 26 -124 ${lerp(70, 42, recede)} -111 ${lerp(101, 70, recede)} ${lerp(-91, -104, recede)} Z`}
                fill={L.at(mix(skin, hc, 0.4), 0.5 * light + 0.1)}
                opacity={0.6 * (1 - greyK * 0.5)}
              />
            )}
            {wisp(
              "M -74 88 C -76 98 -74 108 -64 116 C -70 106 -71 98 -67 88 Z",
            )}
          </>
        )}
        {!covered && hairRim(outer)}
      </>
    );
  };
  const hairBack = () => {
    // co visí za hlavou a krkem
    if (hair === "stuha")
      return (
        <g transform="rotate(4 -90 90)">
          <path
            d="M -82 78 C -116 92 -132 120 -130 160 C -128 214 -122 250 -130 296 C -108 280 -92 236 -90 190 C -90 150 -76 116 -58 96 Z"
            fill={H}
          />
          {strands(["M -106 120 C -114 170 -108 220 -118 270"])}
          <path
            d="M -124 116 C -152 92 -168 104 -158 124 C -152 136 -134 134 -120 126 C -122 148 -142 160 -146 182 C -122 178 -106 150 -104 126 C -92 112 -96 104 -104 102 C -112 102 -120 108 -124 116 Z"
            fill={L.at("#2a2230", 0.35 * light + 0.15)}
          />
        </g>
      );
    if (hair === "delsi")
      return (
        <g fill={H}>
          <path d="M -92 20 C -126 80 -136 140 -122 190 C -96 214 -40 204 -14 184 C -18 140 -10 100 -4 60 Z" />
          <path
            d={fringe(
              [-122, 190, -96, 214, -40, 204, -14, 184],
              [
                [0.14, -6, 11],
                [0.38, -4, 13],
                [0.62, 3, 12],
                [0.88, 5, 11],
              ],
            ).join(" ")}
          />
        </g>
      );
    if (hair === "cop") return null;
    return null;
  };
  const womanHair = () => {
    const bun = hair === "vysoky-drdol";
    const mik = hair === "mikado";
    const outer = skull(mik ? 1.72 : 1.6, covered ? 4 : mik ? 15 : 12);
    const e = outer[outer.length - 1];
    const locks = [
      ...(mik
        ? [
            ...fringe(
              [e.x, e.y, 96, e.y - 4, 72, -50, 56, -30],
              [
                [0.2, 5, 10, 0.08],
                [0.5, 2, 12, 0.08],
              ],
            ),
            ...fringe(
              [56, -30, 46, -6, 46, 44, 38, 80],
              [
                [0.72, 9, 9, 0.08],
                [0.94, 8, 10, 0.06],
              ],
            ),
            ...fringe(
              [38, 80, 28, 100, 4, 108, -14, 108],
              [[0.5, 5, 10, 0.12]],
            ),
            ...fringe(
              [-14, 108, -40, 120, -70, 126, -98, 120],
              [
                [0.12, 2, 11, 0.1],
                [0.46, -3, 11, 0.1],
                [0.8, -7, 10, 0.1],
              ],
            ),
          ]
        : [
            ...fringe(
              [e.x, e.y, 94, e.y - 6, 72, -64, 54, -42],
              [
                [0.22, 4, 9, 0.08],
                [0.56, 2, 10, 0.08],
              ],
            ),
            ...fringe(
              [54, -42, 36, -20, 28, 2, 14, 20],
              [
                [0.3, 8, 9, 0.09],
                [0.75, 7, 9, 0.09],
              ],
            ),
            ...(headwear === "cepec" || headwear === "satek"
              ? []
              : fringe(
                  [-50, 96, -60, 104, -74, 102, -82, 92],
                  [
                    [0.2, 5, 10, 0.16],
                    [0.65, -1, 10, 0.16],
                  ],
                )),
          ]),
      ...edgeLocks(outer, [
        ...((covered ? [] : [[43, 2.5, 14]]) as [number, number, number][]),
      ]),
    ].join(" ");
    return (
      <>
        {!covered && hair === "drdol" && (
          <g>
            <ellipse
              cx={-112}
              cy={40}
              rx={46}
              ry={42}
              transform="rotate(-24 -112 40)"
              fill={H}
            />
            {strands([
              "M -142 16 C -120 2 -92 14 -84 42",
              "M -148 44 C -132 22 -104 28 -96 54",
              "M -134 66 C -120 54 -110 56 -104 68",
            ])}
          </g>
        )}
        {!covered && bun && (
          <g>
            <ellipse
              cx={-58}
              cy={-150}
              rx={54}
              ry={42}
              transform="rotate(-28 -58 -150)"
              fill={H}
            />
            {strands([
              "M -102 -144 C -82 -182 -38 -188 -14 -162",
              "M -92 -128 C -72 -160 -42 -164 -18 -144",
            ])}
          </g>
        )}
        {mik ? (
          <path
            d={`M ${poly(outer)} C 96 ${e.y - 4} 72 -50 56 -30 C 46 -6 46 44 38 80 C 28 100 4 108 -14 108 C -40 120 -70 126 -98 120 C -110 116 -114 96 -110 70 Z`}
            fill={H}
          />
        ) : (
          <path
            d={`M ${poly(outer)} C 94 ${e.y - 6} 72 -64 54 -42 C 36 -20 28 2 14 20 C 4 32 -10 38 -18 44 C -24 64 -34 84 -50 96 C -60 104 -74 102 -82 92 Z`}
            fill={H}
          />
        )}
        <path d={locks} fill={H} />
        {!covered &&
          clumps(
            mik
              ? [
                  "M 76 -88 C 20 -112 -56 -94 -94 -36 C -50 -80 16 -98 76 -88 Z",
                  "M 38 -20 C 34 30 4 66 -50 82 C 0 58 28 24 38 -20 Z",
                  "M 10 -40 C -20 -10 -60 20 -100 26 C -64 8 -26 -16 10 -40 Z",
                ]
              : [
                  "M 86 -84 C 34 -96 -36 -56 -90 28 C -30 -40 32 -80 86 -84 Z",
                  "M 48 -46 C 14 -30 -34 14 -80 60 C -30 26 14 -10 48 -46 Z",
                  "M 60 -118 C 0 -132 -66 -92 -102 -4 C -62 -80 -2 -118 60 -118 Z",
                ],
          )}
        {!covered && (
          <>
            {/* volné pramínky u spánku, na čele a na šíji */}
            {mik ? null : (
              <>
                {wisp(
                  "M 24 0 C 36 10 34 26 33 40 C 32 48 35 52 39 54 C 28 53 27 46 28 38 C 29 26 28 16 18 12 Z",
                )}
                {wisp(
                  "M -66 92 C -60 106 -52 114 -54 130 C -48 116 -50 106 -54 90 Z",
                )}
              </>
            )}
          </>
        )}
        {covered
          ? null
          : strands(
              mik
                ? [
                    "M 88 -106 C 40 -134 -40 -124 -84 -80",
                    "M 60 -44 C 10 -80 -60 -70 -104 -10",
                    "M 34 40 C 26 70 0 84 -40 92",
                    "M 30 -10 C 10 40 -40 70 -96 70",
                  ]
                : [
                    "M 96 -92 C 50 -110 -20 -84 -92 14",
                    "M 72 -70 C 26 -78 -40 -30 -90 44",
                    "M 30 -20 C 4 4 -40 34 -84 70",
                    "M 80 -114 C 20 -140 -60 -108 -108 -24",
                  ],
            )}
        {!covered && hairRim(outer)}
      </>
    );
  };
  const braid = (cx: number, cy: number, len: number, w: number) => (
    <g>
      {Array.from({ length: len }).map((_, i) => {
        const by = cy + i * w * 0.86;
        const k = 1 - (i / len) * 0.35;
        const sx = cx + Math.sin(i * 0.35) * 5;
        return (
          <g key={i}>
            <path
              d={`M ${sx - w * 0.5 * k} ${by - w * 0.3} C ${sx - w * 0.6 * k} ${by + w * 0.5} ${sx - w * 0.1} ${by + w * 0.75} ${sx + w * 0.12} ${by + w * 0.9} C ${sx + w * 0.62 * k} ${by + w * 0.5} ${sx + w * 0.56 * k} ${by} ${sx + w * 0.44 * k} ${by - w * 0.36} Z`}
              fill={H}
            />
            {line(
              `M ${sx - w * 0.42 * k} ${by} C ${sx - w * 0.2} ${by + w * 0.5} ${sx} ${by + w * 0.6} ${sx + w * 0.12} ${by + w * 0.84} M ${sx + w * 0.42 * k} ${by - w * 0.1} C ${sx + w * 0.3} ${by + w * 0.24} ${sx + w * 0.1} ${by + w * 0.4} ${sx - w * 0.06} ${by + w * 0.5}`,
              0.4,
              3,
            )}
          </g>
        );
      })}
      <path
        d={`M ${cx - w * 0.36} ${cy + len * w * 0.86 - 2} h ${w * 0.72} v 9 h ${-w * 0.72} Z`}
        fill={L.at("#a63d34", 0.55 * light + 0.2)}
      />
      <path
        d={`M ${cx - w * 0.3} ${cy + len * w * 0.86 + 6} C ${cx - w * 0.4} ${cy + len * w * 0.86 + 30} ${cx - 4} ${cy + len * w * 0.86 + 44} ${cx} ${cy + len * w * 0.86 + 50} C ${cx + 8} ${cy + len * w * 0.86 + 34} ${cx + w * 0.36} ${cy + len * w * 0.86 + 24} ${cx + w * 0.3} ${cy + len * w * 0.86 + 6} Z`}
        fill={H}
      />
    </g>
  );

  /* ------------------------------ vousy */
  const B = `url(#${u}beard)`;
  const beardNode = () => {
    const mx = mouth.x;
    const my = mouth.y;
    /** big 0 = zastřižený, 1 = nakroucený; vousy vycházejí zpod nosu a kryjí horní ret */
    const knir = (big: number) => {
      const tx = mx - 38 - 20 * big;
      const ty = my + 9 - 7 * big;
      return (
        <>
          <path
            d={`M ${nb.x + 3} ${nb.y - 1} C ${mx + 9} ${nb.y + 5} ${mx + 12} ${my - 5} ${mx + 6} ${my + 3} C ${mx - 2} ${my + 8 + 3 * big} ${mx - 16} ${my + 9 + 6 * big} ${mx - 25} ${my + 10 + 7 * big} C ${mx - 32} ${my + 11 + 7 * big} ${tx + 6} ${ty + 6} ${tx} ${ty} C ${tx + 8} ${ty + 1} ${mx - 30} ${my - 4} ${mx - 22} ${my - 12} C ${mx - 15} ${my - 19} ${nb.x - 8} ${nb.y - 4} ${nb.x + 3} ${nb.y - 1} Z`}
            fill={B}
          />
          {line(
            `M ${nb.x - 2} ${nb.y + 4} C ${mx - 8} ${my - 7} ${mx - 20} ${my - 3} ${mx - 32} ${my + 5} M ${nb.x + 4} ${nb.y + 6} C ${mx} ${my - 3} ${mx - 12} ${my + 3} ${mx - 24} ${my + 5 + 4 * big}`,
            0.3,
            2.3,
          )}
          {rim(
            `M ${nb.x + 3} ${nb.y} C ${mx + 9} ${nb.y + 5} ${mx + 12} ${my - 5} ${mx + 6} ${my + 3}`,
            0.85,
            4,
          )}
        </>
      );
    };
    if (beard === "knir") return knir(0.15);
    if (beard === "velky-knir") return knir(1);
    if (beard === "hladky") return null;
    if (beard === "zakrouceny")
      // tenký knír se špičkou vytočenou nahoru
      return (
        <>
          <path
            d={`M ${nb.x + 3} ${nb.y - 1} C ${mx + 9} ${nb.y + 5} ${mx + 11} ${my - 6} ${mx + 5} ${my + 1} C ${mx - 5} ${my + 8} ${mx - 18} ${my + 11} ${mx - 31} ${my + 7} C ${mx - 45} ${my + 3} ${mx - 54} ${my - 7} ${mx - 53} ${my - 20} C ${mx - 48} ${my - 10} ${mx - 40} ${my - 6} ${mx - 31} ${my - 8} C ${mx - 20} ${my - 13} ${nb.x - 8} ${nb.y - 4} ${nb.x + 3} ${nb.y - 1} Z`}
            fill={B}
          />
          {line(
            `M ${nb.x - 2} ${nb.y + 4} C ${mx - 10} ${my - 5} ${mx - 22} ${my + 1} ${mx - 34} ${my} C ${mx - 44} ${my - 1} ${mx - 50} ${my - 8} ${mx - 52} ${my - 15}`,
            0.3,
            2.3,
          )}
          {rim(
            `M ${nb.x + 3} ${nb.y} C ${mx + 9} ${nb.y + 5} ${mx + 11} ${my - 6} ${mx + 5} ${my + 1}`,
            0.85,
            4,
          )}
        </>
      );
    const full = beard === "plnovous";
    return (
      <>
        {full ? (
          <>
            <path
              d={`M 14 14 C 18 40 34 62 58 72 C 70 76 80 74 ${mx - 26} ${my - 4} C ${mx - 22} ${my + 8} ${mx - 14} ${my + 15} ${n[48] - 2} ${n[49] + 1} C ${n[48] + 4} ${n[49] + 14} ${n[54] + 10} ${n[55] - 8} ${n[54] + 6} ${n[55] + 12} C ${n[54] - 4} ${n[55] + 46} 76 194 44 190 C 28 176 6 148 -4 112 C -14 92 -12 64 -8 58 C 4 52 10 36 14 14 Z`}
              fill={B}
            />
            {strands([
              "M 22 62 C 34 96 44 130 50 172",
              "M 46 84 C 60 110 66 140 62 178",
              "M 76 92 C 88 116 90 136 82 162",
              "M 4 74 C 12 104 22 130 34 158",
            ])}
            {rim(
              `M ${n[48] - 1} ${n[49] + 3} C ${n[48] + 4} ${n[49] + 14} ${n[54] + 10} ${n[55] - 8} ${n[54] + 6} ${n[55] + 12} C ${n[54] - 4} ${n[55] + 40} 80 184 52 190`,
              0.75,
              4,
            )}
          </>
        ) : (
          <>
            <path
              d={`M ${n[48] - 4} ${n[49]} C ${n[48] + 2} ${n[49] + 14} ${n[54] + 10} ${n[55] - 4} ${n[54] + 4} ${n[55] + 14} C ${n[54] - 6} ${n[55] + 32} 78 168 70 162 C 66 148 72 132 80 120 C 88 110 98 102 ${n[48] - 4} ${n[49]} Z`}
              fill={B}
            />
            {rim(
              `M ${n[48] - 2} ${n[49] + 4} C ${n[48] + 2} ${n[49] + 14} ${n[54] + 10} ${n[55] - 4} ${n[54] + 4} ${n[55] + 14} C ${n[54] - 4} ${n[55] + 28} 84 164 74 164`,
              0.7,
              4,
            )}
          </>
        )}
        {knir(full ? 0.5 : 0.2)}
      </>
    );
  };

  /* ------------------------------ rysy tváře */
  const ex = lerp(woman ? 84 : 88, 85, child);
  const ey = lerp(woman ? 5 : 6, 12, child) + 2 * old;
  /** řídicí bod horního víčka: otevřené −11,5, zavřené leží přesně na dolním okraji oka */
  const lidY = lerp(6, -11.5 * (1 - 0.2 * old) * (1 - 0.2 * smile), open);
  /** vnější koutek s věkem klesá */
  const droop = 2.6 * old;
  const lashes = woman ? 1 : child * 0.5;
  const irisX = 2.6 - 5.5 * toViewer + dart.x;
  const irisY = 1.5 - 3.6 * gaze + dart.y;
  const eyeW = lerp(1, 1.24, child) * (woman ? 1.12 : 1.04);
  const browY = -5 * brow;
  const worry = brow < 0 ? -brow : 0;
  const headBase: HeadBase = {
    n,
    ex,
    ey,
    open,
    irisY,
    dart,
    browY,
    worry,
    mouth,
    nb,
    smile,
    mature,
    trait,
    hairColor,
    hairline: {
      end: lerp(1.66, 0.93, recede),
      vol: longHair ? 12 : lerp(10, 5, recede),
    },
    beard: beardNode(),
  };
  const onHead = (node: React.ReactNode) => (turned ? turned.hair(node) : node);
  const face = (
    <g clipPath={`url(#${u}hc)`}>
      <path d={headPath} fill={`url(#${u}skin)`} />
      {/* líc: měkké světlo; pod lícní kostí a u čelisti stín */}
      <ellipse
        cx={76}
        cy={46}
        rx={44}
        ry={34}
        fill={`url(#${u}cheek)`}
        opacity={L.back ? 0 : 1}
      />
      <ellipse
        cx={-2}
        cy={104}
        rx={78}
        ry={62}
        fill={`url(#${u}hollow)`}
        opacity={0.75 + 0.25 * old}
      />
      {/* oční důlek */}
      <ellipse
        cx={ex + 8}
        cy={ey - 3}
        rx={27}
        ry={19}
        fill={`url(#${u}socket)`}
        opacity={0.55 + 0.3 * old}
      />
      {/* stín krempy */}
      {brimShade > 0 && (
        <rect
          x={-140}
          y={-160}
          width={320}
          height={260}
          fill={`url(#${u}brim)`}
          opacity={brimShade}
        />
      )}
      {/* chřípí */}
      <path
        d={`M ${nb.x - 1} ${nb.y - 1} C ${nb.x - 9} ${nb.y} ${nb.x - 13} ${nb.y - 7} ${nb.x - 8} ${nb.y - 16}`}
        fill="none"
        stroke={INK}
        strokeOpacity={0.42}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <ellipse
        cx={nb.x + 7}
        cy={nb.y - 5}
        rx={5.5}
        ry={2.3}
        transform={`rotate(-12 ${nb.x + 6} ${nb.y - 5})`}
        fill={INK}
        opacity={0.5}
      />
      {/* rty */}
      <path
        d={`M ${n[40] - 1} ${n[41] - 5} C ${mouth.x - 4} ${mouth.y - 6} ${mouth.x - 14} ${mouth.y - 3} ${mouth.x - 22 - 5 * smile} ${mouth.y + 1 - 6 * smile} C ${mouth.x - 14} ${mouth.y + 9} ${mouth.x - 8} ${n[49] - 1} ${n[48] + 2} ${n[49]} L ${n[46] + 8} ${n[47]} L ${n[40] + 8} ${n[41]} Z`}
        fill={L.at(
          mix(skin, "#8c2f2a", woman ? 0.5 : 0.24),
          0.62 * light + 0.12,
        )}
        opacity={(woman ? 0.6 : 0.34) * (1 - 0.35 * old)}
      />
      {/* stín pod dolním rtem */}
      <ellipse
        cx={n[48] - 6}
        cy={n[49] + 6}
        rx={15}
        ry={5}
        fill={INK}
        opacity={0.14}
      />
      {/* vrásky přicházejí s věkem */}
      {old > 0.02 && (
        <g opacity={old}>
          {line(
            `M ${nb.x - 14} ${nb.y - 14} C ${nb.x - 26} ${nb.y + 2} ${mouth.x - 34} ${mouth.y - 2} ${mouth.x - 34} ${mouth.y + 14}`,
            0.36,
            3.2,
          )}
          {line(
            `M ${ex - 22} ${ey + 1} L ${ex - 36} ${ey - 5} M ${ex - 22} ${ey + 6} L ${ex - 37} ${ey + 7} M ${ex - 20} ${ey + 11} L ${ex - 33} ${ey + 18}`,
            0.3,
            2.6,
          )}
          {line(
            `M ${ex - 15} ${ey + 17} C ${ex - 4} ${ey + 25} ${ex + 9} ${ey + 24} ${ex + 17} ${ey + 16}`,
            0.24,
            2.8,
          )}
          {!covered &&
            line(
              "M 106 -56 C 92 -60 78 -58 66 -54 M 110 -42 C 96 -47 80 -45 68 -41",
              0.22,
              2.8,
            )}
          {line("M 58 92 C 52 108 54 122 62 134", 0.22, 3)}
        </g>
      )}
      {smile > 0.02 &&
        line(
          `M ${nb.x - 14} ${nb.y - 8} C ${nb.x - 26} ${nb.y + 2} ${mouth.x - 33} ${mouth.y - 8} ${mouth.x - 33} ${mouth.y + 2}`,
          0.26 * smile,
          3,
        )}
    </g>
  );
  const features = (
    <g>
      {/* oko */}
      <g transform={`translate(${ex} ${ey}) scale(${eyeW})`}>
        <clipPath id={`${u}eye`}>
          <path
            d={`M -15 ${2 + droop} C -7 ${lidY + droop * 0.6} 7 ${lidY} 13 1 C 6 6 -6 ${6 + droop * 0.5} -15 ${2 + droop} Z`}
          />
        </clipPath>
        <g clipPath={`url(#${u}eye)`}>
          <rect
            x={-20}
            y={-16}
            width={40}
            height={30}
            fill={L.at(
              mix("#e9dcc6", "#d3b896", 0.75 * old),
              (0.5 * light + 0.12) * (1 - 0.4 * brimShade),
            )}
          />
          <ellipse
            cx={irisX}
            cy={irisY}
            rx={6.8 + 1.4 * toViewer}
            ry={8.6}
            fill={mix("#20130c", "#4a3a30", 0.55 * old)}
          />
          {old > 0.02 && (
            <ellipse
              cx={irisX}
              cy={irisY}
              rx={3.6 + toViewer}
              ry={4.6}
              fill="#1a100b"
              opacity={old}
            />
          )}
          <circle
            cx={irisX + 2.6 - dart.x}
            cy={irisY - 3 - dart.y}
            r={2.2 - 0.5 * old}
            fill="#fff4dc"
            opacity={(0.25 + 0.7 * light) * (1 - 0.3 * old)}
          />
        </g>
        {/* kůže spuštěného víčka */}
        {open < 0.98 && !L.back && (
          <path
            d={`M -15 ${1 + droop} C -7 -13 7 -13 13 0 C 7 ${lidY} -7 ${lidY + droop * 0.6} -15 ${1 + droop} Z`}
            fill={L.at(mix(skin, "#8a4a34", 0.16), 0.66 * light + 0.1)}
            opacity={0.55 * (1 - open)}
          />
        )}
        {/* horní víčko: otevřené i zavřené je táž čára */}
        <path
          d={`M -16 ${2 - 0.6 * open + droop} C -7 ${lidY + droop * 0.6} 7 ${lidY} 14 1`}
          stroke={INK}
          strokeWidth={4.6 - 1 * old}
          fill="none"
          strokeLinecap="round"
        />
        {lashes > 0 && (
          <path
            d={`M 11 ${lerp(3, -1, open)} C 14 ${lerp(5, -2, open)} 17 ${lerp(8, -4, open)} 19 ${lerp(9, -7, open)}`}
            stroke={INK}
            strokeWidth={2.6 - 0.8 * old}
            strokeOpacity={lashes * (1 - 0.5 * old)}
            fill="none"
            strokeLinecap="round"
          />
        )}
        {/* záhyb nad okem; ve stáří těžká kůže sedá na víčko a přesahuje koutek */}
        {old > 0.02 && !L.back && (
          <path
            d={`M -21 ${3 + 3 * old} C -14 -13 4 -17 14 -9 C 6 ${lidY - 1.5} -6 ${lidY - 0.5} -21 ${3 + 3 * old} Z`}
            fill={L.at(skin, 0.58 * light + 0.08)}
            opacity={0.8 * old}
          />
        )}
        {line(
          `M ${-14 - 6 * old} ${-7 - 3 * open + 9 * old} C -5 ${-13 - 3 * open + 5 * old} 6 ${-13 - 3 * open + 3 * old} 13 ${-8 - 2 * open + old}`,
          0.22 + 0.16 * old,
          2.4,
        )}
        {/* váčky pod okem */}
        {mature > 0.02 &&
          line(
            `M -12 ${11 + 1.5 * old} C -5 ${15 + 3 * old} 5 ${15 + 2.5 * old} 11 ${10 + old}`,
            0.2 * mature,
            2.4,
          )}
      </g>
      {/* obočí */}
      <path
        d={`M ${ex - 20} ${ey - 24 + browY + 4 * worry + 2 * old} C ${ex - 6} ${ey - 35 + browY} ${ex + 10} ${ey - 35 + browY - 3 * worry} ${ex + 23} ${ey - 27 + browY - 6 * worry}`}
        stroke={mix(mix(hairColor, INK, 0.45), "#cfc8bb", greyK * 0.8)}
        strokeWidth={lerp(woman ? 5 : 8, 4.5, child) + (woman ? 0 : 2.5 * old)}
        strokeOpacity={0.85}
        fill="none"
        strokeLinecap="round"
      />
      {/* rodový rys: znaménko na lícní kosti */}
      {trait === "znamenko" && !L.back && (
        <ellipse
          cx={ex - 20}
          cy={ey + 30}
          rx={3.6}
          ry={3.3}
          fill={L.at("#4a2a1c", 0.5 * light + 0.12)}
        />
      )}
    </g>
  );
  /** koutky úst s věkem klesají, úsměv je zvedne */
  const corner = (1.2 * mature + 2.6 * old) * (1 - 0.7 * smile);
  const lips = (
    <g>
      {mature > 0.02 &&
        beard === "hladky" &&
        line(
          `M ${mouth.x - 26 - 5 * smile} ${mouth.y + corner - 6 * smile} C ${mouth.x - 31} ${mouth.y + 6 + corner} ${mouth.x - 31} ${mouth.y + 12 + 4 * old} ${mouth.x - 28} ${mouth.y + 14 + 9 * old}`,
          0.1 * mature + 0.18 * old,
          2.8,
        )}
      {/* ústa */}
      <path
        d={`M ${mouth.x} ${mouth.y} C ${mouth.x - 9} ${mouth.y + 2 + 2 * smile} ${mouth.x - 16} ${mouth.y + 2 - smile} ${mouth.x - 23 - 5 * smile} ${mouth.y + 1.5 - 8 * smile + corner}`}
        stroke={INK}
        strokeWidth={3.8}
        strokeOpacity={0.72}
        fill="none"
        strokeLinecap="round"
      />
      {mouthOpen > 0.02 && (
        <path
          d={`M ${mouth.x + 2} ${mouth.y - 2} C ${mouth.x - 8} ${mouth.y - 1} ${mouth.x - 14} ${mouth.y} ${mouth.x - 20} ${mouth.y + 1} C ${mouth.x - 14} ${mouth.y + 4 + 9 * mouthOpen} ${mouth.x - 8} ${mouth.y + 4 + 10 * mouthOpen} ${mouth.x} ${mouth.y + 2 + 7 * mouthOpen} Z`}
          fill="#1a0d0a"
        />
      )}
    </g>
  );
  const ear = (
    <g>
      <path
        d="M -24 26 C -20 4 12 6 11 32 C 10 52 -2 70 -12 64 C -20 60 -20 48 -22 40 Z"
        fill={L.at(skin, 0.34 * light + ambient * 0.42)}
      />
      {line("M -15 28 C -10 14 5 16 4 33 C 3 46 -6 52 -9 48", 0.38, 3.2)}
      {rim("M -6 11 C 8 12 13 22 10 38 C 8 48 3 56 -2 62", 0.4, 3)}
    </g>
  );

  /* ------------------------------ šátek, čepec, závoj (obepínají i krk) */
  const wrap = () => {
    const f = `url(#${u}hat)`;
    if (headwear === "satek")
      return (
        <g>
          <path
            d="M -60 118 C -150 90 -154 -62 -92 -120 C -36 -166 66 -162 106 -104 C 114 -92 116 -80 112 -72 C 88 -66 66 -48 54 -20 C 42 14 44 62 60 98 C 68 118 62 138 46 150 C 16 152 -30 140 -60 118 Z"
            fill={f}
          />
          <path
            d="M 112 -72 C 88 -66 66 -48 54 -20 C 42 14 44 62 60 98 C 66 114 64 130 54 142"
            stroke={L.at(mix(hatC, "#ffffff", 0.55), 0.7 * light + 0.15)}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
          {/* drobný tištěný puntík */}
          {Array.from({ length: 24 }).map((_, i) => {
            const r = Math.floor(i / 6);
            const q = (i % 6) / 5;
            const a = -2.9 + q * 2.35 + (r % 2) * 0.2;
            const R = 126 - r * 25;
            const px = -8 + Math.cos(a) * R * 0.86;
            const py = -18 + Math.sin(a) * R * 0.96;
            return px > 60 && py > -84 ? null : (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={3.4}
                fill={L.at(
                  "#f0e2c4",
                  0.2 + 0.7 * light * clamp01((px + 130) / 240),
                )}
                opacity={0.7}
              />
            );
          })}
          {line("M 40 -10 C 0 20 -50 40 -96 40", 0.22, 4)}
          {line("M 46 60 C 10 76 -40 92 -84 82", 0.22, 4)}
          {line("M 56 110 C 20 118 -20 118 -50 112", 0.2, 4)}
          {rim(
            tail([-92, -120, -36, -166, 66, -162, 106, -104], 0.55),
            0.65,
            4.5,
          )}
        </g>
      );
    if (headwear === "cepec")
      return (
        <g>
          <path
            d="M -62 104 C -150 84 -164 -60 -104 -128 C -48 -176 52 -168 92 -116 C 98 -106 96 -96 88 -88 C 60 -72 42 -44 36 -8 C 32 24 30 54 22 80 C 0 100 -34 110 -62 104 Z"
            fill={f}
          />
          {/* nabíraný okraj kolem tváře */}
          {(() => {
            const at = (q: number, out: number) => {
              const b = (p: number[]) =>
                (1 - q) ** 3 * p[0] +
                3 * (1 - q) ** 2 * q * p[1] +
                3 * (1 - q) * q * q * p[2] +
                q ** 3 * p[3];
              const wave =
                out *
                (24 + 3 * Math.cos(q * Math.PI * 22)) *
                Math.min(1, 0.35 + q * 5);
              return {
                x: b([90, 52, 24, 16]) + wave * lerp(0.75, 1, q),
                y: b([-108, -76, 0, 90]) + wave * lerp(0.5, -0.05, q),
              };
            };
            const Q = Array.from({ length: 221 }, (_, i) => i / 220);
            return (
              <>
                <path
                  d={`M ${poly(Q.map((q) => at(q, 1)))} L ${poly([...Q].reverse().map((q) => at(q, 0)))} Z`}
                  fill={L.at(mix(hatC, "#ffffff", 0.4), 0.66 * light + 0.14)}
                />
                {Array.from({ length: 11 }).map((_, i) => {
                  const a = at((i * 2 + 1) / 22, 0);
                  const b = at((i * 2 + 1) / 22, 0.95);
                  return line(`M ${a.x} ${a.y} L ${b.x} ${b.y}`, 0.26, 2.6);
                })}
              </>
            );
          })()}
          <path
            d="M 92 -110 C 52 -76 24 0 16 90"
            stroke={L.at(
              acc === "#e4d9c2" ? "#7a3a38" : acc,
              0.55 * light + 0.15,
            )}
            strokeWidth={6}
            fill="none"
          />
          {line("M 20 -30 C -20 -60 -70 -60 -116 -30", 0.18, 4)}
          {line("M 20 20 C -20 4 -70 10 -114 34", 0.18, 4)}
          {line("M 50 -90 C 10 -120 -50 -120 -100 -90", 0.18, 4)}
          {rim(tail([-104, -128, -48, -176, 52, -168, 92, -116], 0.6), 0.6, 4)}
        </g>
      );
    if (headwear === "zavoj")
      return (
        <g>
          {Array.from({ length: 17 }).map((_, i) => {
            const q = i / 16;
            const px = lerp(100, -84, q);
            const py = -100 - Math.sin(q * Math.PI) * 52 + q * 14;
            return (
              <g
                key={i}
                transform={`translate(${px} ${py}) rotate(${lerp(60, -60, q) + (i % 2 ? 34 : -34)})`}
              >
                <path
                  d="M 0 6 C -9 -4 -6 -16 0 -22 C 6 -16 9 -4 0 6 Z"
                  fill={L.at(
                    i % 2 ? "#5d7148" : "#48603e",
                    0.7 * light * lerp(1, 0.4, q) + 0.2,
                  )}
                />
              </g>
            );
          })}
          {[0.05, 0.24, 0.43, 0.62, 0.8].map((q) => {
            const px = lerp(100, -84, q);
            const py = -104 - Math.sin(q * Math.PI) * 54 + q * 14;
            return (
              <g
                key={q}
                fill={L.at("#fff7ea", 0.7 * light * lerp(1, 0.5, q) + 0.25)}
              >
                {[0, 1, 2, 3, 4].map((k) => (
                  <circle
                    key={k}
                    cx={px + Math.cos(k * 1.257) * 6}
                    cy={py + Math.sin(k * 1.257) * 6}
                    r={5}
                  />
                ))}
                <circle cx={px} cy={py} r={3} fill="#c9a45c" />
              </g>
            );
          })}
        </g>
      );
    return null;
  };
  const wrapBack = () => {
    // cípy šátku a závoj visí na zádech – v souřadnicích těla, jdou za hlavou
    const p = place(-96, 60);
    const k = place(44, 140);
    if (headwear === "satek")
      return (
        <path
          d={`M ${p.x - 16} ${p.y - 40} C ${p.x - 40} ${p.y + 40} -150 210 -176 276 C -120 268 -30 244 20 206 L ${k.x} ${k.y + 4} L ${p.x + 90} ${p.y} Z`}
          fill={`url(#${u}hat)`}
        />
      );
    return null;
  };
  const veil = () => {
    const p = place(-20, -140);
    const q = place(-120, 0);
    return (
      <g>
        <path
          d={`M ${p.x + 40} ${p.y + 6} C ${p.x - 40} ${p.y - 16} ${q.x - 14} ${q.y - 100} ${q.x - 24} ${q.y} C ${q.x - 40} ${q.y + 130} -230 300 -276 620 C -290 800 -300 1000 -300 1120 L -40 1120 C -60 800 -40 460 -50 300 C -40 160 ${p.x - 30} ${p.y + 180} ${p.x + 40} ${p.y + 6} Z`}
          fill={`url(#${u}veil)`}
        />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M ${p.x + 10 - i * 14} ${p.y + 10 + i * 10} C ${q.x + 40 - i * 14} ${q.y + 40} ${-120 - i * 34} 320 ${-110 - i * 48} 1120`}
            stroke={L.at("#fffaf0", 0.6 * light + 0.25)}
            strokeWidth={4}
            strokeOpacity={0.4}
            fill="none"
          />
        ))}
      </g>
    );
  };
  const knot = () => {
    if (headwear !== "satek") return null;
    const p = place(48, 146);
    return (
      <g transform={`translate(${p.x} ${p.y})`}>
        <path
          d="M -4 6 C -34 30 -48 62 -44 92 C -22 84 0 50 8 14 Z M 4 6 C 20 34 34 60 60 80 C 58 48 38 16 14 2 Z"
          fill={`url(#${u}hat)`}
          transform="translate(0 0)"
        />
        {line(
          "M 2 16 C -10 40 -26 60 -34 78 M 14 14 C 24 34 36 50 48 62",
          0.3,
          3,
        )}
        <ellipse rx={18} ry={14} fill={L.at(hatC, 0.6 * light + 0.12)} />
        {line("M -10 -6 C -2 2 -2 6 -8 10", 0.35, 3)}
      </g>
    );
  };

  /* ------------------------------ oděv */
  const T = woman ? TORSO_F : TORSO_M;
  const A = woman ? ARM_F : ARM_M;
  const C = `url(#${u}cloth)`;
  const X = `url(#${u}acc)`;
  const cw = clothing;
  const uniform = cw.startsWith("uniforma");
  const gold = L.at("#c9a45c", 0.7 * light + 0.15);
  const button = (bx: number, by: number, r = 7, c = gold) => (
    <g key={`${bx}-${by}`}>
      <circle cx={bx + 1.5} cy={by + 2} r={r} fill={INK} opacity={0.4} />
      <circle cx={bx} cy={by} r={r} fill={c} />
    </g>
  );
  const front = woman
    ? "M 30 186 C 88 232 136 336 138 440 C 136 510 108 580 112 640"
    : "M 34 184 C 104 216 152 276 164 380 C 174 480 178 600 179 760";
  const standCollar = (fill: string, h = 0) => (
    <>
      <path
        d={`M -108 ${160 - h} C -64 ${196 - h} 0 ${208 - h} 44 ${186 - h} L 58 220 C 0 250 -84 234 -124 190 Z`}
        fill={fill}
      />
      {line(
        `M -108 ${160 - h} C -64 ${196 - h} 0 ${208 - h} 44 ${186 - h}`,
        0.35,
        3,
      )}
      {rim(
        `M 20 ${196 - h} C 30 ${194 - h} 38 ${190 - h} 44 ${186 - h} L 58 220`,
        0.7,
        4,
      )}
    </>
  );
  const under = () => (
    <>
      <path d={T} fill={C} />
      {/* předek vesty, zástěry, košile pod kabátem */}
      {(cw === "vesta" || cw === "zivotek") && (
        <>
          <g clipPath={`url(#${u}tc)`}>
            <path
              d={
                woman
                  ? "M -140 176 L -126 214 C -70 268 -6 288 160 280 L 240 1130 L -320 1130 L -320 200 Z"
                  : "M -130 186 L -20 206 L 34 204 C 64 238 112 292 190 372 L 260 1130 L -320 1130 L -320 180 Z"
              }
              fill={X}
            />
          </g>
          {cw === "vesta" && (
            <>
              {line("M 34 204 C 64 238 112 292 158 344", 0.4, 4)}
              {line("M 120 304 C 134 420 134 860 130 1120", 0.35, 4)}
              {[392, 462, 532, 602, 672, 742].map((by) => button(147, by, 7))}
            </>
          )}
          {cw === "zivotek" && (
            <>
              {/* šněrování živůtku */}
              {[350, 384, 418, 452, 486, 520].map((by, i) => (
                <path
                  key={by}
                  d={`M ${80 + i * 2} ${by} L ${128 - Math.abs(i - 2) * 4} ${by + 26} M ${82 + i * 2} ${by + 28} L ${128 - Math.abs(i - 2) * 4} ${by + 2}`}
                  stroke={L.at("#e8d9b8", 0.6 * light + 0.15)}
                  strokeWidth={3.4}
                />
              ))}
            </>
          )}
        </>
      )}
      {cw === "zastera" && (
        <>
          <path
            d="M 20 320 C 70 320 122 328 158 342 C 174 460 182 800 200 1120 L -60 1120 L -40 480 Z"
            fill={X}
          />
          {line("M 20 320 C 70 320 122 328 158 342", 0.4, 4)}
          {line("M 26 334 C 72 334 122 342 158 354", 0.25, 3)}
        </>
      )}
      {(cw === "kabat" || cw === "frak18" || cw === "uniforma-povalecna") && (
        <>
          <path
            d="M 6 208 L 52 190 C 92 212 130 256 146 320 L 122 470 C 92 380 50 280 6 208 Z"
            fill={
              cw === "uniforma-povalecna"
                ? L.at("#8f8768", 0.6 * light + 0.15)
                : L.at(
                    accent ?? (cw === "kabat" ? "#d9ccb0" : c2),
                    0.72 * light + 0.12,
                  )
            }
          />
          {cw === "kabat" && (
            <path
              d="M 44 214 L 62 206 L 78 224 C 104 280 124 350 132 440 L 118 452 C 100 372 76 290 48 236 Z"
              fill={L.at("#3a2a2c", 0.5 * light + 0.12)}
            />
          )}
          {cw === "uniforma-povalecna" && (
            <path
              d="M 44 214 L 62 206 L 78 224 C 104 280 124 350 132 440 L 118 452 C 100 372 76 290 48 236 Z"
              fill={L.at("#4b4632", 0.5 * light + 0.1)}
            />
          )}
          {cw === "frak18" && (
            <path
              d="M 24 204 C 52 214 70 232 82 262 C 96 292 118 312 116 352 C 104 380 118 396 110 430 C 88 400 74 330 44 270 C 30 244 22 224 24 204 Z"
              fill={L.at("#f3ecdc", 0.75 * light + 0.15)}
            />
          )}
        </>
      )}
      {cw === "svatebni" &&
        [0, 1, 2, 3, 4, 5].map((i) =>
          button(
            58 + i * 16 - i * i * 0.9,
            232 + i * 34,
            4.5,
            L.at("#fffdf6", 0.8 * light + 0.2),
          ),
        )}
      {rim(front, 0.55, 4.5)}
    </>
  );
  const over = () => (
    <>
      {arm && (
        <>
          <path
            d={A}
            fill={
              cw === "vesta" || cw === "zivotek" || cw === "zastera"
                ? `url(#${u}sleeve)`
                : `url(#${u}arm)`
            }
          />
          {line(
            woman
              ? "M -58 228 C 0 228 40 268 50 346 C 60 470 58 720 54 1120"
              : "M -40 223 C 20 226 64 268 76 356 C 88 470 92 720 86 1120",
            0.34,
            4,
          )}
          {line(
            woman
              ? "M -162 346 C -178 440 -176 700 -168 1120"
              : "M -186 346 C -204 440 -204 700 -196 1120",
            0.3,
            4,
          )}
          {line(
            "M 30 330 C 10 350 -6 360 -30 364 M 56 470 C 30 486 4 492 -26 490 M -150 430 C -130 452 -110 462 -84 466",
            0.2,
            4.5,
          )}
        </>
      )}
      {cw === "halena" && (
        <>
          <path
            d="M -112 172 C -64 206 0 216 46 190 L 66 222 C 8 252 -90 240 -132 200 Z"
            fill={`url(#${u}sleeve)`}
          />
          {line("M -116 190 C -64 224 6 232 56 208", 0.35, 3.5)}
          {[-84, -52, -20, 12, 38].map((q) =>
            line(
              `M ${q} ${222 + (q + 84) * 0.02} C ${q - 4} 244 ${q - 12} 262 ${q - 16} 284`,
              0.2,
              3.5,
            ),
          )}
          {line(
            "M 56 214 C 74 244 80 270 78 300 M 56 214 C 86 236 104 262 108 290",
            0.8,
            3.6,
            L.at("#e9dcc0", 0.6 * light + 0.1),
          )}
          {line("M 62 224 C 86 262 100 300 106 350", 0.4, 4)}
          {rim("M 24 200 C 34 198 40 194 46 190 L 64 222", 0.7, 4)}
        </>
      )}
      {cw === "zastera" && (
        <>
          {line("M -34 212 C 14 240 54 282 82 334", 0.35, 31)}
          {line(
            "M -34 210 C 14 238 54 280 82 334",
            1,
            25,
            L.at(acc, 0.5 * light + 0.14),
          )}
          {button(78, 324, 6)}
        </>
      )}
      {(cw === "vesta" || cw === "zastera") && (
        <>
          {standCollar(`url(#${u}sleeve)`)}
          {cw === "vesta" && neckerchief !== "nic" && (
            <path
              d="M -112 188 C -64 226 6 236 56 208 C 74 220 82 240 76 254 C 92 280 98 312 92 340 C 74 316 60 288 50 260 C 0 258 -90 242 -126 206 Z"
              fill={L.at(neckerchief, 0.62 * light + 0.12)}
            />
          )}
          {cw === "zastera" && line("M 56 214 C 70 244 78 276 80 318", 0.4, 4)}
        </>
      )}
      {(cw === "kabat" ||
        cw === "uniforma-povalecna" ||
        cw === "pracovni" ||
        cw === "frak18") && (
        <>
          {/* košile u krku */}
          {cw !== "pracovni" &&
            cw !== "frak18" &&
            standCollar(
              cw === "kabat"
                ? L.at("#e6dbc3", 0.66 * light + 0.16)
                : L.at("#8f8768", 0.6 * light + 0.15),
              4,
            )}
          {cw === "frak18" && (
            <path
              d="M -106 152 C -60 188 0 200 46 176 L 60 212 C 4 246 -84 232 -122 188 Z"
              fill={L.at("#f3ecdc", 0.7 * light + 0.16)}
            />
          )}
          {/* límec kabátu a klopa */}
          <path
            d={
              cw === "pracovni"
                ? "M -112 168 C -64 206 -4 218 40 194 C 56 212 66 240 62 262 C 20 268 -86 256 -134 214 Z"
                : "M -116 176 C -72 214 -22 226 8 214 C 44 262 84 330 112 420 C 124 460 130 500 132 540 L 84 440 L 90 402 L 46 392 C 28 330 -40 262 -132 216 Z"
            }
            fill={`url(#${u}lapel)`}
          />
          {line(
            cw === "pracovni"
              ? "M -134 214 C -86 256 20 268 62 262 M 62 262 C 84 330 92 520 92 1120"
              : "M -132 216 C -40 262 28 330 46 392 L 90 402 L 84 440 L 132 540 C 140 700 142 900 140 1120",
            0.42,
            4,
          )}
          {rim(
            cw === "pracovni"
              ? "M 40 194 C 56 212 66 240 62 262"
              : "M 8 214 C 44 262 84 330 112 420 C 124 460 130 500 132 540",
            0.55,
            4,
          )}
          {cw === "kabat" &&
            [610, 700, 790].map((by) =>
              button(147, by, 8, L.at("#1f1815", 0.4 * light + 0.2)),
            )}
          {cw === "frak18" &&
            [520, 580, 640, 700, 760].map((by) => button(145, by, 9))}
          {cw === "pracovni" && (
            <>
              {[360, 450, 540, 630].map((by) =>
                button(112, by, 7, L.at("#3a342c", 0.5 * light + 0.2)),
              )}
            </>
          )}
          {cw === "uniforma-povalecna" && (
            <>
              <path
                d="M 6 236 L 38 246 L 58 292 L 22 276 Z"
                fill={L.at(acc, 0.6 * light + 0.15)}
              />
              {button(26, 258, 5)}
              {[600, 690, 780].map((by) => button(148, by, 8))}
            </>
          )}
        </>
      )}
      {(cw === "uniforma-ru" ||
        cw === "uniforma-legie" ||
        cw === "uniforma-sluzebni") && (
        <>
          {standCollar(`url(#${u}lapel)`, 8)}
          {/* výložka na límci */}
          <path
            d="M 6 200 C 22 196 34 190 42 182 L 55 216 C 40 226 26 230 12 231 Z"
            fill={L.at(acc, 0.66 * light + 0.14)}
          />
          {button(30, 210, 5, L.at("#e8dcc0", 0.7 * light + 0.2))}
          {line(
            "M 58 220 C 104 262 128 340 136 420 C 146 560 148 860 146 1120",
            0.42,
            4,
          )}
          {cw !== "uniforma-legie"
            ? [262, 334, 412, 494, 578, 664].map((by) =>
                button(by < 300 ? 104 : by < 400 ? 132 : 148, by, 7),
              )
            : [250, 310, 376].map((by, i) => button([78, 104, 120][i], by, 6))}
        </>
      )}
      {uniform && (
        // nárameník a popruh
        <>
          <path
            d="M -126 210 C -86 214 -30 226 16 246 L 4 274 C -40 254 -96 242 -138 240 Z"
            fill={`url(#${u}lapel)`}
            stroke={INK}
            strokeOpacity={0.4}
            strokeWidth={3}
          />
          {button(-108, 226, 5)}
        </>
      )}
      {cw === "saty" && (
        <>
          <path
            d="M -100 166 C -58 198 -2 208 38 186 C 58 196 70 220 66 246 C 44 258 22 250 10 236 C -34 244 -96 232 -126 200 Z"
            fill={X}
          />
          {line(
            "M -126 200 C -96 232 -34 244 10 236 C 22 250 44 258 66 246",
            0.3,
            3.5,
          )}
          {[0, 1, 2, 3, 4].map((i) =>
            button(
              74 + i * 15 - i * i * 1.4,
              276 + i * 38,
              5,
              L.at("#d9ccb0", 0.6 * light + 0.15),
            ),
          )}
          {rim("M 38 186 C 58 196 70 220 66 246", 0.7, 4)}
        </>
      )}
      {cw === "zivotek" && (
        <>
          <path
            clipPath={`url(#${u}tc)`}
            d="M -100 176 C -58 206 -2 214 36 194 C 62 214 84 244 90 284 C 30 304 -90 296 -200 236 L -160 176 Z"
            fill={`url(#${u}sleeve)`}
          />
          {[-70, -40, -10, 18, 44].map((q) =>
            line(
              `M ${q} ${212 - Math.abs(q) * 0.05} C ${q + 6} 236 ${q + 10} 256 ${q + 12} 276`,
              0.2,
              3.5,
            ),
          )}
          {line("M -102 184 C -58 214 -2 222 40 202", 0.35, 3.5)}
          {rim("M 36 194 C 62 214 84 244 90 284", 0.65, 4)}
          {brooch && (
            <circle
              cx={48}
              cy={226}
              r={7}
              fill={L.at("#a63d34", 0.7 * light + 0.15)}
            />
          )}
        </>
      )}
      {cw === "svatebni" && (
        <>
          <path
            d="M -100 142 C -60 176 -2 186 36 162 L 50 204 C 2 232 -78 222 -118 184 Z"
            fill={X}
          />
          <path
            d="M -118 184 C -78 222 2 232 50 204 C 84 232 104 264 108 300 C 30 312 -80 290 -150 224 Z"
            fill={X}
            opacity={0.7}
          />
          {/* krajkový lem */}
          {Array.from({ length: 15 }).map((_, i) => {
            const q = i / 14;
            const px = lerp(-146, 108, q);
            const py = 228 + Math.sin(q * 1.9) * 76 + q * 4;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={10}
                fill={L.at("#fffaf0", lerp(0.25, 0.8, q) * light + 0.16)}
                stroke={INK}
                strokeOpacity={0.14}
                strokeWidth={2}
              />
            );
          })}
          {line("M -114 178 C -72 212 0 222 48 198", 0.2, 3)}
          {rim(
            "M 20 172 C 28 170 32 166 36 162 L 50 204 C 84 232 104 264 108 300",
            0.7,
            4,
          )}
        </>
      )}
      {cw === "satek-pres-ramena" && (
        <>
          <path
            d="M -100 168 C -58 204 -6 216 36 192 C 80 230 126 300 142 380 C 146 440 134 490 112 530 C 20 560 -120 620 -250 700 C -258 520 -250 330 -200 256 C -170 210 -130 190 -100 168 Z"
            fill={X}
          />
          {line(
            "M -84 190 C -40 260 40 330 118 470 M -110 190 C -110 280 -150 420 -214 540 M -96 186 C -60 290 -40 360 -50 430",
            0.24,
            4.5,
          )}
          {Array.from({ length: 24 }).map((_, i) => {
            const q = i / 23;
            const px = lerp(108, -246, q);
            const py = 530 + q * 168 - Math.sin(q * 3.14) * 14;
            return line(
              `M ${px} ${py} l ${-2 + (i % 3)} 34`,
              0.9,
              4.5,
              L.at(acc, lerp(0.55, 0.1, q) * light + 0.12),
            );
          })}
          {rim(
            "M 36 192 C 80 230 126 300 142 380 C 146 440 134 490 112 530",
            0.65,
            4,
          )}
          {shawlDots && (
            <>
              <clipPath id={`${u}sd`}>
                <path d="M -100 168 C -58 204 -6 216 36 192 C 80 230 126 300 142 380 C 146 440 134 490 112 530 C 20 560 -120 620 -250 700 C -258 520 -250 330 -200 256 C -170 210 -130 190 -100 168 Z" />
              </clipPath>
              <g clipPath={`url(#${u}sd)`}>
                {Array.from({ length: 88 }).map((_, i) => {
                  const row = Math.floor(i / 8);
                  const dx = -236 + (i % 8) * 54 + (row % 2) * 27;
                  const dy = 196 + row * 46 + dx * 0.1;
                  return (
                    <circle
                      key={i}
                      cx={dx}
                      cy={dy}
                      r={6}
                      fill={L.at(
                        shawlDots,
                        lerp(0.16, 0.8, clamp01((dx + 220) / 340)) * light +
                          0.1,
                      )}
                    />
                  );
                })}
              </g>
              {/* uzel na prsou a dva volné cípy */}
              {[
                "M 96 300 C 74 340 58 392 62 446 C 84 440 100 430 112 414 C 114 372 116 336 116 304 Z",
                "M 106 300 C 124 336 150 380 176 404 C 172 420 160 432 142 438 C 118 402 100 350 94 306 Z",
              ].map((d, i) => (
                <g key={d}>
                  <path
                    d={d}
                    fill={L.at(acc, (i ? 0.62 : 0.46) * light + 0.08)}
                  />
                  {line(d, 0.35, 3.5)}
                </g>
              ))}
              {[
                [84, 366],
                [92, 408],
                [128, 366],
                [150, 410],
              ].map(([cx, cy]) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r={5.5}
                  fill={L.at(shawlDots, 0.66 * light + 0.1)}
                />
              ))}
              <path
                d="M 88 288 C 90 270 116 268 122 284 C 130 300 116 316 102 314 C 90 312 84 302 88 288 Z"
                fill={L.at(acc, 0.56 * light + 0.08)}
              />
              {line(
                "M 88 288 C 90 270 116 268 122 284 C 130 300 116 316 102 314 C 90 312 84 302 88 288 Z M 96 274 C 106 286 108 300 102 313 M 108 272 C 118 284 120 296 116 308",
                0.5,
                3.5,
              )}
              {line("M 92 284 C 96 276 104 273 112 274", 0.5 * light, 4, warm)}
            </>
          )}
        </>
      )}
      {cw === "sutana" && (
        <>
          <path
            d="M -110 160 C -64 194 0 206 44 184 L 56 216 C 0 244 -84 230 -124 188 Z"
            fill={C}
          />
          <path
            d="M 2 200 C 18 198 34 192 45 184 L 54 210 C 40 218 24 224 10 226 Z"
            fill={L.at(acc, 0.8 * light + 0.18)}
          />
          {line(
            "M 56 216 C 112 262 134 340 142 420 C 152 560 152 860 150 1120",
            0.6,
            4,
          )}
          {Array.from({ length: 12 }).map((_, i) =>
            button(
              lerp(86, 148, Math.min(1, i / 4)) + (i > 4 ? i * 0.8 : 0),
              256 + i * 44,
              5,
              L.at("#5a4f48", 0.6 * light + 0.12),
            ),
          )}
        </>
      )}
      {cw === "kozich" && (
        <>
          {/* beránčí límec */}
          {Array.from({ length: 26 }).map((_, i) => {
            const q = i / 25;
            const px = lerp(-140, 78, q) + (i % 2) * 6;
            const py = 196 + Math.sin(q * 3.1) * 40 + (i % 2) * 24 - q * 4;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={23}
                fill={L.at(
                  acc,
                  lerp(0.08, 0.72, q * q) * light + 0.12 * (1 + ambient),
                )}
              />
            );
          })}
          {Array.from({ length: 20 }).map((_, i) => {
            const q = i / 19;
            return line(
              `M ${lerp(-136, 74, q)} ${204 + Math.sin(q * 3.1) * 44} a 8 7 0 1 1 12 6`,
              0.3,
              3,
            );
          })}
          {line(
            "M 84 240 C 128 300 140 380 146 460 C 152 600 152 860 150 1120",
            0.4,
            5,
          )}
        </>
      )}
      {cw === "svetr" && (
        <>
          {standCollar(`url(#${u}lapel)`)}
          {[-92, -66, -40, -14, 12, 34].map((q) =>
            line(
              `M ${q} ${196 + 8 * Math.sin((q + 100) / 45)} l 3 26`,
              0.24,
              3.5,
            ),
          )}
        </>
      )}
    </>
  );

  const bodyT = `translate(-20 190) scale(${lerp(build, 0.74, child)} ${lerp(1, 0.86, child)}) translate(20 -190) translate(0 ${-inhale * 1.35 - (woman ? 5 : 14)})`;
  const hatNode =
    headwear !== "nic" && !["satek", "cepec", "zavoj"].includes(headwear) ? (
      <g transform={child ? `translate(0 ${10 * child})` : undefined}>
        <Hat
          type={headwear}
          c={hatC}
          L={L}
          u={u}
          badge={badge}
          mirror={facing === "vlevo"}
        />
      </g>
    ) : null;
  const isWomanHair = [
    "drdol",
    "vysoky-drdol",
    "cop",
    "copanky",
    "mikado",
  ].includes(hair);

  return (
    <g
      transform={`translate(${x} ${y}) scale(${facing === "vlevo" ? -scale : scale} ${scale})`}
      opacity={opacity}
    >
      <defs>
        <Mat
          id="skin"
          c={skin}
          L={L}
          x={L.back ? [40, -96] : [142, -40]}
          y={[20, 60]}
          k={1}
        />
        {L.back ? (
          <Mat id="neck" c={skin} L={L} x={[70, -70]} y={[210, 170]} k={0.62} />
        ) : (
          // krk pokračuje v barvě tváře: vepředu jako čelist, k týlu měkce do stínu, nikdy do černa
          <linearGradient
            id={`${u}neck`}
            gradientUnits="userSpaceOnUse"
            x1="44"
            y1="180"
            x2="-104"
            y2="160"
          >
            {[0.54, 0.47, 0.37, 0.28, 0.21].map((v, i) => (
              <stop
                key={i}
                offset={`${i * 25}%`}
                stopColor={L.at(skin, v * light + ambient * 0.2)}
              />
            ))}
          </linearGradient>
        )}
        <Mat id="hair" c={hc} L={L} x={[140, -110]} y={[-60, 40]} k={0.72} />
        <Mat
          id="beard"
          c={mix(hc, hairColor, 0.15)}
          L={L}
          x={[146, -20]}
          y={[90, 110]}
          k={0.66}
        />
        <Mat id="hat" c={hatC} L={L} x={[170, -120]} y={[-120, -40]} k={0.9} />
        <Mat
          id="hat2"
          c={mix(hatC, "#ffffff", 0.1)}
          L={L}
          x={[170, -120]}
          y={[-100, -40]}
          k={0.95}
        />
        <Mat
          id="cloth"
          c={cloth}
          L={L}
          x={[190, -120]}
          y={[260, 420]}
          k={0.8}
        />
        <Mat id="arm" c={cloth} L={L} x={[110, -150]} y={[240, 380]} k={0.56} />
        <Mat
          id="sleeve"
          c={cloth}
          L={L}
          x={[110, -150]}
          y={[210, 330]}
          k={0.66}
        />
        <Mat
          id="lapel"
          c={mix(cloth, "#ffffff", 0.07)}
          L={L}
          x={[130, -140]}
          y={[200, 330]}
          k={0.76}
        />
        <Mat id="acc" c={acc} L={L} x={[190, -150]} y={[240, 400]} k={0.78} />
        <linearGradient
          id={`${u}veil`}
          gradientUnits="userSpaceOnUse"
          x1="-170"
          y1="0"
          x2="-44"
          y2="16"
        >
          <stop
            offset="0%"
            stopColor={L.at("#f3ecdf", 0.55 * light + 0.2)}
            stopOpacity={0.5}
          />
          <stop
            offset="60%"
            stopColor={L.at("#f3ecdf", 0.55 * light + 0.2)}
            stopOpacity={0.34}
          />
          <stop
            offset="100%"
            stopColor={L.at("#f3ecdf", 0.55 * light + 0.2)}
            stopOpacity={0.08}
          />
        </linearGradient>
        <radialGradient id={`${u}cheek`}>
          <stop
            offset="0%"
            stopColor={mix(warm, skin, 0.35)}
            stopOpacity={0.34 * light}
          />
          <stop offset="100%" stopColor={skin} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${u}socket`}>
          <stop offset="0%" stopColor="#3a1f14" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#3a1f14" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${u}hollow`}>
          <stop offset="0%" stopColor="#1c100b" stopOpacity={0.3} />
          <stop offset="50%" stopColor="#1c100b" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#1c100b" stopOpacity={0} />
        </radialGradient>
        <linearGradient
          id={`${u}brim`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-60"
          x2="10"
          y2="34"
        >
          <stop offset="0%" stopColor="#120a07" stopOpacity={0.85} />
          <stop offset="55%" stopColor="#120a07" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#120a07" stopOpacity={0} />
        </linearGradient>
        {/* stín čelisti: klín kolmo pod čelistí, ke klíční kosti zmizí */}
        <linearGradient
          id={`${u}jawshade`}
          gradientUnits="userSpaceOnUse"
          x1={jawAt.x}
          y1={jawAt.y}
          x2={jawAt.x - 34}
          y2={jawAt.y + 92}
        >
          <stop offset="0%" stopColor="#1d0d07" stopOpacity={0.35} />
          <stop offset="38%" stopColor="#1d0d07" stopOpacity={0.24} />
          <stop offset="100%" stopColor="#1d0d07" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${u}tc`}>
          <path d={T} />
        </clipPath>
        <clipPath id={`${u}hc`}>
          <path d={headPath} />
        </clipPath>
        {fade && (
          <>
            <linearGradient
              id={`${u}fg`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={fade[0]}
              x2="0"
              y2={fade[1]}
            >
              <stop offset="0%" stopColor="#fff" />
              <stop offset="100%" stopColor="#000" />
            </linearGradient>
            <mask
              id={`${u}fm`}
              maskUnits="userSpaceOnUse"
              x={-700}
              y={-500}
              width={1400}
              height={1700}
            >
              <rect
                x={-700}
                y={-500}
                width={1400}
                height={1700}
                fill={`url(#${u}fg)`}
              />
            </mask>
          </>
        )}
      </defs>
      <g mask={fade ? `url(#${u}fm)` : undefined}>
        {/* krk */}
        <g>
          <path d={neckPath} fill={`url(#${u}neck)`} />
          <path d={neckPath} fill={`url(#${u}jawshade)`} />
          {neckShade > 0 && (
            <>
              <path d={neckPath} fill={`url(#${u}hair)`} opacity={neckShade} />
              <path d={neckPath} fill={INK} opacity={0.35 * neckShade} />
            </>
          )}
          {!woman &&
            grown > 0 &&
            line(
              `M ${throat.x - 60} ${throat.y + 10} C ${throat.x - 40} ${throat.y + 44} -4 190 10 214`,
              0.13 * grown,
              4,
            )}
          {old > 0.05 &&
            line(
              `M ${throat.x - 16} ${throat.y + 8} C ${throat.x - 26} ${throat.y + 34} ${throat.x - 22} 186 ${throat.x - 12} 206`,
              0.3 * old,
              3.4,
            )}
          {rim(throatLine, 0.5 * (1 - neckShade), 4)}
        </g>
        {body && <g transform={bodyT}>{under()}</g>}
        {body && <g transform={bodyT}>{over()}</g>}
        {body && L.back && (
          <g transform={bodyT}>
            {line(
              woman
                ? "M -88 170 C -132 200 -188 230 -206 316 C -220 420 -206 560 -214 700"
                : "M -96 168 C -150 196 -216 222 -240 316 C -256 400 -264 540 -268 760",
              0.8 * light,
              5,
              warm,
            )}
          </g>
        )}
        <g
          transform={`translate(${hx} ${hy}) rotate(${chin} -30 150) scale(${headScale})`}
        >
          {onHead(hairBack())}
        </g>
        {wrapBack()}
        <g
          transform={`translate(${hx} ${hy}) rotate(${chin} -30 150) scale(${headScale})`}
        >
          {turned ? (
            turned.face(u, L, headBase)
          ) : (
            <>
              {face}
              {lips}
              {beardNode()}
              {features}
            </>
          )}
          {glasses && (
            <g>
              {/* brýle bez obrouček: stranice k uchu, sklo z profilu, odlesk */}
              <path
                d={`M ${ex + 15} ${ey - 15} C ${ex - 20} ${ey - 19} ${ex - 62} ${ey - 12} ${ex - 92} ${ey + 6}`}
                stroke={L.at("#b59d68", 0.5 * light + 0.2)}
                strokeWidth={2.4}
                fill="none"
                strokeLinecap="round"
              />
              <ellipse
                cx={ex + 17}
                cy={ey + 4}
                rx={10.5}
                ry={20}
                transform={`rotate(-5 ${ex + 17} ${ey + 4})`}
                fill="#f6f2e2"
                fillOpacity={0.13 + 0.12 * light}
                stroke={L.at("#f3ecd4", 0.6 * light + 0.3)}
                strokeWidth={2.6}
              />
              <path
                d={`M ${ex + 13} ${ey - 9} L ${ex + 21} ${ey + 5}`}
                stroke="#fffdf2"
                strokeWidth={3.4}
                strokeOpacity={0.35 + 0.5 * light}
                strokeLinecap="round"
              />
            </g>
          )}
          {isWomanHair &&
            headwear !== "satek" &&
            headwear !== "cepec" &&
            hair !== "mikado" &&
            ear}
          {hair !== "zadne" && onHead(isWomanHair ? womanHair() : manHair())}
          {!isWomanHair &&
            headwear !== "satek" &&
            headwear !== "cepec" &&
            onHead(ear)}
          {turned
            ? turned.rim(u, L, headBase)
            : rim(profile, L.back ? 0 : 1, 4.6)}
          {L.back &&
            !["satek", "cepec"].includes(headwear) &&
            line(
              `M ${poly(skull(covered ? 0.12 : 1.64, covered ? 4 : 11).slice(hair === "drdol" ? 24 : 6, covered ? 91 : 72))}`,
              0.8 * light,
              5,
              warm,
            )}
          {hatNode}
          {L.back &&
            !covered &&
            hair === "drdol" &&
            line(
              "M -78 4 C -104 -12 -142 0 -155 30 C -164 58 -142 82 -114 84",
              0.8 * light,
              5,
              warm,
            )}
          {wrap()}
        </g>
        {headwear === "zavoj" && veil()}
        {(hair === "cop" || hair === "copanky") && (
          <g transform={`translate(${hx} ${hy})`}>
            {hair === "cop"
              ? braid(place(-80, 92).x, place(-80, 92).y, 7, 40)
              : braid(place(-44, 84).x, place(-44, 84).y, 5, 32)}
          </g>
        )}
        {knot()}
      </g>
    </g>
  );
};
/* ------------------------------------------------------------------ pohled zezadu */

const BACK_HEAD = [
  // přímo zezadu
  N(
    "-58 118 -98 90 -108 30 -106 -20 -106 -108 -60 -148 0 -148 60 -148 106 -108 106 -30 106 -10 106 6 104 26 102 70 84 98 58 118 30 132 -30 132 -58 118",
  ),
  // ze tří čtvrtin zezadu: vpravo vystoupí líc a brada, nos zůstává skrytý
  N(
    "-66 108 -112 78 -126 20 -120 -34 -112 -112 -56 -148 2 -148 62 -146 104 -112 108 -52 106 -34 101 -18 109 6 118 42 106 100 76 128 50 136 0 116 -66 108",
  ),
];
const BACK_HAIR = [
  N(
    "105 -20 104 -8 103 4 102 12 100 16 98 18 94 22 92 30 92 40 92 56 88 70 74 88 50 110 -50 110 -72 88 -84 70 -98 40 -106 0",
  ),
  N(
    "94 -50 82 -30 76 0 74 14 68 24 60 26 40 -4 14 6 20 36 24 58 34 68 28 86 8 108 -40 116 -72 108 -96 90 -112 50 -121 0",
  ),
];

export type BackHair =
  | "stuha"
  | "kratke"
  | "mikado"
  | "dlouhe"
  | "drdol"
  | "cop"
  | "chlapecke";
export type BackProps = Omit<
  PersonProps,
  | "hair"
  | "eyes"
  | "blink"
  | "gaze"
  | "toViewer"
  | "smile"
  | "brow"
  | "mouthOpen"
  | "beard"
  | "chin"
> & {
  /** 0 = přímo zezadu, 1 = ze tří čtvrtin zezadu (vidět líc a ucho na straně `facing`) */
  turn?: number;
  hair?: BackHair;
  /** náklon hlavy do strany ve stupních */
  tilt?: number;
  /** 0–1 hlava skloněná dopředu (k práci, ke knize) */
  bow?: number;
  /** cop s mašlí i pod kloboukem (hair="stuha") */
  tail?: boolean;
  /** klobouk s promáčknutou korunou jako z profilu */
  dent?: boolean;
};

/** Hlava a ramena zezadu – pro záběry přes rameno a pro žijící osoby. Počátek a velikost hlavy jako u `Person`. */
export const BackView: React.FC<BackProps> = ({
  x,
  y,
  scale = 1,
  facing = "vpravo",
  turn = 0.6,
  tilt = 0,
  bow = 0,
  light = 1,
  ambient = 0.35,
  warm = "#ffd9a0",
  breath = 1,
  seed = "z",
  fade = [640, 900],
  opacity = 1,
  sex = "muz",
  age = 0.3,
  child = 0,
  tone = "#c4946c",
  hair = sex === "zena" ? "mikado" : "kratke",
  hairColor = "#3a271b",
  grey,
  headwear = "nic",
  headwearColor,
  clothing = "svetr",
  clothColor,
  accent,
  build = 1,
  tail: tailed = false,
  dent = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = `z${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const woman = sex === "zena";
  const t = frame / fps + random(`${seed}t`) * 9;
  const inhale = Math.sin((t * Math.PI * 2) / 4.3) * breath;
  const L = lighting(light, ambient, warm, u, false);
  const h = blend(BACK_HEAD[0], BACK_HEAD[1], turn);
  const inn = blend(BACK_HAIR[0], BACK_HAIR[1], turn);
  const greyK = grey ?? step(0.5, 0.95, age) * (1 - child);
  const hc = mix(hairColor, "#d6cfc2", greyK * 0.92);
  const [c1, c2] = DEFAULT_CLOTH[clothing];
  const cloth = clothColor ?? c1;
  const acc = accent ?? c2;
  const hatC = headwearColor ?? HAT_COLOR[headwear];
  const covered = headwear !== "nic" && headwear !== "zavoj";
  const line = (d: string, o: number, w: number, c = INK) => (
    <path
      d={d}
      stroke={c}
      strokeWidth={w}
      strokeOpacity={o}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  const rim = (d: string, o: number, w = 4.5) => line(d, o * light, w, warm);
  const H = `url(#${u}hair)`;
  const HT = `url(#${u}hat)`;
  const headPath = `M ${h[0]} ${h[1]} ${curves(h, 2, h.length)} Z`;
  // účes přesahuje lebku: týž obrys zvětšený kolem středu
  const g = h.map((v, i) =>
    i % 2 ? (v + 20) * (covered ? 1.0 : 1.05) - 20 : v * (covered ? 1.0 : 1.05),
  );
  const top = `M ${g[6]} ${g[7]} ${curves(g, 8, 20)}`;
  const capPath = `${top} ${curves(inn, 0, inn.length)} L ${g[6]} ${g[7]} Z`;
  // špičky vlasů na šíji a pár vlasů nad temenem, ať účes není hladká přilba
  const backLocks = fringe(inn.slice(22, 30), [
    [0.1, 4, 9, 0.06],
    [0.32, 1, 12, 0.07],
    [0.56, -2, 11, 0.07],
    [0.8, -4, 10, 0.06],
  ]).join(" ");
  const sway = Math.sin((t * Math.PI * 2) / 5.6) * 2 * breath;
  const long = hair === "dlouhe";
  const bob = hair === "mikado" || hair === "chlapecke";
  const cx = lerp(0, -10, turn);
  const queue = (
    <g>
      <path
        d={`M ${lerp(-26, -62, turn)} 84 C ${lerp(-24, -56, turn)} 130 ${lerp(-26, -56, turn) + sway} 200 ${lerp(-6, -40, turn) + sway} 262 C ${lerp(14, -14, turn) + sway} 210 ${lerp(24, -2, turn)} 140 ${lerp(26, 2, turn)} 84 Z`}
        fill={H}
      />
      {line(
        `M ${lerp(-6, -36, turn)} 120 C ${lerp(-8, -38, turn)} 170 ${lerp(-8, -38, turn)} 210 ${lerp(-6, -38, turn) + sway} 246`,
        0.26,
        3.4,
      )}
      <path
        transform={`translate(${lerp(0, -30, turn)} 114)`}
        d="M 0 -6 C -20 -30 -48 -28 -46 -8 C -44 12 -20 14 -6 6 C -10 28 -26 40 -34 58 C -12 52 2 30 4 8 C 14 30 22 44 40 54 C 36 34 20 22 8 6 C 24 14 46 10 46 -10 C 46 -28 18 -28 0 -6 Z"
        fill={L.at("#2a2230", 0.4 * light + 0.18)}
      />
    </g>
  );
  const hatNode = () => {
    const band = L.at(
      mix(hatC, headwear === "mlynarsky" ? "#5a4a38" : "#000000", 0.55),
      0.3 * light + 0.05,
    );
    if (
      ["klobouk", "mlynarsky", "sirak", "trirohy", "cylindr"].includes(headwear)
    ) {
      const tall =
        headwear === "cylindr"
          ? -300
          : headwear === "sirak" || headwear === "trirohy"
            ? -190
            : -212;
      const w =
        headwear === "sirak" || headwear === "trirohy"
          ? 236
          : headwear === "cylindr"
            ? 164
            : 184;
      return (
        <g transform={`translate(${cx + 4} -14) rotate(${lerp(0, 3, turn)})`}>
          <path
            d={
              dent
                ? "M -122 -56 C -132 -140 -116 -196 -66 -204 C -34 -208 -18 -186 6 -186 C 32 -186 48 -210 78 -204 C 118 -194 128 -140 118 -58 Z"
                : `M -120 -56 C -128 ${tall * 0.75} -96 ${tall} -8 ${tall} C 88 ${tall} 122 ${tall * 0.75} 118 -58 Z`
            }
            fill={HT}
          />
          {dent && line("M -34 -196 C -20 -176 -10 -160 2 -132", 0.32, 6)}
          {dent && line("M 44 -196 C 32 -180 22 -164 14 -142", 0.2, 6)}
          <path
            d="M -122 -90 C -60 -68 60 -68 118 -92 L 120 -54 C 60 -34 -60 -34 -122 -52 Z"
            fill={band}
          />
          <path
            d={`M ${-w} -52 C ${-w * 0.7} -80 ${w * 0.7} -80 ${w} -52 C ${w * 0.75} -14 ${-w * 0.75} -14 ${-w} -52 Z`}
            fill={HT}
          />
          {rim(
            dent
              ? "M 74 -202 C 114 -194 126 -146 120 -92"
              : `M 40 ${tall + 4} C 90 ${tall * 0.94} 114 ${tall * 0.74} 118 -92`,
            0.55,
          )}
          {rim(
            `M ${w * 0.55} -72 C ${w * 0.8} -66 ${w} -58 ${w} -52 C ${w * 0.96} -44 ${w * 0.86} -36 ${w * 0.72} -32`,
            0.8,
          )}
          {rim(
            `M ${-w} -52 C ${-w * 0.9} -62 ${-w * 0.7} -70 ${-w * 0.5} -73`,
            0.4,
          )}
        </g>
      );
    }
    if (headwear === "satek" || headwear === "cepec")
      return (
        <g>
          <path
            d={`M ${g[6]} ${g[7] + 10} C ${g[8]} ${g[9]} ${g[10]} ${g[11] - 8} ${g[12]} ${g[13] - 8} C ${g[14]} ${g[15] - 8} ${g[16] + 6} ${g[17]} ${lerp(112, 100, turn)} ${lerp(-10, -64, turn)} C ${lerp(114, 72, turn)} 30 ${lerp(100, 66, turn)} 90 ${lerp(84, 78, turn)} 136 ${headwear === "satek" ? `C 100 190 60 260 ${-20 - 20 * turn} 330 C -90 260 -120 190 -92 130` : "C 72 146 50 142 30 138 C -10 134 -56 126 -84 104"} C -112 90 -124 50 ${g[6]} ${g[7] + 10} Z`}
            fill={HT}
          />
          {line(
            `M ${lerp(100, 60, turn)} 60 C 40 100 -40 100 -100 60 M 70 130 C 30 160 -40 160 -84 124`,
            0.2,
            4.5,
          )}
          {headwear === "satek" &&
            line(
              `M -6 150 C -16 210 -26 270 ${-20 - 20 * turn} 322`,
              0.18,
              4.5,
            )}
          {rim(
            `M ${g[12] + 26} ${g[13] - 6} C ${g[14]} ${g[15] - 4} ${g[16] + 6} ${g[17]} ${lerp(112, 100, turn)} ${lerp(-10, -64, turn)}`,
            0.7,
          )}
        </g>
      );
    if (headwear === "zavoj")
      return (
        <g>
          <path
            d={`M ${g[6] - 4} ${g[7]} C ${g[8]} ${g[9]} ${g[10]} ${g[11] - 4} ${g[12]} ${g[13] - 4} C ${g[14]} ${g[15] - 4} 100 -96 100 -40 C 110 100 170 300 200 640 L 220 1120 L -260 1120 C -250 700 -210 300 -140 120 C -126 60 -126 20 ${g[6] - 4} ${g[7]} Z`}
            fill={L.at("#f3ecdf", 0.6 * light + 0.2)}
            opacity={0.5}
          />
          {[-70, -20, 30, 76].map((q) =>
            line(
              `M ${q} -110 C ${q * 1.2} 60 ${q * 1.8} 300 ${q * 2.4} 1120`,
              0.35,
              4,
              L.at("#fffaf0", 0.6 * light + 0.3),
            ),
          )}
          {Array.from({ length: 13 }).map((_, i) => {
            const q = i / 12;
            return (
              <path
                key={i}
                transform={`translate(${lerp(-98, 98, q)} ${-104 - Math.sin(q * Math.PI) * 34}) rotate(${lerp(-60, 60, q) + (i % 2 ? 30 : -30)})`}
                d="M 0 6 C -9 -4 -6 -16 0 -22 C 6 -16 9 -4 0 6 Z"
                fill={L.at(i % 3 ? "#5d7148" : "#fff7ea", 0.6 * light + 0.2)}
              />
            );
          })}
        </g>
      );
    if (headwear === "papacha")
      return (
        <g>
          <path
            d="M -128 -44 C -146 -120 -140 -210 -90 -228 C -30 -244 40 -244 96 -226 C 142 -206 142 -120 124 -52 C 60 -28 -60 -26 -128 -44 Z"
            fill={HT}
          />
          {Array.from({ length: 80 }).map((_, i) => {
            const q = random(`zx${i}`);
            const px = lerp(-108, 112, q);
            const py = lerp(-226, -48, random(`zy${i}`));
            return line(
              `M ${px - 8} ${py} a 8 7 0 1 1 12 6`,
              i % 2 ? 0.4 : 0.5,
              3,
              i % 2
                ? INK
                : L.at(mix(hatC, "#ffffff", 0.3), q * light * 0.8 + 0.15),
            );
          })}
          {rim("M 96 -226 C 142 -206 142 -120 124 -52", 0.45)}
        </g>
      );
    if (headwear === "lodicka")
      return (
        <g transform={`translate(${cx} 0)`}>
          <path
            d={`M -106 -84 C -96 -150 -40 -196 ${lerp(0, 16, turn)} -204 C 60 -190 104 -150 116 -96 Z`}
            fill={HT}
          />
          <path
            d="M -112 -96 C -50 -124 60 -128 120 -108 L 114 -66 C 50 -84 -50 -80 -108 -56 Z"
            fill={`url(#${u}hat2)`}
          />
          {line("M -112 -96 C -50 -124 60 -128 120 -108", 0.7, 4)}
          {rim(
            `M ${lerp(0, 16, turn)} -204 C 60 -190 104 -150 120 -108 L 114 -68`,
            0.8,
          )}
        </g>
      );
    // čepice se štítkem zezadu: lem a dýnko, štítek není vidět
    return (
      <g transform={`translate(${cx} -4)`}>
        <path
          d={
            headwear === "bekovka"
              ? "M -120 -56 C -152 -110 -110 -182 -6 -184 C 104 -184 150 -112 122 -60 C 60 -30 -60 -28 -120 -56 Z"
              : headwear === "cepice-ru"
                ? "M -114 -46 C -124 -110 -118 -170 -96 -186 C -40 -202 50 -202 98 -186 C 116 -170 120 -110 116 -50 C 60 -26 -60 -24 -114 -46 Z"
                : "M -118 -92 C -160 -130 -150 -164 -110 -176 C -40 -196 50 -196 116 -178 C 156 -164 156 -130 118 -94 C 60 -74 -60 -74 -118 -92 Z"
          }
          fill={HT}
        />
        {(headwear === "legie" || headwear === "sluzebni") && (
          <path
            d="M -118 -96 C -50 -76 60 -76 118 -98 L 116 -50 C 60 -28 -60 -28 -114 -46 Z"
            fill={headwear === "sluzebni" ? band : `url(#${u}hat2)`}
          />
        )}
        {rim(
          headwear === "bekovka"
            ? tail([-6, -184, 104, -184, 150, -112, 122, -60], 0.4)
            : headwear === "cepice-ru"
              ? "M 98 -186 C 116 -170 120 -110 116 -50"
              : "M 116 -178 C 156 -164 156 -130 118 -94 L 116 -52",
          0.6,
        )}
      </g>
    );
  };
  const wS = lerp(woman ? 0.84 : build, 0.66, child);
  const hS = lerp(1, 0.84, child);
  const bodyT = `translate(0 170) scale(${wS} ${hS}) translate(0 -170) translate(0 ${-inhale * 1.2})`;
  const farX = lerp(306, 250, turn);
  const body = `M -70 172 L -80 194 C -120 210 -150 216 -206 232 C -268 250 -298 306 -306 400 C -316 620 -322 860 -326 1120 L ${farX + 20} 1120 C ${farX + 16} 860 ${farX + 10} 620 ${farX} 400 C ${farX - 8} 306 ${farX - 38} 250 ${farX - 98} 232 C ${farX - 130} 222 ${lerp(130, 108, turn)} 208 84 194 L 70 172 C 30 200 -30 200 -70 172 Z`;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${facing === "vlevo" ? -scale : scale} ${scale})`}
      opacity={opacity}
    >
      <defs>
        <Mat
          id="skin"
          c={mix(tone, "#e0b48e", child * 0.35)}
          L={L}
          x={[122, -10]}
          y={[10, 50]}
          k={0.95}
        />
        <linearGradient
          id={`${u}neck`}
          gradientUnits="userSpaceOnUse"
          x1="84"
          y1="180"
          x2="-88"
          y2="160"
        >
          {[0.52, 0.42, 0.32, 0.25, 0.2].map((v, i) => (
            <stop
              key={i}
              offset={`${i * 25}%`}
              stopColor={L.at(tone, v * light + ambient * 0.2)}
            />
          ))}
        </linearGradient>
        <Mat id="hair" c={hc} L={L} x={[140, -110]} y={[-80, 40]} k={0.85} />
        <Mat id="hat" c={hatC} L={L} x={[170, -140]} y={[-140, -40]} k={0.72} />
        <Mat
          id="hat2"
          c={mix(hatC, "#ffffff", 0.1)}
          L={L}
          x={[170, -140]}
          y={[-100, -40]}
          k={0.76}
        />
        <Mat
          id="cloth"
          c={cloth}
          L={L}
          x={[290, -240]}
          y={[220, 460]}
          k={0.62}
        />
        <Mat
          id="lapel"
          c={mix(cloth, "#ffffff", 0.07)}
          L={L}
          x={[120, -120]}
          y={[180, 260]}
          k={0.66}
        />
        <radialGradient
          id={`${u}jw`}
          gradientUnits="userSpaceOnUse"
          cx={lerp(0, 16, turn)}
          cy={96}
          r={92}
        >
          <stop offset="0%" stopColor="#160c08" stopOpacity={0.34} />
          <stop offset="45%" stopColor="#160c08" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#160c08" stopOpacity={0} />
        </radialGradient>
        <linearGradient
          id={`${u}js`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="96"
          x2="0"
          y2="190"
        >
          <stop offset="0%" stopColor="#1d0d07" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#1d0d07" stopOpacity={0} />
        </linearGradient>
        {fade && (
          <>
            <linearGradient
              id={`${u}fg`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={fade[0]}
              x2="0"
              y2={fade[1]}
            >
              <stop offset="0%" stopColor="#fff" />
              <stop offset="100%" stopColor="#000" />
            </linearGradient>
            <mask
              id={`${u}fm`}
              maskUnits="userSpaceOnUse"
              x={-700}
              y={-500}
              width={1400}
              height={1700}
            >
              <rect
                x={-700}
                y={-500}
                width={1400}
                height={1700}
                fill={`url(#${u}fg)`}
              />
            </mask>
          </>
        )}
      </defs>
      <g mask={fade ? `url(#${u}fm)` : undefined}>
        {/* krk a šíje */}
        <g transform={`scale(${lerp(woman ? 0.88 : 1, 0.7, child)} 1)`}>
          <path
            d={`M -58 60 C -60 120 -62 170 -92 220 L 92 220 C 62 170 ${lerp(60, 54, turn)} 120 ${lerp(58, 50, turn)} 60 Z`}
            fill={`url(#${u}neck)`}
          />
          <path
            d={`M -58 60 C -60 120 -62 170 -92 220 L 92 220 C 62 170 ${lerp(60, 54, turn)} 120 ${lerp(58, 50, turn)} 60 Z`}
            fill={`url(#${u}js)`}
          />
        </g>
        {/* záda */}
        <g transform={bodyT}>
          <path d={body} fill={`url(#${u}cloth)`} />
          {line(
            `M -196 420 C -214 560 -214 800 -210 1120 M ${farX - 108} 420 C ${farX - 92} 560 ${farX - 92} 800 ${farX - 96} 1120`,
            0.32,
            4.5,
          )}
          {line(
            `M -196 420 C -204 370 -200 330 -186 300 M ${farX - 108} 420 C ${farX - 100} 370 ${farX - 104} 330 ${farX - 118} 300`,
            0.2,
            4,
          )}
          {line(`M -14 260 C -20 420 -16 700 -14 1120`, 0.14, 5)}
          {line(
            "M -120 300 C -90 330 -70 340 -44 344 M 110 310 C 90 336 70 346 50 350",
            0.16,
            4.5,
          )}
          {(clothing === "vesta" || clothing === "zivotek") && (
            <path
              d={`M -120 214 C -160 300 -180 420 -178 1120 L ${farX - 120} 1120 C ${farX - 118} 420 ${farX - 140} 300 112 214 C 50 240 -50 240 -120 214 Z`}
              fill={L.at(acc, 0.3 * light + 0.12)}
            />
          )}
          {clothing === "zastera" &&
            line(
              "M -90 206 C -40 330 60 520 180 640 M 90 206 C 40 330 -60 520 -190 640",
              0.9,
              16,
              L.at(acc, 0.4 * light + 0.1),
            )}
          {/* límec */}
          <path
            d="M -74 152 C -40 182 40 182 74 152 L 88 196 C 44 226 -44 226 -88 196 Z"
            fill={
              clothing === "kabat" ||
              clothing === "saty" ||
              clothing === "sutana"
                ? L.at(
                    clothing === "kabat" ? "#e6dbc3" : acc,
                    0.5 * light + 0.16,
                  )
                : `url(#${u}lapel)`
            }
          />
          {clothing === "kabat" && (
            <path
              d="M -86 166 C -40 196 40 196 86 166 L 104 214 C 50 244 -50 244 -104 214 Z"
              fill={`url(#${u}lapel)`}
            />
          )}
          {line("M -88 196 C -44 226 44 226 88 196", 0.35, 4)}
          {rim(
            `M 84 194 C ${lerp(130, 108, turn)} 208 ${farX - 130} 222 ${farX - 98} 232 C ${farX - 38} 250 ${farX - 8} 306 ${farX} 400 C ${farX + 5} 500 ${farX + 8} 600 ${farX + 10} 760`,
            0.62,
          )}
          {rim(
            "M -76 194 C -120 210 -150 216 -206 232 C -268 250 -298 306 -306 400",
            0.32,
          )}
        </g>
        <g
          transform={`translate(${2 * turn} ${-inhale * 1.3 + 26 * bow}) rotate(${tilt + sway * 0.12} 0 130) scale(${lerp(1, 0.94, child)} ${lerp(1, 0.94, child) * (1 - 0.12 * bow)})`}
        >
          {/* vzdálenější ucho mizí za hlavou */}
          <ellipse
            cx={lerp(-109, -96, turn)}
            cy={24}
            rx={13}
            ry={25}
            fill={`url(#${u}neck)`}
          />
          <path d={headPath} fill={`url(#${u}skin)`} />
          {/* zaoblení čelisti do stínu */}
          <path d={headPath} fill={`url(#${u}jw)`} />
          {rim(`M ${h[18]} ${h[19]} ${curves(h, 20, 32)}`, lerp(0.35, 1, turn))}
          {!long && !bob && (
            <g>
              <path
                transform={`translate(${lerp(107, 40, turn)} 0) scale(${lerp(0.75, 1, turn)} 1)`}
                d="M -14 20 C -8 0 18 2 18 28 C 18 48 6 66 -4 64 C -14 60 -12 46 -16 38 Z"
                fill={L.at(tone, 0.5 * light + 0.12)}
              />
              {line(
                `M ${lerp(108, 34, turn)} 24 C ${lerp(114, 44, turn)} 12 ${lerp(118, 52, turn)} 18 ${lerp(116, 50, turn)} 34`,
                0.34,
                3,
              )}
              {rim(
                `M ${lerp(114, 46, turn)} 7 C ${lerp(122, 58, turn)} 14 ${lerp(122, 60, turn)} 36 ${lerp(112, 46, turn)} 56`,
                0.6,
                3.6,
              )}
            </g>
          )}
          {long && (
            <path
              d={`M ${g[6]} ${g[7]} C ${g[6] - 14} 90 ${-150 + sway} 200 ${-132 + sway} 330 C ${-126 + sway} 372 ${-96 + sway} 392 ${-70 + sway} 398 C ${-50 + sway} 384 ${-30 + sway} 410 ${-4 + sway} 404 C ${20 + sway} 390 ${40 + sway} 402 ${lerp(100, 48, turn) + sway} 388 C ${lerp(130, 80, turn)} 360 ${lerp(142, 96, turn)} 240 ${lerp(124, 78, turn)} 120 C ${lerp(116, 72, turn)} 60 ${lerp(112, 78, turn)} 20 ${lerp(108, 84, turn)} -30 Z`}
              fill={H}
            />
          )}
          {bob && headwear !== "satek" && headwear !== "cepec" && (
            <path
              d={`M ${g[6]} ${g[7]} C -132 40 -132 80 ${hair === "chlapecke" ? -112 : -118} ${hair === "chlapecke" ? 92 : 112} C -60 ${hair === "chlapecke" ? 122 : 142} 30 ${hair === "chlapecke" ? 122 : 142} ${lerp(112, 62, turn)} ${hair === "chlapecke" ? 92 : 130} C ${lerp(120, 78, turn)} 60 ${lerp(114, 76, turn)} 20 ${lerp(108, 78, turn)} -10 Z`}
              fill={H}
            />
          )}
          {headwear !== "cepec" && headwear !== "satek" && (
            <g fill={H}>
              <path d={capPath} />
              {!bob && !long && <path d={backLocks} />}
            </g>
          )}
          {!covered && (
            <>
              {[
                `M ${lerp(2, -30, turn)} -138 C ${lerp(60, 40, turn)} -120 ${lerp(84, 78, turn)} -70 ${lerp(84, 70, turn)} -20`,
                `M ${lerp(0, -34, turn)} -136 C ${lerp(30, 10, turn)} -100 ${lerp(44, 30, turn)} -40 ${lerp(46, 14, turn)} 60`,
                `M ${lerp(-2, -36, turn)} -136 C ${lerp(-30, -50, turn)} -100 ${lerp(-44, -56, turn)} -40 ${lerp(-44, -40, turn)} 80`,
                `M ${lerp(-6, -40, turn)} -138 C -70 -116 -92 -60 -92 30`,
              ].map((d) => (
                <g key={d}>
                  {line(d, 0.26, 3.4)}
                  {rim(d, 0.09, 2)}
                </g>
              ))}
              {[
                `M ${lerp(12, -18, turn)} -134 C ${lerp(48, 28, turn)} -104 ${lerp(64, 56, turn)} -56 ${lerp(62, 44, turn)} 4 C ${lerp(48, 34, turn)} -50 ${lerp(34, 16, turn)} -96 ${lerp(12, -18, turn)} -134 Z`,
                `M ${lerp(-14, -46, turn)} -132 C -60 -96 -74 -40 -68 40 C -56 -30 ${lerp(-40, -50, turn)} -88 ${lerp(-14, -46, turn)} -132 Z`,
              ].map((d, i) => (
                <path
                  key={d}
                  d={d}
                  fill={i ? INK : warm}
                  opacity={i ? 0.2 : 0.1 * light}
                />
              ))}
              {!long &&
                !woman &&
                line(
                  `M ${lerp(-4, -36, turn)} -146 C ${lerp(-12, -46, turn)} -156 ${lerp(-22, -56, turn)} -158 ${lerp(-32, -66, turn)} -154 M ${lerp(6, -26, turn)} -148 C ${lerp(12, -22, turn)} -157 ${lerp(20, -14, turn)} -160 ${lerp(28, -6, turn)} -158`,
                  0.85,
                  2.4,
                  L.at(hc, 0.4 * light + ambient * 0.3),
                )}
              {long &&
                line(
                  `M -60 80 C -80 180 -80 280 -70 380 M -10 90 C -14 200 -10 300 -6 388 M ${lerp(50, 20, turn)} 90 C ${lerp(66, 36, turn)} 200 ${lerp(66, 34, turn)} 300 ${lerp(60, 30, turn)} 384`,
                  0.24,
                  4,
                )}
              {long &&
                rim(
                  `M -36 90 C -44 200 -46 300 -40 380 M ${lerp(30, 6, turn)} 90 C ${lerp(40, 14, turn)} 200 ${lerp(42, 16, turn)} 300 ${lerp(36, 12, turn)} 384 M ${lerp(80, 52, turn)} 110 C ${lerp(96, 70, turn)} 200 ${lerp(98, 70, turn)} 280 ${lerp(90, 60, turn)} 350`,
                  0.14,
                  2.6,
                )}
              {hair === "drdol" && (
                <g>
                  <ellipse
                    cx={lerp(0, -58, turn) - 3}
                    cy={50}
                    rx={60}
                    ry={49}
                    fill={INK}
                    opacity={0.4}
                  />
                  <ellipse
                    cx={lerp(0, -58, turn)}
                    cy={44}
                    rx={56}
                    ry={46}
                    fill={L.at(hc, 0.4 * light + ambient * 0.3)}
                  />
                  {rim(
                    `M ${lerp(0, -58, turn) + 8} -1 C ${lerp(0, -58, turn) + 38} 2 ${lerp(0, -58, turn) + 56} 22 ${lerp(0, -58, turn) + 55} 48`,
                    0.4,
                    3.6,
                  )}
                  {[0, 1, 2].map((i) =>
                    line(
                      `M ${lerp(0, -58, turn) - 44 + i * 13} ${44 + i * 2} C ${lerp(0, -58, turn) - 34 + i * 12} ${8 + i * 12} ${lerp(0, -58, turn) + 30 - i * 12} ${8 + i * 12} ${lerp(0, -58, turn) + 42 - i * 13} ${44 - i * 3}`,
                      0.4,
                      3.4,
                    ),
                  )}
                </g>
              )}
              {hair === "stuha" && queue}
              {hair === "cop" &&
                Array.from({ length: 8 }).map((_, i) => {
                  const bx = lerp(0, -36, turn) + sway * i * 0.2;
                  const by = 84 + i * 32;
                  const w = 26 - i * 1.4;
                  return (
                    <g key={i}>
                      <path
                        d={`M ${bx - w} ${by - 8} C ${bx - w - 6} ${by + 20} ${bx - 8} ${by + 32} ${bx} ${by + 40} C ${bx + 8} ${by + 32} ${bx + w + 6} ${by + 20} ${bx + w} ${by - 8} Z`}
                        fill={H}
                      />
                      {line(
                        `M ${bx - w + 2} ${by} C ${bx - 12} ${by + 20} ${bx - 4} ${by + 26} ${bx} ${by + 38} M ${bx + w - 2} ${by} C ${bx + 12} ${by + 18} ${bx + 4} ${by + 22} ${bx - 4} ${by + 26}`,
                        0.36,
                        3,
                      )}
                    </g>
                  );
                })}
              {rim(`M ${g[12] + 20} ${g[13] + 1} ${curves(g, 14, 20)}`, 0.62)}
              {rim(
                `M ${g[6]} ${g[7]} C ${g[8]} ${g[9]} ${g[10] + 10} ${g[11]} ${g[12] - 40} ${g[13] + 8}`,
                0.25,
              )}
            </>
          )}
          {covered && tailed && queue}
          {headwear !== "nic" && hatNode()}
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ obsazení podle řemesla a doby */

const cast = <T extends Record<string, PersonLook>>(p: T) => p;

/**
 * Obecné postavy. Číslo v názvu = kolem kterého roku oděv sedí; bez čísla se hodí do delšího období.
 * `<Person x={…} y={…} {...PEOPLE.kovar1780} />`; cokoli jde přepsat vlastností za rozbalením.
 *
 * Vlastní rod: v projektu si založ `src/obsazeni.ts`, vyjdi z těchhle typů a příbuzným dej stejný `nose`, `jaw`,
 * `hairColor` a `trait: "znamenko"` – divák je pak pozná jako rodinu. Skutečnou podobu nikdy nevydávej za doloženou.
 * Uniformu ověř ve zdroji (země, zbraň, rok) dřív, než ji nakreslíš.
 */
export const PEOPLE = cast({
  // ---------- vesnice a řemesla do roku 1800
  sedlak1700: {
    age: 0.5,
    beard: "plnovous",
    hair: "delsi",
    hairColor: "#54402c",
    headwear: "sirak",
    clothing: "halena",
    nose: 0.4,
  },
  sedlak1780: {
    age: 0.36,
    hair: "stuha",
    hairColor: "#4a3626",
    headwear: "sirak",
    clothing: "vesta",
    accent: "#5b4a34",
    neckerchief: "#6b4238",
    nose: 0.1,
  },
  selka1780: {
    sex: "zena",
    age: 0.38,
    clothing: "zivotek",
    headwear: "cepec",
    nose: 0.1,
  },
  divka1780: {
    sex: "zena",
    age: 0.08,
    clothing: "zivotek",
    accent: "#45584c",
    headwear: "satek",
    headwearColor: "#a48b5c",
    nose: -0.2,
  },
  kovar1780: {
    age: 0.24,
    beard: "hladky",
    hair: "stuha",
    hairColor: "#5a3d26",
    clothing: "zastera",
    clothColor: "#a8967a",
    accent: "#50372a",
    nose: 0.2,
    jaw: 0.5,
    build: 1.08,
  },
  kovarMistr1780: {
    age: 0.72,
    beard: "plnovous",
    hair: "delsi",
    hairColor: "#4b3a2d",
    clothing: "zastera",
    clothColor: "#8f8068",
    accent: "#43301f",
    nose: 0.6,
    build: 1.12,
  },
  tkadlec1800: {
    age: 0.48,
    beard: "hladky",
    hair: "delsi",
    hairColor: "#6d5236",
    clothing: "vesta",
    accent: "#53605f",
    neckerchief: "nic",
    nose: 0.3,
    jaw: -0.3,
    build: 0.92,
  },
  pan1750: {
    age: 0.5,
    hair: "stuha",
    hairColor: "#c4bcae",
    grey: 0.7,
    headwear: "trirohy",
    clothing: "frak18",
    nose: 0.5,
    jaw: 0.2,
  },
  farar: { age: 0.66, hair: "plesina", clothing: "sutana", nose: 0.3 },

  // ---------- 19. století
  sedlak1850: {
    age: 0.52,
    beard: "velky-knir",
    hairColor: "#4a3626",
    headwear: "klobouk",
    clothing: "vesta",
    accent: "#4b4132",
    neckerchief: "#44564d",
    nose: 0.5,
  },
  hospodyne: {
    sex: "zena",
    age: 0.36,
    hair: "drdol",
    hairColor: "#402c1f",
    clothing: "saty",
    clothColor: "#4a5260",
    nose: 0.2,
  },
  podruhyne: {
    sex: "zena",
    age: 0.52,
    headwear: "satek",
    headwearColor: "#6d5a48",
    clothing: "satek-pres-ramena",
    accent: "#76674e",
    nose: 0.2,
  },
  mlynar1850: {
    age: 0.44,
    beard: "velky-knir",
    hairColor: "#5a4330",
    headwear: "mlynarsky",
    clothing: "vesta",
    accent: "#6d6456",
    neckerchief: "#5b6570",
    nose: 0.2,
  },
  kovar1880: {
    age: 0.42,
    beard: "plnovous",
    hairColor: "#2b1e16",
    clothing: "zastera",
    clothColor: "#94856a",
    accent: "#4c3626",
    nose: 0.5,
    jaw: 0.5,
    build: 1.12,
  },
  truhlar1880: {
    age: 0.46,
    beard: "knir",
    hairColor: "#4d3725",
    clothing: "zastera",
    clothColor: "#b5a68c",
    accent: "#5c6a52",
    nose: 0.1,
  },
  hostinsky1880: {
    age: 0.5,
    beard: "zakrouceny",
    hair: "plesina",
    hairColor: "#3b2a1e",
    clothing: "zastera",
    clothColor: "#d6cbb4",
    accent: "#d8d0be",
    nose: 0.3,
    build: 1.18,
  },
  reznik1880: {
    age: 0.4,
    beard: "velky-knir",
    hairColor: "#332318",
    headwear: "bekovka",
    clothing: "zastera",
    clothColor: "#c3b59b",
    accent: "#d9d3c6",
    jaw: 0.4,
    build: 1.16,
  },
  zednik1880: {
    age: 0.34,
    beard: "knir",
    hairColor: "#5b442e",
    headwear: "klobouk",
    headwearColor: "#8c806a",
    clothing: "halena",
    nose: 0.2,
  },
  krejci1880: {
    age: 0.5,
    beard: "bradka",
    hairColor: "#3a2a20",
    clothing: "vesta",
    accent: "#3d3f49",
    neckerchief: "nic",
    glasses: true,
    build: 0.9,
  },
  ucitel1880: {
    age: 0.42,
    beard: "bradka",
    hairColor: "#33261d",
    clothing: "kabat",
    clothColor: "#37343a",
    glasses: true,
    nose: 0.1,
  },
  porodniBaba1880: {
    sex: "zena",
    age: 0.62,
    headwear: "cepec",
    clothing: "satek-pres-ramena",
    clothColor: "#57504a",
    accent: "#7d7a6c",
    nose: 0.2,
    build: 1.06,
  },
  koci1890: {
    age: 0.42,
    beard: "velky-knir",
    hairColor: "#54402c",
    headwear: "klobouk",
    clothing: "kabat",
    clothColor: "#3c423e",
    nose: 0.3,
  },
  pan1880: {
    age: 0.45,
    beard: "knir",
    hairColor: "#3a2a20",
    headwear: "cylindr",
    clothing: "kabat",
    clothColor: "#2f2d33",
    nose: 0.4,
  },
  listonos1900: {
    age: 0.34,
    beard: "zakrouceny",
    hairColor: "#6a4c30",
    headwear: "sluzebni",
    headwearColor: "#4b4a3c",
    clothing: "uniforma-sluzebni",
    clothColor: "#545443",
    accent: "#8a3f2e",
    nose: 0.2,
  },
  nevesta1900: {
    sex: "zena",
    age: 0.1,
    hair: "drdol",
    hairColor: "#4b3524",
    headwear: "zavoj",
    clothing: "svatebni",
    nose: -0.1,
  },

  // ---------- 20. století
  vojak1914: {
    age: 0.1,
    hairColor: "#4a3626",
    headwear: "cepice-ru",
    clothing: "uniforma-ru",
    nose: 0.1,
  },
  legionar1918: {
    age: 0.16,
    hairColor: "#4a3626",
    headwear: "legie",
    clothing: "uniforma-legie",
    nose: 0.1,
  },
  zeleznicar1920: {
    age: 0.38,
    beard: "knir",
    hairColor: "#3a2a20",
    headwear: "sluzebni",
    headwearColor: "#3b414b",
    clothing: "uniforma-sluzebni",
    clothColor: "#3f4651",
    accent: "#2c333d",
  },
  delnik1930: {
    age: 0.24,
    beard: "hladky",
    hairColor: "#45301f",
    headwear: "bekovka",
    clothing: "vesta",
    accent: "#464a50",
    neckerchief: "nic",
  },
  hornik1930: {
    age: 0.28,
    hairColor: "#2f2119",
    headwear: "helma",
    clothing: "pracovni",
    nose: 0.2,
  },
  svadlena1930: {
    sex: "zena",
    age: 0.18,
    hair: "mikado",
    hairColor: "#543a26",
    clothing: "saty",
    clothColor: "#5d5662",
    nose: -0.2,
  },
  prodavacka1930: {
    sex: "zena",
    age: 0.14,
    hair: "mikado",
    hairColor: "#8a6238",
    clothing: "saty",
    clothColor: "#4f6a63",
    accent: "#d9d3c6",
    nose: -0.1,
  },
  vojakPovalecny: {
    age: 0.04,
    hairColor: "#3b291d",
    headwear: "lodicka",
    clothing: "uniforma-povalecna",
  },

  // ---------- kdykoli
  vdova: {
    sex: "zena",
    age: 0.4,
    hair: "drdol",
    hairColor: "#2e211a",
    clothing: "saty",
    clothColor: "#2b292c",
    accent: "#4b474a",
    nose: 0.1,
  },
  starec: {
    age: 1,
    beard: "plnovous",
    clothing: "vesta",
    accent: "#514637",
    neckerchief: "#4c4c57",
    nose: 0.4,
  },
  starenka: {
    sex: "zena",
    age: 1,
    headwear: "satek",
    headwearColor: "#5e4b52",
    clothing: "satek-pres-ramena",
    nose: 0.3,
  },
  chlapec: {
    child: 1,
    hair: "chlapecke",
    hairColor: "#6b4a2e",
    clothing: "halena",
  },
  devcatko: {
    child: 1,
    sex: "zena",
    hair: "copanky",
    hairColor: "#87633a",
    clothing: "saty",
    clothColor: "#6f4c46",
  },
});

/** Tatáž postava zezadu: `<BackView x={…} y={…} {...fromBehind(PEOPLE.koci1890)} />` (převede účes, vynechá tvář). */
export const fromBehind = (p: PersonLook) => {
  const map: Partial<Record<Hair, BackHair>> = {
    stuha: "stuha",
    delsi: "mikado",
    drdol: "drdol",
    "vysoky-drdol": "drdol",
    cop: "cop",
    copanky: "cop",
    mikado: "mikado",
    chlapecke: "chlapecke",
  };
  const { sex, age, child, tone, hairColor, grey, headwear, headwearColor } = p;
  const { clothing, clothColor, accent, build } = p;
  return {
    sex,
    age,
    child,
    tone,
    hairColor,
    grey,
    headwear,
    headwearColor,
    clothing,
    clothColor,
    accent,
    build,
    hair: (p.hair && map[p.hair]) ?? (p.sex === "zena" ? "drdol" : "kratke"),
  } satisfies Partial<BackProps>;
};
