# Štáb: kdo kdy nastupuje

Film nevede jeden Claude, ale štáb s jasnými rolemi. Důvod je praktický: kdo větu napsal, její chybu nevidí.
Proto text soudí někdo jiný než autor, obraz kontroluje někdo jiný než animátor a porota nezná ani záměr.

| Role | Soubor agenta | Jednou větou |
|---|---|---|
| Producent | hlavní konverzace, nemá soubor | vede uživatele, drží zadání, strop útraty a stav |
| Historik | `historik.md` | dodá dobu se zdrojem a hlídá pravdu |
| Scenárista | `scenarista.md` | z údajů udělá příběh a mluvený text |
| Dramaturg | `dramaturg.md` | soudí text dřív, než se zaplatí hlas a obraz |
| Režisér a výtvarník | `reziser-vytvarnik.md` | rozhodne, co je vidět, a zapíše režijní knihu |
| Animátor | `animator.md` | postaví jednu scénu |
| Zvukař | `zvukar.md` | hlas, hudba, ruchy, ticho a licence |
| Kontrola filmu | `kontrola-filmu.md` | najde chyby před rodinou |
| Porota | `porota.md` | pět nezávislých pohledů na celek |

Soubory leží v projektu filmu ve složce `.claude/agents/`. Pravidla, která role hlídají, jsou v `co-hlidat.md`.

## Producent
Je to hlavní konverzace a jediný, kdo mluví s uživatelem. Agent se ptát neumí; otázky vrátí v předávce, producent vybere ty, bez kterých to nejde, a položí je po dvou s doporučenou volbou.

Při každém kroku:
1. Přečte `STAV.md` a `docs/zadani.md`, nic dalšího předem.
2. Zadá agentovi: režim, id scén, soubory ke čtení, soubory, které smí měnit, a **celou cestu ke složce s tímto návodem** (`NAVOD`). Agent v projektu filmu neví, kde je plugin nainstalovaný.
3. Převezme předávku, namátkou ověří jednu věc, **v navržených přepisech každé tvrzení**, a rozhodne: dál / vrátit s konkrétní výtkou / zeptat se uživatele.
4. Zapíše stav. Rozhodnutí uživatele do `docs/zadani.md`, výtky do `docs/pripominky.md` jako pravidlo a seznam výskytů (SPO-03).

Hlídá sám: PRI-21, PRA-06 až PRA-10, HLA-01, HLA-02, HLA-07 až HLA-09, STY-02, STY-14, POS-06, TEM-08, TEM-09, HUD-01, HUD-02, HUD-08, SPO-01 až SPO-16.
Ani producent se nekontroluje sám: před předáním celého filmu projde jeho postup čerstvý agent `kontrola-filmu` v režimu `postup`.

## Společné soubory
Agenti si nepředávají konverzaci, jen soubory. `docs/` je vyřazená z gitu, protože je v ní rodina.

| Soubor | Píše | Čte |
|---|---|---|
| `docs/zadani.md` | producent | všichni kromě poroty |
| `STAV.md` (v kořeni; bez jmen, není v `.gitignore`) | producent | producent |
| `docs/osnova.md` | scenárista | historik, dramaturg, režisér |
| `docs/karty/<scéna>.md` | historik | scenárista, režisér, zvukař, animátor, dramaturg po prvním čtení |
| `docs/realie.md` | historik | režisér, animátor, kontrola |
| `docs/scenar.md` | scenárista | dramaturg, historik, uživatel |
| `data/script.json` | producent po schválení textu, zvukař svou část, animátor kotvy | všichni |
| `docs/rezie.md` | režisér | animátor, zvukař |
| `docs/hudba.md` | zvukař | režisér, porota |
| `docs/pripominky.md` | producent | animátor, kontrola |
| `out/porota/verze-…/` | `npm run balicek` | porota, kontrola |
| `docs/porota/<verze>/` | producent uloží posudky | uživatel, producent |

## Pořadí a brány
Čísla fází jsou stejná jako v `SKILL.md`; tady je navíc, kdo v nich pracuje. **Tučně** = schvaluje uživatel, pokud to v zadání nesvěřil.

| Fáze | Kdo | Brána |
|---|---|---|
| 0–2. Příprava, očekávání, připravenost | producent | zadání vyplněné a potvrzené |
| 3. Námět, osnova, dobové karty | scenárista → dramaturg; historik | **námět**; karta ke každé scéně |
| 4. Vzorová scéna: text, 3 obrázky, krátké video, aspoň jeden ruch a hudba | všichni po jedné scéně | **kresba a tempo, cena**; hlas a zvuk zvlášť, až budou |
| 5. Scénář | scenárista → historik (ověření) → dramaturg → scenárista | **text**, citlivá místa zvlášť |
| 6. Hlas (bez hlasu se přeskočí) | zvukař | **poslech**, ticho změřené |
| 7. Hrubý střih | režisér (kniha, reálie) → historik; zvukař (hudební plán) → animátor → dramaturg, u celého filmu i porota | reálie potvrzené před kreslením, **celek** |
| 8. Výroba | animátor, po každé scéně kontrola | scéna bez kritických nálezů |
| 9. Zvuk | zvukař | **poslech** |
| 10. Kontrola | skripty → kontrola → opravy → kontrola změn → kontrola v režimu `postup` | lze odevzdat |
| 11. Zhlédnutí | porota → producent vybere; uživatel, ideálně i někdo cizí | **které změny ano, připomínky najednou** |
| 12. Hotový film | producent | uživatel převezme |
| 13. Doplňování | podle toho, co se mění | **změněný text** |

Hrubý střih je nejlevnější místo na velké změny. Porota tam má větší cenu než na hotovém filmu.

