/**
 * Sdílené kreslené stromy (jeden rukopis pro celý film):
 * koruna z nepravidelných skvrn listí, světlejší skvrny jen na straně ke světlu, stín pod korunou.
 * `FrameTree` = rozostřená silueta stromu v popředí, která rámuje obraz.
 */
import React from "react";
import { random } from "remotion";

export type TreeProps = {
  x: number;
  /** pata kmene */
  y: number;
  /** poloměr koruny */
  r: number;
  seed: string;
  frame: number;
  dark: string;
  light: string;
  /** 0–1: kolik světla dopadá na stranu ke zdroji (v noci 0). */
  lit: number;
  /** směr světla: 1 = zprava, -1 = zleva */
  side?: 1 | -1;
  /** 0–1: sníh na koruně */
  snow?: number;
  opacity?: number;
  /** jehličnan (štíhlý kužel) místo listnáče */
  conifer?: boolean;
  /** 0–1 viditelná délka kmene (0 = pohled kolmo shora) */
  trunk?: number;
};

export const Tree: React.FC<TreeProps> = ({
  x,
  y,
  r,
  seed,
  frame,
  dark,
  light,
  lit,
  side = 1,
  snow = 0,
  opacity = 1,
  conifer = false,
  trunk = 1,
}) => {
  if (opacity <= 0.01) return null;
  const sway = (k: number) =>
    Math.sin(frame / 55 + k * 0.7 + random(seed) * 6) * 1.6;
  if (conifer) {
    const h = r * 2.6;
    return (
      <g opacity={opacity} fill={dark}>
        <rect
          x={x - r * 0.07}
          y={y - r * 0.5}
          width={r * 0.14}
          height={r * 0.5}
        />
        {Array.from({ length: 6 }).map((_, k) => {
          const t = k / 6;
          const w = r * (0.95 - t * 0.75);
          const yy = y - r * 0.35 - t * h * 0.85;
          return (
            <path
              key={k}
              d={`M ${x - w + sway(k)} ${yy} L ${x + sway(k) * 0.5} ${yy - h * 0.32} L ${x + w + sway(k)} ${yy} Z`}
            />
          );
        })}
        {snow > 0 &&
          Array.from({ length: 6 }).map((_, k) => {
            const t = k / 6;
            const w = r * (0.95 - t * 0.75);
            const yy = y - r * 0.35 - t * h * 0.85;
            return (
              <path
                key={`s${k}`}
                d={`M ${x - w * 0.6} ${yy - h * 0.1} L ${x} ${yy - h * 0.3} L ${x + w * 0.6} ${yy - h * 0.1} Z`}
                fill="#dfe4ea"
                opacity={snow * 0.7}
              />
            );
          })}
      </g>
    );
  }
  const cy = y - r * 1.05;
  return (
    <g opacity={opacity}>
      <rect
        x={x - r * 0.08}
        y={cy}
        width={r * 0.16}
        height={(y - cy) * trunk}
        fill={dark}
      />
      <g fill={dark}>
        {Array.from({ length: 22 }).map((_, k) => {
          const ang = random(`${seed}a${k}`) * Math.PI * 2;
          const dist = Math.sqrt(random(`${seed}d${k}`)) * r * 0.75;
          return (
            <ellipse
              key={k}
              cx={x + Math.cos(ang) * dist + sway(k)}
              cy={cy + Math.sin(ang) * dist * 0.8}
              rx={r * (0.22 + 0.16 * random(`${seed}r${k}`))}
              ry={r * (0.18 + 0.12 * random(`${seed}s${k}`))}
            />
          );
        })}
      </g>
      {lit > 0.02 &&
        Array.from({ length: 12 }).map((_, k) => {
          const ang =
            (side === 1 ? -Math.PI * 0.5 : -Math.PI) +
            random(`${seed}h${k}`) * Math.PI * 0.55;
          const dist = r * (0.45 + 0.35 * random(`${seed}hd${k}`));
          return (
            <ellipse
              key={`h${k}`}
              cx={x + Math.cos(ang) * dist + sway(k)}
              cy={cy + Math.sin(ang) * dist * 0.8}
              rx={r * (0.1 + 0.08 * random(`${seed}hr${k}`))}
              ry={r * (0.07 + 0.05 * random(`${seed}hs${k}`))}
              fill={light}
              opacity={0.45 * lit}
            />
          );
        })}
      {snow > 0.02 &&
        Array.from({ length: 10 }).map((_, k) => {
          const ang = -Math.PI + random(`${seed}w${k}`) * Math.PI;
          const dist = r * (0.3 + 0.4 * random(`${seed}wd${k}`));
          return (
            <ellipse
              key={`w${k}`}
              cx={x + Math.cos(ang) * dist}
              cy={cy + Math.sin(ang) * dist * 0.8 - r * 0.08}
              rx={r * 0.16}
              ry={r * 0.06}
              fill="#e3e7ee"
              opacity={0.75 * snow}
            />
          );
        })}
      <ellipse
        cx={x}
        cy={cy + r * 0.25}
        rx={r * 0.9}
        ry={r * 0.3}
        fill="#000"
        opacity={0.15}
      />
    </g>
  );
};

/** Silueta stromu v popředí vlevo (kmen + převislé větve nahoře) – rámuje obraz; kreslí se do 2400 × 1080. */
export const FrameTree: React.FC<{
  color: string;
  frame: number;
  flip?: boolean;
}> = ({ color, frame, flip }) => {
  const sway = Math.sin(frame / 70) * 6;
  return (
    <svg
      width={2400}
      height={1080}
      style={{
        position: "absolute",
        transform: flip ? "scaleX(-1)" : undefined,
        transformOrigin: "960px 0",
      }}
    >
      <path
        d="M -40 1100 C 40 900 60 600 20 300 C 0 150 -20 60 -40 -20 L -200 -20 L -200 1100 Z"
        fill={color}
      />
      <g transform={`rotate(${sway * 0.2} 0 200)`} fill={color}>
        <path d="M 20 260 C 200 170 380 130 620 150 C 400 170 220 220 40 320 Z" />
        <path d="M 10 120 C 180 60 330 40 470 60 C 330 80 190 120 20 190 Z" />
        {Array.from({ length: 26 }).map((_, i) => {
          const x = 120 + (i % 13) * 40 + random(`fl${i}`) * 20;
          const y =
            (i < 13 ? 150 : 70) +
            random(`fy${i}`) * 50 +
            Math.sin(frame / 40 + i) * 3;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={34 + random(`fr${i}`) * 26}
              ry={20 + random(`fs${i}`) * 14}
            />
          );
        })}
      </g>
    </svg>
  );
};
