/**
 * Žena v zástěře, která přijde těsně před kameru, vezme mezi dva prsty drobnou věc, zvedne ji proti světlu a odnese v dlani.
 * Kreslí se v souřadnicích obrazu 1920 × 1080, tvář není vidět. t = 0 je snímek, kdy prsty věc sevřou; od té chvíle ji
 * kreslí `carry` v místě mezi prsty. V obraze je asi od t = −32 do 56 (snímky při 30 za vteřinu).
 *   <PasserBy t={frame - kdy} at={toScreen(cam, vec)} carry={(p) => <Vec {...p} />} />     // at = kde věc leží na obrazovce
 * Od snímku t = 0 věc v kulise nekresli, jinak bude dvakrát. Velikost věci srovnej s prstem: prsten je asi tak široký jako
 * bříško prstu (FYZ-08). Ruka smí do obrazu až zároveň s tělem (POS-10), proto dráhu ruky neměň bez dráhy postavy.
 */
import React, { useId } from "react";
import {
  FACE_TONE,
  mixHex,
  skinOf,
  type HandSkin,
} from "../components/cinema/Hands";
import { clamp01, curve, lerp, smooth, type Pt } from "../lib/camera";
import { JointedArm } from "./ArmSet";

/** velikost ruky těsně před kamerou */
const HAND = 1.2;
const BODY = 1.25;
const STEP = Math.PI / 15;

const OUTFIT = {
  skirt: "#1c110b",
  skirtLit: "#9a5a32",
  apron: "#5a4230",
  apronLit: "#b98a60",
  belt: "#3a281c",
  sleeve: { body: "#1d120c", lit: "#6a4128", cuff: "#7a5234" },
  /** světlý lem na straně ke světlu (zprava) */
  rim: "#ff9a4a",
};

