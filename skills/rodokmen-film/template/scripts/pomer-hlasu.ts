/**
 * O kolik je hlas hlasitější než hudba pod ním, scénu po scéně: npm run pomer
 * Změří skutečné soubory a přičte hlasitost, kterou jim dává scénář (duck, hush, level). Bez renderu.
 */
import "./over-data";
import path from "node:path";
import { script } from "../src/lib/data";
import { limits } from "../src/lib/limits";
import { musicMix } from "../src/lib/mix";
import { musicStart } from "../src/lib/music";
import { voiceConfig, voiceFor } from "../src/lib/voice";
import { nactiZvuk, zmer } from "./mereni-zvuku.mjs";
import { ROOT } from "./spolecne.mjs";

const { fps } = script;
const db = (v: number) => 20 * Math.log10(Math.max(1e-6, v));
const hlasitost = (src: string, od?: number, delka?: number): number => {
  const cast = od === undefined ? [] : ["-ss", String(od), "-t", String(delka)];
  return zmer(nactiZvuk(path.join(ROOT, "public", src), ...cast)).lufs;
};

let mereno = 0;
let malo = 0;
for (const s of script.scenes) {
  const v = voiceFor(s.id);
  if (!v || !s.music?.length) continue;
  const hlas = hlasitost(v.src) + db(voiceConfig.volume ?? 1);
  s.music.forEach((m, i) => {
    const mix = musicMix(s, m);
    // snímky, ve kterých hraje hudba a zároveň se mluví
    const rec: number[] = [];
    for (let f = Math.max(0, mix.from); f < mix.from + mix.len; f += 5)
      if (v.phrases.some(([a, b]) => f / fps >= a && f / fps <= b)) rec.push(f);
    if (!rec.length || mix.len < fps) return;
    const zdroj = hlasitost(m.file, musicStart(s.id, i), mix.len / fps);
    if (zdroj === -Infinity) return;
    mereno++;
    const nejvic = Math.max(...rec.map((f) => mix.gain(f)));
    const rozdil = hlas - (zdroj + db(nejvic));
    const ok = rozdil >= limits.zvuk.hlasNadHudbouDb;
    if (!ok) malo++;
    console.log(
      `${ok ? " " : "!"} ${s.id}: hlas je nad hudbou ${m.file} nejméně o ${rozdil.toFixed(1)} dB${ok ? "" : ` (má být aspoň ${limits.zvuk.hlasNadHudbouDb}; sniž volume nebo duck)`}`,
    );
  });
}
console.log(
  mereno
    ? `Měřeno úseků: ${mereno}, málo odstupu: ${malo}`
    : "Není co měřit: chce to scénu s hlasem i hudbou.",
);
process.exit(malo ? 1 : 0);
