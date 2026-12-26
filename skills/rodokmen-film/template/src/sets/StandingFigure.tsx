/**
 * Stojící silueta z profilu (kouká doprava) do celků. Míry jako `Figure` (chodidla v (0, 0), výška asi 170,
 * hlava a klobouk na stejném místě), ale stojí na dvou nohách s kolenem a botou a paže nesplývá s trupem.
 * Barvy: hrana světla se kreslí pod tělem a u bližší paže ještě jednou, aby předloktí bylo znát i na černém kabátě.
 */
import React from "react";

const rad = (d: number) => (d * Math.PI) / 180;
type P = [number, number];
const go = (p: P, len: number, deg: number): P => [
  p[0] + len * Math.sin(rad(deg)),
  p[1] + len * Math.cos(rad(deg)),
];
/** úd, který se ke konci zužuje */
const taper = (a: P, b: P, wa: number, wb: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / l;
  const ny = (b[0] - a[0]) / l;
  const q = (p: P, w: number) =>
    `${(p[0] + nx * w).toFixed(1)} ${(p[1] + ny * w).toFixed(1)}`;
  return `M ${q(a, wa / 2)} L ${q(b, wb / 2)} A ${wb / 2} ${wb / 2} 0 0 0 ${q(b, -wb / 2)} L ${q(a, -wa / 2)} A ${wa / 2} ${wa / 2} 0 0 0 ${q(a, wa / 2)} Z`;
};

/** Paže: úhel nadloktí a předloktí od svislice (kladné = dopředu). */
export type ArmPose = { upper: number; fore: number };

const HATS = {
  cap: "M -12 -3 C -13 -15 4 -19 10 -9 L 19 -6 C 14 -3 4 -4 -12 -3 Z",
  side: "M -13 -5 C -10 -15 -3 -21 3 -21 C 9 -20 13 -15 15 -11 L 12 -6 Z",
  fedora:
    "M -19 -6 C -14 -9 -11 -8 -11 -9 C -12 -20 -7 -23 -3 -23 C 0 -23 1 -21 4 -22 C 9 -22 12 -18 12 -9 L 21 -5 L 0 -4 Z",
  /** nízký klobouk se širokou krempou (před rokem 1800) */
  sirak:
    "M -24 -5 C -17 -8 -13 -9 -11 -9 C -11 -17 -6 -20 0 -20 C 6 -20 11 -17 11 -9 C 14 -9 20 -8 26 -4 C 14 -2 -12 -2 -24 -5 Z",
  hat: "M -17 -5 L 18 -7 L 9 -9 L 7 -22 C 0 -25 -7 -24 -9 -20 L -9 -8 Z",
} as const;

/** kde má postava rameno a ruku (místní souřadnice) – pro předměty v ruce */
export const standAt = (lean: number, arm: ArmPose) => {
  const shoulder: P = [
    52 * Math.sin(rad(lean)),
    -92 - 52 * Math.cos(rad(lean)),
  ];
  const from: P = [shoulder[0] + 1, shoulder[1] + 7];
  const elbow = go(from, 30, arm.upper);
  return { shoulder, from, elbow, hand: go(elbow, 28, arm.fore) };
};

