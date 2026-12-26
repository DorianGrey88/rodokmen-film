/**
 * Podkovák, který se ohýbá v kroužek, a co k němu patří: kleště, podkova, jiskry a stopa v okujích.
 * Kreslí se uvnitř <svg>, jednotky kulisy. Kleště a jiskry poslouží u každé práce se žhavým železem.
 *
 * Železo má jeden vstup `bend`: 0 hřebík · 1 hák · 2 otevřené C · 3 zavřený kroužek (mezi celými čísly plynule).
 * Rána shora ohýbá volný konec DOLŮ, pod hřebík. Délka se při ohýbání nemění. (x, y) = místo, za které drží kleště; rot ve stupních kolem něj, po směru hodin.
 * roll 1 → −1 = kleště přetočily železo kolem jeho osy (konec, který mířil dolů, míří vzhůru); size a thin = velikost a síla.
 * Tvar měň jen ve chvíli, kdy na železe leží čelo kladiva (FYZ-07): `bend` veď od snímku dopadu 3–4 snímky, viz StrikeArm.
 *   const g = ironAt({ bend: 2, rot: 0, x: 1424, floor: 835 });   // floor = na čem železo leží, výšku si dopočítá
 *   <Tongs x={g.x} y={g.y} angle={30} part="far" /> <Iron at={g} heat={0.7} /> <Tongs … part="near" />
 */
import React, { useId } from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { clamp, clamp01, type Pt } from "../lib/camera";

const RAD = Math.PI / 180;
/** délka od středu hlavy po špičku */
const LEN = 128;
const HEAD = 13;
/** kde drží kleště, měřeno od středu hlavy */
const GRIP = 24;
const N = 72;

type Node = Pt & { nx: number; ny: number; s: number; out: number; in: number };

/** od kterého místa je železo ohnuté a o kolik stupňů celkem */
const STAGES = { from: [44, 44, 8, -HEAD - 6], turn: [0, 105, 262, 360] };

const stage = (keys: number[], b: number) =>
  interpolate(b, [0, 1, 2, 3], keys, clamp);

/** Osa a tloušťka železa, (0, 0) = místo úchopu. */
const nodes = (
  bend: number,
  forged: number,
  roll: number,
  size: number,
  thin: number,
): Node[] => {
  const from = stage(STAGES.from, bend);
  const turn = stage(STAGES.turn, bend) * RAD;
  const soft = 9;
  const k = (s: number) => clamp01((s - from + soft / 2) / soft);
  const sum = Array.from({ length: 256 }).reduce<number>(
    (a, _, i) =>
      a + k(((i + 0.5) / 256) * (LEN + HEAD) - HEAD) * ((LEN + HEAD) / 256),
    0,
  );
  const raw: { x: number; y: number; a: number; s: number }[] = [];
  let [x, y, a] = [-HEAD, 0, 0];
  const ds = (LEN + HEAD) / N;
  for (let i = 0; i <= N; i++) {
    const s = -HEAD + i * ds;
    raw.push({ x, y, a, s });
    const da = ((turn * k(s + ds / 2)) / sum) * ds;
    x += Math.cos(a - da / 2) * ds;
    y += Math.sin(a - da / 2) * ds;
    a -= da;
  }
  const gi = Math.round((GRIP + HEAD) / ds);
  const o = raw[gi];
  const round = clamp01(bend - 1.2) / 0.8;
  // špička zůstane špičkou, dokud je z toho hřebík; stočením se zatluče dotupa
  const blunt = clamp01(bend);
  // poslední rána dopadne na hlavu a srovná ji ke kroužku, aby nic netrčelo
  const flush = clamp01(bend - 2);
  return raw.map((p) => {
    // hlava: nahoře plochá, k dříku se zužuje; v kroužku zůstane jako ploška na vnější straně
    const head = interpolate(
      p.s,
      [-13, -11.5, 1, 9, 16],
      [10, 11.6, 9.8, 5.4, 0],
      clamp,
    );
    const shank =
      interpolate(
        p.s,
        [-13, 16, 86, LEN - 5, LEN],
        [4.6, 4.6, 4, 1.5 + 2.2 * blunt, 0.4 + 3 * blunt],
        clamp,
      ) *
      (1 - 0.08 * forged);
    // vnější strana ohybu je nahoře (konec se ohýbá dolů); přetočením se strany vymění
    const [tx, ty] = [Math.cos(p.a), Math.sin(p.a) * roll];
    const l = Math.hypot(tx, ty) || 1;
    const out = Math.max(shank, head * (1 - 0.18 * round) * (1 - 0.48 * flush));
    const inn = Math.max(shank, head * (1 - 0.62 * round));
    const k = (1 + roll) / 2;
    const w = size * thin;
    return {
      x: (p.x - o.x) * size,
      y: (o.y - p.y) * roll * size,
      s: p.s,
      nx: -ty / l,
      ny: -tx / l,
      out: (inn + (out - inn) * k) * w,
      in: (out + (inn - out) * k) * w,
    };
  });
};

