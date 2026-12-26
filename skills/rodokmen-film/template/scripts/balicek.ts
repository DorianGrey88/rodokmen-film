/**
 * Balíček pro porotu a kontrolu celku: z hotového videa udělá archy snímků, švy, text s časy a měření.
 * Všichni porotci dostanou totéž a nikdo si nemusí krájet video sám.
 *
 *   npm run balicek                                   out/film/film.mp4 → out/porota/verze-<datum>/
 *   npm run balicek -- out/film/film.mp4 --verze 2    vlastní označení verze
 *   další volby: --every 2 (snímek po kolika vteřinách), --cols 6
 *
 * V balíčku schválně není zadání, záměr ani důvody tich: porota je nemá znát (reference/porota.md).
 */
import "./over-data";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { makeAnchors } from "../src/lib/anchors";
import { script } from "../src/lib/data";
import { limits } from "../src/lib/limits";
import { narrationLines, narrationWords } from "../src/lib/narration";
import { sceneSeconds } from "../src/lib/voice";
import { pocet } from "./cestina";
import { ROOT, cas, ffmpegProud, konec, volby } from "./spolecne.mjs";

const W = 480;
const H = 270;
const B = W * H * 3;
const RADKU = 8;
/** snímky kolem švu; −1 = poslední snímek scény, 0 = první snímek další */
const KOLEM = [-30, -15, -5, -1, 0, 5, 15, 30];

