/**
 * „Vzduch“ filmu: mlha, prach v paprscích, paprsky světla, kouř, filmové zrno, barevné ladění, přechod mlhou.
 * Vše deterministické (random se seedem, sinusovky), takže render je stejný snímek od snímku.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";

/** Hřeben kopců jako SVG cesta: součet sinusovek s náhodnými fázemi. */
export const ridgePath = (
  width: number,
  height: number,
  baseY: number,
  amp: number,
  seed: string,
  wavelength = 400,
) => {
  const pts: string[] = [];
  const ph = [
    random(seed + "a") * 6.28,
    random(seed + "b") * 6.28,
    random(seed + "c") * 6.28,
  ];
  for (let x = -20; x <= width + 20; x += 16) {
    const y =
      baseY -
      amp *
        (0.55 * Math.sin((x / wavelength) * 2 * Math.PI + ph[0]) +
          0.3 * Math.sin((x / (wavelength * 0.43)) * 2 * Math.PI + ph[1]) +
          0.15 * Math.sin((x / (wavelength * 0.17)) * 2 * Math.PI + ph[2]));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M -20 ${height} L ${pts.join(" L ")} L ${width + 20} ${height} Z`;
};

/** Pásy mlhy, které pomalu plují do strany. */
export const FogBands: React.FC<{
  bands: {
    y: number;
    height: number;
    opacity: number;
    speed: number;
    color?: string;
  }[];
  width?: number;
}> = ({ bands, width = 1920 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {bands.map((b, i) => {
        const x = ((frame * b.speed) % 900) - 450;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -600 + x,
              top: b.y - b.height / 2,
              width: width + 1200,
              height: b.height,
              opacity: b.opacity * (0.85 + 0.15 * Math.sin(frame / 50 + i)),
              background: `radial-gradient(ellipse 50% 50% at 30% 50%, ${b.color ?? "rgba(235,225,210,1)"} 0%, rgba(235,225,210,0) 70%), radial-gradient(ellipse 40% 50% at 75% 55%, ${b.color ?? "rgba(235,225,210,1)"} 0%, rgba(235,225,210,0) 70%)`,
              filter: "blur(18px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Prach poletující ve světle. */
export const DustMotes: React.FC<{
  count?: number;
  area: [number, number, number, number];
  color?: string;
  seed?: string;
  opacity?: number;
}> = ({
  count = 70,
  area,
  color = "255,226,170",
  seed = "dust",
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const [x0, y0, w, h] = area;
  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity,
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const x = x0 + ((r("x") * w + frame * (0.15 + r("vx") * 0.35)) % w);
        const y =
          y0 +
          ((r("y") * h - frame * (0.05 + r("vy") * 0.2) + h * 10) % h) +
          Math.sin(frame / (20 + r("p") * 30) + r("q") * 6) * 6;
        const tw =
          0.35 +
          0.65 * Math.abs(Math.sin(frame / (12 + r("t") * 25) + r("u") * 6));
        const size = 0.8 + r("s") * 2.2;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={size}
            fill={`rgba(${color},${(0.25 + 0.6 * r("o")) * tw})`}
          />
        );
      })}
    </svg>
  );
};

/** Paprsky světla ze slunce / okna (klíny s měkkým okrajem, pomalu se chvějí). */
export const LightRays: React.FC<{
  x: number;
  y: number;
  opacity: number;
  color?: string;
  spread?: number;
  angle?: number;
  count?: number;
}> = ({
  x,
  y,
  opacity,
  color = "255,214,150",
  spread = 70,
  angle = 200,
  count = 7,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        pointerEvents: "none",
        opacity,
        filter: "blur(22px)",
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const a =
          angle -
          spread / 2 +
          (spread * (i + 0.5)) / count +
          Math.sin(frame / 90 + i * 1.7) * 2;
        const w = 30 + random(`ray-${i}`) * 90;
        const o =
          0.12 + random(`rayo-${i}`) * 0.18 + 0.06 * Math.sin(frame / 40 + i);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y - w / 2,
              width: 2200,
              height: w,
              transformOrigin: "0 50%",
              transform: `rotate(${a}deg)`,
              background: `radial-gradient(ellipse 100% 50% at 0% 50%, rgba(${color},${o}) 0%, rgba(${color},${o * 0.35}) 45%, rgba(${color},0) 75%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Kouř z komína: obláčky stoupají, rostou a slábnou. */
export const Smoke: React.FC<{
  x: number;
  y: number;
  color?: string;
  opacity?: number;
  wind?: number;
  /** kouř je nejhustší hned v ústí komína (jinak se zjeví až kus nad ním) */ mouth?: boolean;
}> = ({
  x,
  y,
  color = "200,195,190",
  opacity = 0.5,
  wind = 0.6,
  mouth = false,
}) => {
  const frame = useCurrentFrame();
  const n = 14;
  const life = 150;
  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        pointerEvents: "none",
        filter: "blur(6px)",
      }}
    >
      {Array.from({ length: n }).map((_, i) => {
        const t = ((frame + (i * life) / n) % life) / life;
        const px = x + t * 160 * wind + Math.sin(t * 6 + i) * 10;
        const py = y - t * 230;
        const r = mouth ? 7 + t * 40 : 8 + t * 46;
        const o =
          opacity *
          (mouth
            ? Math.min(1, t * 30) * (1 - t) ** 1.3
            : Math.sin(Math.PI * t)) *
          (0.6 + 0.4 * random(`sm-${i}`));
        return (
          <circle key={i} cx={px} cy={py} r={r} fill={`rgba(${color},${o})`} />
        );
      })}
    </svg>
  );
};

