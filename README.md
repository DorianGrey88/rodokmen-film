# Film o vaší rodině

**Průvodce pro Claude Code, se kterým si vyrobíte animovaný film o svých předcích.** V něm kovář Václav Novák není řádek v tabulce,
ale člověk, který ještě za tmy rozdělává oheň. Film je česky, s malovanou krajinou a příběhy, které máte doložené nebo si je rodina pamatuje. Vyprávět může někdo z vás, placený hlas, nebo jen titulky.

> **Navazuje na skill [rodokmen](https://github.com/sarsonj/rodokmen-skill) od Jindřicha Šaršona a bez jeho skvělé práce by nevznikl.**
> Rodokmen vám pomůže předky najít v matrikách a poskládat jejich příběh. My jsme potom hledali cestu, jak to všechno nejlépe podat rodině,
> aby to zaujalo i toho, kdo by tabulku jmen nikdy neotevřel. Vyšel z toho film a tenhle průvodce, jak si vyrobit vlastní.

![Kovář u výhně, obrázek ze zkušební scény o vymyšlených Novákových](skills/rodokmen-film-your-legacy/reference/ukazka-kovarna.jpg)

**Podívejte se, co z toho může být:** [Hřebík](https://github.com/DorianGrey88/rodokmen-film-your-legacy/blob/ukazka/hrebik.mp4), krátký film o vymyšlených Novákových, 3 minuty 43 sekund, se zvukem. Kdyby se nepřehrál, stáhněte si ho tlačítkem „Download raw file“.

[![Václav a Kateřina s prstenem z podkováku, snímek z filmu Hřebík](docs/hrebik.jpg)](https://github.com/DorianGrey88/rodokmen-film-your-legacy/blob/ukazka/hrebik.mp4)

Nemusíte umět programovat, kreslit ani stříhat. Vy vyprávíte, rozhodujete a schvalujete. Průvodce vás vede krok za krokem.

> **Rozpracovaná verze 0.1.0.** Krátký ukázkový film podle ní vyrobili její autoři, nikdo cizí ji ještě nezkoušel. V šabloně chybí hudba a většina kulis, vložení hlasu jsme na živém člověku ještě nezkoušeli.
> Co je hotové, najdete v tabulce [Co umí a co ne](#co-umí-a-co-ne). Chcete-li hotový film hned, počkejte na další verzi.

## Od instalace k první minutě

### 1. Co budete potřebovat
| | |
|---|---|
| **Z čeho vyprávět** | stačí **jedno**: rodokmen ze skillu [rodokmen](https://github.com/sarsonj/rodokmen-skill) · strom z internetu nebo programu (soubor GEDCOM) · pár fotek a vzpomínek |
| **Claude Code** | program, ve kterém Claude pracuje se soubory ve vašem počítači; [jak ho získat](https://code.claude.com/docs). Potřebuje placené předplatné, nebo přístup přes API (platí se podle spotřeby) |
| **Počítač** | Windows, aspoň 8 GB paměti a 15 GB volného místa |
| **Node.js** | verze 24 LTS z [nodejs.org](https://nodejs.org); když chybí, Claude s instalací poradí |

**Mac a Linux nikdo nevyzkoušel.** Mohly by fungovat. Když to zkusíte, napište, jak to dopadlo.

### 2. Instalace
Průvodce je **plugin**, doplněk do Claude Code.
1. Otevřete Claude Code v jakékoli prázdné složce.
2. Do pole, kam se píše Claudovi, vložte postupně tyhle dva řádky, po každém stiskněte Enter:
```
/plugin marketplace add DorianGrey88/rodokmen-film-your-legacy
/plugin install rodokmen-film-your-legacy@rodokmen-film-your-legacy
```
3. Claude Code zavřete a znovu otevřete.

Hlásí-li instalace chybu se slovem „git“, doinstalujte [Git](https://git-scm.com) a zkuste to znovu. Na čistých Windows jsme to zatím nezkoušeli.
Dokud je tahle stránka soukromá, funguje to jen lidem, kteří k ní mají přístup. Nejde-li to vůbec, je tu [ruční instalace](#ruční-instalace).

### 3. První věta
Napište:
> Chci film o naší rodině.

Claude vás přivítá, zeptá se, z čeho můžete vyjít a k jaké příležitosti film je, a navrhne jednu cestu. Stačí s ní souhlasit.
Máte-li rodokmen, připraví složku pro film a hned ukáže první obrázek. Začínáte-li ze stromu nebo z fotek, **nejdřív mu povíte o jednom člověku** a teprve pak se film založí.
Stačí dvě věci, které se mu opravdu staly, roky znát nemusíte. Zemřel-li před méně než 30 lety, je potřeba svolení nejbližších. Než něco stáhne (asi 400 MB pomocných programů a při prvním obrázku ještě prohlížeč, který kreslí, na disku asi 300 MB) nebo zaplatí, zeptá se.

### 4. Povídání
Odpovíte na **pět otázek**, vždy nejvýš na dvě najednou: kdo se bude dívat a kdy, o kom vyprávět, co nesmí zaznít, kdo má jednou vyprávět a kolik to smí stát.
Náladu, tempo a hudbu Claude navrhne podle příležitosti a doptá se až nad hotovou scénou. „Nevím, vyber“ je v pořádku. Kdo si chce povídat déle, může.

### 5. První minuta
Vyberete jeden ze dvou námětů a vznikne z něj **jediná scéna, 30 až 60 vteřin**. Na ní uvidíte kresbu, tempo i první skutečnou spotřebu.
Teprve potom se rozhodnete, jestli pokračovat. Bude s titulky, nebo s vaším hlasem, když ji namluvíte na telefon. Hudbu a zvuky do ní Claude stáhne, jen když mu je odsouhlasíte, jinak bude němá.
**Hotové prostředí je zatím jen kovárna.** Jiné místo se musí nakreslit a stojí to víc; u každého námětu to bude napsané.

### Příště
Otevřete Claude Code **ve složce filmu**: v aplikaci ji vyberete při nové konverzaci, v terminálu napíšete `cd "složka filmu"` a potom `claude`.
Celou cestu vám Claude napsal při založení. Pak napište **„co teď?“**. Claude řekne, kde jste skončili a co navrhuje.
Na **„co všechno umíš?“** odpoví podle toho, jak daleko film je.

## Jak to jde dál
**Vzorová scéna → krátký film 3–5 minut → celý film.** Skončit můžete po každém stupni a vždy máte hotovou věc.

| Krok | Co uděláte vy | Co vznikne |
|---|---|---|
| Text | přečtete ho nahlas a schválíte | scénář |
| Hrubý střih | podíváte se na celek z jednoduchých obrázků | jistota, že příběh drží, dokud jde levně škrtat |
| Výroba | schvalujete nové kulisy | hotové scény |
| Zhlédnutí | sepíšete připomínky najednou | opravený film |

**Rozmyslet se můžete kdykoli.** Kratší, veselejší, jiná hudba, přidat babičku, udělat upoutávku: řekněte to vlastními slovy.
Claude uloží dosavadní verzi, řekne, co to znamená, a pak se vrátí tam, kde práce přestala. Uložení a vrácení je vyzkoušené, samotná změna směru zatím ne.

## Kdo na filmu pracuje
„Udělej mi film o rodině“ v jedné větě skončí pohyblivou tabulkou jmen. Proto má Claude osm rolí a každá hlídá něco jiného:

| Kdo | Co dělá |
|---|---|
| historik | ověří fakta a zjistí, jak se tehdy žilo, svítilo a pracovalo |
| scenárista | najde příběhy a napíše vyprávění |
| dramaturg | hlídá, aby se divák neztratil a nenudil |
| režisér a výtvarník | vymyslí záběry, světlo a náladu |
| animátor | scény nakreslí a rozpohybuje |
| zvukař | hlas, hudba, ruchy a ticho |
| kontrola | hledá chyby dřív, než je uvidí rodina |
| porota | film kriticky ohodnotí, jako by ho viděla poprvé |

Štáb se řídí 154 pravidly. Většina vznikla při práci na skutečném rodinném filmu, z chyb, které jsme udělali za vás.
Každé kontrolovatelné pravidlo hlídá i někdo jiný než ten, kdo věc vytvořil. **Zkoušku na nastražených chybách máme za sebou dvakrát, na vymyšleném textu:** každou chybu našla aspoň jedna role, do svých návrhů ale štáb přidával drobnosti bez opory. Hodnotili to agenti, ne lidé. Pravidla jsme potom ještě zpřísnili a po poslední úpravě znovu nezkoušeli. Chyby ve skutečném obraze jsme nezkoušeli. Podrobnosti jsou v `tests/README.md`.
Je to pořád umělá inteligence: zvuk neslyší a živého diváka nenahradí.

## Kolik to stojí
Poctivě: **přesně to ještě nevíme.**

- **Claude je největší položka.** Delší film s hledáním postupu a mnoha předělávkami vyjde při cenách API řádově na desítky tisíc korun,
  jak víme z práce na skutečném rodinném filmu. Průvodce má předělávek ubrat, kolik ušetří, ale nikdo nezměřil. S předplatným platíte svůj tarif
  a můžete narazit na jeho limit.
- **Hlas:** vlastní nahrávka nic nestojí, placená služba je od 6 USD měsíčně bez daně (prosinec 2026) a platí se i předělávky. Film se obejde i bez hlasu, s titulky.
- **Hudba a zvuky** jsou zdarma, když vyberete volné nahrávky.
- **Remotion**, program na video, je zdarma pro jednotlivce, neziskovky a firmy do 3 lidí. Větší firmy si musí koupit [licenci](https://www.remotion.dev/license).

Na začátku si určíte strop, třeba „nejdřív jen vzorová scéna“. **Claude svou spotřebu nevidí**: po každé scéně vás poprosí o jedno číslo z příkazu `/usage`,
zapíše ho do souboru `STAV.md` a podle něj strop hlídá.

## Co umí a co ne
| | Stav |
|---|---|
| Začít z rodokmenu | vyzkoušené na vymyšlené rodině |
| Začít ze stromu GEDCOM, nebo z fotek a vzpomínek | vyzkoušené na vymyšlené rodině, skutečný strom z MyHeritage a podobných zatím ne |
| Ochrana žijících | hotová, hlídá ji program |
| Předlohy: narozeniny, svatba, sraz, vzpomínka na člověka, příběh domu, celá kronika | návody hotové, film podle nich zatím nevznikl |
| Rozhovor s pamětníkem a jeho skutečný hlas ve filmu | návod a vzor souhlasu hotové, se skutečnou nahrávkou nevyzkoušené |
| Štáb, návody, kontroly | hotové, na dlouhém filmu nevyzkoušené; zkouška na nastražených chybách proběhla dvakrát, jen na textu a hodnotili ji agenti |
| Uložení a vrácení předchozí verze | hotové |
| Změna směru uprostřed práce | postup napsaný, **nevyzkoušený** |
| Kulisy a postavy | kovárna a 38 typů lidí podle řemesla a doby; další kulisy se dají nakreslit podle návodu |
| Vlastní hlas z telefonu | nástroj je, začátky slov odhaduje podle pauz; zkoušený jen na umělém hlasu, **na živém člověku ne**. Šum odstranit neumí a přeřeknutí nemusí poznat |
| Placený hlas (ElevenLabs) | nástroj je, **skutečnou službu zatím nevolal**; hlas ukázkového filmu vznikl u té služby mimo tenhle nástroj |
| Hudba a zvuky | film je umí, soubory si vyberete sami |
| Upoutávka na výšku, titulky pro nedoslýchavé, knížka v PDF | vyzkoušené na jedné scéně; ne na telefonu, na televizi ani v tiskárně |
| Slovenská a anglická verze | složená z jedné scény bez hlasu, rodilý mluvčí ji nečetl |
| Ukázkový film | hotový, [Hřebík](https://github.com/DorianGrey88/rodokmen-film-your-legacy/blob/ukazka/hrebik.mp4), 7 scén s placeným hlasem a hudbou; dělali ho autoři průvodce a většina jeho kulis v šabloně zatím není |

Neumí a umět nebude: napodobit hlas zemřelého, rozhýbat skutečnou fotku, domýšlet si fakta.

## Soukromí
- Film, data, fotky i hlas zůstávají u vás v počítači. Tenhle repozitář nic nesbírá.
- **Claude vaše data při práci čte**, takže putují do služby Anthropic podle podmínek vašeho účtu. Zvolíte-li placený hlas, dostane text i ta služba.
- E-maily, telefony a adresy s PSČ se do filmu nedostanou, i když jsou v poznámkách stromu.
- Žijící vystupují jen křestním jménem, bez fotky a věku. **Platí to i pro oslavence.** Při nálezu se film nevyrobí.
- Rodokmen se jen čte, film do něj nic nezapisuje.
- Než film někomu pošlete, zeptejte se lidí, kteří v něm jsou.

## Když něco nejde
Řekněte to Claudovi. Když neporadí, napište do [Issues](https://github.com/DorianGrey88/rodokmen-film-your-legacy/issues), což je nástěnka hlášení na téhle stránce: co jste dělali, co se stalo,
jaký máte systém a verzi průvodce. **Nevkládejte jména, zápisy, fotky ani cesty se svým jménem**, hlášení vidí každý, kdo vidí tuhle stránku.

Průvodce spouští programy ve vašem počítači a stahuje knihovny z internetu. Čtěte, co Claude navrhuje, než to povolíte.
Klíče a hesla nikdy nepište do chatu.

## Chcete pomoct?
Nejvíc pomůže nová kulisa nebo zpráva, kde jste se zasekli: [CONTRIBUTING.md](CONTRIBUTING.md). Změny jsou v [CHANGELOG.md](CHANGELOG.md).

| Složka | Obsah |
|---|---|
| `skills/rodokmen-film-your-legacy/SKILL.md` | průvodce, podle kterého Claude pracuje |
| `skills/rodokmen-film-your-legacy/reference/` | návody pro štáb |
| `skills/rodokmen-film-your-legacy/template/` | šablona filmu |
| `skills/rodokmen-film-your-legacy/tools/` | založení a aktualizace filmu, převod stromu a vzpomínek |
| `tests/` | automatické zkoušky |

## Ruční instalace
Pro toho, komu nejde plugin: stáhněte tuhle stránku jako ZIP (zelené tlačítko Code → Download ZIP), rozbalte ji a složku `skills/rodokmen-film-your-legacy`
zkopírujte do `.claude/skills/` ve své domovské složce. Potom Claude Code zavřete a otevřete.

## Licence a poděkování
[MIT](LICENSE), Copyright (c) 2026 DorianGrey88. Hudba, písma a programy mají licence vlastní, viz [ASSETS-LICENSES.md](ASSETS-LICENSES.md).

Velké díky patří **Jindřichu Šaršonovi** za skill [rodokmen](https://github.com/sarsonj/rodokmen-skill), na kterém tenhle průvodce staví.
Co z něj přebíráme, je v [NOTICE.md](NOTICE.md). Tenhle projekt je samostatný a za jeho chyby autor rodokmenu nemůže.
