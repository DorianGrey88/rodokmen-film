/**
 * Souvislé otočení hlavy z profilu k divákovi a zpátky.
 * Není to výměna dvou obličejů: každý bod hlavy má hloubku a celá hlava se otáčí kolem svislé osy o úhel θ.
 * Při θ = 0 vychází přesně profil z Person, takže rozjezd ani dojezd nemají šev.
 *  – obrys vpravo = to, co právě vyčnívá víc: střední čára profilu (nos, rty, brada), nebo vzdálenější tvář;
 *  – druhé oko a obočí jsou oříznuté kořenem nosu, vynořují se zpoza něj;
 *  – vlasy, ucho, vousy a krk jedou s hlavou.
 * Platí pro dospělého muže bez pokrývky hlavy a bez vrásek (věk do 0,45).
 *   <Person … turned={headTurn(turn, look)} blink={turnBlink(frame, from)} />
 */
import React from "react";
import { mixHex } from "../components/cinema/Hands";
import type { HeadTurn } from "../components/cinema/Portraits";

const INK = "#120c09";
const SKIN = "#c4946c";
/** úhel otočení při turn = 1 */
const MAX = (58 * Math.PI) / 180;
/** svislá osa krku a střed lebky v souřadnicích hlavy */
const AXIS = -30;
const MID = -8;
/** poloviční šířka lebky ku poloviční délce */
const WIDE = 0.78;

type Pt = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const soft = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const f1 = (v: number) => v.toFixed(2);
const poly = (p: Pt[]) => p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L ");

/** tvář bez nosu a rtů: [výška, kam sahá dopředu, poloviční šířka] */
const MASK: [number, number, number][] = [
  [-20, 112, 93.6],
  [2, 106, 89],
  [26, 106, 90],
  [50, 106, 86],
  [76, 106, 76],
  [100, 105, 64],
  [118, 100, 54],
  [130, 95, 45],
  [138, 89, 33],
  [144, 78, 10],
];
const maskAt = (y: number) => {
  const m = MASK;
  if (y <= m[0][0]) return m[0].slice(1);
  if (y >= m[m.length - 1][0]) return m[m.length - 1].slice(1);
  const i = m.findIndex((r) => r[0] > y) - 1;
  const slope = (j: number, c: number) => {
    const a = m[Math.max(0, j - 1)];
    const b = m[Math.min(m.length - 1, j + 1)];
    return (b[c] - a[c]) / (b[0] - a[0]);
  };
  const h = m[i + 1][0] - m[i][0];
  const t = (y - m[i][0]) / h;
  return [1, 2].map(
    (c) =>
      (2 * t ** 3 - 3 * t ** 2 + 1) * m[i][c] +
      (t ** 3 - 2 * t ** 2 + t) * h * slope(i, c) +
      (3 * t ** 2 - 2 * t ** 3) * m[i + 1][c] +
      (t ** 3 - t ** 2) * h * slope(i + 1, c),
  );
};

/** členění vzdálenějšího obrysu [výška, px]: prohlubeň u oka, lícní kost, propadlá tvář, ústní část, brada */
const RELIEF: [number, number][] = [
  [-20, 0],
  [4, -1],
  [30, 5],
  [54, 3.5],
  [76, 1],
  [92, 2.5],
  [106, 1],
  [122, 3.5],
  [136, 2.5],
  [144, 0],
];
const reliefAt = (y: number) => {
  const i = RELIEF.findIndex((r) => r[0] > y);
  if (i <= 0) return 0;
  const [a, b] = [RELIEF[i - 1], RELIEF[i]];
  return lerp(a[1], b[1], soft(a[0], b[0], y));
};

