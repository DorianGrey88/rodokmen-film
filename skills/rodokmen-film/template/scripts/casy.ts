/**
 * Kdy ve scéně zazní které slovo a kdy nastanou kotvy. Bez renderu, jen text.
 * Scéna bez hlasu má časy slov jen odhadnuté z kotev (stejně je používají titulky); po namluvení se změní.
 * U vlastní nahrávky (hlas:nahravka) jsou časy uvnitř vět také odhad.
 *   npm run casy -- 1          (číslo, začátek id, celé id; bez parametru celý film)
 */
import "./over-data";
import { makeAnchors } from "../src/lib/anchors";
import { script } from "../src/lib/data";
import { narrationWords } from "../src/lib/narration";
import { sceneSeconds, voiceFor } from "../src/lib/voice";

const chci = process.argv[2];
const cislo =
  chci && /^\d+$/.test(chci) ? `scene-${chci.padStart(2, "0")}` : chci;
const sceny = script.scenes.filter((s) => !cislo || s.id.startsWith(cislo));
if (!sceny.length) {
  console.error(
    `Scénu „${chci}“ neznám. Jsou tu: ${script.scenes.map((s) => s.id).join(", ")}`,
  );
  process.exit(1);
}
const { fps } = script;
for (const s of sceny) {
  const frames = Math.round(sceneSeconds(s.id) * fps);
  const a = makeAnchors(s, frames, fps);
  const { odhad, words } = narrationWords(s, a);
  console.log(
    `\n${s.id} · ${(frames / fps).toFixed(1)} s = ${frames} snímků · ${!words.length ? "beze slov" : odhad ? "BEZ HLASU, časy slov jsou odhad" : voiceFor(s.id)?.odhad ? "s hlasem, ČASY SLOV JSOU ODHAD, přesnější jen na začátku vět" : "s hlasem"}`,
  );
  let line = "";
  words.forEach((w, i) => {
    if (i % 8 === 0) line += `\n[${w.start.toFixed(1)}] `;
    line += `${w.word} `;
    const gap = (words[i + 1]?.start ?? w.end) - w.end;
    if (gap > 0.7) line += `(ticho ${gap.toFixed(1)}) `;
  });
  if (line) console.log(line.trim());
  console.log(
    `kotvy: ${s.anchors
      .map((k) => ({ k, f: a.at(k.name) }))
      .sort((x, y) => x.f - y.f)
      .map(
        ({ k, f }) =>
          `${k.name} ${(f / fps).toFixed(1)} s (${f})${k.word ? ` „${k.word}“` : ""}`,
      )
      .join(" · ")}`,
  );
}
