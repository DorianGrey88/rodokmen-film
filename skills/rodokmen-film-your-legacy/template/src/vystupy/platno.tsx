/**
 * Plátno: díky němu jde tatáž scéna nakreslit do filmu na šířku i do upoutávky na výšku, pokaždé s vlastní kamerou.
 * Scéna, která to má umět, potřebuje dvě změny:
 *
 *   const platno = usePlatno();
 *   const cam = platno.kamera(camAt([...], frame));          // místo: const cam = camAt([...], frame);
 *   <AbsoluteFill style={platno.camStyle(cam)}>               // místo: style={camStyle(cam)}
 *
 * a tam, kde počítá polohu na obrazovce, `platno.toScreen` místo `toScreen`. Ve filmu se tím nezmění nic.
 * Potom ji zapiš do src/vystupy/registr.ts.
 */
import React, { createContext, useContext, type CSSProperties } from "react";
import {
  camStyle as camStyleFilm,
  toScreen as toScreenFilm,
  type Cam,
  type Pt,
} from "../lib/camera";
import { VYSKA } from "./plan";

export type Platno = {
  w: number;
  h: number;
  naVysku: boolean;
  /** kamera filmu → kamera pro tohle plátno */
  kamera: (cam: Cam) => Cam;
  camStyle: (c: Cam) => CSSProperties;
  toScreen: (c: Cam, p: Pt) => Pt;
};

const FILM: Platno = {
  w: 1920,
  h: 1080,
  naVysku: false,
  kamera: (cam) => cam,
  camStyle: camStyleFilm,
  toScreen: toScreenFilm,
};

const Kontext = createContext<Platno>(FILM);
export const usePlatno = () => useContext(Kontext);

const SX = VYSKA.w / 2;
const SY = VYSKA.h / 2;

/** Vše uvnitř se kreslí na výšku kamerou `cam`; kamera filmu se nepoužije. */
export const NaVysku: React.FC<{ cam: Cam; children: React.ReactNode }> = ({
  cam,
  children,
}) => (
  <Kontext.Provider
    value={{
      ...VYSKA,
      naVysku: true,
      kamera: () => cam,
      camStyle: (c) => ({
        ...camStyleFilm(c),
        transform: `translate(${SX - c.x * c.z}px, ${SY - c.y * c.z}px) scale(${c.z})`,
      }),
      toScreen: (c, p) => ({
        x: SX + (p.x - c.x) * c.z,
        y: SY + (p.y - c.y) * c.z,
      }),
    }}
  >
    {children}
  </Kontext.Provider>
);
