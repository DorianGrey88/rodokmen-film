/** Společné věci pro nahled, film, skoky a měření zvuku: cesty, volby příkazu, balík Remotionu, ffmpeg. Windows i Mac. */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rozeberVolby } from "./volby.mjs";

export const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
/** dočasné soubory mimo src; složka je v .gitignore */
export const DOCASNE = path.join(ROOT, ".docasne");
// jinak si Remotion stáhne vlastní kopii prohlížeče do jiné složky
process.chdir(ROOT);

/** Volby příkazu; co je v `zname`, popisuje volby.mjs. Neznámá volba nebo číslo mimo meze skript ukončí. */
export const volby = (zname, argv = process.argv.slice(2)) => {
  const { chyba, pole, map } = rozeberVolby(zname, argv);
  if (chyba) konec(`✖ ${chyba}`);
  return {
    pole,
    ma: (n) => map.has(n),
    text: (n, d) => (map.has(n) ? String(map.get(n)) : d),
    cislo: (n, d) => (map.has(n) ? Number(map.get(n)) : d),
  };
};

export const konec = (zprava) => {
  console.error(zprava);
  process.exit(1);
};

export const scenar = () => {
  const f = path.join(ROOT, "data/script.json");
  if (!fs.existsSync(f))
    konec(
      "✖ Soubor data/script.json chybí. Je to scénář filmu. Vrať ho ze zálohy; vzor je ve skillu v template/data/script.json.",
    );
  try {
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch (e) {
    return konec(
      `✖ Soubor data/script.json není platný JSON (${e.message}). Nejčastěji chybí nebo přebývá čárka nebo uvozovka.`,
    );
  }
};

/** Scéna podle id, začátku id, nebo čísla („1“, „01“). */
export const najdiScenu = (script, co) => {
  const cislo = /^\d+$/.test(co) ? co.padStart(2, "0") : null;
  const s =
    script.scenes.find((x) => x.id === co) ??
    script.scenes.find((x) =>
      cislo ? x.id.startsWith(`scene-${cislo}`) : x.id.startsWith(co),
    );
  return (
    s ??
    konec(
      `Scénu „${co}“ neznám. Ve scénáři jsou: ${script.scenes.map((x) => x.id).join(", ")}`,
    )
  );
};

/** Volné místo na disku projektu v GB. */
export const volno = () => {
  const s = fs.statfsSync(ROOT);
  return (s.bavail * s.bsize) / 2 ** 30;
};

/** React v prohlížeči vypisuje reklamu na nástroje pro vývojáře; ta v záznamu jen překáží. */
export const ztisReact = () => {
  for (const o of [process.stdout, process.stderr]) {
    const w = o.write.bind(o);
    o.write = (s, ...a) =>
      /react-dom(-client)?\.|Download the React DevTools/.test(String(s))
        ? true
        : w(s, ...a);
  }
};

const zrusOdkaz = (l) => {
  const st = fs.lstatSync(l, { throwIfNoEntry: false });
  if (!st) return true;
  if (!st.isSymbolicLink()) return false;
  try {
    fs.unlinkSync(l);
  } catch {
    fs.rmdirSync(l);
  }
  return true;
};

/**
 * Smaže balík Remotionu. `public` je v něm odkaz na skutečnou složku projektu, proto se nejdřív zruší odkaz
 * a pak jen jednotlivé soubory. NIKDY nemazat rekurzivně.
 */
export const uklidBalik = (b) => {
  try {
    if (!fs.existsSync(b) || !zrusOdkaz(path.join(b, "public"))) return;
    for (const n of fs.readdirSync(b)) {
      const f = path.join(b, n);
      if (fs.lstatSync(f).isFile()) fs.unlinkSync(f);
    }
    fs.rmdirSync(b);
  } catch {
    // zbytek uklidí příští spuštění
  }
};

/** Sestaví film pro prohlížeč. Obrázky a zvuky se nekopírují, balík na ně jen odkáže. */
export const sestav = async (entry, jmeno) => {
  const { bundle } = await import("@remotion/bundler");
  const prazdna = path.join(DOCASNE, "prazdna");
  fs.mkdirSync(prazdna, { recursive: true });
  const outDir = path.join(DOCASNE, `balik-${jmeno}-${process.pid}`);
  process.on("exit", () => uklidBalik(outDir));
  const serveUrl = await bundle({
    entryPoint: entry,
    outDir,
    publicDir: prazdna,
    rspack: true,
    enableCaching: false,
    onProgress: () => {},
  });
  const pub = path.join(ROOT, "public");
  fs.mkdirSync(pub, { recursive: true });
  const cil = path.join(outDir, "public");
  if (fs.existsSync(cil)) fs.rmdirSync(cil);
  fs.symlinkSync(pub, cil, process.platform === "win32" ? "junction" : "dir");
  return serveUrl;
};

/** Vykreslování: na Windows přes ANGLE (grafická karta), jinde výchozí nastavení Remotionu. */
export const chromium = process.platform === "win32" ? { gl: "angle" } : {};

/** Uklidí i při přerušení (Ctrl+C). */
export const priKonci = (fn) => {
  process.on("exit", fn);
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
};

/** Nejvýš `max()` souběžných náhledů na celém počítači. Vrací funkci, která místo uvolní. */
export const pockejNaMisto = async (max) => {
  const slozka = path.join(os.tmpdir(), "rodokmen-film-your-legacy-zamky");
  fs.mkdirSync(slozka, { recursive: true });
  const zije = (p) => {
    try {
      process.kill(p, 0);
      return true;
    } catch (e) {
      return e.code === "EPERM";
    }
  };
  for (;;) {
    for (let i = 0; i < max(); i++) {
      const f = path.join(slozka, String(i));
      try {
        fs.writeFileSync(f, String(process.pid), { flag: "wx" });
        return () => {
          try {
            fs.unlinkSync(f);
          } catch {
            // už neexistuje
          }
        };
      } catch {
        try {
          const p = Number(fs.readFileSync(f, "utf8") || 0);
          if (p && !zije(p)) fs.unlinkSync(f);
        } catch {
          // zámek mezitím uvolnil někdo jiný
        }
      }
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
};

const CLI = path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");

/** ffmpeg přibalený k Remotionu (bez instalace). Je okleštěný: umí scale, volume, loudnorm, neumí fps, tile, drawtext. */
export const ffmpeg = (...args) => {
  const r = spawnSync(
    process.execPath,
    [CLI, "ffmpeg", "-y", "-loglevel", "error", ...args],
    { cwd: ROOT, encoding: "utf8", maxBuffer: 2 ** 28 },
  );
  if (r.status)
    throw new Error(`ffmpeg: ${(r.stderr || r.stdout).slice(-800)}`);
};

/** ffmpeg, který posílá data po kusech do `naData` (dekódování videa bez dočasných souborů). */
export const ffmpegProud = (args, naData) =>
  new Promise((ok, zle) => {
    const p = spawn(
      process.execPath,
      [CLI, "ffmpeg", "-loglevel", "error", ...args],
      {
        cwd: ROOT,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let chyba = "";
    p.stdout.on("data", naData);
    p.stderr.on("data", (d) => (chyba += d));
    p.on("error", zle);
    p.on("close", (k) =>
      k ? zle(new Error(`ffmpeg: ${chyba.slice(-800)}`)) : ok(),
    );
  });

/** Čas filmu jako m:ss,d */
export const cas = (s) =>
  `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0").replace(".", ",")}`;
