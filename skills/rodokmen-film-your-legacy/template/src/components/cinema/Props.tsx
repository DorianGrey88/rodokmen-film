/**
 * Předměty zblízka k rukám z Hands.tsx – čisté vektory (tmavý základ, polotón, světlá ploška, hrana světla), žádné filtry.
 *
 * MĚŘÍTKO: stejné jako ruce, 2 jednotky = 1 mm skutečnosti. Při scale 1 má ruka zápěstí–prostředníček asi 380 jednotek.
 * SVĚTLO: kreslené zleva shora; `flip` ho obrátí i s předmětem. `cold` 0–1 posune barvy do studena (noc, zima, úřad).
 * KAM PATŘÍ (0, 0): u držených věcí je to místo úchopu (držadlo běží vodorovně podél x → hodí se rovnou do <GripHand>),
 * u stojících věcí střed podstavy (stojí na y = 0, nahoru do záporných y), u ležících jejich střed. Přesně viz jednotlivé popisy.
 *
 *   <GripHand x={900} y={600} rotate={-60}><SmithHammer /></GripHand>
 *   <PinchHand x={900} y={500}><OldKey /></PinchHand>
 *   <OpenHand x={900} y={600} view="zboku"><Coin tilt={0.45} y={-6} /></OpenHand>
 */
import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { mixHex, palette, Pen, Stamp } from "./Hands";

export type PropProps = {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flip?: boolean;
  opacity?: number;
  cold?: number;
};

const useUid = () => `p${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
const Place: React.FC<PropProps & { children: React.ReactNode }> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  flip = false,
  opacity = 1,
  children,
}) => (
  <g
    transform={`translate(${x} ${y}) rotate(${rotate}) scale(${(flip ? -1 : 1) * scale} ${scale})`}
    opacity={opacity}
  >
    {children}
  </g>
);

/** Starý kovaný klíč. (0, 0) = krček u oka (drží ho PinchHand), zub míří doleva. Délka asi 330. */
export const OldKey: React.FC<PropProps> = ({ cold, ...p }) => {
  const c = palette(cold);
  return (
    <Place {...p}>
      {/* oko */}
      <path
        d="M 84 -52 C 122 -58 152 -32 152 0 C 152 32 122 58 84 52 C 54 46 38 26 30 10 L 30 -10 C 38 -26 54 -46 84 -52 Z M 88 -28 C 70 -24 60 -12 60 0 C 60 12 70 24 88 28 C 108 30 124 18 124 0 C 124 -18 108 -30 88 -28 Z"
        fill={c("#3a2c20")}
        fillRule="evenodd"
      />
      <path
        d="M 84 -48 C 118 -54 146 -30 147 -2 M 60 4 C 62 18 74 27 90 28 M 36 -14 C 44 -30 58 -44 80 -47"
        stroke={c("#c79a5c")}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
      {/* dřík s prstenci */}
      <path d="M -200 -12 H 34 V 12 H -200 Z" fill={c("#3a2c20")} />
      <path d="M -200 -9 H 34 V -1 H -200 Z" fill={c("#a87c48")} />
      <path d="M -196 -8 H 30 V -5 H -196 Z" fill={c("#eac488")} />
      {[-22, 12].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y={-19}
            width={15}
            height={38}
            rx={6}
            fill={c("#3a2c20")}
          />
          <rect
            x={x + 2}
            y={-17}
            width={11}
            height={14}
            rx={5}
            fill={c("#c79a5c")}
          />
        </g>
      ))}
      {/* zub */}
      <path
        d="M -192 8 H -106 V 82 H -126 V 58 H -140 V 82 H -158 V 64 H -170 V 82 H -192 Z"
        fill={c("#3a2c20")}
      />
      <path
        d="M -188 12 H -110 V 76 H -122 V 50 H -144 V 76 H -154 V 56 H -174 V 76 H -188 Z"
        fill={c("#7c5a36")}
      />
      <path d="M -188 12 V 76" stroke={c("#eac488")} strokeWidth={4} />
      <circle cx={-204} cy={0} r={13} fill={c("#3a2c20")} />
      <circle cx={-207} cy={-4} r={6} fill={c("#eac488")} />
    </Place>
  );
};

/** Plynulá křivka body → vzorky s délkou. */
const sampleCurve = (pts: [number, number][], step: number) => {
  const q = [pts[0], ...pts, pts[pts.length - 1]];
  const fine: [number, number][] = [];
  for (let i = 1; i < q.length - 2; i++)
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * q[i][j] +
          (q[i + 1][j] - q[i - 1][j]) * t +
          (2 * q[i - 1][j] - 5 * q[i][j] + 4 * q[i + 1][j] - q[i + 2][j]) *
            t *
            t +
          (3 * q[i][j] - q[i - 1][j] - 3 * q[i + 1][j] + q[i + 2][j]) *
            t *
            t *
            t);
      fine.push([f(0), f(1)]);
    }
  fine.push(pts[pts.length - 1]);
  const len = [0];
  for (let i = 1; i < fine.length; i++)
    len.push(
      len[i - 1] +
        Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]),
    );
  const total = len[len.length - 1];
  const at = (s: number) => {
    const v = Math.max(0, Math.min(total, s));
    let i = 1;
    while (i < len.length - 1 && len[i] < v) i++;
    const t = (v - len[i - 1]) / (len[i] - len[i - 1] || 1);
    const [a, b] = [fine[i - 1], fine[i]];
    return {
      x: a[0] + (b[0] - a[0]) * t,
      y: a[1] + (b[1] - a[1]) * t,
      a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
    };
  };
  const d = `M ${fine
    .filter((_, i) => i % step === 0 || i === fine.length - 1)
    .map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" L ")}`;
  return { total, at, d };
};

/**
 * Kroucený provaz podél bodů (plynule proložených). phase = kroucení: roste-li plynule, prameny po provaze běží (1 = o jeden pramen).
 * fray = roztřepené konce [začátek, konec]. tint = barva, do které se provaz obarví, tintBy 0–1 = jak moc.
 */
export const Rope: React.FC<{
  points: [number, number][];
  width?: number;
  phase?: number;
  fray?: [boolean, boolean];
  tint?: string;
  tintBy?: number;
  cold?: number;
  opacity?: number;
}> = ({
  points,
  width = 26,
  phase = 0,
  fray = [false, false],
  tint = "#8a5a3a",
  tintBy = 0,
  cold,
  opacity = 1,
}) => {
  const c = palette(cold);
  const g = (a: string) => c(mixHex(a, tint, tintBy * 0.7));
  const { total, at, d } = sampleCurve(points, 3);
  const pitch = width * 0.72;
  const n = Math.ceil(total / pitch) + 1;
  const ph = ((phase % 1) + 1) % 1;
  return (
    <g opacity={opacity}>
      {[0, total].map((s, e) => {
        if (!fray[e]) return null;
        const p = at(s);
        return (
          <g
            key={e}
            transform={`translate(${p.x} ${p.y}) rotate(${p.a + (e ? 0 : 180)})`}
          >
            {Array.from({ length: 11 }, (_, i) => {
              const q = (i - 5) / 5;
              const l = width * (1.5 + random(`fr${e}${i}`));
              return (
                <path
                  key={i}
                  d={`M -4 ${q * width * 0.34} C ${l * 0.4} ${q * width * 0.42} ${l * 0.7} ${q * width * 0.8} ${l} ${q * width * (0.8 + 0.5 * random(`fq${e}${i}`))}`}
                  stroke={g(i % 2 ? "#b8975c" : "#e2c78c")}
                  strokeWidth={width * 0.1}
                  fill="none"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        );
      })}
      <path
        d={d}
        stroke={g("#4a3520")}
        strokeWidth={width * 0.98}
        fill="none"
        strokeLinejoin="round"
      />
      {Array.from({ length: n }, (_, i) => {
        const s = (i - 0.5 + ph) * pitch;
        if (s < -pitch * 0.2 || s > total + pitch * 0.2) return null;
        // u konců se pramen vynořuje postupně, nic nepřeskočí
        const k = Math.min(
          1,
          (s + pitch * 0.2) / (pitch * 0.5),
          (total + pitch * 0.2 - s) / (pitch * 0.5),
        );
        const p = at(s);
        return (
          <g
            key={i}
            transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.a - 52).toFixed(1)}) scale(${k.toFixed(3)})`}
          >
            <ellipse rx={width * 0.66} ry={width * 0.27} fill={g("#a5834c")} />
            <ellipse
              cx={width * 0.1}
              cy={-width * 0.05}
              rx={width * 0.46}
              ry={width * 0.15}
              fill={g("#d8ba7e")}
            />
            <path
              d={`M ${-width * 0.4} ${width * 0.08} L ${width * 0.42} ${width * 0.03}`}
              stroke={g("#7d602f")}
              strokeWidth={width * 0.05}
              opacity={0.7}
            />
          </g>
        );
      })}
    </g>
  );
};

