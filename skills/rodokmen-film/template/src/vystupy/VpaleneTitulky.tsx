/** Hotové video s titulky přímo v obraze, pro televizi, která soubor s titulky neumí. Vyrábí ho `npm run titulky -- --vpalit`. */
import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fonts } from "../theme";
import type { Titulek } from "./titulky";

export type VpaleneProps = {
  video: string;
  titulky: Titulek[];
  snimku: number;
};

export const VpaleneTitulky: React.FC<VpaleneProps> = ({ video, titulky }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const x = titulky.find((k) => t >= k.from && t < k.to);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {video ? <OffthreadVideo src={video} muted /> : null}
      {x ? (
        <div
          style={{
            position: "absolute",
            left: 160,
            right: 160,
            // nad jméno osoby, když je zrovna dole
            bottom: x.nahore ? 250 : 58,
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "10px 26px 14px",
              borderRadius: 10,
              // plný podklad: čitelnost má přednost před krásou
              backgroundColor: "rgba(10,6,4,0.8)",
              color: "#fff8e8",
              fontFamily: fonts.body,
              fontWeight: 500,
              fontSize: 54,
              lineHeight: 1.22,
              whiteSpace: "pre",
            }}
          >
            {x.text.split("\n").map((r, i) => (
              <React.Fragment key={i}>
                {i > 0 ? "\n" : null}
                <span
                  style={
                    r.startsWith("[")
                      ? { fontStyle: "italic", color: "#ffd98c" }
                      : undefined
                  }
                >
                  {r}
                </span>
              </React.Fragment>
            ))}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
