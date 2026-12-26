/** Nastavení pro `npm run dev` (Remotion Studio). Náhledy a render mají vlastní skripty a tenhle soubor nečtou. */
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
