/**
 * Zvuková vrstva scény podle `audio` ve scénáři: atmosféra (smyčka mezi kotvami) a efekty (od kotvy).
 * Hlasitost = volume (míra ve filmu) × gain (vyrovnání souboru); začátek i konec se plynule zesílí/zeslabí.
 * Zvuk bez souboru (`file: null`) se přeskočí.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, interpolate, staticFile } from "remotion";
import { script, type Scene } from "../lib/data";
import type { Anchors } from "../lib/anchors";
import { duckAt, fadeAt, musicMix } from "../lib/mix";
import { musicStart } from "../lib/music";
import { sceneSfx } from "../lib/sfx";
import { voiceConfig, voiceFor } from "../lib/voice";

const fadeVolume =
  (level: number, len: number, fadeIn: number, fadeOut: number) =>
  (f: number) =>
    level *
    interpolate(
      f,
      // nulové zeslabení = plná hlasitost až do kraje (navazující hudba přes šev scén)
      [
        fadeIn > 0 ? 0 : -1,
        Math.max(fadeIn > 0 ? 1 : 0, fadeIn),
        Math.max(fadeIn + 1, len - fadeOut),
        fadeOut > 0 ? len : len + 1,
      ],
      [0, 1, 1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );

export const SceneAudio: React.FC<{
  scene: Scene;
  anchors: Anchors;
  music?: boolean;
}> = ({ scene, anchors, music }) => {
  const { fps, durationInFrames } = anchors;
  const items: React.ReactNode[] = [];
  // vypravěč: kusy nahrávky mezi nádechy; hudbu a atmosféru pod ním tiší lib/mix.ts
  const voice = voiceFor(scene.id);
  voice?.segments.forEach((seg, i) => {
    const from = Math.round(seg.at * fps);
    const last = i === voice.segments.length - 1;
    items.push(
      <Sequence
        key={`voice${i}`}
        from={from}
        durationInFrames={
          last ? undefined : Math.max(1, Math.round((seg.to - seg.from) * fps))
        }
        name={`vypravěč ${i + 1}`}
        layout="none"
      >
        <Audio
          src={staticFile(voice.src)}
          trimBefore={Math.round(seg.from * fps)}
          volume={voiceConfig.volume ?? 1}
        />
      </Sequence>,
    );
  });
  const sound = (id: string) => {
    const s = script.sounds[id];
    if (!s)
      throw new Error(
        `Scéna ${scene.id}: neznámý zvuk „${id}“ (data/script.json → sounds)`,
      );
    return s.file ? s : null;
  };
  scene.audio?.ambience.forEach((a, i) => {
    const s = sound(a.sound);
    if (!s) return;
    const from = anchors.at(a.from);
    const len = Math.min(durationInFrames, anchors.at(a.to)) - from;
    if (len <= 0) return;
    items.push(
      <Sequence
        key={`a${i}`}
        from={from}
        durationInFrames={len}
        name={`atmosféra: ${a.sound}`}
        layout="none"
      >
        <Audio
          src={staticFile(s.file!)}
          loop
          trimBefore={Math.round((a.startSeconds ?? 0) * fps)}
          volume={(f) =>
            s.volume *
            s.gain *
            (a.volume ?? 1) *
            fadeAt(
              f,
              len,
              fps * (a.fadeIn ?? a.fade ?? 1.5),
              fps * (a.fadeOut ?? a.fade ?? 1.5),
            ) *
            duckAt(scene.id, 0.6, (f + from) / fps)
          }
        />
      </Sequence>,
    );
  });
  sceneSfx(scene).forEach((x, i) => {
    const s = sound(x.sound);
    if (!s) return;
    const from = anchors.at(x.at) + Math.round((x.offsetSeconds ?? 0) * fps);
    const end = x.to
      ? anchors.at(x.to)
      : from + Math.round((x.seconds ?? 3) * fps);
    const len = Math.min(durationInFrames, end) - from;
    if (len <= 0) return;
    items.push(
      <Sequence
        key={`s${i}`}
        from={from}
        durationInFrames={len}
        name={`efekt: ${x.sound}`}
        layout="none"
      >
        <Audio
          src={staticFile(s.file!)}
          trimBefore={Math.round((x.startSeconds ?? 0) * fps)}
          volume={fadeVolume(
            s.volume * s.gain * (x.volume ?? 1),
            len,
            Math.max(2, Math.round((x.fadeIn ?? 0) * fps)),
            Math.min(fps * 0.6, len / 3),
          )}
        />
      </Sequence>,
    );
  });
  // hudba scény (úseky skladeb mezi kotvami) – hraje vždy, i v celém filmu
  scene.music?.forEach((m, i) => {
    const { from, len, gain } = musicMix(scene, m);
    if (len <= 0) return;
    items.push(
      <Sequence
        key={`m${i}`}
        from={from}
        durationInFrames={len}
        name={`hudba: ${m.file}`}
        layout="none"
      >
        <Audio
          src={staticFile(m.file)}
          trimBefore={Math.round(musicStart(scene.id, i) * fps)}
          volume={(f) => gain(f + from)}
        />
      </Sequence>,
    );
  });
  // hudba epochy – jen u samostatně přehrané scény bez vlastní hudby (záloha pro náhled)
  const track =
    music && !scene.music
      ? script.music.find((m) => m.id === scene.era)
      : undefined;
  if (track?.file) {
    items.push(
      <Sequence
        key="music"
        durationInFrames={durationInFrames}
        name={`hudba: ${track.id}`}
        layout="none"
      >
        <Audio
          src={staticFile(track.file)}
          volume={(f) =>
            fadeVolume(track.volume, durationInFrames, fps * 2, fps * 2.5)(f) *
            duckAt(scene.id, 0.4, f / fps)
          }
        />
      </Sequence>,
    );
  }
  return <>{items}</>;
};
