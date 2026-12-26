/**
 * Kovárna: výheň s ohněm, kovadlina na špalku, nářadí na zdi, vedle police a okno do dvora.
 * Kulisa jen kreslí. Kdo kuje, co leží na kovadlině a na polici, dodává scéna (kovář viz ForgeSmith).
 *
 * Svět je širší než obraz: vlevo stojí kovář, uprostřed kovadlina, za ní výheň, vpravo police a okno. Kamera viz lib/camera.ts:
 *   <AbsoluteFill style={camStyle(cam)}><ForgeSet frame={frame} cam={cam} fire={1} iron={1} /></AbsoluteFill>
 * Dobré záběry: celek { x: 1120, y: 560, z: 1.08 }, kovadlina { x: 1440, y: 740, z: 1.9 }, okno { x: 2850, y: 440, z: 1.3 }.
 * SVĚTLO: výheň svítí zprava, na postavu dej warm="#ff9a4a". Okno přidá chladné nebo denní světlo podle `day`.
 */
import React, { useId } from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { ridgePath } from "../components/cinema/Atmosphere";
import { clamp, parallax, smooth, type Cam } from "../lib/camera";

/** Místa v kulise, na která míří kamera a postavy. */
export const FORGE = {
  /** střed hlavy kováře (Person, scale 1.5) */
  smith: { x: 530, y: 410 },
  /** kam dopadá kladivo (povrch železa na kovadlině) */
  strike: { x: 1460, y: 806 },
  hearth: { x: 1910, y: 700 },
  /** horní hrana police */
  shelf: { x: 2705, y: 640, w: 670 },
  window: { x: 3110, y: 120, w: 330, h: 430 },
};

