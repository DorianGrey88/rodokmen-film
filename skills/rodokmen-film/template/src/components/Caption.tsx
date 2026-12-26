import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";
import { splitSentences } from "../lib/narration";
import { showCaptions } from "../lib/voice";

/**
 * Text na obrazovce po větách. Věty se střídají rovnoměrně mezi snímky `from` a `to`
 * (obojí se počítá z kotev scény, takže se po doplnění hlasu posune s ní).
 */
export const Caption: React.FC<{
  text: string;
  from: number;
  to: number;
  style?: React.CSSProperties;
  color?: string;
  fontSize?: number;
  /** Scéna – když má platný hlas, titulky se (podle voice.captions) skryjí. */
  sceneId?: string;
}> = ({
  text,
  from,
  to,
  style,
  color = colors.ink,
  fontSize = 40,
  sceneId,
}) => {
  const frame = useCurrentFrame();
  if (sceneId && !showCaptions(sceneId)) return null;
  const sentences = splitSentences(text);
  const words = sentences.map((s) => s.split(/\s+/).length);
  const total = words.reduce((a, b) => a + b, 0);
  // každá věta dostane čas úměrný počtu slov
  let acc = from;
  const spans = sentences.map((s, i) => {
    const len = ((to - from) * words[i]) / total;
    const span = { s, start: acc, end: acc + len };
    acc += len;
    return span;
  });
  const fade = 12;
  return (
    <div style={{ position: "absolute", ...style }}>
      {spans.map(({ s, start, end }, i) => {
        const opacity = interpolate(
          frame,
          [start, start + fade, end - fade, end],
          [0, 1, 1, i === spans.length - 1 ? 1 : 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );
        const y = interpolate(frame, [start, start + fade], [10, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (opacity <= 0) return null;
        return (
          <p
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              margin: 0,
              opacity,
              transform: `translateY(${y}px)`,
              fontFamily: fonts.body,
              fontSize,
              lineHeight: 1.35,
              color,
            }}
          >
            {s}
          </p>
        );
      })}
    </div>
  );
};

export const SceneTitle: React.FC<{
  title: string;
  opacity: number;
  style?: React.CSSProperties;
}> = ({ title, opacity, style }) => (
  <div style={{ position: "absolute", opacity, ...style }}>
    <div
      style={{
        fontFamily: fonts.heading,
        fontWeight: 600,
        fontSize: 84,
        color: colors.ink,
        letterSpacing: 1,
        lineHeight: 1,
      }}
    >
      {title}
    </div>
    <div
      style={{
        marginTop: 14,
        width: 140,
        height: 2,
        background: colors.accent,
        opacity: 0.8,
      }}
    />
  </div>
);
