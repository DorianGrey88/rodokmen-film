# Instalace a potíže

Cíl: založený projekt a první obrázek, aniž uživatel něco psal do terminálu. Instaluj až po uvítání (`uvitani.md`).

## Co je potřeba
| Věc | Podmínka | Jak zjistit |
|---|---|---|
| Node.js | 20.19 a novější z řady 20, 22.13 a novější z řady 22, nebo 24 a vyšší | `node --version` |
| místo na disku | aspoň 15 GB volných | hlídá `novy_film.mjs` |
| paměť | 8 GB a víc | totéž |
| rodokmen, nebo podklady | projekt ze skillu `rodokmen` (ověřeno na 0.12.1 a 0.13.1) s obnoveným webovým exportem, nebo převedené podklady podle `bez-rodokmenu.md` | totéž |
| internet | instalace, první render (stáhne si prohlížeč), písma | – |

Python ani program na stříhání videa potřeba nejsou. Git potřebuje možná instalace pluginu z GitHubu; film sám ne. **Na čistých Windows to nikdo nezkoušel**, hlásí-li instalace
pluginu chybu gitu, pomůže <https://git-scm.com> nebo ruční instalace podle README, „Varianta B – ručně“.

**Model:** používej Claude Opus 5.6. S jiným modelem skill nikdo nezkoušel. Pomocníci běží na stejném modelu jako konverzace; běží-li na jiném, řekni to uživateli na začátku.

## Postup
Bez rodokmenu nejdřív povídání o jednom člověku a podklady (`bez-rodokmenu.md`), teprve potom film; jejich složka pak všude níže nahrazuje složku rodokmenu.

1. **Jen kontrola, nic nezapíše:**
   `node "SKILL_DIR/tools/novy_film.mjs" --kontrola --rodokmen "<složka rodokmenu>"`
   ✖ se musí vyřešit, ⚠ jen řekni uživateli.
2. **Chybí Node?** Ať si uživatel nainstaluje verzi 24 LTS z <https://nodejs.org>, nebo mu po souhlasu nabídni instalaci
   (Windows `winget install OpenJS.NodeJS.LTS`, Mac `brew install node`). Potom otevřít nový terminál, případně restartovat Claude Code. **Před restartem pošli větu pro návrat** (`uvitani.md`, „Pauza dřív, než je film založený“).
3. **Kam s filmem:** domovská složka, třeba `Filmy-rodina/film-novakovi`. Ne do Dokumentů, na Windows i Macu bývají v OneDrive nebo iCloudu, aniž to člověk ví.
   Zjisti skutečnou celou cestu a nech ji potvrdit. Leží-li v cloudu rodokmen nebo podklady, řekni to **před** založením: data rodiny už tam jsou, film tam být nemusí.
4. **Založit:** `node "SKILL_DIR/tools/novy_film.mjs" "<složka filmu>" --rodokmen "<složka rodokmenu>" --nazev "<název>"`
   (`--na-zkousku` jen ukáže, co by udělal).
5. **Knihovny:** řekni, že se z internetu stáhnou knihovny (na disku asi 400 MB, prohlížeč pro kreslení, dalších asi 300 MB, se stáhne zvlášť při prvním náhledu), a počkej na souhlas. Pak ve složce filmu `npm ci`.
   Upozornění na `esbuild` při instalaci nevadí.
6. **Zkouška:** `npm run check`, potom `npm run nahled -- 1`. Otevři arch v `out/nahledy/` a ukaž uživateli kovárnu.
   Při prvním náhledu si Remotion stáhne vlastní prohlížeč, chvíli to trvá.
7. Uživateli řekni, ať příště otevírá Claude Code **přímo ve složce filmu**: v aplikaci ji vybere při nové konverzaci,
   v terminálu napíše `cd "<složka filmu>"` a potom `claude`. Dej mu celou cestu ke zkopírování. Po založení ať ho jednou restartuje, aby platil zákaz zápisu
   do rodokmenu a načetli se agenti štábu.

Složku filmu nezakládej uvnitř rodokmenu ani uvnitř skillu, nástroj to odmítne.

## Aktualizace
Před aktualizací `npm run uloz -- pred-aktualizaci`.
1. Plugin: `claude plugin marketplace update rodokmen-film-your-legacy`, potom
   `claude plugin update rodokmen-film-your-legacy@rodokmen-film-your-legacy` a restart.
2. Projekt: `node "SKILL_DIR/tools/novy_film.mjs" "<složka filmu>"`. Data ani upravené soubory nepřepíše. Novou verzi upraveného souboru odloží
   do `.sablona/nove/`: porovnej, převezmi změny a odložený soubor smaž.
3. Změnil-li se `package.json`, po souhlasu se stažením `npm ci`. Potom `npm run check`, `npm run lint`, jeden náhled. Uprostřed rozdělané scény neaktualizuj.

## Windows
- V PowerShellu dej cesty do uvozovek a složku skillu zadej celou.
- Hláška „spouštění skriptů je zakázáno“ u `npm`: použij `npm.cmd`. Nastavení systému neměň.
- Dlouhá cesta dělá potíže, projekt dej blízko kořene disku nebo domovské složky.

## Mac a Linux
**Nikdo je nevyzkoušel.** Skripty používají jen Node a cesty nezávislé na systému, takže by fungovat mohly. Řekni to předem a chyby pomoz nahlásit.

## Potíže
| Co se děje | Co s tím |
|---|---|
| „Webový export rodokmenu chybí / je starší než data“ | zastav se a řekni uživateli: „Otevřete novou konverzaci ve složce rodokmenu a napište: **Obnov data pro web, chci z nich film.** Až to doběhne, vraťte se sem a napište ‚hotovo‘.“ Pak kontrolu zopakuj |
| „Jiný formát dat“ | neobcházej; výpis obsahuje jen názvy polí, může do Issues |
| export končí kódem 2 | není to chyba, našla se chráněná osoba; `soukromi.md` |
| film se nedělá, soukromí neprošlo | totéž, `npm run soukromi` |
| první náhled dlouho stojí | stahuje se prohlížeč; ověř internet a počkej |
| písmo bez háčků nebo jiné písmo | chybí internet při renderu, zkus znovu |
| „Ostatní scény jsou udělané v jiné velikosti“ | spusť celý film, nebo jinou složku `--out out/zkouska` |
| render spadl | zavřít jiné programy, `npm run film -- --pokracovat --jobs 1` |
| obraz je černý nebo spadne na neznámé kotvě | `npm run check` řekne, která kotva chybí |
| „Volbu … neznám“ nebo „potřebuje číslo od … do …“ | překlep v příkazu; hláška vypíše, co příkaz umí |
| dochází místo | ve složce filmu jde bezpečně smazat `out/` (hotový film z ní předtím přesuň) a staré verze v `zalohy/`, obojí po souhlasu uživatele |

Nevyzkoušené: `--gpu`, `--pokracovat` po skutečném pádu, `--jen-zvuk`, celý film v plné velikosti. Když je použiješ, výsledek zkontroluj.

## Soukromí instalace
`npm ci` stahuje jen knihovny. Skripty filmu rodinná data nikam neposílají, s jednou výjimkou: `npm run hlas:namluv` s `--ano` pošle text scény do ElevenLabs.
Klíč k hlasu patří jen do `.env`, který vyplní uživatel sám.
