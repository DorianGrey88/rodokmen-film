# Kulisy: katalog a nová kulisa

Nejdřív hledej v katalogu. Nová kulisa je nejdražší věc ve filmu; krátký film snese nejvýš jednu.
Nečti kvůli tomu celé soubory: rozhraní je na začátku každého z nich, zbytek hledej podle názvu.

## Katalog
### Hotová prostředí (`src/sets/`)
| Prostředí | Co umí | Vzor použití |
|---|---|---|
| Kovárna `ForgeSet` | noc i den, sníh, oheň, žhavé železo, okno, police, nářadí; místa pro postavy a předměty; ruka s kladivem `forgeSmith`, `Sparks`, `Anvil` | `src/scenes/KovarnaScene.tsx` |
| Kovadlina zblízka `AnvilStage` | přiblížení asi do 5×: důlky, otlučené hrany, okuje, odlesk; k tomu dubový sloup `OakPost`. Dílnu za ní kreslí `ForgeSet` s `anvil={false}` | hlavička souboru |

Víc prostředí zatím není. Mlýn, statek, kostel, světnice, hospoda, vlak, řeka, továrna a další se plánují.
Kovárna poslouží i pro podkováře, zámečníka nebo zbrojíře. Pro jiné řemeslo ji nepřevlékej, bylo by to poznat.

### Lidé
| Záběr | Komponenta | Výška asi |
|---|---|---|
| postava v krajině | `StandingFigure`, `Figure` | 170 |
| chůze, polocelek | `Walker`, `WalkerArm` | 560 |
| tvář zblízka | `Person` z `Portraits` | hlava 280 |
| zezadu | `BackView` | podle měřítka |
| paže s kloubem | `JointedArm`, `shoulderOf` (u těla pak `arm={false}`) | – |
| otočení hlavy | `headTurn`, `turnBlink`; jen muž bez čepice a vrásek | – |
| ruce zblízka | `Hands`: podání, psaní, razítko, dítě za prst, ukázání | 2 jednotky = 1 mm |

Obecné typy (`PEOPLE`): sedlak1700, sedlak1780, selka1780, divka1780, kovar1780, kovarMistr1780, tkadlec1800, pan1750, farar, sedlak1850,
hospodyne, podruhyne, mlynar1850, kovar1880, truhlar1880, hostinsky1880, reznik1880, zednik1880, krejci1880, ucitel1880, porodniBaba1880, koci1890, pan1880,
listonos1900, nevesta1900, vojak1914, legionar1918, zeleznicar1920, delnik1930, hornik1930, svadlena1930, prodavacka1930, vojakPovalecny, vdova, starec, starenka, chlapec,
devcatko. Číslo je přibližná doba oděvu. Vlastní rod se odvozuje v `src/obsazeni.ts`; soubor založ, až ho poprvé potřebuješ:
```ts
import { PEOPLE } from "./components/cinema/Portraits";
/** společné rysy rodu; názvy jen podle role, žádná jména */
const rod = { nose: 0.3, hairColor: "#4a3626" };
export const kovarStarsi = { ...PEOPLE.kovarMistr1780, ...rod };
export const kovarMladsi = { ...PEOPLE.kovar1780, ...rod };
```

### Práce zblízka
| Co | Komponenta | Pozor na |
|---|---|---|
| ruka s kladivem v detailu | `StrikeArm`, `strikeLift` (nápřah nejvýš 0,6 s), `strikeAim` (kam která rána míří) | pravá ruka, tělo stojí vlevo; zrcadlit jde celá skupina |
| žhavé železo, hřebík → kroužek | `Iron`, `ironAt`, `ironColor` v `NailRing` | `bend` měň jen při ráně (FYZ-07) |
| kleště, podkova, jiskry, stopa v okujích | `Tongs`, `Horseshoe` a `horseshoeHole`, `ForgeSparks`, `RingTrace` v `NailRing` | kleště mají dvě vrstvy: `far` za železo, `near` před něj |
| někdo projde těsně před kamerou a vezme drobnou věc | `PasserBy` | žena v zástěře, bez tváře; věc od `t = 0` kreslí `carry`, v kulise ji vypni |

Vzniklo pro jednu scénu v kovárně. Jinde to zatím nikdo nepoužil, první snímek proto prohlédni zblízka.

### Předměty a vzduch
- `Props`: klíč, lano, brk, kalamář, plamen, svíčka, petrolejka, korbel, mince, hrnek, obálka, chrastítko, hoblík, síto, bič, kladivo, radlice, dýmka, loďka, spis, razítko.
- `Badges`: znaky a stuhy. Před použitím ověř dobu (DOB-01).
- `Atmosphere`: `ridgePath` (kopce, tráva), `FogBands`, `DustMotes`, `LightRays`, `Smoke`, `Grade`, `CanvasTexture`, `FilmGrain`.
- `Tree`, `FrameTree` (strom, strom v popředí), `ChalkHand` (ruka s křídou zblízka), `BoyInHat` (chlapec z profilu, volitelně klobouk, `grow` ho nechá dospět), `Titles`, švy viz `styl.md`.

## Nová kulisa: devět kroků
1. **Věta.** „Kdo, kde, kdy, co se tu stane a odkud svítí.“ Když ji neumíš napsat, vrať se k režisérovi.
2. **Předlohy.** 3–5 obrázků nebo popisů z dobové karty: tvar střechy, okna, nářadí, čím se svítilo. Jen se podle nich kreslí, do filmu nejdou.
   Do vyhledávání dávej druh a dobu („roubená chalupa východní Čechy 1800“), nikdy jména rodiny.
