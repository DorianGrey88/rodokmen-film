/**
 * Kopie scény filmu bez hlasu, popisků a zvuku, ale se stejnými časy. Hodí se tam, kde texty sázíme jinak: upoutávka a knížka.
 * Kotvy se spočítají na původní scéně (i podle hlasu) a do kopie jdou jako procenta, takže se obraz ani o snímek neposune.
 *
 * Kopie se přidávají do `script.scenes`. Smí se to jen ve vstupu src/vystupy/index.tsx, který celý film neskládá.
 */
import { makeAnchors } from "../lib/anchors";
import { getScene, script, type Scene } from "../lib/data";
import { sceneSeconds } from "../lib/voice";

export const snimku = (id: string) => Math.round(sceneSeconds(id) * script.fps);

export const bezTextu = (id: string): Scene => {
  const jmeno = `${id}--bez-textu`;
  const mam = script.scenes.find((s) => s.id === jmeno);
  if (mam) return mam;
  const s = getScene(id);
  const n = snimku(id);
  const a = makeAnchors(s, n, script.fps);
  const kopie: Scene = {
    ...s,
    id: jmeno,
    narrationText: "",
    onScreenText: "",
    durationInSeconds: n / script.fps,
    anchors: s.anchors.map((k) => ({
      name: k.name,
      atPercent: (100 * a.at(k.name)) / n,
    })),
    breaths: [],
    music: [],
    audio: { ambience: [], sfx: [] },
    props: { ...s.props, captions: [], corner: [] },
  };
  script.scenes.push(kopie);
  return kopie;
};
