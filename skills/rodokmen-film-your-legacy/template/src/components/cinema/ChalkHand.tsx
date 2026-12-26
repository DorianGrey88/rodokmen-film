/**
 * Detail zblízka: ruka píšící křídou. Zblízka už silueta nestačí, tvary mají tmavý základ, polotón a hranu světla od okna.
 * Vše je vektor v souřadnicích kulisy, takže kamera může od celku k detailu dojet jedním pohybem. Žádné šumové filtry.
 */
import React from "react";

export type HandTone = {
  base: string;
  mid: string;
  rim: string;
  sleeve: string;
  sleeveLit: string;
  cuff: string;
};

export const TONE_TMAVY: HandTone = {
  base: "#5a3a28",
  mid: "#a37350",
  rim: "#f0c083",
  sleeve: "#1d1713",
  sleeveLit: "#3a2c22",
  cuff: "#d9c8a4",
};
export const TONE_SVETLY: HandTone = {
  base: "#74503a",
  mid: "#c08e6a",
  rim: "#ffd9a2",
  sleeve: "#4c2a2a",
  sleeveLit: "#7a443c",
  cuff: "#efe2c6",
};

/**
 * Ruka píšící na svislou tabuli. Hrot křídy je v (0, 0), předloktí jde doprava dolů mimo obraz. Výška ruky asi 200.
 * `grip` 1 = drží křídu, 0 = prsty se otevírají (křída zůstává ležet jinde).
 */
export const ChalkHand: React.FC<{
  x: number;
  y: number;
  scale: number;
  tone: HandTone;
  rotate?: number;
  grip?: number;
  slim?: number;
  opacity?: number;
}> = ({ x, y, scale, tone, rotate = 0, grip = 1, slim = 1, opacity = 1 }) => {
  const open = (1 - grip) * 16;
  const fingers = (c: string, dw: number, dx = 0, dy = 0) => (
    <g
      transform={`translate(${dx} ${dy})`}
      stroke={c}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* malíček a prsteníček schované v dlani */}
      <path
        d="M 214 128 C 180 150 150 146 128 124"
        strokeWidth={30 * slim + dw}
      />
      <path
        d="M 210 100 C 168 128 124 120 100 94"
        strokeWidth={33 * slim + dw}
      />
    </g>
  );
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      opacity={opacity}
    >
      {/* rukáv, manžeta, zápěstí */}
      <path
        d="M 372 60 C 480 90 700 250 980 470 L 1780 1098 L 1660 1268 L 860 640 C 640 460 440 300 318 206 Z"
        fill={tone.sleeve}
      />
      <path
        d="M 372 60 C 480 90 700 250 980 470 L 1780 1098 L 1766 1118 L 966 490 C 690 276 480 120 366 78 Z"
        fill={tone.sleeveLit}
      />
      <path
        d="M 470 130 C 452 190 430 220 398 254 M 560 196 C 540 250 520 284 492 318"
        stroke="rgba(0,0,0,0.28)"
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 268 -6 C 310 6 350 30 384 62 L 326 196 C 292 180 262 164 236 140 Z"
        fill={tone.base}
      />
      <path d="M 350 34 L 392 66 L 330 214 L 292 180 Z" fill={tone.cuff} />
      <path
        d="M 350 34 L 392 66 L 330 214 L 318 203 L 374 70 L 344 48 Z"
        fill="rgba(40,24,12,0.35)"
      />
      {/* prsty pod křídou */}
      {fingers(tone.base, 0)}
      {fingers(tone.mid, -14, -2, -3)}
      {/* prostředníček podpírá křídu */}
      <path
        d={`M 200 66 C 160 98 104 92 ${66 - open} ${46 + open}`}
        stroke={tone.base}
        strokeWidth={36 * slim}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M 196 60 C 156 90 104 84 ${68 - open} ${41 + open}`}
        stroke={tone.mid}
        strokeWidth={20 * slim}
        fill="none"
        strokeLinecap="round"
      />
      {/* křída */}
      {grip > 0.5 && (
        <g>
          <path
            d="M 2 1 L 96 30"
            stroke="#cfc8b4"
            strokeWidth={17}
            strokeLinecap="round"
          />
          <path
            d="M 2 -1 L 94 26"
            stroke="#fbf7ea"
            strokeWidth={10}
            strokeLinecap="round"
          />
        </g>
      )}
      {/* hřbet ruky */}
      <path
        d="M 150 -52 C 206 -74 268 -46 312 6 C 322 60 300 120 262 152 C 222 152 180 128 164 86 C 150 40 140 -10 150 -52 Z"
        fill={tone.base}
      />
      <path
        d="M 158 -46 C 206 -64 258 -42 298 6 C 292 34 262 58 226 60 C 190 48 164 10 158 -46 Z"
        fill={tone.mid}
        opacity={0.85}
      />
      <path
        d="M 186 -18 C 214 -10 238 12 252 36 M 176 20 C 200 28 220 44 230 62"
        stroke={tone.base}
        strokeWidth={5}
        opacity={0.55}
        fill="none"
        strokeLinecap="round"
      />
      {/* palec */}
      <path
        d={`M 214 96 C 170 92 108 72 ${44 - open * 0.4} ${34 + open * 1.4}`}
        stroke={tone.base}
        strokeWidth={41 * slim}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M 208 90 C 168 85 108 66 ${46 - open * 0.4} ${29 + open * 1.4}`}
        stroke={tone.mid}
        strokeWidth={25 * slim}
        fill="none"
        strokeLinecap="round"
      />
      {/* ukazováček: tři články */}
      <path
        d={`M 176 -30 L 96 -46 L ${32 - open} ${2 - open * 1.2}`}
        stroke={tone.base}
        strokeWidth={37 * slim}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M 174 -35 L 97 -51 L ${34 - open} ${-3 - open * 1.2}`}
        stroke={tone.mid}
        strokeWidth={23 * slim}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${27 - open} ${-3 - open * 1.2} l 13 -11`}
        stroke={tone.rim}
        strokeWidth={9}
        opacity={0.4}
        strokeLinecap="round"
      />
      {/* hrana světla od okna (shora) */}
      <path
        d={`M ${28 - open} ${-17 - open * 1.2} L 92 -65 L 158 -56 C 210 -76 270 -48 314 4 L 350 32`}
        stroke={tone.rim}
        strokeWidth={5.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />
      <path
        d="M 394 66 C 490 98 700 252 980 470 L 1780 1098"
        stroke={tone.rim}
        strokeWidth={5}
        opacity={0.5}
        fill="none"
      />
    </g>
  );
};
