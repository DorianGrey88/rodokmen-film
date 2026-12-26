# Rodokmen film

**Nadstavba skillu [rodokmen](https://github.com/sarsonj/rodokmen-skill): animovaný film o vašich předcích.** Začít jde i jen z fotek a vzpomínek. Průvodce pro Claude Code.

![Čtyři obrazy z filmu Hřebík: chalupa v noci, kovář, Kateřina s prstenem a prsten mezi knoflíky](docs/banner.jpg)

Claude vás provede výrobou animovaného filmu o vašich předcích, **od rodokmenu, fotek a vzpomínek až k hotovému videu**
s malovanou krajinou, vyprávěním, hudbou a příběhy, které máte doložené nebo si je rodina pamatuje.
Je určený pro lidi, kteří nikdy nedělali film ani neprogramují. Technickou práci dělá Claude, vy vyprávíte, rozhodujete a schvalujete.

**Navazuje na skill [rodokmen](https://github.com/sarsonj/rodokmen-skill) od Jindřicha Šaršona a bez jeho skvělé práce by nevznikl.** Je to samostatný projekt, ne jeho oficiální součást.
Rodokmen vám pomůže předky najít v matrikách a poskládat jejich příběh. My jsme potom hledali cestu, jak to všechno nejlépe podat rodině,
aby to zaujalo i toho, kdo by tabulku jmen nikdy neotevřel. Vyšel z toho **animovaný film na 22 minut** a tenhle průvodce, jak si vyrobit vlastní.

K tomu, co se našlo v matrikách, jsme pro film dohledávali i **dobový kontext**: jak se tehdy žilo a pracovalo, co se jedlo, čím se svítilo a co se kolem lidí dělo.
Stejně to dělá i skill. U každé scény hledá, jak vypadal tehdejší den, a rozlišuje, co o předcích víme, jak se tehdy obecně žilo a co si jen představujeme.
Ten film je soukromý a zůstává v rodině, tady proto ukazujeme jiný, o rodině vymyšlené.

**Autor a správce:** DorianGrey88 ([GitHub](https://github.com/DorianGrey88))

**Aktuální verze: 0.1.0 (rozpracovaná, stav k 26. 12. 2026).** Jak aktualizovat, najdete v části [Aktualizace](#aktualizace), přehled změn v [CHANGELOG.md](CHANGELOG.md).

> **Než začnete**
>
> Skill je **na začátku**. Vznikl při práci na skutečném filmu jedné rodiny a zatím jsme podle něj sami vyrobili jen krátkou ukázku.
> Nikdo cizí ho ještě nezkoušel. Hotové prostředí je v něm jen jedno, kovárna, ostatní se kreslí nově.
>
> **Umělá inteligence dělá chyby.** Splete si dobu, přidá drobnost, kterou nikdo nedoložil, nakreslí divnou ruku. Skill se tomu brání:
> co jeden vytvoří, kontroluje jiný, a nejisté věci jsou označené. Za to, co film o vaší rodině řekne, ale ručíte vy.
> Claude navíc **neslyší zvuk**. Hlas a hudbu musíte posoudit sami.
>
> **Stojí to čas a peníze.** Začněte jednou scénou a teprve podle ní se rozhodněte, jestli pokračovat. Víc v části [Kolik to stojí](#kolik-to-stojí).
>
> Kdo chce mít jistotu nebo osobní přístup, ať se obrátí na filmaře. Scénář a doložené příběhy odsud mu můžou posloužit jako podklad.
>
> **Děláte filmy, animaci nebo historii?** Každá kritika pomůže. Uvidíte-li chybu v postupu, v kresbě nebo v dobových detailech,
> [založte issue](https://github.com/DorianGrey88/rodokmen-film/issues).

**Něco nefunguje, nebo jste se zasekli?**
[Založte prosím issue na GitHubu →](https://github.com/DorianGrey88/rodokmen-film/issues/new/choose)
(víc v části [Zpětná vazba](#zpětná-vazba-a-vaše-zkušenosti)).

## Jak vypadá film
[![Václav a Kateřina s prstenem z podkováku, snímek z filmu Hřebík](docs/hrebik.jpg)](https://github.com/DorianGrey88/rodokmen-film/blob/ukazka/hrebik.mp4)

Ukázkový film **Hřebík** vypráví o vymyšlené rodině Novákových. V roce 1786 ukove kovář Václav prsten z podkováku a film ho sleduje
přes sedm scén až do dneška. Má 3 minuty 43 sekund, hudbu a skutečné ruchy. Vypráví ho umělý hlas z placené služby ElevenLabs.
**[Pusťte si ho →](https://github.com/DorianGrey88/rodokmen-film/blob/ukazka/hrebik.mp4)** Když se nepřehraje, stáhněte ho tlačítkem „Download raw file“.

## Co budete potřebovat
- **Z čeho vyprávět.** Stačí jedno: rodokmen ze skillu [rodokmen](https://github.com/sarsonj/rodokmen-skill) (vyzkoušeno s verzemi 0.12.1 a 0.13.1), strom z internetu
  nebo programu (soubor GEDCOM), nebo pár fotek a vzpomínek. Úplně postačí jeden člověk a dvě věci, které se mu opravdu staly.
- **Claude Code** ([jak ho získat](https://code.claude.com/docs)) a placené předplatné Claude, nebo přístup přes API (platí se podle spotřeby).
  Film je dlouhá práce a spotřebuje hodně. Který tarif na něj stačí a kolik večerů zabere, jsme zatím nezměřili. Napoví vám až první scéna.
- **Počítač s Windows**, aspoň 8 GB paměti a 15 GB volného místa. **Mac a Linux** by mohly fungovat, ale nikdo je nevyzkoušel.
- **Node.js 24 LTS** z [nodejs.org](https://nodejs.org). Nemusíte ho instalovat předem, Claude zkontroluje, co chybí, a poradí.
- **Internet a asi 700 MB na disku** pro pomocné programy (asi 400 MB) a prohlížeč, který film kreslí (asi 300 MB). Claude se před stažením zeptá.
- Volitelně placený hlas od [ElevenLabs](https://elevenlabs.io/pricing). Jde to i s vaším hlasem z telefonu, nebo jen s titulky.

## S jakými modely to vzniklo
- **Stav k 26. 12. 2026 (verze 0.1.0):** skill i ukázkový film vznikly v Claude Code s modelem **Claude Opus 5.6**, včetně pomocníků, kteří kreslí a kontrolují.
- **Používejte Claude Opus 5.6.** S jiným modelem jsme skill nezkoušeli.

## Jak dlouhý film
Rozhodnout se můžete hned, nebo až cestou. Začátek je vždycky stejný, jedna scéna.

| | Co to je | Co k tomu potřebujete |
|---|---|---|
| **Jedna scéna** | asi minuta o jednom člověku | jednu příhodu, která se opravdu stala |
| **Krátký film** | 3 až 5 minut, jeden příběh | dvě až čtyři příhody z jedné rodiny; z rodokmenu čtyři |
| **Celá kronika** | 20 minut i víc, několik rodů a doba kolem nich | rodokmen, kolem dvanácti příběhů a hodně trpělivosti |

Krátký film podle skillu vznikl zatím jeden, náš ukázkový. Celou kroniku jsme vyrobili ještě předtím, než byl průvodce hotový, a podle něj ji zatím nikdo nezopakoval.

## Nemáte ještě rodokmen?
Na scénu nebo krátký film ho mít nemusíte, stačí fotky a vzpomínky. Na celou kroniku ho doporučujeme. Je to práce na několik večerů a podle jeho autora
na ni tarif Pro nejspíš nestačí, počítejte aspoň s nejnižším tarifem Max.
1. Nainstalujte si skill [rodokmen](https://github.com/sarsonj/rodokmen-skill#instalace). Stačí napsat Claudovi: „Nainstaluj mi plugin rodokmen z https://github.com/sarsonj/rodokmen-skill“ a restartovat ho.
2. Napište „Chci udělat rodokmen své rodiny“ a přidejte: „Chci z toho potom film, zapisuj i příběhy, zajímavosti a výřezy zápisů.“
3. Se čtyřmi generacemi (tři doložené matrikou) a čtyřmi příběhy jde začít krátkým filmem. Na celou kroniku počítejte se šesti generacemi, třemi rody a asi dvanácti příběhy.
4. Potom nainstalujte tohohle průvodce (níže), otevřete v Claude Code novou konverzaci v prázdné složce a napište: „Rodokmen je hotový, chci z něj film“, a kde rodokmen leží.

Nevíte, čím začít? Nainstalujte rovnou tohohle průvodce a zeptejte se ho. Poradí vám a k rodokmenu vás dovede. **Žije-li někdo, kdo pamatuje, začněte u něj**, matriky počkají.

## Instalace

### Varianta A – jako plugin (doporučeno)
V Claude Code napište postupně:
```
/plugin marketplace add DorianGrey88/rodokmen-film
/plugin install rodokmen-film@rodokmen-film
```
Pak Claude Code restartujte. Hlásí-li instalace chybu se slovem „git“, doinstalujte [Git](https://git-scm.com) a zkuste to znovu.
Na čistých Windows jsme instalaci zatím nezkoušeli. Nejde-li to, použijte variantu B.

Dokud je tahle stránka soukromá, funguje to jen lidem, kteří k ní mají přístup.

### Varianta B – ručně
Stáhněte repozitář (zelené tlačítko **Code → Download ZIP**), rozbalte ho a zkopírujte složku `skills/rodokmen-film` do `~/.claude/skills/`
(na Windows `C:\Users\<jméno>\.claude\skills\`). Výsledek: `~/.claude/skills/rodokmen-film/SKILL.md`. Pak Claude Code restartujte.

### Aktualizace
Claude Code u pluginů od jiných autorů než Anthropic nové verze sám nehlídá.
- **Automaticky:** jednou v `/plugin` na kartě **Marketplaces** vyberte `rodokmen-film` a zapněte automatické aktualizace (Enable auto-update).
- **Ručně** v terminálu:
  ```
  claude plugin marketplace update rodokmen-film
  claude plugin update rodokmen-film@rodokmen-film
  ```
- **Po instalaci variantou B** stáhněte nový ZIP a složku skillu nahraďte novou.

Potom Claude Code restartujte. Rozdělaný film vám Claude nabídne převést na novou verzi, vaše data ani vlastní úpravy přitom nepřepíše.

## První spuštění
1. Spusťte Claude Code v jakékoli prázdné složce a napište:
   > Chci film o naší rodině.
2. Claude se zeptá, z čeho můžete vyjít a k jaké příležitosti film je, a navrhne jednu cestu. Pak přijde pět krátkých otázek:
   kdo se bude dívat a kdy, o kom vyprávět, co nesmí zaznít, kdo má vyprávět a kolik to smí stát. „Nevím, vyber“ je v pořádku.
   Se svolením pak stáhne pomocné programy a založí složku filmu ve vaší domovské složce. Nemáte-li rodokmen, nejdřív mu povíte o jednom člověku.
3. Vyberete jeden ze dvou námětů a vznikne z něj **jediná scéna, 30 až 60 vteřin**. Na ní uvidíte kresbu, tempo i skutečnou spotřebu.
4. **Příště otevírejte Claude Code přímo ve složce filmu** (v aplikaci ji vyberte při nové konverzaci, v terminálu napište `cd "složka filmu"` a potom `claude`)
   a napište „co teď?“. Celou cestu vám Claude řekne při založení. Připomene vám, kde jste skončili, a naváže.

## Jak to probíhá
| Fáze | Co děláte vy | Co dělá Claude |
|---|---|---|
| 0. Příprava | potvrdíte stažení programů | založí složku filmu |
| 1.–2. Povídání a podklady | odpovíte na otázky, doplníte vzpomínky, určíte strop útraty | načte rodokmen, u žijících nechá jen křestní jméno, řekne, co ještě chybí |
| 3. Námět | vyberete jeden ze dvou | navrhne příběhy, dohledá, jak se tehdy žilo |
| 4. Vzorová scéna | schválíte kresbu, tempo a cenu | napíše, nakreslí a rozpohybuje první scénu |
| 5.–6. Scénář a hlas | přečtete text nahlas a schválíte ho, vyberete hlas | napíše scénář, ověří fakta, připraví hlas |
| 7. Hrubý střih | podíváte se, jestli příběh drží | složí celý film z jednoduchých obrázků |
| 8.–10. Výroba a zvuk | schválíte nové kulisy (nakreslená prostředí), hudbu a ruchy | kreslí scénu po scéně a každou nechá zkontrolovat |
| 11.–12. Zhlédnutí | sepíšete připomínky najednou, převezmete film | opraví je a vyrobí hotové video |
| 13. Doplňování | řeknete, co nového jste zjistili | předělá jen scény, kterých se to týká |

Skončit můžete po vzorové scéně, po krátkém filmu na 3 až 5 minut, nebo až po celém. Vždycky máte hotovou věc.

**Rozmyslet se můžete kdykoli.** Kratší, veselejší, jiná hudba, přidat babičku: řekněte to vlastními slovy. Claude uloží dosavadní verzi, vysvětlí, co to znamená, a pak pokračuje.
Uložení a návrat k dřívější verzi jsme vyzkoušeli, samotnou změnu uprostřed práce zatím ne.

### Kdo na filmu pracuje
Claude při práci střídá osm rolí: historik, scenárista, dramaturg, režisér a výtvarník, animátor, zvukař, kontrola a porota. Dramaturga, kontrolu
a porotu dělá vždy samostatný pomocník, který u tvorby nebyl. I to je ale umělá inteligence, poslední slovo máte vy.
Všichni se řídí 154 pravidly, většina vznikla z chyb, které jsme udělali na skutečném filmu.

## Kolik to stojí
Poctivě: **přesně to ještě nevíme.**
- **Claude je největší položka.** Kdo platí podle spotřeby (přes API), dá za delší film s mnoha předělávkami řádově desítky tisíc korun.
  S předplatným platíte jen svůj tarif, můžete ale narazit na jeho limit a muset počkat, až se obnoví.
- **Hlas:** vlastní nahrávka je zdarma, placená služba stojí od 6 USD měsíčně bez daně (prosinec 2026) a platí se i předělávky. Film se obejde i bez hlasu, s titulky.
- **Hudba a ruchy** jsou zdarma, když vyberete volné nahrávky.
- **[Remotion](https://www.remotion.dev/license)**, program na video, je zdarma pro jednotlivce, neziskovky a firmy do 3 lidí.

Na začátku si určíte strop, třeba „nejdřív jen vzorová scéna“. Claude svou spotřebu nevidí, proto vás po každé scéně poprosí o jedno číslo z příkazu `/usage`.

## Co je v repozitáři
```
skills/rodokmen-film/
  SKILL.md           průvodce pro Clauda (fáze, pravidla)
  reference/         návody: příběh, doba, styl, hlas, hudba, soukromí, kontrola, předlohy k příležitostem
  tools/             založení a aktualizace filmu, převod stromu a vzpomínek
  template/          šablona filmu: kreslené postavy, kovárna, štáb, kontroly
tests/               automatické zkoušky
docs/                plán a obrázky
.claude-plugin/      instalace jako plugin
```
Ukázkový film leží zvlášť, ve větvi [`ukazka`](https://github.com/DorianGrey88/rodokmen-film/tree/ukazka), aby se nestahoval s pluginem.

## Co umí a co ne
**Funguje**, vyzkoušené na vymyšlené rodině:
- Začátek z rodokmenu, ze stromu GEDCOM, nebo jen z fotek a vzpomínek. Skutečný strom z MyHeritage a podobných zatím nikdo nezkusil.
- Ochrana žijících. Hlídá ji program, který při porušení film nevyrobí.
- Kovárna a 38 typů postav podle řemesla a doby. Další kulisy se dají nakreslit podle návodu.
- Uložení rozdělaného filmu a návrat k předchozí verzi.
- Upoutávka na výšku, titulky pro nedoslýchavé, knížka v PDF, slovenská a anglická verze. Zkoušené na jediné scéně; na telefonu, na televizi ani v tiskárně ne.
  Překlady jsou bez hlasu a rodilý mluvčí je nečetl.

**Připravené, ale nevyzkoušené:**
- Vlastní hlas z telefonu. Nástroj zkoušel jen umělý hlas, šum odstranit neumí.
- Placený hlas přes nástroj ve skillu. Hlas ukázkového filmu vznikl u stejné služby, ale mimo něj.
- Předlohy pro narozeniny, svatbu, sraz, vzpomínku na člověka, příběh domu a kroniku.
- Rozhovor s pamětníkem a jeho skutečný hlas ve filmu.
- Změna směru uprostřed práce.
- Práce všech osmi rolí na dlouhém filmu. Zkoušeli jsme jen, jestli najdou chyby schválně vložené do textu, a výsledek hodnotila zase umělá inteligence, ne lidé ([podrobnosti](tests/README.md)).

**Chybí:** přibalená hudba a ruchy a další hotové kulisy. Většina kulis z Hřebíku ve skillu zatím není.

**Neumí a umět nebude:** napodobit hlas zemřelého, rozhýbat skutečnou fotku, domýšlet si fakta.

## Soukromí
Film, data, fotky i hlas zůstávají ve vašem počítači, tenhle repozitář nic nesbírá. **Claude ale vaše data při práci čte**, takže putují do služby Anthropic
podle podmínek vašeho účtu. Zvolíte-li placený hlas, dostane text vyprávění i ta služba.

Žijící vystupují jen křestním jménem, bez fotky a věku, a platí to i pro oslavence. Když program najde porušení, film nevyrobí.
Zemřel-li někdo před méně než 30 lety, potřebují jeho příběhy a fotky souhlas nejbližších, jinak zazní jen jméno.

E-maily, telefony a adresy s PSČ z poznámek stromu se do filmu nedostanou. Na adresu bez PSČ program jen upozorní, tu si zkontrolujte sami. Než film někomu pošlete, zeptejte se lidí, kteří v něm jsou.

## Zpětná vazba a vaše zkušenosti
**Chyby a problémy** prosím [založte jako issue na GitHubu](https://github.com/DorianGrey88/rodokmen-film/issues/new/choose) (stačí bezplatný účet).
Napište, co jste dělali, co se stalo, jaký máte systém a verzi skillu. Hlášení vidí každý, kdo vidí tuhle stránku, proto do něj **nedávejte jména,
zápisy, fotky ani cesty se svým jménem**.

Stejně cenné je napsat, co fungovalo, kde jste se nudili nebo ztratili a jak to vzala rodina. Nejvíc pomůže nová kulisa, jak na to je v [CONTRIBUTING.md](CONTRIBUTING.md).

## Bezpečnost
Skill je obyčejný text (návod pro Clauda) a pár skriptů. Všechno si můžete před instalací prohlédnout tady v repozitáři.
- **Žádný automaticky spouštěný kód.** Plugin nemá hooky ani MCP servery. Skripty spouští Claude, když je při práci potřebuje.
- **Kam skripty zapisují:** do složky filmu, do složky podkladů, když začínáte ze stromu nebo vzpomínek, a do dočasných souborů systému. Při instalaci knihoven si npm ukládá i vlastní mezipaměť.
  Rodokmen jen čtou a při založení filmu zakážou zápis do něj i Claudovi.
- **Na které servery chodí:** npm (knihovny), remotion.media nebo Google (prohlížeč, který film kreslí), Google (písma) a ElevenLabs, jen když si placený hlas sami zvolíte a potvrdíte.
  Dobové souvislosti a hudbu hledá Claude na webu. Má pokyn nedávat do vyhledávání jména ani příběhy rodiny a hudbu a ruchy stahuje, až když schválíte seznam.
- **Klíče a hesla nikdy nepište do chatu.** Klíč k placenému hlasu si vložíte sami do souboru, který má Claude pokyn neotvírat.
- **Doporučení:** nechte v Claude Code zapnuté schvalování příkazů a instalujte skilly jen od lidí, kterým věříte.

## Licence a poděkování
Skill je pod licencí [MIT](LICENSE): smíte ho volně používat, upravovat a šířit dál, jen zachovejte uvedení autora (DorianGrey88).
Hudba, písma a programy mají licence vlastní, viz [ASSETS-LICENSES.md](ASSETS-LICENSES.md).

Velké díky patří **Jindřichu Šaršonovi**, na jehož skillu [rodokmen](https://github.com/sarsonj/rodokmen-skill) tenhle průvodce staví. Podle jeho README
je postavené i tohle. Co z rodokmenu přebíráme, je v [NOTICE.md](NOTICE.md). Projekt je samostatný a za jeho chyby autor rodokmenu nemůže.
