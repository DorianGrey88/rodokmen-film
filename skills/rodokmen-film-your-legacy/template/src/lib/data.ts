/**
 * Jediný vstup dat do komponent:
 *  - data/video-data.json = údaje z rodokmenu, vyrábí je `npm run export` (ručně se neupravuje),
 *  - data/script.json = scénář: texty, délky, kotvy, zvuk (tvar popisuje data/script.schema.json).
 */
import videoDataJson from "../../data/video-data.json";
import scriptJson from "../../data/script.json";

/** Verze tvaru script.json, které tahle šablona rozumí. Jiná = `npm run check` se zastaví. */
export const VERZE_FORMATU = 1;

export type LngLat = [number, number];

export type Anchor = {
  name: string;
  /** Kdy kotva nastane, v % délky scény (platí bez hlasu, nebo když kotva nemá `word`). */
  atPercent: number;
  /** Slovo z vyprávění, na které se kotva s hlasem přichytí. */
  word?: string;
  /** Kolikátý výskyt slova (od 1); bez udání první. */
  n?: number;
};

export type Breath = {
  /** slovo, za kterým se vyprávění odmlčí */
  after: string;
  n?: number;
  seconds: number;
  /** co se v tichu děje v obraze; povinné u delších pauz (viz data/limity.json) */
  why?: string;
};

/** Titulek se jménem dole (props.captions). Časování řeší lib/captions.ts. */
export type Caption = {
  from: string;
  to: string;
  fromOffsetSeconds?: number;
  toOffsetSeconds?: number;
  title: string;
  /** kdo to je; ať divák hned ví, jak k rodině patří */
  sub: string;
  fadeSeconds?: number;
  /** posun vpravo od středu (px), aby titulek stál pod osobou */
  shift?: number;
};

/** Letopočet a místo vlevo dole (props.corner). */
export type Corner = {
  from: string;
  to: string;
  fromOffsetSeconds?: number;
  toOffsetSeconds?: number;
  year?: string;
  place?: string;
  fadeSeconds?: number;
};

export type Music = {
  file: string;
  from: string;
  to: string;
  fromOffsetSeconds?: number;
  toOffsetSeconds?: number;
  /** odkud ve skladbě */
  startSeconds?: number;
  /** true = skladba pokračuje tam, kde skončila v předchozí scéně (viz lib/music.ts) */
  continues?: boolean;
  volume: number;
  /** hlasitost pod hlasem jako podíl `volume` (výchozí 0,45) */
  duck?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  /** vědomé ztišení hudby mezi kotvami (level = zbylá hlasitost 0–1) */
  hush?: {
    from: string;
    to: string;
    fromOffsetSeconds?: number;
    toOffsetSeconds?: number;
    level: number;
    fade?: number;
  }[];
  /** křivka hlasitosti přes body u kotev (násobek volume, hladce v dB) */
  level?: { at: string; offsetSeconds?: number; value: number }[];
};

export type Ambience = {
  sound: string;
  from: string;
  to: string;
  /** náběh a doběh (s, výchozí 1,5) */
  fade?: number;
  /** jen náběh / jen doběh (s); 0 = zní přes šev v plné síle */
  fadeIn?: number;
  fadeOut?: number;
  startSeconds?: number;
  /** násobek hlasitosti zvuku */
  volume?: number;
};

export type Sfx = {
  sound: string;
  /** kotva; místo ní jde použít `podle` */
  at?: string;
  /** "udery" = zazní při každém úderu z props.udery (viz lib/sfx.ts) */
  podle?: "udery";
  /** jen s podle: "udery": zvuky, které se při úderech střídají (místo stále stejného `sound`) */
  stridat?: string[];
  /** konec: kotva, nebo délka `seconds` (výchozí 3 s) */
  to?: string;
  seconds?: number;
  /** posun proti kotvě */
  offsetSeconds?: number;
  startSeconds?: number;
  volume?: number;
  /** náběh v s; bez něj ruch začne naráz */
  fadeIn?: number;
};

/** Úder, který se od ostatních liší: silnější, slabší, s vlastní nahrávkou. */
export type UderZapis = {
  /** vteřiny od kotvy */
  s: number;
  /** síla rány: hlasitost zvuku a podle ní i jiskry v obraze (výchozí 1) */
  hlasitost?: number;
  /** název ze `sounds`; jinak se střídají nahrávky ze `stridat` */
  zvuk?: string;
  /** jak dlouho smí doznívat (s) */
  doznivaS?: number;
};

export type SceneCommonProps = {
  captions?: Caption[];
  corner?: Corner[];
  /** klíče výřezů matričních zápisů (videoData.recordImages) */
  record?: string;
  records?: string[];
  /** klíč rodinné fotografie (videoData.familyPhotos) */
  photo?: string;
  /** obrázky pro animatik (viz scenes/Placeholder.tsx) */
  obrazky?: { at: string; src: string }[];
  /** opakovaný úder v obraze: vteřiny od kotvy, podle času za sebou. Stejný seznam čte zvuk s `podle: "udery"` */
  udery?: { at: string; sekundy: (number | UderZapis)[] }[];
};

