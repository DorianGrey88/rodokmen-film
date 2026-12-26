/**
 * Silueta člověka z profilu (dívá se doprava) s cyklem chůze. Chodidla na (0, 0), výška asi 170 px při scale 1.
 * Kreslí se dvakrát: nejdřív teplý lem světla (posunutý ke zdroji světla), pak tmavá silueta.
 * Díly: nohy (stehno + holeň + bota), kabát, paže, hlava s čepicí, náklad (pytel).
 */
import React from "react";

export type FigureProps = {
  x: number;
  y: number;
  scale?: number;
  /** Fáze chůze v radiánech (roste s časem); null = stojí. */
  walk: number | null;
  color: string;
  /** Barva lemu světla (null = bez lemu) a směr, odkud světlo jde. */
  rim?: string | null;
  rimOffset?: [number, number];
  load?: "sack" | null;
  hat?: "cap" | "hat" | "fedora" | "side" | "sirak" | null;
  /** Předklon těla ve stupních (pod nákladem víc). */
  lean?: number;
  /** 1 = plný krok, 0 = nohy u sebe (dokročení bez skoku) */
  stride?: number;
  opacity?: number;
};

const rad = (d: number) => (d * Math.PI) / 180;

/** Noha: kyčel → koleno → kotník; úhly od svislice ve stupních (kladné = dopředu). */
const leg = (hip: [number, number], thighDeg: number, kneeFlex: number) => {
  const T = 46;
  const S = 46;
  const knee: [number, number] = [
    hip[0] + T * Math.sin(rad(thighDeg)),
    hip[1] + T * Math.cos(rad(thighDeg)),
  ];
  const shinDeg = thighDeg - kneeFlex;
  const ankle: [number, number] = [
    knee[0] + S * Math.sin(rad(shinDeg)),
    knee[1] + S * Math.cos(rad(shinDeg)),
  ];
  return { knee, ankle, shinDeg };
};