/** Brk samotný (ležící / letící). (0, 0) = hrot, tělo doprava, délka 550. */
export const Quill: React.FC<PropProps> = ({ cold, ...p }) => (
  <Place {...p}>
    <Pen kind="brk" cold={cold} />
  </Place>
);

/** Skleněný kalamář. Stojí na (0, 0), výška 150, šířka 170. ink 0–1 = hladina. */
export const Inkwell: React.FC<PropProps & { ink?: number }> = ({
  ink = 0.7,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const top = -14 - 78 * ink;
  return (
    <Place {...p}>
      <ellipse cx={14} cy={0} rx={112} ry={13} fill="#120a06" opacity={0.4} />
      <path
        d="M -84 -10 C -86 -2 -80 0 -72 0 H 72 C 80 0 86 -2 84 -10 L 72 -88 C 68 -100 52 -104 44 -108 V -124 H -44 V -108 C -52 -104 -68 -100 -72 -88 Z"
        fill={c("#5d6b62")}
      />
      <path
        d={`M ${-83 + (1 - ink) * -0} -10 C -84 -4 -80 -3 -72 -3 H 72 C 80 -3 84 -4 83 -10 L ${74 + (1 - ink) * 6} ${top} C 30 ${top + 7} -30 ${top + 7} ${-74 - (1 - ink) * 6} ${top} Z`}
        fill={c("#15161f")}
      />
      <ellipse
        cx={0}
        cy={top}
        rx={74 + (1 - ink) * 6}
        ry={8}
        fill={c("#2c3044")}
      />
      <path
        d="M -66 -84 L -76 -14 C -76 -9 -70 -9 -66 -10 L -52 -86 Z"
        fill={c("#dfe8d8")}
        opacity={0.55}
      />
      <path
        d="M 62 -84 L 72 -16"
        stroke={c("#dfe8d8")}
        strokeWidth={4}
        opacity={0.35}
      />
      <path
        d="M -52 -140 H 52 C 58 -140 58 -122 52 -122 H -52 C -58 -122 -58 -140 -52 -140 Z"
        fill={c("#7a6434")}
      />
      <path d="M -52 -140 H 20 V -133 H -54 Z" fill={c("#e3c179")} />
      <ellipse cx={0} cy={-140} rx={52} ry={9} fill={c("#caa458")} />
      <ellipse cx={0} cy={-140} rx={36} ry={6} fill="#0e0d12" />
    </Place>
  );
};

/** Plamen svíčky, knot v (0, 0), výška asi 90. Živý podle snímku; power 0–1, wind −1…1 ho ohne. */
export const Flame: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  power?: number;
  wind?: number;
  seed?: string;
  /** poloměr záře (0 = bez záře) */
  halo?: number;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  power = 1,
  wind = 0,
  seed = "a",
  halo = 260,
}) => {
  const f = useCurrentFrame();
  const id = useUid();
  const o = random(seed) * 100;
  const w =
    Math.sin(f * 0.21 + o) * 3 + Math.sin(f * 0.083 + o * 2) * 4 + wind * 42;
  const h = 92 + Math.sin(f * 0.17 + o) * 5 + Math.sin(f * 0.31 + o * 3) * 3;
  const b = 0.94 + 0.06 * Math.sin(f * 0.13 + o);
  const drop = (r: number, t: number, base: number) =>
    `M 0 ${base} C ${-r * 1.15} ${base} ${-r * 1.1 + w * 0.15} ${-t * 0.42} ${w} ${-t} C ${r * 1.0 + w * 0.3} ${-t * 0.46} ${r * 1.15} ${base} 0 ${base} Z`;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={power <= 0 ? 0 : 1}
    >
      <defs>
        <radialGradient id={`${id}h`}>
          <stop offset="0%" stopColor="#ffd487" stopOpacity={0.62} />
          <stop offset="28%" stopColor="#ffb95c" stopOpacity={0.26} />
          <stop offset="65%" stopColor="#ff9c3c" stopOpacity={0.07} />
          <stop offset="100%" stopColor="#ff9c3c" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#e0782a" stopOpacity={0.75} />
          <stop offset="35%" stopColor="#ffb548" />
          <stop offset="100%" stopColor="#ffdf8e" />
        </linearGradient>
      </defs>
      {halo > 0 && (
        <circle
          cx={w * 0.4}
          cy={-40}
          r={halo * b}
          fill={`url(#${id}h)`}
          opacity={power}
        />
      )}
      <path
        d="M 0 8 C 1 0 -2 -8 3 -16"
        stroke="#1b120c"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <g transform={`scale(${Math.max(0.01, power)})`}>
        <path d={drop(23, h, 4)} fill={`url(#${id}f)`} />
        <path d={drop(13, h * 0.66, 0)} fill="#fff6d6" />
        <path
          d="M -11 2 C -10 8 10 8 11 2 C 7 -6 -7 -6 -11 2 Z"
          fill="#5f7fb0"
          opacity={0.55}
        />
      </g>
    </g>
  );
};

/** Svíčka v mosazném svícnu. Stojí na (0, 0); `length` = délka svíčky, plamen je ve výšce 62 + length. lit 0–1. */
export const Candle: React.FC<
  PropProps & {
    length?: number;
    lit?: number;
    wind?: number;
    seed?: string;
    halo?: number;
    holder?: boolean;
  }
