# Co je nového

Nejnovější verze nahoře.

## 0.1.0 – rozpracováno

První verze, zatím nevydaná. Slouží ke zkoušení, krátký ukázkový film podle ní vyrobili autoři, nikdo cizí ji ještě nezkoušel.

**Název**
- Skill se jmenuje `rodokmen-film`, dřív `rodokmen-film-your-legacy`.

**Vedení**
- Uvítání, výchozí bod, příležitost a jedno doporučení. Každý krok končí tím, kde jsme, co je hotové, co dál a proč.
- Cesta bez hlasu: fáze hlasu se přeskočí, film má titulky. Krátká cesta s pěti otázkami. Strop, který jde hlídat z čísla, jež opíše uživatel.
- „Co teď?“ a „co všechno umíš?“ podle stavu filmu.
- Změna směru kdykoli: tabulka častých přání, postup pro neznámé přání, uložení a vrácení předchozí verze (`npm run uloz`). Zkracování, přidání osoby a upoutávka mají vlastní postup podle fáze. Nevyzkoušeno.
- Malá sestava, kde tvořivé role hraje jedna konverzace a posuzuje vždy čerstvý agent, a plná sestava.

**Začátek**
- Ze skillu `rodokmen` (ověřeno na verzích 0.12.1 a 0.13.1), ze stromu GEDCOM, nebo jen z fotek a vzpomínek.
- Bez rodokmenu stačí jeden člověk a věc, která se mu stala, i bez roku a místa. Kontrola připravenosti rozliší, kdy chybí příběh a kdy jen svolení.
- Založení filmového projektu a jeho aktualizace bez přepsání dat a vlastních úprav.
- Předlohy podle příležitosti a rozhovor s pamětníkem se vzorem souhlasu.

**Výroba**
- Ochrana žijících a nedávno zemřelých vynucená skriptem: při nálezu se data nenačtou a film se nevyrenderuje. Kontakty z poznámek stromu se nepřevezmou, titulky se před zápisem kontrolují celé.
- Výřez zápisu o úmrtí smí do filmu bez souhlasu až po 75 letech, stejně jako knihy úmrtí do archivu (dřív po 30). Karty z Arolsenu a skeny z holocaust.cz jen jako přepis se zdrojem.
- Cesta pro toho, kdo rodokmen teprve chce: instalace, co v něm říct, kdy se vrátit k filmu. Volba jedna scéna / krátký film / celá kronika hned v uvítání.
- Šablona filmu v Remotionu: kotvy na slova, pauzy, míchání hudby, kamera, tváře, ruce, předměty, titulky.
- 38 obecných postav podle řemesla a doby a první kulisa, kovárna, s ukázkovou scénou.
- Náhledy, hrubý střih z obrázků, render po kusech, kontrola scénáře, měření obrazu a zvuku, balíček podkladů pro porotu.
- Hlas: vlastní nahrávka s odhadem časů slov podle pauz (`hlas:nahravka`), převod textu na řeč přes ElevenLabs (`hlas:namluv`) a vložení nahrávky s hotovými časy (`hlas:vloz`). `hlas:namluv` před odesláním sám zkontroluje soukromí textu a při nálezu nic nepošle; `check` upozorní na kotvu uvnitř věty, když jsou časy slov jen odhad. Zkoušeno na umělém hlasu a falešném serveru.
- Štáb: historik, scenárista, dramaturg, režisér a výtvarník, animátor, zvukař, kontrola filmu a porota.
- Návody včetně 154 pravidel, co při výrobě hlídat; každé kromě vypsaných výjimek má kromě tvůrce i nezávislou kontrolu.
- Příkazy odmítnou neznámou volbu a vypíšou, co umějí.

**Další výstupy** (vyzkoušené na jedné scéně)
- Upoutávka na výšku, titulky včetně verze pro nedoslýchavé, knížka v PDF, slovenská a anglická verze.
- Pravidla a kontrola pro sdílení kulis.

**Ukázka**
- Hřebík, film o vymyšlených Novákových, 7 scén a 3:43. Leží ve větvi `ukazka`, aby se nestahoval s průvodcem.

**Zatím chybí**
- Zkouška hlasu s živým člověkem, nahrávkou z telefonu a skutečnou službou. Čištění šumu, přepis řeči a hlas přímo z počítače.
- Zvuky a hudba v šabloně, další kulisy kromě kovárny.
- Zkouška na skutečném stromu GEDCOM, na Macu, na telefonu, televizi a v tiskárně. Zkouška celého postupu a změřená spotřeba.
- Zkouška štábu na nastražených chybách ve skutečném obraze a třetí kolo na textu. Dvě kola na textu proběhla (hodnotili agenti, ne lidé): každou nastraženou chybu našla aspoň jedna role, do přepisů se ale dostávaly nedoložené drobnosti. Pravidla jsou podle toho zpřísněná, po poslední úpravě znovu nezkoušená. Výsledky jsou v `tests/README.md`.
- Zkouška změny směru uprostřed skutečného filmu.