export type IronPose = {
  x: number;
  y: number;
  rot: number;
  bend: number;
  /** jak moc je dřík vykovaný do plochy 0–1 */
  forged: number;
  /** 1 = stojí čelem, méně = nakloněný dozadu (vidíme ho jako ovál) */
  lean: number;
  /** náklon celého kroužku v obraze ve stupních (dokmitávání na dráze) */
  tilt?: number;
  nodes: Node[];
  /** střed kroužku v kulise (u hřebíku střed délky) */
  centre: Pt;
};

/** Poloha železa. S `floor` se výška dopočítá, aby nejnižší místo leželo na podložce. */
export const ironAt = (p: {
  bend: number;
  rot: number;
  x: number;
  y?: number;
  floor?: number;
  forged?: number;
  lean?: number;
  roll?: number;
  size?: number;
  thin?: number;
}): IronPose => {
  const { bend, rot, x, forged = 0, lean = 1 } = p;
  const { roll = 1, size = 1, thin = 1 } = p;
  const ns = nodes(bend, forged, roll, size, thin);
  const [c, s] = [Math.cos(rot * RAD), Math.sin(rot * RAD)];
  const turn = (q: Pt) => ({
    x: q.x * c - q.y * s,
    y: (q.x * s + q.y * c) * lean,
  });
  const low = Math.max(
    ...ns.flatMap((q) => [
      turn({ x: q.x + q.nx * q.out, y: q.y + q.ny * q.out }).y,
      turn({ x: q.x - q.nx * q.in, y: q.y - q.ny * q.in }).y,
    ]),
  );
  const y = p.floor === undefined ? (p.y ?? 0) : p.floor - low;
  const body = ns.filter((q) => q.s >= 0);
  const m = turn({
    x: body.reduce((a, q) => a + q.x, 0) / body.length,
    y: body.reduce((a, q) => a + q.y, 0) / body.length,
  });
  return {
    x,
    y,
    rot,
    bend,
    forged,
    lean,
    nodes: ns,
    centre: { x: x + m.x, y: y + m.y },
  };
};

/** Body osy železa v kulise i s povrchem nahoře: kam dosedne čelo kladiva a kde je konec dříku. */
export const ironTop = (g: IronPose, x: number, half: number) => {
  const [c, s] = [Math.cos(g.rot * RAD), Math.sin(g.rot * RAD)];
  const world = (px: number, py: number) => ({
    x: g.x + px * c - py * s,
    y: g.y + (px * s + py * c) * g.lean,
  });
  const ys = g.nodes
    .flatMap((q) => [
      world(q.x + q.nx * q.out, q.y + q.ny * q.out),
      world(q.x - q.nx * q.in, q.y - q.ny * q.in),
    ])
    .filter((q) => Math.abs(q.x - x) <= half)
    .map((q) => q.y);
  return ys.length ? Math.min(...ys) : g.y;
};
export const ironLeft = (g: IronPose) => {
  const [c, s] = [Math.cos(g.rot * RAD), Math.sin(g.rot * RAD)];
  return Math.min(...g.nodes.map((q) => g.x + q.x * c - q.y * s));
};
export const ironTip = (g: IronPose) => {
  const q = g.nodes[g.nodes.length - 1];
  const [c, s] = [Math.cos(g.rot * RAD), Math.sin(g.rot * RAD)];
  return { x: g.x + q.x * c - q.y * s, y: g.y + (q.x * s + q.y * c) * g.lean };
};