> = ({
  length = 210,
  lit = 1,
  wind = 0,
  seed = "a",
  halo = 260,
  holder = true,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const id = useUid();
  const base = holder ? -46 : 0;
  const t = base - length;
  return (
    <Place {...p}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" x2="1">
          <stop offset="0%" stopColor={c("#f5e6c2")} />
          <stop offset="45%" stopColor={c("#dcc598")} />
          <stop offset="100%" stopColor={c("#8d7350")} />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd98e" stopOpacity={0.9 * lit} />
          <stop offset="100%" stopColor="#ffb75a" stopOpacity={0} />
        </linearGradient>
      </defs>
      {holder && (
        <g>
          <ellipse
            cx={10}
            cy={0}
            rx={128}
            ry={14}
            fill="#120a06"
            opacity={0.4}
          />
          {/* ouško */}
          <path
            d="M 96 -20 C 150 -44 168 6 104 -4"
            stroke={c("#6e4f24")}
            strokeWidth={12}
            fill="none"
          />
          <path
            d="M 98 -24 C 140 -42 154 -16 128 -6"
            stroke={c("#d8ad5c")}
            strokeWidth={4}
            fill="none"
          />
          <path
            d="M -112 -22 C -108 -2 -70 0 0 0 C 70 0 108 -2 112 -22 Z"
            fill={c("#6e4f24")}
          />
          <ellipse cx={0} cy={-22} rx={112} ry={13} fill={c("#a87f3c")} />
          <ellipse cx={0} cy={-20} rx={96} ry={9} fill={c("#6e4f24")} />
          <path
            d="M -108 -20 C -60 -6 -10 -8 30 -9"
            stroke={c("#f3d08a")}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
          <path d="M -34 -58 H 34 L 30 -20 H -30 Z" fill={c("#8a6530")} />
          <path d="M -34 -58 H -8 L -10 -20 H -30 Z" fill={c("#dcb264")} />
        </g>
      )}
      <path
        d={`M -25 ${t + 10} C -25 ${t - 4} -14 ${t + 2} -4 ${t + 5} C 8 ${t + 8} 16 ${t - 6} 25 ${t + 6} V ${base} H -25 Z`}
        fill={`url(#${id}w)`}
      />
      <path
        d={`M -25 ${t + 6} H 25 V ${t + Math.min(110, length)} H -25 Z`}
        fill={`url(#${id}g)`}
      />
      {/* stečený vosk */}
      <path
        d={`M 25 ${t + 6} C 33 ${t + 10} 32 ${t + 40} 32 ${t + 62} C 32 ${t + 74} 20 ${t + 74} 21 ${t + 60} C 22 ${t + 40} 18 ${t + 24} 12 ${t + 6} Z M -26 ${t + 12} C -32 ${t + 20} -32 ${t + 32} -31 ${t + 38} C -30 ${t + 46} -20 ${t + 46} -20 ${t + 36} C -20 ${t + 26} -18 ${t + 18} -12 ${t + 6} Z`}
        fill={c("#f0dfb8")}
      />
      <Flame y={t - 2} power={lit} wind={wind} seed={seed} halo={halo} />
    </Place>
  );
};

/** Petrolejová lampa. Stojí na (0, 0), výška 470. lit 0–1 = knot; halo = poloměr záře. */
export const OilLamp: React.FC<
  PropProps & {
    lit?: number;
    halo?: number;
    seed?: string;
    /** knoflík těsně u hořáku na silnější hřídelce (v šeru nepůsobí jako samostatné kolečko) */
    knobNear?: boolean;
  }
> = ({ lit = 1, halo = 420, seed = "l", knobNear = false, cold, ...p }) => {
  const f = useCurrentFrame();
  const c = palette(cold);
  const id = useUid();
  const b =
    1 +
    0.03 * Math.sin(f * 0.11 + random(seed) * 9) +
    0.02 * Math.sin(f * 0.27);
  const glass =
    "M -34 -226 C -78 -250 -84 -304 -50 -342 C -34 -362 -30 -390 -29 -452 H 29 C 30 -390 34 -362 50 -342 C 84 -304 78 -250 34 -226 Z";
  return (
    <Place {...p}>
      <defs>
        <radialGradient id={`${id}h`}>
          <stop offset="0%" stopColor="#ffdf9c" stopOpacity={0.7} />
          <stop offset="25%" stopColor="#ffbd62" stopOpacity={0.3} />
          <stop offset="60%" stopColor="#ff9c3c" stopOpacity={0.08} />
          <stop offset="100%" stopColor="#ff9c3c" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" x2="1">
          <stop offset="0%" stopColor={c("#e2b866")} />
          <stop offset="35%" stopColor={c("#a87a36")} />
          <stop offset="100%" stopColor={c("#4a3216")} />
        </linearGradient>
      </defs>
      <ellipse cx={12} cy={0} rx={122} ry={14} fill="#120a06" opacity={0.4} />
      <circle cy={-280} r={halo * b} fill={`url(#${id}h)`} opacity={lit} />
      {/* podstavec, nádržka, hořák */}
      <path
        d="M -96 -4 C -96 -22 -34 -26 -22 -52 L -18 -78 H 18 L 22 -52 C 34 -26 96 -22 96 -4 C 96 2 -96 2 -96 -4 Z"
        fill={`url(#${id}b)`}
      />
      <path
        d="M -84 -8 C -76 -20 -30 -26 -17 -52"
        stroke={c("#ffe0a0")}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -92 -120 C -92 -92 -48 -76 0 -76 C 48 -76 92 -92 92 -120 C 92 -152 48 -170 0 -170 C -48 -170 -92 -152 -92 -120 Z"
        fill={`url(#${id}b)`}
      />
      <path
        d="M -80 -124 C -76 -146 -40 -160 -4 -162"
        stroke={c("#ffe9b8")}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -92 -118 C -50 -100 50 -100 92 -118"
        stroke={c("#4a3216")}
        strokeWidth={4}
        fill="none"
        opacity={0.6}
      />
      <path d="M -26 -196 H 26 L 32 -164 H -32 Z" fill={`url(#${id}b)`} />
      <path d="M -44 -228 H 44 L 36 -194 H -36 Z" fill={`url(#${id}b)`} />
      {[-28, -14, 0, 14, 28].map((x) => (
        <path
          key={x}
          d={`M ${x * 1.1} -224 L ${x} -198`}
          stroke={c("#4a3216")}
          strokeWidth={4}
          opacity={0.65}
        />
      ))}
      {knobNear ? (
        <g>
          <path d="M 26 -182 H 46" stroke={c("#8a6530")} strokeWidth={11} />
          <rect
            x={42}
            y={-194}
            width={13}
            height={24}
            rx={4}
            fill={c("#7a5a2a")}
          />
          <path
            d="M 45 -191 H 52"
            stroke={c("#c79a52")}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <path d="M 34 -182 H 58" stroke={c("#7a5a2a")} strokeWidth={6} />
          <circle cx={64} cy={-182} r={12} fill={c("#c0924a")} />
        </g>
      )}
      {/* sklo a plamen */}
      <path d={glass} fill={c("#c9d2c0")} opacity={0.14} />
      <g opacity={lit}>
        <path d={glass} fill="#ffcf7c" opacity={0.3} />
        <path
          d={`M -26 -230 C -34 -262 -14 -288 0 ${-318 * b} C 14 -288 34 -262 26 -230 Z`}
          fill="#ffb548"
        />
        <path
          d={`M -16 -230 C -20 -254 -8 -272 0 ${-294 * b} C 8 -272 20 -254 16 -230 Z`}
          fill="#fff4cf"
        />
      </g>
      <path
        d={glass}
        fill="none"
        stroke={c("#e8ecd9")}
        strokeWidth={4}
        opacity={0.5}
      />
      <path
        d="M -62 -268 C -66 -300 -44 -326 -38 -344"
        stroke="#ffffff"
        strokeWidth={8}
        opacity={0.5}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -21 -380 V -444"
        stroke="#ffffff"
        strokeWidth={5}
        opacity={0.4}
        strokeLinecap="round"
      />
    </Place>
  );
};

/**
 * Dřevěný korbel s pěnou. Stojí na (0, 0), výška 330, šířka 230, ucho vpravo (střed ucha 160, −165; svislé držadlo → GripHand rotate −90).
 * foam 0–1 = kolik pěny přetéká.
 */
export const Tankard: React.FC<PropProps & { foam?: number }> = ({
  foam = 1,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const staves = [-104, -66, -26, 16, 58, 104];
  const cols = ["#b07a42", "#a06a36", "#8a582c", "#714622", "#52321a"];
  return (
    <Place {...p}>
      <ellipse cx={16} cy={0} rx={132} ry={14} fill="#120a06" opacity={0.42} />
      <path
        d="M 92 -268 C 190 -290 206 -210 194 -150 C 184 -92 150 -58 92 -62 L 92 -96 C 134 -94 154 -118 160 -158 C 168 -212 156 -244 92 -234 Z"
        fill={c("#4a2d17")}
      />
      <path
        d="M 96 -262 C 172 -280 192 -222 186 -176"
        stroke={c("#b98650")}
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
      {cols.map((col, i) => (
        <path
          key={col}
          d={`M ${staves[i]} ${10 - (staves[i] / 104) ** 2 * 10} Q ${(staves[i] + staves[i + 1]) / 2} ${11 - ((staves[i] + staves[i + 1]) / 208) ** 2 * 10} ${staves[i + 1]} ${10 - (staves[i + 1] / 104) ** 2 * 10} L ${staves[i + 1] * 0.9} -300 H ${staves[i] * 0.9} Z`}
          fill={c(col)}
          stroke={c("#2f1c0e")}
          strokeWidth={3}
        />
      ))}
      <path d="M -98 -6 L -89 -294" stroke={c("#e8b878")} strokeWidth={5} />
      {[-42, -232].map((y) => {
        const w = 104 + y * 0.034;
        return (
          <g key={y}>
            <path
              d={`M ${-w - 3} ${y} C -40 ${y + 12} 40 ${y + 12} ${w + 3} ${y} V ${y - 26} C 40 ${y - 14} -40 ${y - 14} ${-w - 3} ${y - 26} Z`}
              fill={c("#3b3733")}
            />
            <path
              d={`M ${-w - 1} ${y - 22} C -50 ${y - 12} -10 ${y - 11} 20 ${y - 12}`}
              stroke={c("#a39a8a")}
              strokeWidth={5}
              fill="none"
            />
          </g>
        );
      })}
      {/* pěna */}
      <g>
        <path
          d={`M -98 -292 C -128 -300 -122 -338 -92 -336 C -86 -366 -40 -374 -22 -352 C 0 -378 48 -372 56 -346 C 92 -356 118 -322 98 -294 C 98 -284 88 -280 84 -288 C 78 -272 60 -274 58 -286 C 40 -276 10 -278 -4 -286 C -12 ${-280 + foam * 58} -38 ${-282 + foam * 62} -40 -286 C -48 -276 -58 -276 -62 -288 C -66 ${-286 + foam * 104} -92 ${-288 + foam * 104} -94 -290 Z`}
          fill={c("#e9d9b4")}
        />
        <path
          d="M -104 -306 C -108 -326 -92 -330 -82 -326 C -78 -354 -42 -362 -24 -340 C -4 -362 34 -362 44 -338 C 60 -344 78 -338 82 -326 C 40 -316 -20 -310 -60 -302 C -76 -298 -96 -296 -104 -306 Z"
          fill={c("#fffaea")}
        />
        {[
          [-52, -318, 9],
          [6, -326, 7],
          [46, -306, 10],
          [-12, -300, 6],
          [74, -312, 6],
        ].map(([x, y, r]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={r}
            fill="none"
            stroke={c("#c8b283")}
            strokeWidth={3}
            opacity={0.6}
          />
        ))}
      </g>
    </Place>
  );
};

/** Mince. (0, 0) = střed, průměr 84. tilt 1 = čelně, 0,3 = leží; text = číslo/písmeno na líci (z props scény). glint 0–1 = lesk. */
export const Coin: React.FC<
  PropProps & {
    tilt?: number;
    metal?: "zlato" | "stribro" | "med";
    text?: string;
    glint?: number;
  }
> = ({ tilt = 1, metal = "stribro", text, glint = 0, cold, ...p }) => {
  const c = palette(cold);
  const m = {
    zlato: ["#6e4a14", "#c9952f", "#f6d885"],
    stribro: ["#4c4740", "#a29a8a", "#ece4d0"],
    med: ["#4a2412", "#a35c30", "#eaa878"],
  }[metal];
  const th = 9 * Math.sqrt(Math.max(0, 1 - tilt * tilt)) + 2;
  return (
    <Place {...p}>
      <path
        d={`M -42 0 V ${th} A 42 ${42 * tilt} 0 0 0 42 ${th} V 0 Z`}
        fill={c(m[0])}
      />
      <g transform={`scale(1 ${tilt})`}>
        <circle r={42} fill={c(m[1])} />
        <circle
          r={33}
          fill="none"
          stroke={c(m[0])}
          strokeWidth={2.5}
          opacity={0.8}
        />
        <circle
          r={37.5}
          fill="none"
          stroke={c(m[0])}
          strokeWidth={4}
          strokeDasharray="2 4.5"
          opacity={0.7}
        />
        {text ? (
          <text
            y={13}
            textAnchor="middle"
            fontSize={38}
            fontWeight={700}
            fontFamily="Georgia, serif"
            fill={c(m[0])}
          >
            {text}
          </text>
        ) : (
          <path
            d="M 0 -20 C -6 -20 -8 -14 -5 -10 C -18 -20 -28 -8 -22 8 C -18 4 -14 6 -12 10 C -8 2 -4 6 -4 12 L -10 22 H 10 L 4 12 C 4 6 8 2 12 10 C 14 6 18 4 22 8 C 28 -8 18 -20 5 -10 C 8 -14 6 -20 0 -20 Z"
            fill={c(m[0])}
            opacity={0.85}
          />
        )}
        <path
          d="M -40 -8 A 41 41 0 0 1 14 -38"
          stroke={c(m[2])}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M -24 -30 L 0 -34 L 30 26 L 10 34 Z"
          fill="#ffffff"
          opacity={0.5 * glint}
        />
      </g>
    </Place>
  );
};

/** Plecháček/hrnek. Stojí na (0, 0), výška 170, ucho vpravo. steam 0–1 = pára. */
export const Mug: React.FC<PropProps & { color?: string; steam?: number }> = ({
  color = "#e4dcc6",
  steam = 0,
  cold,
  ...p
}) => {
  const f = useCurrentFrame();
  const c = palette(cold);
  const id = useUid();
  return (
    <Place {...p}>
      <defs>
        <linearGradient id={`${id}m`} x1="0" x2="1">
          <stop offset="0%" stopColor={c(mixHex(color, "#ffffff", 0.35))} />
          <stop offset="40%" stopColor={c(color)} />
          <stop offset="100%" stopColor={c(mixHex(color, "#2a1a10", 0.62))} />
        </linearGradient>
      </defs>
      <ellipse cx={12} cy={0} rx={94} ry={11} fill="#120a06" opacity={0.42} />
      <path
        d="M 70 -132 C 142 -142 146 -48 66 -46"
        stroke={c(mixHex(color, "#2a1a10", 0.5))}
        strokeWidth={17}
        fill="none"
      />
      <path
        d="M 74 -136 C 128 -142 136 -94 118 -68"
        stroke={c(mixHex(color, "#ffffff", 0.2))}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -76 -164 L -70 -12 C -69 -4 -40 0 0 0 C 40 0 69 -4 70 -12 L 76 -164 Z"
        fill={`url(#${id}m)`}
      />
      <ellipse cy={-164} rx={76} ry={12} fill={c("#274060")} />
      <ellipse cy={-163} rx={69} ry={8.5} fill={c("#2a1a10")} />
      <path
        d="M -64 -164 C -40 -170 10 -171 40 -169"
        stroke={c("#7a5434")}
        strokeWidth={3}
        fill="none"
        opacity={0.8}
      />
      {/* odprýsknutý smalt */}
      <path
        d="M 26 -14 C 34 -22 46 -18 46 -8 C 40 -3 30 -3 26 -14 Z"
        fill={c("#30303a")}
      />
      {[0, 1, 2].map((i) => {
        const t = (f * 0.008 + i / 3) % 1;
        const s = Math.sin(f * 0.04 + i * 2) * 10;
        return (
          <path
            key={i}
            d={`M ${(i - 1) * 24} ${-172 - t * 60} C ${(i - 1) * 24 - 26 + s} ${-206 - t * 70} ${(i - 1) * 24 + 26 + s} ${-236 - t * 80} ${(i - 1) * 24 + s} ${-276 - t * 90}`}
            stroke="#fff3dc"
            strokeWidth={12}
            strokeLinecap="round"
            fill="none"
            opacity={0.16 * steam * Math.sin(Math.PI * t)}
          />
        );
      })}
    </Place>
  );
};

/** Obálka zepředu. (0, 0) = střed, 340 × 220. address = řádky adresy, postmark = text razítka (obojí z props scény); stampColor = známka. */
export const Envelope: React.FC<
  PropProps & {
    address?: string[];
    postmark?: string;
    stampColor?: string;
    font?: string;
    back?: boolean;
  }
> = ({
  address = [],
  postmark,
  stampColor = "#8a3a2c",
  font = "cursive",
  back = false,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const id = useUid();
  return (
    <Place {...p}>
      <path d="M -164 -102 H 178 V 122 H -164 Z" fill="#120a06" opacity={0.3} />
      <path d="M -170 -110 H 170 V 110 H -170 Z" fill={c("#dcc79c")} />
      <path
        d="M -170 -110 H 170 L 166 -106 H -166 V 106 L -170 110 Z"
        fill={c("#fbf0d2")}
      />
      <path d="M -166 106 H 170 V -100 L 166 106 Z" fill={c("#a88d5e")} />
      {back ? (
        <g>
          <path d="M -170 -110 L 0 26 L 170 -110 Z" fill={c("#cdb586")} />
          <path
            d="M -170 -110 L 0 26 L 170 -110"
            stroke={c("#8d734a")}
            strokeWidth={3.5}
            fill="none"
          />
          <path
            d="M -170 110 L -34 0 M 170 110 L 34 0"
            stroke={c("#a88d5e")}
            strokeWidth={3}
          />
          <circle cy={22} r={27} fill={c("#7a1f18")} />
          <circle cx={-3} cy={19} r={20} fill={c("#a5342a")} />
          <circle
            cy={22}
            r={14}
            fill="none"
            stroke={c("#6a1812")}
            strokeWidth={3}
          />
          <path
            d="M -20 10 C -14 -2 0 -6 8 -4"
            stroke={c("#f0a08c")}
            strokeWidth={3.5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          {/* známka se zoubky */}
          <g transform="translate(118 -62)">
            <rect
              x={-32}
              y={-37}
              width={64}
              height={74}
              fill={c("#f6ead0")}
              stroke={c("#dcc79c")}
              strokeWidth={5}
              strokeDasharray="4 5"
            />
            <rect x={-25} y={-30} width={50} height={60} fill={c(stampColor)} />
            <circle cy={-6} r={15} fill={c("#f0dcb4")} opacity={0.85} />
            <path
              d="M -18 24 C -12 8 12 8 18 24 Z"
              fill={c("#f0dcb4")}
              opacity={0.85}
            />
          </g>
          {address.map((t, i) => (
            <text
              key={i}
              x={-120 + i * 14}
              y={2 + i * 34}
              fontSize={27}
              fontFamily={font}
              fill={c("#33261c")}
            >
              {t}
            </text>
          ))}
          <g
            stroke={c("#2b2a3a")}
            fill="none"
            opacity={0.72}
            transform="translate(56 -56) rotate(-10)"
          >
            <circle r={38} strokeWidth={3.5} />
            <circle r={24} strokeWidth={2.5} />
            {[-14, -4, 6, 16].map((y) => (
              <path
                key={y}
                d={`M 40 ${y} C 56 ${y - 6} 70 ${y + 6} 104 ${y}`}
                strokeWidth={3}
              />
            ))}
            {postmark && (
              <g>
                <defs>
                  <path id={`${id}t`} d="M -28 0 A 28 28 0 0 1 28 0" />
                </defs>
                <text
                  fontSize={11.5}
                  fill={c("#2b2a3a")}
                  stroke="none"
                  fontFamily="Georgia, serif"
                  letterSpacing={0.5}
                >
                  <textPath
                    href={`#${id}t`}
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    {postmark}
                  </textPath>
                </text>
              </g>
            )}
          </g>
        </g>
      )}
    </Place>
  );
};

/** Dřevěné chrastítko. (0, 0) = střed držátka (drží BabyGrip/GripHand), hlavička doleva; délka asi 270. shake −1…1 = vychýlení kroužků. */
export const Rattle: React.FC<PropProps & { shake?: number }> = ({
  shake = 0,
  cold,
  ...p
}) => {
  const c = palette(cold);
  return (
    <Place {...p}>
      <path
        d="M -78 -10 H 70 C 82 -20 100 -14 100 0 C 100 14 82 20 70 10 H -78 Z"
        fill={c("#6e4424")}
      />
      <path
        d="M -78 -8 H 68 C 80 -16 92 -12 94 -4 C 70 -6 0 -2 -78 -2 Z"
        fill={c("#d09c62")}
      />
      {/* kroužky na krčku */}
      {[-66, -46].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} 0) rotate(${shake * (16 + i * 7)})`}
        >
          <ellipse
            rx={11}
            ry={36}
            fill="none"
            stroke={c(i ? "#3c5a58" : "#8a3a2c")}
            strokeWidth={11}
          />
          <path
            d="M -9 -20 C -8 -32 2 -38 7 -30"
            stroke={c(i ? "#a8ccc0" : "#eba088")}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      <ellipse cx={-130} rx={62} ry={54} fill={c("#8a5a30")} />
      <path
        d="M -190 -6 C -188 -36 -160 -52 -130 -52 C -104 -52 -84 -40 -74 -22 C -100 -30 -160 -26 -190 -6 Z"
        fill={c("#dcaa70")}
      />
      <path
        d="M -188 -14 C -150 -4 -110 -4 -72 -14 M -188 14 C -150 24 -110 24 -72 14"
        stroke={c("#8a2f24")}
        strokeWidth={8}
        fill="none"
      />
      <path
        d="M -172 -30 C -160 -42 -146 -46 -132 -46"
        stroke={c("#ffe6b8")}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
    </Place>
  );
};

/** Hoblík. Stojí na (0, 0) = střed spodku, 500 × 90 (s nožem 190), jede DOLEVA. curl 0–1 = hoblina vyrůstá z ústí. */
export const Plane: React.FC<PropProps & { curl?: number }> = ({
  curl = 0,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const n = 46;
  const spiral = Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * curl;
    const a = -1.9 - t * 9;
    const r = 58 * (1 - t * 0.62);
    return `${(-62 - 50 * t + r * Math.cos(a)).toFixed(1)} ${(-136 - 26 * t + r * Math.sin(a) + 14).toFixed(1)}`;
  });
  return (
    <Place {...p}>
      <path d="M -240 6 H 268 L 258 12 H -230 Z" fill="#120a06" opacity={0.4} />
      {/* nůž a klín */}
      <path d="M 2 -86 L 52 -196 L 78 -188 L 34 -86 Z" fill={c("#5c5a56")} />
      <path d="M 2 -86 L 52 -196 L 60 -194 L 12 -86 Z" fill={c("#d9d4c6")} />
      <path
        d="M 30 -86 L 66 -166 C 78 -172 92 -164 92 -152 L 66 -86 Z"
        fill={c("#7c4e28")}
      />
      <path d="M 30 -86 L 66 -166 L 74 -166 L 42 -86 Z" fill={c("#c89458")} />
      {/* rohatina (držadlo vpředu) */}
      <path
        d="M -206 -84 C -204 -112 -196 -130 -214 -158 C -218 -178 -184 -184 -172 -164 C -160 -140 -164 -112 -152 -84 Z"
        fill={c("#7c4e28")}
      />
      <path
        d="M -200 -86 C -196 -114 -190 -132 -207 -158 C -206 -170 -194 -172 -188 -164 C -176 -140 -184 -112 -182 -86 Z"
        fill={c("#d6a468")}
      />
      {/* tělo */}
      <path
        d="M -250 -84 C -250 -90 -246 -92 -240 -92 H 240 C 248 -92 252 -88 252 -80 V 0 H -250 Z"
        fill={c("#8a5a30")}
      />
      <path
        d="M -250 -84 C -250 -90 -246 -92 -240 -92 H 240 C 248 -92 252 -88 252 -80 L 240 -74 H -250 Z"
        fill={c("#dcab6e")}
      />
      <path d="M -250 -20 H 252 V 0 H -250 Z" fill={c("#4e3018")} />
      <path
        d="M -226 -52 C -120 -60 -60 -44 40 -52 S 200 -58 236 -48 M -200 -34 C -100 -40 20 -28 120 -36"
        stroke={c("#5e3a1c")}
        strokeWidth={3}
        fill="none"
        opacity={0.6}
      />
      <path d="M -36 -92 H 40 L 22 -62 H -14 Z" fill={c("#2a180c")} />
      {/* hoblina */}
      {curl > 0.01 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d={`M -2 -70 C -20 -96 -40 -112 ${spiral.join(" L ").replace(" L", " L")}`.replace(
              /C (.*?) (-?\d+\.\d+ -?\d+\.\d+)/,
              "C $1 $2",
            )}
            stroke={c("#8d6a38")}
            strokeWidth={17}
          />
          <path
            d={`M -2 -70 C -20 -96 -40 -112 ${spiral.join(" L ")}`}
            stroke={c("#f3d9a0")}
            strokeWidth={10}
          />
        </g>
      )}
    </Place>
  );
};

/** Síto na mouku, šikmý pohled. (0, 0) = střed obruče, šířka 480, hloubka obruče 96. flour 0–1 = hromádka mouky; fall 0–1 = sype se. */
export const Sieve: React.FC<PropProps & { flour?: number; fall?: number }> = ({
  flour = 0.6,
  fall = 0,
  cold,
  ...p
}) => {
  const f = useCurrentFrame();
  const c = palette(cold);
  const id = useUid();
  const [rx, ry] = [240, 78];
  return (
    <Place {...p}>
      <defs>
        <clipPath id={`${id}c`}>
          <ellipse cy={26} rx={rx - 20} ry={ry - 12} />
        </clipPath>
        <linearGradient id={`${id}r`} x1="0" x2="1">
          <stop offset="0%" stopColor={c("#e0b478")} />
          <stop offset="30%" stopColor={c("#a87642")} />
          <stop offset="100%" stopColor={c("#4a2d16")} />
        </linearGradient>
      </defs>
      {/* padající mouka */}
      {fall > 0 &&
        Array.from({ length: 90 }, (_, i) => {
          const t =
            (f * (0.012 + 0.008 * random(`s${i}`)) + random(`o${i}`)) % 1;
          const x = (random(`x${i}`) - 0.5) * 340;
          return (
            <circle
              key={i}
              cx={x + Math.sin(f * 0.05 + i) * 5}
              cy={86 + t * t * 420}
              r={1.6 + 2.6 * random(`r${i}`)}
              fill={c("#fff8e6")}
              opacity={0.75 * fall * Math.sin(Math.PI * Math.min(1, t * 1.1))}
            />
          );
        })}
      {/* vnitřek obruče */}
      <ellipse rx={rx} ry={ry} fill={c("#6a4324")} />
      <path
        d={`M ${-rx} 0 A ${rx} ${ry} 0 0 1 ${rx} 0 L ${rx - 16} 22 A ${rx - 16} ${ry - 8} 0 0 0 ${-rx + 16} 22 Z`}
        fill={c("#8d6034")}
      />
      <ellipse cy={26} rx={rx - 20} ry={ry - 12} fill={c("#3a2716")} />
      <g clipPath={`url(#${id}c)`}>
        <g stroke={c("#d8c69c")} strokeWidth={2} opacity={0.6}>
          {Array.from({ length: 44 }, (_, i) => (
            <path key={i} d={`M ${-440 + i * 20} -60 L ${-340 + i * 20} 120`} />
          ))}
          {Array.from({ length: 44 }, (_, i) => (
            <path
              key={`b${i}`}
              d={`M ${-340 + i * 20} -60 L ${-440 + i * 20} 120`}
            />
          ))}
        </g>
        <g
          transform={`translate(0 ${26 + (1 - flour) * 60}) scale(${0.6 + 0.4 * flour} ${flour})`}
        >
          <path
            d="M -190 20 C -140 6 -90 -30 -36 -52 C -10 -62 20 -58 44 -44 C 90 -22 140 8 190 22 C 120 52 -120 52 -190 20 Z"
            fill={c("#d6c6a2")}
          />
          <path
            d="M -180 18 C -130 6 -86 -28 -36 -48 C -14 -56 8 -54 24 -46 C 0 -20 -60 20 -120 32 C -150 30 -170 26 -180 18 Z"
            fill={c("#fff8e6")}
          />
        </g>
      </g>
      {/* přední stěna obruče */}
      <path
        d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0 V 58 A ${rx} ${ry} 0 0 1 ${-rx} 58 Z`}
        fill={`url(#${id}r)`}
      />
      <path
        d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0`}
        stroke={c("#f0cb92")}
        strokeWidth={6}
        fill="none"
      />
      <path
        d={`M ${-rx + 1} 44 A ${rx} ${ry} 0 0 0 ${rx - 1} 44`}
        stroke={c("#3a2312")}
        strokeWidth={4}
        fill="none"
        opacity={0.55}
      />
      {[-0.28, 0.28].map((q) => (
        <circle key={q} cx={q * 60} cy={ry + 26} r={5} fill={c("#3a2312")} />
      ))}
    </Place>
  );
};

/** Bič. (0, 0) = úchop na násadě; násada vodorovně, tenký konec doleva, šňůra visí a vlní se. swing −1…1 = švihnutí. */
export const Whip: React.FC<
  PropProps & { swing?: number; length?: number }
> = ({ swing = 0, length = 520, cold, ...p }) => {
  const c = palette(cold);
  const tip = -length;
  const s = swing;
  const cord = `M ${tip} ${-8} C ${tip - 110} ${40 - s * 90} ${tip - 130 - s * 90} ${200 - s * 160} ${tip - 60 - s * 200} ${290 - s * 190} S ${tip + 40 - s * 330} ${400 - s * 320} ${tip - 70 - s * 420} ${470 - s * 330}`;
  return (
    <Place {...p}>
      <path
        d={cord}
        stroke={c("#1e130c")}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={cord}
        stroke={c("#a37a4c")}
        strokeWidth={3.5}
        strokeDasharray="9 5"
        fill="none"
      />
      <path
        d={`M 130 -15 L ${tip} -5 V 1 L 130 15 C 142 12 142 -12 130 -15 Z`}
        fill={c("#4a2d18")}
      />
      <path d={`M 128 -12 L ${tip} -4 V -2 L 128 -4 Z`} fill={c("#cf9c62")} />
      {/* kožený omot držadla */}
      <path d="M 122 -17 L -110 -15 V 15 L 122 17 Z" fill={c("#23160f")} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M ${-100 + i * 19} 14 L ${-88 + i * 19} -14`}
          stroke={c("#7a5232")}
          strokeWidth={5}
        />
      ))}
      <circle cx={tip} cy={-3} r={8} fill={c("#8a2f24")} />
    </Place>
  );
};

/** Kovářské kladivo. (0, 0) = úchop na násadě (vodorovně), hlava vlevo, bije dolů. glow 0–1 = odlesk výhně na hlavě.
 * lying 0–1 = pootočí se kolem násady a položí na bok (1 = hlava leží, spodek 42 pod osou násady). */
export const SmithHammer: React.FC<
  PropProps & { glow?: number; lying?: number }
> = ({ glow = 0, lying = 0, cold, ...p }) => {
  const c = palette(cold);
  const id = useUid();
  return (
    <Place {...p}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffb050" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#ff7a2c" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path
        d="M -330 -13 C -200 -11 -100 -19 0 -19 C 70 -19 120 -23 168 -21 C 182 -18 182 18 168 21 C 120 23 70 19 0 19 C -100 19 -200 11 -330 13 Z"
        fill={c("#6a4322")}
      />
      <path
        d="M -330 -11 C -200 -9 -100 -17 0 -17 C 70 -17 120 -21 168 -19 L 172 -9 C 100 -9 -100 -5 -330 -3 Z"
        fill={c("#d3a064")}
      />
      <path
        d="M -200 6 C -120 4 -60 10 40 8 M 60 10 C 100 12 130 10 160 12"
        stroke={c("#3e2512")}
        strokeWidth={3}
        fill="none"
        opacity={0.6}
      />
      {/* hlava: nahoře nos, dole bijec; vleže je vidět zkrácená */}
      <g transform={`scale(1 ${1 - 0.68 * lying})`}>
        <path
          d="M -384 -34 L -368 -124 C -366 -132 -334 -132 -332 -124 L -314 -34 V 34 L -302 48 V 122 C -302 130 -396 130 -396 122 V 48 L -384 34 Z"
          fill={c("#33322f")}
        />
        <path
          d="M -380 -32 L -365 -122 H -350 L -358 -32 V 34 L -366 50 V 122 C -376 124 -390 124 -392 120 V 50 L -380 36 Z"
          fill={c("#8f8b80")}
        />
        <path
          d="M -396 104 H -302 V 122 C -302 130 -396 130 -396 122 Z"
          fill={c("#6f6b62")}
        />
        <path
          d="M -378 -34 L -364 -120 M -390 52 V 118"
          stroke={c("#ece4d2")}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d="M -340 -16 H -326 V 16 H -340 Z"
          fill={c("#1c1a18")}
          opacity={0.6}
        />
        <path
          d="M -396 122 C -396 130 -302 130 -302 122 V 48 L -314 34 V 0 H -384 V 34 L -396 48 Z"
          fill={`url(#${id}g)`}
          opacity={glow}
        />
        <path
          d="M -396 122 C -396 130 -302 130 -302 122"
          stroke="#ffd08a"
          strokeWidth={6}
          fill="none"
          opacity={glow}
        />
      </g>
      {/* vleže se k divákovi otočí plocha, kterou kladivo bije */}
      <g opacity={Math.max(0, 2 * lying - 1)}>
        <rect
          x={-397}
          y={-42}
          width={96}
          height={84}
          rx={12}
          fill={c("#4b4841")}
        />
        <rect
          x={-390}
          y={-36}
          width={82}
          height={70}
          rx={10}
          fill={c("#8f8b80")}
        />
        <path
          d="M -384 -31 H -314"
          stroke={c("#ece4d2")}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>
    </Place>
  );
};

/** Radlice pluhu se slupicí. (0, 0) = hrot v zemi, jede DOLEVA, hřídel běží doleva ke koni, kleče doprava nahoru (konec klečí 760, −545). soil 0–1 = hlína na odhrnovačce. */
export const Ploughshare: React.FC<PropProps & { soil?: number }> = ({
  soil = 1,
  cold,
  ...p
}) => {
  const c = palette(cold);
  const id = useUid();
  return (
    <Place {...p}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0%" stopColor={c("#f0ead8")} />
          <stop offset="32%" stopColor={c("#a8a396")} />
          <stop offset="70%" stopColor={c("#5c5a54")} />
          <stop offset="100%" stopColor={c("#33322f")} />
        </linearGradient>
      </defs>
      {/* hřídel a slupice */}
      <path
        d="M -1100 -286 L 340 -366 V -320 L -1100 -246 Z"
        fill={c("#5a3820")}
      />
      <path
        d="M -1100 -286 L 340 -366 V -352 L -1100 -274 Z"
        fill={c("#c08f58")}
      />
      <path d="M 250 -350 L 312 -354 L 330 -60 H 262 Z" fill={c("#3a3836")} />
      <path d="M 250 -350 L 268 -351 L 284 -60 H 262 Z" fill={c("#8a867a")} />
      {/* kleče (držadla): konec (760, −560) */}
      <path
        d="M 296 -330 C 420 -350 520 -520 640 -556 C 690 -570 740 -566 772 -560 C 784 -556 782 -532 770 -530 C 700 -536 660 -528 600 -484 C 520 -420 440 -320 310 -290 Z"
        fill={c("#5a3820")}
      />
      <path
        d="M 300 -332 C 424 -354 522 -520 642 -554 C 690 -568 738 -564 770 -558 L 768 -549 C 700 -556 660 -550 604 -512 C 520 -450 440 -340 304 -318 Z"
        fill={c("#c08f58")}
      />
      {/* plaz */}
      <path d="M 60 -10 L 470 -34 V 0 L 60 6 Z" fill={c("#2c2b29")} />
      {/* odhrnovačka */}
      <path
        d="M 120 -58 C 180 -170 300 -262 470 -286 C 520 -290 548 -262 540 -226 C 520 -140 440 -60 300 -22 L 120 -14 Z"
        fill={`url(#${id}s)`}
      />
      <path
        d="M 124 -60 C 184 -168 304 -258 470 -282"
        stroke={c("#fffaf0")}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 210 -60 C 270 -140 380 -210 500 -226 M 260 -46 C 330 -110 420 -160 516 -176"
        stroke={c("#ffffff")}
        strokeWidth={4}
        opacity={0.28}
        fill="none"
      />
      {/* čepel */}
      <path
        d="M 0 0 C 40 -40 90 -70 150 -84 L 210 -20 C 140 -2 70 6 0 0 Z"
        fill={c("#8d897e")}
      />
      <path
        d="M 0 0 C 40 -40 90 -70 150 -84 L 162 -71 C 104 -56 50 -28 0 0 Z"
        fill={c("#f6f0e0")}
      />
      <circle cx={166} cy={-52} r={6} fill={c("#33322f")} />
      <circle cx={186} cy={-32} r={6} fill={c("#33322f")} />
      <g opacity={soil}>
        <path
          d="M 300 -22 C 360 -40 420 -70 470 -116 C 478 -96 462 -80 470 -64 C 446 -56 440 -34 414 -32 C 390 -14 340 -14 300 -22 Z"
          fill={c("#33210f")}
        />
        {[
          [430, -150, 12],
          [470, -170, 8],
          [380, -92, 10],
          [506, -140, 7],
          [330, -60, 8],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={c("#3f2913")} />
        ))}
      </g>
    </Place>
  );
};