export const StandingFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color: string;
  rim?: string | null;
  rimOffset?: P;
  hat?: keyof typeof HATS | null;
  lean?: number;
  /** bližší paže; null = kreslí si ji scéna */
  arm?: ArmPose | null;
  /** vzdálenější paže (za tělem) */
  farArm?: ArmPose | null;
  /** nákrok: úhel stehna přední a zadní nohy a pokrčení kolen */
  legs?: { front: P; back: P };
  /** ranec přes rameno; `heave` 0–1 = právě si ho nadhazuje */
  sack?: boolean;
  heave?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({
  x,
  y,
  scale = 1,
  color,
  rim = null,
  rimOffset = [2, -1.5],
  hat = "cap",
  lean = 4,
  arm = null,
  farArm = null,
  legs = { front: [11, 12], back: [-7, 7] },
  sack = false,
  heave = 0,
  opacity = 1,
  children,
}) => {
  const reach = ([t, k]: P) =>
    46 * Math.cos(rad(t)) + 46 * Math.cos(rad(t - k));
  // vyšší z obou nohou stojí na zemi, druhá si pokrčením najde tutéž výšku
  const hipY = -Math.max(reach(legs.front), reach(legs.back)) - 1;
  const hip: P = [0, hipY];
  const st = standAt(lean, arm ?? { upper: 0, fore: 0 });
  const dy = hipY + 92 + 2.5 * Math.sin(Math.PI * heave);
  const shoulder: P = [st.shoulder[0], st.shoulder[1] + dy];
  const head: P = [
    shoulder[0] + 10 + 4 * Math.sin(rad(lean)),
    shoulder[1] - 19,
  ];
  const leg = ([t, k]: P, c: string) => {
    const knee = go(hip, 46, t);
    const ankle = go(knee, 46, t - k);
    const [ax, ay] = ankle;
    return (
      <g fill={c}>
        <path d={taper(hip, knee, 17, 12.5)} />
        <path d={taper(knee, [ax, ay - 4], 12.5, 8)} />
        {/* bota: pata, nárt, špička */}
        <path
          d={`M ${ax - 6.5} ${ay - 11} C ${ax - 8} ${ay - 5} ${ax - 8} ${ay - 1} ${ax - 6.5} ${ay + 1.5} L ${ax + 17} ${ay + 1.5} C ${ax + 19.5} ${ay - 3} ${ax + 15} ${ay - 6} ${ax + 9} ${ay - 7.5} L ${ax + 5} ${ay - 12} Z`}
        />
      </g>
    );
  };
  const limb = (a: ArmPose, c: string, w = 1) => {
    const p = standAt(lean, a);
    const s = (q: P): P => [q[0], q[1] + dy];
    return (
      <g fill={c}>
        <path d={taper(s(p.from), s(p.elbow), 11.5 * w, 9.5 * w)} />
        <path d={taper(s(p.elbow), s(p.hand), 9.5 * w, 6.5 * w)} />
        <circle cx={p.hand[0]} cy={p.hand[1] + dy} r={4.6 * w} />
      </g>
    );
  };
  const [sx, sy] = shoulder;
  const [hx, hy] = head;
  const lift = -7 * Math.sin(Math.PI * heave);
  const body = (c: string) => (
    <g>
      {leg(legs.back, c)}
      {farArm && limb(farArm, c)}
      {leg(legs.front, c)}
      <path
        d={`M ${sx - 11} ${sy + 2} C ${sx - 16} ${sy + 30} -15 ${hipY - 10} -17 ${hipY + 27} L 18 ${hipY + 25} C 17 ${hipY - 4} ${sx + 14} ${sy + 26} ${sx + 11} ${sy + 2} C ${sx + 6} ${sy - 5} ${sx - 6} ${sy - 5} ${sx - 11} ${sy + 2} Z`}
        fill={c}
      />
      <path d={taper([sx + 1, sy + 2], [hx - 2, hy + 6], 11, 9)} fill={c} />
      <g transform={`translate(${hx} ${hy})`} fill={c}>
        <path d="M -10 2 C -12 -10 -2 -15 6 -11 C 10 -8 10 -4 10 -2 L 14 3 L 10 5 C 10 9 6 13 0 12 C -6 12 -9 8 -10 2 Z" />
        {hat && <path d={HATS[hat]} />}
      </g>
      {sack && (
        <g transform={`translate(${sx} ${sy + lift})`} fill={c}>
          <path d="M 10 -4 C 12 -20 -4 -27 -20 -24 C -34 -21 -42 -12 -44 2 C -46 14 -40 22 -32 20 C -24 16 -20 4 -10 2 C -2 2 8 4 10 -4 Z" />
          <path d="M -40 16 l -6 10 l 6 2 l 4 -9 Z" />
        </g>
      )}
    </g>
  );
  const near = (c: string) =>
    sack ? (
      // ruka drží hrdlo rance přes rameno
      <g fill={c}>
        <path
          d={taper([sx + 3, sy + 8], [sx + 21, sy - 2 + lift * 0.5], 11, 9)}
        />
        <path
          d={taper(
            [sx + 21, sy - 2 + lift * 0.5],
            [sx + 7, sy - 17 + lift],
            9,
            7,
          )}
        />
      </g>
    ) : arm ? (
      limb(arm, c)
    ) : null;
  const [ox, oy] = rimOffset;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {rim && (
        <g transform={`translate(${ox} ${oy})`} opacity={0.9}>
          {body(rim)}
          {near(rim)}
        </g>
      )}
      {body(color)}
      {rim && (
        <g transform={`translate(${ox * 0.6} ${oy * 0.6})`} opacity={0.55}>
          {near(rim)}
        </g>
      )}
      {near(color)}
      {children}
    </g>
  );
};
