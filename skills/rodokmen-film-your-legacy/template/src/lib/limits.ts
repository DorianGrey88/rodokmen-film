/** Limity filmu na jednom místě: data/limity.json. Ticha a švy se násobí podle tempa z rozhovoru (1 klidné – 5 svižné). */
import raw from "../../data/limity.json";

const k = (raw.podleTempa as Record<string, number>)[String(raw.tempo)] ?? 1;

export const limits = {
  ...raw,
  ticho: {
    ...raw.ticho,
    bezPopisuS: raw.ticho.bezPopisuS * k,
    maxS: raw.ticho.maxS * k,
    dlouheS: raw.ticho.dlouheS * k,
    slovoSlovoPresSevS: raw.ticho.slovoSlovoPresSevS * k,
  },
};
