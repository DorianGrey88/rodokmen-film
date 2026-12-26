/** Kompozice: celý film (`film`) a každá scéna zvlášť pod svým id. Scény se zapisují do scenes/registr.ts, ne sem. */
import React from "react";
import { Composition, Series, type CalculateMetadataFunction } from "remotion";
import { getScene, script } from "./lib/data";
import { sceneSeconds } from "./lib/voice";
import { Placeholder } from "./scenes/Placeholder";
import { registr } from "./scenes/registr";
import type { SceneProps } from "./scenes/types";

const componentFor = (name: string) => registr[name] ?? Placeholder;

const framesOf = (sceneId: string) =>
  Math.round(sceneSeconds(getScene(sceneId).id) * script.fps);

/** Délka scény: z hlasu vypravěče (data/voice.json), jinak ze scénáře. */
const sceneMetadata: CalculateMetadataFunction<SceneProps> = ({ props }) => {
  const durationInFrames = framesOf(props.sceneId);
  return { durationInFrames, props: { ...props, durationInFrames } };
};

/** Scény za sebou bez prolínání: plynulý šev si kreslí samy (viz components/cinema/Seams.tsx). */
const Film: React.FC = () => (
  <Series>
    {script.scenes.map((s) => {
      const C = componentFor(s.component);
      const d = framesOf(s.id);
      return (
        <Series.Sequence key={s.id} durationInFrames={d} name={s.id}>
          <C sceneId={s.id} durationInFrames={d} />
        </Series.Sequence>
      );
    })}
  </Series>
);

export const RemotionRoot: React.FC = () => {
  const { fps, width, height } = script;
  const total = script.scenes.reduce((a, s) => a + framesOf(s.id), 0);
  return (
    <>
      <Composition
        id="film"
        component={Film}
        fps={fps}
        width={width}
        height={height}
        durationInFrames={Math.max(1, total)}
      />
      {script.scenes.map((s) => (
        <Composition
          key={s.id}
          id={s.id}
          component={componentFor(s.component)}
          fps={fps}
          width={width}
          height={height}
          durationInFrames={framesOf(s.id)}
          defaultProps={{
            sceneId: s.id,
            durationInFrames: framesOf(s.id),
            standalone: true,
          }}
          calculateMetadata={sceneMetadata}
        />
      ))}
    </>
  );
};
