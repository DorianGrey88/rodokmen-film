/**
 * Upoutávka na výšku 1080 × 1920 podle data/upoutavka.json. Obraz bere ze scén filmu, kameru, texty a střih má vlastní.
 * Slova z hlasu se vždy ukazují i jako text: většina lidí ji uvidí poprvé bez zvuku.
 */
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Freeze,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SoftShade } from "../components/cinema/Titles";
import { camAt, clamp } from "../lib/camera";
import { getScene, script } from "../lib/data";
import { Placeholder } from "../scenes/Placeholder";
import { registr } from "../scenes/registr";
import { fonts } from "../theme";
import { odS, ruchyUpoutavky, usekyHlasu } from "./casy";
import {
  VYSKA,
  ZONA,
  casyUpoutavky,
  type Upoutavka as Plan,
  type Zaber,
} from "./plan";
import { NaVysku } from "./platno";
import { naVysku } from "./registr";
import { bezTextu, snimku } from "./scenaBezTextu";
import { titulkyReci } from "./titulky";
import { pevneMezery } from "./typografie";

const { fps } = script;
const f = (s: number) => Math.round(s * fps);
const STIN =
  "0 3px 20px rgba(14,7,2,0.95), 0 0 46px rgba(14,7,2,0.75), 0 0 4px rgba(14,7,2,0.8)";
const jazyk = script.jazyk ?? "cs";

const Obraz: React.FC<{
  zaber: Zaber;
  odSnimku: number;
  /** od tohoto snímku děj stojí (pod závěrečnou kartou), ať neukáže víc, než je v plánu */
  stoj: number;
}> = ({ zaber, odSnimku, stoj }) => {
  const frame = useCurrentFrame();
  const { component } = getScene(zaber.scena);
  const scena = bezTextu(zaber.scena);
  const cam = camAt(
    zaber.kamera.map(({ s, ...k }) => ({ ...k, t: s * fps })),
    frame,
  );
  const props = { sceneId: scena.id, durationInFrames: snimku(zaber.scena) };
  const Vyska = naVysku[component];
  if (Vyska)
    return (
      <NaVysku cam={cam}>
        <Freeze frame={stoj - 1} active={frame >= stoj}>
          <Sequence from={-odSnimku}>
            <Vyska {...props} />
          </Sequence>
        </Freeze>
      </NaVysku>
    );
  // nouzově: výřez hotového obrazu filmu, kamera nesmí vyjet za okraj
  const Film = registr[component] ?? Placeholder;
  const kraj = VYSKA.w / 2 / cam.z;
  const vrch = VYSKA.h / 2 / cam.z;
  const x = Math.max(kraj, Math.min(1920 - kraj, cam.x));
  const y = Math.max(vrch, Math.min(1080 - vrch, cam.y));
  return (
    <div
      style={{
        position: "absolute",
        width: 1920,
        height: 1080,
        transformOrigin: "0 0",
        transform: `translate(${VYSKA.w / 2 - x * cam.z}px, ${VYSKA.h / 2 - y * cam.z}px) scale(${cam.z})`,
      }}
    >
      <Freeze frame={stoj - 1} active={frame >= stoj}>
        <Sequence from={-odSnimku}>
          <Film {...props} />
        </Sequence>
      </Freeze>
    </div>
  );
};

/** Text v bezpečné zóně. První záběr ho má celý už na prvním snímku, ten bývá i náhledem videa. */
const Text: React.FC<{
  text: string;
  misto: "nahore" | "dole";
  velikost: number;
  delka: number;
  hned?: boolean;
}> = ({ text, misto, velikost, delka, hned }) => {
  const frame = useCurrentFrame();
  const show =
    (hned ? 1 : interpolate(frame, [0, 7], [0, 1], clamp)) *
    interpolate(frame, [delka - 5, delka], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: ZONA.vlevo,
        right: ZONA.vpravo,
        ...(misto === "nahore" ? { top: ZONA.nahore } : { bottom: ZONA.dole }),
        opacity: show,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-block",
          isolation: "isolate",
          fontFamily: fonts.body,
          fontWeight: 500,
          fontSize: velikost,
          lineHeight: 1.12,
          textWrap: "balance",
          color: "#fff3d8",
          textShadow: STIN,
        }}
      >
        <SoftShade strength={0.55} spread={[90, 40]} />
        {pevneMezery(text, jazyk)}
      </div>
    </div>
  );
};

