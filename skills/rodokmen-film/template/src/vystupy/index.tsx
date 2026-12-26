/**
 * Vstup pro výstupy kromě filmu: upoutávka na výšku, obrázky do knížky a vpálené titulky. Schválně oddělený od src/index.ts,
 * aby chyba v upoutávce nerozbila film. Prohlížení: npm run dev:vystupy
 */
import React from "react";
import { Composition, registerRoot } from "remotion";
import { script } from "../lib/data";
import { Placeholder } from "../scenes/Placeholder";
import { registr } from "../scenes/registr";
import { VYSKA, casyUpoutavky, type Upoutavka as Plan } from "./plan";
import { bezTextu, snimku } from "./scenaBezTextu";
import { Upoutavka } from "./Upoutavka";
import { VpaleneTitulky, type VpaleneProps } from "./VpaleneTitulky";

/** Prázdný plán: skutečný přichází z data/upoutavka.json přes skript, protože soubor nemusí existovat. */
const vzor: Plan = {
  pointa: "",
  neprozradit: [],
  zabery: script.scenes.slice(0, 1).map((s) => ({
    scena: s.id,
    od: 0,
    delka: 3,
    kamera: [{ s: 0, x: 960, y: 540, z: 1.8 }],
    text: "",
  })),
  karta: { nazev: "", delka: 3 },
};
// seznam scén filmu dřív, než k nim přibudou kopie bez textu
const sceny = [...script.scenes];

const Vystupy: React.FC = () => (
  <>
    <Composition
      id="upoutavka"
      component={Upoutavka}
      fps={script.fps}
      width={VYSKA.w}
      height={VYSKA.h}
      durationInFrames={90}
      defaultProps={{ plan: vzor, zona: false }}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(
          1,
          Math.round(casyUpoutavky(props.plan).celkem * script.fps),
        ),
      })}
    />
    <Composition
      id="titulky"
      component={VpaleneTitulky}
      fps={script.fps}
      width={script.width}
      height={script.height}
      durationInFrames={1}
      defaultProps={{ video: "", titulky: [], snimku: 1 } as VpaleneProps}
      calculateMetadata={({ props }) => ({ durationInFrames: props.snimku })}
    />
    {sceny.map((s) => (
      <Composition
        key={s.id}
        id={`obraz-${s.id}`}
        component={registr[s.component] ?? Placeholder}
        fps={script.fps}
        width={script.width}
        height={script.height}
        durationInFrames={snimku(s.id)}
        defaultProps={{
          sceneId: bezTextu(s.id).id,
          durationInFrames: snimku(s.id),
        }}
      />
    ))}
  </>
);
registerRoot(Vystupy);
