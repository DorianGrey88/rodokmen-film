# Plán: skill `rodokmen-film-your-legacy`

> **Tohle je původní záměr, ne popis hotového.** Co opravdu existuje a co je vyzkoušené, je v [README](../README.md) a [CHANGELOG](../CHANGELOG.md).

Stav: schváleno 25. 12. 2026, ukázkový námět „Hřebík“.

## 1. Co vznikne
Plugin pro Claude Code, který naváže na skill [`rodokmen`](https://github.com/sarsonj/rodokmen-skill) a provede člověka bez znalosti
programování výrobou animovaného filmu o jeho rodu. Obsahuje postup, styl, techniku, knihovnu kulis a kontrolu kvality.
První verze: česky, jeden výtvarný styl (malovaná krajina ve vrstvách), Windows; Mac nevyzkoušený.

Tři stupně, po každém se dá skončit a mít hotovou věc:
**vzorová scéna (30–60 s) → krátký film (3–5 min) → celý film.**

## 2. Jak to půjde uživateli skillu
| Fáze | Co udělá uživatel | Co udělá Claude |
|---|---|---|
| 0. Příprava | vezme na vědomí licence a to, že cena se upřesní po vzorové scéně; určí strop útraty | založí projekt mimo složku rodokmenu, zkontroluje počítač |
| 1. Očekávání | odpoví ve 4 krátkých kolech | zapíše zadání: pro koho, nálada, tempo 1–5, délka, humor, hudba, hlas, rody, co nesmí zaznít, strop útraty |
| 2. Připravenost | doplní chybějící vzpomínky | přečte rodokmen, sestaví kandidáty na příběhy; verdikt: připraveno / jen krátký film / zpět do rodokmenu |
| 3. Námět | **schválí** jeden ze dvou námětů | otázka filmu, postavy, osnova; u každé scény kulisa: hotová / upravit / nová (krátký film nejvýš jednu novou) |
| 4. Vzorová scéna | **schválí** styl, hlas a tempo | text, tři obrázky, hlas, krátké video; změří spotřebu a odhadne zbytek |
| 5. Scénář | **schválí** text | ověří každou větu v datech, posudek dramaturga |
| 6. Hlas | nahraje nebo vybere hlas, poslechne | časy slov, čištění, pauzy |
| 7. Hrubý střih | **schválí** celek ze statických obrázků | animatik s hlasem a hudbou; tady se levně krátí a přestavuje |
| 8. Výroba | uvidí úvod a zcela nové kulisy | scény z knihovny, chybějící kulisy podle receptu |
| 9. Zvuk | poslechne | hudba, ruchy, vyvážení pod hlasem |
| 10. Kontrola | – | nejdřív skripty, pak agent jen na to, co stroj nepozná |
| 11. Zhlédnutí | **pošle připomínky najednou** | opraví podobná místa v celém filmu |
| 12. Hotový film | převezme soubor | render, titulky se zdroji |
| Rozšíření | **schválí** další stupeň podle skutečné spotřeby | zopakuje fáze 3 a 5–12 jen pro nové scény |
| 13. Doplňování | hlásí nová fakta | předělá jen dotčené scény |

## 2b. Štáb a know-how (jádro skillu)
Skill nevede jeden Claude, ale štáb agentů s jasným zadáním a předávkou. Každý má vlastní kontrolní seznam.

| Role | Práce |
|---|---|
| Producent (hlavní konverzace) | vede uživatele, drží zadání, strop útraty a stav |
| Historik | dobová fakta se zdrojem: práce, jídlo, oděv, zvuky, ceny, počasí, události; výstupem je dobová karta scény |
| Scenárista | příběh a vyprávění; dobové detaily vplétá do vět i dialogu |
| Dramaturg | pozornost, emoce, srozumitelnost, pravdivost každé věty |
| Režisér a výtvarník | záběry, světlo, předměty, přechody, kulisy |
| Animátor | scény a pohyb |
| Zvukař | hlas, hudba, ruchy, ticho |
| Kontrola filmu | technické a výtvarné chyby po snímcích |
| Porota | nezávislí kritici s různým pohledem, známky s důkazem, co chybí k lepší známce |

Know-how z výroby skutečného filmu je v `reference/`: co hlídat, proč a jak to poznat. Každá nová připomínka uživatele
se převede na pravidlo a hlídá se v celém filmu.

## 3. Struktura repa
```
.claude-plugin/{plugin.json, marketplace.json}
skills/rodokmen-film-your-legacy/
  SKILL.md            fáze a brány, krátce
  reference/          očekávání, příběh, styl, recept na kulisu, hlas, hudba a zdroje, soukromí, kontrola, náklady
  template/           filmový projekt: engine, kulisy, skripty, agenti dramaturg a kontrola-filmu
  tools/              založení a aktualizace projektu
ukazka/               film o vymyšlených Novákových: námět, scénář, data navíc
README.md  CHANGELOG.md  LICENSE (MIT)  ASSETS-LICENSES.md
NOTICE.md             převzaté části skillu rodokmen, © 2026 Jindřich Šaršon, MIT
```

## 4. Technika
- Engine: kotvy na slova, délka scén podle hlasu, pauzy, míchání hudby, kamera, tváře a ruce, přechody.
- Vlastní nástroje v Node pro náhled, render po kusech a měření, psané pro Windows i Mac, vyzkoušené jen na Windows.
- Rodokmen se jen čte, jedním modulem: webový export a k němu příběh, zajímavosti a údaje od rodiny. Kontroluje se tvar i stáří dat.
  Když export chybí nebo je starý, skill se zastaví a požádá uživatele, aby ho obnovil ve skillu `rodokmen`. Jiná verze a sedící tvar = upozornění; nesedící tvar = zastavit.
- Limity (délka ticha, čas titulku, hlasitost) na jednom místě v datech, tempo z rozhovoru je smí posunout.
- Remotion zamčený na 4.x. Má vlastní licenci: zdarma pro jednotlivce, neziskovky a firmy do 3 lidí, větší platí.
- Šetření tokenů: stav v `STAV.md`, po každé scéně jde začít novou konverzaci. Claude čte katalog kulis, ne jejich kód, a místo
  jednotlivých snímků jeden arch náhledů. Před stropem útraty se zastaví a zeptá.
- Chyby se hlásí v Issues na GitHubu: jen verze a názvy polí, nikdy rodinná data.

## 5. Knihovna kulis
Nejdřív obecné postavy podle řemesla a doby. Každá kulisa má neutrální název, nové komentáře a texty jen z parametrů;
obrázky dodává projekt uživatele. Start s 15 kulisami, které jsou nejblíž hotové: statek a pole, světnice, okno a roční doby, mlýn (údolí a zblízka), kovárna,
dvorek řemeslníka, škola, kostel, psaná matrika, listování v matrice, městečko v čase, vlak zimní krajinou, komoda s fotografií, Čechy z výšky (Morava a Slezsko zatím chybí).
Druhá vlna: hospoda, truhlárna, tkalcovna, křest, nádraží, vojáci, kancelář vrchnosti, cesta generacemi, průvod postav.
Nově dodělat: jedna nastavitelná **dílna** pro další řemesla (švec, krejčí, zedník, řezník…). Ostatní podle receptu na novou kulisu.

## 6. Hlas
| Cesta | Cena | Pro koho |
|---|---|---|
| Namluvím sám | zdarma | nejosobnější; časy slov odhaduje nástroj podle ticha a délky slov, bez rozpoznávání řeči; na živém hlasu nevyzkoušeno |
| Piper (český hlas, běží v počítači) | zdarma | zatím jen možnost, nevyzkoušeno a bez nástroje; u zveřejněného filmu upozornit na podmínky |
| ElevenLabs | od 6 USD měsíčně bez daně (prosinec 2026), časté předělávání může stát víc | hotový hlas nebo klon vlastního hlasu |

Klon hlavně vlastního hlasu. Hlas jiného žijícího člověka jen rychlým klonem a s jeho výslovným souhlasem. Hlas zemřelého nenabízet. Klíč nikdy do chatu ani do gitu. Text odchází cizí službě, říct to předem.
Všechny cesty končí stejným souborem časů slov.

## 7. Hudba a zvuky
V repu jen CC0 a volná díla se zdrojem, 3–4 zkrácené skladby a sada ruchů. Návod popíše další zdroje, rozdíl skladba × nahrávka
a co znamenají licence CC BY, BY-SA, NC a ND. Nic se nestahuje bez souhlasu se seznamem (soubor, zdroj, velikost, licence).
Jako první je potřeba sehnat čistý úder na kovadlinu.

## 8. Soukromí vynucené kódem
- Kdo nemá doložené úmrtí a mohl by žít, je chráněný; při nejistotě se zastavit a zeptat.
- Žijící jen křestním jménem, bez dat, místa, povolání, příjmení a fotky. Nedávno zemřelí jen se souhlasem.
- Texty se nečistí samy: při shodě se jménem chráněné osoby se výroba zastaví a ukáže větu.
- U každé fotky potvrdit, kdo na ní je. Data, hlas, fotky a filmy jsou od založení vyřazené z gitu.
- Scénář a titulky se kontrolují znovu před namluvením a před renderem.

## 9. Ukázkový film: „Hřebík“
Vymyšlená rodina Novákových z ukázky skillu `rodokmen`, odhadem 3:50. Nezúčastněný vypravěč sleduje snubní prsten z podkováku od roku 1786 (mluvící kovadlina zavržena).
**Stav 26. 12. 2026: hotovo a schváleno**, 3:43, video je ve větvi `ukazka`.
Prsten je přiznaný doplněk, ne údaj z dat. Film i titulky řeknou, že rodina je vymyšlená.
Nové kulisy pro ukázku: kovadlina s prstenem, stránka matriky, dvůr, plechovka s knoflíky.

## 10. Postup stavby
0. Kontrola soukromí: skript před každým commitem, seznam hledaných slov leží mimo repo. Před prvním nahráním navíc nezávislý agent.
1. Engine, obecné postavy, založení projektu, bezpečné načtení rodokmenu.
2. Vzorová scéna „Hřebíku“ (kovárna), zkouška rukou a prstenu.
3. Tři cesty hlasu, knihovna kulis, návody, agenti.
4. Celá ukázka.
5. Zkouška naslepo: agent bez přístupu ke složce `ukazka/` vyrobí o Novákových krátký film s jiným námětem, odpovědi uživatele jsou předem napsané.
   Co se nepovede, je chyba návodu; oprava a nová zkouška, dokud neprojde. Celý film zůstane nevyzkoušený a README to řekne.
6. Změřená spotřeba do README, závěrečná kontrola soukromí, nahrání do private repa a ověření, že je private.

## 11. Co zatím nevíme
Kvalitu českého hlasu Piper, přesnost časů u nahrávky živého člověka, chování na Macu, skutečnou cenu výroby podle skillu.
Čísla doplní až zkouška; do té doby je v návodu neslibovat.
