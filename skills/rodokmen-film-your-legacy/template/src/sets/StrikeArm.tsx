/**
 * Předloktí s kladivem pro detail. Na rozdíl od forgeSmith se napřahuje krátce, jen těsně před ránou,
 * a po ní z obrazu odjede, takže mezi vzdálenými ranami nevisí ve vzduchu.
 *   const hits = udery(scene).map((u) => a.after(u.at, u.offsetSeconds));   // seřazené podle času
 *   const { x, y } = strikeAim(frame, hits, spots, press);                  // kam která rána míří
 *   <StrikeArm x={x} y={y} lift={strikeLift(frame, hits, [], press)} />     // lift 0 = dopad, 1 = mimo obraz
 * Co se pod kladivem mění, měň ve snímcích hits[i] až hits[i] + press[i], nikdy jindy.
 * Je to pravá ruka kováře, který stojí vlevo: vidíme její hřbet, palec a ukazovák jsou blíž k hlavě kladiva.
 */
import React from "react";
import { HAND_TONES, type HandSkin } from "../components/cinema/Hands";
import { SmithHammer } from "../components/cinema/Props";
import { clamp01, lerp, smooth, type Pt } from "../lib/camera";
import { JointedArm } from "./ArmSet";

/** pěst přes klouby má mít asi sedminu délky kovadliny i s rohem */
const S = 0.62;
/** ruka drží násadu o tolik blíž k hlavě */
const HOLD = -40;
const REACH = { x: (349 + HOLD) * S, y: 128 * S };

/** rány blíž než tolik snímků na sebe navážou */
const NEAR = 45;

/** Nápřah nejvýš 0,6 s; blízké rány na sebe navážou bez odjezdu z obrazu. */
export const strikeLift = (
  frame: number,
  hits: number[],
  /** jak vysoko se která rána napřahuje 0–1; ťuknutí v detailu málo, ať kladivo zůstane v obraze */
  tops: number[] = [],
  /** kolik snímků čelo po dopadu tlačí na železo, než se odrazí */
  press: number[] = [],
) => {
  const next = hits.findIndex((h) => h > frame);
  const to = next < 0 ? undefined : hits[next];
  const last = next < 0 ? hits.length - 1 : next - 1;
  const from = last < 0 ? undefined : hits[last] + (press[last] ?? 1);
  if (last >= 0 && frame <= from!) return 0;
  const linked = to !== undefined && from !== undefined && to - from < NEAR;
  const top = tops[next] ?? (linked ? 0.42 : 0.5);
  const down = (t: number) => {
    // posledních 6 snímků: kladivo padá a zrychluje
    const d = to! - t;
    if (d <= 6) return top * (1 - (1 - d / 6) ** 2);
    const start = linked ? from! : to! - 18;
    return lerp(linked ? 0 : 1, top, smooth(start, to! - 6, t));
  };
  if (linked) return down(frame);
  const before = to !== undefined && to - frame <= 18 ? down(frame) : 1;
  const after = from === undefined ? 1 : smooth(from, from + 20, frame);
  return Math.min(before, after);
};

/**
 * Kde je čelo kladiva: při ráně jede s tím, co tlačí (z `y` do `to`), k blízké další ráně se přesune plynule,
 * ke vzdálené až mimo obraz. spots = místo dopadu každé rány, press jako ve strikeLift.
 */
export const strikeAim = (
  frame: number,
  hits: number[],
  spots: (Pt & { to?: number })[],
  press: number[] = [],
): Pt => {
  const next = hits.findIndex((h) => h > frame);
  const last = next < 0 ? hits.length - 1 : next - 1;
  if (last < 0) return { x: spots[0].x, y: spots[0].y };
  const s = spots[last];
  const p = press[last] ?? 1;
  const end = s.to ?? s.y;
  const from = hits[last] + p;
  if (frame <= from)
    return { x: s.x, y: lerp(s.y, end, clamp01((frame - hits[last]) / p)) };
  if (next < 0) return { x: s.x, y: end };
  const q =
    hits[next] - from < NEAR
      ? smooth(from, hits[next] - 4, frame)
      : Number(frame > from + 20);
  return { x: lerp(s.x, spots[next].x, q), y: lerp(end, spots[next].y, q) };
};

export const StrikeArm: React.FC<{
  x: number;
  y: number;
  lift: number;
  /** světlo žhavého železa zdola 0–1 */
  glow?: number;
  tone?: HandSkin;
  /** rukáv vyhrnutý nad loktem */
  colors?: { body: string; lit: string; cuff: string };
  rim?: string;
}> = ({
  x,
  y,
  lift,
  glow = 0.8,
  tone = HAND_TONES.prace,
  colors = { body: "#4b3324", lit: "#b98058", cuff: "#c9935f" },
  rim = "#ff9a4a",
}) => {
  if (lift >= 1) return null;
  const l = clamp01(lift);
  // loket vede, hlava kladiva se zpožďuje: v pádu dožene předloktí až těsně před dopadem
  const tilt = -40 * Math.min(1, l / 0.5) ** 0.62;
  const c = Math.cos((tilt * Math.PI) / 180);
  const s = Math.sin((tilt * Math.PI) / 180);
  // čelo kladiva se vrací po oblouku, ruka jen část cesty
  const face = { x: x - 90 * l ** 1.3, y: y - 400 * l - 170 * l * l };
  const g = {
    x: face.x - (REACH.x * c - REACH.y * s),
    y: face.y - (REACH.x * s + REACH.y * c),
  };
  // předloktí se otáčí méně než kladivo, zbytek udělá zápěstí
  const fore = ((26 + 0.35 * tilt) * Math.PI) / 180;
  const elbow = {
    x: g.x - 320 * Math.cos(fore),
    y: g.y - 320 * Math.sin(fore),
  };
  const hammer = (
    <g transform="scale(-1 1)">
      <SmithHammer x={-HOLD} glow={glow} />
    </g>
  );
  return (
    <JointedArm
      pose="hammer"
      t={1 - 0.8 * smooth(0, 0.35, l)}
      x={g.x}
      y={g.y}
      scale={S}
      rotate={tilt}
      tone={tone}
      bare
      shoulder={{ x: elbow.x - 260, y: elbow.y - 30 }}
      elbow={elbow}
      r={[74, 61]}
      colors={colors}
      rim={rim}
      light={30}
      glow={0.85}
    >
      {hammer}
    </JointedArm>
  );
};
