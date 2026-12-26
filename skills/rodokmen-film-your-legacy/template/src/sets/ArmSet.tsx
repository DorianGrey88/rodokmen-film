/**
 * Paže s ramenem a loktem: spojí ruku ze sady Hands s postavou ze sady Portraits (u `Person` vypni `arm={false}`).
 * Předloktí se samo natočí ze zápěstí k lokti, nadloktí vede z ramene. Kreslí se uvnitř <svg>.
 */
import React, { useId } from "react";
import {
  Hand,
  armAxis,
  mixHex,
  type HandProps,
  type PoseName,
} from "../components/cinema/Hands";

type Pt = { x: number; y: number };
const RAD = Math.PI / 180;

/** Rameno bližší paže postavy `Person` v obraze (muž/žena, plynule i dítě). */
export const shoulderOf = (p: {
  x: number;
  y: number;
  scale?: number;
  child?: number;
  facing?: "vpravo" | "vlevo";
}): Pt => {
  const k = p.scale ?? 1;
  const c = p.child ?? 0;
  const m = p.facing === "vlevo" ? -1 : 1;
  return {
    x: p.x + m * k * (-62 * (1 - 0.34 * c)),
    y: p.y + k * (170 + 138 * (1 - 0.16 * c)),
  };
};

export const JointedArm: React.FC<
  Omit<HandProps, "armBend" | "wristBend" | "armLength" | "sleeveColors"> & {
    pose: PoseName;
    /** otevřeno → sevřeno */
    t?: number;
    shoulder: Pt;
    elbow: Pt;
    /** polovina šířky rukávu v rameni a v lokti (obrazové jednotky) */
    r: [number, number];
    colors: { body: string; lit: string; cuff: string };
    /** holé předloktí s vyhrnutým rukávem */
    bare?: boolean;
    /** předmět v ruce visí vedle předloktí (klíče): ořez skryje jen kůži pod rukávem, ne předmět */
    hanging?: boolean;
    /** rukáv v rameni plynule přejde do trupu (bez oblouku a linky); jen když má stejný tón jako trup */
    blendShoulder?: boolean;
    /** detail zblízka: látka v ohbí se zaoblí, dostane stín a příčné záhyby */
    folds?: boolean;
    rim?: string;
  }
