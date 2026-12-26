/**
 * Animatik: scéna, která ještě nemá kresbu, ale už se dá přehrát ve správné délce, s hlasem, hudbou a titulky.
 * Hrubý střih celého filmu tak vznikne hned po scénáři a krátí se levně.
 *
 * `props.obrazky: [{ at: "kotva", src: "animatik/dvur.jpg" }]` (cesta v public/) ukáže od kotvy statický obrázek.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption, SceneTitle } from "../components/Caption";
import { NameCaptions } from "../components/NameCaptions";
import { PaperBackground, PaperOverlay } from "../components/Paper";
import { SceneAudio } from "../components/SceneAudio";
import { makeAnchors } from "../lib/anchors";
import { clamp } from "../lib/camera";
import { getScene } from "../lib/data";
import { texty } from "../texty";
import { colors, fonts } from "../theme";
import type { SceneProps } from "./types";

export const Placeholder: React.FC<SceneProps> = ({
  sceneId,
  durationInFrames,
  standalone,
}) => {
  const scene = getScene(sceneId);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anchors = makeAnchors(scene, durationInFrames, fps);
  const fadeIn = interpolate(frame, [0, fps * 0.8], [0, 1], clamp);
  const picture = (scene.props.obrazky ?? [])
    .map((o) => ({ src: o.src, from: anchors.at(o.at) }))
    .filter((o) => o.from <= frame)
    .sort((a, b) => b.from - a.from)[0];
  const marks = scene.anchors
    .map((a) => ({ name: a.name, frame: anchors.at(a.name) }))
    .sort((a, b) => a.frame - b.frame);
  const now = marks.filter((m) => m.frame <= frame).pop();
  return (
    <AbsoluteFill>
      <SceneAudio scene={scene} anchors={anchors} music={standalone} />
      <PaperBackground />
      {picture ? (
        <Img
          src={staticFile(picture.src)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.02 + 0.00015 * (frame - picture.from)})`,
          }}
        />
      ) : (
        <>
          <SceneTitle
            title={scene.title ?? scene.id}
            opacity={fadeIn}
            style={{ left: 110, top: 110 }}
          />
          <Caption
            text={scene.narrationText || scene.onScreenText}
            from={fps * 0.6}
            to={durationInFrames - fps * 0.5}
            style={{ left: 110, right: 110, top: 330, height: 460 }}
            fontSize={52}
          />
        </>
      )}
      <PaperOverlay />
      {/* časová osa s kotvami: jen v animatiku */}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 44,
          height: 4,
          background: "rgba(107,83,56,0.3)",
        }}
      >
        <div
          style={{
            width: `${(100 * frame) / durationInFrames}%`,
            height: 4,
            background: colors.accent,
          }}
        />
        {marks.map((m) => (
          <div
            key={m.name}
            style={{
              position: "absolute",
              left: `${(100 * m.frame) / durationInFrames}%`,
              top: -5,
              width: 3,
              height: 14,
              background: colors.inkSoft,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            top: 14,
            fontFamily: fonts.body,
            fontSize: 24,
            color: colors.sepia,
            whiteSpace: "nowrap",
          }}
        >
          {texty.animatik} · {scene.component} · {texty.vteriny(frame / fps)}
          {now ? ` · ${now.name}` : ""}
        </div>
      </div>
      <NameCaptions
        scene={scene}
        anchors={anchors}
        narration={Boolean(picture)}
      />
    </AbsoluteFill>
  );
};
