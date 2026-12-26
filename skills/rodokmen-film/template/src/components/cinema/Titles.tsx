/**
 * Titulky celého filmu: jméno dole uprostřed (LowerThird) a letopočet s místem v levém dolním rohu (CornerLabel).
 *
 * Čitelnost z gauče: druhý řádek 49 px, řez 500, krytí 0,9; pod textem leží měkký tmavý podklad, který se
 * přizpůsobí šířce textu a nemá viditelný okraj. Titulek má být vidět aspoň 3 s, z toho 2,2 s naplno –
 * hlídá to `npm run check` podle data/limity.json.
 */
import React from "react";
import { fonts } from "../../theme";

const SHADE = "14,8,4";

/** Měkký stín pod textem: širší než text, rozostřený tak, že jeho okraj není poznat. */
export const SoftShade: React.FC<{
  strength: number;
  spread: [number, number];
}> = ({ strength, spread: [x, y] }) => (
  <div
    style={{
      position: "absolute",
      left: -x,
      right: -x,
      top: -y,
      bottom: -y,
      zIndex: -1,
      borderRadius: 120,
      background: `rgba(${SHADE},${strength})`,
      filter: "blur(58px)",
    }}
  />
);

/** Titulek dole: jméno a pod ním, kdo to je. */
export const LowerThird: React.FC<{
  title: string;
  sub: string;
  show: number;
  rise: number;
  /** o kolik px vpravo od středu titulek stojí (pod osobou, které patří) */
  shift?: number;
}> = ({ title, sub, show, rise, shift = 0 }) =>
  show <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: shift,
        right: -shift,
        bottom: 56,
        textAlign: "center",
        opacity: show,
        transform: `translateY(${(1 - rise) * 12}px)`,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-block",
          verticalAlign: "bottom",
          isolation: "isolate",
        }}
      >
        <SoftShade strength={0.52} spread={[130, 26]} />
        <div
          style={{
            // EB Garamond: Cormorant má u některých českých dvojic s čárkou a háčkem znaménka posazená tak, že působí rozsypaně
            fontFamily: fonts.body,
            fontWeight: 500,
            fontSize: 64,
            letterSpacing: 0,
            lineHeight: 1,
            color: "#fff3d8",
            textShadow:
              "0 3px 22px rgba(20,10,2,0.95), 0 0 50px rgba(20,10,2,0.7)",
          }}
        >
          {title}
        </div>
        <div
          style={{
            margin: "12px auto 10px",
            width: 260 * rise,
            height: 2,
            background:
              "linear-gradient(90deg, rgba(232,196,128,0), rgba(232,196,128,0.95), rgba(232,196,128,0))",
          }}
        />
        <div
          style={{
            fontFamily: fonts.body,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 49,
            lineHeight: "47px",
            minHeight: 47,
            whiteSpace: "nowrap",
            color: "rgba(255,243,216,0.9)",
            textShadow:
              "0 2px 14px rgba(20,10,2,1), 0 0 30px rgba(20,10,2,0.8)",
          }}
        >
          {sub}
        </div>
      </div>
    </div>
  );

/** Letopočet a místo vlevo dole; stejná sazba v celém filmu, aby seděla i přes švy scén. */
export const CornerLabel: React.FC<{
  year: React.ReactNode;
  place?: string;
  show: number;
  /** o kolik px je letopočet větší (přetáčení času) */
  yearBoost?: number;
  /** krytí samotného místa (může přijít až po letopočtu) */
  placeShow?: number;
  /** drž výšku řádku místa, i když je prázdné – letopočet pak při změně neposkočí */
  reserve?: boolean;
}> = ({ year, place, show, yearBoost = 0, placeShow = 1, reserve }) =>
  show <= 0 || (!year && !place) ? null : (
    <div
      style={{
        position: "absolute",
        left: 90,
        bottom: 66,
        opacity: show,
        isolation: "isolate",
        whiteSpace: "nowrap",
      }}
    >
      <SoftShade strength={0.44} spread={[90, 22]} />
      {year ? (
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 58 + yearBoost,
            letterSpacing: 2,
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            color: "#fff0d2",
            textShadow:
              "0 2px 12px rgba(20,10,2,0.95), 0 0 28px rgba(20,10,2,0.7)",
          }}
        >
          {year}
        </div>
      ) : null}
      {place || reserve ? (
        <div
          style={{
            fontFamily: fonts.body,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 46,
            lineHeight: "50px",
            minHeight: 50,
            marginTop: 6,
            color: "rgba(255,244,220,0.94)",
            opacity: placeShow,
            textShadow:
              "0 2px 12px rgba(20,10,2,0.95), 0 0 28px rgba(20,10,2,0.7)",
          }}
        >
          {place}
        </div>
      ) : null}
    </div>
  );