/** Barva kujného železa: 1 žlutá · 0,7 oranžová · 0,42 červená · 0,2 temně rudá · 0 šedá */
export const ironColor = (t: number, shade = 1) => {
  const hot = interpolateColors(
    clamp01(t),
    [0, 0.12, 0.27, 0.45, 0.68, 0.88, 1],
    [
      "#6d665e",
      "#5b3a31",
      "#8c2513",
      "#cf3c14",
      "#f47d22",
      "#ffbd48",
      "#ffe08c",
    ],
  );
  return shade >= 1
    ? interpolateColors(Math.min(1, shade - 1), [0, 1], [hot, "#fff3d6"])
    : interpolateColors(
        Math.max(0, shade),
        [0, 1],
        [
          // stín žhavého železa je oranžový, ne černý (žlutá do černé by zezelenala)
          interpolateColors(
            clamp01(t),
            [0, 0.3, 1],
            ["#120a07", "#2a0c06", "#bd5510"],
          ),
          hot,
        ],
      );
};

const f1 = (v: number) => v.toFixed(2);

export const Iron: React.FC<{
  at: IronPose;
  /** žár 0–1, viz ironColor */
  heat: number;
  /** světlo výhně zprava na vychladlém železe 0–1 */
  fire?: number;
  /** odlesk, který přeběhne po kroužku 0–1 */
  glint?: number;
}> = ({ at, heat, fire = 0.6, glint = 0 }) => {
  const ns = at.nodes;
  const id = `ze${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const cool = 1 - clamp01(heat / 0.3);
  const outer = ns.map((q) => ({
    x: q.x + q.nx * q.out,
    y: q.y + q.ny * q.out,
  }));
  const inner = ns.map((q) => ({ x: q.x - q.nx * q.in, y: q.y - q.ny * q.in }));
  const line = (p: Pt[]) => p.map((q) => `${f1(q.x)} ${f1(q.y)}`).join(" L ");
  const shape = `M ${line(outer)} L ${line([...inner].reverse())} Z`;
  // hrana do hloubky: v obraze míří vzhůru, i když je železo pootočené
  const r = -at.rot * RAD;
  const depth = (k: number) => {
    const [dx, dy] = [1.6 * k, -5.4 * k * (0.25 + 0.75 * at.lean)];
    return `translate(${f1(dx * Math.cos(r) - dy * Math.sin(r))} ${f1(dx * Math.sin(r) + dy * Math.cos(r))})`;
  };
  const rot = at.rot * RAD;
  /** natočení plochy ke světlu výhně (zprava shora) */
  const lit = (q: Node, side: number) => {
    const nx = side * (q.nx * Math.cos(rot) - q.ny * Math.sin(rot));
    const ny = side * (q.nx * Math.sin(rot) + q.ny * Math.cos(rot));
    return nx * 0.72 - ny * 0.69;
  };
  /** hlava v kleštích a špička chladnou dřív než střed */
  const local = (s: number) =>
    heat *
    interpolate(s, [-13, 10, 55, 100, LEN], [0.8, 0.9, 1, 0.98, 0.88], clamp);
  /** světlý lem hrany; na chladném železe jen tam, kam dosáhne výheň */
  const strip = (from: "out" | "in", a: number, b: number, w: number) => {
    const m = from === "out" ? 1 : -1;
    const p = ns
      .filter((q) => q.s >= a && q.s <= b)
      .map((q) => ({
        x: q.x + m * q.nx * (q[from] - w * 0.55),
        y: q.y + m * q.ny * (q[from] - w * 0.55),
      }));
    return (
      <g strokeWidth={w} strokeLinejoin="round" fill="none">
        <path
          d={`M ${line(p)}`}
          stroke={ironColor(heat, 1.5)}
          opacity={0.62 * (1 - cool)}
        />
        <path
          d={`M ${line(p)}`}
          stroke={`url(#${id}${from})`}
          opacity={cool * (0.3 + 0.7 * fire)}
        />
      </g>
    );
  };
  // směr světla v pootočených souřadnicích železa
  const la = Math.atan2(-0.69, 0.72) - rot;
  const mid = {
    x: ns.reduce((v, q) => v + q.x, 0) / ns.length,
    y: ns.reduce((v, q) => v + q.y, 0) / ns.length,
  };
  const grad = (from: "out" | "in") => {
    const m = from === "out" ? 24 : -18;
    return (
      <linearGradient
        id={`${id}${from}`}
        gradientUnits="userSpaceOnUse"
        x1={mid.x - Math.cos(la) * m}
        y1={mid.y - Math.sin(la) * m}
        x2={mid.x + Math.cos(la) * m}
        y2={mid.y + Math.sin(la) * m}
      >
        <stop offset="0.35" stopColor="#f3b980" stopOpacity={0.05} />
        <stop offset="1" stopColor="#ffd3a0" />
      </linearGradient>
    );
  };
  return (
    <g
      transform={`translate(${f1(at.x)} ${f1(at.y)}) rotate(${f1(at.tilt ?? 0)} ${f1(at.centre.x - at.x)} ${f1(at.centre.y - at.y)}) scale(1 ${at.lean}) rotate(${f1(at.rot)})`}
    >
      <defs>
        {grad("out")}
        {grad("in")}
      </defs>
      {[1, 0.8, 0.6, 0.4, 0.2].map((k) => (
        <path
          key={k}
          d={shape}
          transform={depth(k)}
          fill={ironColor(heat * 0.94, 0.62 + 0.12 * (1 - k))}
        />
      ))}
      {ns.slice(0, -1).map((q, i) => {
        const e = (lit(q, 1) + 1) / 2;
        const c = ironColor(
          local(q.s),
          0.86 + 0.14 * (1 - cool) + cool * (0.3 * e - 0.12),
        );
        return (
          <path
            key={i}
            d={`M ${line([outer[i], outer[i + 1], inner[i + 1], inner[i]])} Z`}
            fill={c}
            stroke={c}
            strokeWidth={0.5}
          />
        );
      })}
      {/* plošky po kladivu: každá chytá světlo trochu jinak */}
      {[36, 60, 84].map((s, i) => {
        const n = ns.findIndex((q) => q.s >= s);
        const [q, z] = [ns[n], ns[Math.min(N, n + 8)]];
        const w = q.out * 0.62;
        return (
          <path
            key={s}
            d={`M ${f1(q.x - q.nx * w)} ${f1(q.y - q.ny * w)} L ${f1(z.x - z.nx * w * 0.7)} ${f1(z.y - z.ny * w * 0.7)} L ${f1(z.x + z.nx * w * 0.8)} ${f1(z.y + z.ny * w * 0.8)} L ${f1(q.x + q.nx * w * 0.5)} ${f1(q.y + q.ny * w * 0.5)} Z`}
            fill={ironColor(local(s), i % 2 ? 1.18 : 0.88)}
            opacity={0.32}
          />
        );
      })}
      {strip("out", -HEAD, LEN, 1.3)}
      {strip("in", 14, LEN, 0.9)}
      {/* hrana, kde se hlava zužuje do dříku */}
      {(() => {
        const q = ns[ns.findIndex((n) => n.s >= 3)];
        return (
          <path
            d={`M ${f1(q.x - q.nx * q.in * 0.8)} ${f1(q.y - q.ny * q.in * 0.8)} L ${f1(q.x + q.nx * q.out * 0.82)} ${f1(q.y + q.ny * q.out * 0.82)}`}
            stroke={ironColor(local(0), 0.6)}
            strokeWidth={1.1}
            opacity={0.6}
          />
        );
      })()}
      {glint > 0 &&
        (() => {
          const q = ns[ns.findIndex((n) => n.s >= 70)];
          return (
            <g opacity={glint}>
              <ellipse
                cx={q.x}
                cy={q.y}
                rx={7}
                ry={7}
                fill="#ffcf8a"
                opacity={0.28}
              />
              <ellipse cx={q.x} cy={q.y} rx={2.6} ry={2.6} fill="#fff4dc" />
            </g>
          );
        })()}
    </g>
  );
};

