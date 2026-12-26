/**
 * Seznam hotových scén: klíč = pole `component` v data/script.json, soubor se jmenuje stejně jako komponenta.
 * Co tu není, ukáže se jako animatik (Placeholder). Novou scénu sem přidej, až když jde přeložit.
 */
import type React from "react";
import { KovarnaScene } from "./KovarnaScene";
import type { SceneProps } from "./types";

export const registr: Record<string, React.FC<SceneProps>> = {
  KovarnaScene,
};