> = ({
  pose,
  t = 1,
  shoulder: S,
  elbow: E,
  r: [r0, r1],
  colors,
  bare = false,
  hanging = false,
  blendShoulder = false,
  folds = false,
  rim = "#ffd9a0",
  sleeve,
  ...h
}) => {
  const id = `ja${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const k = h.scale ?? 1;
  const ax = armAxis(pose, t, h);
  const W = ax.wrist;
  const D = Math.hypot(E.x - W.x, E.y - W.y) || 1;
  let bend = Math.atan2(E.y - W.y, E.x - W.x) / RAD - ax.angle;
  bend = ((((bend + 180) % 360) + 360) % 360) - 180;
  const coat = sleeve === "kabat";
  // osa předloktí od zápěstí k lokti
  const f = { x: (E.x - W.x) / D, y: (E.y - W.y) / D };
  const g = { x: -f.y, y: f.x };
  const F = (d: number, w: number) =>
    `${(W.x + f.x * d + g.x * w).toFixed(1)} ${(W.y + f.y * d + g.y * w).toFixed(1)}`;
  // osa nadloktí od ramene k lokti
  const L = Math.hypot(E.x - S.x, E.y - S.y) || 1;
  const u = { x: (E.x - S.x) / L, y: (E.y - S.y) / L };
  const n = { x: -u.y, y: u.x };
  const A = (d: number, w: number) =>
    `${(S.x + u.x * d + n.x * w).toFixed(1)} ${(S.y + u.y * d + n.y * w).toFixed(1)}`;
  /** kde rukáv začíná a jak je tam široký */
  const c0 = bare ? D * 0.6 : Math.min(D * 0.5, (coat ? 52 : 40) * k);
  const w0 = bare ? 84 * k : Math.min((coat ? 80 : 82) * k, r1 * 0.96);
  const m = (r0 + r1) / 2;
  const arm = [
    // nadloktí
    `M ${A(0, r0)} C ${A(L * 0.35, m + 3)} ${A(L * 0.7, m)} ${A(L, r1)} L ${A(L, -r1)} C ${A(L * 0.7, -m)} ${A(L * 0.35, -m - 3)} ${A(0, -r0)} A ${r0} ${r0} 0 0 0 ${A(0, r0)} Z`,
    // loket
    `M ${(E.x - r1).toFixed(1)} ${E.y} a ${r1} ${r1} 0 1 0 ${2 * r1} 0 a ${r1} ${r1} 0 1 0 ${-2 * r1} 0 Z`,
    // předloktí
    `M ${F(c0, w0)} C ${F(c0 + (D - c0) * 0.35, w0 * 1.12)} ${F(c0 + (D - c0) * 0.6, r1)} ${F(D, r1)} L ${F(D, -r1)} C ${F(c0 + (D - c0) * 0.6, -r1)} ${F(c0 + (D - c0) * 0.35, -w0 * 1.12)} ${F(c0, -w0)} Z`,
  ];
  const la = (h.light ?? -110) * RAD;
  const l = { x: Math.cos(la), y: Math.sin(la) };
  // jedno světlo přes celou paži: žádný šev v lokti
  const proj = [S, E, W].map((p) => (p.x - E.x) * l.x + (p.y - E.y) * l.y);
  const hi = Math.max(...proj) + r1;
  const lo = Math.min(...proj) - r1 * 0.8;
  const glow = h.glow ?? 1;
  const dark = mixHex(colors.body, "#120a06", 0.75);
  // vnitřní strana ohybu
  const bx = -f.x - u.x;
  const by = -f.y - u.y;
  const bl = Math.hypot(bx, by) || 1;
  const b = { x: bx / bl, y: by / bl };
  const c = { x: -b.y, y: b.x };
  const crease = (side: number, len: number, wide: number, up: number) => {
    const p = (d: number, w: number) =>
      `${(E.x + b.x * d + c.x * w).toFixed(1)} ${(E.y + b.y * d + c.y * w).toFixed(1)}`;
    const o = r1 * up;
    return `M ${p(o, 0)} Q ${p(o - len * 0.35, side * len * 0.35)} ${p(o - len, side * len * 0.62)} Q ${p(o - len * 0.35 - wide, side * len * 0.18)} ${p(o, 0)} Z`;
  };
  /** stín ohbí: úzký, z koutu podél osy ohybu k lokti (kulatý vypadal jako špína) */
  let crook = "";
  if (folds) {
    // látka v ohbí: oblý kout místo ostrého rohu
    const half =
      Math.acos(Math.max(-1, Math.min(1, u.x * f.x + u.y * f.y))) / 2;
    const q = r1 / Math.max(0.3, Math.sin(half));
    const K = { x: E.x + b.x * q, y: E.y + b.y * q };
    crook = `translate(${K.x.toFixed(1)} ${K.y.toFixed(1)}) rotate(${(Math.atan2(b.y, b.x) / RAD).toFixed(2)}) scale(${(r1 * 2.4).toFixed(1)} ${(r1 * 0.75).toFixed(1)})`;
    const to = (v: Pt, d: number) =>
      `${(K.x - v.x * d).toFixed(1)} ${(K.y - v.y * d).toFixed(1)}`;
    // začátek koutu leží přesně na hraně nadloktí (to se k lokti zužuje)
    const d0 = (K.x - S.x) * u.x + (K.y - S.y) * u.y - r1 * 1.7;
    let w = r1;
    for (let i = 0; i <= 60; i++) {
      const q1 = i / 60;
      const q0 = 1 - q1;
      const [k1, k2, k3] = [3 * q0 * q0 * q1, 3 * q0 * q1 * q1, q1 ** 3];
      if (L * (0.35 * k1 + 0.7 * k2 + k3) > d0) break;
      w = q0 ** 3 * r0 + k1 * (m + 3) + k2 * m + k3 * r1;
    }
    const side = n.x * b.x + n.y * b.y > 0 ? 1 : -1;
    arm.push(
      `M ${A(d0, side * w)} Q ${to(u, 0)} ${to(f, r1 * 1.1)} L ${E.x.toFixed(1)} ${E.y.toFixed(1)} Z`,
    );
  }
  /** strana nadloktí, na které je ohbí */
  const inner = n.x * b.x + n.y * b.y > 0 ? 1 : -1;
  /** příčný záhyb nadloktí ve vzdálenosti d od lokte: srpek od vnitřní hrany dovnitř */
  const fold = (d: number, len: number, wide: number, drop: number) =>
    `M ${A(L - d, inner * m * 1.05)} Q ${A(L - d + drop * 0.4, inner * (m - len * 0.5))} ${A(L - d + drop, inner * (m - len))} Q ${A(L - d + drop * 0.4 + wide, inner * (m - len * 0.45))} ${A(L - d + wide * 0.9, inner * m * 1.05)} Z`;
  const far = bare ? 1e5 : D * 0.62;
  const wide = Math.max(r1, w0 * 1.12);
  const cw = (bare ? 66 : coat ? 34 : 34) * k;
  const band = (d: number, wide: number, w: number) =>
    `M ${F(d, -w)} Q ${F(d - 16 * k, 0)} ${F(d, w)} L ${F(d + wide, w * 1.05)} Q ${F(d + wide - 14 * k, 0)} ${F(d + wide, -w * 1.05)} Z`;
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}g`}
          gradientUnits="userSpaceOnUse"
          x1={E.x + l.x * hi}
          y1={E.y + l.y * hi}
          x2={E.x + l.x * lo}
          y2={E.y + l.y * lo}
        >
          <stop offset="0" stopColor={mixHex(colors.body, colors.lit, 0.8)} />
          <stop
            offset="0.4"
            stopColor={mixHex(colors.body, colors.lit, 0.42)}
          />
          <stop offset="1" stopColor={colors.body} />
        </linearGradient>
        <linearGradient
          id={`${id}c`}
          gradientUnits="userSpaceOnUse"
          x1={W.x + l.x * w0}
          y1={W.y + l.y * w0}
          x2={W.x - l.x * w0}
          y2={W.y - l.y * w0}
        >
          <stop offset="0.2" stopColor={colors.cuff} />
          <stop offset="1" stopColor={mixHex(colors.cuff, colors.body, 0.7)} />
        </linearGradient>
        {blendShoulder && (
          <>
            <linearGradient
              id={`${id}f`}
              gradientUnits="userSpaceOnUse"
              x1={S.x - u.x * r0}
              y1={S.y - u.y * r0}
              x2={S.x + u.x * r0 * 0.95}
              y2={S.y + u.y * r0 * 0.95}
            >
              <stop offset="0.08" stopColor="#fff" stopOpacity={0} />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <mask
              id={`${id}m`}
              maskUnits="userSpaceOnUse"
              x={Math.min(S.x, E.x, W.x) - 400}
              y={Math.min(S.y, E.y, W.y) - 400}
              width={Math.abs(S.x - W.x) + Math.abs(E.x - S.x) + 900}
              height={Math.abs(S.y - W.y) + Math.abs(E.y - S.y) + 900}
            >
              <rect
                x={-9000}
                y={-9000}
                width={18000}
                height={18000}
                fill={`url(#${id}f)`}
              />
            </mask>
          </>
        )}
        {folds && (
          <>
            <clipPath id={`${id}a`}>
              {arm.map((d) => (
                <path key={d} d={d} />
              ))}
            </clipPath>
            <radialGradient
              id={`${id}s`}
              gradientUnits="userSpaceOnUse"
              cx={0}
              cy={0}
              r={1}
            >
              <stop offset="0" stopColor={dark} stopOpacity={0.3} />
              <stop offset="0.45" stopColor={dark} stopOpacity={0.12} />
              <stop offset="1" stopColor={dark} stopOpacity={0} />
            </radialGradient>
          </>
        )}
        <clipPath id={`${id}h`}>
          <path
            d={
              hanging
                ? `M ${F(far, -wide)} L ${F(4000, -wide)} L ${F(4000, -4000)} L ${F(-4000, -4000)} L ${F(-4000, 4000)} L ${F(4000, 4000)} L ${F(4000, wide)} L ${F(far, wide)} Z`
                : `M ${F(far, -4000)} L ${F(far, 4000)} L ${F(-4000, 4000)} L ${F(-4000, -4000)} Z`
            }
          />
        </clipPath>
      </defs>
      {/* ruka; kůže pod rukávem nesmí vyčnívat za loket */}
      <g clipPath={`url(#${id}h)`}>
        <Hand
          {...h}
          name={pose}
          t={t}
          wristBend={bend * (h.flip ? -1 : 1)}
          sleeve="zadny"
          warm={h.warm ?? rim}
          cuffAt={(c0 - (coat ? 24 : 4) * k) / k}
        />
      </g>
      {coat && (
        <path d={band(c0 - 24 * k, cw, w0 * 0.9)} fill={`url(#${id}c)`} />
      )}
      {/* hrana světla a stínu jen po obvodu celé paže */}
      <g mask={blendShoulder ? `url(#${id}m)` : undefined}>
        <g transform={`translate(${-l.x * 4} ${-l.y * 4})`} opacity={0.42}>
          {arm.map((d) => (
            <path key={d} d={d} fill="#120a06" />
          ))}
        </g>
        <g
          transform={`translate(${l.x * 3.5} ${l.y * 3.5})`}
          opacity={0.55 * glow}
        >
          {arm.map((d) => (
            <path key={d} d={d} fill={rim} />
          ))}
        </g>
        {arm.map((d) => (
          <path key={d} d={d} fill={`url(#${id}g)`} />
        ))}
      </g>
      {folds && (
        <g clipPath={`url(#${id}a)`}>
          <circle r={1} transform={crook} fill={`url(#${id}s)`} />
          <g fill={dark} opacity={0.27}>
            <path d={fold(r1 * 2.45, m * 0.85, r1 * 0.1, r1 * 0.5)} />
            <path d={fold(r1 * 3.4, m * 1.45, r1 * 0.12, r1 * 0.75)} />
            <path d={fold(r1 * 4.7, m * 0.9, r1 * 0.09, r1 * 0.6)} />
          </g>
        </g>
      )}
      {/* záhyby v ohbí a na předloktí */}
      <g fill={dark} opacity={0.42}>
        <path d={crease(1, r1 * 1.05, r1 * 0.16, 0.98)} />
        <path d={crease(-1, r1 * 0.85, r1 * 0.13, 0.94)} />
        <path d={crease(0.25, r1 * 0.8, r1 * 0.1, 0.99)} />
        {!bare && (
          <path
            d={`M ${F(c0 + cw + 8 * k, w0 * 0.55)} Q ${F(c0 + cw + 40 * k, w0 * 0.35)} ${F(c0 + cw + 78 * k, w0 * 0.42)} Q ${F(c0 + cw + 40 * k, w0 * 0.24)} ${F(c0 + cw + 8 * k, w0 * 0.55)} Z M ${F(c0 + cw + 8 * k, -w0 * 0.3)} Q ${F(c0 + cw + 46 * k, -w0 * 0.36)} ${F(c0 + cw + 90 * k, -w0 * 0.2)} Q ${F(c0 + cw + 46 * k, -w0 * 0.48)} ${F(c0 + cw + 8 * k, -w0 * 0.3)} Z`}
          />
        )}
      </g>
      {!coat && (
        <g>
          <path
            d={band(c0 - 4 * k, cw, bare ? w0 * 1.1 : w0)}
            fill="#120a06"
            opacity={0.4}
            transform={`translate(${f.x * 5} ${f.y * 5})`}
          />
          <path
            d={band(c0 - 4 * k, cw, bare ? w0 * 1.1 : w0)}
            fill={`url(#${id}c)`}
          />
        </g>
      )}
    </g>
  );
};