const Body: React.FC<{
  walk: number | null;
  c: string;
  load: FigureProps["load"];
  hat: FigureProps["hat"];
  lean: number;
  stride?: number;
}> = ({ walk, c, load, hat, lean, stride = 1 }) => {
  const ph = walk ?? 0;
  const moving = walk !== null;
  const amp = moving ? 24 * stride : 0;
  const bob = moving ? Math.abs(Math.sin(ph)) * 3.5 * stride : 0;
  const hip: [number, number] = [0, -92 + bob];
  // stehno kmitá, koleno se ohýbá ve fázi švihu (když stehno jde dopředu)
  const legs = [0, Math.PI].map((off) => {
    const p = ph + off;
    const thigh = amp * Math.sin(p) + (moving ? 2 * stride : 0);
    const flex = moving
      ? (6 + 48 * Math.max(0, Math.cos(p)) ** 1.4) * stride + 3 * (1 - stride)
      : 3;
    return { ...leg(hip, thigh, flex), front: Math.sin(p) > 0, p };
  });
  const shoulder: [number, number] = [
    hip[0] + 52 * Math.sin(rad(lean)),
    hip[1] - 52 * Math.cos(rad(lean)),
  ];
  const head: [number, number] = [
    shoulder[0] + 10 + 4 * Math.sin(rad(lean)),
    shoulder[1] - 19,
  ];
  const armSwing = moving ? -20 * Math.sin(ph) * stride : 0;

  const drawLeg = (l: (typeof legs)[number], i: number) => {
    const toe: [number, number] = [l.ankle[0] + 17, l.ankle[1] + 1];
    const heel: [number, number] = [l.ankle[0] - 6, l.ankle[1] + 1];
    return (
      <g key={i}>
        <path
          d={`M ${hip[0]} ${hip[1]} L ${l.knee[0]} ${l.knee[1]}`}
          stroke={c}
          strokeWidth={15}
          strokeLinecap="round"
        />
        <path
          d={`M ${l.knee[0]} ${l.knee[1]} L ${l.ankle[0]} ${l.ankle[1]}`}
          stroke={c}
          strokeWidth={11}
          strokeLinecap="round"
        />
        {/* bota */}
        <path
          d={`M ${heel[0]} ${heel[1] - 9} C ${heel[0]} ${heel[1] + 2} ${heel[0] + 4} ${heel[1] + 3} ${toe[0]} ${toe[1]} C ${toe[0] + 2} ${toe[1] - 7} ${l.ankle[0] + 8} ${l.ankle[1] - 9} ${l.ankle[0]} ${l.ankle[1] - 12} Z`}
          fill={c}
        />
      </g>
    );
  };
  // zadní noha první, přední navrch
  const order = [...legs].sort((a, b) => Number(a.front) - Number(b.front));

  // kabát: od ramen po polovinu stehen, šos se při chůzi lehce houpe
  const hem = moving ? Math.sin(ph * 2) * 2 * stride : 0;
  const coat = `M ${shoulder[0] - 11} ${shoulder[1] + 2}
    C ${shoulder[0] - 16} ${shoulder[1] + 30} ${hip[0] - 16} ${hip[1] - 10} ${hip[0] - 18 + hem} ${hip[1] + 26}
    L ${hip[0] + 20 + hem} ${hip[1] + 24}
    C ${hip[0] + 18} ${hip[1] - 4} ${shoulder[0] + 14} ${shoulder[1] + 26} ${shoulder[0] + 11} ${shoulder[1] + 2}
    C ${shoulder[0] + 6} ${shoulder[1] - 5} ${shoulder[0] - 6} ${shoulder[1] - 5} ${shoulder[0] - 11} ${shoulder[1] + 2} Z`;

  // volná paže (houpe se), loket lehce pokrčený
  const upper = 30;
  const fore = 28;
  const a1 = armSwing;
  const elbow: [number, number] = [
    shoulder[0] + 2 + upper * Math.sin(rad(a1)),
    shoulder[1] + 4 + upper * Math.cos(rad(a1)),
  ];
  const a2 = a1 + 22;
  const hand: [number, number] = [
    elbow[0] + fore * Math.sin(rad(a2)),
    elbow[1] + fore * Math.cos(rad(a2)),
  ];

  return (
    <g>
      {order.filter((l) => !l.front).map(drawLeg)}
      {/* volná paže za tělem */}
      {load !== "sack" && (
        <path
          d={`M ${shoulder[0]} ${shoulder[1] + 4} L ${elbow[0]} ${elbow[1]} L ${hand[0]} ${hand[1]}`}
          stroke={c}
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      {order.filter((l) => l.front).map(drawLeg)}
      <path d={coat} fill={c} />
      {/* krk a hlava z profilu: týl, čelo, nos, brada */}
      <path
        d={`M ${shoulder[0] + 2} ${shoulder[1] + 2} L ${head[0] - 2} ${head[1] + 6}`}
        stroke={c}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d={`M ${head[0] - 10} ${head[1] + 2}
          C ${head[0] - 12} ${head[1] - 10} ${head[0] - 2} ${head[1] - 15} ${head[0] + 6} ${head[1] - 11}
          C ${head[0] + 10} ${head[1] - 8} ${head[0] + 10} ${head[1] - 4} ${head[0] + 10} ${head[1] - 2}
          L ${head[0] + 14} ${head[1] + 3} L ${head[0] + 10} ${head[1] + 5}
          C ${head[0] + 10} ${head[1] + 9} ${head[0] + 6} ${head[1] + 13} ${head[0]} ${head[1] + 12}
          C ${head[0] - 6} ${head[1] + 12} ${head[0] - 9} ${head[1] + 8} ${head[0] - 10} ${head[1] + 2} Z`}
        fill={c}
      />
      {hat === "cap" && (
        <path
          d={`M ${head[0] - 12} ${head[1] - 3} C ${head[0] - 13} ${head[1] - 15} ${head[0] + 4} ${head[1] - 19} ${head[0] + 10} ${head[1] - 9}
            L ${head[0] + 19} ${head[1] - 6} C ${head[0] + 14} ${head[1] - 3} ${head[0] + 4} ${head[1] - 4} ${head[0] - 12} ${head[1] - 3} Z`}
          fill={c}
        />
      )}
      {/* lodička (vojenská čepice bez štítku) */}
      {hat === "side" && (
        <path
          d={`M ${head[0] - 13} ${head[1] - 5} C ${head[0] - 10} ${head[1] - 15} ${head[0] - 3} ${head[1] - 21} ${head[0] + 3} ${head[1] - 21} C ${head[0] + 9} ${head[1] - 20} ${head[0] + 13} ${head[1] - 15} ${head[0] + 15} ${head[1] - 11} L ${head[0] + 12} ${head[1] - 6} Z`}
          fill={c}
        />
      )}
      {hat === "fedora" && (
        <path
          d={`M ${head[0] - 19} ${head[1] - 6} C ${head[0] - 14} ${head[1] - 9} ${head[0] - 11} ${head[1] - 8} ${head[0] - 11} ${head[1] - 9} C ${head[0] - 12} ${head[1] - 20} ${head[0] - 7} ${head[1] - 23} ${head[0] - 3} ${head[1] - 23} C ${head[0]} ${head[1] - 23} ${head[0] + 1} ${head[1] - 21} ${head[0] + 4} ${head[1] - 22} C ${head[0] + 9} ${head[1] - 22} ${head[0] + 12} ${head[1] - 18} ${head[0] + 12} ${head[1] - 9} L ${head[0] + 21} ${head[1] - 5} L ${head[0]} ${head[1] - 4} Z`}
          fill={c}
        />
      )}
      {/* nízký klobouk se širokou krempou (postavy před rokem 1800) */}
      {hat === "sirak" && (
        <path
          transform={`translate(${head[0]} ${head[1]})`}
          d="M -24 -5 C -17 -8 -13 -9 -11 -9 C -11 -17 -6 -20 0 -20 C 6 -20 11 -17 11 -9 C 14 -9 20 -8 26 -4 C 14 -2 -12 -2 -24 -5 Z"
          fill={c}
        />
      )}
      {hat === "hat" && (
        <path
          d={`M ${head[0] - 17} ${head[1] - 5} L ${head[0] + 18} ${head[1] - 7} L ${head[0] + 9} ${head[1] - 9} L ${head[0] + 7} ${head[1] - 22} C ${head[0]} ${head[1] - 25} ${head[0] - 7} ${head[1] - 24} ${head[0] - 9} ${head[1] - 20} L ${head[0] - 9} ${head[1] - 8} Z`}
          fill={c}
        />
      )}
      {load === "sack" && (
        <g>
          {/* pytel přes rameno: podlouhlý, leží napříč ramenem, zadní konec se svěšuje za zády */}
          <path
            d={`M ${shoulder[0] + 10} ${shoulder[1] - 4}
              C ${shoulder[0] + 12} ${shoulder[1] - 20} ${shoulder[0] - 4} ${shoulder[1] - 27} ${shoulder[0] - 20} ${shoulder[1] - 24}
              C ${shoulder[0] - 34} ${shoulder[1] - 21} ${shoulder[0] - 42} ${shoulder[1] - 12} ${shoulder[0] - 44} ${shoulder[1] + 2}
              C ${shoulder[0] - 46} ${shoulder[1] + 14} ${shoulder[0] - 40} ${shoulder[1] + 22} ${shoulder[0] - 32} ${shoulder[1] + 20}
              C ${shoulder[0] - 24} ${shoulder[1] + 16} ${shoulder[0] - 20} ${shoulder[1] + 4} ${shoulder[0] - 10} ${shoulder[1] + 2}
              C ${shoulder[0] - 2} ${shoulder[1] + 2} ${shoulder[0] + 8} ${shoulder[1] + 4} ${shoulder[0] + 10} ${shoulder[1] - 4} Z`}
            fill={c}
          />
          {/* svázané hrdlo vzadu */}
          <path
            d={`M ${shoulder[0] - 40} ${shoulder[1] + 16} l -6 10 l 6 2 l 4 -9 Z`}
            fill={c}
          />
          {/* paže zvednutá přes rameno drží hrdlo pytle */}
          <path
            d={`M ${shoulder[0] + 4} ${shoulder[1] + 6} L ${shoulder[0] + 18} ${shoulder[1] - 4} L ${shoulder[0] + 6} ${shoulder[1] - 16}`}
            stroke={c}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}
    </g>
  );
};

export const Figure: React.FC<FigureProps> = ({
  x,
  y,
  scale = 1,
  walk,
  color,
  rim = null,
  rimOffset = [2, -1.5],
  load = null,
  hat = "cap",
  lean,
  stride = 1,
  opacity = 1,
}) => {
  const l = lean ?? (load === "sack" ? 12 : 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {rim && (
        <g
          transform={`translate(${rimOffset[0]} ${rimOffset[1]})`}
          opacity={0.9}
        >
          <Body
            walk={walk}
            c={rim}
            load={load}
            hat={hat}
            lean={l}
            stride={stride}
          />
        </g>
      )}
      <Body
        walk={walk}
        c={color}
        load={load}
        hat={hat}
        lean={l}
        stride={stride}
      />
    </g>
  );
};
