/** Detail zblízka: poprsí chlapce z profilu, ze kterého může vyrůst dospělý. Žádné šumové filtry. */
import React, { useId } from "react";

/** obrys dítěte a dospělého: stejná stavba cesty, dají se plynule prolnout */
const KID =
  "M -92 92 C -140 44 -144 -62 -86 -108 C -32 -150 66 -146 104 -92 C 121 -66 122 -38 118 -12 C 115 2 117 10 122 22 C 127 27 131 33 128 41 C 124 48 117 49 114 54 C 122 60 124 68 116 73 C 123 78 120 87 109 89 C 105 96 107 106 95 115 C 82 132 46 134 14 110 C 2 128 -4 150 0 200 L -76 200 C -72 160 -76 124 -92 92 Z";
const MAN =
  "M -88 96 C -128 44 -130 -62 -78 -108 C -30 -148 58 -144 96 -96 C 112 -72 114 -44 112 -20 C 111 -8 121 2 131 16 C 140 30 146 41 139 50 C 133 56 122 57 119 62 C 128 70 131 77 122 82 C 130 88 127 97 117 99 C 114 106 117 117 104 130 C 88 145 44 140 22 122 C 12 140 10 164 18 220 L -92 220 C -84 164 -80 128 -88 96 Z";
const nums = (d: string) => (d.match(/-?\d+/g) ?? []).map(Number);
/** Plynulý přechod mezi dvěma cestami se stejnou stavbou. */
const morph = (a: string, b: string, t: number) => {
  const B = nums(b);
  let i = 0;
  return a.replace(/-?\d+/g, (n) =>
    (Number(n) + (B[i++] - Number(n)) * t).toFixed(1),
  );
};

/**
 * Chlapec z profilu (dívá se doprava). `grow` 0 → 1 z něj plynule udělá mladého muže. S kloboukem i bez něj (`hat`).
 * Střed hlavy v (0, 0), hlava asi 260 vysoká.
 */
