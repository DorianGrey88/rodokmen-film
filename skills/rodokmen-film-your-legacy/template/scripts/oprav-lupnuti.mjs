/**
 * Remotion občas pokazí poslední zvukový vzorek ve snímku a je z toho lupnutí. Tohle ho najde a dopočítá ze sousedů.
 *   npm run lupnuti -- zvuk.wav [opraveny.wav]     (bez druhého souboru jen hledá)
 * `npm run film` to dělá sám.
 */
import { pathToFileURL } from "node:url";
import { nactiWav, ulozWav } from "./wav.mjs";

/** Najde a rovnou opraví vzorky na hranicích snímků; vrátí počty. Jiná podezřelá místa jen spočítá. */
export const opravLupnuti = (wav, fps) => {
  const { vzorky: s, kanaly: ch, hz, snimku: N } = wav;
  const krok = hz / fps;
  const at = (i, k, c) => s[(i + k) * ch + c];
  const odhad = (i, c) =>
    (-at(i, -2, c) + 4 * at(i, -1, c) + 4 * at(i, 1, c) - at(i, 2, c)) / 6;
  const odchylka = (i, c) => Math.abs(at(i, 0, c) - odhad(i, c));
  const naHranici = new Set();
  for (let k = 1; k * krok <= N; k++) naHranici.add(Math.round(k * krok) - 1);
  const opravit = [];
  let jinde = 0;
  for (let i = 8; i < N - 8; i++) {
    const hrana = naHranici.has(i);
    for (let c = 0; c < ch; c++) {
      const e = odchylka(i, c);
      if (e < (hrana ? 50 : 250)) continue;
      let okoli = 0;
      for (let k = -7; k <= 7; k++)
        if (Math.abs(k) > 2) okoli = Math.max(okoli, odchylka(i + k, c));
      if (hrana ? e > 2.5 * okoli + 20 : e > 4 * okoli + 100) {
        if (hrana) opravit.push(i);
        else jinde++;
        break;
      }
    }
  }
  for (const i of opravit)
    for (let c = 0; c < ch; c++)
      s[i * ch + c] = Math.max(
        -32768,
        Math.min(32767, Math.round(odhad(i, c))),
      );
  return { opraveno: opravit.map((i) => i / hz), jinde };
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { konec, scenar } = await import("./spolecne.mjs");
  const [vstup, vystup] = process.argv.slice(2);
  if (!vstup) konec("Použití: npm run lupnuti -- zvuk.wav [opraveny.wav]");
  const wav = nactiWav(vstup);
  const r = opravLupnuti(wav, scenar().fps);
  console.log(
    `Lupnutí na hranicích snímků: ${r.opraveno.length}${
      r.opraveno.length
        ? ` (${r.opraveno
            .slice(0, 10)
            .map((t) => `${t.toFixed(3)} s`)
            .join(", ")})`
        : ""
    }; podezřelé jinde: ${r.jinde} (bývá to jen ostrý ruch)`,
  );
  if (vystup) {
    ulozWav(wav, vystup);
    console.log(`Uloženo: ${vystup}`);
  }
}
