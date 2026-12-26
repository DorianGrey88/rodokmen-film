# Nejdřív rodokmen: jak ho získat a kdy se vrátit k filmu

Čti, když uživatel **nemá rodokmen a chce ho**, když `npm run pripravenost` napíše ZPĚT DO RODOKMENU, nebo když se s hotovým rodokmenem vrací.
Předky hledá samostatný skill [`rodokmen`](https://github.com/sarsonj/rodokmen-skill) od Jindřicha Šaršona. Tenhle průvodce ho nenahrazuje a neopisuje: přivede člověka k němu a zpátky.

> Navázání na hotový ukázkový rodokmen je vyzkoušené. Celou cestu od instalace rodokmenu až k filmu s cizím člověkem ještě nikdo neprošel. Řekni to.

## 1. Opravdu nejdřív rodokmen?
| Situace | Doporuč |
|---|---|
| žije někdo, kdo pamatuje | **nejdřív rozhovor s ním** (`pametnik.md`), matriky počkají; na cestu mu dej větu pro návrat (`uvitani.md`, „Pauza dřív, než je film založený“) |
| stačí jedna scéna nebo krátký film o jednom člověku | začít z toho, co rodina ví (`bez-rodokmenu.md`); rodokmen jde přidat později, znamená to ale nový projekt filmu, do kterého se scény přenesou |
| má to být celý film o několika rodech | rodokmen ano, bez něj není z čeho vyprávět |
| film je na termín do pár týdnů | film z toho, co je, rodokmen až potom |

**Než ho pošleš pryč, zjisti příležitost, termín a co má být nakonec** (`uvitani.md`, oddíly 3 a 4). Složka filmu ještě není, takže to není kam zapsat: odnese si to ve větě pro návrat.

Řekni předem: hledání v matrikách je práce na několik večerů. Podle autora rodokmenu na něj tarif Pro nejspíš nestačí, počítat se má aspoň s nejnižším tarifem Max.
Pár programů pomůže doinstalovat Claude. Která část archivů jde číst, záleží na kraji; to vysvětlí skill `rodokmen`.

## 2. Instalace
Zeptej se: „Mám vám nainstalovat průvodce hledáním předků? Je od jiného autora, zdarma a otevřený.“ Po „ano“ to udělej za něj:
```
claude plugin marketplace add sarsonj/rodokmen-skill
claude plugin install rodokmen@rodokmen-skill
```
Říká-li jeho README něco jiného, platí README. Pak po souhlasu založ prázdnou složku pro rodokmen v domovské složce, mimo OneDrive a iCloud, třeba `Rodokmen`.

## 3. Co má uživatel říct
Restart ukončí tuhle konverzaci. **Celou zprávu proto pošli před ním** a řekni, ať si ji uloží. Do hranatých závorek doplň, co už víš:
> 1. Zavřete Claude Code a otevřete ho znovu ve složce [celá cesta]. V aplikaci ji vyberte při nové konverzaci, v terminálu do ní nejdřív přejděte.
> 2. Napište: **„Chci udělat rodokmen své rodiny. Bude z něj potom film, zapisuj i příběhy, zajímavosti a výřezy zápisů.“**
> 3. Připravte si, co víte o rodičích a prarodičích. Doklady stačí vyfotit telefonem.
> 4. Pokračujte vždycky v téhle složce. Až bude hotovo dost [čtyři generace a čtyři příběhy / šest generací, tři rody a kolem dvanácti příběhů], otevřete novou konverzaci **v jiné, prázdné složce**
> a napište: **„Rodokmen je hotový, je ve složce [cesta]. Chci z něj [krátký film / celou kroniku] k [příležitost] do [termín].“**

Chce-li kroniku, dodej: „Vrátit se můžete už po čtyřech generacích a začít krátkým filmem, stane se její první částí.“
Rodokmen a film jsou dvě složky a dvě konverzace. Rodokmen se nemusí zveřejnit na webu, film potřebuje jen jeho soubory v počítači.

## 4. Kdy je rodokmen na film připravený
Nemusí být úplný. Počítá se s příběhy, ne se jmény.

| Musí být | Krátký film | Celý film |
|---|---|---|
| hlavní rod v souvislé řadě | 4 generace, 3 doložené matrikou | 6 generací, 5 doložených |
| rody s aspoň třemi generacemi | 1 | 3 |
| příběhy, ze kterých jde udělat scéna | 4 | 12 |
| místa se souřadnicemi | 2 | 6 |
| příběh rodu | nemusí být | 5 kapitol, 800 slov |

Doporučené, film bez toho jde začít: vzpomínky rodiny (aspoň jedna, na celý film tři), zajímavosti (3 / 8), výřezy zápisů (1 / 8), přesuny z místa na místo (1 / 4), rodinné fotografie (na celý film 3).
Kvůli nim může skript i u bohatého rodokmenu psát KRÁTKÝ FILM. Je-li splněná celá tabulka, kronika přesto jde: řekni, co chybí a že to není překážka.

Skutečný stav spočítá po založení filmu `npm run pripravenost`; liší-li se od tabulky, platí skript. **Jedna scéna jde i při verdiktu ZPĚT DO RODOKMENU**, má-li rodokmen aspoň jeden dobrý příběh:
nabídni ji a řekni, že na zbytek se musí doplnit rodokmen. Chybí-li něco, dej uživateli **jeden konkrétní úkol**: „Ve složce rodokmenu napište: Najdi v datech náměty na příběhy a doplň zajímavosti. Potom obnov data pro web, chci z nich film.“
Je-li film už založený, vrací se **do jeho složky** a napíše „co teď?“. Prázdná složka platí jen pro film, který ještě není.

## 5. Návrat k filmu
1. **Ověř cíl jednou větou**, ať se neptáš znovu na všechno: „Takže celá kronika, na sraz v létě, je to tak?“ Chybí-li cíl nebo příležitost, doptej se podle `uvitani.md`.
2. Zeptej se na složku rodokmenu, pokud ji neřekl, a pusť jen kontrolu (`instalace.md`, krok 1). Nic do rodokmenu nezapíše.
3. **Webový export chybí nebo je starý?** Větu pro uživatele máš v `instalace.md`, „Potíže“. Mezitím pokračuj v uvítání.

Najde-li se později nový předek, zapíše se v rodokmenu a film převezme jen změnu (`doplneni-faktu.md`).