## Co může běžet souběžně
**Ano:** dobové karty různých scén (když má každá předem přidělený motiv); porotci mezi sebou; hudební plán a režijní kniha, pak je sladit; kontrola jedné scény a výroba jiné; animátoři na různých scénách, když mají vlastní soubory.

**Ne:** text a jeho posudek; hlas před schválením textu; kreslení znaku před ověřením; dvě úpravy téže společné kulisy; dva zápisy do `data/script.json`; dva rendery na slabším počítači.

Sousední scény zadávej se společným popisem švu. První scéna s novou kulisou jde sama, ostatní až po ní.

## Předávka
Každá má pevný tvar podle souboru agenta. Vždy obsahuje: co je hotové, kde to leží, co je **neověřeno** a otázky pro uživatele.
Předávku bez důkazu (čas, snímek, klíč, číslo) producent vrátí. Do hlavní konverzace patří jen předávka, ne celé soubory.

Spory: pravda, soukromí a licence přebijí všechno. Pak platí přání uživatele, pak srozumitelnost, nakonec vzhled.
Dramaturg × režisér rozhodne producent. Vkus rozhodne uživatel ze dvou konkrétních možností.

## Velikost sestavy
### Malá: výchozí, levnější tarif, vzorová scéna a krátký film
Hlavní konverzace hraje po sobě všechny **tvořivé** role. Posuzuje vždy někdo jiný: dramaturg, kontrola a porota jsou čerství agenti.

| Pořadí | Kdo to dělá | Co zůstane v souboru |
|---|---|---|
| 1. historik | konverzace | dobová karta, hotová dřív než text |
| 2. scenárista | konverzace | osnova, text |
| 3. **dramaturg** | **nový agent** | posudek; scenárista pak opraví jen označené věty |
| 4. režisér | konverzace | režijní kniha, seznam reálií |
| 5. animátor | konverzace | scéna: nejdřív obrázek, potom pohyb |
| 6. zvukař | konverzace | hudební plán, hlas, ruchy |
| 7. **kontrola** | **nový agent** | nálezy; po opravě znovu, zase nový agent |
| 8. **porota** | **tři noví agenti po sobě** (rodina-laik, teenager, kritik), při napjatém stropu jen rodina-laik | posudky |

Jak se střídají role v jedné konverzaci:
1. Uživateli jednou větou řekni, co se teď děje („Teď píšu text“). Přečti soubor role, její pravidla z `co-hlidat.md` a jen to, co role předepisuje.
2. Udělej práci, **zapiš výstup do souboru** a předávku v pevném tvaru. Teprve potom další role. Co není v souboru, to neexistuje.
3. Další role začíná čtením souboru, ne vzpomínkou na konverzaci.

Posuzovateli dej v zadání jen: co posoudit, kde to leží, cestu `NAVOD`, jeho režim. **Ne** záměr, obhajobu ani větu „snad je to dobré“.
Nejsou-li agenti štábu načtení (projekt se po založení neotevřel znovu), spusť obecného agenta a dej mu přečíst soubor role.
Nejde-li spustit žádný agent, požádej uživatele o novou konverzaci ve složce filmu a napiš mu větu, kterou do ní vloží:
> Jsi kontrola filmu. Řiď se souborem .claude/agents/kontrola-filmu.md, zkontroluj scénu 1 a nálezy zapiš do out/kontrola-1.md. Nic neopravuj.

Vlastní posudek vlastní práce se jako kontrola nepočítá. Nastane-li to přesto, zapiš do `STAV.md` „neověřeno“ a řekni to.

### Plná: vyšší tarif, celý film
Každá role je samostatný agent s čistou pamětí, porotců je pět. Je důkladnější a rychlejší, ale spotřebuje víc, protože si každý agent čte podklady znovu.

Obě sestavy jsou zatím jen postup, spotřebu ani výsledek nikdo neporovnal.
Sestavu navrhne producent (`uvitani.md`), změnit ji jde kdykoli mezi scénami.

## Rozpočet
Skutečná čísla dodá až změřená vzorová scéna. Do té doby žádná neslibuj (SPO-12).

| Role | Spotřeba na scénu | Čím ji držet nízko |
|---|---|---|
| Scenárista, dramaturg | malá | text v jednom souboru, nejvýš dvě kola |
| Historik | malá až střední | nejvýš asi 8 hledání, zapsat i neúspěch |
| Režisér | malá | katalog kulis, ne kód |
| Zvukař | malá, hlas může stát peníze | měří skripty; přemluvit jen změněné scény |
| Animátor | **největší** | hotová kulisa, obrázek před pohybem, jedna scéna na agenta |
| Kontrola | střední až velká | nejdřív skripty, jeden arch, zblízka jen podezřelá místa |
| Porota | střední, pětkrát | jeden společný balíček, jedno kolo na hrubém střihu, jedno na konci |

- Strop ze zadání rozděl: část na vzorovou scénu, většinu na výrobu a **aspoň pětinu nech na opravy**. Podíly jsou návrh, po vzorové scéně je uprav.
- Zastav se a zeptej, když je utracená polovina stropu a není hotová polovina scén, a vždy před překročením.
- Dlouhá konverzace zdražuje každý další krok, protože se celá znovu čte. Po dokončené scéně zapiš stav a začni novou.
- Nečti velké datové soubory, hlas ani kód kulis celé. Hledej podle klíče.
- Stejná oprava potřetí = špatný návrh. Vrať ji režisérovi, zvol jednodušší záběr.

## Když uživatel změní směr
Nové přání nejde rovnou animátorovi. Postup a tabulka „přání → fáze“ jsou v `zmena-smeru.md`, upoutávka a další výstupy ve `vystupy.md` (SPO-15).
