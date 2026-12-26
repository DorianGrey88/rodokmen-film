/** Co mají společné výstupy kromě filmu (titulky, upoutávka, knížka): data, soukromí, okno prohlížeče. */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  chromium,
  konec,
  sestav,
  volno,
  ztisReact,
} from "./spolecne.mjs";

/** Načte JSON a chybu řekne česky. null = soubor není. */
export const nactiJson = <T>(rel: string): T | null => {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) return null;
  try {
    return JSON.parse(fs.readFileSync(f, "utf8")) as T;
  } catch (e) {
    return konec(
      `✖ ${rel} není platný JSON (${(e as Error).message}). Nejčastěji chybí nebo přebývá čárka nebo uvozovka.`,
    ) as never;
  }
};

/** Nový soubor s návrhem; existující nikdy nepřepíše. */
export const ulozNavrh = (rel: string, data: unknown) => {
  const f = path.join(ROOT, rel);
  if (fs.existsSync(f))
    konec(
      `✖ ${rel} už existuje, nepřepisuji ho. Chceš-li začít znovu, přejmenuj ho.`,
    );
  fs.writeFileSync(f, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`→ ${rel}`);
};

/**
 * Texty výstupu nejdou z scénáře, a tak by je kontrola soukromí neviděla. Uloží se proto do out/…/texty.txt,
 * odkud je `npm run soukromi` čte. Bez zelené se nic nevyrobí.
 */
export const overSoukromi = (slozka: string, texty: string[]) => {
  const f = path.join(ROOT, slozka, "texty.txt");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, `${texty.filter(Boolean).join("\n")}\n`);
  if (!fs.existsSync(path.join(ROOT, "film.config.json"))) {
    console.log("film.config.json chybí: ukázka, soukromí se nekontroluje.");
    return;
  }
  const k = spawnSync(
    process.execPath,
    [path.join(ROOT, "node_modules/tsx/dist/cli.mjs"), "scripts/soukromi.ts"],
    { cwd: ROOT, stdio: "inherit" },
  );
  if (k.status !== 0) {
    // zamítnutý text nesmí zůstat ležet: blokoval by i kontrolu filmu, který s ním nemá nic společného
    fs.rmSync(f, { force: true });
    konec(
      `✖ Nevyrobil jsem nic, kontrola soukromí neprošla. Oprav vypsaná místa (${slozka}/texty.txt = text tohoto výstupu) a spusť příkaz znovu.`,
    );
  }
};

/** Sestaví výstupy a otevře prohlížeč Remotionu. */
export const otevri = async () => {
  ztisReact();
  if (volno() < 3)
    konec(`Na disku zbývá jen ${volno().toFixed(1)} GB, uvolni aspoň 3 GB.`);
  const R = await import("@remotion/renderer");
  const serveUrl = await sestav(
    path.join(ROOT, "src/vystupy/index.tsx"),
    "vystupy",
  );
  const chyby = new Set<string>();
  const browser = await R.openBrowser("chrome", {
    chromiumOptions: chromium as { gl?: "angle" },
    logLevel: "error",
  });
  const base = {
    serveUrl,
    logLevel: "error" as const,
    chromiumOptions: chromium as { gl?: "angle" },
    timeoutInMilliseconds: 120000,
    puppeteerInstance: browser,
    onBrowserLog: (l: { type: string; text: string }) => {
      if (l.type === "error") chyby.add(l.text.slice(0, 300));
    },
  };
  return {
    R,
    base,
    zavri: async () => {
      await browser.close({ silent: true });
      if (chyby.size)
        console.log(`CHYBY V KONZOLI:\n${[...chyby].slice(0, 5).join("\n")}`);
    },
  };
};