/** Pruh proměnné šířky podél lomené čáry: [x, y, polovina šířky]. */
const taper = (keys: [number, number, number][]) => {
  // body proložené hladkou křivkou, aby obrys neměl rohy
  const p: [number, number, number][] = [];
  keys.slice(0, -1).forEach((b, i) => {
    const [a, c, d] = [
      keys[Math.max(0, i - 1)],
      keys[i + 1],
      keys[Math.min(keys.length - 1, i + 2)],
    ];
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      p.push(
        [0, 1, 2].map((q) => {
          const [m0, m1] = [(c[q] - a[q]) / 2, (d[q] - b[q]) / 2];
          // jen y a šířka hladce, podél osy rovnoměrně (jinak by se dlouhý úsek přelil)
          return q === 0
            ? b[0] + (c[0] - b[0]) * t
            : (2 * t ** 3 - 3 * t * t + 1) * b[q] +
                (t ** 3 - 2 * t * t + t) * m0 +
                (3 * t * t - 2 * t ** 3) * c[q] +
                (t ** 3 - t * t) * m1;
        }) as [number, number, number],
      );
    }
  });
  p.push(keys[keys.length - 1]);
  const n = p.map((q, i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(p.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const side = (k: number) =>
    p.map((q, i) => ({
      x: q[0] + k * n[i][0] * q[2],
      y: q[1] + k * n[i][1] * q[2],
    }));
  const s = (v: Pt[]) => v.map((q) => `${f1(q.x)} ${f1(q.y)}`).join(" L ");
  return {
    shape: `M ${s(side(1))} L ${s(side(-1).reverse())} Z`,
    top: `M ${s(side(-1).map((q, i) => ({ x: q.x, y: q.y + 0.18 * p[i][2] })))}`,
  };
};

/**
 * Kovářské kleště. (x, y) = konec čelistí, rukojeti míří doleva dolů pod úhlem `angle` (0 = vodorovně).
 * part: „far“ patří za železo, „near“ před něj. open 0–1 = rozevřené čelisti. glow 0–1 = žár železa na čelistech.
 */
export const Tongs: React.FC<{
  x: number;
  y: number;
  angle: number;
  open?: number;
  glow?: number;
  fire?: number;
  /** 1 = ve vzduchu z boku, méně = leží na dráze a vidíme je zploštělé */
  flat?: number;
  part: "far" | "near";
}> = ({ x, y, angle, open = 0, glow = 0, fire = 0.6, flat = 1, part }) => {
  const id = `kl${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const m = part === "near" ? 1 : -1;
  const o = 5 * open;
  // čelist → nýt → rukojeť na opačné straně
  const bar = taper([
    [6, m * (2.4 + o), 3.2],
    [-8, m * (3.6 + o), 4.6],
    [-34, m * (4.6 + 0.8 * o), 5.6],
    [-60, m * 1.8, 7.6],
    [-72, -m * 0.4, 8.6],
    [-86, -m * 2.6, 6.6],
    [-130, -m * (6 + 0.8 * o), 4.6],
    [-300, -m * (9 + 1.6 * o), 4.2],
    [-478, -m * (10 + 2.4 * o), 4.4],
    [-486, -m * (10 + 2.4 * o), 3.2],
  ]);
  return (
    <g
      transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(-angle)}) scale(1 ${flat})`}
    >
      <defs>
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1={6}
          y1={0}
          x2={-260}
          y2={0}
        >
          <stop
            offset="0"
            stopColor={interpolateColors(glow, [0, 1], ["#5a4d40", "#c0622c"])}
          />
          <stop
            offset="0.3"
            stopColor={interpolateColors(glow, [0, 1], ["#40372f", "#5d3a26"])}
          />
          <stop offset="1" stopColor="#2a241f" />
        </linearGradient>
      </defs>
      <path d={bar.shape} fill={part === "far" ? "#1b1512" : `url(#${id})`} />
      <path
        d={bar.top}
        stroke={interpolateColors(glow, [0, 1], ["#d79a62", "#ffb765"])}
        strokeWidth={1.5}
        fill="none"
        strokeLinejoin="round"
        opacity={
          (part === "far" ? 0.35 : 0.8) * (0.3 + 0.7 * Math.max(fire, glow))
        }
      />
      {part === "near" && (
        <g>
          <circle cx={-72} cy={0} r={5.4} fill="#1d1713" />
          <circle cx={-72.6} cy={-0.9} r={4.2} fill="#5d5045" />
          <path
            d="M -76 -2.6 A 4.6 4.6 0 0 1 -69 -3.4"
            stroke="#e0a76c"
            strokeWidth={1.1}
            fill="none"
            opacity={0.8}
          />
        </g>
      )}
    </g>
  );
};

