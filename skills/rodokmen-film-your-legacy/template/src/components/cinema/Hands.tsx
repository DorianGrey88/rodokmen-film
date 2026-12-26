/**
 * RUCE ZBLÍZKA – společná sada pro celý film (předměty k nim jsou v Props.tsx).
 *
 * Každá ruka je malá kostra (skutečné délky článků, 3D ohyb kloubů) promítnutá do čistých vektorů. Kůže je malovaná stejně jako
 * tváře v Portraits.tsx: tatáž barva (FACE_TONE), měkký přechod světlo → stín, tenký obrys v odstínu kůže, hrana světla. Proto se dá libovolně zvětšovat a pózy plynule rozhýbat.
 *
 * SOUŘADNICE: x, y = kam v kulise přijde bod (0, 0) ruky; co jím je, stojí u každé pózy (úchop / hrot pera / bříško prstu / otisk).
 * VELIKOST při scale 1: 2 jednotky = 1 mm, zápěstí → prostředníček asi 380, šířka dlaně asi 170, prst asi 40, zavřená pěst asi 200.
 *   Detail přes půl obrazu 1920×1080 = scale 1,8–2,6; ruka u postavy v polocelku 0,4–0,8.
 * SMĚR: rotate po směru hodin kolem (0, 0), flip zrcadlí (zrcadlí i děti – předmět s textem v něm otoč zpět scale(-1 1)).
 * SVĚTLO: light = odkud svítí ve stupních obrazu (−90 shora, −150 zleva shora, −30 zprava shora, 180 zleva, 0 zprava). S rotate/flip
 *   se nemění, hrana světla zůstane na správné straně. glow 0–1 = síla hrany. cold 0–1 = noc/zima/úřad (0,8 je hodně).
 * PAŽE: rukáv běží sám 2400 jednotek mimo obraz; armBend ±25° ho v zápěstí ohne, armLength zkrátí.
 *
 * PŘEDMĚT V RUCE (děti se kreslí mezi dlaň a prsty, v souřadnicích ruky, (0, 0) = místo úchopu):
 *   <GripHand x={900} y={600} rotate={-60} tone="prace" sleeve="vyhrnuty"><SmithHammer glow={0.7} /></GripHand>
 *   <GripHand x={900} y={600}><rect x={-300} y={-18} width={600} height={36} fill="#8a5a30" /></GripHand>   // tyč, 30–44 silná
 *   <PinchHand x={900} y={500} grip={g}><OldKey /></PinchHand>
 *   // svislé držadlo (ucho korbelu): ruku otoč o −90° a předmět uvnitř zase zpátky
 *   <GripHand x={x} y={y} rotate={-90}><g transform="rotate(90) translate(-160 165)"><Tankard /></g></GripHand>
 *
 * Parametry 0–1 jsou plynulé – napájej je z interpolate/ease od kotev, nikdy nepřepínej podmínkou.
 */
import React, { useId } from "react";

// ───────────────────────── barvy ─────────────────────────

export type HandSkin = {
  /** obrys a mezery mezi prsty */
  line: string;
  /** tmavý základ, polotón, světlá ploška, hrana světla */
  base: string;
  mid: string;
  light: string;
  rim: string;
  nail: string;
  /** šířka prstů a dlaně (1 = dospělý muž) */
  girth: number;
  /** délka prstů */
  reach: number;
  /** 0–1 vrásky a žíly */
  age: number;
};
export type HandToneName =
  | "prace"
  | "zena"
  | "dite"
  | "stary"
  | "pan"
  | "urednik";

const hex = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, "0"),
  ).join("")}`;
};

/** Barva kůže v plném světle – tatáž jako výchozí `tone` postav v Portraits.tsx. */
export const FACE_TONE = "#c4946c";

/** Výchozí barva světla (stejná jako `warm` v Portraits.tsx). */
const WARM = "#ffd9a0";
/** Světlo zabarví i pleť, stejným vzorcem jako u tváří: měsíc a sníh jí uberou oranžovou. */
const litBy = (t: HandSkin, warm?: string): HandSkin => {
  if (!warm || !/^#[0-9a-f]{6}$/i.test(warm)) return t;
  const ref = hex(WARM);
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
  return {
    ...t,
    line: tint(t.line),
    base: tint(t.base),
    mid: tint(t.mid),
    light: tint(t.light),
    nail: tint(t.nail),
    rim: warm,
  };
};

const mixAll = (tone: string) => ({
  line: mixHex(tone, "#2a130a", 0.68),
  base: mixHex(tone, "#3a1f14", 0.56),
  mid: tone,
  light: mixHex(tone, WARM, 0.45),
  rim: WARM,
  nail: mixHex(tone, "#ffe2d2", 0.42),
});

/**
 * Pleť ruky z barvy tváře: `tone={skinOf(PEOPLE.selka1780.tone, "zena")}`. Bez barvy vyjde běžná pleť filmu.
 * `kind` dodá tvar (štíhlost, délku prstů, věk).
 */
export const skinOf = (
  tone: string = FACE_TONE,
  kind: HandToneName = "prace",
): HandSkin => ({ ...mixAll(tone), ...HAND_SHAPES[kind] });

/** reach pod 0,98 = dětská ruka: buclaté prsty, bez kloubů a vrásek (plynule, 0,78 = malé dítě). */
const HAND_SHAPES: Record<
  HandToneName,
  Pick<HandSkin, "girth" | "reach" | "age">
> = {
  prace: { girth: 1.08, reach: 1, age: 0.45 },
  zena: { girth: 0.86, reach: 1.02, age: 0.08 },
  dite: { girth: 1.22, reach: 0.78, age: 0 },
  stary: { girth: 0.92, reach: 1, age: 1 },
  pan: { girth: 0.9, reach: 1.04, age: 0.15 },
  urednik: { girth: 0.95, reach: 1, age: 0.25 },
};

export const HAND_TONES: Record<HandToneName, HandSkin> = {
  prace: skinOf(FACE_TONE, "prace"),
  zena: skinOf(mixHex(FACE_TONE, "#f0c7a0", 0.16), "zena"),
  dite: skinOf("#e6b28c", "dite"),
  stary: skinOf(mixHex(FACE_TONE, "#c9ab92", 0.2), "stary"),
  pan: skinOf(mixHex(FACE_TONE, "#f0c7a0", 0.16), "pan"),
  urednik: skinOf(mixHex(FACE_TONE, "#c9ab92", 0.2), "urednik"),
};

export type SleeveKind =
  | "halena"
  | "vyhrnuty"
  | "kabat"
  | "uniforma"
  | "saty"
  | "krajka"
  | "urednik"
  | "zadny";
type SleeveLook = {
  body: string;
  lit: string;
  cuff: string;
  /** polovina šířky u zápěstí a u lokte */
  w0: number;
  w1: number;
  /** odkud rukáv začíná (jednotky od zápěstí) */
  from: number;
  /** nejmenší délka rukávu (výchozí 200) a na jaké délce se rozšíří z w0 na w1 (výchozí 700) */
  min?: number;
  taper?: number;
};
export const SLEEVES: Record<SleeveKind, SleeveLook> = {
  halena: {
    body: "#8d7a5e",
    lit: "#d8c6a0",
    cuff: "#e4d5b3",
    w0: 88,
    w1: 134,
    from: 40,
  },
  vyhrnuty: {
    body: "#8d7a5e",
    lit: "#d8c6a0",
    cuff: "#e4d5b3",
    w0: 104,
    w1: 134,
    from: 330,
  },
  kabat: {
    body: "#1d1713",
    lit: "#46362a",
    cuff: "#d9c8a4",
    w0: 84,
    w1: 122,
    from: 58,
  },
  uniforma: {
    body: "#363c36",
    lit: "#6d7463",
    cuff: "#4a5146",
    w0: 88,
    w1: 110,
    from: 42,
  },
  saty: {
    body: "#4c2a2a",
    lit: "#8a4c42",
    cuff: "#efe2c6",
    w0: 70,
    w1: 110,
    from: 44,
  },
  krajka: {
    body: "#2b2438",
    lit: "#5d4a68",
    cuff: "#f3e9d3",
    w0: 90,
    w1: 128,
    from: 84,
  },
  urednik: {
    body: "#2a2c2e",
    lit: "#54575a",
    cuff: "#e6dfcd",
    w0: 80,
    w1: 116,
    from: 62,
  },
  zadny: {
    body: "#000",
    lit: "#000",
    cuff: "#000",
    w0: 0,
    w1: 0,
    from: 9999,
  },
};

const COLD = {
  line: "#10151f",
  base: "#232c3b",
  mid: "#56667c",
  light: "#8294a8",
  rim: "#cfe0f0",
  nail: "#93a4b6",
};
/** Tentýž tón ve studeném světle (noc, zima, kostel). amount 0 = teplý, 1 = úplně modrý; obvykle 0,3–0,5. */
export const coldTone = (t: HandSkin, amount = 0.4): HandSkin => ({
  ...t,
  line: mixHex(t.line, COLD.line, amount),
  base: mixHex(t.base, COLD.base, amount),
  mid: mixHex(t.mid, COLD.mid, amount),
  light: mixHex(t.light, COLD.light, amount),
  rim: mixHex(t.rim, COLD.rim, amount),
  nail: mixHex(t.nail, COLD.nail, amount),
});

/** Studená varianta barvy podle její světlosti. */
export const palette =
  (cold = 0): ((c: string) => string) =>
  (c) => {
    if (!cold) return c;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const l = (0.3 * r + 0.55 * g + 0.15 * b) / 255;
    return mixHex(c, mixHex("#0f1622", "#cfe0f2", l), cold * 0.65);
  };

// ───────────────────────── počty ─────────────────────────

type V3 = [number, number, number];
type Ball = {
  x: number;
  y: number;
  z: number;
  r: number;
  /** 0 = prst tu teprve vyrůstá z dlaně (bez obrysu), 1 = plný obrys */
  ramp?: number;
  /** kořen začíná do špičky (palec) */
  thin?: boolean;
};
const K = 2; // 2 jednotky obrazu = 1 mm skutečné ruky
const add = (a: V3, b: V3, k = 1): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const f1 = (v: number) => v.toFixed(2);
const RAD = Math.PI / 180;

const disc = (x: number, y: number, r: number) =>
  `M ${f1(x - r)} ${f1(y)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x - r)} ${f1(y)} Z `;

/** Měkký přechod od okraje prstu ke světlému středu: [velikost, posun ke světlu, kolik stínu]. */
const SHADES = [
  [1, 0, 0.5],
  [0.91, 0.05, 0.37],
  [0.82, 0.1, 0.24],
  [0.74, 0.14, 0.13],
  [0.66, 0.18, 0.05],
  [0.58, 0.21, 0],
] as const;
const CORE = SHADES[5][0];
const radius = (b: Ball, k: number, grow: number) => {
  const full = b.r * k + grow;
  if (b.ramp === undefined) return Math.max(0.2, full);
  // kořen palce začíná úzce, takže na dlani nezůstane oblouk
  const core = b.r * CORE * (b.thin ? 0.3 + 0.7 * b.ramp ** 0.45 : 1);
  if (k <= CORE) return Math.max(0.2, core * (k / CORE));
  return Math.max(0.2, core - 6 + (full - core + 6) * b.ramp);
};
/** 0 = dospělá ruka, 1 = malé dítě */
const chubby = (skin: HandSkin) => clamp01((0.98 - skin.reach) / 0.2);

/**
 * Koule navlečené na dráhu → jedna čistá cesta. Obrys je jediný mnohoúhelník z tečen (hladká hrana),
 * vnitřek vyplňují o kousek menší kruhy, takže ani ohnutý kloub nemá díru.
 */
const tube = (
  b: Ball[],
  k: number,
  grow: number,
  dx: number,
  dy: number,
  ox = 0,
  oy = 0,
) => {
  const n = b.length;
  const c = b.map((q) => ({
    x: q.x + dx * q.r + ox,
    y: q.y + dy * q.r + oy,
    r: radius(q, k, grow),
  }));
  let d = "";
  let left: string[] = [];
  let right: string[] = [];
  const full = new Set<number>([0, n - 1]);
  const flush = () => {
    if (left.length)
      d += `M ${left.join(" L ")} L ${right.reverse().join(" L ")} Z `;
    left = [];
    right = [];
  };
  for (let i = 0; i < n - 1; i++) {
    const [p, q] = [c[i], c[i + 1]];
    const D = Math.hypot(q.x - p.x, q.y - p.y);
    if (D <= Math.abs(p.r - q.r) * 1.6 + 0.02) {
      // článek míří k divákovi: rozhodují celé kruhy
      full.add(i).add(i + 1);
      flush();
      continue;
    }
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    const o = Math.acos((p.r - q.r) / D);
    const at = (m: typeof p, an: number) =>
      `${f1(m.x + m.r * Math.cos(an))} ${f1(m.y + m.r * Math.sin(an))}`;
    left.push(at(p, a - o), at(q, a - o));
    right.push(at(p, a + o), at(q, a + o));
  }
  flush();
  c.forEach((q, i) => {
    d += disc(q.x, q.y, full.has(i) ? q.r : Math.max(0.2, q.r - 1.6));
  });
  return d;
};

/** Obal několika koulí (dlaň, předloktí). */
const hull = (
  b: Ball[],
  k: number,
  grow: number,
  dx: number,
  dy: number,
  ox = 0,
  oy = 0,
) => {
  const pts: [number, number][] = [];
  for (const c of b) {
    const r = Math.max(0.2, c.r * k + grow);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 2 * Math.PI;
      pts.push([
        c.x + dx * c.r + ox + r * Math.cos(a),
        c.y + dy * c.r + oy + r * Math.sin(a),
      ]);
    }
  }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (list: [number, number][]) => {
    const h: [number, number][] = [];
    for (const p of list) {
      while (h.length > 1) {
        const [a, c] = [h[h.length - 2], h[h.length - 1]];
        if ((c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]) <= 0)
          h.pop();
        else break;
      }
      h.push(p);
    }
    h.pop();
    return h;
  };
  const h = [...half(pts), ...half([...pts].reverse())];
  return `M ${h.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ")} Z `;
};

