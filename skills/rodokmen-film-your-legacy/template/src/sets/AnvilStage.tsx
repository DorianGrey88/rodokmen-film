/**
 * Kovadlina zblízka: přes tvar z ForgeSet přidá horní plochu v perspektivě, důlky, otlučené hrany a okuje.
 * Vydrží přiblížení kolem 5×. K tomu dřevěný sloup za ní. Kreslí se uvnitř <svg>, souřadnice kulisy ForgeSet.
 *   <ForgeSet … work="nic" anvil={false} foreground={false} />        // dílna jen jako pozadí, klidně v jiné kameře a rozostřená
 *   <AnvilStage fire={0.6} lamp={{ x: 1470, y: 820, color: "#f47d22", power: 0.8 }} />   // věci leží na y = FACE_Y
 */
import React, { useId } from "react";
import { interpolateColors, random } from "remotion";
import { FORGE } from "./ForgeSet";
import type { Pt } from "../lib/camera";

/** kde kovadlina stojí (viz Anvil) a výška, na které na dráze leží věci */
export const ANVIL = { x: FORGE.strike.x - 40, y: FORGE.strike.y + 24 };
export const FACE_Y = ANVIL.y + 5;

const FACE =
  "M -340 -15 H 206 C 296 -12 368 14 420 44 C 360 36 280 24 200 19 H -362 C -363 14 -346 -8 -340 -15 Z";
const BODY =
  "M -362 19 L -340 -15 H 206 C 300 -12 372 16 420 44 C 350 74 270 84 200 86 C 150 92 120 118 124 150 L 170 190 H -160 L -112 150 C -112 112 -170 84 -362 70 Z";
/** osvětlený spodek rohu a krk: srpek uvnitř obrysu, na koncích do ztracena */
const RIM =
  "M 420 44 C 350 74 270 84 200 86 C 150 92 120 118 124 150 L 170 190 L 158 190 L 114 153 C 108 112 146 84 198 79 C 268 76 344 66 420 44 Z";
const STUMP =
  "M -186 190 H 196 C 200 340 212 480 226 700 H -216 C -204 480 -192 340 -186 190 Z";

const DENTS = Array.from({ length: 19 }, (_, i) => {
  const r = (q: string) => random(`dulek${i}${q}`);
  const d = r("d");
  return {
    x: -250 + 440 * ((i + 0.15 + 0.7 * r("x")) / 19),
    y: -10 + 24 * d,
    rx: (5.5 + 8 * r("r") ** 2) * (0.8 + 0.3 * d),
    ry: 0.9 + 1.1 * r("s"),
  };
});
const GRAIN = Array.from({ length: 15 }, (_, i) => {
  const r = (q: string) => random(`leta${i}${q}`);
  return {
    x: -178 + 25 * i + 12 * r("x"),
    b: 10 * (r("b") - 0.5),
    w: 1.5 + 4 * r("w") ** 2,
  };
});
const NICKS = Array.from({ length: 11 }, (_, i) => {
  const r = (q: string) => random(`hrana${i}${q}`);
  return {
    x: -345 + 545 * ((i + r("x")) / 11),
    w: 9 + 18 * r("w"),
    h: 1 + 1.7 * r("h"),
  };
});
const SCALE = Array.from({ length: 30 }, (_, i) => {
  const r = (q: string) => random(`okuje${i}${q}`);
  return {
    x: 40 + (r("x") + r("x2") - 1) * 170,
    y: -9 + 24 * r("y"),
    w: 1 + 2.1 * r("w"),
    a: 60 * (r("a") - 0.5),
    // po které ráně tam přibyla
    n: Math.floor(r("n") * 5),
  };
});