/** Otvory pro hřebíky podél podkovy: 0 = levá patka, 1 = pravá. */
const HOLES = [0.13, 0.215, 0.3, 0.385, 0.615, 0.7, 0.785, 0.87];
/** Místo na podkově: t podél oblouku, off = kolmo od středu pásu; a = natočení ve stupních. (0, 0) = střed podkovy. */
const onShoe = (t: number, off = 0) => {
  const a = (128 + 284 * t) * RAD;
  // u patek se ramena sbíhají jen málo
  const p = { x: 54 * Math.cos(a), y: 68 * Math.sin(a) + 4 };
  const n = { x: Math.cos(a) / 54, y: Math.sin(a) / 68 };
  const l = Math.hypot(n.x, n.y);
  return {
    x: p.x + (n.x / l) * off,
    y: p.y + (n.y / l) * off,
    a: Math.atan2(n.y, n.x) / RAD,
  };
};
/** Střed i-tého otvoru (0–7 zleva) podkovy se středem v `shoe`: sem patří špička hřebíku. */
export const horseshoeHole = (shoe: Pt, i: number): Pt => {
  const p = onShoe(HOLES[i]);
  return { x: shoe.x + p.x, y: shoe.y + p.y };
};

/** Podkova otevřená dolů, (x, y) = střed. Otvory pro hřebíky jsou hranaté; glow = světlo žhavého železa z místa `from`. */
export const Horseshoe: React.FC<{
  x: number;
  y: number;
  glow: number;
  from: Pt;
  fire?: number;
}> = ({ x, y, glow, from, fire = 0.5 }) => {
  const id = `po${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ring = (a: number, b: number, k = 1) => {
    const t = Array.from({ length: 49 }, (_, i) => i / 48);
    const w = (q: number) => 1 - 0.22 * Math.abs(q - 0.5) * 2 * k;
    const s = (o: number) =>
      t.map((q) => onShoe(q, o * w(q))).map((p) => `${f1(p.x)} ${f1(p.y)}`);
    return `M ${s(b).join(" L ")} L ${s(a).reverse().join(" L ")} Z`;
  };
  const body = ring(-15, 15);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={from.x - x}
          cy={from.y - y}
          r={150}
        >
          <stop offset="0" stopColor="#ffc062" stopOpacity={1} />
          <stop offset="0.35" stopColor="#ee7f2e" stopOpacity={0.75} />
          <stop offset="1" stopColor="#8a3514" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0.4" x2="1" y2="0.5">
          <stop offset="0" stopColor="#1d1815" />
          <stop offset="0.7" stopColor="#332b26" />
          <stop
            offset="1"
            stopColor={interpolateColors(fire, [0, 1], ["#38302a", "#7a4e31"])}
          />
        </linearGradient>
      </defs>
      {/* stín na sloupu, kovaný skob nahoře */}
      <path
        d={body}
        transform="translate(-7 6)"
        fill="#0b0604"
        opacity={0.55}
      />
      <path d={body} transform="translate(1.6 -2.4)" fill="#14100d" />
      <path d={body} fill={`url(#${id}b)`} />
      <path d={body} fill={`url(#${id})`} opacity={0.75 * glow} />
      {/* drážka, ve které otvory leží */}
      <path d={ring(-3.6, 3.6, 0)} fill="#0f0b09" opacity={0.42} />
      {HOLES.map((t) => {
        const p = onShoe(t);
        return (
          <g
            key={t}
            transform={`translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.a)})`}
          >
            <rect
              x={-5.4}
              y={-7.4}
              width={10.8}
              height={14.8}
              rx={1.2}
              fill="#060302"
            />
            <path
              d="M -5.4 7 V -7.4 H 5.2"
              transform="translate(-0.6 -0.6)"
              stroke="#ffb45a"
              strokeWidth={1.4}
              fill="none"
              opacity={
                glow *
                0.95 *
                Math.exp(-Math.hypot(p.x + x - from.x, p.y + y - from.y) / 75)
              }
            />
          </g>
        );
      })}
      <path
        d={`M ${Array.from({ length: 30 }, (_, i) =>
          onShoe(0.5 + (0.48 * i) / 29, 13.6 - 2.6 * (i / 29)),
        )
          .map((p) => `${f1(p.x)} ${f1(p.y)}`)
          .join(" L ")}`}
        stroke="#e79a58"
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
        opacity={0.25 + 0.55 * fire}
      />
      <path d="M -5 -52 C -4 -58 4 -58 5 -52 L 4 -40 H -4 Z" fill="#17110d" />
      <path
        d="M -4 -52 C -3 -56 3 -56 4 -51"
        stroke="#c98a54"
        strokeWidth={1.4}
        fill="none"
        opacity={0.7}
      />
    </g>
  );
};