const useUid = () => `f${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** žár: světlo, které se od ohně ztrácí do tmy */
const Heat: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <radialGradient id={id}>
      <stop offset="0" stopColor="#ffb45a" stopOpacity={0.95} />
      <stop offset="0.25" stopColor="#f07f2c" stopOpacity={0.6} />
      <stop offset="0.6" stopColor="#a5481a" stopOpacity={0.24} />
      <stop offset="1" stopColor="#5a2410" stopOpacity={0} />
    </radialGradient>
  </defs>
);

type Branch = Record<"x0" | "y0" | "cx" | "cy" | "x1" | "y1" | "w", number>;
/** Holý strom za oknem: kmen se dělí na stále tenčí větve. (0, 0) = pata kmene. */
const BRANCHES: Branch[] = (() => {
  const out: Branch[] = [];
  const rust = (
    x0: number,
    y0: number,
    uhel: number,
    delka: number,
    w: number,
    id: string,
  ) => {
    const r = (q: string) => random(`okno-strom${id}${q}`) - 0.5;
    const x1 = x0 + Math.cos(uhel) * delka;
    const y1 = y0 + Math.sin(uhel) * delka;
    out.push({
      x0,
      y0,
      cx: (x0 + x1) / 2 + r("c") * delka * 0.35,
      cy: (y0 + y1) / 2,
      x1,
      y1,
      w,
    });
    if (w < 1.3) return;
    const n = w > 4 ? 3 : 2;
    for (let i = 0; i < n; i++)
      rust(
        x1,
        y1,
        uhel + (i - (n - 1) / 2) * 0.62 + r(`u${i}`) * 0.4,
        delka * (0.66 + 0.2 * r(`d${i}`)),
        w * 0.6,
        `${id}${i}`,
      );
  };
  rust(0, 0, -Math.PI / 2 + 0.05, 62, 11, "k");
  return out;
})();

/** Jiskry od úderů kladiva: `hits` = snímky dopadů. */
export const Sparks: React.FC<{
  frame: number;
  hits: number[];
  x: number;
  y: number;
  count?: number;
}> = ({ frame, hits, x, y, count = 34 }) => {
  const u = useUid();
  return (
    <g strokeLinecap="round">
      <Heat id={u} />
      {hits.map((h, k) => {
        const t = (frame - h) / 30;
        if (t < 0 || t > 1.5) return null;
        return (
          <g key={k}>
            <circle
              cx={x}
              cy={y}
              r={300}
              fill={`url(#${u})`}
              opacity={0.9 * Math.exp(-t * 9)}
            />
            {Array.from({ length: count }).map((_, i) => {
              const r = (q: string) => random(`sp${k}-${i}-${q}`);
              const life = 0.35 + 1.05 * r("l");
              if (t > life) return null;
              const an = -Math.PI * (0.06 + 0.88 * r("a"));
              const v = 260 + 620 * r("v");
              const pos = (q: number) => {
                const e = (1 - Math.exp(-2.4 * q)) / 2.4;
                return [
                  x + Math.cos(an) * v * e,
                  y + Math.sin(an) * v * e + 420 * q * q,
                ];
              };
              const [x1, y1] = pos(t);
              const [x0, y0] = pos(Math.max(0, t - 0.035));
              return (
                <path
                  key={i}
                  d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`}
                  stroke={i % 3 ? "#ffb45e" : "#fff0c0"}
                  strokeWidth={2 + 3.5 * r("w")}
                  opacity={1 - t / life}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Jiskry stoupající z výhně; každá letí svou cestou. amount 0–1. */
export const RisingSparks: React.FC<{
  frame: number;
  amount: number;
  /** od kterého snímku stoupají */
  from: number;
  x: number;
  y: number;
  spread: number;
  count?: number;
}> = ({ frame, amount, from, x, y, spread, count = 60 }) => (
  <g opacity={amount}>
    {Array.from({ length: count }).map((_, i) => {
      const r = (q: string) => random(`rs${i}${q}`);
      const t = (frame - from) / 30 - r("d") * 3.4;
      if (t < 0) return null;
      const py = y - t * (170 + 190 * r("v"));
      const px =
        x +
        (r("x") - 0.5) * spread * (0.4 + 0.35 * t) +
        Math.sin(t * (1 + r("w")) + i) * 34;
      const R = 2.5 + 5.5 * r("r") ** 2;
      const o = Math.min(1, t * 3) * (0.72 + 0.28 * Math.sin(frame / 5 + i));
      return (
        <g key={i} opacity={o}>
          <circle cx={px} cy={py} r={R * 4.2} fill="#ff9a3c" opacity={0.18} />
          <circle cx={px} cy={py} r={R} fill={i % 3 ? "#ffc06a" : "#fff0c4"} />
        </g>
      );
    })}
  </g>
);

/**
 * Kovadlina na špalku. (0, 0) = levý horní okraj dráhy posunutý tak, že úder patří na (40, −24); roh míří doprava.
 * Jde použít i samotná (dvůr, detail). heat 0–1 = odlesk výhně zprava. stump = kreslit špalek.
 */
export const Anvil: React.FC<{
  x: number;
  y: number;
  scale?: number;
  heat?: number;
  stump?: boolean;
}> = ({ x, y, scale = 1, heat = 0, stump = true }) => {
  const u = useUid();
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={u} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#26231f" />
          <stop offset="0.6" stopColor="#4b443c" />
          <stop
            offset="1"
            stopColor={interpolateColors(heat, [0, 1], ["#6b665e", "#9c6a40"])}
          />
        </linearGradient>
      </defs>
      {stump && (
        <>
          <path d="M -190 190 H 200 L 230 640 H -220 Z" fill="#2c1c12" />
          <path
            d="M -150 262 C -156 400 -166 520 -172 640 M -92 250 C -94 390 -104 500 -108 640 M -20 256 C -18 380 -22 520 -26 640 M 62 250 C 68 390 74 520 82 640"
            stroke="#1b110a"
            strokeWidth={5}
            fill="none"
            opacity={0.7}
          />
          <path
            d="M 60 190 H 200 L 230 640 H 100 Z"
            fill="#6b4022"
            opacity={0.7 * heat}
          />
          <path d="M -190 204 H 202 V 240 H -194 Z" fill="#4b4038" />
          <path
            d="M 90 206 H 200"
            stroke="#d18d52"
            strokeWidth={5}
            opacity={0.7 * heat}
          />
        </>
      )}
      <path
        d="M -362 0 H 210 C 300 4 372 22 420 44 C 350 74 270 84 200 86 C 150 92 120 118 124 150 L 170 190 H -160 L -112 150 C -112 112 -170 84 -362 70 Z"
        fill={`url(#${u})`}
      />
      <path
        d="M -362 0 H 210 C 300 4 372 22 420 44 L 200 18 H -362 Z"
        fill="#c9a884"
        opacity={0.35 + 0.5 * heat}
      />
      <path
        d="M 420 44 C 350 74 270 84 200 86 C 150 92 120 118 124 150 L 170 190"
        stroke="#ffb868"
        strokeWidth={6}
        fill="none"
        opacity={0.8 * heat}
        strokeLinecap="round"
      />
    </g>
  );
};

export type ForgeSetProps = {
  frame: number;
  /** kamera scény; kulisa podle ní jen posouvá zadní stěnu a popředí (paralaxa) */
  cam?: Cam;
  /** oheň ve výhni 0–1 (0 = vyhaslo) */
  fire: number;
  /** záblesk po úderu 0–1 */
  flash?: number;
  /** žár železa na kovadlině 0–1 (0 = vychladlé, tmavě šedé) */
  iron?: number;
  /** co je na kovadlině: železná tyč v kleštích, nebo nic (vlastní předmět dej do `onAnvil`) */
  work?: "tyc" | "nic";
  /** o kolik px je železo s kleštěmi odtažené z kovadliny (viz forgeSmith) */
  workShift?: { x: number; y: number };
  /** denní světlo za oknem 0 = noc, 1 = den */
  day?: number;
  /** sníh za oknem 0–1 */
  snow?: number;
  /** nářadí a podkovy na zdi */
  tools?: boolean;
  /** rozostřené popředí (trám, zavěšené řetězy); vypni pro detail */
  foreground?: boolean;
  /** false = jen pozadí dílny; kovadlinu kreslí scéna sama v jiné hloubce (detail viz AnvilStage) */
  anvil?: boolean;
  /** na zdi za kovadlinou */
  wall?: React.ReactNode;
  /** vzdálenější ruka s kleštěmi: jde za postavou */
  tongs?: React.ReactNode;
  /** kovář */
  behind?: React.ReactNode;
  /** předmět na dráze kovadliny, úder dopadá na FORGE.strike */
  onAnvil?: React.ReactNode;
  /** před kovadlinou: ruka s kladivem, jiskry */
  front?: React.ReactNode;
  /** předměty na polici (stojí na y = FORGE.shelf.y) */
  onShelf?: React.ReactNode;
  /** před vším */
  over?: React.ReactNode;
};

export const ForgeSet: React.FC<ForgeSetProps> = ({
  frame,
  cam = { x: 1120, y: 560, z: 1 },
  fire,
  flash = 0,
  iron = 0,
  work = "tyc",
  workShift = { x: 0, y: 0 },
  day = 0,
  snow = 0,
  tools = true,
  foreground = true,
  anvil = true,
  wall,
  tongs,
  behind,
  onAnvil,
  front,
  onShelf,
  over,
}) => {
  const u = useUid();
  const F = FORGE;
  const { x: sx, y: sy } = F.strike;
  const fl =
    0.9 + 0.06 * Math.sin(frame / 3.7) + 0.05 * Math.sin(frame / 8.3 + 1);
  const heat = fire * fl;
  const W = F.window;
  const tone = (night: string, light: string) =>
    interpolateColors(day, [0, 1], [night, light]);
  /** noc → ranní šero → den */
  const dawn = (night: string, grey: string, light: string) =>
    interpolateColors(day, [0, 0.45, 1], [night, grey, light]);
  const back = parallax(cam, 1120, 0.07);
  const near = parallax(cam, 1120, -0.28);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", overflow: "visible" }}
    >
      <Heat id={`${u}heat`} />
      <defs>
        <linearGradient id={`${u}light`} x1="1" y1="0" x2="0" y2="0.7">
          <stop
            offset="0"
            stopColor={tone("#8fa8d4", "#ffe9c2")}
            stopOpacity={0.36}
          />
          <stop
            offset="0.6"
            stopColor={tone("#5b74a8", "#e8c48c")}
            stopOpacity={0.12}
          />
          <stop
            offset="1"
            stopColor={tone("#5b74a8", "#e8c48c")}
            stopOpacity={0}
          />
        </linearGradient>
        <linearGradient id={`${u}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn("#1b2c55", "#4c5f80", "#93aec2")} />
          <stop offset="1" stopColor={dawn("#4a6494", "#c39a86", "#f6dcab")} />
        </linearGradient>
        <radialGradient id={`${u}sun`}>
          <stop offset="0" stopColor="#ffe9b4" stopOpacity={0.85} />
          <stop offset="0.3" stopColor="#ffd08a" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffc078" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${u}iron`} x1="0" y1="0" x2="1" y2="0">
          {/* chladne přes červenou do šedé, ne průhledností (žlutá přes šedou by zezelenala) */}
          {["#5a2a18", "#e8602a", "#ffd47a", "#fff2c0"].map((hot, i) => (
            <stop
              key={hot}
              offset={[0, 0.35, 0.65, 1][i]}
              stopColor={interpolateColors(
                iron,
                [0, 0.3, 0.6, 1],
                ["#3b3632", "#5c2a1c", "#c4401c", hot],
              )}
            />
          ))}
        </linearGradient>
        <linearGradient id={`${u}shelf`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c98e52" />
          <stop offset="0.5" stopColor="#7f5736" />
          <stop offset="1" stopColor={tone("#5b6076", "#a58a62")} />
        </linearGradient>
        <linearGradient id={`${u}floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1b12" />
          <stop offset="1" stopColor="#120b07" />
        </linearGradient>
        <filter id={`${u}blur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={`${u}near`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${u}flame`} x="-20%" y="-40%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id={`${u}win`}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} />
        </clipPath>
      </defs>

      {/* tmavý prostor dílny a hliněná podlaha */}
      <rect x={-1600} y={-900} width={6400} height={3000} fill="#1c120c" />
      <rect
        x={-1600}
        y={1290}
        width={6400}
        height={900}
        fill={`url(#${u}floor)`}
      />
      {/* zadní stěna z lomového kamene: světlo na ni dopadá od výhně */}
      <g transform={`translate(${back} 0)`} filter={`url(#${u}blur)`}>
        {Array.from({ length: 14 }).map((_, row) =>
          Array.from({ length: 15 }).map((__, i) => {
            const r = (q: string) => random(`wall${row}-${i}${q}`);
            const x = -900 + i * 172 + (row % 2) * 84 + 24 * r("x");
            const w = 142 + 44 * r("w");
            const y = -520 + row * 128 + 12 * r("y");
            const lit =
              Math.max(0, 1 - Math.abs(x + w / 2 - F.hearth.x) / 1900) * heat;
            return (
              <rect
                key={`${row}-${i}`}
                x={x}
                y={y}
                width={w}
                height={104 + 14 * r("h")}
                rx={26}
                fill={interpolateColors(
                  0.25 * r("c") + 0.55 * lit,
                  [0, 1],
                  ["#251811", "#7b4a2a"],
                )}
              />
            );
          }),
        )}
        {tools && (
          <g>
            <path
              d="M 190 84 H 660"
              stroke="#6b4a2e"
              strokeWidth={22}
              strokeLinecap="round"
            />
            <g
              stroke="#14100d"
              strokeWidth={14}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* kleště, pilník, kladívko, háky */}
              <path d="M 236 92 L 252 224 L 226 344 M 268 92 L 246 224 L 274 344 M 340 92 V 330 M 326 330 H 354 M 420 92 V 316 M 384 316 H 456 V 352 H 384 Z" />
              {/* podkovy na hřebících */}
              {[520, 612].map((x, i) => (
                <path
                  key={x}
                  d={`M ${x - 30} ${196 + i * 14} C ${x - 48} ${110 + i * 14} ${x - 26} ${92 + i * 14} ${x} ${92 + i * 14} C ${x + 26} ${92 + i * 14} ${x + 48} ${110 + i * 14} ${x + 30} ${196 + i * 14}`}
                />
              ))}
            </g>
            <g
              stroke="#d98a4c"
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
              opacity={0.75 * heat}
            >
              <path d="M 280 100 L 258 220 M 281 332 L 258 236 M 348 96 V 322 M 428 96 V 308 M 460 318 V 350 M 556 196 C 572 122 556 102 528 98 M 648 210 C 664 136 648 116 620 112" />
            </g>
          </g>
        )}
      </g>
      {/* kamenná výheň s kapí */}
      <g>
        <path
          d={`M ${F.hearth.x - 330} 1330 V 792 H ${F.hearth.x + 460} V 1330 Z`}
          fill="#2f2118"
        />
        {Array.from({ length: 20 }).map((_, i) => {
          const row = Math.floor(i / 4);
          const r = random(`hs${i}`);
          return (
            <rect
              key={i}
              x={F.hearth.x - 322 + (i % 4) * 192 + (row % 2) * 26}
              y={812 + row * 100}
              width={168 - 26 * (row % 2) * (i % 4 === 3 ? 1 : 0)}
              height={84}
              rx={16}
              fill={interpolateColors(
                0.3 * r + (row === 0 ? 0.6 : 0.25) * heat,
                [0, 1],
                ["#3f2d20", "#8a5835"],
              )}
            />
          );
        })}
        <path
          d={`M ${F.hearth.x - 300} 340 L ${F.hearth.x - 120} -60 V -900 H ${F.hearth.x + 300} V -60 L ${F.hearth.x + 470} 340 Z`}
          fill="#2b1d15"
        />
        <path
          d={`M ${F.hearth.x - 300} 340 L ${F.hearth.x - 120} -60 V -900 h 26 V -56 L ${F.hearth.x - 262} 340 Z`}
          fill="#4a3323"
          opacity={0.6}
        />
        <rect
          x={F.hearth.x - 270}
          y={376}
          width={710}
          height={420}
          fill="#160d08"
        />
        {/* zadní stěna ohniště se od plamenů rozsvítí */}
        <ellipse
          cx={F.hearth.x + 60}
          cy={770}
          rx={360}
          ry={330}
          fill={`url(#${u}heat)`}
          opacity={0.9 * heat}
        />
        <path
          d={`M ${F.hearth.x - 312} 340 H ${F.hearth.x + 482} V 380 H ${F.hearth.x - 312} Z`}
          fill="#5f4029"
        />
        <path
          d={`M ${F.hearth.x - 306} 377 H ${F.hearth.x + 476}`}
          stroke="#ffae62"
          strokeWidth={6}
          opacity={0.8 * heat}
        />
        <path
          d={`M ${F.hearth.x - 344} 780 H ${F.hearth.x + 474} V 808 H ${F.hearth.x - 344} Z`}
          fill="#5a3f2b"
        />
      </g>
      {/* žár */}
      <circle
        cx={F.hearth.x + 20}
        cy={F.hearth.y}
        r={1750}
        fill={`url(#${u}heat)`}
        opacity={0.86 * heat}
      />
      <g opacity={fire}>
        <path
          d={`M ${F.hearth.x - 220} 794 C ${F.hearth.x - 160} 716 ${F.hearth.x - 40} 706 ${F.hearth.x + 60} 700 C ${F.hearth.x + 190} 706 ${F.hearth.x + 330} 730 ${F.hearth.x + 390} 794 Z`}
          fill="#7a2a10"
        />
        {Array.from({ length: 30 }).map((_, i) => {
          const q = i / 29;
          const cx = F.hearth.x - 190 + q * 550;
          const cy = 782 - Math.sin(q * Math.PI) * 58 * random(`co${i}`);
          const g =
            0.5 + 0.5 * Math.sin(frame / (6 + 6 * random(`cp${i}`)) + i);
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={20 + 12 * random(`cr${i}`)}
              ry={13}
              fill={i % 2 ? "#ff8a34" : "#ffc164"}
              opacity={0.35 + 0.5 * g}
            />
          );
        })}
        {/* plameny: měkké jazyky ve třech vrstvách, od rudé po skoro bílou */}
        <g filter={`url(#${u}flame)`}>
          {[
            { c: "#d9501e", n: 9, h: 250, w: 58, o: 0.75 },
            { c: "#ff9a3a", n: 8, h: 180, w: 44, o: 0.8 },
            { c: "#ffe3a2", n: 6, h: 105, w: 32, o: 0.9 },
          ].map((q, k) =>
            Array.from({ length: q.n }).map((_, i) => {
              const u = (i + 0.5) / q.n;
              const cx = F.hearth.x + 60 + (u - 0.5) * (430 - k * 70);
              const env = 0.45 + 0.55 * Math.sin(u * Math.PI);
              const h =
                q.h *
                env *
                fire *
                (0.72 +
                  0.2 *
                    Math.sin(
                      frame / (3.6 + random(`fh${k}${i}`) * 3) + i * 2.3,
                    ) +
                  0.16 * Math.sin(frame / 9 + i));
              const b = Math.sin(frame / 6.5 + i * 1.7 + k) * 22;
              return (
                <path
                  key={`${k}${i}`}
                  d={`M ${cx - q.w} 780 C ${cx - q.w * 1.1} ${780 - h * 0.42} ${cx - q.w * 0.15 + b * 0.2} ${780 - h * 0.5} ${cx + b} ${780 - h} C ${cx + q.w * 0.5 + b * 0.6} ${780 - h * 0.62} ${cx + q.w * 1.15} ${780 - h * 0.4} ${cx + q.w} 780 Z`}
                  fill={q.c}
                  opacity={q.o}
                />
              );
            }),
          )}
        </g>
      </g>
      {wall}
      {/* zem pod kovadlinou */}
      {anvil && (
        <>
          <ellipse
            cx={sx - 30}
            cy={sy + 660}
            rx={420}
            ry={46}
            fill="#0b0604"
            opacity={0.6}
          />
          <Anvil x={sx - 40} y={sy + 24} heat={heat} />
        </>
      )}
      {work === "tyc" && (
        <g transform={`translate(${workShift.x} ${workShift.y})`}>
          {/* kleště */}
          <path
            d={`M ${sx - 700} ${sy + 150} L ${sx - 190} ${sy + 8} M ${sx - 690} ${sy + 200} L ${sx - 190} ${sy + 22}`}
            stroke="#15100d"
            strokeWidth={20}
            strokeLinecap="round"
          />
          <path
            d={`M ${sx - 640} ${sy + 128} L ${sx - 200} ${sy + 5}`}
            stroke="#8a5c38"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.25 + 0.45 * iron}
          />
          {/* vychladlé železo, přes něj rozžhavené */}
          <path
            d={`M ${sx - 230} ${sy + 2} H ${sx + 110} C ${sx + 128} ${sy + 4} ${sx + 128} ${sy + 24} ${sx + 110} ${sy + 26} H ${sx - 230} Z`}
            fill="#3b3632"
          />
          <path
            d={`M ${sx - 222} ${sy + 5} H ${sx + 108}`}
            stroke="#9a8570"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
          />
          <g>
            <circle
              cx={sx + 10}
              cy={sy}
              r={230}
              fill={`url(#${u}heat)`}
              opacity={iron * (0.7 + 0.3 * flash)}
            />
            <path
              d={`M ${sx - 230} ${sy + 2} H ${sx + 110} C ${sx + 128} ${sy + 4} ${sx + 128} ${sy + 24} ${sx + 110} ${sy + 26} H ${sx - 230} Z`}
              fill={`url(#${u}iron)`}
            />
            <path
              d={`M ${sx - 60} ${sy + 5} H ${sx + 108}`}
              stroke="#fffbe6"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={iron * iron}
            />
          </g>
        </g>
      )}
      {onAnvil}

      {/* boční stěna z prken: okno a police */}
      <g>
        <rect
          x={2392}
          y={-900}
          width={2400}
          height={2230}
          fill={tone("#1a110b", "#3a281a")}
        />
        {[2392, 2560, 2740, 2930, 3480, 3660, 3850, 4040].map((x, i) => (
          <g key={x}>
            <path
              d={`M ${x} -900 V 1330`}
              stroke="#0e0906"
              strokeWidth={6}
              opacity={0.7}
            />
            <path
              d={`M ${x + 7} -900 V 1330`}
              stroke="#8a5a34"
              strokeWidth={3}
              opacity={Math.max(0, 0.42 - 0.08 * i) * heat}
            />
          </g>
        ))}
        <rect
          x={W.x - 34}
          y={W.y - 34}
          width={W.w + 68}
          height={W.h + 68}
          fill={tone("#2a2230", "#4a3626")}
        />
        <rect x={W.x} y={W.y} width={W.w} height={W.h} fill={`url(#${u}sky)`} />
        <g clipPath={`url(#${u}win)`}>
          {/* měsíc zapadá do šera, slunce vychází zpoza kopce */}
          <circle
            cx={W.x + 236}
            cy={W.y + 92}
            r={20}
            fill="#f3ecd2"
            opacity={Math.max(0, 1 - 2.4 * day)}
          />
          {(() => {
            const up = Math.max(0, (day - 0.4) / 0.6);
            const y = W.y + 322 - 74 * up;
            return (
              <g opacity={Math.min(1, up * 3)}>
                <circle cx={W.x + 236} cy={y} r={190} fill={`url(#${u}sun)`} />
                <circle cx={W.x + 236} cy={y} r={17} fill="#fff3cf" />
              </g>
            );
          })()}
          {/* krajina ve vrstvách: dálka, les, pole s mezemi */}
          {[
            {
              y: 296,
              h: 26,
              seed: "okno-dalka",
              c:
                snow > 0.5
                  ? dawn("#53698f", "#8e93a6", "#cfd6dc")
                  : dawn("#33466a", "#75788c", "#a3adae"),
            },
            {
              y: 318,
              h: 20,
              seed: "okno-les",
              c: dawn("#1f2f48", "#474d56", "#6d7762"),
            },
            {
              y: 340,
              h: 16,
              seed: "okno-pole",
              c: interpolateColors(
                snow,
                [0, 1],
                [
                  dawn("#1c2a38", "#4b4c42", "#8a8655"),
                  dawn("#8296b8", "#b4b3b8", "#efe9dc"),
                ],
              ),
            },
          ].map((k) => (
            <path
              key={k.seed}
              transform={`translate(${W.x - 20} ${W.y})`}
              d={ridgePath(W.w + 40, W.h + 20, k.y, k.h, k.seed, 160)}
              fill={k.c}
            />
          ))}
          <path
            d={`M ${W.x - 10} ${W.y + 392} C ${W.x + 110} ${W.y + 366} ${W.x + 230} ${W.y + 398} ${W.x + 350} ${W.y + 372} M ${W.x + 150} ${W.y + 440} C ${W.x + 170} ${W.y + 400} ${W.x + 210} ${W.y + 376} ${W.x + 262} ${W.y + 352}`}
            stroke={dawn("#131d28", "#35362f", "#645f3c")}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            opacity={0.55}
          />
          <g
            stroke={dawn("#111b2c", "#2d2a2c", "#4a3826")}
            strokeLinecap="round"
            fill="none"
          >
            {BRANCHES.map((b, i) => (
              <path
                key={i}
                d={`M ${W.x + 84 + b.x0} ${W.y + 366 + b.y0} Q ${W.x + 84 + b.cx} ${W.y + 366 + b.cy} ${W.x + 84 + b.x1} ${W.y + 366 + b.y1}`}
                strokeWidth={b.w}
              />
            ))}
          </g>
          {snow > 0 &&
            Array.from({ length: 40 }).map((_, i) => {
              const y =
                (random(`fwy${i}`) * 470 +
                  frame * (0.9 + 1.1 * random(`fwv${i}`))) %
                470;
              const x = random(`fwx${i}`) * 350 + Math.sin(frame / 30 + i) * 9;
              return (
                <circle
                  key={i}
                  cx={W.x + x}
                  cy={W.y + y - 10}
                  r={1.6 + 3 * random(`fwr${i}`)}
                  fill="#f2f6ff"
                  opacity={0.85 * snow}
                />
              );
            })}
        </g>
        <path
          d={`M ${W.x + W.w / 2} ${W.y} V ${W.y + W.h} M ${W.x} ${W.y + 200} H ${W.x + W.w}`}
          stroke={tone("#2a2230", "#4a3626")}
          strokeWidth={17}
        />
        <path
          d={`M ${W.x + W.w / 2 - 9} ${W.y} V ${W.y + W.h} M ${W.x} ${W.y + 191} H ${W.x + W.w}`}
          stroke={tone("#8296c0", "#e9c790")}
          strokeWidth={3}
          opacity={0.5}
        />
        <path
          d={`M ${W.x - 50} ${W.y + W.h + 30} H ${W.x + W.w + 50} V ${W.y + W.h + 56} H ${W.x - 50} Z`}
          fill={tone("#4a4a62", "#8a6a48")}
        />
        {/* světlo z okna */}
        <path
          d={`M ${W.x} ${W.y} V ${W.y + W.h} L ${W.x - 900} 1400 H ${W.x - 60} L ${W.x + W.w} ${W.y + W.h} V ${W.y} Z`}
          fill={`url(#${u}light)`}
        />
        {/* police na konzolách */}
        <path
          d={`M ${F.shelf.x - 265} ${F.shelf.y + 32} v 88 l 40 0 c 4 -44 20 -66 60 -84 Z M ${F.shelf.x + 205} ${F.shelf.y + 32} v 88 l 40 0 c 4 -44 20 -66 50 -84 Z`}
          fill="#3a2618"
        />
        <rect
          x={F.shelf.x - F.shelf.w / 2}
          y={F.shelf.y}
          width={F.shelf.w}
          height={34}
          fill={`url(#${u}shelf)`}
        />
        <rect
          x={F.shelf.x - F.shelf.w / 2}
          y={F.shelf.y}
          width={F.shelf.w}
          height={8}
          fill="#f0c088"
          opacity={0.35 + 0.4 * heat}
        />
        {onShelf}
      </g>

      {tongs}
      {behind}
      {front}
      {flash > 0 && (
        <circle
          cx={sx}
          cy={sy - 40}
          r={760}
          fill={`url(#${u}heat)`}
          opacity={0.4 * flash}
        />
      )}
      {/* popředí těsně u kamery: trám a řetězy, jen rozostřené tvary */}
      {foreground && (
        <g transform={`translate(${near} 0)`} filter={`url(#${u}near)`}>
          <path d="M -420 -900 H -70 L -104 1700 H -420 Z" fill="#0d0805" />
          <path
            d="M -76 -900 L -108 1700"
            stroke="#7a4724"
            strokeWidth={16}
            opacity={0.6 * heat}
          />
        </g>
      )}
      {over}
    </svg>
  );
};

/** nápřah před ranou (snímky), když nenavazuje na předchozí */
const NAPRAH = 22;
/** delší mezera mezi ranami už není jeden rozmach */
const DLOUHA = 50;
/** kde kladivo mezi vzdálenými ranami čeká */
const CEKA = 0.12;

/**
 * Výška kladiva mezi údery: 0 = dopad, 1 = nahoře. Nahoru zvolna, dolů prudce.
 * V dlouhé mezeře se kladivo jen nadzvedne, počká nízko a napřáhne se až těsně před další ranou (TEM-05).
 */
export const hammerLift = (frame: number, hits: number[]) => {
  if (!hits.length || frame <= hits[0] - NAPRAH) return 0;
  const up = (p: number) =>
    interpolate(p, [0, 0.12, 0.66, 1], [0, 0.04, 1, 0], clamp);
  let prev = hits[0] - NAPRAH;
  for (const h of hits) {
    if (frame <= h) {
      if (h - prev <= DLOUHA) return up((frame - prev) / (h - prev));
      const p = (frame - h + NAPRAH) / NAPRAH;
      const ceka =
        CEKA *
        smooth(prev, prev + 12, frame) *
        (1 - smooth(h - NAPRAH / 3, h, frame));
      return Math.max(ceka, up(p));
    }
    prev = h;
  }
  return 0;
};
