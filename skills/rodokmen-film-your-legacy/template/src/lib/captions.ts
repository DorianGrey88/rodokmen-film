/**
 * Kdy je vidět titulek se jménem a roh s letopočtem. Čistá funkce: počítá podle ní obraz (components/NameCaptions)
 * i `npm run check`, takže se nemohou rozejít.
 */
import type { Anchors } from "./anchors";
import type { Caption, Corner } from "./data";
import { limits } from "./limits";

export const captionTime = (c: Caption | Corner, a: Anchors) => {
  const { fps, durationInFrames } = a;
  const from = a.after(c.from, c.fromOffsetSeconds ?? 0);
  const to = Math.min(durationInFrames, a.after(c.to, c.toOffsetSeconds ?? 0));
  const fadeIn = (c.fadeSeconds ?? limits.titulek.nabehS) * fps;
  // u konce scény titulek nedobíhá: zmizí s ní
  const fadeOut =
    to >= durationInFrames ? 0 : (c.fadeSeconds ?? limits.titulek.dobehS) * fps;
  return {
    from,
    to,
    fadeIn,
    fadeOut,
    visibleSeconds: (to - from) / fps,
    fullSeconds: Math.max(0, to - from - fadeIn - fadeOut) / fps,
  };
};