export const AnvilStage: React.FC<{
  /** výheň zprava 0–1 */
  fire: number;
  /** žhavé železo jako lampa: místo v kulise, barva a síla 0–1 */
  lamp: Pt & { color: string; power: number };
  /** kudy po dráze jede odlesk (x v kulise) a jak je silný */
  sweep?: { x: number; power: number };
  /** kolik ran už dopadlo do železa: přibývá okují */
  strikes?: number;
}> = ({ fire, lamp, sweep = { x: 0, power: 0 }, strikes = 0 }) => {
  const id = `ko${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const lx = lamp.x - ANVIL.x;
  const ly = lamp.y - ANVIL.y;
  const sx = sweep.x - ANVIL.x;
  const shine = (x: number) =>
    Math.min(
      1,
      0.2 * fire +
        lamp.power * Math.exp(-(((x - lx) / 120) ** 2)) +
        sweep.power * Math.exp(-(((x - sx) / 80) ** 2)),
    );
  const near = Math.max(0, 1 + Math.min(0, ly) / 170);
  return (
    <g>
      <g transform={`translate(${ANVIL.x} ${ANVIL.y})`}>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0.12">
            <stop offset="0" stopColor="#1d1915" />
            <stop offset="0.5" stopColor="#38302a" />
            <stop
              offset="0.82"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#40372f", "#7c5436"],
              )}
            />
            <stop
              offset="1"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#40372f", "#b0713f"],
              )}
            />
          </linearGradient>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3d352e" />
            <stop
              offset="0.45"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#4d443b", "#6d553f"],
              )}
            />
            <stop
              offset="0.8"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#584d42", "#b27d4d"],
              )}
            />
            <stop
              offset="1"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#574c41", "#e09a58"],
              )}
            />
          </linearGradient>
          <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0805" stopOpacity={0} />
            <stop offset="0.55" stopColor="#0d0805" stopOpacity={0.28} />
            <stop offset="1" stopColor="#0d0805" stopOpacity={0.62} />
          </linearGradient>
          <radialGradient
            id={`${id}l`}
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={1}
            gradientTransform={`translate(${lx} ${Math.min(ly, 2) * 0.25 + 4}) scale(${190 + 120 * (1 - near)} ${46 + 40 * (1 - near)})`}
          >
            <stop offset="0" stopColor={lamp.color} stopOpacity={0.95} />
            <stop offset="0.3" stopColor={lamp.color} stopOpacity={0.5} />
            <stop offset="1" stopColor={lamp.color} stopOpacity={0} />
          </radialGradient>
          <radialGradient
            id={`${id}s`}
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={1}
            gradientTransform={`translate(${sx} 2) scale(120 40)`}
          >
            <stop offset="0" stopColor="#ffd9a0" stopOpacity={0.75} />
            <stop offset="1" stopColor="#ffb466" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}p`} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#8a6d52" stopOpacity={0.6} />
            <stop offset="1" stopColor="#8a6d52" stopOpacity={0} />
          </linearGradient>
          <linearGradient
            id={`${id}r`}
            gradientUnits="userSpaceOnUse"
            x1={60}
            y1={0}
            x2={330}
            y2={0}
          >
            <stop offset="0" stopColor="#ffae5e" stopOpacity={0} />
            <stop offset="0.45" stopColor="#ffae5e" stopOpacity={0.75} />
            <stop offset="1" stopColor="#ffc484" stopOpacity={0.95} />
          </linearGradient>
          <linearGradient
            id={`${id}w`}
            gradientUnits="userSpaceOnUse"
            x1={-200}
            y1={0}
            x2={215}
            y2={0}
          >
            <stop offset="0" stopColor="#170e08" />
            <stop offset="0.55" stopColor="#2e1c12" />
            <stop
              offset="1"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#3a2416", "#8a5230"],
              )}
            />
          </linearGradient>
          <linearGradient
            id={`${id}o`}
            gradientUnits="userSpaceOnUse"
            x1={-200}
            y1={0}
            x2={215}
            y2={0}
          >
            <stop offset="0" stopColor="#211c18" />
            <stop offset="0.6" stopColor="#3d352e" />
            <stop
              offset="1"
              stopColor={interpolateColors(
                fire,
                [0, 1],
                ["#4a4038", "#a06a42"],
              )}
            />
          </linearGradient>
          <clipPath id={`${id}cw`}>
            <path d={STUMP} />
          </clipPath>
          <clipPath id={`${id}c`}>
            <path d={BODY} />
          </clipPath>
          <clipPath id={`${id}cf`}>
            <path d={FACE} />
          </clipPath>
        </defs>
        {/* špalek: kmen s obručí, zprava ho hladí výheň */}
        <path d={STUMP} fill={`url(#${id}w)`} />
        <g clipPath={`url(#${id}cw)`}>
          {GRAIN.map((g, i) => (
            <path
              key={i}
              d={`M ${g.x} 190 C ${g.x + g.b} 330 ${g.x * 1.06 - g.b} 480 ${g.x * 1.13} 700 L ${g.x * 1.13 + g.w} 700 C ${g.x * 1.06 - g.b + g.w * 1.6} 480 ${g.x + g.b + g.w} 330 ${g.x + 1} 190 Z`}
              fill={g.x > 90 ? "#1d1009" : "#0e0805"}
              opacity={0.5}
            />
          ))}
          <path
            d="M -230 190 H 240 V 206 H -230 Z"
            fill="#0a0503"
            opacity={0.6}
          />
          <path
            d="M -230 222 C -80 230 90 230 240 222 V 254 C 90 262 -80 262 -230 254 Z"
            fill={`url(#${id}o)`}
          />
          <path
            d="M -230 222 C -80 230 90 230 240 222 V 226 C 90 234 -80 234 -230 226 Z"
            fill={`url(#${id}r)`}
            opacity={0.8}
          />
          <path
            d="M -230 254 C -80 262 90 262 240 254 V 268 C 90 276 -80 276 -230 268 Z"
            fill="#080402"
            opacity={0.5}
          />
        </g>
        <path d={BODY} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}c)`}>
          {/* velké plochy, jak ji kdysi překovali: nahoře chytí světlo, dolů se ztratí */}
          <path
            d="M -362 22 L -226 22 L -256 92 L -362 82 Z"
            fill={`url(#${id}p)`}
            opacity={0.5}
          />
          <path
            d="M -128 22 L 34 22 L -4 120 L -112 108 Z"
            fill={`url(#${id}p)`}
            opacity={0.24}
          />
          <path
            d="M 92 22 L 330 26 L 200 94 L 124 116 Z"
            fill={`url(#${id}p)`}
            opacity={0.22 + 0.3 * fire}
          />
          <rect
            x={-380}
            y={16}
            width={820}
            height={180}
            fill={`url(#${id}d)`}
          />
          <path d={RIM} fill={`url(#${id}r)`} opacity={0.35 + 0.65 * fire} />
          {/* navařená ocelová deska: tmavší spára pod dráhou */}
          <path
            d="M -362 42 C -250 45 -120 40 20 43 C 110 45 220 46 330 57"
            stroke="#0f0a07"
            strokeWidth={1.6}
            fill="none"
            opacity={0.4}
          />
          <path
            d={BODY}
            fill={`url(#${id}l)`}
            opacity={0.62 * lamp.power * near}
          />
        </g>
        {/* dráha */}
        <path d={FACE} fill={`url(#${id}f)`} />
        <g clipPath={`url(#${id}cf)`}>
          <path
            d="M -362 -16 H 420 V -7 H -362 Z"
            fill="#140d09"
            opacity={0.22}
          />
          <path d={FACE} fill={`url(#${id}l)`} opacity={lamp.power} />
          <path d={FACE} fill={`url(#${id}s)`} opacity={sweep.power} />
          {/* hranatý otvor pro nástroje u paty */}
          <path d="M -296 -8 L -270 -8 L -273 6 L -301 6 Z" fill="#0a0604" />
          <path
            d="M -301 6 L -273 6"
            stroke="#caa074"
            strokeWidth={1.4}
            opacity={0.5}
          />
          {DENTS.map((d, i) => (
            <g key={i} transform={`translate(${d.x} ${d.y})`}>
              <ellipse rx={d.rx} ry={d.ry} fill="#160e09" opacity={0.42} />
              <path
                d={`M ${-d.rx * 0.9} ${d.ry * 0.5} Q 0 ${d.ry * 1.9} ${d.rx * 0.9} ${d.ry * 0.5}`}
                stroke="#ffd7a2"
                strokeWidth={0.9}
                fill="none"
                strokeLinecap="round"
                opacity={0.12 + 0.75 * shine(d.x)}
              />
            </g>
          ))}
        </g>
        {/* přední hrana: světlý lem přerušený otlučenými místy */}
        <path
          d="M -361 19 H 200 C 280 24 360 36 418 44"
          stroke="#e8b27a"
          strokeWidth={2}
          fill="none"
          opacity={0.26 + 0.4 * fire}
        />
        <path
          d="M -361 19 H 200"
          stroke={`url(#${id}l)`}
          strokeWidth={3}
          opacity={lamp.power * near}
        />
        <path
          d="M -361 19 H 200"
          stroke={`url(#${id}s)`}
          strokeWidth={3}
          opacity={sweep.power}
        />
        {NICKS.map((n, i) => (
          <g key={i} transform={`translate(${n.x} 19)`}>
            <path
              d={`M ${-n.w / 2} -1.2 L ${-n.w * 0.2} ${n.h} L ${n.w * 0.25} ${n.h * 0.8} L ${n.w / 2} -1.2 Z`}
              fill="#1a120d"
              opacity={0.85}
            />
            <path
              d={`M ${-n.w * 0.2} ${n.h} L ${n.w * 0.25} ${n.h * 0.8} L ${n.w / 2} -0.6`}
              stroke="#ffcf95"
              strokeWidth={0.9}
              fill="none"
              opacity={0.2 + 0.7 * shine(n.x)}
            />
          </g>
        ))}
        {/* okuje kolem místa, kam se tluče */}
        {SCALE.filter((s) => s.n < strikes).map((s, i) => (
          <path
            key={i}
            d={`M ${-s.w} 0 L ${-s.w * 0.2} ${-s.w * 0.35} L ${s.w} ${-s.w * 0.1} L ${s.w * 0.3} ${s.w * 0.35} Z`}
            transform={`translate(${s.x} ${s.y}) rotate(${s.a * 0.4})`}
            fill={i % 4 ? "#17100c" : "#8b7059"}
            opacity={0.85}
          />
        ))}
      </g>
    </g>
  );
};