/** Kapesní dýmka. (0, 0) = hlavička (vejde se do OpenHand i PinchHand), náustek doprava; délka 330. ember 0–1 = žhne; smoke 0–1 = kouř. */
export const Pipe: React.FC<PropProps & { ember?: number; smoke?: number }> = ({
  ember = 0,
  smoke = 0,
  cold,
  ...p
}) => {
  const f = useCurrentFrame();
  const c = palette(cold);
  const id = useUid();
  const pulse = 0.75 + 0.25 * Math.sin(f * 0.07);
  return (
    <Place {...p}>
      <defs>
        <radialGradient id={`${id}s`}>
          <stop offset="0%" stopColor="#f0e4cc" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#f0e4cc" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}e`}>
          <stop offset="0%" stopColor="#ff9a4c" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#ff8a3c" stopOpacity={0} />
        </radialGradient>
      </defs>
      {smoke > 0 &&
        [0, 1, 2, 3].map((i) => {
          const t = (f * 0.0055 + i / 4) % 1;
          const s = Math.sin(f * 0.03 + i * 1.7) * 22;
          return (
            <ellipse
              key={i}
              cx={s * t * 2}
              cy={-74 - t * 280}
              rx={20 + t * 70}
              ry={28 + t * 54}
              fill={`url(#${id}s)`}
              opacity={0.42 * smoke * Math.sin(Math.PI * t)}
            />
          );
        })}
      <path
        d="M 26 14 C 90 22 130 -6 180 -22 L 268 -44 C 280 -46 282 -34 270 -30 L 188 -4 C 130 18 96 48 30 48 Z"
        fill={c("#3c2114")}
      />
      <path
        d="M 34 16 C 92 22 134 -4 182 -20 L 180 -12 C 134 4 96 28 34 26 Z"
        fill={c("#b9744a")}
      />
      <path
        d="M 176 -24 L 268 -46 C 282 -48 284 -32 270 -28 L 184 -3 Z"
        fill={c("#17100c")}
      />
      <path
        d="M 180 -21 L 266 -42"
        stroke={c("#8a7a68")}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M 166 -21 L 180 -26 L 188 0 L 174 5 Z" fill={c("#d0a452")} />
      <path
        d="M -46 -62 C -52 -10 -44 52 0 56 C 44 56 52 10 46 -62 Z"
        fill={c("#5a301c")}
      />
      <path
        d="M -46 -62 C -52 -10 -44 44 -8 54 C -30 30 -34 -20 -28 -62 Z"
        fill={c("#c47e50")}
      />
      <path
        d="M -38 -40 C -40 -10 -36 14 -28 30"
        stroke={c("#ffdcae")}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cy={-62} rx={46} ry={11} fill={c("#8a4c2c")} />
      <ellipse cy={-62} rx={33} ry={7} fill="#140c08" />
      <ellipse
        cy={-61}
        rx={29}
        ry={5.5}
        fill="#ff7a2c"
        opacity={ember * pulse}
      />
      <circle cy={-66} r={90} fill={`url(#${id}e)`} opacity={ember * pulse} />
    </Place>
  );
};

