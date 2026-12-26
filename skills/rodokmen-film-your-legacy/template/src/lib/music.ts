/**
 * Návaznost hudby přes švy scén: úsek s `continues: true` začne ve skladbě přesně tam, kde ji předchozí scéna opustila.
 * Díky tomu jde kteroukoli scénu zkrátit nebo doplnit a nic dalšího se ručně nepřepočítává.
 */
import { makeAnchors } from "./anchors";
import { script, type Scene } from "./data";
import { sceneSeconds } from "./voice";

type Segment = NonNullable<Scene["music"]>[number];

/** Rozsah úseku ve snímcích scény. */
export const musicRange = (scene: Scene, m: Segment) => {
  const { fps } = script;
  const total = Math.round(sceneSeconds(scene.id) * fps);
  const a = makeAnchors(scene, total, fps);
  const from = Math.max(
    0,
    a.at(m.from) + Math.round((m.fromOffsetSeconds ?? 0) * fps),
  );
  const to = Math.min(
    total,
    a.at(m.to) + Math.round((m.toOffsetSeconds ?? 0) * fps),
  );
  return { from, to };
};

/** Odkud ve skladbě úsek začíná (s). */
export const musicStart = (sceneId: string, index: number): number => {
  const i = script.scenes.findIndex((s) => s.id === sceneId);
  const m = script.scenes[i].music![index];
  if (!m.continues) return m.startSeconds ?? 0;
  for (let j = i; j >= 0; j--) {
    const list = script.scenes[j].music ?? [];
    for (let k = (j === i ? index : list.length) - 1; k >= 0; k--) {
      if (list[k].file !== m.file) continue;
      const r = musicRange(script.scenes[j], list[k]);
      return musicStart(script.scenes[j].id, k) + (r.to - r.from) / script.fps;
    }
  }
  return m.startSeconds ?? 0;
};
