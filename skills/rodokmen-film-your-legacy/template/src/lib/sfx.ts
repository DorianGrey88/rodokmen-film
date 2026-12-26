/**
 * Zvuky, které se opakují podle obrazu. `props.udery` ve scénáři říká, kdy v obraze dopadne kladivo (razítko, cep…);
 * zvuk s `"podle": "udery"` zazní při každém z nich. Obraz i zvuk tak čtou jeden seznam a nemohou se rozejít.
 *
 *   "udery": [{ "at": "rany", "sekundy": [1, 2.3, { "s": 5, "hlasitost": 0.5, "zvuk": "kladivo-3" }] }]
 *   "sfx":   [{ "sound": "kladivo-1", "podle": "udery", "stridat": ["kladivo-1", "kladivo-2", "kladivo-3"] }]
 *
 * Nahrávky ze `stridat` jdou dokola a dvakrát za sebou stejná nezazní. Úder s vlastním `zvuk` má přednost, platí to jen
 * pro první takový řádek (druhý řádek s podle: "udery" je další vrstva, třeba ozvěna).
 */
import type { Scene, Sfx } from "./data";

export type Uder = {
  at: string;
  offsetSeconds: number;
  hlasitost: number;
  zvuk?: string;
  doznivaS?: number;
};

export const udery = (scene: Scene): Uder[] =>
  (scene.props.udery ?? []).flatMap((u) =>
    u.sekundy.map((x) => {
      const { s, hlasitost = 1, ...o } = typeof x === "number" ? { s: x } : x;
      return { at: u.at, offsetSeconds: s, hlasitost, ...o };
    }),
  );

const podleUderu = (x: Sfx, rany: Uder[], prvni: boolean) => {
  const kolo = x.stridat?.length ? x.stridat : [x.sound];
  let i = 0;
  let minuly = "";
  return rany.map((u) => {
    let sound = prvni ? u.zvuk : undefined;
    if (!sound) {
      if (kolo[i % kolo.length] === minuly) i++;
      sound = kolo[i++ % kolo.length];
    }
    minuly = sound;
    return {
      ...x,
      sound,
      at: u.at,
      offsetSeconds: u.offsetSeconds + (x.offsetSeconds ?? 0),
      volume: (x.volume ?? 1) * u.hlasitost,
      seconds: u.doznivaS ?? x.seconds,
    };
  });
};

/** Všechny zvuky scény, každý s vlastní kotvou. */
export const sceneSfx = (scene: Scene): (Sfx & { at: string })[] => {
  const rany = udery(scene);
  const sfx = scene.audio?.sfx ?? [];
  const prvni = sfx.find((x) => x.podle);
  return sfx.flatMap((x) =>
    x.podle
      ? podleUderu(x, rany, x === prvni)
      : x.at
        ? [{ ...x, at: x.at }]
        : [],
  );
};