/** Malá veslice. (0, 0) = střed na hladině, délka 620; kreslí se i pár vesel. row −1…1 = záběr. V dálce zmenši scale. */
export const RowBoat: React.FC<
  PropProps & { row?: number; reflection?: number }
> = ({ row = 0, reflection = 0.35, cold, ...p }) => {
  const c = palette(cold);
  const hull_ =
    "M -310 -92 C -270 -30 -220 8 -150 14 H 170 C 230 10 268 -20 286 -74 C 180 -50 -160 -46 -310 -92 Z";
  return (
    <Place {...p}>
      <g transform="translate(0 28) scale(1 -0.5)" opacity={reflection}>
        <path d={hull_} fill={c("#1c1812")} />
      </g>
      {/* vzdálenější bok a lavičky */}
      <path
        d="M -310 -92 C -160 -74 170 -74 286 -74 C 180 -46 -160 -42 -310 -92 Z"
        fill={c("#2a1a0f")}
      />
      <path
        d="M -110 -66 H -40 L -30 -52 H -108 Z M 80 -66 H 150 L 146 -52 H 84 Z"
        fill={c("#a87a48")}
      />
      {/* veslo za lodí */}
      <path d={hull_} fill={c("#6a4526")} />
      <path
        d="M -310 -92 C -160 -46 180 -50 286 -74 L 284 -62 C 180 -36 -160 -32 -302 -80 Z"
        fill={c("#d6a66c")}
      />
      <path
        d="M -284 -58 C -160 -8 180 -12 272 -38 M -250 -24 C -150 6 180 4 240 -10"
        stroke={c("#3a2412")}
        strokeWidth={4}
        fill="none"
        opacity={0.7}
      />
      <path
        d="M -300 -78 C -262 -28 -214 6 -150 12"
        stroke={c("#f0cb92")}
        strokeWidth={4}
        fill="none"
        opacity={0.7}
      />
      <g transform={`translate(20 -62) rotate(${26 + row * 13})`}>
        <path d="M -118 -6 H 190 V 5 H -118 Z" fill={c("#8a5e34")} />
        <path d="M -118 -6 H 190 V -2 H -118 Z" fill={c("#e6bd84")} />
        <path
          d="M 184 -8 C 214 -20 262 -20 272 -10 V 9 C 262 19 214 19 184 7 Z"
          fill={c("#a87646")}
        />
        <path
          d="M 188 -8 C 216 -18 258 -18 268 -9 L 268 -4 H 188 Z"
          fill={c("#efcb96")}
        />
      </g>
      <circle cx={20} cy={-62} r={9} fill={c("#26221e")} />
      <path
        d="M -330 18 C -240 28 -200 12 -120 20 M 60 22 C 140 14 220 28 320 18"
        stroke={c("#e6eee4")}
        strokeWidth={4}
        fill="none"
        opacity={0.4}
        strokeLinecap="round"
      />
    </Place>
  );
};

