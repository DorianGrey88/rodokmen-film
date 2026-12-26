/**
 * Švy mezi scénami. Obě sousední scény použijí stejnou komponentu a na švu mají cover = 1: poslední snímek jedné
 * a první snímek druhé jsou pak totožné, ať je pod nimi kterákoli kulisa. `t` = vteřiny od švu (před švem záporné),
 * takže se obraz přes šev hýbe dál.
 */
import React from "react";
import { AbsoluteFill, random } from "remotion";

const wob = (a: number, t: number, p: number) => Math.sin(a * t + p);

/** Světlo se rozevře z bodu (slunce, dveře, okno) přes celý obraz. cover 0–1. */
export const LightSeam: React.FC<{ x: number; y: number; cover: number }> = ({
  x,
  y,
  cover,
}) => {
  if (cover <= 0) return null;
  const c = Math.min(1, cover);
  const r = 120 + 2500 * Math.pow(c, 1.7);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(255,238,204,${Math.min(1, c * 1.6)}) 0%, rgba(250,220,170,${0.9 * Math.min(1, c * 1.4)}) 38%, rgba(240,196,132,0) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{ backgroundColor: "#f6e2bb", opacity: Math.pow(c, 3) }}
      />
    </AbsoluteFill>
  );
};

/** Hladina přes celý obraz (řeka, rybník, studna, umyvadlo). cover = neprůhlednost, t = vteřiny od švu. */
export const WaterSeam: React.FC<{ t: number; cover?: number }> = ({
  t,
  cover = 1,
}) => (
  <AbsoluteFill style={{ opacity: cover, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #24384a 0%, #182a3a 45%, #0e1b28 100%)",
      }}
    />
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const y = 20 + (i / 46) * 1070 + 5 * wob(0.9, t, i);
        const w = 120 + random(`wsw${i}`) * 420 * (0.5 + i / 46);
        const x =
          // proud jde doleva
          ((((random(`wsx${i}`) * 2700 - t * (16 + 26 * random(`wsv${i}`))) %
            2700) +
            2700) %
            2700) -
          700;
        const o =
          (0.05 + 0.2 * random(`wso${i}`)) * (0.7 + 0.3 * wob(1.7, t, i * 2.1));
        return (
          <path
            key={i}
            d={`M ${x} ${y} q ${w * 0.25} ${-7 - 5 * wob(1.3, t, i)} ${w * 0.5} 0 t ${w * 0.5} 0`}
            stroke={i % 5 === 0 ? "#e6c98f" : "#9fb7c6"}
            strokeWidth={2 + 3 * random(`wsh${i}`)}
            strokeLinecap="round"
            fill="none"
            opacity={o}
          />
        );
      })}
    </svg>
  </AbsoluteFill>
);

/** Noční nebe přes celý obraz (hvězdy, dva průsvitné mraky). `pan` posouvá nebe svisle v px (kamera se zvedá/klesá). */
export const NightSkySeam: React.FC<{
  t: number;
  cover?: number;
  pan?: number;
}> = ({ t, cover = 1, pan = 0 }) => (
  <AbsoluteFill style={{ opacity: cover, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #0b1430 0%, #142250 55%, #1f2f5e 100%)",
      }}
    />
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {Array.from({ length: 150 }).map((_, i) => (
        <circle
          key={i}
          cx={random(`nsx${i}`) * 1920}
          cy={(((random(`nsy${i}`) * 1200 + pan) % 1200) + 1200) % 1200}
          r={0.8 + 1.8 * Math.pow(random(`nsr${i}`), 3)}
          fill="#f4e7c8"
          opacity={0.25 + 0.5 * random(`nso${i}`) + 0.2 * wob(1.4, t, i)}
        />
      ))}
    </svg>
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: (i ? 980 : -160) + t * (9 + 5 * i),
          top: (i ? 620 : 250) + pan * 0.7,
          width: 1100,
          height: 190,
          filter: "blur(30px)",
          background:
            "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(150,168,214,0.34), rgba(150,168,214,0))",
        }}
      />
    ))}
  </AbsoluteFill>
);
