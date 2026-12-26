/**
 * Vzorová scéna „Kovárna“: detail kovadliny → celek s kovářem → police a okno, za kterým svítá.
 * Ukazuje obvyklou stavbu scény: kotvy → kamera → kulisa se sloty → světlo a zrno → titulky → zvuk.
 * Údery kladiva se zadávají v props.udery ve vteřinách od kotvy; stejný seznam čte i zvuk (`"podle": "udery"`), takže je každý úder slyšet.
 */
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NameCaptions } from "../components/NameCaptions";
import { SceneAudio } from "../components/SceneAudio";
import {
  CanvasTexture,
  DustMotes,
  FilmGrain,
  Grade,
} from "../components/cinema/Atmosphere";
import { PEOPLE } from "../components/cinema/Portraits";
import { Candle } from "../components/cinema/Props";
import { makeAnchors } from "../lib/anchors";
import { camAt, camStyle, clamp, smooth } from "../lib/camera";
import { getScene } from "../lib/data";
import { udery } from "../lib/sfx";
import { FORGE, ForgeSet, RisingSparks } from "../sets/ForgeSet";
import { forgeSmith, strikeFlash } from "../sets/ForgeSmith";
import type { SceneProps } from "./types";

export const KovarnaScene: React.FC<SceneProps> = ({
  sceneId,
  durationInFrames,
  standalone,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = getScene(sceneId);
  const a = makeAnchors(scene, durationInFrames, fps);
  const s = (sec: number) => Math.round(sec * fps);

  const hits = udery(scene)
    .map((u) => a.after(u.at, u.offsetSeconds))
    .sort((x, y) => x - y);
  const tRest = a.at("odlozi");
  const tDawn = a.at("svita");
  const rest = interpolate(frame, [tRest, tRest + s(3)], [0, 1], clamp);
  const day = smooth(tDawn - s(2), tDawn + s(4), frame);

  const cam = camAt(
    [
      { t: 0, x: 1400, y: 690, z: 1.9 },
      { t: a.at("kovar") - s(1), x: 1370, y: 680, z: 1.76 },
      { t: a.at("kovar") + s(3), x: 1130, y: 590, z: 1.12 },
      { t: tRest, x: 1080, y: 575, z: 1.18 },
      { t: tRest + s(2.9), x: 1130, y: 585, z: 1.16 },
      { t: tDawn + s(1), x: 2780, y: 470, z: 1.22 },
      { t: durationInFrames, x: 2900, y: 430, z: 1.32 },
    ],
    frame,
  );
  const smith = forgeSmith({
    frame,
    hits,
    rest,
    // v úvodním detailu menší rozmach, ať kladivo nezmizí z obrazu
    swing:
      0.5 + 0.5 * smooth(a.at("kovar") - s(1), a.at("kovar") + s(3), frame),
    person: { ...PEOPLE.kovar1780, seed: "kovar" },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#140d09", overflow: "hidden" }}>
      <AbsoluteFill style={camStyle(cam)}>
        <ForgeSet
          frame={frame}
          cam={cam}
          fire={1 - 0.45 * smooth(tRest, tDawn, frame)}
          flash={strikeFlash(frame, hits, fps)}
          iron={1 - 0.85 * smooth(tRest, tRest + s(4), frame)}
          day={day}
          {...smith}
          onShelf={
            // svíčka, u které začínal za tmy; hoří dál, není nikdo, kdo by ji sfoukl
            <Candle
              x={FORGE.shelf.x - 40}
              y={FORGE.shelf.y}
              scale={0.7}
              length={120}
              lit={1}
            />
          }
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
        area={[0, 0, 1920, 1080]}
        count={50}
        opacity={0.35 + 0.4 * day}
      />
      <Grade tint="#f3dcb4" lift="rgba(20,15,10,0.05)" strength={0.8} />
      <CanvasTexture opacity={0.3} />
      <NameCaptions scene={scene} anchors={a} />
      <FilmGrain opacity={0.11} vignette={0.55} />
      <SceneAudio scene={scene} anchors={a} music={standalone} />
    </AbsoluteFill>
  );
};