/** Složka spisů převázaná tkanicí. (0, 0) = střed, 460 × 330. label = nápis na štítku (z props scény); thick = tloušťka. */
export const FileFolder: React.FC<
  PropProps & {
    label?: string;
    sub?: string;
    thick?: number;
    font?: string;
    color?: string;
  }
> = ({
  label,
  sub,
  thick = 26,
  font = "Georgia, serif",
  color = "#7f8468",
  cold,
  ...p
}) => {
  const c = palette(cold);
  const id = useUid();
  return (
    <Place {...p}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c(mixHex(color, "#f6e8c4", 0.42))} />
          <stop offset="45%" stopColor={c(color)} />
          <stop offset="100%" stopColor={c(mixHex(color, "#18140e", 0.45))} />
        </linearGradient>
      </defs>
      <path
        d={`M -222 -150 H 246 V ${178 + thick} H -222 Z`}
        fill="#120a06"
        opacity={0.32}
      />
      <path
        d={`M -230 -150 H 230 V ${165 + thick} H -230 Z`}
        fill={c(mixHex(color, "#18140e", 0.55))}
      />
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={`M ${-222 + random(`ff${i}`) * 8} ${165 + (i * thick) / 6} H ${220 - random(`fg${i}`) * 14} v ${thick / 7} H ${-222} Z`}
          fill={c(i % 2 ? "#e8d9b4" : "#c6b48a")}
        />
      ))}
      <path d="M -230 -165 H 230 V 165 H -230 Z" fill={`url(#${id}f)`} />
      <path
        d="M -230 -165 H 230 M -230 -165 V 165"
        stroke={c("#f3e6c2")}
        strokeWidth={4}
        opacity={0.6}
      />
      <path
        d="M -190 -165 V 165"
        stroke={c("#2a2a1e")}
        strokeWidth={4}
        opacity={0.35}
      />
      {/* štítek */}
      <rect x={-96} y={-104} width={250} height={104} fill={c("#eadcb8")} />
      <path d="M -96 -104 H 154 V -100 H -92 V 0 H -96 Z" fill={c("#fff8e2")} />
      <rect
        x={-84}
        y={-92}
        width={226}
        height={80}
        fill="none"
        stroke={c("#5a4a34")}
        strokeWidth={2.5}
      />
      {label ? (
        <text
          x={29}
          y={sub ? -52 : -40}
          textAnchor="middle"
          fontSize={32}
          fontFamily={font}
          fill={c("#2a2018")}
        >
          {label}
        </text>
      ) : (
        <path
          d="M -60 -60 H 116 M -60 -36 H 70"
          stroke={c("#5a4a34")}
          strokeWidth={3}
          opacity={0.6}
        />
      )}
      {sub && (
        <text
          x={29}
          y={-24}
          textAnchor="middle"
          fontSize={20}
          fontFamily={font}
          fill={c("#5a4a34")}
        >
          {sub}
        </text>
      )}
      {/* tkanice s mašlí */}
      <path
        d={`M -230 74 C -80 80 80 80 230 74 V 88 C 80 94 -80 94 -230 88 Z`}
        fill={c("#cdbb92")}
      />
      <path
        d="M -230 86 C -80 92 80 92 230 86 V 89 C 80 95 -80 95 -230 89 Z"
        fill={c("#6a5a3c")}
        opacity={0.6}
      />
      <g transform="translate(20 84)" fill="none" strokeLinecap="round">
        {[
          [c("#6a5a3c"), 14, 3],
          [c("#e6d6ae"), 9, 0],
        ].map(([col, w, dy]) => (
          <g
            key={String(col)}
            stroke={String(col)}
            strokeWidth={Number(w)}
            transform={`translate(0 ${dy})`}
          >
            <path d="M 0 0 C -30 -44 -84 -34 -70 -6 C -60 12 -24 6 0 0 C 30 -44 84 -34 70 -6 C 60 12 24 6 0 0" />
            <path d="M 0 0 C -10 26 -34 40 -40 64 M 0 0 C 12 24 26 44 46 56" />
          </g>
        ))}
        <circle r={10} fill={c("#e6d6ae")} />
      </g>
    </Place>
  );
};