3. **Záběry.** Urči 2–3 místa, kam kamera pojede, a vyvez je jako konstanty (`HUMNO.door`), ať je postavy a kamera nehádají.
4. **Vstupy.** Stavy jako čísla 0–1 (`day`, `windows`, `snow`) a místo pro postavy (`people`). Kulisa jen kreslí: žádné časování, žádná jména, texty jen zvenku (ze scénáře nebo ze `src/texty.ts`).
5. **Vrstvy odzadu.** Obloha, dálka, střed, hlavní plán, popředí. **Udělej první snímek.**
6. **Světlo a vzduch** podle `styl.md`. Druhý snímek ukaž uživateli dřív, než se cokoli pohne (STY-02).
7. **Postava v měřítku.** Dveře o kus vyšší než člověk, okno v prsou, kovadlina pod pasem. Drobnou věc měř proti prstu, ne proti kulise (FYZ-08).
8. **Krajní polohy.** Začátek a konec kamery, každý stav v 0, 0,5 a 1. Za okrajem kresby nesmí být vidět prázdno.
9. **Úklid.** Žádné pomocné čáry, žádné rodinné údaje v názvech ani komentářích, `npx tsc --noEmit`, `npm run lint`.

Po druhém neúspěšném kole stejný obrázek neopravuj: zjednoduš záběr (postava zezadu, silueta, bližší detail).

## Vzor kulisy
Zkrácený vzor. `Tree`, `Walker` a další mají povinné vstupy, seznam je v typu na začátku souboru.
```tsx
export const HUMNO = { ground: 800, door: { x: 1180, y: 800, w: 74, h: 176 } };

export const HumnoSet: React.FC<{
  cam: Cam;
  /** 0 = noc, 1 = den */
  day: number;
  people?: React.ReactNode;
}> = ({ cam, day, people }) => {
  const id = `h${useId().replace(/[^a-zA-Z0-9]/g, "")}`; // vlastní id přechodů, jinak se scény ovlivní
  const tone = (night: string, light: string) => mixHex(night, light, day);
  const layer = (depth: number) => `translate(${parallax(cam, 960, depth)} 0)`;
  return (
    <svg width={1920} height={1080} style={{ overflow: "visible" }}>
      {/* obloha s přesahem 600 px na každou stranu */}
      <g transform={`translate(-600 0) ${layer(0.6)}`}>
        <path d={ridgePath(3120, 1500, 560, 60, "dalka", 900)} fill={tone("#232d45", "#b9a487")} />
      </g>
      {/* střed, opar, hlavní plán se stavbou */}
      {people}
      {/* popředí: layer(-0.35) */}
    </svg>
  );
};
```
V `parallax` je hloubka 0 = hýbe se s hlavním plánem, blíž k 1 = stojí jako obloha, záporná = popředí. Je to opak čísel v `styl.md`: hloubka = 1 − pohyb.
`mixHex` je v `components/cinema/Hands`, `parallax` a typ `Cam` v `lib/camera`, `ridgePath` v `components/cinema/Atmosphere`.

## Vzor scény
```tsx
export const HumnoScene: React.FC<SceneProps> = ({ sceneId, durationInFrames, standalone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = getScene(sceneId);
  const a = makeAnchors(scene, durationInFrames, fps);
  const cam = camAt(
    [
      { t: 0, x: 900, y: 540, z: 1.05 },
      { t: a.at("svita"), x: 1080, y: 640, z: 1.5 },
      { t: durationInFrames, x: 1180, y: 690, z: 1.9 },
    ],
    frame,
  );
  const day = smooth(a.at("svita") - fps, a.at("svita") + 3 * fps, frame);
  return (
    <AbsoluteFill style={{ backgroundColor: "#120a06", overflow: "hidden" }}>
      <AbsoluteFill style={camStyle(cam)}>
        <HumnoSet
          cam={cam}
          day={day}
          people={<StandingFigure x={HUMNO.door.x + 90} y={HUMNO.ground + 6} color="#1b140f" rim="#ffcf8c" />}
        />
      </AbsoluteFill>
      <Grade tint="#f3dcb4" lift="rgba(20,15,10,0.05)" strength={0.8} />
      <CanvasTexture opacity={0.3} />
      <NameCaptions scene={scene} anchors={a} />
      <FilmGrain opacity={0.11} vignette={0.55} />
      <SceneAudio scene={scene} anchors={a} music={standalone} />
    </AbsoluteFill>
  );
};
```
Zápis do `src/scenes/registr.ts` pod stejným jménem, jaké má `component` v `data/script.json`. Vzor je jen kostra: hotová kulisa potřebuje
okap, omítku, texturu dřeva, stín pod postavou a vzduch. Úroveň, na kterou se má dostat, ukazuje `KovarnaScene`.

## Kontrola
```
npm run check
npm run nahled -- 2                      arch celé scény
npm run nahled -- 2 --frames 20,230 --full   dva snímky zblízka
npm run nahled -- 2 --kotvy              co je vidět na klíčová slova
```
Projdi hlavně STY-13, STY-16, STY-17, POS-01, POS-02, POS-08 až POS-10, FYZ-03 až FYZ-08 a KAM-02 v `co-hlidat.md`.
Technické chyby, které se vracejí: `Math.random` (obraz bliká, použij `random("semínko")`), stejné `id` přechodů ve dvou kulisách,
kresba bez přesahu, prolnutí dvou poloprůhledných postav.
