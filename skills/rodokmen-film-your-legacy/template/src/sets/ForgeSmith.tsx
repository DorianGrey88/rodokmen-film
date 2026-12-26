/**
 * Kovář u kovadliny. Vrací tři vrstvy, které patří do slotů ForgeSet, aby ruce ležely správně před i za železem:
 *
 *   const smith = forgeSmith({ frame, hits, person: PEOPLE.kovar1780 });
 *   <ForgeSet frame={frame} fire={1} iron={1} {...smith} />
 *
 * hits = snímky, ve kterých kladivo dopadne (z kotev). Mezi nimi se kladivo samo zvedá, tělo i hlava jdou s ním.
 * rest 0–1 = kleštěmi stáhne železo stranou, položí kladivo naplocho na volnou kovadlinu a ruku stáhne k tělu (dej tomu asi 3 s).
 * swing 0–1 = jak vysoko se kladivo zvedá; v těsném záběru zmenši, ať z obrazu nezmizí.
 */
import { interpolate } from "remotion";
import { HAND_TONES, type HandSkin } from "../components/cinema/Hands";
import { Person, type PersonProps } from "../components/cinema/Portraits";
import { SmithHammer } from "../components/cinema/Props";
import { clamp, lerp, smooth } from "../lib/camera";
import { JointedArm, shoulderOf } from "./ArmSet";
import { FORGE, Sparks, hammerLift } from "./ForgeSet";

/** plátěná košile ve světle výhně */
const SHIRT = { body: "#4b3324", lit: "#b98058", cuff: "#c9935f" };
/** měřítko kladiva a o kolik drží ruka násadu dál od hlavy */
const HS = 1.02;
const HOLD = 74;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const forgeSmith = ({
  frame,
  hits,
  person,
  rest = 0,
  swing = 1,
  light = 0.95,
  hand: tone = HAND_TONES.prace,
  shirt = SHIRT,
  sparks = true,
}: {
  frame: number;
  hits: number[];
  /** vzhled a hra tváře; přepíše i sklon hlavy a pohled */
  person: Partial<PersonProps>;
  rest?: number;
  swing?: number;
  light?: number;
  hand?: HandSkin;
  shirt?: { body: string; lit: string; cuff: string };
  sparks?: boolean;
}) => {
  const lift = hammerLift(frame, hits) * swing * (1 - rest);
  const { strike, smith } = FORGE;
  // nejdřív pryč se železem, pak kladivo na volnou plochu, nakonec ruka
  const away = smooth(0, 0.34, rest);
  const lying = smooth(0.3, 0.64, rest);
  const leave = smooth(0.68, 1, rest);
  const hover = 46 * Math.sin(Math.PI * clamp01(rest / 0.64));
  const workShift = {
    x: -330 * away,
    y: 130 * away ** 2 - 26 * Math.sin(Math.PI * away),
  };
  const man = {
    x: smith.x - 50 - 24 * lift,
    y: smith.y - 8 * lift,
    scale: 1.5,
  };
  // předloktí se zvedá kolem lokte: nahoře je ruka blíž k hlavě a kladivo míří vzhůru
  const grip = {
    tilt: lerp(7 - 58 * lift, -2.4, lying),
    x: lerp(strike.x - (344 + HOLD) * HS - 74 * lift, strike.x - 300, lying),
    y: lerp(strike.y - 178 - 176 * lift, strike.y + 7, lying) - hover,
  };
  const hand = {
    x: grip.x - leave * 210,
    y: grip.y + leave * 250,
    tilt: grip.tilt + leave * 24,
    grip: 1 - 0.7 * Math.min(1, leave * 5),
  };
  const shoulder = shoulderOf(man);
  // pravá paže: loket je vedle hrudi zhruba ve výšce pěsti, jinak by se zápěstí muselo zlomit
  const elbow = {
    x: shoulder.x + 262 - 10 * lift - leave * 40,
    y: shoulder.y - 44 - 34 * lift + 20 * lying + leave * 130,
  };
  const glow = 0.75 * light * (1 - rest);
  // stín dotyku, až kladivo dosedne
  const touch = smooth(0.55, 0.66, rest);
  return {
    workShift,
    behind: (
      <Person
        {...man}
        light={light}
        ambient={0.14}
        warm="#ff9a4a"
        chin={9 + 5 * rest - 5 * lift}
        gaze={-0.5 - 0.3 * rest}
        brow={-0.3 * rest}
        {...person}
        arm={false}
      />
    ),
    tongs: (
      // vzdálenější paže jde zpoza těla, dlaň drží kleště shora
      <JointedArm
        pose="grip"
        t={1}
        x={strike.x - 560 + workShift.x}
        y={strike.y + 136 + workShift.y}
        scale={0.88}
        rotate={-15}
        tone={tone}
        bare
        shoulder={{ x: man.x + 60 * man.scale, y: shoulder.y + 20 }}
        elbow={{
          x: strike.x - 800 + 0.6 * workShift.x,
          y: strike.y + 330 + 0.5 * workShift.y,
        }}
        r={[108, 94]}
        colors={shirt}
        rim="#ff9a4a"
        light={-20}
        glow={0.5 * light}
      >
        <rect x={-150} y={-15} width={300} height={30} rx={10} fill="#15100d" />
      </JointedArm>
    ),
    front: (
      <g>
        <g fill="#0e0805" opacity={0.55 * touch}>
          <ellipse cx={grip.x + 430} cy={strike.y + 33} rx={62} ry={7} />
          <ellipse cx={grip.x - 60} cy={strike.y + 34} rx={48} ry={5} />
        </g>
        <g
          transform={`translate(${grip.x} ${grip.y}) rotate(${grip.tilt}) scale(${-HS} ${HS})`}
        >
          <SmithHammer x={-HOLD} glow={glow} lying={lying} />
        </g>
        <JointedArm
          pose="hammer"
          t={hand.grip}
          x={hand.x}
          y={hand.y}
          scale={HS}
          rotate={hand.tilt}
          tone={tone}
          bare
          shoulder={shoulder}
          elbow={elbow}
          r={[88 * man.scale, 68 * man.scale]}
          colors={shirt}
          rim="#ff9a4a"
          light={-20}
          glow={0.9 * light}
        >
          {/* násada mezi dlaní a prsty, jen dokud ji ruka opravdu drží */}
          <g opacity={interpolate(leave, [0, 0.06], [1, 0], clamp)}>
            <g transform="scale(-1 1)">
              <SmithHammer x={-HOLD} glow={glow} lying={lying} />
            </g>
          </g>
        </JointedArm>
        {sparks && (
          <Sparks frame={frame} hits={hits} x={strike.x + 20} y={strike.y} />
        )}
      </g>
    ),
  };
};

/** Záblesk po posledním úderu 0–1 (do ForgeSet `flash`). */
export const strikeFlash = (frame: number, hits: number[], fps: number) =>
  Math.min(
    1,
    hits.reduce(
      (a, h) => a + (frame >= h ? Math.exp((-(frame - h) / fps) * 7) : 0),
      0,
    ),
  );