export const PasserBy: React.FC<{
  t: number;
  at: Pt;
  carry: (p: Pt & { lean: number; size: number }) => React.ReactNode;
  tone?: HandSkin;
  outfit?: Partial<typeof OUTFIT>;
}> = ({
  t,
  at,
  carry,
  tone = skinOf(mixHex(FACE_TONE, "#1a0d07", 0.4), "zena"),
  outfit,
}) => {
  const id = `pb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const o = { ...OUTFIT, ...outfit };
  if (t < -46 || t > 62) return null;
  // přijde, u věci zpomalí, a teprve když věc drží, vykročí dál
  const x =
    at.x +
    curve(t, [
      [-46, -1900],
      [-10, -700],
      [22, -600],
      [31, -410],
      [58, 1500],
    ]);
  const walk = 1 - smooth(-16, -4, t) + smooth(22, 34, t);
  const bob = -11 * walk * Math.abs(Math.sin(STEP * (t + 4)));
  const sway = 26 * walk * Math.sin(STEP * (t + 4));
  // ruka: sjede k věci, na pár snímků se u ní zastaví, sevře ji, zvedne proti světlu a stáhne k tělu
  const home = { x: x + 150, y: 700 + bob };
  const reach = {
    x: curve(t, [
      [-26, at.x - 420],
      [-6, at.x - 6],
      [3, at.x],
      [14, at.x + 128],
      [28, at.x + 152],
    ]),
    y: curve(t, [
      [-26, at.y - 210],
      [-6, at.y - 14],
      [-1, at.y - 5],
      [3, at.y - 5],
      [14, at.y - 150],
      [28, at.y - 162],
    ]),
  };
  // než po věci sáhne, jde ruka s tělem: do obrazu vstoupí zároveň s ním
  const off = smooth(26, 42, t) + 1 - smooth(-24, -7, t);
  const p = { x: lerp(reach.x, home.x, off), y: lerp(reach.y, home.y, off) };
  // shora bříšky dolů, proti ohni se zápěstí vytočí a prsten drží na koncích prstů
  const turn = curve(t, [
    [-26, 4],
    [-4, 14],
    [3, 14],
    [15, -46],
    [27, -50],
    [42, 16],
  ]);
  const shoulder = { x: x + 90, y: -230 + bob };
  // loket: dva články stejné délky, ohýbá se dozadu; rameno jde s tělem, takže se za rukou opozdí
  const RAD = Math.PI / 180;
  const from = (px: number, py: number) => ({
    x: p.x + px * Math.cos(turn * RAD) - py * Math.sin(turn * RAD),
    y: p.y + px * Math.sin(turn * RAD) + py * Math.cos(turn * RAD),
  });
  const wrist = from(-200, -75);
  const [dx, dy] = [wrist.x - shoulder.x, wrist.y - shoulder.y];
  const L = Math.hypot(dx, dy);
  const out = Math.sqrt(Math.max(0, 540 ** 2 - (L / 2) ** 2));
  const elbow = {
    x: shoulder.x + dx / 2 - (dy / L) * out,
    y: shoulder.y + dy / 2 + (dx / L) * out,
  };
  const hem = (px: number) => px + sway;
  // do dlaně: prsten zajede za prsty
  const palm = smooth(27, 35, t);
  const ring = {
    // střed prstenu je kousek před bříšky, drží ho za okraj
    ...from(-75 * palm, lerp(lerp(5, 70, smooth(1, 12, t)), -30, palm)),
    lean: lerp(0.27, 0.94, smooth(2, 13, t)) * (1 - 0.6 * palm),
    size: 1 + 0.08 * smooth(2, 13, t),
  };
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mixHex(o.skirt, "#000000", 0.55)} />
          <stop offset="0.7" stopColor={o.skirt} />
          <stop offset="0.94" stopColor={mixHex(o.skirt, o.skirtLit, 0.36)} />
          <stop offset="1" stopColor={o.skirtLit} />
        </linearGradient>
        <linearGradient id={`${id}z`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mixHex(o.apron, "#000000", 0.55)} />
          <stop offset="0.7" stopColor={o.apron} />
          <stop offset="1" stopColor={o.apronLit} />
        </linearGradient>
      </defs>
      <g
        transform={`translate(${x} ${bob}) scale(${BODY} 1)`}
        style={{ filter: "blur(5px)" }}
      >
        {/* sukně: v pase úzká, dole široká, lem se opožďuje za krokem */}
        <path
          d={`M -170 -60 C -200 120 ${hem(-330)} 520 ${hem(-400)} 1200 H ${hem(380)} C ${hem(350)} 700 210 140 176 -60 Z`}
          fill={`url(#${id}s)`}
        />
        {[-0.62, -0.3, 0.02].map((q, i) => (
          <path
            key={q}
            d={`M ${170 * q} 40 C ${200 * q - 14} 300 ${hem(330 * q)} 640 ${hem(400 * q)} 1200 H ${hem(400 * q + 44 + 10 * i)} C ${hem(330 * q + 20)} 640 ${200 * q + 6} 300 ${170 * q + 5} 40 Z`}
            fill="#060302"
            opacity={0.55}
          />
        ))}
        {/* zástěra vpředu, světlejší plátno */}
        <path
          d={`M 60 -40 C 60 200 ${hem(70)} 520 ${hem(84)} 900 C ${hem(180)} 930 ${hem(280)} 925 ${hem(352)} 896 C ${hem(320)} 600 214 150 178 -40 Z`}
          fill={`url(#${id}z)`}
        />
        <path
          d={`M 120 0 C 140 240 ${hem(170)} 560 ${hem(196)} 916 H ${hem(222)} C ${hem(196)} 560 158 240 128 0 Z`}
          fill="#1a100a"
          opacity={0.5}
        />
        <path
          d="M -176 -50 C -60 -24 80 -24 184 -52 L 186 -8 C 80 22 -60 22 -182 -4 Z"
          fill={o.belt}
        />
        {/* protisvit výhně po přední hraně, ať se postava neslije se šerem */}
        <path
          d={`M 180 -40 C 214 150 ${hem(322)} 600 ${hem(354)} 896 C ${hem(364)} 990 ${hem(374)} 1090 ${hem(380)} 1200 H ${hem(371)} C ${hem(364)} 1090 ${hem(354)} 990 ${hem(343)} 896 C ${hem(311)} 600 205 150 172 -40 Z`}
          fill={o.rim}
          opacity={0.75}
        />
      </g>
      <g style={{ filter: "blur(1.4px)" }}>
        {t >= 0 && carry(ring)}
        <JointedArm
          pose="pinch"
          t={clamp01(smooth(-7, 1, t))}
          x={p.x}
          y={p.y}
          scale={HAND}
          rotate={turn}
          flip
          tone={tone}
          shoulder={shoulder}
          elbow={elbow}
          r={[128, 100]}
          colors={o.sleeve}
          rim={o.rim}
          light={-10}
          glow={0.95}
        />
      </g>
    </svg>
  );
};
