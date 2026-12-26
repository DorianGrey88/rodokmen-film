/**
 * Míchání hudby a atmosféry pod hlasem. Čisté funkce bez Reactu: používá je SceneAudio i kontrola.
 *
 * - Hudba se zvedne jen ve skutečné pauze. Mezery do 2,2 s se slijí s řečí, delší ji otevřou tím víc, čím jsou delší
 *   (naplno od 4,5 s), takže mezi větami hlasitost neposkakuje.
 * - Řeč se bere z celého filmu, ne ze scény: pauza přes šev je jedna pauza a na švu nevznikne skok.
 */
import { interpolate } from "remotion";
import { makeAnchors } from "./anchors";
import { script, type Scene } from "./data";
import { musicRange } from "./music";
import { sceneSeconds, voiceFor } from "./voice";

type Music = NonNullable<Scene["music"]>[number];

/** Mezera, která ještě patří k řeči / od které se hudba otevře naplno (s). */
const GAP_MIN = 2.2;
const GAP_FULL = 4.5;
/** Ztišení skončí s prvním slovem, návrat začne po posledním (s). */
const DOWN = 1;
const UP = 2.2;
/** O kolik se hudba v pauze nejvýš zvedne nad svou hladinu pod hlasem (násobek; 2,5 = 8 dB). */
const MAX_RISE = 2.5;

/** Hladká S křivka 0 → 1 mezi časy a, b. */
const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / Math.max(1e-6, b - a)));
  return x * x * (3 - 2 * x);
};

/** Začátky scén ve filmu (s), zaokrouhlené na snímky jako v Root.tsx. */
const sceneStarts = new Map<string, number>();
let filmEnd = 0;
/** Pauzy ve vyprávění celého filmu: [konec řeči, začátek další, jak moc se hudba otevře 0–1]. */
let gapList: [number, number, number][] | null = null;

const gaps = () => {
  if (gapList) return gapList;
  const speech: [number, number][] = [];
  for (const s of script.scenes) {
    sceneStarts.set(s.id, filmEnd);
    for (const [a, b] of voiceFor(s.id)?.phrases ?? [])
      speech.push([filmEnd + a, filmEnd + b]);
    filmEnd += Math.round(sceneSeconds(s.id) * script.fps) / script.fps;
  }
  const edges = [-1e6, ...speech.flatMap(([a, b]) => [a, b]), 1e6];
  gapList = [];
  for (let i = 0; i < edges.length; i += 2) {
    const open = smooth(edges[i + 1] - edges[i], GAP_MIN, GAP_FULL);
    if (open > 0) gapList.push([edges[i], edges[i + 1], open]);
  }
  return gapList;
};

/** Hlasitost podle řeči: `low` pod hlasem, v dlouhé pauze 1, nejvýš ale o MAX_RISE víc než pod hlasem. t = sekundy scény. */
export const duckAt = (sceneId: string, low: number, t: number) => {
  const list = gaps();
  const film = (sceneStarts.get(sceneId) ?? 0) + t;
  const open = list.reduce(
    (acc, [a, b, o]) =>
      film <= a || film >= b
        ? acc
        : o * smooth(film, a, a + UP) * (1 - smooth(film, b - DOWN, b)),
    0,
  );
  return low * Math.min(MAX_RISE, 1 / low) ** open;
};

/** Náběh a doběh úseku; nulový = plná hlasitost až do kraje (zvuk pokračuje přes šev scén). */
export const fadeAt = (f: number, len: number, fin: number, fout: number) =>
  (fin > 0 ? smooth(f, 0, fin) : 1) *
  (fout > 0 ? 1 - smooth(f, len - fout, len) : 1);

/** Hladká křivka přes body v dB (monotónní kubika): mezi body nic nepřestřelí a ve stoupající řadě nikde neklesne. */
const curve = (points: [number, number][]) => {
  const x = points.map((p) => p[0]);
  const y = points.map((p) => 20 * Math.log10(Math.max(1e-4, p[1])));
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  const m = x.map((_, i) => {
    const l = d[i - 1] ?? d[i] ?? 0;
    const r = d[i] ?? l;
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  });
  return (t: number) => {
    const n = x.length - 1;
    if (t <= x[0]) return 10 ** (y[0] / 20);
    if (t >= x[n]) return 10 ** (y[n] / 20);
    const i = x.findIndex((v) => v > t) - 1;
    const h = x[i + 1] - x[i];
    const u = (t - x[i]) / h;
    const v =
      y[i] * (1 + 2 * u) * (1 - u) ** 2 +
      m[i] * h * u * (1 - u) ** 2 +
      y[i + 1] * u * u * (3 - 2 * u) +
      m[i + 1] * h * u * u * (u - 1);
    return 10 ** (v / 20);
  };
};

/** Úsek hudby ve scéně: rozsah ve snímcích a hlasitost pro snímek scény. */
export const musicMix = (scene: Scene, m: Music) => {
  const { fps } = script;
  const { from, to } = musicRange(scene, m);
  const total = Math.round(sceneSeconds(scene.id) * fps);
  const a = makeAnchors(scene, total, fps);
  const fin = Math.round((m.fadeInSeconds ?? 1.5) * fps);
  const fout = Math.round((m.fadeOutSeconds ?? 1.5) * fps);
  const hushes = (m.hush ?? []).map((h) => {
    const fade = (h.fade ?? 1.5) * fps;
    const start = a.at(h.from) + (h.fromOffsetSeconds ?? 0) * fps;
    const end = Math.max(
      start + fade + 1,
      a.at(h.to) + (h.toOffsetSeconds ?? 0) * fps,
    );
    return (f: number) =>
      interpolate(
        smooth(f, start, start + fade) * (1 - smooth(f, end, end + fade * 1.6)),
        [0, 1],
        [1, h.level],
      );
  });
  const level = m.level?.length
    ? curve(
        m.level.map((p): [number, number] => [
          a.at(p.at) + (p.offsetSeconds ?? 0) * fps,
          p.value,
        ]),
      )
    : () => 1;
  return {
    from,
    len: to - from,
    gain: (f: number) =>
      m.volume *
      fadeAt(f - from, to - from, fin, fout) *
      duckAt(scene.id, m.duck ?? 0.45, f / fps) *
      hushes.reduce((acc, h) => acc * h(f), 1) *
      level(f),
  };
};