/** Otisk razítka na papíru. (0, 0) = střed, 190 × 74. ink 0–1 = krytí; text z props scény. */
export const StampPrint: React.FC<
  PropProps & { text: string; ink?: number; color?: string; width?: number }
> = ({ text, ink = 1, color = "#7a2230", width = 190, cold, ...p }) => {
  const c = palette(cold);
  return (
    <Place {...p}>
      <g opacity={0.82 * ink}>
        <rect
          x={-width / 2}
          y={-37}
          width={width}
          height={74}
          rx={5}
          fill="none"
          stroke={c(color)}
          strokeWidth={6}
        />
        <rect
          x={-width / 2 + 9}
          y={-28}
          width={width - 18}
          height={56}
          rx={2}
          fill="none"
          stroke={c(color)}
          strokeWidth={2}
        />
        <text
          y={12}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fontFamily="Georgia, serif"
          letterSpacing={2}
          fill={c(color)}
        >
          {text}
        </text>
      </g>
    </Place>
  );
};

/** Ruční razítko samotné (stojí na (0, 0), výška 300). V ruce ho kreslí <StampHand>. */
export const HandStamp: React.FC<PropProps> = ({ cold, ...p }) => (
  <Place {...p}>
    <Stamp cold={cold} />
  </Place>
);