export type Scene = {
  id: string;
  /** název komponenty ze scenes/registr.ts; co tam není, ukáže se jako animatik */
  component: string;
  title?: string;
  era?: string;
  narrationText: string;
  onScreenText: string;
  /** platí jen bez hlasu */
  durationInSeconds: number;
  voiceLeadIn?: number;
  voicePause?: number;
  anchors: Anchor[];
  breaths?: Breath[];
  music?: Music[];
  audio?: { ambience: Ambience[]; sfx: Sfx[] };
  props: SceneCommonProps & Record<string, unknown>;
};

export type VoiceConfig = {
  /** odkud hlas je: vlastní nahrávka, místní hlas Piper, ElevenLabs; "zadny" = film je zatím bez hlasu */
  provider: "zadny" | "vlastni" | "piper" | "elevenlabs";
  /** který hlas to je; u vlastní nahrávky "vlastni". Smí být prázdné, když se nemá zveřejnit */
  voiceId: string;
  modelId?: string;
  languageCode?: string;
  voiceName?: string;
  settings?: Record<string, number | boolean>;
  leadInSeconds: number;
  tailSeconds: number;
  /** auto = titulky s textem jen u scén bez hlasu; on = vždy; off = nikdy */
  captions: "auto" | "on" | "off";
  /** hlasitost vypravěče (1 = plná) */
  volume?: number;
  post?: { pitchSemitones?: number; loudnessLUFS?: number; denoise?: boolean };
  /** výslovnost: psáno → vysloveno */
  pronounce?: Record<string, string>;
};

export type Script = {
  verzeFormatu: number;
  /** jazyk textů, které má v sobě kód (src/texty.ts); výchozí "cs" */
  jazyk?: string;
  fps: number;
  width: number;
  height: number;
  voice: VoiceConfig;
  /** záloha: hudba podle epochy pro scény bez vlastní hudby */
  music: { id: string; era: string; file: string | null; volume: number }[];
  /** gain = vyrovnání hlasitosti souboru, volume = míra ve filmu */
  sounds: Record<
    string,
    { file: string | null; volume: number; gain: number; popis: string }
  >;
  scenes: Scene[];
};

export type VitalEvent = {
  date: string | null;
  year: number | null;
  approx: boolean;
  place: string | null;
  placeText: string | null;
  /** číslo popisné */
  house?: string | null;
};

type Focus = [number, number, number, number] | null;

export type Person = {
  id: string;
  /** Kekulého číslo: otec = 2k, matka = 2k + 1 */
  kekule: number;
  name: string;
  givenName: string;
  surname: string;
  sex: "M" | "F";
  living: boolean;
  /** film o osobě smí říct jen jméno */
  nameOnly?: boolean;
  generation: number;
  relation: string;
  line: string | null;
  /** míra doložení: zápis, pravděpodobné, paměť rodiny, cizí strom, neznámé */
  certainty: "doc" | "prob" | "fam" | "mh" | "unk";
  years: string | null;
  birth: VitalEvent | null;
  death: VitalEvent | null;
  occupations: string[];
  facts: string[];
  father: string | null;
  mother: string | null;
  spouse: string | null;
  homePlace: string | null;
  photo: {
    src: string;
    caption: string;
    recordKey: string;
    focus: Focus;
  } | null;
};

export type Place = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  source: "rodokmen" | "doplneno";
  verified: boolean;
  note?: string;
};
export type Move = {
  from: string;
  to: string;
  parent: string;
  child: string;
  generation: number;
  year: number | null;
  line: string | null;
};
export type Line = {
  id: string;
  kekule: number;
  name: string;
  description: string;
  color: string;
  root: string;
  /** hlavní rod filmu (film.config.json → vetve.hlavni) */
  main?: boolean;
};
export type TimelineEvent = {
  type: "birth" | "marriage" | "death" | "history";
  year: number;
  approx: boolean;
  title: string;
  text?: string;
  people: string[];
  place: string | null;
  line: string | null;
};
export type ImageRef = {
  src: string;
  caption: string;
  focus: Focus;
  people?: string[];
};
export type Relationship =
  | { type: "parent"; parent: string; child: string }
  | { type: "spouse"; a: string; b: string; marriage: VitalEvent | null };
export type Story = {
  id: string;
  kind: string;
  title: string;
  text: string;
  people: string[];
};

export type VideoData = {
  meta: {
    title: string;
    subtitle: string;
    root: string;
    stats: {
      people: number;
      documented: number;
      probable: number;
      generations: number;
      places: number;
      records: number;
      earliestYear: number;
      latestYear: number;
    };
  };
  lines: Line[];
  people: Person[];
  places: Place[];
  moves: Move[];
  events: TimelineEvent[];
  relationships?: Relationship[];
  stories?: Story[];
  recordImages: Record<string, ImageRef>;
  familyPhotos: Record<string, ImageRef>;
};

export const videoData = videoDataJson as unknown as VideoData;
export const script = scriptJson as unknown as Script;

export const getScene = (id: string): Scene => {
  const s = script.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Scéna ${id} není v data/script.json`);
  return s;
};

export const placeById = new Map(videoData.places.map((p) => [p.id, p]));
export const personById = new Map(videoData.people.map((p) => [p.id, p]));
