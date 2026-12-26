/**
 * Kamera a křivky pohybu. Čisté funkce, žádný React kromě typu stylu.
 *
 *   const cam = camAt([{ t: a.at("zacatek"), x: 900, y: 560, z: 1 }, { t: a.at("ruka"), x: 1400, y: 760, z: 2.2 }], frame);
 *   <AbsoluteFill style={camStyle(cam)}>…kulisa…</AbsoluteFill>
 *
 * Zásady: kamera se pořád aspoň trochu hýbe, v klíčích nezastavuje a na švu scén naváže rychlostí (`v0`).
 */
import type { CSSProperties } from "react";
import { Easing } from "remotion";

/** bod v kulise nebo na obrazovce */
export type Pt = { x: number; y: number };

/** do interpolate: mimo rozsah drž krajní hodnotu */
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** hladká S křivka 0 → 1 mezi a a b */
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a || 1e-6));
  return t * t * (3 - 2 * t);
};

/**
 * Hladká křivka přes body (monotónní kubika): nepřestřelí a v klíčích se nezastaví, zpomalí jen veličina, která mění směr.
 * m0 = rychlost na začátku (za snímek), když pohyb navazuje na předchozí scénu.
 */
export const hermite = (
  ts: number[],
  vs: number[],
  f: number,
  m0 = 0,
): number => {
  const n = ts.length;
  if (n === 1 || f <= ts[0]) return vs[0];
  if (f >= ts[n - 1]) return vs[n - 1];
  const d = ts
    .slice(0, -1)
    .map((t, i) => (vs[i + 1] - vs[i]) / (ts[i + 1] - t));
  const m = vs.map((_, i) => {
    if (i === 0) return m0;
    if (i === n - 1) return d[n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const avg = (d[i - 1] + d[i]) / 2;
    const lim = 3 * Math.min(Math.abs(d[i - 1]), Math.abs(d[i]));
    return Math.sign(avg) * Math.min(Math.abs(avg), lim);
  });
  let i = 0;
  while (f > ts[i + 1]) i++;
  const h = ts[i + 1] - ts[i];
  const u = (f - ts[i]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * vs[i] +
    (u3 - 2 * u2 + u) * h * m[i] +
    (-2 * u3 + 3 * u2) * vs[i + 1] +
    (u3 - u2) * h * m[i + 1]
  );
};

/** Jedna veličina přes klíče [snímek, hodnota]. */
export const curve = (frame: number, keys: [number, number][], m0 = 0) =>
  hermite(
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    frame,
    m0,
  );

/** Kamera nad plochou kulisou: střed záběru (x, y) a zvětšení z. */
export type Cam = { x: number; y: number; z: number };
export type CamKey = { t: number } & Cam;

/** Poloha kamery mezi klíči; zvětšení běží v logaritmu, takže přiblížení působí rovnoměrně. v0 = počáteční rychlost za snímek. */
export const camAt = (keys: CamKey[], f: number, v0?: Cam): Cam => {
  const ts = keys.map((k) => k.t);
  return {
    x: hermite(
      ts,
      keys.map((k) => k.x),
      f,
      v0?.x,
    ),
    y: hermite(
      ts,
      keys.map((k) => k.y),
      f,
      v0?.y,
    ),
    z: Math.exp(
      hermite(
        ts,
        keys.map((k) => Math.log(k.z)),
        f,
        v0?.z,
      ),
    ),
  };
};

/** Kamera → CSS transformace kulisy 1920 × 1080. */
export const camStyle = (c: Cam): CSSProperties => ({
  position: "absolute",
  left: 0,
  top: 0,
  width: 1920,
  height: 1080,
  transformOrigin: "0 0",
  transform: `translate(${960 - c.x * c.z}px, ${540 - c.y * c.z}px) scale(${c.z})`,
});

/** Kde na obrazovce leží bod kulisy (pro věci kreslené nad kamerou). */
export const toScreen = (c: Cam, p: { x: number; y: number }) => ({
  x: 960 + (p.x - c.x) * c.z,
  y: 540 + (p.y - c.y) * c.z,
});

/** Paralaxa: o kolik se vrstva uvnitř kulisy opozdí za kamerou. hloubka 0 = jede s kulisou, 0,3 = dál, −0,3 = popředí. */
export const parallax = (cam: Cam, stred: number, hloubka: number) =>
  (cam.x - stred) * hloubka;

/** Dlouhá jízda 0 → 1: měkký rozjezd a dojezd (r = podíl), uprostřed stálá rychlost, žádné švihnutí. */
export const glide = (t: number, r = 0.24) => {
  const x = clamp01(t);
  const v = 1 / (1 - r);
  if (x < r) return (v * x * x) / (2 * r);
  if (x > 1 - r) return 1 - (v * (1 - x) * (1 - x)) / (2 * r);
  return v * (x - r / 2);
};

/** Jízda od záběru k záběru se zastávkami: bod zájmu se v obraze blíží rovnoměrně i při velkém přiblížení. */
export const rideCam = (
  frame: number,
  keys: [number, Cam, ((t: number) => number)?][],
  ease: (t: number) => number = Easing.inOut(Easing.sin),
): Cam => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, A] = keys[i - 1];
    const [t1, B, own] = keys[i];
    if (frame < t1) {
      const k = (own ?? ease)((frame - t0) / (t1 - t0));
      const z = Math.exp(lerp(Math.log(A.z), Math.log(B.z), k));
      const p =
        Math.abs(A.z - B.z) < 0.02 * A.z
          ? k
          : (1 / z - 1 / A.z) / (1 / B.z - 1 / A.z);
      return { z, x: lerp(A.x, B.x, p), y: lerp(A.y, B.y, p) };
    }
  }
  return keys[keys.length - 1][1];
};
