/**
 * Hlas vypravěče: data/voice.json (vyrábějí ho nástroje na hlas, ručně se neupravuje) + nastavení `voice` v data/script.json.
 *
 * - Jestli film hlas má, rozhoduje voice.provider ("zadny" = nemá). Prázdné voiceId hlas nevypne.
 * - Hlas scény platí jen tehdy, když namluvený text i voiceId odpovídají aktuálnímu scénáři; jinak se scéna chová,
 *   jako by hlas neměla (délka ze scénáře, text na obrazovce). Je jedno, odkud hlas je: vlastní nahrávka, Piper i ElevenLabs
 *   zapisují stejný tvar { audio, durationInSeconds, text, voiceId, words: [{ word, start, end, quiet? }] }.
 * - Délka scény s hlasem = leadIn + nahrávka + pauzy + tail + (scene.voicePause ?? 0).
 *   leadIn je společný (voice.leadInSeconds), scéna si ho může přepsat polem `voiceLeadIn`.
 * - Pauzy: scene.breaths = [{ after: "slovo", n?: kolikátý výskyt, seconds, why }]. Nahrávka se v tichu za slovem rozdělí
 *   a vloží se pauza – hlas se znovu nenamlouvá; slova, kotvy, délka scény i hudba se posunou samy.
 * - Časy slov jsou posunuté o leadIn, takže odpovídají času ve scéně (viz anchors.ts).
 */
import voiceJson from "../../data/voice.json";
import type { WordTiming } from "./anchors";
import { getScene, script } from "./data";

type VoiceEntry = {
  audio: string;
  durationInSeconds: number;
  text: string;
  voiceId: string;
  /** časy slov jsou odhad z ticha (npm run hlas:nahravka), ne měření */
  odhad?: boolean;
  words: WordTiming[];
};

/** Kus nahrávky: `from`–`to` v souboru (s), `at` = kdy ve scéně začne (s). */
export type VoiceSegment = { from: number; to: number; at: number };

const plain = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Index slova podle textu a pořadí výskytu (n od 1); −1, když v naraci není. */
export const wordIndex = (words: WordTiming[], word: string, n = 1) => {
  const target = plain(word);
  let seen = 0;
  return words.findIndex((w) => plain(w.word) === target && ++seen === n);
};

const entries = (voiceJson as unknown as { scenes: Record<string, VoiceEntry> })
  .scenes;
export const voiceConfig = script.voice;

/** Platný hlas scény, nebo null. */
export const voiceFor = (sceneId: string) => {
  const e = entries[sceneId];
  if (!e || voiceConfig.provider === "zadny") return null;
  const scene = getScene(sceneId);
  if (e.text !== scene.narrationText || e.voiceId !== voiceConfig.voiceId)
    return null;
  const leadIn = scene.voiceLeadIn ?? voiceConfig.leadInSeconds;
  // řez uprostřed změřeného ticha za slovem (`quiet`); samotné časy slov nejsou přesné a uťaly by začátek další věty
  const cuts = (scene.breaths ?? [])
    .map((b) => {
      const i = wordIndex(e.words, b.after, b.n);
      if (i < 0)
        throw new Error(
          `Scéna ${sceneId}: nádech za slovem „${b.after}“ (${b.n ?? 1}.) – slovo v naraci není`,
        );
      const next = e.words[i + 1]?.start ?? e.durationInSeconds;
      const [q0, q1] = e.words[i].quiet ?? [e.words[i].end, next];
      return { at: Math.min((q0 + q1) / 2, next), seconds: b.seconds };
    })
    .sort((x, y) => x.at - y.at);
  const shift = (t: number) =>
    leadIn + cuts.reduce((acc, c) => acc + (t >= c.at ? c.seconds : 0), 0);
  const edges = [0, ...cuts.map((c) => c.at), e.durationInSeconds];
  const segments: VoiceSegment[] = edges
    .slice(0, -1)
    .map((from, i) => ({ from, to: edges[i + 1], at: from + shift(from) }));
  const words = e.words.map((w) => ({
    ...w,
    start: w.start + shift(w.start),
    end: w.end + shift(w.start),
  }));
  return {
    src: e.audio,
    odhad: !!e.odhad,
    startSeconds: leadIn,
    durationInSeconds:
      e.durationInSeconds + cuts.reduce((acc, c) => acc + c.seconds, 0),
    words,
    segments,
    phrases: phrasesOf(words),
  };
};

/** Souvislé úseky řeči: mezera nad 1,1 s řeč přeruší (hudba se v ní smí nadechnout). */
const phrasesOf = (words: WordTiming[]) => {
  const out: [number, number][] = [];
  for (const w of words) {
    const last = out[out.length - 1];
    if (last && w.start - last[1] < 1.1) last[1] = Math.max(last[1], w.end);
    else out.push([w.start, w.end]);
  }
  return out;
};

/** Délka scény v sekundách: z hlasu, jinak ze scénáře. */
export const sceneSeconds = (sceneId: string) => {
  const v = voiceFor(sceneId);
  const scene = getScene(sceneId);
  if (!v) return scene.durationInSeconds;
  return (
    v.startSeconds +
    v.durationInSeconds +
    voiceConfig.tailSeconds +
    (scene.voicePause ?? 0)
  );
};

export const showCaptions = (sceneId: string) =>
  voiceConfig.captions === "on"
    ? true
    : voiceConfig.captions === "off"
      ? false
      : voiceFor(sceneId) === null;