// ───────────────────────── kostra ─────────────────────────

/** Prst: ohyb tří kloubů ve stupních a rozevření do strany. */
type FingerPose = [number, number, number, number];
type PartName =
  | "palm"
  | "i"
  | "m"
  | "r"
  | "p"
  | "iA"
  | "iB"
  | "mA"
  | "mB"
  | "rA"
  | "rB"
  | "pA"
  | "pB"
  | "t"
  | "tA"
  | "tB";

/**
 * Osy ruky (pravá, v mm, zápěstí = 0): x = od palce k malíčku, y = k prstům, z = hřbet (−z = dlaň).
 */
export type HandPose = {
  fingers: [FingerPose, FingerPose, FingerPose, FingerPose];
  thumb: {
    /** směr záprstní kosti palce */
    root: V3;
    /** kam sahá bříško palce (mm), nebo „pinch“ = na bříško ukazováčku */
    to: V3 | "pinch";
    /** kam se vyboulí kloub (= strana nehtu) */
    pole: V3;
    /** mezera v mm mezi bříšky při „pinch“ */
    gap?: number;
  };
  view: { to: V3; up: V3 };
  /** směr předloktí */
  arm: V3;
  /** bod kostry (mm), který leží v (0, 0); „pinch“ = mezi bříšky, „tip“ = konec ukazováčku */
  origin: V3 | "pinch" | "tip";
};

const lerpPose = (a: HandPose, b: HandPose, t: number): HandPose => {
  const both = (p: V3 | string, q: V3 | string) =>
    typeof p === "string" || typeof q === "string"
      ? (p as V3)
      : mix3(p as V3, q as V3, t);
  return {
    fingers: a.fingers.map((f, i) =>
      f.map((v, j) => v + (b.fingers[i][j] - v) * t),
    ) as HandPose["fingers"],
    thumb: {
      root: mix3(a.thumb.root, b.thumb.root, t),
      to: both(a.thumb.to, b.thumb.to) as HandPose["thumb"]["to"],
      pole: mix3(a.thumb.pole, b.thumb.pole, t),
      gap: (a.thumb.gap ?? 0) + ((b.thumb.gap ?? 0) - (a.thumb.gap ?? 0)) * t,
    },
    view: {
      to: mix3(a.view.to, b.view.to, t),
      up: mix3(a.view.up, b.view.up, t),
    },
    arm: mix3(a.arm, b.arm, t),
    origin: both(a.origin, b.origin) as HandPose["origin"],
  };
};

const MCP: V3[] = [
  [-28, 88, 0],
  [-7, 92, 3],
  [13, 88, 1],
  [30, 78, -4],
];
const BONES: V3[] = [
  [44, 26, 19],
  [49, 30, 20],
  [45, 28, 20],
  [34, 20, 17],
];
const RADII = [
  [11.6, 10.2, 9.2, 7.6],
  [11.8, 10.4, 9.4, 7.8],
  [11.4, 9.9, 8.9, 7.4],
  [10.2, 8.6, 7.8, 6.6],
];

type Limb = {
  pts: { p: V3; r: number; u: number }[];
  /** klouby, směry článků a jejich hřbety */
  joints: V3[];
  dirs: V3[];
  backs: V3[];
  side: V3;
  radii: number[];
};

/** Dráha se zaoblenými klouby; u = pořadí kloubu (0–3). */
const flesh = (j: V3[], r: number[], chub = 0): Limb["pts"] => {
  const out: Limb["pts"] = [];
  const last = j.length - 1;
  const rad = (u: number) => {
    const i = Math.min(last - 1, Math.floor(u));
    const t = u - i;
    // mezi klouby je prst nepatrně štíhlejší, u dítěte naopak buclatý
    return (
      (r[i] + (r[i + 1] - r[i]) * t) *
      (1 + (0.1 * chub - 0.055) * Math.sin(Math.PI * t))
    );
  };
  for (let i = 0; i < last; i++) {
    const s = i === 0 ? 0 : 0.26;
    const e = i === last - 1 ? 1 : 0.74;
    for (let k = 0; k <= 4; k++) {
      const t = s + ((e - s) * k) / 4;
      out.push({ p: mix3(j[i], j[i + 1], t), r: rad(i + t), u: i + t });
    }
    if (i < last - 1)
      for (let k = 1; k < 5; k++) {
        const t = k / 5;
        const a = mix3(mix3(j[i], j[i + 1], 0.74), j[i + 1], t);
        const b = mix3(j[i + 1], mix3(j[i + 1], j[i + 2], 0.26), t);
        const u = i + 0.74 + 0.52 * t;
        out.push({ p: mix3(a, b, t), r: rad(u), u });
      }
  }
  return out;
};

