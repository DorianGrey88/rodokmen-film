/** Časy výstupů spočítané z filmu: používá je obraz i skripty, takže se nerozejdou. */
import { makeAnchors } from "../lib/anchors";
import { getScene, script } from "../lib/data";
import { sceneSfx } from "../lib/sfx";
import { voiceFor, wordIndex } from "../lib/voice";
import { casyUpoutavky, type Upoutavka, type Zaber } from "./plan";
import { snimku } from "./scenaBezTextu";

const { fps } = script;
export const jeScena = (id: string) => script.scenes.some((s) => s.id === id);

/** Začátek záběru ve scéně (s), null = neznámá scéna nebo kotva. */
export const odS = (z: Pick<Zaber, "scena" | "od">): number | null => {
  if (typeof z.od === "number") return z.od;
  if (!jeScena(z.scena)) return null;
  const s = getScene(z.scena);
  const { kotva, s: posun = 0 } = z.od;
  if (!s.anchors.some((k) => k.name === kotva)) return null;
  return makeAnchors(s, snimku(z.scena), fps).at(kotva) / fps + posun;
};

/** Kousky hlasu z filmu: co se řekne, odkud v nahrávce a kdy v upoutávce. */
export const usekyHlasu = (u: Upoutavka) =>
  (u.hlas ?? []).map((h) => {
    const v = jeScena(h.scena) ? voiceFor(h.scena) : null;
    if (!v) throw new Error(`Hlas: scéna ${h.scena} ve filmu nemá nahrávku.`);
    const i = wordIndex(v.words, h.od, h.odN);
    const j = wordIndex(v.words, h.do, h.doN);
    if (i < 0 || j < i)
      throw new Error(
        `Hlas: ve scéně ${h.scena} nejde najít úsek „${h.od}“ až „${h.do}“.`,
      );
    const slova = v.words.slice(i, j + 1);
    const start = slova[0].start;
    // řez veď tichem: před prvním a za posledním slovem kousek nech, ale ne do sousedního slova
    const pred = Math.min(0.06, start - (v.words[i - 1]?.end ?? 0));
    const po = Math.min(
      0.35,
      (v.words[j + 1]?.start ?? Infinity) - slova.at(-1)!.end - 0.02,
    );
    const od = start - Math.max(0, pred);
    const konec = slova.at(-1)!.end + Math.max(0.02, po);
    // úsek může jít přes pauzu, která ve filmu nahrávku dělí
    const kusy = v.segments
      .map((s) => ({ from: s.from, at: s.at, end: s.at + s.to - s.from }))
      .filter((s) => s.end > od && s.at < konec)
      .map((s) => {
        const a = Math.max(s.at, od);
        const b = Math.min(s.end, konec);
        return { v: h.v + a - od, delka: b - a, vSouboru: s.from + a - s.at };
      });
    return {
      src: v.src,
      kusy,
      slova: slova.map((w) => ({
        ...w,
        start: h.v + w.start - od,
        end: h.v + w.end - od,
      })),
      from: h.v,
      to: h.v + konec - od,
      text: slova.map((w) => w.word).join(" "),
    };
  });

/** Ruchy záběrů: co ve filmu zazní během záběru, zazní i tady. Dozvuk smí přejít přes střih, aby nebyl uťatý. */
export const ruchyUpoutavky = (u: Upoutavka) => {
  const { zabery, celkem } = casyUpoutavky(u);
  return zabery.flatMap((z, i) => {
    // pod závěrečnou kartou děj stojí: nová rána už nezazní, oheň hoří dál
    const deje = u.zabery[i].delka;
    const s = getScene(z.scena);
    const n = snimku(z.scena);
    const a = makeAnchors(s, n, fps);
    const od = odS(z) ?? 0;
    const zvuk = (id: string) => script.sounds[id];
    const atmosfera = (s.audio?.ambience ?? []).flatMap((x) => {
      const f = zvuk(x.sound);
      const x0 = a.at(x.from) / fps;
      const x1 = Math.min(n, a.at(x.to)) / fps;
      const from = Math.max(od, x0);
      const to = Math.min(od + z.delka, x1);
      if (!f?.file || to <= from) return [];
      return [
        {
          druh: "atmosfera" as const,
          id: x.sound,
          file: f.file,
          v: z.zacatek + from - od,
          delka: to - from,
          vSouboru: (x.startSeconds ?? 0) + from - x0,
          hlasitost: f.volume * f.gain * (x.volume ?? 1),
        },
      ];
    });
    const rany = sceneSfx(s).flatMap((x) => {
      const f = zvuk(x.sound);
      const t = a.after(x.at, x.offsetSeconds ?? 0) / fps;
      if (!f?.file || t < od || t >= od + deje) return [];
      const v = z.zacatek + t - od;
      const delka = x.to ? a.at(x.to) / fps - t : (x.seconds ?? 3);
      return [
        {
          druh: "rana" as const,
          id: x.sound,
          file: f.file,
          v,
          delka: Math.min(delka, celkem - v),
          vSouboru: x.startSeconds ?? 0,
          hlasitost: f.volume * f.gain * (x.volume ?? 1),
        },
      ];
    });
    return [...atmosfera, ...rany];
  });
};