/** Krátké jiskry z rány do žhavého železa: odletí okuje, pár se jich odrazí od dráhy. */
export const ForgeSparks: React.FC<{
  frame: number;
  hits: {
    at: number;
    x: number;
    y: number;
    count: number;
    power?: number;
    cold?: boolean;
  }[];
  floor: number;
}> = ({ frame, hits, floor }) => (
  <g strokeLinecap="round">
    {hits.map((h, k) => {
      const t = (frame - h.at) / 30;
      if (t < 0.02 || t > 1.1) return null;
      if (h.cold)
        // do studeného železa jiskry nelítají: jen poskočí okuje, které na dráze ležely
        return Array.from({ length: h.count }).map((_, i) => {
          const r = (q: string) => random(`poskok${k}-${i}-${q}`);
          const T = 0.16 + 0.2 * r("t");
          if (t > T) return null;
          const u = t / T;
          const x = h.x + (r("x") - 0.5) * 300 + (r("d") - 0.5) * 26 * u;
          const y = h.y + 10 * r("y") - (10 + 26 * r("h")) * 4 * u * (1 - u);
          const w = 1.6 + 2 * r("w");
          return (
            <path
              key={`${k}-${i}`}
              d={`M ${-w} 0 L ${-w * 0.2} ${-w * 0.6} L ${w} ${-w * 0.1} L ${w * 0.3} ${w * 0.5} Z`}
              transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(260 * u * (r("a") - 0.5))})`}
              fill={i % 3 ? "#a07650" : "#e0a870"}
            />
          );
        });
      return Array.from({ length: h.count }).map((_, i) => {
        const r = (q: string) => random(`okuj${k}-${i}-${q}`);
        const life = 0.24 + 0.55 * r("l") ** 2;
        if (t > life) return null;
        const dir = r("d") < 0.5 ? -1 : 1;
        const up = 0.08 + 0.9 * r("a") ** 1.6;
        const v = (h.power ?? 1) * (150 + 330 * r("v"));
        const pos = (q: number) => {
          const e = (1 - Math.exp(-3 * q)) / 3;
          const x = h.x + dir * (44 * r("o") + v * Math.cos(up * 1.3) * e);
          const y = h.y - v * Math.sin(up * 1.3) * e + 520 * q * q;
          return { x, y: y > floor ? floor - (y - floor) * 0.35 : y };
        };
        const [a, b] = [pos(Math.max(0, t - 0.028)), pos(t)];
        const w = 0.7 + 1.3 * r("w");
        return (
          <path
            key={`${k}-${i}`}
            d={`M ${f1(a.x)} ${f1(a.y)} L ${f1(b.x)} ${f1(b.y)}`}
            stroke={i % 3 ? "#ffb04e" : "#fff0c4"}
            strokeWidth={w}
            opacity={1 - (t / life) ** 2}
          />
        );
      });
    })}
  </g>
);

/**
 * Okuje a prach kolem místa, kde prsten leží. Rána `settle` je rozhodí a sesypou se těsně kolem něj; když ho pak někdo
 * vezme (`clean`), zbude jen kus oblouku a šmouha po prstech: celý kroužek by vypadal, že prsten pořád leží (STY-16).
 * (x, y) = střed prstenu, rx a ry = jeho poloměry.
 */
export const RingTrace: React.FC<{
  x: number;
  y: number;
  frame: number;
  /** od kdy tu okuje leží */
  from: number;
  /** snímek rány, která je sesype kolem prstenu */
  settle: number;
  clean: boolean;
  rx?: number;
  ry?: number;
}> = ({ x, y, frame, from, settle, clean, rx = 21.5, ry = 6 }) => {
  const id = `st${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (frame < from) return null;
  const oval = (a: number, b: number, dx = 0) =>
    `M ${f1(dx - a)} 0 A ${f1(a)} ${f1(b)} 0 1 0 ${f1(dx + a)} 0 A ${f1(a)} ${f1(b)} 0 1 0 ${f1(dx - a)} 0 Z`;
  const come = clamp01((frame - from) / 6);
  const t = clamp01((frame - settle) / 11);
  const u = 1 - (1 - t) ** 2;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#0d0705" stopOpacity={0.8} />
          <stop offset="0.55" stopColor="#0d0705" stopOpacity={0.62} />
          <stop offset="1" stopColor="#0d0705" stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}m`} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation={0.9} />
        </filter>
        <mask
          id={`${id}k`}
          maskUnits="userSpaceOnUse"
          x={-80}
          y={-30}
          width={160}
          height={60}
        >
          <rect x={-80} y={-30} width={160} height={60} fill="#fff" />
          {/* prsten je pryč: zbyl jen kus oblouku a šmouha, kudy ho prsty stáhly z dráhy; celý kroužek by vypadal jako prsten */}
          <g
            fill="none"
            stroke="#000"
            strokeLinecap="round"
            filter={`url(#${id}m)`}
          >
            <path
              d={`M ${f1(rx * 0.35)} ${f1(-ry * 0.94)} A ${rx} ${ry} 0 0 0 ${f1(-rx * 0.2)} ${f1(ry * 0.98)}`}
              strokeWidth={3}
              opacity={0.75}
            />
            <path
              d={`M ${f1(rx * 0.1)} 2.5 C 18 4.5 32 3.5 47 0.5`}
              strokeWidth={5.5}
              opacity={0.6}
            />
            <path
              d={`M ${f1(rx * 0.3)} -1.8 C 20 -0.5 30 -1.5 41 -3.6`}
              strokeWidth={3.6}
              opacity={0.5}
            />
          </g>
        </mask>
      </defs>
      <path
        d={oval(66, 15)}
        mask={clean ? `url(#${id}k)` : undefined}
        fill={`url(#${id})`}
        opacity={0.15 * come + 0.75 * u}
      />
      {Array.from({ length: 84 }, (_, i) => {
        const r = (q: string) => random(`stopa${i}${q}`);
        const a = 2 * Math.PI * r("a");
        // kam se po ráně sesype: vždy vně prstenu, u okraje hustěji
        // pár jich po odebrání sjede přes okraj stopy, ať není jako vyražená
        const d =
          1.24 + 1.6 * r("d") ** 1.7 - (clean && i % 11 === 3 ? 0.36 : 0);
        const end = { x: rx * d * Math.cos(a), y: ry * d * Math.sin(a) };
        // předtím leží volně po dráze
        const start = { x: 170 * (r("f") - 0.5), y: -12 + 25 * r("g") };
        const w = 0.8 + 1.3 * r("w");
        const px = start.x + (end.x - start.x) * u;
        const py =
          start.y + (end.y - start.y) * u - (5 + 11 * r("h")) * 4 * t * (1 - t);
        return (
          <path
            key={i}
            d={`M ${f1(-w)} 0 L ${f1(-w * 0.2)} ${f1(-w * 0.5)} L ${f1(w)} ${f1(-w * 0.1)} L ${f1(w * 0.2)} ${f1(w * 0.5)} Z`}
            transform={`translate(${f1(px)} ${f1(py)})`}
            fill={i % 6 ? "#120b07" : "#8b6a4c"}
            opacity={0.9 * come}
          />
        );
      })}
    </g>
  );
};