/** kde dubový sloup stojí, když scéna neřekne jinak (x = střed) */
export const POST = { x: 1345, w: 210 };
/** Dubový sloup za kovadlinou, tesaný sekerou. */
export const OakPost: React.FC<{
  fire: number;
  lamp: Pt & { power: number };
  x?: number;
  w?: number;
}> = ({ fire, lamp, x: px = POST.x, w: pw = POST.w }) => {
  const id = `sl${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [l, r] = [px - pw / 2, px + pw / 2];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a100a" />
          <stop offset="0.6" stopColor="#38241a" />
          <stop
            offset="1"
            stopColor={interpolateColors(fire, [0, 1], ["#3b271a", "#6b4227"])}
          />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9713d" stopOpacity={0} />
          <stop offset="0.6" stopColor="#b9713d" stopOpacity={0.4} />
          <stop offset="1" stopColor="#e39a5a" stopOpacity={0.85} />
        </linearGradient>
        <radialGradient
          id={`${id}l`}
          gradientUnits="userSpaceOnUse"
          cx={lamp.x}
          cy={lamp.y}
          r={230}
        >
          <stop offset="0" stopColor="#f0923c" stopOpacity={0.7} />
          <stop offset="0.5" stopColor="#a04a1c" stopOpacity={0.28} />
          <stop offset="1" stopColor="#5a2410" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <rect x={l} y={-200} width={pw} height={1600} />
        </clipPath>
      </defs>
      <rect x={l} y={-200} width={pw} height={1600} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        {/* mělké zářezy po sekeře: světlá ploška nahoře, stín pod ní */}
        {Array.from({ length: 34 }).map((_, i) => {
          const q = (k: string) => random(`sekera${i}${k}`);
          const x = l + 14 + (pw - 60) * q("x");
          const y = 280 + i * 24 + 12 * q("y");
          const w = 60 + 70 * q("w");
          return (
            <path
              key={i}
              d={`M ${x} ${y} C ${x + w * 0.25} ${y - 9} ${x + w * 0.8} ${y - 6} ${x + w} ${y + 2} C ${x + w * 0.8} ${y + 9} ${x + w * 0.2} ${y + 8} ${x} ${y} Z`}
              fill={i % 2 ? "#0e0805" : "#8a5a36"}
              opacity={i % 2 ? 0.24 : 0.1 + 0.08 * fire}
            />
          );
        })}
        <path
          d={`M ${l + 52} -200 C ${l + 58} 200 ${l + 44} 480 ${l + 55} 610 C ${l + 60} 800 ${l + 48} 1000 ${l + 53} 1400 L ${l + 58} 1400 C ${l + 54} 1000 ${l + 68} 800 ${l + 61} 610 C ${l + 50} 480 ${l + 64} 200 ${l + 57} -200 Z`}
          fill="#0c0704"
          opacity={0.7}
        />
        <rect
          x={r - 34}
          y={-200}
          width={34}
          height={1600}
          fill={`url(#${id}h)`}
          opacity={0.25 + 0.6 * fire}
        />
        <rect
          x={l}
          y={-200}
          width={pw}
          height={1600}
          fill={`url(#${id}l)`}
          opacity={lamp.power}
        />
      </g>
    </g>
  );
};
