/**
 * Kotvy: animace se spouští od pojmenovaných kotev, ne od pevných vteřin.
 *
 * Kotva = atPercent × délka scény. Když má scéna platný hlas (data/voice.json, viz lib/voice.ts) a kotva má
 * `word`, vezme se začátek toho slova v nahrávce (`n` = kolikátý výskyt, jinak první). Komponenty se tím nemění.
 * Slovo, které v nahrávce není, spadne tiše na procenta – proto před renderem vždy `npm run check`.
 */
import type { Anchor, Scene } from "./data";
import { voiceFor, wordIndex } from "./voice";

/** Slovo a jeho čas v s; quiet = skutečné ticho za slovem, změřené v nahrávce. */
export type WordTiming = {
  word: string;
  start: number;
  end: number;
  quiet?: [number, number];
  /** u odhadnutých časů: tohle slovo někdo opravil podle poslechu */
  opraveno?: boolean;
};

export type Anchors = {
  /** Snímek (od začátku scény), kdy kotva nastane. */
  at: (name: string) => number;
  /** Snímek kotvy posunutý o `seconds` (může být záporné). */
  after: (name: string, seconds: number) => number;
  durationInFrames: number;
  fps: number;
};

const frameFromTimings = (
  anchor: Anchor,
  timings: WordTiming[] | undefined,
  fps: number,
): number | null => {
  if (!anchor.word || !timings?.length) return null;
  const i = wordIndex(timings, anchor.word, anchor.n);
  return i < 0 ? null : Math.round(timings[i].start * fps);
};

export const makeAnchors = (
  scene: Scene,
  durationInFrames: number,
  fps: number,
): Anchors => {
  const timings = voiceFor(scene.id)?.words;
  const at = (name: string) => {
    const a = scene.anchors.find((x) => x.name === name);
    if (!a)
      throw new Error(
        `Scéna ${scene.id} nemá kotvu „${name}“ (data/script.json)`,
      );
    return (
      frameFromTimings(a, timings, fps) ??
      Math.round((a.atPercent / 100) * durationInFrames)
    );
  };
  return {
    at,
    after: (name, seconds) => at(name) + Math.round(seconds * fps),
    durationInFrames,
    fps,
  };
};
