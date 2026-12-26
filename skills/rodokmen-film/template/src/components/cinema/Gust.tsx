/**
 * Přechod zakrytím: poryv sněhu nebo kouře přeletí těsně před kamerou (GustWipe), nebo se kamera propadne mrakem
 * (CloudDive). Ve snímku `at` je obraz celý zakrytý a kulisa se pod ním vymění střihem – nic se neprolíná přes sebe.
 * Bez filtrů, jen měkké přechody barev.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Rgb = string;

/** polovina plně krycího pásu a polovina celého pásu (px) */
const SOLID = 1080;
const HALF = 2700;

export const GustWipe: React.FC<{
  frame: number;
  /** snímek, ve kterém je obraz celý zakrytý */
  at: number;
  /** kolik snímků před `at` se poryv objeví a kolik po něm zmizí */
  before: number;
  after: number;
  /** 1 = zleva doprava, -1 = zprava doleva */
  dir?: 1 | -1;
  /** barva jádra "r,g,b" a chuchvalců v něm */
  core: Rgb;
  tones: Rgb[];
  /** vločky letící s poryvem */
  flakes?: number;
  seed: string;
}> = ({ frame, at, before, after, dir = 1, core, tones, flakes = 0, seed }) => {
  if (frame <= at - before || frame >= at + after) return null;
  const p = frame < at ? (frame - at) / before : (frame - at) / after;
  const cx = 960 + dir * p * (960 + HALF);
  const a = ((HALF - SOLID) / 2 / HALF) * 100;
  const puffs = Array.from({ length: 26 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    // nejvíc chuchvalců je na obou čelech poryvu, ať okraj není rovný pruh
    const u = side * (500 + 1500 * random(`${seed}u${i}`));
    const w = 600 + 900 * random(`${seed}w${i}`);
    return {
      x: cx + u + dir * p * 500 * random(`${seed}v${i}`),
      y: -120 + 1300 * random(`${seed}y${i}`) + 40 * Math.sin(frame / 9 + i),
      w,
      h: w * (0.42 + 0.2 * random(`${seed}h${i}`)),
      o: 0.55 + 0.4 * random(`${seed}o${i}`),
      c: tones[i % tones.length],
    };
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: cx - HALF,
          top: 0,
          width: HALF * 2,
          height: 1080,
          background: `linear-gradient(90deg, rgba(${core},0) 0%, rgba(${core},0.22) ${a * 0.45}%, rgba(${core},0.78) ${a * 0.8}%, rgba(${core},1) ${a}%, rgba(${core},1) ${100 - a}%, rgba(${core},0.78) ${100 - a * 0.8}%, rgba(${core},0.22) ${100 - a * 0.45}%, rgba(${core},0) 100%)`,
        }}
      />
      {puffs.map((q, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: q.x - q.w / 2,
            top: q.y - q.h / 2,
            width: q.w,
            height: q.h,
            opacity: q.o,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${q.c},0.9) 0%, rgba(${q.c},0.5) 45%, rgba(${q.c},0) 100%)`,
          }}
        />
      ))}
      {flakes > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: flakes }).map((_, i) => {
            const v = 38 + 46 * random(`${seed}fv${i}`);
            const r = 2 + 6 * random(`${seed}fr${i}`) ** 2;
            const x = cx + (random(`${seed}fx${i}`) - 0.5) * 5600;
            const y =
              ((random(`${seed}fy${i}`) * 1200 + (frame - at) * v * 0.16) %
                1200) -
              60;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x - dir * v * 0.7}
                y2={y - v * 0.11}
                stroke="#f3eff2"
                strokeWidth={r}
                strokeLinecap="round"
                opacity={0.3 + 0.45 * random(`${seed}fo${i}`)}
              />
            );
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Kamera klesá mrakem: chuchvalce letí ze středu ven kolem nás, uprostřed je obraz pár snímků celý zakrytý. */
export const CloudDive: React.FC<{
  frame: number;
  at: number;
  before: number;
  after: number;
  /** kolik snímků kolem `at` zůstane mrak neprůhledný */
  hold?: number;
  /** barva mraku před a po (světlo krajiny nahoře a dole) */
  from: [string, string];
  to: [string, string];
  tones: Rgb[];
  seed: string;
}> = ({ frame, at, before, after, hold = 2, from, to, tones, seed }) => {
  if (frame <= at - before || frame >= at + after) return null;
  const e = {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  };
  const cover =
    interpolate(frame, [at - before * 0.62, at - hold], [0, 1], e) *
    interpolate(frame, [at + hold, at + after * 0.72], [1, 0], e);
  const puffIn =
    interpolate(frame, [at - before, at - before * 0.35], [0, 1], e) *
    interpolate(frame, [at + after * 0.35, at + after], [1, 0], e);
  const low = interpolate(frame, [at - hold, at + hold], [0, 1], clamp);
  const sky = ([top, bottom]: [string, string]) =>
    `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <AbsoluteFill style={{ opacity: cover, background: sky(from) }}>
        <AbsoluteFill style={{ opacity: low, background: sky(to) }} />
      </AbsoluteFill>
      {Array.from({ length: 22 }).map((_, i) => {
        // každý chuchvalec prolétne kolem kamery: od středu ven a přitom roste
        const life = 26 + 12 * random(`${seed}l${i}`);
        const t0 =
          at - before + (before + after - life * 0.6) * ((i + 0.5) / 22);
        const t = (frame - t0) / life;
        if (t <= 0 || t >= 1) return null;
        const g = 0.45 * Math.exp(1.9 * t);
        const ang = i * 2.4 + random(`${seed}a${i}`);
        const d = (230 + 260 * random(`${seed}d${i}`)) * g;
        const w = (900 + 500 * random(`${seed}w${i}`)) * g;
        const h = w * 0.5;
        const c = tones[i % tones.length];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 960 + Math.cos(ang) * d * 1.5 - w / 2,
              // klesáme: mrak kolem nás stoupá
              top: 600 + Math.sin(ang) * d - 260 * t - h / 2,
              width: w,
              height: h,
              opacity: puffIn * Math.sin(Math.PI * t) * 0.95,
              background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${c},0.92) 0%, rgba(${c},0.5) 48%, rgba(${c},0) 100%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