const Karta: React.FC<{ nazev: string; radek?: string }> = ({
  nazev,
  radek,
}) => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 14], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ backgroundColor: "rgba(10,5,3,0.74)", opacity: show }}
      />
      <div
        style={{
          position: "absolute",
          left: ZONA.vlevo,
          right: ZONA.vpravo,
          top: ZONA.nahore,
          bottom: ZONA.dole,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          opacity: show,
          color: "#fff3d8",
          textShadow: STIN,
        }}
      >
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: nazev.length > 16 ? 116 : 150,
            lineHeight: 1.04,
            textWrap: "balance",
          }}
        >
          {pevneMezery(nazev, jazyk)}
        </div>
        <div
          style={{
            width: 240,
            height: 3,
            margin: "38px 0 34px",
            background:
              "linear-gradient(90deg, rgba(232,196,128,0), rgba(232,196,128,0.95), rgba(232,196,128,0))",
          }}
        />
        {radek ? (
          <div
            style={{
              fontFamily: fonts.body,
              fontWeight: 500,
              fontSize: 64,
              lineHeight: 1.2,
              textWrap: "balance",
            }}
          >
            {pevneMezery(radek, jazyk)}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Kam telefon kreslí svoje tlačítka. Jen pro kontrolní arch, do videa se nedostane. */
const Zona: React.FC = () => (
  <AbsoluteFill
    style={{
      borderStyle: "solid",
      borderColor: "rgba(255,60,60,0.34)",
      borderWidth: `${ZONA.nahore}px ${ZONA.vpravo}px ${ZONA.dole}px ${ZONA.vlevo}px`,
      boxSizing: "border-box",
    }}
  />
);

const Zvuk: React.FC<{ plan: Plan; celkem: number }> = ({ plan, celkem }) => {
  const rec = usekyHlasu(plan);
  /** pod hlasem hudba a prostředí ztichnou, mění se to pomalu, ať to nepumpuje */
  const ztis = (t: number) =>
    1 -
    0.55 *
      rec.reduce(
        (m, r) =>
          Math.max(
            m,
            interpolate(
              t,
              [r.from - 0.5, r.from, r.to, r.to + 0.8],
              [0, 1, 1, 0],
              clamp,
            ),
          ),
        0,
      );
  const obal = (t: number, delka: number, nabeh: number, dobeh: number) =>
    interpolate(
      t,
      [
        0,
        Math.min(nabeh, delka / 2),
        Math.max(delka / 2, delka - dobeh),
        delka,
      ],
      [0, 1, 1, 0],
      clamp,
    );
  return (
    <>
      {rec.flatMap((r, i) =>
        r.kusy.map((k, j) => (
          <Sequence
            key={`h${i}-${j}`}
            from={f(k.v)}
            durationInFrames={Math.max(1, f(k.delka))}
            layout="none"
            name={`hlas: ${r.text.slice(0, 24)}`}
          >
            <Audio
              src={staticFile(r.src)}
              trimBefore={f(k.vSouboru)}
              volume={script.voice.volume ?? 1}
            />
          </Sequence>
        )),
      )}
      {ruchyUpoutavky(plan).map((z, i) => (
        <Sequence
          key={`z${i}`}
          from={f(z.v)}
          durationInFrames={Math.max(2, f(z.delka))}
          layout="none"
          name={`${z.druh}: ${z.id}`}
        >
          <Audio
            src={staticFile(z.file)}
            loop={z.druh === "atmosfera"}
            trimBefore={f(z.vSouboru)}
            volume={(k) =>
              z.hlasitost *
              (z.druh === "atmosfera"
                ? obal(k / fps, z.delka, 0.12, 0.12) * ztis(z.v + k / fps)
                : obal(k / fps, z.delka, 0.04, Math.min(0.8, z.delka / 3)))
            }
          />
        </Sequence>
      ))}
      {plan.hudba ? (
        <Audio
          src={staticFile(plan.hudba.file)}
          trimBefore={f(plan.hudba.startSeconds ?? 0)}
          volume={(k) =>
            plan.hudba!.volume * obal(k / fps, celkem, 0.3, 2) * ztis(k / fps)
          }
        />
      ) : null}
    </>
  );
};

export const Upoutavka: React.FC<{ plan: Plan; zona?: boolean }> = ({
  plan,
  zona,
}) => {
  const { zabery, celkem, karta } = casyUpoutavky(plan);
  const titulky = plan.hlas?.length
    ? usekyHlasu(plan).flatMap((r) => titulkyReci(r.slova, jazyk))
    : [];
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0604", overflow: "hidden" }}>
      {zabery.map((z, i) => (
        <Sequence
          key={i}
          from={f(z.zacatek)}
          durationInFrames={f(z.zacatek + z.delka) - f(z.zacatek)}
          name={`záběr ${i + 1}: ${z.scena}`}
        >
          <Obraz
            zaber={z}
            odSnimku={f(odS(z) ?? 0)}
            stoj={f(plan.zabery[i].delka)}
          />
        </Sequence>
      ))}
      {zabery.map((z, i) =>
        z.text ? (
          <Sequence
            key={`t${i}`}
            from={f(z.zacatek + (z.textOd ?? 0))}
            durationInFrames={f(plan.zabery[i].delka - (z.textOd ?? 0))}
            name={`text: ${z.text}`}
          >
            <Text
              text={z.text}
              misto={z.misto ?? "nahore"}
              velikost={i === 0 ? 112 : 88}
              delka={f(plan.zabery[i].delka - (z.textOd ?? 0))}
              hned={i === 0}
            />
          </Sequence>
        ) : null,
      )}
      {titulky.map((t, i) => (
        <Sequence
          key={`r${i}`}
          from={f(t.from)}
          durationInFrames={Math.max(1, f(Math.min(t.to, karta)) - f(t.from))}
          name={`řeč: ${t.text}`}
        >
          <Text
            text={t.text.replaceAll("\n", " ")}
            misto="dole"
            velikost={70}
            delka={Math.max(1, f(Math.min(t.to, karta)) - f(t.from))}
          />
        </Sequence>
      ))}
      <Sequence from={f(karta)} name={`závěrečná karta`}>
        <Karta {...plan.karta} />
      </Sequence>
      {zona ? <Zona /> : null}
      <Zvuk plan={plan} celkem={celkem} />
    </AbsoluteFill>
  );
};
