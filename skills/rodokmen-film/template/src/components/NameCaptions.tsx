/**
 * Titulky scény ze scénáře: jména dole (`props.captions`), letopočet s místem v rohu (`props.corner`) a dokud scéna nemá hlas,
 * i text vyprávění. Ten je úplně dole a jména se kvůli němu posunou výš, takže se nikdy nepřekryjí.
 * Do scény stačí jeden řádek: <NameCaptions scene={scene} anchors={a} />. Časování viz lib/captions.ts.
 */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { Anchors } from "../lib/anchors";
import { clamp } from "../lib/camera";
import { captionTime } from "../lib/captions";
import type { Scene } from "../lib/data";
import { narrationLines } from "../lib/narration";
import { showCaptions } from "../lib/voice";
import { fonts } from "../theme";
import { CornerLabel, LowerThird, SoftShade } from "./cinema/Titles";

/** Místo pro vyprávění pod jmény: pro jeden řádek a pro dva. Zbytečně vysoko by jména lezla do děje (TIT-04). */
const JEDEN = 96;
const DVA = 150;
/** delší text se na jeden řádek nevejde */
const ZNAKU = 72;

const Narration: React.FC<{ scene: Scene; anchors: Anchors }> = ({
  scene,
  anchors,
}) => {
  const t = useCurrentFrame() / anchors.fps;
  const line = narrationLines(scene, anchors).find(
    (l) => t >= l.from && t < l.to,
  );
  if (!line) return null;
  const show = interpolate(
    t,
    [line.from, line.from + 0.25, Math.max(line.from + 0.3, line.to - 0.2)],
    [0, 1, 1],
    clamp,
  );
  const hide = interpolate(t, [line.to - 0.2, line.to], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 210,
        right: 210,
        bottom: 44,
        textAlign: "center",
        opacity: Math.min(show, hide),
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-block",
          isolation: "isolate",
          fontFamily: fonts.body,
          fontWeight: 500,
          fontSize: 44,
          lineHeight: "54px",
          textWrap: "balance",
          color: "#fff3d8",
          textShadow: "0 2px 12px rgba(20,10,2,1), 0 0 28px rgba(20,10,2,0.8)",
        }}
      >
        <SoftShade strength={0.5} spread={[90, 18]} />
        {line.text}
      </div>
    </div>
  );
};

const visible = (frame: number, t: ReturnType<typeof captionTime>) =>
  frame < t.from || frame > t.to
    ? 0
    : interpolate(
        frame,
        [t.from, t.from + Math.max(1, t.fadeIn)],
        [0, 1],
        clamp,
      ) *
      (t.fadeOut > 0
        ? interpolate(frame, [t.to - t.fadeOut, t.to], [1, 0], clamp)
        : 1);

export const NameCaptions: React.FC<{
  scene: Scene;
  anchors: Anchors;
  /** false = text vyprávění ukazuje scéna sama jinde (animatik bez obrázku) */
  narration?: boolean;
}> = ({ scene, anchors, narration = true }) => {
  const frame = useCurrentFrame();
  const withText =
    narration && Boolean(scene.narrationText) && showCaptions(scene.id);
  // pro celou scénu stejně, ať jména uprostřed neposkočí
  const vyska =
    withText &&
    narrationLines(scene, anchors).some((l) => l.text.length > ZNAKU)
      ? DVA
      : JEDEN;
  return (
    <>
      {withText && <Narration scene={scene} anchors={anchors} />}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: withText ? `translateY(${-vyska}px)` : undefined,
        }}
      >
        {(scene.props.corner ?? []).map((c, i) => (
          <CornerLabel
            key={`r${i}`}
            year={c.year}
            place={c.place}
            show={visible(frame, captionTime(c, anchors))}
          />
        ))}
        {(scene.props.captions ?? []).map((c, i) => {
          const t = captionTime(c, anchors);
          return (
            <LowerThird
              key={`t${i}`}
              title={c.title}
              sub={c.sub}
              shift={c.shift}
              show={visible(frame, t)}
              rise={interpolate(frame, [t.from, t.from + anchors.fps], [0, 1], {
                ...clamp,
                easing: (x) => 1 - (1 - x) ** 3,
              })}
            />
          );
        })}
      </div>
    </>
  );
};