export const BoyInHat: React.FC<{
  x: number;
  y: number;
  scale: number;
  /** 0–1 = světlo od okna na tváři */
  light: number;
  warm: string;
  /** 0–1 = zavřené oko */
  blink: number;
  /** sklon hlavy ve stupních */
  chin: number;
  hat?: boolean;
  grow: number;
}> = ({ x, y, scale, light, warm, blink, chin, hat = false, grow }) => {
  const u = `bh${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const face = morph(KID, MAN, grow);
  const n = nums(face.replace(/\.\d/g, ""));
  const profile = `M ${n[18]} ${n[19]} C ${n.slice(20, 56).join(" ")}`;
  const mixn = (a: number, b: number) => a + (b - a) * grow;
  const head = mixn(0.94, 1.02);
  const body = `translate(-20 190) scale(${mixn(0.74, 1.08)} ${mixn(0.86, 1)}) translate(20 -190)`;
  const coat =
    "M -86 186 C -150 204 -214 244 -236 330 L -262 760 L 210 760 L 184 330 C 160 250 96 210 26 188 Z";
  const hatNode = hat && (
    <g
      transform={`rotate(${chin} -30 150) translate(0 ${mixn(26, -16)}) rotate(7 0 -60)`}
    >
      <defs>
        <linearGradient id={`${u}felt`} x1="1" y1="0" x2="0" y2="0.3">
          <stop offset="0%" stopColor={warm} stopOpacity={0.5 * light} />
          <stop offset="45%" stopColor={warm} stopOpacity={0.1 * light} />
          <stop offset="100%" stopColor={warm} stopOpacity={0} />
        </linearGradient>
      </defs>
      {["#38261a", `url(#${u}felt)`].map((f) => (
        <path
          key={f}
          d="M -124 -60 C -134 -136 -108 -190 -56 -198 C -26 -202 -8 -184 18 -192 C 70 -202 110 -166 118 -64 Z"
          fill={f}
        />
      ))}
      <path
        d="M -127 -90 C -50 -72 50 -72 118 -96 L 120 -60 C 40 -40 -60 -40 -126 -56 Z"
        fill="#150d09"
      />
      {["#38261a", `url(#${u}felt)`].map((f) => (
        <path
          key={`b${f}`}
          d="M -178 -44 C -140 -70 130 -78 178 -54 C 194 -44 168 -34 138 -32 C 54 -22 -64 -20 -130 -26 C -166 -28 -194 -32 -178 -44 Z"
          fill={f}
        />
      ))}
      <path
        d="M 60 -72 C 124 -74 160 -66 178 -54 C 188 -48 180 -42 168 -38 "
        stroke={warm}
        strokeWidth={5}
        strokeOpacity={0.85 * light}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - grow * 74}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${u}f`} x1="1" y1="0.4" x2="0" y2="0.6">
          <stop offset="0%" stopColor={warm} stopOpacity={0.95 * light} />
          <stop offset="28%" stopColor={warm} stopOpacity={0.45 * light} />
          <stop offset="62%" stopColor={warm} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${u}c`} x1="1" y1="0" x2="0" y2="0.5">
          <stop offset="0%" stopColor={warm} stopOpacity={0.5 * light} />
          <stop offset="34%" stopColor={warm} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${chin} -30 150) scale(${head})`}>
        <path d={face} fill="#1d1410" />
        <path d={face} fill={`url(#${u}f)`} />
        {/* vlasy: ofina a týl */}
        <path
          d="M -92 94 C -146 44 -150 -66 -88 -114 C -32 -158 72 -154 110 -96 C 116 -84 119 -72 119 -62 C 96 -66 78 -60 60 -66 C 40 -50 22 -40 12 -10 C 8 4 8 10 4 18 C -6 6 -24 4 -28 24 C -32 44 -20 60 -10 66 C -22 96 -60 108 -92 94 Z"
          fill="#120c09"
        />
        <path
          d="M 40 -138 C 78 -132 104 -106 114 -74"
          stroke={warm}
          strokeWidth={5}
          strokeOpacity={hat ? 0 : 0.55 * light}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M -24 26 C -18 6 12 8 10 34 C 8 54 -6 68 -14 60"
          fill="#2a1b14"
          stroke={warm}
          strokeOpacity={0.35 * light}
          strokeWidth={4}
        />
        <g transform={`translate(${mixn(85, 88)} ${mixn(12, 6)})`}>
          <path
            d={`M -15 1 C -7 ${-9 * (1 - blink) + 4 * blink} 7 ${-8 * (1 - blink) + 4 * blink} 13 1`}
            stroke="#120b08"
            strokeWidth={mixn(4, 5)}
            fill="none"
            strokeLinecap="round"
          />
          {blink < 0.6 && (
            <ellipse
              cx={3}
              cy={2}
              rx={mixn(6.5, 5)}
              ry={mixn(8, 6) * (1 - blink)}
              fill="#120b08"
            />
          )}
          {blink < 0.4 && (
            <circle
              cx={6}
              cy={-1}
              r={2.2}
              fill="#fff4dc"
              opacity={0.9 * light}
            />
          )}
          <path
            d={`M -14 ${mixn(-20, -24)} C 0 ${mixn(-26, -33)} 14 ${mixn(-26, -32)} 22 ${mixn(-21, -26)}`}
            stroke="#120b08"
            strokeWidth={mixn(4, 7)}
            strokeLinecap="round"
            fill="none"
            opacity={0.7}
          />
        </g>
        <path
          d={morph(
            "M 115 73 C 108 75 102 76 97 75",
            "M 121 82 C 112 84 106 84 99 83",
            grow,
          )}
          stroke="#120b08"
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          opacity={0.7}
        />
        <path
          d={profile}
          stroke={warm}
          strokeWidth={5}
          strokeOpacity={light}
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {/* kabátek a límec */}
      <g transform={body}>
        <path d={coat} fill="#17110e" />
        <path d={coat} fill={`url(#${u}c)`} />
        <path
          d="M -96 158 C -60 194 0 208 46 188 L 58 218 C 0 248 -80 230 -122 188 Z"
          fill="#221813"
        />
        <path
          d="M 46 188 L 58 218 C 46 224 34 228 22 230"
          stroke={warm}
          strokeOpacity={0.6 * light}
          strokeWidth={4}
          fill="none"
        />
      </g>
      {hatNode}
    </g>
  );
};