/** prostor hlavy při daném otočení */
const space = (turn: number) => {
  const th = MAX * turn;
  const cos = Math.cos(th);
  const sin = Math.sin(th);
  const mid = AXIS + (MID - AXIS) * cos;
  const wide = Math.hypot(cos, WIDE * sin);
  return {
    sin,
    /** bod hlavy: x dopředu, z směrem k nám (vzdálenější strana má z záporné) */
    at: (x: number, z = 0) => AXIS + (x - AXIS) * cos - z * sin,
    /** obrys lebky */
    rim: (x: number) => mid + (x - MID) * wide,
    /** kam v téhle výšce sahá vzdálenější tvář */
    far: (y: number) => {
      const [front, half] = maskAt(y);
      return (
        mid +
        Math.hypot((front - MID) * cos, half * sin) +
        reliefAt(y) * turn * turn
      );
    },
    /** nos a rty se zkracují o něco víc než celá hlava, jinak by tříčtvrteční pohled vypadal jako karikatura */
    ridge: (x: number, y: number) => {
      const front = Math.min(x, maskAt(y)[0]);
      return AXIS + (front + (x - front) * (1 - 0.3 * turn) - AXIS) * cos;
    },
    /** bod na povrchu bližší strany hlavy (vlasy, ucho) */
    skin: (x: number, y: number) => {
      const u = (x - MID) / 122;
      const v = Math.min(0, y + 30) / 122;
      // na obrysu je posun nulový, uprostřed největší; dopředu se povrch stáčí rychleji než k týlu
      const bulge =
        Math.max(0, 1 - u * u - v * v) ** lerp(1, 0.6, soft(-60, 30, x));
      return (
        mid +
        (x - MID) * wide -
        74 * (1 - 0.35 * soft(50, 115, y)) * sin * bulge
      );
    },
  };
};

/** mrknutí, které doprovází pohyb hlavy (0–1, vrchol 4 snímky po `from`) */
export const turnBlink = (frame: number, from: number) =>
  soft(from, from + 4, frame) * (1 - soft(from + 5, from + 12, frame));

type Move = (x: number, y: number) => number | Pt;
/** posune body všech cest (jen absolutní M L C Q); `fade` = zeslabí tahy téhle barvy */
const warp = (
  node: React.ReactNode,
  move: Move,
  fade?: { color?: string; width?: number; k: number },
): React.ReactNode =>
  React.Children.map(node, (n) => {
    if (
      !React.isValidElement<{
        d?: string;
        stroke?: string;
        strokeOpacity?: number;
        strokeWidth?: number;
        children?: React.ReactNode;
      }>(n)
    )
      return n;
    const { d, stroke, strokeOpacity = 1, strokeWidth, children } = n.props;
    return React.cloneElement(
      n,
      d
        ? {
            ...(fade &&
            (fade.color ? stroke === fade.color : fade.width === strokeWidth)
              ? { strokeOpacity: strokeOpacity * fade.k }
              : {}),
            d: d.replace(
              /(-?\d+(?:\.\d+)?(?:e-?\d+)?)[ ,]+(-?\d+(?:\.\d+)?(?:e-?\d+)?)/g,
              (_, x: string, y: string) => {
                const to = move(+x, +y);
                return typeof to === "number"
                  ? `${f1(to)} ${y}`
                  : `${f1(to[0])} ${f1(to[1])}`;
              },
            ),
          }
        : {},
      children === undefined ? undefined : warp(children, move, fade),
    );
  });

/**
 * Otočení pro Person (`turned`). `turn` 0–1 natočení hlavy, `look` 0–1 oči k divákovi (jdou napřed).
 * Při turn = 0 se kreslí totéž co profil.
 */
