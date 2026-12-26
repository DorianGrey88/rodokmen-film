/**
 * Titulky s vyprávěním (scéna bez hlasu, nebo voice.captions = "on"). Čistá funkce: počítá podle ní obraz, `npm run casy`
 * i podklady pro porotu, takže všude platí stejné časy.
 */
import type { Anchors, WordTiming } from "./anchors";
import type { Scene } from "./data";
import { voiceFor, wordIndex } from "./voice";

/** Rozdělí text na věty (nedělí za zkratkami typu „sv.“ ani za čísly „28. října“). */
export const splitSentences = (text: string): string[] =>
  text
    .split(/(?<=[.!?…])\s+(?=[\p{Lu}„])/u)
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Slova s časy. S hlasem skutečné časy z nahrávky, bez hlasu ODHAD: slova se rozloží podle délky mezi kotvy, které mají `word`,
 * takže titulek přijde ve chvíli, kdy se v obraze děje to, o čem mluví.
 */
export const narrationWords = (
  scene: Scene,
  a: Anchors,
): { odhad: boolean; words: WordTiming[] } => {
  const voice = voiceFor(scene.id);
  if (voice) return { odhad: false, words: voice.words };
  const words = scene.narrationText
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => ({ word, start: 0, end: 0 }));
  if (!words.length) return { odhad: true, words };
  const total = a.durationInFrames / a.fps;
  const body: [number, number][] = [[0, Math.min(0.6, total / 10)]];
  scene.anchors
    .filter((k) => k.word)
    .map((k): [number, number] => [
      wordIndex(words, k.word!, k.n),
      a.at(k.name) / a.fps,
    ])
    .sort((x, y) => x[0] - y[0])
    .forEach(([i, t]) => {
      const last = body[body.length - 1];
      if (i > last[0] && t > last[1]) body.push([i, t]);
    });
  body.push([words.length, Math.max(total - 0.8, body[body.length - 1][1])]);
  body.slice(1).forEach(([i1, t1], k) => {
    const [i0, t0] = body[k];
    const vaha = words.slice(i0, i1).map((w) => w.word.length + 2);
    const soucet = vaha.reduce((x, y) => x + y, 0);
    // text se neroztahuje přes dlouhá místa bez řeči: nejvýš asi 100 slov za minutu
    const delka = Math.min(t1 - t0, 0.6 * (i1 - i0));
    let t = t0;
    vaha.forEach((v, j) => {
      const w = words[i0 + j];
      w.start = t;
      t += (delka * v) / soucet;
      w.end = t;
    });
  });
  return { odhad: true, words };
};

export type NarrationLine = { text: string; from: number; to: number };

/** Nejdelší titulek: dva řádky. */
const MAX = 96;

/** Titulky po větách, časy ve vteřinách scény. Kratičké věty se spojí, dlouhé se dělí za čárkou. */
export const narrationLines = (scene: Scene, a: Anchors): NarrationLine[] => {
  const { words } = narrationWords(scene, a);
  const kusy = splitSentences(scene.narrationText)
    .flatMap((v) => {
      if (v.length <= MAX) return [v];
      const out = [""];
      for (const c of v.split(/(?<=[,;:–])\s+/)) {
        const last = out[out.length - 1];
        if (last && last.length + c.length >= MAX) out.push(c);
        else out[out.length - 1] = last ? `${last} ${c}` : c;
      }
      return out;
    })
    .reduce<string[]>((out, v) => {
      const last = out[out.length - 1];
      if (last && last.length < 24 && last.length + v.length < MAX)
        out[out.length - 1] = `${last} ${v}`;
      else out.push(v);
      return out;
    }, []);
  let i = 0;
  const radky = kusy.map((text) => {
    const n = text.split(/\s+/).length;
    const first = words[Math.min(i, words.length - 1)];
    const last = words[Math.min(i + n, words.length) - 1];
    i += n;
    return { text, from: first.start, to: last.end };
  });
  const konec = a.durationInFrames / a.fps;
  // titulek počká na další větu, ale v tichu nezůstane viset
  return radky.map((r, k) => ({
    ...r,
    to: Math.min(r.to + 1.2, radky[k + 1]?.from ?? konec),
  }));
};
