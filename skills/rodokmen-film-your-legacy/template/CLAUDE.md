# Film o rodině

Animovaný film podle rodokmenu, 1920 × 1080, česky, v Remotionu. Vyrábí se podle skillu `rodokmen-film-your-legacy`.
Uživatel nejspíš neprogramuje. Mluv česky, krátce, bez žargonu.

## Začátek každé konverzace
1. Přečti `STAV.md`, potom `docs/zadani.md`, když existuje.
2. Načti skill `rodokmen-film-your-legacy`: vede fáze a jsou v něm návody. Bez něj nepokračuj, řekni uživateli, že chybí plugin.
3. Dvěma větami řekni, kde jste skončili a co navrhuješ dál.

Na konci kroku aktualizuj `STAV.md` a krátce řekni **kde jsme, co je hotové, co navrhuji dál a proč**, a je-li termín, jestli se stihne. Nejvýš dvě otázky najednou.
„Co teď?“, „co všechno umíš?“ a každé nové přání řeš podle skillu. Před změnou směru vždy `npm run uloz -- pred-cim`.

## Zdroj pravdy
- Rodokmen (cesta je ve `film.config.json`) se **jen čte**. Nic do něj nezapisuj ani v terminálu a nespouštěj v něm skripty.
- `data/video-data.json` vzniká jen příkazem `npm run export`, `data/voice.json` jen nástroji na hlas. Ručně je neupravuj.
- Texty, délky, kotvy a zvuk jsou jen v `data/script.json`, meze jen v `data/limity.json`. Do komponent nepatří.
  Pár slov, která potřebuje sám program, je v `src/texty.ts`. Jiný jazyk se skládá příkazem `npm run jazyk`.
- Nejasný údaj nevykládej, zeptej se.

## Brány
Cesta: **námět → vzorová scéna → text → hrubý střih → zhlédnutí.** Kdo co schvaluje, je v `docs/zadani.md`, oddíl „Spolupráce“.
- **Vždy uživatel:** námět, vzorová scéna, nová fakta, citlivá místa, útrata, stahování, commit a zveřejnění.
- Ostatní může svěřit. Pak text posoudí `dramaturg`, obraz `kontrola-filmu` a uživatel dostane seznam staré → nové.
- Bez zápisu v zadání schvaluje všechno. Text se vždy posuzuje dřív, než se namluví.
- `dramaturg`, `kontrola-filmu` a `porota` jsou vždy čerství agenti, nikdy ten, kdo věc vyrobil.
- Před předáním obrazu běží `kontrola-filmu`. Drobná úprava stačí se skripty a tvým pohledem; řekni „agent to ještě neviděl“.

## Soukromí
- Žijící jen křestním jménem, bez data, místa, povolání a fotky. Souhlas nikdy nevymýšlej.
- `npm run hlas:namluv` zkontroluje soukromí textu sám a při nálezu nic neodešle. Před jakoukoli jinou službou spusť `npm run soukromi -- --pred hlas`; kód jiný než 0 = stát.
- Rodinné údaje nikdy do vyhledávání na webu, do hlášení chyb ani do kódu scén.
- `data/`, `docs/`, hlas, fotky, zálohy a výstupy jsou v `.gitignore`. Nikdy je nepřidávej přes `git add -f`.
- Klíče jen v `.env`. Nečti ho a nechtěj klíč do chatu.

## Příkazy
| Příkaz | K čemu |
|---|---|
| `npm run pripravenost` | stačí rodokmen na film? |
| `npm run export` | data a obrázky z rodokmenu |
| `npm run soukromi` | kontrola chráněných lidí |
| `npm run fakta` | co se v rodokmenu změnilo a kterých scén se to týká |
| `npm run check` | kotvy (i ty na odhadnutém čase uvnitř věty), soubory, ticha, titulky, zastaralý hlas |
| `npm run casy -- 1` | časy slov a kotev scény |
| `npm run hlas:nahravka -- 1 "nahravky/scena 1.m4a"` | vlastní nahrávka; časy slov jsou odhad, začátky vět přesnější než slova uvnitř |
| `npm run hlas:namluv -- 1` | placený hlas ElevenLabs: vypíše počet znaků a zkontroluje soukromí textu; odešle až s `--ano`, po souhlasu |
| `npm run hlas:vloz -- 1 nahravka.mp3 casy.json` | nahrávka, ke které už časy slov jsou |
| `npm run nahled -- 1` | arch obrázků scény; `--kotvy`, `--frames 120 --full`, `--video`, `--animatik` |
| `npm run film` | celý film; `-- --scale 0.5` rychlá verze, `-- --scenes 1,3` jen některé scény |
| `npm run skoky -- <video>` | probliknutí, stojící obraz, černý začátek |
| `npm run zvuk -- <video>` | hlasitost, ticho, mono, švy; u nahrávky šum |
| `npm run balicek -- <video>` | podklady pro porotu a kontrolu celku: archy, švy, text s časy, měření |
| `npm run pomer` | odstup hlasu od hudby |
| `npm run uloz -- pred-zkracenim` | uloží rozpracovaný film do `zalohy/`; `--seznam`, `--obnovit <název>` |
| `npm run upoutavka` | upoutávka na výšku; nejdřív `-- --navrh`, `-- --kontrola`, `-- --arch` |
| `npm run titulky` | titulky jako soubor; `-- --navrh`, `-- --vpalit --ukazka 20` |
| `npm run knizka` | knížka v PDF; `-- --navrh`, `-- --jen-text` |
| `npm run jazyk -- sk` | kontrola překladu; `--navrh`, `--sloz` |
| `npm run dev`, `npm run dev:vystupy` | živý náhled filmu, výstupů |
| `npm run lupnuti -- a.wav` | lupnutí ve zvuku |
| `npm run lint` | kontrola kódu |

## Šetření
- Nečti celé `data/voice.json`, `data/video-data.json`, `data/podklady.json` ani velké soubory v `src/components/cinema`. Hledej podle klíče.
- Místo jednotlivých snímků jeden arch. Po dokončené scéně zapiš stav a nabídni novou konverzaci.

## Technika
- Pohyb kotvi na slova (`makeAnchors`), ne na pevné vteřiny. Náhoda jen `random("semínko")`, nikdy `Math.random`.
- Nová scéna: soubor v `src/scenes`, zápis do `registr.ts`, řádek v `data/script.json`. Co v registru není, ukáže se jako hrubý střih z obrázků.
- Verze Remotionu je zamčená, sám ji nezvyšuj.

## Naše rozhodnutí
<!-- Sem patří trvalá rozhodnutí o technice a stylu tohoto filmu. Rodinná rozhodnutí patří do docs/zadani.md. -->
