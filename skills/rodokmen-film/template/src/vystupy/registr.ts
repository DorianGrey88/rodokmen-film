/**
 * Scény, které umějí kreslit rovnou na výšku. Klíč je `component` ze scénáře.
 * Buď scéna sama používá usePlatno() (viz platno.tsx), pak sem patří ona, nebo má zvláštní verzi jako kovárna.
 * Co tu není, vezme upoutávka jako výřez hotového obrazu filmu. To je nouzové řešení: vejde se třetina šířky.
 */
import type React from "react";
import type { SceneProps } from "../scenes/types";
import { KovarnaVyska } from "./KovarnaVyska";

export const naVysku: Record<string, React.FC<SceneProps>> = {
  KovarnaScene: KovarnaVyska,
};
