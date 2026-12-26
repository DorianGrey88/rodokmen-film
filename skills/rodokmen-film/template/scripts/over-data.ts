/**
 * Ověří, že datové soubory filmu existují a dají se přečíst. Importuje se jako PRVNÍ, protože ostatní moduly je načítají hned při startu
 * a chyba by byla jen anglický výpis Node.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RADA: Record<string, string> = {
  "data/script.json":
    "Je to scénář filmu. Vrať ho ze zálohy; vzor je ve skillu v template/data/script.json.",
  "data/video-data.json": "Vytvoří ho npm run export.",
  "data/voice.json":
    'Bez hlasu stačí soubor s obsahem {"scenes": {}}, jinak ho vytvoří nástroj na hlas.',
  "data/limity.json": "Vrátí ho aktualizace projektu ze skillu.",
};
for (const [soubor, rada] of Object.entries(RADA)) {
  const cesta = path.join(KOREN, soubor);
  let potiz = "";
  if (!fs.existsSync(cesta)) potiz = "chybí";
  else
    try {
      JSON.parse(fs.readFileSync(cesta, "utf8"));
    } catch (e) {
      potiz = `není platný JSON (${(e as Error).message}). Nejčastěji chybí nebo přebývá čárka nebo uvozovka`;
    }
  if (potiz) {
    console.error(`✖ Soubor ${soubor} ${potiz}. ${rada}`);
    process.exit(1);
  }
}