const solve = (pose: HandPose, skin: HandSkin) => {
  const g = skin.girth;
  const kid = skin.reach;
  const chub = chubby(skin);
  const fingers: Limb[] = pose.fingers.map(([a1, a2, a3, s], i) => {
    const u: V3 = [Math.sin(s * RAD), Math.cos(s * RAD), 0];
    const base: V3 = [MCP[i][0] * (0.55 + 0.45 * g), MCP[i][1], MCP[i][2]];
    const joints: V3[] = [base];
    const dirs: V3[] = [];
    const backs: V3[] = [];
    let a = 0;
    [a1, a2, a3].forEach((da, k) => {
      a += da * RAD;
      const d: V3 = [u[0] * Math.cos(a), u[1] * Math.cos(a), -Math.sin(a)];
      dirs.push(d);
      backs.push([u[0] * Math.sin(a), u[1] * Math.sin(a), Math.cos(a)]);
      joints.push(add(joints[k], d, BONES[i][k] * kid));
    });
    const radii = RADII[i].map(
      (r, k) => r * g * (1 + chub * [0, 0.02, 0.05, 0.1][k]),
    );
    return {
      joints,
      dirs,
      backs,
      radii,
      side: [u[1], -u[0], 0],
      pts: flesh(joints, radii, chub),
    };
  });
  // palec: záprstní kost má daný směr, dva články dosáhnou na cíl
  const I = fingers[0];
  const tR = [16 * g, 12.6 * g, 11.2 * g, 8.8 * g];
  const gap = pose.thumb.gap ?? 0;
  const tipI = add(I.joints[3], I.dirs[2], -3);
  const target: V3 =
    pose.thumb.to === "pinch"
      ? add(
          add(tipI, I.backs[2], -(I.radii[3] + tR[3] + gap)),
          I.dirs[2],
          Math.max(0, gap - 9) * 0.9,
        )
      : pose.thumb.to;
  const cmc: V3 = [-19 * (0.6 + 0.4 * g), 17, -8];
  const mcp = add(cmc, norm(pose.thumb.root), 43 * (0.4 + 0.6 * kid));
  const [L1, L2] = [33 * kid, 25 * kid];
  const v = add(target, mcp, -1);
  const D = Math.min(L1 + L2 - 0.4, Math.max(18, Math.hypot(...v)));
  const e = norm(v);
  const pole = norm(add(pose.thumb.pole, e, -dot(pose.thumb.pole, e)));
  const c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D);
  const ip = add(
    add(mcp, e, L1 * c),
    pole,
    L1 * Math.sqrt(Math.max(0, 1 - c * c)),
  );
  const tip = add(mcp, e, D);
  const td = [
    norm(add(mcp, cmc, -1)),
    norm(add(ip, mcp, -1)),
    norm(add(tip, ip, -1)),
  ];
  const tj = [cmc, mcp, ip, tip];
  const back = (d: V3) => norm(add(pole, d, -dot(pole, d)));
  const thumb: Limb = {
    joints: tj,
    dirs: td,
    backs: td.map(back),
    side: norm(cross(td[2], back(td[2]))),
    radii: tR,
    pts: flesh(tj, tR, chub),
  };
  const pinch = mix3(
    tipI,
    target,
    (I.radii[3] + gap / 2) / (I.radii[3] + tR[3] + gap),
  );
  const origin: V3 =
    pose.origin === "pinch"
      ? pinch
      : pose.origin === "tip"
        ? add(I.joints[3], I.dirs[2], I.radii[3])
        : pose.origin;
  return { fingers, thumb, origin };
};

// ───────────────────────── kreslení ─────────────────────────

export type HandProps = {
  x: number;
  y: number;
  scale?: number;
  /** stupně, po směru hodin */
  rotate?: number;
  /** zrcadlově = druhá ruka / z druhé strany */
  flip?: boolean;
  tone?: HandToneName | HandSkin;
  sleeve?: SleeveKind;
  /** přebarvení rukávu, např. { body, lit, cuff } */
  sleeveColors?: Partial<SleeveLook>;
  opacity?: number;
  /** odkud svítí světlo ve stupních obrazu: −90 shora, 180 zleva, 0 zprava, −120 shora zleva */
  light?: number;
  /** síla hrany světla 0–1 */
  glow?: number;
  /** barva světla scény – táž hodnota jako `warm` u postavy; zabarví pleť i hranu světla */
  warm?: string;
  /** 0–1 = studené světlo (noc, zima): posune pleť i rukáv do modra */
  cold?: number;
  /** pootočení předloktí v zápěstí (stupně, rozumně ±25) */
  armBend?: number;
  /** odkloní celé předloktí i s holou kůží (stupně v ose ruky); bez zadání beze změny */
  wristBend?: number;
  /** kde začíná látka, když rukáv kreslí někdo jiný (jednotky ruky od zápěstí): položí na kůži stín manžety */
  cuffAt?: number;
  /** délka paže v jednotkách ruky (při scale 1) */
  armLength?: number;
  /** předmět v ruce; souřadnice viz popis pózy */
  children?: React.ReactNode;
};

type Group = PartName[] | "obj";

const Sleeve: React.FC<{
  look: SleeveLook;
  kind: SleeveKind;
  /** −1 / 1 = která strana je osvětlená, |hodnota| = jak moc */
  lit: number;
  length: number;
  rim: string;
  glow: number;
  id: string;
}> = ({ look: s, kind, lit, length, rim, glow, id }) => {
  // osa x běží od zápěstí po paži
  const L = Math.max(length, s.from + (s.min ?? 200));
  const x0 = s.from;
  const puff = kind === "halena" ? 26 : 0;
  const side = lit < 0 ? -1 : 1;
  const top = (q: number) => side * q;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const half = (x: number) =>
    s.w0 +
    (s.w1 - s.w0) * smooth(clamp01((x - x0) / (s.taper ?? 700))) +
    puff *
      smooth(clamp01((x - x0) / 90)) *
      (1 - smooth(clamp01((x - x0 - 130) / 420)));
  const xs = Array.from({ length: 41 }, (_, i) =>
    i === 40 ? L : Math.min(L, x0 + (i < 20 ? 14 * i : 266 + 26 * (i - 19))),
  );
  const edge = (q: number) =>
    `M ${xs.map((x) => `${f1(x)} ${f1(q * half(x))}`).join(" L ")}`;
  const shape = `${edge(-1)} L ${[...xs]
    .reverse()
    .map((x) => `${f1(x)} ${f1(half(x))}`)
    .join(" L ")} Z`;
  const n = Math.abs(lit);
  const cuffW = kind === "vyhrnuty" ? 74 : kind === "uniforma" ? 92 : 46;
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}s`}
          x1="0"
          y1={top(s.w1)}
          x2="0"
          y2={top(-s.w1)}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={s.lit} stopOpacity={0.35 + 0.65 * n} />
          <stop offset="38%" stopColor={s.lit} stopOpacity={0.28 + 0.2 * n} />
          <stop offset="85%" stopColor={s.lit} stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={`${id}c`}
          x1="0"
          y1={top(s.w0)}
          x2="0"
          y2={top(-s.w0)}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="30%" stopColor="#1a0f08" stopOpacity={0} />
          <stop offset="100%" stopColor="#1a0f08" stopOpacity={0.5} />
        </linearGradient>
      </defs>
      {/* bílá manžeta košile vykukuje pod kabátem */}
      {(kind === "kabat" || kind === "urednik") &&
        [s.cuff, `url(#${id}c)`].map((f) => (
          <path
            key={f}
            d={`M ${x0 - 34} ${-s.w0 + 14} C ${x0 - 42} -26 ${x0 - 42} 26 ${x0 - 34} ${s.w0 - 14} L ${x0 + 16} ${s.w0 - 8} L ${x0 + 16} ${-s.w0 + 8} Z`}
            fill={f}
          />
        ))}
      {kind === "krajka" && <Lace w={s.w0} x={x0} color={s.cuff} id={id} />}
      <path d={shape} fill={s.body} />
      <path d={shape} fill={`url(#${id}s)`} />
      {/* záhyby: srpky, které se od okraje ztrácejí */}
      <g
        fill="#120a06"
        opacity={kind === "halena" || kind === "vyhrnuty" ? 0.17 : 0.32}
      >
        {[
          [104, -1, 1.25, 40, 11],
          [176, 1, 0.8, 26, 8],
          [290, -1, 1.45, 62, 14],
          [430, 1, 1.1, 48, 12],
          [610, -1, 1.5, 70, 15],
          [860, -1, 1.1, 60, 14],
          [1130, 1, 1.2, 70, 14],
        ]
          .filter(([at]) => x0 + at < L - 30)
          .map(([at, q, len, sag, th]) => {
            const e = side * q * (half(x0 + at) - 3);
            const inner = e - Math.sign(e) * len * half(x0 + at);
            return (
              <path
                key={at}
                d={`M ${x0 + at} ${e} C ${x0 + at + sag * 0.3} ${e * 0.55} ${x0 + at + sag * 0.9} ${(e + inner) / 2} ${x0 + at + sag} ${inner} C ${x0 + at + sag * 0.7 - th} ${(e + inner) / 2} ${x0 + at - th} ${e * 0.6} ${x0 + at - th * 1.6} ${e} Z`}
              />
            );
          })}
      </g>
      {/* zakončení */}
      {kind === "halena" && (
        <g>
          {[-0.7, -0.35, 0, 0.35, 0.7].map((q) => (
            <path
              key={q}
              d={`M ${x0 + 34} ${q * s.w0 * 0.94} C ${x0 + 70} ${q * s.w0 * 1.1} ${x0 + 96} ${q * s.w0 * 1.24} ${x0 + 130 - Math.abs(q) * 30} ${q * s.w0 * 1.3}`}
              stroke="#120a06"
              strokeWidth={5}
              opacity={0.24}
              fill="none"
              strokeLinecap="round"
            />
          ))}
          {[s.cuff, `url(#${id}c)`].map((f) => (
            <path
              key={f}
              d={`M ${x0 - 6} ${-s.w0 + 12} C ${x0 - 16} -28 ${x0 - 16} 28 ${x0 - 6} ${s.w0 - 12} L ${x0 + 36} ${s.w0 - 4} C ${x0 + 26} 28 ${x0 + 26} -28 ${x0 + 36} ${-s.w0 + 4} Z`}
              fill={f}
            />
          ))}
        </g>
      )}
      {(kind === "vyhrnuty" || kind === "uniforma") && (
        <g>
          {[s.cuff, `url(#${id}s)`, `url(#${id}c)`].map((f) => (
            <path
              key={f}
              d={`M ${x0 - 4} ${-s.w0 - 5} C ${x0 - 18} -34 ${x0 - 18} 34 ${x0 - 4} ${s.w0 + 5} L ${x0 + cuffW} ${s.w0 + 11} C ${x0 + cuffW - 14} 34 ${x0 + cuffW - 14} -34 ${x0 + cuffW} ${-s.w0 - 11} Z`}
              fill={f}
            />
          ))}
          <path
            d={`M ${x0 + cuffW} ${s.w0 + 11} C ${x0 + cuffW - 14} 34 ${x0 + cuffW - 14} -34 ${x0 + cuffW} ${-s.w0 - 11}`}
            stroke="#120a06"
            strokeWidth={5}
            opacity={0.45}
            fill="none"
          />
          {kind === "vyhrnuty" && (
            <path
              d={`M ${x0 + 34} ${s.w0 + 6} C ${x0 + 20} 34 ${x0 + 24} -34 ${x0 + 36} ${-s.w0 - 6}`}
              stroke="#120a06"
              strokeWidth={4}
              opacity={0.28}
              fill="none"
            />
          )}
          {kind === "uniforma" &&
            [0.42].map((q) => (
              <g key={q}>
                <circle cx={x0 + 46} cy={top(s.w0 * q)} r={11} fill="#6d5524" />
                <circle
                  cx={x0 + 44}
                  cy={top(s.w0 * q) - 2}
                  r={8}
                  fill="#c9a24e"
                />
              </g>
            ))}
        </g>
      )}
      {kind === "saty" && (
        <g>
          {[s.cuff, `url(#${id}c)`].map((f) => (
            <path
              key={f}
              d={`M ${x0 - 14} ${-s.w0 + 8} ${[0, 1, 2, 3, 4, 5]
                .map((i) => {
                  const y = -s.w0 + 8 + ((i + 1) * (2 * s.w0 - 16)) / 6;
                  return `Q ${x0 - 34} ${y - (s.w0 - 8) / 6} ${x0 - 14} ${y}`;
                })
                .join(" ")} L ${x0 + 14} ${s.w0} L ${x0 + 14} ${-s.w0} Z`}
              fill={f}
            />
          ))}
          <path
            d={`M ${x0 + 2} ${-s.w0 - 2} C ${x0 - 7} -24 ${x0 - 7} 24 ${x0 + 2} ${s.w0 + 2} L ${x0 + 24} ${s.w0 + 2} C ${x0 + 15} 24 ${x0 + 15} -24 ${x0 + 24} ${-s.w0 - 2} Z`}
            fill={s.body}
          />
        </g>
      )}
      <path
        d={edge(side)}
        stroke={rim}
        strokeWidth={5}
        fill="none"
        opacity={0.75 * n * glow}
        strokeLinecap="round"
      />
    </g>
  );
};