export const headTurn = (turn: number, look: number): HeadTurn => {
  const s = space(turn);
  /** obrys obličeje od obočí po bradu, za ním spodní hrana čelisti k uchu */
  const outline = (n: number[]) => {
    const pts: Pt[] = [[n[18], n[19]]];
    for (let i = 18; i < 60; i += 6)
      for (let k = 1; k <= 24; k++) {
        const t = k / 24;
        const w = [
          (1 - t) ** 3,
          3 * t * (1 - t) ** 2,
          3 * t * t * (1 - t),
          t ** 3,
        ];
        pts.push(
          [0, 1].map((c) =>
            w.reduce((a, v, j) => a + v * n[i + j * 2 + c], 0),
          ) as Pt,
        );
      }
    const angle: Pt[] = [];
    const low = pts.reduce((a, p, i) => (p[1] > pts[a][1] ? i : a), 0);
    const chin = pts[low][0];
    const ridge = pts.slice(0, low + 1).map(([x, y]): Pt => [s.ridge(x, y), y]);
    const front = ridge.map(([x, y]): Pt => {
      const f = s.far(y);
      // tvář přechází do brady měkce, nos a rty od ní dělí ostrá hrana
      const k = 6 * turn * soft(80, 104, y) * (1 - soft(128, 143, y));
      return [(x + f + Math.hypot(x - f, k)) / 2, y];
    });
    const jaw = pts.slice(low + 1).map(([x, y]): Pt => {
      const k = clamp01((chin - x) / (chin - 6));
      return [s.at(x, 54 * Math.sin((k * Math.PI) / 2)), y];
    });
    // čelist pokračuje obloukem k lalůčku
    for (let k = 1; k <= 12; k++) {
      const t = k / 12;
      const w = [
        (1 - t) ** 3,
        3 * t * (1 - t) ** 2,
        3 * t * t * (1 - t),
        t ** 3,
      ];
      const [x, y] = [0, 1].map((c) =>
        w.reduce((a, v, j) => a + v * n[60 + j * 2 + c], 0),
      );
      angle.push([s.at(x, 54), y]);
    }
    return { ridge, front, jaw, angle };
  };

  /** okraj lebky a účesu zepředu shora; řez 1–3 podél prvních oblouků profilu */
  const skull = (
    n: number[],
    hairline: { end: number; vol: number },
    from: number,
    to: number,
  ): Pt[] => {
    const total = 1 + hairline.end;
    return Array.from({ length: 49 }, (_, i) => {
      const at = lerp(from, to, i / 48);
      const g = at < 2 ? 1 : 2;
      const t = clamp01(at - g);
      const w = [
        (1 - t) ** 3,
        3 * t * (1 - t) ** 2,
        3 * t * t * (1 - t),
        t ** 3,
      ];
      const dw = [
        -((1 - t) ** 2),
        (1 - t) ** 2 - 2 * t * (1 - t),
        2 * t * (1 - t) - t * t,
        t * t,
      ];
      const sum = (k: number, by: number[]) =>
        by.reduce((a, v, j) => a + v * n[g * 6 + j * 2 + k], 0);
      const thick =
        (hairline.vol * soft(-0.15, 0.95, total - at) + 1.2) *
        (1 - soft(total, total + 0.12, at));
      const [tx, ty] = [sum(0, dw), sum(1, dw)];
      const len = Math.hypot(tx, ty) || 1;
      // odsazení kolmo k lebce, stejně jako okraj účesu v Person
      const x = sum(0, w) + (ty / len) * thick;
      const y = sum(1, w) - (tx / len) * thick;
      return [
        lerp(s.skin(x, y), s.rim(x), soft(total - 0.5, total + 0.2, at)),
        y,
      ];
    });
  };

  /** 0–1 hrana světla je souvislá od temene po bradu */
  const joined = soft(0.2, 0.9, turn);
  return {
    throat: 26 * soft(0, 1, turn),
    // přerušovanou hranu světla na vlasech (tah 4,2) vystřídá souvislá čára v `rim`
    hair: (node) => warp(node, s.skin, { width: 4.2, k: 1 - joined }),
    rim: (u, L, { n, beard, hairline }) => {
      const { front, jaw } = outline(n);
      const x1 = jaw[Math.floor(jaw.length * 0.5)][0];
      const x2 = front[front.length - 1][0] + 14;
      const all = [...front, ...jaw];
      // v profilu je hrana na vlasech a nad obočím přerušená; s otočením se spojí v jednu souvislou čáru
      const crown = skull(n, hairline, ((1 + hairline.end) * 57) / 90, 3);
      // hranu světla pod bradkou kreslí `face`, aby ležela pod vousy
      const cut = beard ? 5 * 24 + 1 : all.length;
      const edge = (pts: Pt[], o: number) => (
        <path
          d={`M ${poly(pts)}`}
          stroke={`url(#${u}tr)`}
          strokeOpacity={o * L.light}
          strokeWidth={4.6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
      return (
        <g>
          <linearGradient
            id={`${u}tr`}
            gradientUnits="userSpaceOnUse"
            x1={x1}
            y1="0"
            x2={x2}
            y2="0"
          >
            <stop
              offset="0"
              stopColor={L.warm}
              stopOpacity={1 - soft(0, 0.8, turn)}
            />
            <stop offset="1" stopColor={L.warm} stopOpacity={1} />
          </linearGradient>
          <linearGradient
            id={`${u}tj`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="-72"
            x2="0"
            y2="-22"
          >
            <stop offset="0" stopColor={L.warm} stopOpacity={0.58} />
            <stop offset="1" stopColor={L.warm} stopOpacity={1} />
          </linearGradient>
          <path
            d={`M ${poly(crown)}`}
            stroke={`url(#${u}tj)`}
            strokeOpacity={L.light * joined}
            strokeWidth={4.4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {edge(all.slice(0, cut), 1)}
        </g>
      );
    },
    face: (u, L, c) => {
      const { n, ex, ey, open, mouth, nb, browY, worry, dart, smile } = c;
      const { ridge, front, jaw, angle } = outline(n);
      const q = turn;
      const near = (x: number, z: number, y: number) =>
        `${f1(s.at(x, z))} ${f1(y)}`;
      /** vzdálenější polovina: dokud je bod za střední čárou, drží se jí */
      const mouthMid = s.ridge(mouth.x, mouth.y);
      const farX = (x: number, z: number) => Math.max(mouthMid, s.at(x, -z));
      const line = (d: string, o: number, w: number, col = INK) => (
        <path
          d={d}
          stroke={col}
          strokeWidth={w}
          strokeOpacity={o}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
      const back: Pt[] = [
        [n[72], n[73]],
        [-110, 0],
        [-90, -80],
        [-30, -120],
        [60, -120],
        [96, -96],
        [108, -64],
      ].map(([x, y]) => [x < 0 ? s.skin(x, y) : s.rim(x), y]);
      // čelo sleduje stejnou čáru jako hrana světla, aby mezi nimi neprosvítalo pozadí
      const forehead =
        q > 0 ? skull(n, c.hairline, 1 + c.hairline.end - 0.04, 3) : [];
      const head = `M ${poly([...front, ...jaw, ...angle, ...back, ...forehead])} Z`;
      const farSide = `M ${poly([[s.at(112), -70], ...ridge])} L 200 150 L 200 -70 Z`;
      const skinStop = (t: number) =>
        L.raw(SKIN, Math.max(L.ambient * 0.62, t * L.light + L.ambient * 0.5));

      const eye = (id: string, x: number, half: number, isFar: boolean) => {
        const l = lerp(-15, -16, q) * half;
        const r = lerp(13, 15.6, q) * half;
        const lid = lerp(6, lerp(-11.5, -12.4, q) * (1 - 0.2 * smile), open);
        const cl = l * 0.47;
        const cr = r * 0.54;
        const up = `C ${cl} ${lid} ${cr} ${lid}`;
        const ix =
          (lerp(2.6, 0.3, look) + dart.x) * half + (isFar ? 0 : -0.4 * look);
        const iy = lerp(c.irisY, -1.6 + dart.y, look);
        return (
          <g transform={`translate(${x} ${ey}) scale(1.04)`}>
            <clipPath id={id}>
              <path
                d={`M ${l} 2 ${up} ${r} 1 C ${r * 0.46} ${lerp(6, 7.4, q)} ${l * 0.4} ${lerp(6, 7.4, q)} ${l} 2 Z`}
              />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <rect
                x={-20}
                y={-16}
                width={40}
                height={30}
                fill={L.at("#e9dcc6", 0.5 * L.light + 0.12)}
              />
              <ellipse
                cx={ix}
                cy={iy}
                rx={lerp(6.8, 8.2, look) * lerp(1, half, 0.6)}
                ry={8.6}
                fill={mixHex("#20130c", "#38231a", look)}
              />
              <ellipse
                cx={ix}
                cy={iy}
                rx={4.2 * lerp(1, half, 0.6)}
                ry={4.4}
                fill="#120a07"
                opacity={look}
              />
              <circle
                cx={ix + 2.6 - dart.x}
                cy={iy - 3 - dart.y}
                r={2.2}
                fill="#fff4dc"
                opacity={0.25 + 0.7 * L.light}
              />
            </g>
            {open < 0.98 && (
              <path
                d={`M ${l} 1 C ${cl} -13 ${cr} -13 ${r} 0 C ${cr} ${lid} ${cl} ${lid} ${l} 1 Z`}
                fill={L.at(mixHex(SKIN, "#8a4a34", 0.16), 0.66 * L.light + 0.1)}
                opacity={0.55 * (1 - open)}
              />
            )}
            {line(`M ${l - 1} ${2 - 0.6 * open} ${up} ${r + 1} 1`, 1, 4.6)}
            {line(
              `M ${l + 1} ${-7 - 3 * open} C ${l * 0.33} ${-13 - 3 * open} ${r * 0.46} ${-13 - 3 * open} ${r} ${-8 - 2 * open}`,
              0.22,
              2.4,
            )}
            {c.mature > 0.02 &&
              line(
                `M ${l * 0.8} 11 C ${l * 0.33} 15 ${r * 0.38} 15 ${r * 0.85} 10`,
                0.2 * c.mature,
                2.4,
              )}
          </g>
        );
      };
      const BROW: [number, number, number][] = [
        [-20, -24 + 4 * worry, 46],
        [-6, -35, 36],
        [10, -35 - 3 * worry, 22],
        [23, -27 - 6 * worry, 10],
      ];
      const brow = (isFar: boolean) => {
        const p = BROW.map(([dx, dy, z]) => {
          const flat = isFar ? 0.35 : lerp(1, 0.72, q);
          const x = lerp(ex + 23, 107, q) + (dx - 23) * flat;
          // k nám otočené obočí má vnitřní konec níž než střed, ne na okraji čela
          const y =
            ey +
            browY +
            (isFar ? lerp(dy, -28, 0.55) : dy) +
            (dx > 2 ? q * (dx - 2) * 0.16 : 0);
          return `${f1(s.at(x, isFar ? -z : z))} ${f1(y)}`;
        });
        return line(
          `M ${p[0]} C ${p.slice(1).join(" ")}`,
          0.85,
          isFar ? 4.8 : lerp(8, 7.3, q),
          mixHex(c.hairColor, INK, 0.45),
        );
      };

      const nearEye = s.at(lerp(ex, 94, q), 33);
      const farEye = s.at(92, -29);
      const lipFar = 8 * (1 - soft(0, 0.3, q));
      const up = s.ridge(n[40], n[41]);
      const lo = s.ridge(n[48], n[49]);
      const lipLow = lerp(n[49], n[49] - 4, q);
      /** hřbet nosu nad vzdálenější tváří */
      const nose = ridge.filter(([, y], i) => y > -4 && i <= 69);
      const tip = nose.reduce((a, p) => (p[0] > a[0] ? p : a), nose[0]);
      const drawn = soft(0.35, 0.9, q);
      /** vousy: bližší polovina a za střední čárou druhá; bradka se zepředu srovná pod bradu */
      const beardAt =
        (isFar: boolean): Move =>
        (x, y) => {
          // knír se rozbíhá do stran od nosu, bradka sahá od brady dozadu a dole se sbíhá do špičky
          const low = soft(92, 104, y);
          const tip = soft(134, 168, y);
          const top = lerp(mouth.x + 6, lerp(n[54] + 4, 118, q), low);
          const behind = Math.max(0, top - x);
          const edge = Math.min(behind, lerp(9, 14, low));
          const z =
            Math.min(
              36,
              (behind - edge) * lerp(lerp(0.95, 0.74, q), 1.25, low),
            ) *
            (1 - tip);
          const pull =
            edge + (behind - edge) * lerp(0.8, lerp(0.7, 1, tip), low);
          const flat = x + pull * q;
          const mid = s.ridge(top, y);
          const px = s.ridge(flat, y);
          const bx = isFar
            ? Math.max(
                mid - 4,
                px +
                  z * lerp(0.7, 0.55, low) * s.sin -
                  // přesah pod bližší polovinu, aby mezi nimi nebyl vidět šev
                  lerp(4, 1.5, tip) * q * (1 - soft(0, 10, behind)),
              )
            : px - z * s.sin;
          // zepředu je bradka menší a sedí na bradě: stáhne se ke středu brady, pod rtem uvolní místo ústům
          const k = 1 - 0.27 * low * soft(0.1, 0.9, q);
          return [
            mid + (bx - mid) * k,
            // zepředu je knír nižší a širší než z profilu
            y < mouth.y ? y + (mouth.y - y) * 0.24 * q : 146 + (y - 146) * k,
          ];
        };
      const beardFade = { color: L.warm, k: 1 - soft(0, 0.6, q) };
      /** kolmice k hřbetu nosu: od něj se stín boku ztrácí do tváře */
      const side = (() => {
        const [ax, ay] = nose[0];
        const len = Math.hypot(tip[0] - ax, tip[1] - ay);
        return {
          x: ax + ((tip[0] - ax) * (22 - ay)) / (tip[1] - ay),
          dx: (24 * (tip[1] - ay)) / len,
          dy: (24 * (tip[0] - ax)) / len,
        };
      })();
      return (
        <g>
          <defs>
            <clipPath id={`${u}tc1`}>
              <path d={head} />
            </clipPath>
            <clipPath id={`${u}tc3`}>
              <path d={head} />
              <rect x={-60} y={101} width={260} height={120} />
            </clipPath>
            <clipPath id={`${u}tc2`} clipPath={`url(#${u}tc1)`}>
              <path d={farSide} />
            </clipPath>
            <linearGradient
              id={`${u}ts`}
              gradientUnits="userSpaceOnUse"
              x1={lerp(142, 122, q)}
              y1="20"
              x2={lerp(-40, -74, q)}
              y2="60"
            >
              {[1, 0.68, 0.32, 0.1, 0].map((v, i) => (
                <stop
                  key={v}
                  offset={`${[0, 22, 50, 78, 100][i]}%`}
                  stopColor={skinStop(v)}
                />
              ))}
            </linearGradient>
            {/* bližší bok nosu je od světla odvrácený */}
            <linearGradient
              id={`${u}tn`}
              gradientUnits="userSpaceOnUse"
              x1={side.x - side.dx}
              y1={22 + side.dy}
              x2={side.x}
              y2="22"
            >
              <stop offset="0" stopColor={INK} stopOpacity={0} />
              <stop offset="1" stopColor={INK} stopOpacity={0.26} />
            </linearGradient>
            <linearGradient
              id={`${u}tl`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2="40"
            >
              <stop offset="0" stopColor={INK} stopOpacity={0} />
              <stop offset="1" stopColor={INK} stopOpacity={0.5} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${u}tc1)`}>
            <path d={head} fill={`url(#${u}ts)`} />
            <ellipse
              cx={s.at(76, 38)}
              cy={46}
              rx={44}
              ry={34}
              fill={`url(#${u}cheek)`}
            />
            <ellipse
              cx={s.at(-2, 40)}
              cy={104}
              rx={78}
              ry={62}
              fill={`url(#${u}hollow)`}
              opacity={0.75}
            />
            <ellipse
              cx={lerp(ex + 8, nearEye + 3, q)}
              cy={ey - 3}
              rx={27}
              ry={19}
              fill={`url(#${u}socket)`}
              opacity={0.55}
            />
            <g clipPath={`url(#${u}tc2)`}>
              <ellipse
                cx={farEye - 2}
                cy={ey - 3}
                rx={19}
                ry={18}
                fill={`url(#${u}socket)`}
                opacity={0.55}
              />
            </g>
            <path
              d={`M ${poly(nose)} L ${near(nb.x - 9, 15, nb.y - 2)} L ${near(nb.x - 14, 18, nb.y - 14)} L ${near(100, 15, 26)} Z`}
              fill={`url(#${u}tn)`}
              opacity={drawn}
            />
            {/* chřípí a nosní dírka */}
            {line(
              `M ${near(nb.x - 1, 6 * q, nb.y - 1)} C ${near(nb.x - 9, 12, nb.y)} ${near(nb.x - 13, 16, nb.y - 7)} ${near(nb.x - 8, 15, nb.y - 16)}`,
              0.42,
              3.2,
            )}
            <ellipse
              cx={s.ridge(nb.x + 7, nb.y - 5) - 7 * q}
              cy={nb.y - 5 + 1.5 * q}
              rx={5.5}
              ry={2.3}
              transform={`rotate(-12 ${s.ridge(nb.x + 6, nb.y - 5)} ${nb.y - 5})`}
              fill={INK}
              opacity={0.5}
            />
            {/* rty: bližší polovina, a jak se hlava otočí, i vzdálenější */}
            <path
              d={`M ${near(mouth.x - 22 - 5 * smile, 26, mouth.y + 1 - 6 * smile)} C ${near(mouth.x - 14, 17, mouth.y - 3)} ${near(mouth.x - 4, 7, mouth.y - 6)} ${f1(up - (1 - q))} ${n[41] - 5 + 2 * q} L ${f1(up + lipFar)} ${n[41] + 2 * q - 2} C ${f1(farX(mouth.x - 4, 8) + lipFar)} ${mouth.y - 7} ${f1(farX(mouth.x - 14, 17) + lipFar)} ${mouth.y - 3} ${f1(farX(mouth.x - 22, 26) + lipFar)} ${mouth.y + 1} C ${f1(farX(mouth.x - 14, 18) + lipFar)} ${f1(mouth.y + lerp(9, 7, q))} ${f1(farX(mouth.x - 8, 9) + lipFar)} ${f1(lipLow - 1)} ${f1(lo + 2 + lipFar)} ${f1(lipLow)} L ${f1(lo + 2)} ${f1(lipLow)} C ${near(mouth.x - 8, 9, lipLow - 1)} ${near(mouth.x - 14, 18, mouth.y + lerp(9, 7, q))} ${near(mouth.x - 22 - 5 * smile, 26, mouth.y + 1 - 6 * smile)} Z`}
              fill={L.at(mixHex(SKIN, "#8c2f2a", 0.24), 0.62 * L.light + 0.12)}
              opacity={
                c.beard ? 0.34 * (1 - soft(0.1, 0.6, q)) : lerp(0.34, 0.62, q)
              }
            />
            <ellipse
              cx={lerp(n[48] - 6, lo - 1, q)}
              cy={n[49] + 6}
              rx={15}
              ry={5}
              fill={INK}
              opacity={0.14}
            />
            {line(
              `M ${near(mouth.x - 23 - 5 * smile, 26, mouth.y + 1.5 - 8 * smile)} C ${near(mouth.x - 16, 17, mouth.y + 2 - smile)} ${near(mouth.x - 9, 8, mouth.y + 2 + 2 * smile)} ${f1(mouthMid)} ${mouth.y} C ${f1(farX(mouth.x - 9, 8))} ${mouth.y + 1.4} ${f1(farX(mouth.x - 16, 17))} ${mouth.y + 1.6} ${f1(farX(mouth.x - 23, 26 + 2 * smile))} ${f1(mouth.y + 1.2 - 8 * smile)}`,
              // pod knírem by koutky čouhaly
              0.72 * (c.beard ? 1 - soft(0.1, 0.6, q) : 1),
              3.8,
            )}
            {/* pod knírem náznak spodního rtu */}
            {c.beard && q > 0.1 && (
              <path
                d={`M ${near(mouth.x - 14, 15, mouth.y + 5)} C ${near(mouth.x - 8, 8, mouth.y + 8)} ${f1(mouthMid)} ${mouth.y + 7} ${f1(farX(mouth.x - 14, 15))} ${mouth.y + 5} C ${f1(farX(mouth.x - 9, 10))} ${f1(lipLow + 5)} ${near(mouth.x - 9, 10, lipLow + 6)} ${near(mouth.x - 14, 15, mouth.y + 5)} Z`}
                fill={L.at(mixHex(SKIN, "#8c2f2a", 0.4), 0.6 * L.light + 0.1)}
                opacity={0.85 * soft(0.3, 0.9, q)}
              />
            )}
            {/* druhé oko a obočí zpoza kořene nosu */}
            {q > 0 && (
              <g clipPath={`url(#${u}tc2)`}>
                {eye(`${u}te2`, farEye, lerp(0.4, 0.57, soft(0.2, 1, q)), true)}
                {brow(true)}
              </g>
            )}
            {line(`M ${poly(nose)}`, drawn, 2.8, `url(#${u}tl)`)}
          </g>
          {smile > 0.02 &&
            line(
              `M ${near(nb.x - 14, 19, nb.y - 8)} C ${near(nb.x - 26, 24, nb.y + 2)} ${near(mouth.x - 33, 32, mouth.y - 8)} ${near(mouth.x - 33, 32, mouth.y + 2)}`,
              0.26 * smile,
              3,
            )}
          {c.beard &&
            line(
              `M ${poly([...front.slice(5 * 24), ...jaw.slice(0, 8)])}`,
              soft(0.1, 0.7, q) * L.light,
              4.6,
              `url(#${u}tr)`,
            )}
          {c.beard && q > 0 && (
            <g clipPath={`url(#${u}tc3)`}>
              {warp(c.beard, beardAt(true), beardFade)}
            </g>
          )}
          {c.beard && warp(c.beard, beardAt(false), beardFade)}
          {eye(`${u}te1`, nearEye, lerp(1, 0.98, q), false)}
          {brow(false)}
          {/* rodový rys, na stejném místě jako v profilu */}
          {c.trait === "znamenko" && (
            <ellipse
              cx={s.at(ex - 20, 44)}
              cy={ey + 30}
              rx={3.6}
              ry={3.3}
              fill={L.at("#4a2a1c", 0.5 * L.light + 0.12)}
            />
          )}
        </g>
      );
    },
  };
};
