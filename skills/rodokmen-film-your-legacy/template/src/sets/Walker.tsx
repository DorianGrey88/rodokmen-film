/**
 * Chodec v polocelku: tělo s krokem a skutečná tvář ze sady Portraits. Do dálky stačí Figure nebo StandingFigure.
 * Ruce a věci dodává scéna přes `front` a `behind` (viz WalkerArm).
 */
import React, { useId } from "react";
import { mixHex } from "../components/cinema/Hands";
import { Person, type PersonProps } from "../components/cinema/Portraits";
import { JointedArm } from "./ArmSet";

const RAD = Math.PI / 180;
type Pt = { x: number; y: number };

/** plátěná halena ve dne: barvy rukávu pro WalkerArm a JointedArm */
export const LINEN = { body: "#7d705a", lit: "#d6c6a2", cuff: "#e6d9b8" };

const limb = (a: Pt, b: Pt, wa: number, wb: number) => {
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const n = { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  const p = (q: Pt, w: number) =>
    `${(q.x + n.x * w).toFixed(1)} ${(q.y + n.y * w).toFixed(1)}`;
  return `M ${p(a, wa)} L ${p(b, wb)} A ${wb} ${wb} 0 0 0 ${p(b, -wb)} L ${p(a, -wa)} A ${wa} ${wa} 0 0 0 ${p(a, wa)} Z`;
};

/** Chodec z profilu se skutečnou tváří ze sady. Chodidla (0, 0), výška asi 560. ph = fáze kroku, null = stojí. */
export const Walker: React.FC<{
  x: number;
  y: number;
  scale?: number;
  ph: number | null;
  person: Omit<PersonProps, "x" | "y" | "scale" | "facing">;
  /** předklon trupu */
  lean?: number;
  breeches?: string;
  stockings?: string;
  /** barva haleny (musí být stejná jako clothColor postavy) */
  cloth: string;
  warm?: string;
  /** barva sukně; bez zadání kalhoty */
  skirt?: string;
  /** ruce a věci před tělem; souřadnice postavy, kyčel je v (0, −262) */
  front?: React.ReactNode;
  behind?: React.ReactNode;
}> = ({
  x,
  y,
  scale = 1,
  ph,
  person,
  lean = 3,
  breeches = "#5d4a36",
  stockings = "#cbbd9d",
  cloth,
  warm = "#fff0cc",
  skirt,
  front,
  behind,
}) => {
  const id = `w${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const moving = ph !== null;
  const p0 = ph ?? 0;
  const bob = moving ? Math.abs(Math.sin(p0)) * 9 : 0;
  const hip = { x: 0, y: -262 + bob };
  const K = 0.4;
  const legs = [0, Math.PI].map((off) => {
    const p = p0 + off;
    const th = (moving ? 24 * Math.sin(p) + 2 : off ? 5 : -4) * RAD;
    const fl = (moving ? 6 + 46 * Math.max(0, Math.cos(p)) ** 1.4 : 3) * RAD;
    const knee = {
      x: hip.x + 126 * Math.sin(th),
      y: hip.y + 126 * Math.cos(th),
    };
    const ankle = {
      x: knee.x + 116 * Math.sin(th - fl),
      y: knee.y + 116 * Math.cos(th - fl),
    };
    return { knee, ankle, tilt: (th - fl) / RAD, far: off > 0 };
  });
  const leg = (l: (typeof legs)[number]) => {
    const d = l.far ? 0.42 : 0;
    const c = (h: string) => mixHex(h, "#1a110b", d);
    return (
      <g key={String(l.far)}>
        <path d={limb(l.knee, l.ankle, 23, 14)} fill={c(stockings)} />
        <path
          d={limb(
            { x: l.knee.x + 11, y: l.knee.y + 14 },
            { x: l.ankle.x + 8, y: l.ankle.y },
            7,
            4,
          )}
          fill={warm}
          opacity={l.far ? 0.15 : 0.55}
        />
        <path d={limb(hip, l.knee, 46, 27)} fill={c(breeches)} />
        <path
          d={limb(
            { x: hip.x + 28, y: hip.y + 30 },
            { x: l.knee.x + 16, y: l.knee.y },
            9,
            6,
          )}
          fill={warm}
          opacity={l.far ? 0.1 : 0.3}
        />
        <g
          transform={`translate(${l.ankle.x} ${l.ankle.y}) rotate(${-l.tilt * 0.85})`}
        >
          <path
            d="M -18 -12 C -22 8 -20 18 -18 21 H 50 C 56 10 42 0 22 -4 L 14 -14 Z"
            fill={c("#2c1e15")}
          />
          <path
            d="M 10 -6 L 24 -2"
            stroke="#c9a868"
            strokeWidth={7}
            opacity={l.far ? 0.4 : 1}
          />
        </g>
      </g>
    );
  };
  const oy = hip.y - 590 * K;
  const hem = moving ? 6 * Math.sin(p0 * 2) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <clipPath id={`${id}c`}>
          <rect
            x={-900}
            y={-900}
            width={1800}
            height={900 + hip.y + (skirt ? 10 : 4)}
          />
        </clipPath>
        <linearGradient id={`${id}g`} x1="1" y1="0" x2="0" y2="0.5">
          <stop offset="0" stopColor={mixHex(cloth, warm, 0.45)} />
          <stop offset="0.45" stopColor={cloth} />
          <stop offset="1" stopColor={mixHex(cloth, "#2a1c12", 0.5)} />
        </linearGradient>
        {skirt && (
          <linearGradient id={`${id}s`} x1="1" y1="0" x2="0" y2="0.3">
            <stop offset="0" stopColor={mixHex(skirt, warm, 0.4)} />
            <stop offset="0.4" stopColor={skirt} />
            <stop offset="1" stopColor={mixHex(skirt, "#140c08", 0.55)} />
          </linearGradient>
        )}
      </defs>
      <g transform={`rotate(${lean} 0 ${hip.y})`}>{behind}</g>
      {leg(legs[1])}
      {leg(legs[0])}
      {skirt && (
        <path
          d={`M -52 ${hip.y - 30} C -92 ${hip.y + 60} ${-116 - hem} ${hip.y + 170} ${-122 + hem} -24 C -50 -10 50 -10 ${116 + hem} -26 C ${104 + hem} -120 74 ${hip.y + 60} 44 ${hip.y - 30} Z`}
          fill={`url(#${id}s)`}
        />
      )}
      <g transform={`rotate(${lean} 0 ${hip.y})`}>
        {!skirt && (
          // šos haleny s páskem
          <path
            d={`M -80 ${hip.y - 2} L ${-94 + hem} ${hip.y + 74} C -40 ${hip.y + 88} 30 ${hip.y + 86} ${74 + hem} ${hip.y + 70} L 62 ${hip.y - 4} Z`}
            fill={`url(#${id}g)`}
          />
        )}
        <g clipPath={`url(#${id}c)`}>
          <Person
            x={14}
            y={oy}
            scale={K}
            build={0.84}
            arm={false}
            fade={false}
            light={0.92}
            ambient={0.62}
            warm={warm}
            {...person}
            clothColor={person.clothColor ?? cloth}
          />
        </g>
        {!skirt && (
          <path
            d={`M -86 ${hip.y - 12} C -40 ${hip.y + 2} 20 ${hip.y + 2} 66 ${hip.y - 14} V ${hip.y + 6} C 20 ${hip.y + 22} -40 ${hip.y + 22} -88 ${hip.y + 10} Z`}
            fill="#3d2616"
          />
        )}
        {front}
      </g>
    </g>
  );
};

/** paže chodce: rameno v souřadnicích postavy (bližší/vzdálenější) */
export const WalkerArm: React.FC<{
  hand: Pt;
  elbow: Pt;
  rotate: number;
  pose?: "grip" | "rest";
  colors: typeof LINEN;
  warm?: string;
  far?: boolean;
  children?: React.ReactNode;
}> = ({
  hand,
  elbow,
  rotate,
  pose = "grip",
  colors,
  warm = "#fff0cc",
  far,
  children,
}) => {
  const d = (c: string) => (far ? mixHex(c, "#1a110b", 0.35) : c);
  return (
    <JointedArm
      pose={pose}
      x={hand.x}
      y={hand.y}
      scale={0.235}
      rotate={rotate}
      shoulder={{ x: far ? 22 : -10, y: -376 }}
      elbow={elbow}
      r={[33, 26]}
      colors={{
        body: d(colors.body),
        lit: d(colors.lit),
        cuff: d(colors.cuff),
      }}
      rim={warm}
      light={-40}
      glow={far ? 0.4 : 0.9}
    >
      {children}
    </JointedArm>
  );
};
