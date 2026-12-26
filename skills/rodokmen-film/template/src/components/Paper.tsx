import React from "react";
import { AbsoluteFill } from "remotion";
import { colors } from "../theme";

/** Papírové pozadí: deterministický šum (feTurbulence) + vinětace. Bez náhody, tedy stejné v každém snímku. */
export const PaperBackground: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.paper }}>
    <PaperGrain opacity={0.55} />
  </AbsoluteFill>
);

/** Zrno papíru a vinětace přes celý obraz (dává se nahoru, nad mapu i text). */
export const PaperOverlay: React.FC<{ grain?: number; vignette?: number }> = ({
  grain = 0.28,
  vignette = 0.55,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <PaperGrain opacity={grain} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(70,45,20,${vignette}) 100%)`,
        mixBlendMode: "multiply",
      }}
    />
  </AbsoluteFill>
);

const PaperGrain: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg
    width="100%"
    height="100%"
    style={{
      position: "absolute",
      inset: 0,
      mixBlendMode: "multiply",
      opacity,
    }}
  >
    <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.9"
        numOctaves="3"
        seed="7"
        result="fine"
      />
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.012"
        numOctaves="2"
        seed="3"
        result="blotch"
      />
      <feBlend in="fine" in2="blotch" mode="multiply" />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.55
                0 0 0 0 0.42
                0 0 0 0 0.26
                0 0 0 -1.1 1.05"
      />
    </filter>
    <rect width="100%" height="100%" filter="url(#paper-grain)" />
  </svg>
);
