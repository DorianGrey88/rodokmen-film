/**
 * Znaky z doby kolem roku 1918: císařská kokarda, bíločervené barvy, štít s českým lvem a rakouský orel.
 * Bíločervená = bílá nahoře; modrá se do státních barev dostala až s vlajkou z roku 1920. Před použitím ověř dobu a místo.
 */
import React from "react";

export const BICOLOR = { white: "#f2ead8", red: "#b32f27" };

/** Císařská kokarda z čepice: zlatý kruh s iniciálami na černé, kolem žluto-černý lem. (0, 0) = střed, poloměr 34. */
export const ImperialBadge: React.FC<{
  light?: number;
  mirror?: boolean;
}> = ({ light = 1, mirror }) => {
  const lit = 0.45 + 0.55 * light;
  return (
    <g>
      <circle r={34} fill="#15110d" />
      <circle r={30} fill="#e0b23a" opacity={lit} />
      <circle r={24} fill="#15110d" />
      <circle
        r={21}
        fill="none"
        stroke="#f0cf6e"
        strokeWidth={2}
        opacity={lit}
      />
      <path
        transform={mirror ? "scale(-1 1)" : undefined}
        d="M -13 -9 V 10 M -13 -8 H -4 M -13 0 H -6 M 4 -9 V 5 C 4 11 -3 12 -5 7 M 13 -9 V 10"
        stroke="#f6d984"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity={lit}
      />
      <path
        d="M -22 -20 A 30 30 0 0 1 14 -26"
        stroke="#fff3c8"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
        opacity={0.75 * light}
      />
    </g>
  );
};

/** Červený štít s bílým dvouocasým lvem v koruně; 100 × 120, (0, 0) = střed horní hrany. Kolem lipové ratolesti. */
export const LionShield: React.FC<{
  x: number;
  y: number;
  s: number;
  linden?: boolean;
}> = ({ x, y, s, linden = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {linden &&
      ([-1, 1] as const).map((q) => (
        <g key={q} transform={`scale(${q} 1)`}>
          <path
            d="M 4 126 C 48 118 74 80 70 22"
            stroke="#4d5a2c"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
          {[
            [26, 120, 20],
            [46, 106, -10],
            [62, 86, -30],
            [58, 60, -60],
            [78, 54, 10],
            [64, 30, -50],
            [78, 22, -10],
          ].map(([lx, ly, r], i) => (
            <path
              key={i}
              transform={`translate(${lx} ${ly}) rotate(${r})`}
              d="M 0 -14 C 6 -10 14 -8 14 1 C 12 9 4 11 0 16 C -4 11 -12 9 -14 1 C -14 -8 -6 -10 0 -14 Z"
              fill={i % 2 ? "#7f9a42" : "#66823a"}
            />
          ))}
        </g>
      ))}
    <path
      d="M -52 -4 H 52 V 58 C 52 94 26 112 0 126 C -26 112 -52 94 -52 58 Z"
      fill="#f4e3b4"
    />
    <path
      d="M -46 2 H 46 V 58 C 46 90 24 106 0 119 C -24 106 -46 90 -46 58 Z"
      fill="#b3261f"
    />
    <g
      transform="translate(-50 2) scale(0.96)"
      stroke="#fbf6ea"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* dvojitý ocas */}
      <path
        d="M 60 80 C 82 84 88 68 78 58 C 70 48 74 38 84 32"
        strokeWidth={4.6}
      />
      <path
        d="M 70 78 C 74 60 66 46 72 32 C 74 26 72 20 68 16"
        strokeWidth={4.6}
      />
      <path
        d="M 84 32 l 4 -6 M 84 32 l -5 -5 M 68 16 l 5 -4 M 68 16 l -5 -3"
        strokeWidth={4}
      />
      {/* trup, tlapy */}
      <path d="M 44 38 C 56 50 60 64 56 78" strokeWidth={17} />
      <path
        d="M 44 46 L 28 46 L 20 36 M 48 58 L 32 62 L 22 56"
        strokeWidth={7}
      />
      <path
        d="M 54 78 L 40 84 L 38 94 L 28 96 M 58 80 L 64 90 L 56 102 L 46 104"
        strokeWidth={7.5}
      />
      <path
        d="M 20 36 l -5 -2 M 20 36 l -3 4 M 20 36 l 0 -6 M 22 56 l -5 -2 M 22 56 l -4 3 M 22 56 l 0 -5"
        strokeWidth={2.6}
      />
      {/* hlava s hřívou a otevřenou tlamou */}
      <path
        d="M 50 44 C 58 34 54 20 42 18 C 34 17 29 21 27 26 L 22 28 L 29 32 L 24 36 C 28 41 40 46 50 44 Z"
        fill="#fbf6ea"
        strokeWidth={3}
      />
      <circle cx={36} cy={26} r={1.6} fill="#8d1d18" stroke="none" />
      <path
        d="M 32 16 L 29 6 L 36 11 L 41 4 L 45 11 L 52 8 L 49 18 Z"
        fill="#e8bd4c"
        stroke="#e8bd4c"
        strokeWidth={1.5}
      />
    </g>
  </g>
);

/** Rakouský dvouhlavý orel na žlutém štítě; 100 × 120, (0, 0) = střed horní hrany. */
export const AustrianShield: React.FC<{ x: number; y: number; s: number }> = ({
  x,
  y,
  s,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M -52 -4 H 52 V 58 C 52 94 26 112 0 126 C -26 112 -52 94 -52 58 Z"
      fill="#17120e"
    />
    <path
      d="M -46 2 H 46 V 58 C 46 90 24 106 0 119 C -24 106 -46 90 -46 58 Z"
      fill="#d9a83a"
    />
    <g fill="#17120e">
      {([-1, 1] as const).map((q) => (
        <g key={q} transform={`scale(${q} 1)`}>
          <path d="M 0 44 C 6 38 6 32 6 28 C 6 20 16 16 22 22 L 30 25 L 22 28 C 16 30 16 38 12 48 Z" />
          <path d="M 8 46 C 16 34 28 32 40 24 C 42 36 42 50 38 62 L 33 56 L 32 70 L 26 62 L 24 76 L 18 66 L 10 74 Z" />
          <path d="M 6 78 L 20 88 L 14 90 L 16 97 L 9 92 L 4 86 Z" />
        </g>
      ))}
      <path d="M -13 44 H 13 C 14 62 10 76 5 84 L 10 104 L 0 98 L -10 104 L -5 84 C -10 76 -14 62 -13 44 Z" />
      <path d="M -10 17 L -13 7 L -5 11 L 0 4 L 5 11 L 13 7 L 10 17 Z" />
    </g>
    <path
      d="M -7 50 H 7 V 60 C 7 67 3 70 0 72 C -3 70 -7 67 -7 60 Z"
      fill="#a5302a"
    />
    <path d="M -7 57 H 7 V 63 H -7 Z" fill="#f2ead8" />
  </g>
);