const hlavni = async () => {
  const v = volby({ every: [0.1, 600], cols: [1, 20], verze: "text" });
  const video = v.pole[0] ?? "out/film/film.mp4";
  if (!fs.existsSync(video))
    konec(`Video ${video} neexistuje. Nejdřív npm run film -- --scale 0.5`);
  const { fps } = script;
  // místní čas, stejně jako zálohy z npm run uloz
  const zmena = fs.statSync(video).mtime;
  const d2 = (n: number) => String(n).padStart(2, "0");
  const kdy = `${zmena.getFullYear()}-${d2(zmena.getMonth() + 1)}-${d2(zmena.getDate())}-${d2(zmena.getHours())}${d2(zmena.getMinutes())}`;
  const verze = v.text("verze", kdy).replace(/[^\p{L}\p{N}._-]/gu, "-");
  const out = path.join(ROOT, "out/porota", `verze-${verze}`);
  fs.mkdirSync(out, { recursive: true });

  // začátky scén: skutečné z renderu, jinak podle scénáře
  const fSceny = path.join(path.dirname(video), "sceny.json");
  let od = 0;
  const podleScenare = script.scenes.map((s) => {
    const x = { id: s.id, od };
    od += Math.round(sceneSeconds(s.id) * fps) / fps;
    return x;
  });
  const sceny: { id: string; od: number }[] = fs.existsSync(fSceny)
    ? JSON.parse(fs.readFileSync(fSceny, "utf8"))
    : podleScenare;
  const start = sceny.map((s) => Math.round(s.od * fps));

  const po = Math.max(1, Math.round(v.cislo("every", 2) * fps));
  const chci = (i: number) =>
    i % po === 0 ||
    start.some((s, k) => {
      const dalsi = start[k + 1] ?? Math.round(od * fps);
      return (
        i === Math.floor((s + dalsi) / 2) || (k > 0 && KOLEM.includes(i - s))
      );
    });
  const snimky = new Map<number, Buffer>();
  const ted = Buffer.alloc(B);
  let plno = 0;
  let n = 0;
  await ffmpegProud(
    [
      "-i",
      video,
      "-an",
      "-vf",
      `scale=${W}:${H}:flags=area`,
      "-pix_fmt",
      "rgb24",
      "-c:v",
      "rawvideo",
      "-f",
      "image2pipe",
      "-",
    ],
    (d: Buffer) => {
      for (let p = 0; p < d.length; ) {
        const k = Math.min(B - plno, d.length - p);
        d.copy(ted, plno, p, p + k);
        plno += k;
        p += k;
        if (plno === B) {
          if (chci(n)) snimky.set(n, Buffer.from(ted));
          n++;
          plno = 0;
        }
      }
    },
  );
  if (!n) konec("Video se nepodařilo přečíst.");
  const potize: string[] = [];
  if (Math.abs(n / fps - od) > 0.5)
    potize.push(
      `Video má ${cas(n / fps)}, scénář ${cas(od)}. Video je starší než scénář, udělej ho znovu, nebo časy textu nebudou sedět.`,
    );

  type Pole = { snimek: number; popis: string };
  const arch = async (soubor: string, pole: Pole[], cols: number) => {
    const L = 24;
    const G = 4;
    const esc = (t: string) =>
      t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const vrstvy = pole.flatMap((p, i) => {
      const b = snimky.get(p.snimek);
      const left = G + (i % cols) * (W + G);
      const top = G + Math.floor(i / cols) * (H + L + G);
      const text = {
        input: Buffer.from(
          `<svg width="${W}" height="${L}"><text x="5" y="17" font-family="Arial, Helvetica, sans-serif" font-size="15" fill="#eee">${esc(p.popis)}</text></svg>`,
        ),
        left,
        top: top + H,
      };
      return b
        ? [
            {
              input: b,
              raw: { width: W, height: H, channels: 3 as const },
              left,
              top,
            },
            text,
          ]
        : [text];
    });
    await sharp({
      create: {
        width: G + cols * (W + G),
        height: G + Math.ceil(pole.length / cols) * (H + L + G),
        channels: 3,
        background: "#222",
      },
    })
      .composite(vrstvy)
      .jpeg({ quality: 85 })
      .toFile(path.join(out, soubor));
    soubory.push(soubor);
  };
  const soubory: string[] = [];
  const scenaV = (i: number) =>
    sceny[start.filter((s) => s <= i).length - 1]?.id ?? "";

  // 1. celý film po pár vteřinách
  const cols = Math.max(1, v.cislo("cols", 6));
  const rada = [...snimky.keys()]
    .filter((i) => i % po === 0)
    .sort((a, b) => a - b)
    .map((i) => ({ snimek: i, popis: `${cas(i / fps)} · ${scenaV(i)}` }));
  const strana = cols * RADKU;
  for (let i = 0; i < rada.length; i += strana)
    await arch(
      `film-${String(i / strana + 1).padStart(2, "0")}.jpg`,
      rada.slice(i, i + strana),
      cols,
    );
  // 2. jeden snímek z každé scény: styl, světlo, opakování
  await arch(
    "sceny.jpg",
    start.map((s, k) => {
      const i = Math.floor((s + (start[k + 1] ?? Math.round(od * fps))) / 2);
      return { snimek: i, popis: `${cas(i / fps)} · ${sceny[k].id}` };
    }),
    cols,
  );
  // 3. švy a rozdíl posledního a prvního snímku (stejná míra jako npm run skoky)
  const rozdil = (a?: Buffer, b?: Buffer) => {
    if (!a || !b) return null;
    const male = (x: Buffer) => {
      const o = new Float64Array(96 * 54 * 3);
      for (let y = 0; y < H; y++)
        for (let xx = 0; xx < W; xx++)
          for (let c = 0; c < 3; c++)
            o[(Math.floor(y / 5) * 96 + Math.floor(xx / 5)) * 3 + c] +=
              x[(y * W + xx) * 3 + c] / 25;
      return o;
    };
    const [p, q] = [male(a), male(b)];
    return p.reduce((s, x, i) => s + Math.abs(x - q[i]), 0) / p.length;
  };
  const svy = start.slice(1).map((s, k) => {
    const r = rozdil(snimky.get(s - 1), snimky.get(s));
    const znak = r !== null && r > limits.obraz.skokRozdil ? "!" : " ";
    return `${znak} ${cas(s / fps)} ${sceny[k].id} → ${sceny[k + 1].id}: poslední × první snímek ${r === null ? "nezměřeno" : r.toFixed(1)}`;
  });
  for (let i = 0; i < start.length - 1; i += RADKU)
    await arch(
      `svy-${String(i / RADKU + 1).padStart(2, "0")}.jpg`,
      start.slice(1 + i, 1 + i + RADKU).flatMap((s) =>
        KOLEM.map((d) => ({
          snimek: s + d,
          popis: `${cas(s / fps)} ${d < 0 ? "−" : "+"}${Math.abs(d)} sn.`,
        })),
      ),
      KOLEM.length,
    );

  // 4. text s časy filmu, ticha, hudební plán
  const text: string[] = [];
  const ticha: string[] = [];
  let hotovo = 0;
  let neco = false;
  script.scenes.forEach((s, k) => {
    const o = sceny.find((x) => x.id === s.id)?.od ?? podleScenare[k].od;
    const a = makeAnchors(s, Math.round(sceneSeconds(s.id) * fps), fps);
    const { odhad, words } = narrationWords(s, a);
    if (odhad && words.length) neco = true;
    text.push(
      `\n## ${s.title ?? s.id} (${s.id}, od ${cas(o)})${odhad && words.length ? " · bez hlasu, časy odhad" : ""}`,
    );
    for (const r of narrationLines(s, a))
      text.push(`[${cas(o + r.from)}] ${r.text}`);
    for (const w of words) {
      const g = o + w.start - hotovo;
      if (g > limits.ticho.bezPopisuS)
        ticha.push(`${cas(hotovo)}–${cas(o + w.start)} (${g.toFixed(1)} s)`);
      hotovo = o + w.end;
    }
  });
  const hudba = script.scenes.flatMap((s, k) => [
    ...(s.music ?? []).map(
      (m) => `${cas(podleScenare[k].od)} ${s.id}: hudba ${m.file}`,
    ),
    ...(s.audio?.ambience ?? []).map(
      (m) =>
        `${cas(podleScenare[k].od)} ${s.id}: prostor „${m.sound}“${script.sounds[m.sound]?.file ? "" : " (nahrávka zatím chybí)"}`,
    ),
  ]);
  const spust = (skript: string) => {
    const r = spawnSync(process.execPath, [`scripts/${skript}`, video], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return `${r.stdout}${r.stderr}`.trim();
  };
  const seznam = (r: string[]) => (r.length ? r.join("\n") : "žádné");
  fs.writeFileSync(
    path.join(out, "balicek.md"),
    `# Podklady k posouzení

Délka ${cas(n / fps)}, ${pocet(sceny.length, "scéna", "scény", "scén")}. Snímky po ${(po / fps).toLocaleString("cs")} s: z nich nejde soudit pohyb.
Zvuk nikdo neposlouchal, jsou tu jen čísla a plán.${neco ? " Scény bez hlasu mají časy slov odhadnuté." : ""}
${potize.map((p) => `\n! ${p}\n`).join("")}
## Obrázky
${soubory.map((s) => `- ${s}`).join("\n")}

# Text s časy filmu
${text.join("\n")}

# Měření
## Ticho ve vyprávění nad ${limits.ticho.bezPopisuS.toLocaleString("cs")} s
${seznam(ticha)}

## Švy (nad ${limits.obraz.skokRozdil} prohlédni ve svy-*.jpg; záměrný střih je v pořádku)
${seznam(svy)}

## Hudba a prostor podle scénáře
${seznam(hudba)}

## npm run skoky
${spust("skoky.mjs")}

## npm run zvuk
${spust("mereni-zvuku.mjs")}
`,
  );
  for (const p of potize) console.log(`! ${p}`);
  console.log(
    `Balíček: ${pocet(soubory.length, "obrázek", "obrázky", "obrázků")} a balicek.md\n→ ${out}`,
  );
};
hlavni().catch((e) => konec(String(e?.message ?? e)));