/** Filmové zrno (mění se každý snímek) a vinětace. */
export const FilmGrain: React.FC<{ opacity?: number; vignette?: number }> = ({
  opacity = 0.1,
  vignette = 0.55,
}) => {
  const frame = useCurrentFrame();
  const seed = frame % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity,
          mixBlendMode: "overlay",
        }}
      >
        <filter id={`grain-${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={seed}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(20,12,6,${vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Malířská textura plátna přes obraz – dává digitálním tvarům „kreslený“ povrch. */
export const CanvasTexture: React.FC<{ opacity?: number }> = ({
  opacity = 0.35,
}) => (
  <svg
    width="100%"
    height="100%"
    style={{
      position: "absolute",
      inset: 0,
      mixBlendMode: "soft-light",
      opacity,
      pointerEvents: "none",
    }}
  >
    <filter id="canvas-tex">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.018 0.03"
        numOctaves="4"
        seed="9"
        result="a"
      />
      <feTurbulence
        type="turbulence"
        baseFrequency="0.55"
        numOctaves="2"
        seed="2"
        result="b"
      />
      <feBlend in="a" in2="b" mode="multiply" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#canvas-tex)" />
  </svg>
);

/** Barevné ladění epochy: tónování (multiply) a zvednutí světel (screen). */
export const Grade: React.FC<{
  tint: string;
  lift?: string;
  strength?: number;
}> = ({ tint, lift = "rgba(0,0,0,0)", strength = 1 }) => (
  // průhlednost na vrstvách samotných: na obalu by izolovala prolnutí a tón by obraz jen zakryl
  <>
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundColor: tint,
        mixBlendMode: "multiply",
        opacity: strength,
      }}
    />
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundColor: lift,
        mixBlendMode: "screen",
        opacity: strength,
      }}
    />
  </>
);

/** Přechod mlhou: kolem snímku `at` se obraz zahalí mlhou a zase rozplyne. */
export const FogWipe: React.FC<{
  at: number;
  duration: number;
  color?: string;
}> = ({ at, duration, color = "#d9cdb8" }) => {
  const frame = useCurrentFrame();
  const t = interpolate(
    frame,
    [at - duration / 2, at, at + duration / 2],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  if (t <= 0) return null;
  const drift = (frame - at) * 3;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ backgroundColor: color, opacity: Math.pow(t, 1.6) }}
      />
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: t,
          transform: `translateX(${drift}px) scale(1.3)`,
        }}
      >
        <filter id="fogwipe">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.004 0.008"
            numOctaves="3"
            seed="13"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.86  0 0 0 0 0.81  0 0 0 0 0.73  0 0 0 2.2 -0.6"
          />
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fogwipe)" />
      </svg>
    </AbsoluteFill>
  );
};
