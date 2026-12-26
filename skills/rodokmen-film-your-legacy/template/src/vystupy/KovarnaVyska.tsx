/**
 * Kovárna na výšku: stejná kulisa, kovář i údery jako ve filmu, jiná kamera. Vzor pro scénu, kterou nechceš měnit.
 * Kamera přichází z upoutávky (data/upoutavka.json). Dobré záběry: kovadlina { x: 1420, y: 700, z: 1.9 }, kovář { x: 760, y: 560, z: 1.8 }.
 */
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CanvasTexture,
  DustMotes,
  FilmGrain,
  Grade,
} from "../components/cinema/Atmosphere";
import { PEOPLE } from "../components/cinema/Portraits";
import { makeAnchors } from "../lib/anchors";
import { clamp, smooth } from "../lib/camera";
import { getScene } from "../lib/data";
import { udery } from "../lib/sfx";
import type { SceneProps } from "../scenes/types";
import { FORGE, ForgeSet, RisingSparks } from "../sets/ForgeSet";
import { forgeSmith, strikeFlash } from "../sets/ForgeSmith";
import { usePlatno } from "./platno";

export const KovarnaVyska: React.FC<SceneProps> = ({
  sceneId,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const platno = usePlatno();
  const scene = getScene(sceneId);
  const a = makeAnchors(scene, durationInFrames, fps);
  const hits = udery(scene)
    .map((u) => a.after(u.at, u.offsetSeconds))
    .sort((x, y) => x - y);
  const tRest = a.at("odlozi");
  const tDawn = a.at("svita");
  const day = smooth(tDawn - 2 * fps, tDawn + 4 * fps, frame);
  const cam = platno.kamera({ x: 1420, y: 700, z: 1.9 });
  const smith = forgeSmith({
    frame,
    hits,
    rest: interpolate(frame, [tRest, tRest + 3 * fps], [0, 1], clamp),
    swing: 0.7,
    person: { ...PEOPLE.kovar1780, seed: "kovar" },
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#140d09", overflow: "hidden" }}>
      <AbsoluteFill style={platno.camStyle(cam)}>
        <ForgeSet
          frame={frame}
          cam={cam}
          fire={1 - 0.45 * smooth(tRest, tDawn, frame)}
          flash={strikeFlash(frame, hits, fps)}
          iron={1 - 0.85 * smooth(tRest, tRest + 4 * fps, frame)}
          day={day}
          {...smith}
          over={
            <RisingSparks
              frame={frame}
              from={-120}
              amount={0.7 * (1 - day)}
              x={FORGE.hearth.x + 60}
              y={FORGE.hearth.y}
              spread={360}
              count={26}
            />
          }
        />
      </AbsoluteFill>
      <DustMotes
        area={[0, 0, platno.w, platno.h]}
        count={40}
        opacity={0.35 + 0.4 * day}
      />
      <Grade tint="#f3dcb4" lift="rgba(20,15,10,0.05)" strength={0.8} />
      <CanvasTexture opacity={0.3} />
      <FilmGrain opacity={0.11} vignette={0.55} />
    </AbsoluteFill>
  );
};
