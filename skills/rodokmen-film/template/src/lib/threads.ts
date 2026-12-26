/**
 * Barvy rodů: každý rod z rodokmenu dostane svůj odstín podle pořadí v `videoData.lines` a drží si ho celý film.
 * `lineColor` = tlumený inkoust na papír a mapu, `threadColor` = světlejší odstín do tmy (nit, světlo, řeka).
 */
import { colors } from "../theme";
import { videoData } from "./data";

const INK = ["#9b3d23", "#2f5470", "#5b6b2a", "#7a4a6b", "#8a6a1f", "#3f6660"];
const GLOW = ["#e0784a", "#7fb0d0", "#c9c65a", "#cf94bb", "#f0b24a", "#8fc4b4"];

const pick = (
  palette: string[],
  line: string | null | undefined,
  none: string,
) => {
  const i = videoData.lines.findIndex((l) => l.id === line);
  return i < 0 ? none : palette[i % palette.length];
};

export const lineColor = (line: string | null | undefined) =>
  pick(INK, line, colors.noLine);
export const threadColor = (line: string | null | undefined) =>
  pick(GLOW, line, "#e8c480");
