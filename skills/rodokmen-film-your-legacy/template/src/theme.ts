import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadGaramond } from "@remotion/google-fonts/EBGaramond";
import { loadFont as loadPinyon } from "@remotion/google-fonts/PinyonScript";

// Česká diakritika: vždy latin + latin-ext a explicitní řezy.
const subsets = ["latin", "latin-ext"] as const;
const heading = loadCormorant("normal", {
  weights: ["500", "600", "700"],
  subsets: [...subsets],
});
loadCormorant("italic", { weights: ["500", "600"], subsets: [...subsets] });
const body = loadGaramond("normal", {
  weights: ["400", "500"],
  subsets: [...subsets],
});
loadGaramond("italic", { weights: ["400", "500"], subsets: [...subsets] });
// rukopis (jméno vepsané perem)
const hand = loadPinyon("normal", { weights: ["400"], subsets: [...subsets] });

export const fonts = {
  heading: heading.fontFamily,
  body: body.fontFamily,
  hand: hand.fontFamily,
};

/** Teplá „archivní“ paleta: papír, sépie, inkoust. */
export const colors = {
  paper: "#efe4cc",
  paperDark: "#e2d2b0",
  ink: "#3b2a1a",
  inkSoft: "#6b5338",
  sepia: "#8a6a44",
  accent: "#9b3d23", // pečetní červeň
  water: "#b9bfae",
  // barva osoby mimo hlavní rody; barvy rodů dává lib/threads.ts
  noLine: "#6b5338",
};