/** Krajkové volánky. */
const Lace: React.FC<{ w: number; x: number; color: string; id: string }> = ({
  w,
  x,
  color,
  id,
}) => {
  const layer = (x0: number, len: number, half: number, n: number) => {
    const st = (2 * half) / n;
    let d = `M ${x0} ${-half * 0.72} L ${x0 - len} ${-half} `;
    for (let i = 0; i < n; i++)
      d += `Q ${x0 - len - 20} ${-half + st * (i + 0.5)} ${x0 - len} ${-half + st * (i + 1)} `;
    return { d: `${d} L ${x0} ${half * 0.72} Z`, st };
  };
  return (
    <g>
      {[
        { x0: x + 14, len: 92, half: w * 1.02, n: 8, o: 0.2 },
        { x0: x + 14, len: 54, half: w * 1.0, n: 7, o: 0 },
      ].map((q) => {
        const l = layer(q.x0, q.len, q.half, q.n);
        return (
          <g key={q.len}>
            <path
              d={l.d}
              fill={color}
              stroke="#5b4630"
              strokeWidth={2.5}
              strokeOpacity={0.5}
            />
            <path d={l.d} fill="#5b4630" opacity={q.o} />
            <path d={l.d} fill={`url(#${id}c)`} />
            {Array.from({ length: q.n }, (_, i) => {
              const y = -q.half + l.st * (i + 0.5);
              return (
                <g key={i} stroke="#5b4630" strokeOpacity={0.45} fill="none">
                  <circle
                    cx={q.x0 - q.len - 1}
                    cy={y}
                    r={4}
                    fill="#5b4630"
                    fillOpacity={0.55}
                    stroke="none"
                  />
                  <path
                    d={`M ${q.x0 - q.len + 12} ${y} L ${q.x0 - 10} ${y * 0.78}`}
                    strokeWidth={3}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Obecná ruka: póza + pořadí vrstev. Scény používají spíš hotové pózy níže. */
/** Pootočí směr předloktí v rovině obrazu (stupně po směru hodin, před zrcadlením). */
const bendArm = (arm: V3, T: V3, R: V3, U: V3, deg: number): V3 => {
  if (!deg) return arm;
  const [ax, ay, az] = [dot(arm, R), -dot(arm, U), dot(arm, T)];
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return add(
    add(add([0, 0, 0], R, ax * c - ay * s), U, -(ax * s + ay * c)),
    T,
    az,
  );
};

/** Kde má ruka zápěstí a kam míří předloktí (souřadnice obrazu, stupně). Pro paži s loktem a ramenem. */
export const armAxis = (
  name: PoseName,
  t: number,
  p: Pick<HandProps, "x" | "y" | "scale" | "rotate" | "flip" | "tone">,
) => {
  const { x, y, scale = 1, rotate = 0, flip = false, tone = "prace" } = p;
  const q: PoseSet = POSES[name];
  const pose = lerpPose(q.a, q.b, t);
  const skin = typeof tone === "string" ? HAND_TONES[tone] : tone;
  const { origin } = solve(pose, skin);
  const T = norm(pose.view.to);
  const R = norm(cross(pose.view.up, T));
  const U = cross(T, R);
  const m = flip ? -1 : 1;
  const c = Math.cos(rotate * RAD);
  const s = Math.sin(rotate * RAD);
  const wx = -dot(origin, R) * K * scale * m;
  const wy = dot(origin, U) * K * scale;
  const a = norm(pose.arm);
  const [ax, ay] = [dot(a, R) * m, -dot(a, U)];
  return {
    wrist: { x: x + wx * c - wy * s, y: y + wx * s + wy * c },
    angle: Math.atan2(ax * s + ay * c, ax * c - ay * s) / RAD,
  };
};

export const HandRig: React.FC<
  HandProps & { pose: HandPose; order: Group[]; shadeUnder?: boolean }
> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  flip = false,
  tone = "prace",
  sleeve = "kabat",
  sleeveColors,
  opacity = 1,
  light = -110,
  glow = 1,
  warm,
  cold = 0,
  armBend = 0,
  wristBend = 0,
  armLength = 2400,
  cuffAt,
  children,
  pose,
  order,
}) => {
  const id = `h${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const skin = coldTone(
    litBy(typeof tone === "string" ? HAND_TONES[tone] : tone, warm),
    cold * 0.5,
  );
  const chill = palette(cold);
  const { fingers, thumb, origin } = solve(pose, skin);
  const g = skin.girth;
  const chub = chubby(skin);
  // směr ke světlu v souřadnicích ruky
  const la = (light - rotate) * RAD;
  const lx = Math.cos(la) * (flip ? -1 : 1);
  const ly = Math.sin(la);
  // pohled
  const T = norm(pose.view.to);
  const R = norm(cross(pose.view.up, T));
  const U = cross(T, R);
  const P = (p: V3): [number, number] => {
    const q = add(p, origin, -1);
    return [dot(q, R) * K, -dot(q, U) * K];
  };
  const ball = (p: V3, r: number): Ball => {
    const [a, b] = P(p);
    return { x: a, y: b, z: dot(p, T), r: r * K };
  };
  // dlaň a zápěstí
  const w = 0.6 + 0.4 * g;
  const palmBalls = [
    ball([-12.6 * w, 0, 0], 13.4 * g),
    ball([12.6 * w, 0, 0], 13.4 * g),
    ball([-15 * w, 14, -2], 13.6 * g),
    ball([18 * w, 13, -3], 13.4 * g),
    ball([-25 * w, 82, -2], 12.5 * g),
    ball([-7, 86, 0], 12.5 * g),
    ball([13, 82, -1], 12 * g),
    ball([28 * w, 72, -5], 11.5 * g),
    ball([25 * w, 28, -6], 14 * g),
  ];
  const arm = bendArm(norm(pose.arm), T, R, U, wristBend);
  // předloktí: zápěstí je nejužší, k lokti plynule sílí
  const sinew = Array.from({ length: 12 }, (_, i) => {
    const d = i * 19;
    const t = clamp01(d / 200);
    const r = (13.4 + 13 * t * t * (3 - 2 * t)) * g;
    const h = (12.6 + 4 * t) * w;
    return [ball(add([-h, 0, 0], arm, d), r), ball(add([h, 0, 0], arm, d), r)];
  });
  const limb = sleeve === "vyhrnuty" || sleeve === "zadny" ? 11 : 3;
  // blány mezi prsty
  const webs = [0, 1, 2].map((i) => {
    const [a, b] = [fingers[i], fingers[i + 1]];
    const at = (t: number) =>
      mix3(
        mix3(a.joints[0], a.joints[1], t),
        mix3(b.joints[0], b.joints[1], t),
        0.5,
      );
    return [ball(at(0), 9 * g), ball(at(0.34), 6.5 * g)];
  });
  const T0 = thumb.joints;
  // svaly mezi palcem a ukazováčkem
  const fork = [
    ball(mix3(T0[0], T0[1], 0.1), 14 * g),
    ball(mix3(T0[0], T0[1], 0.72), 10.5 * g),
    ball(mix3([-20, 34, -4], [-26 * w, 78, -2], 0.72), 9 * g),
    ball([-14, 34, -4], 12 * g),
  ];
  // zaoblené přechody: palec → zápěstí, malíková hrana → zápěstí, palec → ukazováček
  const bow = (a: V3, b: V3, c: V3, r0: number, r1: number, r2: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return ball(
        mix3(mix3(a, b, t), mix3(b, c, t), t),
        (1 - t) * ((1 - t) * r0 + t * r1) + t * ((1 - t) * r1 + t * r2),
      );
    });
  const fore = (side: number, d: number): V3 =>
    add([side * 12.6 * w, 0, 0], arm, d);
  const web = order.some(
    (q) =>
      q !== "obj" &&
      q.includes("palm") &&
      (q.includes("t") || q.includes("tA")),
  );
  const bows = [
    bow(
      mix3(T0[0], T0[1], 0.5),
      fore(-1, 0),
      fore(-1, 44),
      11.5 * g,
      13 * g,
      13 * g,
    ),
    bow([25 * w, 34, -6], fore(1, 0), fore(1, 40), 14 * g, 13 * g, 13 * g),
    ...(web
      ? [
          bow(
            mix3(fingers[0].joints[0], fingers[0].joints[1], 0.3),
            mix3(T0[0], fingers[0].joints[0], 0.55),
            mix3(T0[1], T0[2], 0.2),
            9.5 * g,
            9 * g,
            10.5 * g,
          ),
        ]
      : []),
  ];
  const cut = (
    l: Limb,
    a: number,
    b: number,
    open: boolean,
    soft: number,
    wait = 0.06,
  ) =>
    l.pts
      .filter((q) => q.u >= a && q.u <= b)
      .map((q) => ({
        ...ball(q.p, q.r),
        thin: l === thumb,
        ramp: open ? clamp01((q.u - a - wait) / soft) ** 1.8 : undefined,
      }));
  const F = { i: 0, m: 1, r: 2, p: 3 } as const;
  const path = (
    n: PartName,
    k: number,
    grow: number,
    dx: number,
    dy: number,
    ox = 0,
    oy = 0,
    open = false,
  ) => {
    if (n === "palm")
      return (
        hull(palmBalls, k, grow, dx, dy, ox, oy) +
        hull(fork, k, grow, dx, dy, ox, oy) +
        bows.map((q) => tube(q, k, grow, dx, dy, ox, oy)).join("") +
        webs.map((q) => tube(q, k, grow, dx, dy, ox, oy)).join("") +
        sinew
          .slice(0, limb)
          .map((q, i) => hull([...q, ...sinew[i + 1]], k, grow, dx, dy, ox, oy))
          .join("")
      );
    const l = n[0] === "t" ? thumb : fingers[F[n[0] as "i"]];
    const split = 1;
    // rovný prst navazuje krátce, přehnutý povlovně
    const [q0, q1, q2] = l.joints.map(P);
    const straight = clamp01(
      ((q1[0] - q0[0]) * (q2[0] - q1[0]) + (q1[1] - q0[1]) * (q2[1] - q1[1])) /
        (Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) *
          Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) +
          0.01),
    );
    const pts =
      n[1] === "A"
        ? cut(l, 0, split + 0.12, false, 1)
        : n[1] === "B"
          ? cut(
              l,
              split - 0.2 - 0.3 * straight,
              9,
              open,
              0.3 - 0.27 * straight,
              0.06 + 0.36 * straight,
            )
          : cut(l, 0, 9, open, n === "t" ? 0.85 : 0.28, n === "t" ? 0.2 : 0.06);
    return tube(pts, k, grow, dx, dy, ox, oy);
  };
  /** měkký lesk na hřbetu prstu; ke kořeni se vytratí */
  const sheen = (n: PartName, k: number) => {
    const l = n[0] === "t" ? thumb : fingers[F[n[0] as "i"]];
    const from = n[1] === "B" ? 0.95 : 0.3;
    const to = n[1] === "A" ? 1.1 : 2.75;
    const pts = l.pts
      .filter((q) => q.u >= from && q.u <= to)
      .map((q) => ({
        ...ball(q.p, q.r),
        r:
          q.r *
          K *
          Math.sin(Math.PI * clamp01((q.u - from) / (to - from))) ** 0.5,
        x: P(q.p)[0] + lx * 0.32 * q.r * K,
        y: P(q.p)[1] + ly * 0.32 * q.r * K,
      }));
    return pts.length > 1 ? tube(pts, k, 0, 0, 0) : "";
  };
  const has = (gr: PartName[], n: string) =>
    gr.some((q) => q === n || q === `${n}B`);

  /** oblouček přes kloub (vráska), jen na přivrácené straně */
  const crease = (
    c: V3,
    n: V3,
    s: V3,
    r: number,
    key: string,
    o: number,
    width = 3,
  ) => {
    const face = dot(n, T);
    if (face < 0.05 || chub > 0.95) return null;
    const pts = [-1, -0.5, 0, 0.5, 1].map((q) => {
      const a = q * 46 * RAD;
      return P(add(add(c, n, r * Math.cos(a)), s, r * Math.sin(a)));
    });
    return (
      <path
        key={key}
        d={`M ${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ")}`}
        stroke={skin.line}
        strokeWidth={width}
        opacity={o * 0.72 * (1 - chub) * clamp01(face * 2)}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };
  const nail = (l: Limb, key: string) => {
    const n = l.backs[2];
    const face = dot(n, T);
    if (face < 0.08) return null;
    const c = add(add(l.joints[3], l.dirs[2], -1.5), n, l.radii[3] * 0.86);
    const pts = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * 2 * Math.PI;
      const se = (v: number) => Math.sign(v) * Math.abs(v) ** 0.75;
      const q = add(
        add(c, l.dirs[2], se(Math.cos(a)) * l.radii[3] * 0.92),
        l.side,
        se(Math.sin(a)) * l.radii[3] * 0.66,
      );
      return P(add(q, n, -(Math.sin(a) ** 2) * l.radii[3] * 0.2));
    });
    return (
      <path
        key={key}
        d={`M ${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L ")} Z`}
        fill={skin.nail}
        opacity={0.5 * clamp01(face * 2.2)}
      />
    );
  };
  const curve = (pts: V3[]) => {
    const q = pts.map(P);
    return `M ${f1(q[0][0])} ${f1(q[0][1])} C ${q
      .slice(1)
      .map((p) => `${f1(p[0])} ${f1(p[1])}`)
      .join(" ")}`;
  };

  const drawGroup = (gr: PartName[], gi: number) => {
    // prst nakreslený nad dlaní z ní vyrůstá bez švu
    const open =
      !gr.includes("palm") &&
      order.slice(0, gi).some((q) => q !== "obj" && q.includes("palm"));
    const all = (
      k: number,
      grow: number,
      dx: number,
      dy: number,
      ox = 0,
      oy = 0,
    ) => gr.map((n) => path(n, k, grow, dx, dy, ox, oy, open)).join("");
    const palmFace = dot([0, 0, 1], T); // + hřbet, − dlaň
    const out: React.ReactNode[] = [];
    for (const [n, i] of Object.entries(F)) {
      if (!has(gr, n)) continue;
      const l = fingers[i];
      const mid = norm(add(l.backs[0], l.backs[1]));
      const mid2 = norm(add(l.backs[1], l.backs[2]));
      const r = l.radii;
      out.push(
        crease(l.joints[2], mid2, l.side, r[2] * 0.9, `${n}k2`, 0.32),
        crease(l.joints[1], mid, l.side, r[1] * 0.92, `${n}k1`, 0.4),
        crease(
          add(l.joints[1], l.dirs[1], 3.4),
          l.backs[1],
          l.side,
          r[1] * 0.92,
          `${n}k1b`,
          0.1 + 0.3 * skin.age,
        ),
        crease(
          add(l.joints[1], l.dirs[0], -3.4),
          l.backs[0],
          l.side,
          r[1] * 0.92,
          `${n}k1c`,
          0.05 + 0.35 * skin.age,
        ),
        crease(
          l.joints[1],
          [-mid[0], -mid[1], -mid[2]],
          l.side,
          r[1] * 0.9,
          `${n}p1`,
          0.34,
        ),
        crease(
          l.joints[2],
          [-mid2[0], -mid2[1], -mid2[2]],
          l.side,
          r[2] * 0.9,
          `${n}p2`,
          0.3,
        ),
        nail(l, `${n}n`),
      );
    }
    if (has(gr, "t")) {
      const b = norm(add(thumb.backs[1], thumb.backs[2]));
      const s = norm(cross(thumb.dirs[1], thumb.backs[1]));
      out.push(
        crease(thumb.joints[2], b, s, thumb.radii[2] * 0.9, "tk", 0.42),
        crease(
          add(thumb.joints[2], thumb.dirs[1], -3.6),
          thumb.backs[1],
          s,
          thumb.radii[2] * 0.92,
          "tk2",
          0.12 + 0.3 * skin.age,
        ),
        crease(
          thumb.joints[2],
          [-b[0], -b[1], -b[2]],
          s,
          thumb.radii[2] * 0.9,
          "tp",
          0.32,
        ),
        nail(thumb, "tn"),
      );
    }
    const palm: React.ReactNode[] = [];
    if (gr.includes("palm")) {
      if (palmFace > 0.15) {
        const o = clamp01((palmFace - 0.15) * 2);
        // šlachy a žíly
        for (let i = 0; i < 4; i++) {
          const m = MCP[i];
          palm.push(
            <path
              key={`s${i}`}
              d={curve([
                [m[0] * 0.92, m[1] - 14, 12 * g],
                [m[0] * 0.8, m[1] - 32, 13 * g],
                [m[0] * 0.66, m[1] - 46, 13 * g],
                [m[0] * 0.52, m[1] - 58, 13 * g],
              ])}
              stroke={skin.base}
              strokeWidth={3 + 2.5 * skin.age}
              opacity={o * (1 - chub) * (0.1 + 0.3 * skin.age)}
              fill="none"
              strokeLinecap="round"
            />,
          );
        }
        if (skin.age > 0.3)
          palm.push(
            <path
              key="v"
              d={`${curve([
                [22, 62, 11],
                [16, 52, 13],
                [19, 40, 14],
                [9, 22, 14],
              ])} ${curve([
                [2, 70, 13],
                [6, 60, 14],
                [8, 52, 14],
                [16, 46, 14],
              ])}`}
              stroke={skin.base}
              strokeWidth={5}
              opacity={o * 0.22 * skin.age}
              fill="none"
              strokeLinecap="round"
            />,
          );
      } else if (palmFace < -0.15) {
        const o = clamp01((-palmFace - 0.15) * 2);
        palm.push(
          <path
            key="lines"
            d={`${curve([
              [-29, 66, -12],
              [-14, 64, -14],
              [0, 44, -14],
              [2, 12, -14],
            ])} ${curve([
              [-30, 68, -12],
              [-12, 68, -14],
              [10, 56, -14],
              [26, 42, -16],
            ])} ${curve([
              [34, 66, -14],
              [20, 64, -14],
              [2, 68, -14],
              [-8, 80, -13],
            ])}`}
            stroke={skin.base}
            strokeWidth={4.5}
            opacity={o * (0.42 - 0.2 * chub)}
            fill="none"
            strokeLinecap="round"
          />,
        );
      }
    }
    return (
      <g key={gi}>
        <path d={all(1, 1.6, 0, 0)} fill={skin.line} />
        <path
          d={all(1, 0, 0, 0)}
          fill={skin.rim}
          opacity={glow * (gr.includes("palm") ? 0.9 : 0.62)}
        />
        {SHADES.map(([k, to], i) => (
          <path
            key={k}
            d={
              i === 0
                ? all(1, -2.2, 0, 0, -lx * 4.2, -ly * 4.2)
                : all(k, 0, lx * to, ly * to, -lx * 3, -ly * 3)
            }
            fill={`url(#${id}v${i})`}
          />
        ))}
        {palm}
        {gr.includes("palm") && cuff !== undefined && (
          <path d={all(1, 0, 0, 0)} fill={`url(#${id}k)`} />
        )}
        {[0.34, 0.18].map((k) => (
          <path
            key={k}
            d={gr
              .filter((n) => n !== "palm")
              .map((n) => sheen(n, k))
              .join("")}
            fill={skin.light}
            opacity={0.2}
          />
        ))}
        {out}
      </g>
    );
  };

  // rukáv podle průmětu předloktí
  const [wx, wy] = P([0, 0, 0]);
  const [ax, ay] = P(arm);
  const al = Math.hypot(ax - wx, ay - wy) || 1;
  const e = [(ax - wx) / al, (ay - wy) / al];
  const short = Math.max(0.55, Math.min(1, al / K));
  // světlo napříč rukou (ne podél paže, tam by ruku rozpůlilo)
  const [hx, hy] = P([0, 50, -8]);
  const along = lx * e[0] + ly * e[1];
  const [nx, ny] = [lx - along * e[0], ly - along * e[1]];
  const across = Math.hypot(nx, ny);
  const [gx, gy] = [(nx / (across || 1)) * 95, (ny / (across || 1)) * 95];
  const raw = { ...SLEEVES[sleeve], ...sleeveColors };
  const look = {
    ...raw,
    body: chill(raw.body),
    lit: chill(raw.lit),
    cuff: chill(raw.cuff),
  };
  const ang = Math.atan2(e[1], e[0]) / RAD + armBend;
  const cuff = cuffAt ?? (sleeve === "zadny" ? undefined : raw.from * short);
  const cr = Math.cos(ang * RAD);
  const sr = Math.sin(ang * RAD);
  const lit = -sr * lx + cr * ly;
  // plynulé světlo přes celou ruku jako na tváři; každá vrstva prstu má k němu svůj díl stínu
  const tones: [string, string][] = [
    ["0%", mixHex(skin.mid, skin.light, across)],
    ["45%", skin.mid],
    [
      "100%",
      mixHex(skin.mid, skin.base, (0.18 + 0.78 * across) * (1 - 0.45 * chub)),
    ],
  ];
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${(flip ? -1 : 1) * scale} ${scale})`}
      opacity={opacity}
    >
      <defs>
        {SHADES.map(([k, , dark], i) => (
          <linearGradient
            key={k}
            id={`${id}v${i}`}
            gradientUnits="userSpaceOnUse"
            x1={hx + gx}
            y1={hy + gy}
            x2={hx - gx}
            y2={hy - gy}
          >
            {tones.map(([at, c]) => (
              <stop
                key={at}
                offset={at}
                stopColor={mixHex(c, skin.base, dark)}
              />
            ))}
          </linearGradient>
        ))}
        {cuff !== undefined && (
          <linearGradient
            id={`${id}k`}
            gradientUnits="userSpaceOnUse"
            x1={wx + e[0] * cuff}
            y1={wy + e[1] * cuff}
            x2={wx + e[0] * (cuff - 78)}
            y2={wy + e[1] * (cuff - 78)}
          >
            <stop offset="0%" stopColor={skin.line} stopOpacity={0.62} />
            <stop offset="45%" stopColor={skin.line} stopOpacity={0.2} />
            <stop offset="100%" stopColor={skin.line} stopOpacity={0} />
          </linearGradient>
        )}
      </defs>
      {order.map((gr, i) => (
        <React.Fragment key={i}>
          {gr === "obj" ? <g>{children}</g> : drawGroup(gr, i)}
          {gr !== "obj" && gr.includes("palm") && sleeve !== "zadny" && (
            <g transform={`translate(${f1(wx)} ${f1(wy)}) rotate(${f1(ang)})`}>
              <Sleeve
                look={{ ...look, from: look.from * short }}
                kind={sleeve}
                lit={lit}
                length={armLength}
                rim={skin.rim}
                glow={glow}
                id={id}
              />
            </g>
          )}
        </React.Fragment>
      ))}
    </g>
  );
};

// ───────────────────────── pózy ─────────────────────────

const REST: HandPose = {
  fingers: [
    [10, 14, 8, -4],
    [8, 14, 8, 0],
    [10, 16, 9, 3],
    [14, 18, 10, 9],
  ],
  thumb: {
    root: [-0.62, 0.72, -0.4],
    to: [-48, 96, -24],
    pole: [-0.6, 0.1, 0.8],
  },
  view: { to: [-0.5, 0.25, 0.8], up: [0.2, 0.85, 0.4] },
  arm: [0, -1, 0],
  origin: [0, 60, -10],
};
type PoseSet = { a: HandPose; b: HandPose; order: Group[] };
const v = (p: HandPose, q: Partial<HandPose>): HandPose => ({ ...p, ...q });

const FIST: HandPose = {
  fingers: [
    [58, 88, 52, -2],
    [60, 92, 54, 0],
    [62, 92, 54, 2],
    [66, 88, 52, 5],
  ],
  thumb: {
    root: [-0.42, 0.66, -0.62],
    to: [-2, 96, -58],
    pole: [-1, 0.6, -0.3],
  },
  view: { to: [-0.35, 0.1, -1], up: [0, 1, 0.1] },
  arm: [0.1, -1, -0.1],
  origin: [0, 90, -24],
};
const FIST_OPEN = v(FIST, {
  fingers: [
    [30, 40, 25, -5],
    [30, 44, 26, 0],
    [32, 46, 26, 4],
    [36, 46, 28, 10],
  ],
  thumb: { root: [-0.7, 0.6, -0.4], to: [-54, 96, -50], pole: [-1, 0.3, 0.3] },
});
const PINCH: HandPose = {
  fingers: [
    [46, 52, 26, -4],
    [52, 58, 34, 0],
    [60, 66, 38, 3],
    [68, 66, 38, 8],
  ],
  thumb: {
    root: [-0.5, 0.62, -0.66],
    to: "pinch",
    pole: [-0.9, 0.1, -0.5],
    gap: 3,
  },
  view: { to: [-1, 0, 0.35], up: [0.2, 0.25, 1] },
  arm: [0.05, -1, 0.05],
  origin: "pinch",
};
const OPEN = v(REST, {
  fingers: [
    [14, 16, 10, -5],
    [12, 18, 12, 0],
    [14, 20, 12, 4],
    [18, 22, 12, 11],
  ],
  thumb: {
    root: [-0.72, 0.6, -0.42],
    to: [-74, 88, -38],
    pole: [-0.5, 0.2, 0.8],
  },
  view: { to: [-0.25, -0.62, -0.75], up: [0, 0.75, -0.65] },
  arm: [0, -1, -0.1],
  origin: [0, 58, -14],
});
const CUPPED = v(OPEN, {
  fingers: [
    [48, 58, 30, -3],
    [48, 62, 32, 0],
    [50, 64, 32, 3],
    [54, 62, 32, 7],
  ],
  thumb: {
    root: [-0.5, 0.66, -0.6],
    to: [-40, 96, -58],
    pole: [-0.9, 0.3, 0.1],
  },
});
/** Dlaň nahoru při pohledu z boku (od palce), prsty míří doprava. */
const SIDE: Partial<HandPose> = {
  view: { to: [-0.8, 0.05, -0.6], up: [0, 0, -1] },
  origin: [0, 70, -16],
};
const POINT = v(REST, {
  fingers: [
    [12, 12, 7, -3],
    [56, 78, 40, 0],
    [62, 82, 42, 2],
    [66, 80, 42, 5],
  ],
  thumb: { root: [-0.5, 0.7, -0.5], to: [-18, 100, -36], pole: [-1, 0.2, 0.2] },
  view: { to: [-0.8, 0.05, 0.6], up: [0.3, 0.55, 0.75] },
  origin: "tip",
});
const BABY = v(FIST, {
  fingers: [
    [38, 66, 44, -4],
    [40, 68, 46, 0],
    [42, 68, 46, 4],
    [46, 66, 44, 8],
  ],
  thumb: {
    root: [-0.5, 0.6, -0.62],
    to: [-14, 84, -62],
    pole: [-1, 0.6, -0.2],
  },
  origin: [0, 84, -32],
});

/**
 * Pravá pěst kolem násady při úderu, hřbet k divákovi: palec a ukazovák u hlavy nástroje, malík u konce násady.
 * Hlava nástroje míří v obraze DOPRAVA, předloktí přichází zleva shora. Úhel násady k předloktí 90° + HAFT.
 */
const HAFT = 46 * RAD;
const HAMMER: HandPose = {
  fingers: [
    [58, 92, 56, 10],
    [62, 94, 56, 10],
    [66, 94, 56, 9],
    [70, 90, 54, 9],
  ],
  thumb: {
    root: [-0.62, 0.7, -0.3],
    to: [-30, 104, -46],
    pole: [-0.7, 0.2, 0.7],
  },
  view: { to: [-0.1, 0.1, 1], up: [-Math.sin(HAFT), -Math.cos(HAFT), 0] },
  arm: [0, -1, 0.05],
  origin: [0, 80, -26],
};
const HAMMER_LOOSE = v(HAMMER, {
  fingers: [
    [52, 84, 50, 10],
    [54, 80, 48, 10],
    [54, 76, 46, 10],
    [54, 72, 44, 10],
  ],
});

export const POSES = {
  hammer: {
    a: HAMMER_LOOSE,
    b: HAMMER,
    order: [
      ["pB"],
      ["rB"],
      ["mB"],
      ["iB"],
      ["tB"],
      "obj",
      ["palm", "tA", "iA", "mA", "rA", "pA"],
    ],
  },
  rest: {
    a: REST,
    b: v(REST, {
      fingers: [
        [24, 40, 22, -4],
        [22, 42, 24, 0],
        [24, 44, 24, 3],
        [30, 44, 24, 8],
      ],
      thumb: { ...REST.thumb, to: [-44, 94, -34] },
    }),
    order: [["palm", "t", "i", "m", "r", "p"], "obj"],
  },
  /** z volně položené ruky (`rest`) do dlaně přitisknuté na záda: hřbet rovně k divákovi, prsty u sebe */
  lay: {
    a: REST,
    b: v(REST, {
      fingers: [
        [7, 12, 7, 2.5],
        [6, 11, 6, 0.5],
        [7, 12, 7, -1.5],
        [10, 14, 9, -3.5],
      ],
      thumb: { ...REST.thumb, to: [-50, 122, -12] },
      view: { to: [-0.12, 0.05, 1], up: [0.2, 0.95, 0.1] },
    }),
    order: [["palm", "t", "i", "m", "r", "p"], "obj"],
  },
  /** ruka shora (jako `rest`), která mezi palec a ukazováček zachytí nit; konec niti patří za prsty */
  catch: {
    a: v(REST, {
      fingers: [
        [17, 27, 15, -4],
        [15, 28, 16, 0],
        [17, 30, 16, 3],
        [22, 31, 17, 8],
      ],
    }),
    b: v(REST, {
      fingers: [
        [38, 46, 26, -3],
        [46, 54, 32, 0],
        [54, 60, 36, 3],
        [60, 62, 36, 7],
      ],
      thumb: { ...REST.thumb, to: [-34, 128, -52] },
    }),
    order: [["palm", "t", "i", "m", "r", "p"], "obj"],
  },
  grip: {
    a: FIST_OPEN,
    b: FIST,
    order: [
      ["palm", "tA", "iA", "mA", "rA", "pA"],
      "obj",
      ["pB"],
      ["rB"],
      ["mB"],
      ["iB"],
      ["t"],
    ],
  },
  baby: {
    a: v(BABY, { fingers: FIST_OPEN.fingers, thumb: FIST_OPEN.thumb }),
    b: BABY,
    order: [
      ["palm", "tA", "iA", "mA", "rA", "pA"],
      "obj",
      ["pB"],
      ["rB"],
      ["mB"],
      ["iB"],
      ["t"],
    ],
  },
  pinch: {
    a: v(PINCH, { thumb: { ...PINCH.thumb, gap: 26 } }),
    b: PINCH,
    order: [["p"], ["r"], ["m"], ["palm", "i", "tA"], "obj", ["t"]],
  },
  /** pustí drobnou věc a položí se shora (první a druhá půle pohybu se liší jen pořadím prstů) */
  releaseA: {
    a: v(PINCH, { origin: REST.origin }),
    b: REST,
    order: [["p"], ["r"], ["m"], ["palm", "i", "tA"], "obj", ["t"]],
  },
  releaseB: {
    a: v(PINCH, { origin: REST.origin }),
    b: REST,
    order: [["palm", "t", "i", "m", "r", "p"], "obj"],
  },
  palm: {
    a: OPEN,
    b: CUPPED,
    order: [
      ["palm", "t", "iA", "mA", "rA", "pA"],
      "obj",
      ["iB"],
      ["mB"],
      ["rB"],
      ["pB"],
    ],
  },
  palmSide: {
    a: v(OPEN, {
      ...SIDE,
      thumb: {
        root: [-0.6, 0.66, -0.5],
        to: [-40, 100, -34],
        pole: [-0.9, 0.1, 0.4],
      },
    }),
    b: v(CUPPED, {
      ...SIDE,
      fingers: [
        [36, 46, 26, -3],
        [38, 50, 28, 0],
        [42, 54, 28, 3],
        [46, 54, 28, 7],
      ],
      thumb: {
        root: [-0.55, 0.62, -0.6],
        to: [-24, 98, -52],
        pole: [-0.9, 0.3, 0.1],
      },
    }),
    order: [
      ["palm", "tA", "iA", "mA", "rA", "pA"],
      ["p"],
      ["r"],
      ["m"],
      ["i"],
      "obj",
      ["t"],
    ],
  },
  write: {
    a: v(PINCH, {
      fingers: [
        [48, 44, 18, -4],
        [56, 54, 26, 0],
        [66, 66, 30, 3],
        [74, 66, 30, 7],
      ],
      thumb: { ...PINCH.thumb, gap: 7 },
      view: { to: [-1, 0.1, 0.45], up: [0.3, 0.45, 0.8] },
      arm: [0.05, -1, -0.1],
    }),
    b: v(PINCH, {
      fingers: [
        [40, 54, 22, -4],
        [48, 64, 30, 0],
        [64, 68, 30, 3],
        [72, 68, 30, 7],
      ],
      thumb: { ...PINCH.thumb, gap: 7 },
      view: { to: [-1, 0.1, 0.45], up: [0.3, 0.45, 0.8] },
      arm: [0.05, -1, -0.1],
    }),
    order: [["p"], ["r"], ["m"], ["palm", "i", "tA"], "obj", ["t"]],
  },
  point: {
    a: POINT,
    b: v(POINT, {
      fingers: [
        [30, 26, 14, -3],
        POINT.fingers[1],
        POINT.fingers[2],
        POINT.fingers[3],
      ],
    }),
    order: [["p"], ["r"], ["m"], ["palm", "i", "tA"], ["t"], "obj"],
  },
} satisfies Record<string, PoseSet>;
export type PoseName = keyof typeof POSES;

/** Libovolná póza ze seznamu POSES; `t` 0–1 ji rozhýbe. */
export const Hand: React.FC<HandProps & { name: PoseName; t?: number }> = ({
  name,
  t = 0,
  ...p
}) => {
  const q: PoseSet = POSES[name];
  return <HandRig {...p} pose={lerpPose(q.a, q.b, t)} order={q.order} />;
};

// ───────────────────────── hotové pózy ─────────────────────────

/** 1) Pěst kolem držadla. Držadlo = vodorovně podél osy x bodem (0, 0), tloušťka 30–44. Předloktí jde dolů. */
export const GripHand: React.FC<HandProps & { grip?: number }> = ({
  grip = 1,
  ...p
}) => <Hand {...p} name="grip" t={grip} />;

/** 1b) Drobná věc mezi palcem a ukazováčkem v (0, 0). Předloktí jde doprava. */
export const PinchHand: React.FC<HandProps & { grip?: number }> = ({
  grip = 1,
  ...p
}) => <Hand {...p} name="pinch" t={grip} />;

/** 2) Otevřená dlaň; předmět leží v (0, 0). view „celne“ = prsty vzhůru, „zboku“ = dlaň vodorovně, prsty doprava. */
export const OpenHand: React.FC<
  HandProps & { close?: number; view?: "celne" | "zboku" }
> = ({ close = 0, view = "celne", ...p }) => (
  <Hand {...p} name={view === "celne" ? "palm" : "palmSide"} t={close} />
);

/** 3) Ruka položená shora (stůl, rameno, trám). (0, 0) = střed dlaně, prsty míří nahoru doleva; press 0–1 = stisk. */
export const RestHand: React.FC<HandProps & { press?: number }> = ({
  press = 0,
  ...p
}) => <Hand {...p} name="rest" t={press} />;

/**
 * 4) Píšící ruka. (0, 0) = HROT pera na papíru. stroke 0–1 = tah prstů (kmitej jím při psaní), lift = zvednutí hrotu v jednotkách ruky.
 * children = vlastní pero: kresli je po ose x, hrot v (0, 0), tělo do kladných x.
 */
export const WriteHand: React.FC<
  HandProps & { stroke?: number; lift?: number; pen?: "brk" | "pero" | "tuzka" }
> = ({
  stroke = 0.5,
  lift = 0,
  pen = "brk",
  x,
  y,
  scale = 1,
  rotate = 0,
  flip,
  children,
  ...p
}) => {
  const a = -56 + (stroke - 0.5) * 7;
  const reach = 70;
  return (
    <g
      transform={`translate(${x} ${y - lift * scale}) rotate(${rotate}) scale(${(flip ? -1 : 1) * scale} ${scale})`}
    >
      <Hand
        {...p}
        light={
          flip ? -180 - (p.light ?? -110) + rotate : (p.light ?? -110) - rotate
        }
        name="write"
        t={stroke}
        x={reach * Math.cos(a * RAD)}
        y={reach * Math.sin(a * RAD)}
      >
        <g transform={`rotate(${a}) translate(${-reach} 0)`}>
          {children ?? <Pen kind={pen} cold={p.cold} />}
        </g>
      </Hand>
    </g>
  );
};

/** Pero po ose x: hrot v (0, 0), tělo doprava. */
export const Pen: React.FC<{
  kind?: "brk" | "pero" | "tuzka";
  cold?: number;
}> = ({ kind = "brk", cold }) => {
  const c = palette(cold);
  if (kind === "tuzka")
    return (
      <g>
        <path d="M 0 0 L 34 -9 L 34 9 Z" fill={c("#d9b98a")} />
        <path d="M 0 0 L 12 -3.2 L 12 3.2 Z" fill={c("#2a2420")} />
        <path d="M 34 -9 H 300 V 9 H 34 Z" fill={c("#6d2a22")} />
        <path d="M 34 -9 H 300 V -3 H 34 Z" fill={c("#b2584a")} />
      </g>
    );
  if (kind === "pero")
    return (
      <g>
        <path
          d="M 0 0 C 14 -8 28 -9 44 -7 L 44 7 C 28 9 14 8 0 0 Z"
          fill={c("#8d8a80")}
        />
        <path d="M 2 0 C 16 -7 28 -8 44 -6 L 44 -1 Z" fill={c("#e6dfc8")} />
        <path
          d="M 40 -8 C 140 -13 240 -9 320 -4 C 326 -2 326 2 320 4 C 240 9 140 13 40 8 Z"
          fill={c("#2a1913")}
        />
        <path
          d="M 44 -7 C 140 -11 240 -7 318 -3 L 318 -1 C 220 -4 130 -6 44 -3 Z"
          fill={c("#a8785a")}
        />
        <rect x={40} y={-9} width={16} height={18} rx={3} fill={c("#b08d47")} />
      </g>
    );
  return (
    <g>
      {/* prapor brku, mírně prohnutý */}
      <path
        d="M 236 -12 C 280 -44 340 -60 404 -62 C 466 -63 512 -54 548 -36 C 528 -31 516 -25 508 -17 C 514 -10 518 -6 524 0 C 460 14 380 14 300 4 L 286 12 C 270 6 250 0 236 -4 Z"
        fill={c("#b9ab8c")}
      />
      <path
        d="M 236 -12 C 280 -44 340 -60 404 -62 C 466 -63 512 -54 548 -36 C 440 -36 330 -28 236 -12 Z"
        fill={c("#f3ead2")}
      />
      <path
        d="M 290 -20 L 318 -44 M 336 -25 L 366 -52 M 386 -29 L 418 -56 M 438 -32 L 468 -53 M 306 -15 L 334 0 M 358 -21 L 390 3 M 416 -26 L 448 3"
        stroke={c("#8d7c5c")}
        strokeWidth={2.5}
        opacity={0.55}
        fill="none"
      />
      {/* stvol a seříznutý hrot */}
      <path
        d="M 0 0 C 12 -5 22 -7 36 -7 L 180 -9 C 310 -24 430 -37 548 -36 C 440 -32 310 -16 180 2 L 34 6 C 22 6 10 4 0 0 Z"
        fill={c("#cdbd94")}
      />
      <path
        d="M 14 -4 C 60 -8 120 -7 180 -8 C 310 -23 430 -36 540 -36"
        stroke={c("#fff6dd")}
        strokeWidth={3}
        fill="none"
      />
      <path
        d="M 0 0 C 10 -4 20 -5 30 -4 L 28 3 C 18 4 8 3 0 0 Z"
        fill={c("#2a2018")}
      />
    </g>
  );
};

/** 5) Ukazující ruka. (0, 0) = bříško ukazováčku; posouvej x po řádku. press 0–1 = přimáčknutí prstu. */
export const PointHand: React.FC<HandProps & { press?: number }> = ({
  press = 0,
  ...p
}) => <Hand {...p} name="point" t={press} />;

type Pair = {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  light?: number;
  glow?: number;
  warm?: string;
  cold?: number;
  tone?: HandToneName | HandSkin;
  sleeve?: SleeveKind;
  sleeveColors?: Partial<SleeveLook>;
  children?: React.ReactNode;
};

/**
 * 6) Obě ruce při práci. kind „provaz“ = špetky proti sobě, „cepice“ = pěsti shora na lemu.
 * phase = plynule rostoucí čas (1 = jeden cyklus); spread = vzdálenost rukou. children = předmět mezi rukama, (0, 0) uprostřed.
 */
export const TwistHands: React.FC<
  Pair & {
    phase: number;
    spread?: number;
    kind?: "provaz" | "cepice";
    /** 0–1 prsty čepici pustí a otevřou se */
    open?: number;
    /** o kolik se ruce stáhnou dolů, předmět zůstane na místě */
    drop?: number;
  }
> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  opacity = 1,
  light = -110,
  phase,
  spread = 150,
  kind = "provaz",
  open = 0,
  drop = 0,
  children,
  ...p
}) => {
  const s = Math.sin(phase * 2 * Math.PI);
  const c = Math.cos(phase * 2 * Math.PI);
  const hat = kind === "cepice";
  const L = light - rotate;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      opacity={opacity}
    >
      {children}
      {[-1, 1].map((q) => {
        const k = q * s;
        return hat ? (
          <Hand
            key={q}
            {...p}
            name="grip"
            t={(0.86 + 0.14 * k) * (1 - 0.45 * open)}
            flip={q < 0}
            x={q * (spread + 5 * c)}
            y={k * 5 + drop}
            rotate={q * (-24 + 7 * k)}
            light={L}
          />
        ) : (
          <Hand
            key={q}
            {...p}
            name="pinch"
            t={0.86 + 0.14 * k}
            flip={q < 0}
            x={q * (spread + 8 * c)}
            y={k * 9}
            rotate={q * (6 + 9 * k)}
            light={L}
          />
        );
      })}
    </g>
  );
};

/**
 * 7) Dětská ruka chytí velký ukazováček. (0, 0) = bříško velkého prstu; velká ruka přichází zprava, dětská zdola zleva.
 * hold 0 → 1 = ručička se otevřená přiblíží a sevře.
 */
export const BabyGrip: React.FC<
  Pair & {
    hold: number;
    babyTone?: HandToneName | HandSkin;
    babySleeve?: SleeveKind;
    babyScale?: number;
  }
> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  opacity = 1,
  light = -110,
  hold,
  babyTone = "dite",
  babySleeve = "halena",
  babyScale = 0.5,
  tone = "prace",
  sleeve = "kabat",
  sleeveColors,
  glow,
  warm,
  cold,
}) => {
  const near = clamp01(hold / 0.55);
  const e = near * near * (3 - 2 * near);
  const shut = clamp01((hold - 0.45) / 0.55);
  const bx = 34 - (1 - e) * 90;
  const by = 12 + (1 - e) * 120;
  const br = 24 - (1 - e) * 16;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      opacity={opacity}
    >
      <Hand
        name="baby"
        t={shut * shut * (3 - 2 * shut)}
        x={bx}
        y={by}
        rotate={br}
        scale={babyScale}
        tone={babyTone}
        sleeve={babySleeve}
        light={light - rotate}
        glow={glow}
        warm={warm}
        cold={cold}
        armLength={900}
      >
        {/* velká ruka v soustavě obrazu, aby ležela mezi dlaní a prstíky */}
        <g
          transform={`scale(${1 / babyScale}) rotate(${-br}) translate(${-bx} ${-by})`}
        >
          <Hand
            name="point"
            t={0.35}
            x={0}
            y={0}
            tone={tone}
            sleeve={sleeve}
            sleeveColors={sleeveColors}
            light={light - rotate}
            glow={glow}
            warm={warm}
            cold={cold}
          />
        </g>
      </Hand>
    </g>
  );
};

/**
 * 8) Ruka s razítkem. (0, 0) = střed otisku na papíru. press 0 = zvednuté (o `height`), 1 = přitisknuté.
 * Otisk na papíru kreslí scéna sama pod rukou. children = jiný předmět se svislým držadlem.
 */
export const StampHand: React.FC<
  HandProps & { press: number; height?: number }
> = ({
  press,
  height = 190,
  x,
  y,
  scale = 1,
  rotate = 0,
  flip = false,
  light = -110,
  children,
  ...p
}) => {
  const up = 1 - press;
  return (
    <g
      transform={`translate(${x} ${y - up * height * scale}) rotate(${rotate + up * (flip ? 9 : -9)}) scale(${(flip ? -1 : 1) * scale} ${scale})`}
    >
      <Hand
        {...p}
        name="grip"
        t={1}
        x={0}
        y={-158}
        rotate={-90}
        light={flip ? -180 - light + rotate : light - rotate}
      >
        <g transform="rotate(90) translate(0 158)">
          {children ?? <Stamp cold={p.cold} />}
        </g>
      </Hand>
    </g>
  );
};

/** Úřední razítko: (0, 0) = střed gumy na papíru, držadlo vzhůru, výška 300. */
export const Stamp: React.FC<{ cold?: number }> = ({ cold }) => {
  const c = palette(cold);
  return (
    <g>
      <path d="M -78 -22 H 78 L 74 0 H -74 Z" fill={c("#241c1e")} />
      <path
        d="M -84 -52 H 84 C 88 -52 90 -48 90 -44 V -26 C 90 -22 88 -20 84 -20 H -84 C -88 -20 -90 -22 -90 -26 V -44 C -90 -48 -88 -52 -84 -52 Z"
        fill={c("#5c3a22")}
      />
      <path
        d="M -84 -52 H 84 C 88 -52 90 -48 90 -44 H -90 C -90 -48 -88 -52 -84 -52 Z"
        fill={c("#c08a54")}
      />
      <path
        d="M -34 -52 C -26 -66 -18 -76 -18 -96 V -236 C -38 -246 -44 -266 -38 -282 C -28 -304 28 -304 38 -282 C 44 -266 38 -246 18 -236 V -96 C 18 -76 26 -66 34 -52 Z"
        fill={c("#4a2d1b")}
      />
      <path
        d="M -28 -54 C -20 -68 -13 -78 -13 -96 V -238 C -32 -248 -37 -264 -32 -279 C -24 -296 4 -299 16 -293 C -8 -288 -16 -268 -5 -244 C -1 -220 -1 -110 -4 -92 C -8 -74 -14 -62 -18 -54 Z"
        fill={c("#a87044")}
      />
    </g>
  );
};

/**
 * 9) Předání. (0, 0) = předmět. pass 0 → 1: podávající (zleva shora) přinese předmět, vloží ho do dlaně (zprava) a odtáhne se.
 * children = předmět kolem (0, 0), velký zhruba 60–160.
 */
export const HandOver: React.FC<
  Pair & {
    pass: number;
    toTone?: HandToneName | HandSkin;
    toSleeve?: SleeveKind;
    toSleeveColors?: Partial<SleeveLook>;
    /** kde předmět přistane vůči (0, 0) dlaně */
    lay?: { x: number; y: number };
    /** 0–1 dávající ruka po předání odejde nahoru doleva až mimo obraz */
    leave?: number;
  }
> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
  opacity = 1,
  light = -110,
  glow,
  warm,
  cold,
  pass,
  tone = "prace",
  sleeve = "kabat",
  sleeveColors,
  toTone = "zena",
  toSleeve = "saty",
  toSleeveColors,
  lay = { x: -14, y: -22 },
  leave = 0,
  children,
}) => {
  const ease = (t: number) => t * t * (3 - 2 * t);
  const bring = ease(clamp01(pass / 0.42));
  const let_ = ease(clamp01((pass - 0.5) / 0.2));
  const away = ease(clamp01((pass - 0.6) / 0.4));
  const shut = ease(clamp01((pass - 0.55) / 0.35));
  const ox = -190 * (1 - bring);
  const oy = -150 * (1 - bring);
  const hx = ox - 330 * away - 420 * leave;
  const hy = oy - 250 * away - 330 * leave;
  const L = light - rotate;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      opacity={opacity}
    >
      <Hand
        name="palmSide"
        t={shut * 0.55}
        flip
        x={0}
        y={26 * (1 - bring)}
        tone={toTone}
        sleeve={toSleeve}
        sleeveColors={toSleeveColors}
        light={L}
        glow={glow}
        warm={warm}
        cold={cold}
      >
        <g
          transform={`scale(-1 1) translate(${lay.x} ${lay.y - 26 * (1 - bring)})`}
        >
          <Hand
            name="pinch"
            t={1 - let_}
            flip
            x={hx}
            y={hy}
            rotate={14}
            tone={tone}
            sleeve={sleeve}
            sleeveColors={sleeveColors}
            light={L}
            glow={glow}
            warm={warm}
            cold={cold}
          >
            <g
              transform={`rotate(14) scale(-1 1) translate(${ox - hx} ${oy - hy})`}
            >
              {children}
            </g>
          </Hand>
        </g>
      </Hand>
    </g>
  );
};
